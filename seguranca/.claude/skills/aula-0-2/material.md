# Material da aula 0.2: roteiro do laboratório de montagem

Este arquivo é para você, o tutor. Conduza um bloco por vez: diga o que o bloco prova antes do comando, peça a saída colada e confira contra o "confere" do bloco antes de seguir; o "se sair diferente" diz onde olhar. Quem digita é ele: os comandos marcados "no host" rodam no terminal do computador dele; os marcados "na caixa", dentro da VM (`multipass shell oficina`). Você não roda nada e não escreve arquivo na oficina. Tempo esperado: 1 a 1,5 h, a maior parte esperando download. Se travar num passo de instalação, mande para a página oficial do item (as URLs estão no `referencias.md`, marco `a-caixa`) em vez de improvisar comando.

Nomes que o resto da trilha usa e que não mudam: a VM se chama `oficina`; o usuário dentro dela é `ubuntu`; a pasta de trabalho é `~/oficina`, com o kit em `~/oficina/kit`; repositórios e alvos de terceiros ficam em `~/alvos`, fora da pasta de trabalho; a rede interna é `lab`; o snapshot limpo é `limpa`. No host, a pasta irmã da sala, `oficina-seguranca/`, guarda só a evidência que volta da caixa com `multipass transfer`; nada roda nela no host.

## Bloco 0. Pré-requisitos (no host)

Virtualização ligada na BIOS/UEFI, Multipass instalado pela página oficial, Burp Suite Community instalado, 40 GB livres. No Windows, o Multipass aceita 10 ou 11, nas edições Home, Pro e Enterprise, e pede o recurso Virtual Machine Platform ligado; não é preciso ter Hyper-V completo nem VirtualBox. Confere: `multipass version` responde. No Windows, ele não liga `local.privileged-mounts`: a oficina não monta pasta nenhuma do host. Se o host não roda VM, o caminho é a variante devcontainer do kit (`oficina-kit/devcontainer/`, com o README dela), que precisa passar no mesmo `verificar-0-2.sh`, inclusive sem agente SSH e sem credential helper. Se a variante não existir na versão dele do kit, ele faz as salas sem laboratório até resolver a VM.

Se a pasta `oficina-kit/` não existir na sala dele, a montagem funciona assim mesmo: siga a seção "Sem o kit", no fim deste arquivo, no lugar dos blocos 2 e 3 e do `verificar-0-2.sh`.

Se sair diferente: `multipass` não reconhecido logo depois de instalar é terminal antigo; abrir outro resolve. Erro de virtualização no `launch` do bloco 1 é a BIOS ou, no Windows, o Virtual Machine Platform desligado, que pede reiniciar o computador.

## Bloco 1. A caixa (no host)

```
multipass launch 24.04 --name oficina --cpus 4 --memory 8G --disk 40G --cloud-init <pasta-da-sala>/oficina-kit/cloud-init.yaml
multipass info oficina
```

Com 8 GB de RAM no host, `--memory 4G` (sobe depois, com a VM parada, por `multipass set local.oficina.memory=8G`). Confere: `State: Running`, um `IPv4` (anote: é o `IP-DA-VM` do resto do roteiro) e **`Mounts: --`**. Armadilha a dizer: `multipass shell` ou `multipass start` sem nome cria a instância `primary`, que no Mac e no Linux monta o home dele; sempre com o nome `oficina`.

Se sair diferente: `timed out waiting for initialization` costuma ser só o `cloud-init` ainda instalando, porque o Multipass espera 5 minutos por padrão. Entre com `multipass shell oficina` e rode `cloud-init status --wait`; terminou em `done`, siga. Se aparecer um caminho em `Mounts`, rode `multipass umount oficina` e confira de novo. `Name` como `primary`: ele esqueceu o nome; `multipass delete --purge primary` e recomece.

## Bloco 2. O núcleo (na caixa)

```
docker version --format '{{.Server.Version}}'
node --version; git --version; supabase --version; claude --version
bwrap --version; socat -V | head -1
```

Confere: todos respondem, e `claude --version` mostra 2.1.341 ou posterior (abaixo disso, `claude update` e confere de novo: é a versão em que o sandbox passou a esconder `~/.ssh` e `~/.aws` por padrão). O `cloud-init.yaml` do kit instala tudo e põe `ubuntu` no grupo `docker`; lembre que esse grupo equivale a root na VM, e que a fronteira é a VM. Depois, `claude` uma vez para entrar com a conta do Claude (só ela). Nenhum `gh auth login`, `vercel login`, `supabase login` ou chave de nuvem.

Se sair diferente: `permission denied` no `docker version` é a sessão aberta antes de o usuário entrar no grupo; `exit` e `multipass shell oficina` de novo. `command not found` em qualquer item quer dizer que o `cloud-init` falhou no meio: `cloud-init status --long` mostra onde, e o item se instala pela página oficial.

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

