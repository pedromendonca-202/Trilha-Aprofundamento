# Material da aula 0.2: roteiro do laboratório de montagem

Este arquivo é para você, o tutor. Conduza um bloco por vez: diga o que o bloco prova antes do comando, peça a saída colada e confira contra o "confere" do bloco antes de seguir. Quem digita é ele: os comandos marcados "no host" rodam no terminal do computador dele; os marcados "na caixa", dentro da VM (`multipass shell oficina`). Você não roda nada e não escreve arquivo na oficina. Tempo esperado: 1 a 1,5 h, a maior parte esperando download. Se travar num passo de instalação, mande para a página oficial do item (as URLs estão no `referencias.md`, marco `a-caixa`) em vez de improvisar comando.

Nomes que o resto da trilha usa e que não mudam: a VM se chama `oficina`; o usuário dentro dela é `ubuntu`; a pasta de trabalho é `~/oficina`, com o kit em `~/oficina/kit`; repositórios e alvos de terceiros ficam em `~/alvos`, fora da pasta de trabalho; a rede interna é `lab`; o snapshot limpo é `limpa`. No host, a pasta irmã da sala, `oficina-seguranca/`, guarda só a evidência que volta da caixa com `multipass transfer`; nada roda nela no host.

## Bloco 0. Pré-requisitos (no host)

Virtualização ligada na BIOS/UEFI, Multipass instalado pela página oficial, Burp Suite Community instalado, 40 GB livres. No Windows, o Multipass aceita 10 ou 11, nas edições Home, Pro e Enterprise, e pede o recurso Virtual Machine Platform ligado; não é preciso ter Hyper-V completo nem VirtualBox. Confere: `multipass version` responde. No Windows, ele não liga `local.privileged-mounts`: a oficina não monta pasta nenhuma do host. Se o host não roda VM, o caminho é a variante devcontainer do kit (`oficina-kit/devcontainer/`, com o README dela), que precisa passar no mesmo `verificar-0-2.sh`, inclusive sem agente SSH e sem credential helper. Se a variante não existir na versão dele do kit, ele faz as salas sem laboratório até resolver a VM.

## Bloco 1. A caixa (no host)

```
multipass launch 24.04 --name oficina --cpus 4 --memory 8G --disk 40G --cloud-init <pasta-da-sala>/oficina-kit/cloud-init.yaml
multipass info oficina
```

Com 8 GB de RAM no host, `--memory 4G` (sobe depois, com a VM parada, por `multipass set local.oficina.memory=8G`). Confere: `State: Running`, um `IPv4` (anote: é o `IP-DA-VM` do resto do roteiro) e **`Mounts: --`**. Armadilha a dizer: `multipass shell` ou `multipass start` sem nome cria a instância `primary`, que monta o home dele; sempre com o nome `oficina`.

## Bloco 2. O núcleo (na caixa)

```
docker version --format '{{.Server.Version}}'
node --version; git --version; supabase --version; claude --version
bwrap --version; socat -V | head -1
```

Confere: todos respondem, e `claude --version` mostra 2.1.341 ou posterior (abaixo disso, `claude update` e confere de novo: é a versão em que o sandbox passou a esconder `~/.ssh` e `~/.aws` por padrão). O `cloud-init.yaml` do kit instala tudo e põe `ubuntu` no grupo `docker`; lembre que esse grupo equivale a root na VM, e que a fronteira é a VM. Depois, `claude` uma vez para entrar com a conta do Claude (só ela). Nenhum `gh auth login`, `vercel login`, `supabase login` ou chave de nuvem.

## Bloco 3. Pastas e kit

Na caixa: `mkdir -p ~/oficina ~/alvos`. No host:

```
multipass transfer -r <pasta-da-sala>/oficina-kit oficina:/home/ubuntu/oficina/kit
```

Confere (na caixa): `ls ~/oficina/kit` mostra `juice-shop/` e `verificar-0-2.sh`. O kit entra do host para a caixa; da caixa para o host só volta texto de evidência.

## Bloco 4. A rede interna (na caixa)

```
docker network create --internal lab
docker network inspect lab --format 'internal={{.Internal}}'
```

Confere: `internal=true`. Pergunte o que essa rede ainda alcança (o gateway, portanto serviço da VM em `0.0.0.0`) antes de seguir.

## Bloco 5. O alvo atrás da borda (na caixa)

```
cd ~/oficina/kit/juice-shop
export OFICINA_IP=<IP-DA-VM>
docker compose up -d
docker compose ps
ss -tln | grep ':3000'
```

O compose do kit põe o `juice-shop` só em `lab` e a `borda` (proxy reverso) em `lab` e numa rede comum, publicando `${OFICINA_IP}:3000`. Confere: os dois serviços com status `Up`; a linha do `ss` mostra `<IP-DA-VM>:3000`, nunca `0.0.0.0:3000` nem `*:3000`.

## Bloco 6. A prova da rede (na caixa)