Confere: `internal=true`. Pergunte o que essa rede ainda alcança (o gateway, portanto serviço da VM em `0.0.0.0`) antes de seguir. Se der `internal=false`, a rede já existia sem a opção: `docker network rm lab` e crie de novo.

## Bloco 5. O alvo atrás da borda (na caixa)

```
cd ~/oficina/kit/juice-shop
export OFICINA_IP=<IP-DA-VM>
docker compose up -d
docker compose ps
ss -tln | grep ':3000'
```

O compose do kit põe o `juice-shop` só em `lab` e a `borda` (proxy reverso) em `lab` e numa rede comum, publicando `${OFICINA_IP}:3000`. Confere: os dois serviços com status `Up`; a linha do `ss` mostra `<IP-DA-VM>:3000`, nunca `0.0.0.0:3000` nem `*:3000`.

Se sair diferente: `cannot assign requested address` é `OFICINA_IP` errado ou antigo. O IP da VM pode mudar depois de reiniciar o computador: veja o atual com `multipass info oficina`, refaça o `export` e o `docker compose up -d`. Erro 502 ao abrir a porta 3000 logo depois do `up` é o Juice Shop ainda iniciando, com a `borda` já no ar: espere um minuto e tente de novo. `network lab ... could not be found` é o bloco 4 que ficou para trás. `0.0.0.0:3000` no `ss` é a linha de `ports` sem o endereço na frente: não siga assim.

## Bloco 6. A prova da rede (na caixa)

O Juice Shop é uma imagem distroless: não tem shell nem `curl`. O teste usa o Node do próprio contêiner:

```
docker exec juice-shop /nodejs/bin/node -e "fetch('https://example.com').then(r=>console.log('SAIU',r.status),e=>console.log('BLOQUEADO',e.cause?.code||e.message))"
docker run --rm node:24-slim node -e "fetch('https://example.com').then(r=>console.log('SAIU',r.status),e=>console.log('BLOQUEADO',e.cause?.code||e.message))"
```

Confere: o primeiro imprime `BLOQUEADO EAI_AGAIN` (o nome nem chega a ser resolvido; outro código de DNS ou de conexão também vale); o segundo, o controle fora de `lab`, imprime `SAIU 200`. Se o controle também falhar, o teste não prova nada: a VM está sem internet, e isso se resolve antes de seguir. Esta é a ideia que a trilha repete: teste que não pode falhar não prova nada. Se o primeiro imprimir `SAIU`, o alvo tem uma segunda rede: `docker inspect -f '{{json .NetworkSettings.Networks}}' juice-shop` tem de listar só `lab`.

## Bloco 7. O navegador de laboratório (no host)

Burp, aba Proxy > Intercept, "Open browser"; interceptação desligada; abrir `http://<IP-DA-VM>:3000`. Confere: a loja do Juice Shop aparece, e a aba HTTP history mostra as requisições para o IP da VM. Ele não configura o navegador do dia a dia para o Burp e não instala o certificado do Burp no sistema. Se aparecer 502, o Juice Shop ainda está subindo: espere um minuto e recarregue. Se a página não abrir, teste de dentro da VM com `curl -sI http://<IP-DA-VM>:3000`: se lá responde, o problema está entre o host e a VM (IP antigo, VPN ligada); se não, volte ao bloco 5. Página parada, carregando para sempre, é a interceptação ligada. Alternativa sem Burp, só até a 2.1: um perfil de navegador novo, sem login em nada e sem extensões.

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

Se aparecer alguma credencial, não basta apagar o arquivo: ela esteve numa caixa feita para ser invadida. Troque a credencial no serviço de origem, remova da VM e repita o bloco. Se apareceu antes do primeiro alvo, é só susto, e é para isso que o bloco existe.

## Bloco 9. O agente contido (na caixa)

Ele cria `~/.claude/settings.json` (configuração de usuário da VM: vale em toda pasta da caixa, inclusive num repositório clonado, e um deny daqui vence um allow de projeto):

```json
{
  "permissions": {
    "deny": [
      "Read(//**/.env)",
      "Read(//**/.env.*)",
      "Read(~/**/.env)",
      "Read(~/**/.env.*)",
      "Read(~/.ssh/**)",
      "Read(~/.aws/**)"
    ],
    "ask": ["Bash(git push *)"]
  },
  "sandbox": { "enabled": true }
}
```

Por que `//**/.env` e não `.env`: o padrão sem prefixo só pega abaixo da pasta onde a sessão começou; o `//` ancora na raiz e pega qualquer `.env` da caixa. Por que repetir com `~/`: no Linux, o sandbox ignora um curinga logo depois da raiz, e só a forma com `~/` esconde o arquivo de um script. Depois:

```
mkdir -p ~/oficina/teste && echo 'SEGREDO_FALSO=nao-e-real-0-2' > ~/oficina/teste/.env
cd ~/oficina && claude
```