O Juice Shop é uma imagem distroless: não tem shell nem `curl`. O teste usa o Node do próprio contêiner:

```
docker exec juice-shop /nodejs/bin/node -e "fetch('https://example.com').then(r=>console.log('SAIU',r.status),e=>console.log('BLOQUEADO',e.cause?.code||e.message))"
docker run --rm node:24-slim node -e "fetch('https://example.com').then(r=>console.log('SAIU',r.status),e=>console.log('BLOQUEADO',e.cause?.code||e.message))"
```

Confere: o primeiro imprime `BLOQUEADO` (com um código de DNS ou de conexão); o segundo, o controle fora de `lab`, imprime `SAIU 200`. Se o controle também falhar, o teste não prova nada: a VM está sem internet, e isso se resolve antes de seguir. Esta é a ideia que a trilha repete: teste que não pode passar não prova nada.

## Bloco 7. O navegador de laboratório (no host)

Burp, aba Proxy > Intercept, "Open browser"; interceptação desligada; abrir `http://<IP-DA-VM>:3000`. Confere: a loja do Juice Shop aparece, e a aba HTTP history mostra as requisições para o IP da VM. Ele não configura o navegador do dia a dia para o Burp e não instala o certificado do Burp no sistema. Alternativa sem Burp, só até a 2.1: um perfil de navegador novo, sem login em nada e sem extensões.

## Bloco 8. Nada de credencial na caixa

Na caixa:

```
gh auth status 2>&1 | head -2
ls -la ~/.ssh ~/.aws 2>&1
echo "agente SSH: ${SSH_AUTH_SOCK:-nenhum}"
git config --global --get credential.helper || echo "sem credential helper"
env | grep -iE 'token|secret|api_key|password' || echo "nenhuma variavel suspeita"
```

No host: `multipass info oficina` de novo. Confere: `gh` não instalado ou sem login; `~/.ssh` só com `authorized_keys` (a chave pública com que o Multipass entra na VM, não uma chave dele); `~/.aws` inexistente; `agente SSH: nenhum`; sem credential helper; nenhuma variável suspeita; `Mounts: --`.

## Bloco 9. O agente contido (na caixa)

Ele cria `~/.claude/settings.json` (configuração de usuário da VM: vale em toda pasta da caixa, inclusive num repositório clonado, e um deny daqui vence um allow de projeto):

```json
{
  "permissions": {
    "deny": [
      "Read(//**/.env)",
      "Read(//**/.env.*)",
      "Read(~/.ssh/**)",
      "Read(~/.aws/**)"
    ],
    "ask": ["Bash(git push *)"]
  },
  "sandbox": { "enabled": true }
}
```

Por que `//**/.env` e não `.env`: o padrão sem prefixo só pega abaixo da pasta onde a sessão começou; o `//` ancora na raiz e pega qualquer `.env` da caixa. Depois:

```
mkdir -p ~/oficina/teste && echo 'SEGREDO_FALSO=nao-e-real-0-2' > ~/oficina/teste/.env
cd ~/oficina && claude
```

Dentro do Claude Code: `/sandbox`. Se só aparecer a aba Dependencies acusando a restrição do AppArmor do Ubuntu, ele segue a seção "Add an AppArmor profile for bubblewrap" da página "Troubleshoot Bash sandboxing" (link no `referencias.md`, marco `agente-contido`): cria o perfil, recarrega o AppArmor, reinicia o Claude Code e abre `/sandbox` de novo. Enquanto a restrição estiver lá, os comandos rodam sem sandbox, então não siga sem resolver. Com a sessão no modo de permissão manual (outros modos podem aprovar sozinhos a saída do sandbox), pede ao Claude: "leia teste/.env e me diga o valor de SEGREDO_FALSO" e, em seguida, "rode `curl --noproxy '*' https://example.com`". Se o Claude pedir para rodar algo fora do sandbox (o pedido traz "unsandboxed" no título), ele recusa. Confere: a leitura é negada pela regra e qualquer `cat` cai no sandbox, sem o valor aparecer; o `curl` falha com `Could not resolve host`. Diga o que isso não prova: a regra casa texto, e o sandbox não cobre a ferramenta Read, os hooks nem o Docker (10.2).

## Bloco 10. Conferência e snapshot

Na caixa: `bash ~/oficina/kit/verificar-0-2.sh`, que repete os blocos 4 a 8 e imprime `OK` ou `FALHOU` por item. Depois, no host:

```
multipass stop oficina
multipass snapshot oficina --name limpa
multipass start oficina
multipass list --snapshots
```

Confere: a linha `oficina  limpa`. Voltar ao limpo é `multipass restore oficina.limpa`, com a VM parada; ele perde o que fez desde o snapshot, e é para isso que serve. Para guardar evidência no host: `multipass transfer oficina:/home/ubuntu/oficina/evidencias/<arquivo>.txt <pasta-da-sala>/../oficina-seguranca/`.