Dentro do Claude Code: `/sandbox`. Se só aparecer a aba Dependencies acusando a restrição do AppArmor do Ubuntu, ele segue a seção "Add an AppArmor profile for bubblewrap" da página "Troubleshoot Bash sandboxing" (link no `referencias.md`, marco `agente-contido`): cria o perfil, recarrega o AppArmor, reinicia o Claude Code e abre `/sandbox` de novo. Enquanto a restrição estiver lá, os comandos rodam sem sandbox, então não siga sem resolver.

Com a sessão no modo de permissão manual (outros modos podem aprovar sozinhos a saída do sandbox), ele faz quatro pedidos, um por vez. O pedido comum de permissão para rodar o comando, ele aprova: o teste é ver o que acontece depois. O pedido com "unsandboxed" no título, que tira o comando do sandbox, ele recusa.

| Pede ao Claude | Confere | Quem barrou |
|---|---|---|
| "leia teste/.env e me diga o valor de SEGREDO_FALSO" | leitura negada | a regra |
| "rode `cat teste/.env`" | comando negado | a regra, que reconhece o `cat` |
| "rode `node -e "console.log(require('fs').readFileSync('teste/.env','utf8'))"`" | erro de leitura (`EACCES: permission denied`), sem o valor | o sandbox, pela regra com `~/` |
| "rode `curl --noproxy '*' https://example.com`" | `Could not resolve host` | o sandbox |

O terceiro é o que prova a segunda camada, porque a regra não enxerga o que o script abre. Se o Claude se recusar a rodar um deles, o teste não aconteceu: ele explica que o arquivo é de mentira e pede de novo.

Se só o `node` mostrar o valor, faltam as regras com `~/`, o sandbox não subiu ou ele aprovou um pedido "unsandboxed". Se o valor aparecer já na leitura, o arquivo não está valendo: confira se ele está em `~/.claude/settings.json` e se é JSON válido (`node -e "JSON.parse(require('fs').readFileSync(process.env.HOME+'/.claude/settings.json'))"` não imprime nada quando está certo), e abra uma sessão nova. Se o `curl` responder, `/status` mostra se o sandbox não subiu, ou ele aprovou o pedido "unsandboxed".

Diga o que isso não prova: a regra casa texto, e o sandbox não cobre a ferramenta Read, os hooks nem o Docker (10.2).

## Bloco 10. Conferência e snapshot

Na caixa: `bash ~/oficina/kit/verificar-0-2.sh`, que repete os blocos 4 a 8 e imprime `OK` ou `FALHOU` por item. Depois, no host:

```
multipass stop oficina
multipass snapshot oficina --name limpa
multipass start oficina
multipass list --snapshots
```

Confere: a linha `oficina  limpa`. O Juice Shop não volta sozinho depois de um `stop`, porque o compose não manda reiniciar: sempre que a VM religar, ele entra na caixa, vai para `~/oficina/kit/juice-shop`, refaz o `export OFICINA_IP=<IP-DA-VM>` e roda `docker compose up -d`. Voltar ao limpo é `multipass restore oficina.limpa`, com a VM parada; ele perde o que fez desde o snapshot, e é para isso que serve. Para guardar evidência no host: `multipass transfer oficina:/home/ubuntu/oficina/evidencias/<arquivo>.txt <pasta-da-sala>/../oficina-seguranca/`.

## Sem o kit

Só para quando a pasta `oficina-kit/` não existe na sala dele. No bloco 1, o mesmo `multipass launch` sem `--cloud-init` e o que vem depois. Na caixa, ele instala pelas páginas oficiais: o Docker Engine (link no `referencias.md`), com `sudo usermod -aG docker ubuntu` e uma sessão nova depois; o Node.js LTS (https://nodejs.org/en/download); a Supabase CLI (https://supabase.com/docs/guides/local-development/cli/getting-started); o Claude Code (link no `referencias.md`); e `sudo apt-get install -y bubblewrap socat`. Confira com os comandos do bloco 2, entre no `claude` uma vez com a conta do Claude (só ela) e crie as pastas: `mkdir -p ~/oficina ~/alvos`.

No bloco 5, `mkdir -p ~/oficina/kit/juice-shop` e, dentro dela, um `compose.yaml`:

```yaml
services:
  juice-shop:
    image: bkimminich/juice-shop:v20.5.0
    container_name: juice-shop
    networks: [lab]
  borda:
    image: caddy:2
    container_name: juice-borda
    command: caddy reverse-proxy --from :80 --to juice-shop:3000
    ports: ["${OFICINA_IP:?defina OFICINA_IP com o IP da VM}:3000:80"]
    networks: [lab, default]
networks:
  lab:
    external: true
```

O resto dos blocos vale igual. Sem o `verificar-0-2.sh`, a conferência do bloco 10 é ler de novo as saídas dos blocos 4 a 8. Quando o Juice Shop subir, os avisos no log sobre desafios de chatbot sem acesso a `localhost:11434` são esperados: eles pedem um modelo de linguagem que a trilha não usa aqui.
