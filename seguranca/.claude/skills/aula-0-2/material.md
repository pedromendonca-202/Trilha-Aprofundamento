# Material da aula 0.2: roteiro do laboratório de montagem

Este arquivo é para você, o tutor. Conduza um bloco por vez: diga o que o bloco prova antes do comando, peça a saída colada e confira contra o "confere" do bloco antes de seguir; o "se sair diferente" diz onde olhar. Quem digita é ele: os comandos marcados "no computador" rodam num terminal dele; os marcados "na caixa", dentro da oficina. Você não roda nada e não escreve arquivo na oficina. Tempo esperado: cerca de 1 hora, boa parte esperando download. Se travar num passo de instalação, mande para a página oficial do item (as URLs estão no `referencias.md`, marco `a-caixa`) em vez de improvisar comando.

Nomes que o resto da trilha usa e que não mudam: a caixa se chama `oficina`; o usuário dentro dela é `ubuntu`; a pasta de trabalho é `~/oficina`, com o kit em `~/oficina/kit`; repositórios e alvos de terceiros ficam em `~/alvos`, fora da pasta de trabalho; a rede interna é `lab`. No computador dele há duas pastas irmãs, dentro da pasta do repositório (`Trilha-Aprofundamento`): `seguranca`, a sala, que já traz o kit em `oficina-kit`; e `oficina-seguranca`, que guarda só a evidência que volta da caixa. Nada roda em `oficina-seguranca`, e ela nasce sozinha no bloco 10.

## Primeiro: qual caminho é o dele

São dois jeitos de ter a mesma caixa. Decida com ele antes do bloco 0, e siga só o caminho escolhido.

| | Caminho A: Docker Desktop | Caminho B: VM do Multipass |
|---|---|---|
| Para quem | já tem o Docker Desktop, que a sala pede. **É o caminho de quem está no Windows e não usa Multipass** | já usa o Multipass, ou faz questão do isolamento mais forte |
| O que instala agora | só o Burp | o Multipass e o Burp |
| O que é a caixa | um contêiner do Docker Desktop que se comporta como um Ubuntu inteiro | uma máquina virtual, com núcleo próprio |
| Baixa | cerca de 1 GB na montagem e 250 MB de alvos, fora o Burp | o mesmo, mais a imagem do Ubuntu |
| Espera | de 3 a 15 minutos no bloco 1, conforme a internet | de 5 a 20 minutos |
| Espaço livre em disco | 10 GB bastam até o Módulo 4; 25 GB dão folga | 40 GB |
| Voltar ao zero | apagar e subir de novo | snapshot `limpa` |
| Isolamento | mais fraco: veja abaixo | mais forte |

A regra rápida: se `docker version` responde no computador dele e `multipass version` não, é o caminho A, sem instalar mais nada. Não é caminho de segunda: todos os laboratórios dos módulos 0 a 4 funcionam nos dois, com os mesmos comandos dentro da caixa.

O que o caminho A perde, dito sem rodeio: a caixa dele é um contêiner *privilegiado*, porque o Docker só roda dentro de outro Docker assim. Um alvo que escapasse do próprio contêiner e virasse root na caixa teria como chegar à máquina virtual do Docker Desktop e, dali, às pastas que ele enxerga. Continua valendo o principal: nenhuma pasta dele é montada, nenhuma credencial entra e toda porta abre só em `127.0.0.1`. Para os alvos dos primeiros módulos, que são apps conhecidos de treino, o risco é aceitável. Nos módulos 9 e 10, em que roda código de estranho de propósito, a VM é melhor.

## Bloco 0. Pré-requisitos (no computador)

**Nos dois caminhos:** Burp Suite Community instalado pela página oficial (é o bloco 7, e dá para adiar), e um terminal aberto **na pasta da sala**. No Windows: no Explorador de Arquivos, abra a pasta `seguranca`, clique com o botão direito num espaço vazio e escolha "Abrir no Terminal". Todo comando "no computador" deste roteiro parte dessa pasta. Confira:

```
dir oficina-kit
```

Confere: aparecem `devcontainer`, `juice-shop` e `verificar-0-2.sh`. O kit já vem com a sala; não há nada para baixar nem copiar à mão. *Se disser que não existe:* ou o terminal está em outra pasta (o começo da linha mostra qual), ou a sala dele está desatualizada. Ela se atualiza sozinha ao abrir um chat novo; à mão, é `git pull` nessa mesma pasta. Se ainda assim não houver kit, use a seção "Sem o kit", no fim.

**Caminho A:** Docker Desktop aberto, com o ícone da baleia parado, e 10 GB livres em disco. Confira:

```
docker version
node --version
```

Confere: o `docker version` mostra duas partes, `Client` e `Server`. *Se só aparecer `Client` e um erro,* o Docker Desktop está fechado ou ainda ligando: abra-o, espere um minuto e repita.

**Caminho B:** virtualização ligada na BIOS/UEFI, Multipass instalado pela página oficial, 40 GB livres. No Windows, o Multipass aceita 10 ou 11, nas edições Home, Pro e Enterprise, e pede o recurso Virtual Machine Platform ligado; não é preciso ter Hyper-V completo nem VirtualBox. Confere: `multipass version` responde. No Windows, ele não liga `local.privileged-mounts`: a oficina não monta pasta nenhuma do computador. *Se sair diferente:* `multipass` não reconhecido logo depois de instalar é terminal antigo; abrir outro resolve. Erro de virtualização no `launch` do bloco 1 é a BIOS ou, no Windows, o Virtual Machine Platform desligado, que pede reiniciar o computador. Se a máquina dele não roda VM de jeito nenhum, vá pelo caminho A.

## Bloco 1. A caixa (no computador)

### Caminho A: Docker Desktop

```
node oficina-kit/devcontainer/caixa.mjs subir
```

Baixa cerca de 1 GB (Ubuntu, Docker, Node, Supabase CLI e Claude Code, tudo em versão fixada) e monta a caixa. Passam muitas linhas começando com `#`, e numa delas (`#7`) ele fica alguns minutos: é normal. Depois copia o kit para dentro.

Confere: as últimas linhas dizem `Caixa ligada, com o kit em ~/oficina/kit.` Para entrar:

```
node oficina-kit/devcontainer/caixa.mjs entrar
```

Confere: o começo da linha muda para `ubuntu@oficina:~/oficina$`. Dali em diante ele está **dentro da caixa**, num Linux, e é ali que rodam os blocos marcados "na caixa". `exit` sai. Combine que ele deixe dois terminais abertos, um em cada lugar: confundir os dois é o tropeço mais comum desta montagem. Para colar no terminal do Windows, botão direito ou Ctrl+V.

*Se sair diferente:* a própria mensagem diz o que fazer, e rodar o `subir` de novo é sempre seguro. `O Docker não respondeu` é o Docker Desktop fechado. `port is already allocated` ou `ports are not available` é um programa dele usando a porta que a mensagem cita (um servidor de desenvolvimento na 8000, por exemplo): feche-o e repita. `the input device is not a TTY`, no `entrar`, é o Git Bash: use o PowerShell.

### Caminho B: VM

```
multipass launch 24.04 --name oficina --cpus 4 --memory 8G --disk 40G --timeout 1800 --cloud-init oficina-kit/cloud-init.yaml
multipass info oficina
```

Com 8 GB de RAM no computador, `--memory 4G` (sobe depois, com a VM parada, por `multipass set local.oficina.memory=8G`). Confere: `State: Running`, um `IPv4` e **`Mounts: --`**. Para entrar, `multipass shell oficina`. Armadilha a dizer: `multipass shell` ou `multipass start` sem nome cria a instância `primary`, que no Mac e no Linux monta o home dele; sempre com o nome `oficina`.

*Se sair diferente:* `timed out waiting for initialization` costuma ser só o `cloud-init` ainda instalando. Entre com `multipass shell oficina` e rode `cloud-init status --wait`; terminou em `done`, siga. Se aparecer um caminho em `Mounts`, rode `multipass umount oficina` e confira de novo. `Name` como `primary`: ele esqueceu o nome; `multipass delete --purge primary` e recomece.

## Bloco 2. O núcleo (na caixa)

```
docker version --format '{{.Server.Version}}'
node --version; git --version; supabase --version; claude --version
bwrap --version; socat -V | head -1
```

Confere: todos respondem, e `claude --version` mostra 2.1.341 ou posterior (abaixo disso, `claude update` e confere de novo: é a versão em que o sandbox passou a esconder `~/.ssh` e `~/.aws` por padrão). A montagem instala tudo e põe `ubuntu` no grupo `docker`; lembre que esse grupo equivale a root dentro da caixa, e que a fronteira é a caixa. Depois, `claude` uma vez para entrar com a conta do Claude (só ela). O navegador não abre sozinho lá de dentro: ele copia o endereço que aparece, abre no navegador do computador, entra na conta e cola de volta o código. `/exit` sai do Claude. Nenhum `gh auth login`, `vercel login`, `supabase login` ou chave de nuvem.

Se sair diferente: na VM, `permission denied` no `docker version` é a sessão aberta antes de o usuário entrar no grupo; `exit` e `multipass shell oficina` de novo. `command not found` na VM quer dizer que o `cloud-init` falhou no meio: `cloud-init status --long` mostra onde, e o item se instala pela página oficial. No Docker Desktop, `command not found` em todos é terminal errado: ele está no computador, não na caixa.

## Bloco 3. Pastas e kit

**Caminho A:** já está feito, o `subir` copiou o kit. Só confira, abaixo. Quando a sala trouxer um kit mais novo, `node oficina-kit/devcontainer/caixa.mjs atualizar`, no computador, leva para a caixa sem apagar o que ele fez.

**Caminho B:** na caixa, `mkdir -p ~/oficina ~/alvos`. No computador:

```
multipass transfer -r oficina-kit oficina:/home/ubuntu/oficina/kit
```

Confere, nos dois (na caixa): `ls ~/oficina/kit` mostra `juice-shop` e `verificar-0-2.sh`. O kit entra do computador para a caixa; da caixa para o computador só volta texto de evidência.

## Bloco 4. A rede interna (na caixa)

```
docker network create --internal lab
docker network inspect lab --format 'internal={{.Internal}}'
```

Confere: `internal=true`. Pergunte o que essa rede ainda alcança (o gateway, portanto serviço da própria caixa em `0.0.0.0`) antes de seguir. Se der `internal=false`, a rede já existia sem a opção: `docker network rm lab` e crie de novo.

## Bloco 5. O alvo atrás da borda (na caixa)

```
cd ~/oficina/kit/juice-shop
echo $OFICINA_IP
docker compose up -d
docker compose ps
ss -tln | grep ':3000'
```

O compose do kit põe o `juice-shop` só em `lab` e a `borda` (proxy reverso) em `lab` e numa rede comum, publicando `${OFICINA_IP}:3000`. `OFICINA_IP` é o endereço da caixa, e já vem preenchido a cada entrada. São uns 150 MB de download. Confere: o `echo` mostra um IP (anote: é o `IP-DA-CAIXA` do resto do roteiro); os dois serviços aparecem com status `Up`; a linha do `ss` mostra `<IP-DA-CAIXA>:3000` na **primeira** coluna de endereço, nunca `0.0.0.0:3000` nem `*:3000`. O `0.0.0.0:*` que aparece depois, na segunda coluna, é de onde podem conectar, e está certo.

Se sair diferente: `cannot assign requested address` é `OFICINA_IP` antigo, porque o IP da caixa pode mudar depois de reiniciar o computador: saia da caixa, entre de novo e repita o `docker compose up -d`. Erro 502 ao abrir a porta 3000 logo depois do `up` é o Juice Shop ainda iniciando, com a `borda` já no ar: espere um minuto e tente de novo. `network lab ... could not be found` é o bloco 4 que ficou para trás. `0.0.0.0:3000` no `ss` é a linha de `ports` sem o endereço na frente: não siga assim.

## Bloco 6. A prova da rede (na caixa)

O Juice Shop é uma imagem distroless: não tem shell nem `curl`. O teste usa o Node do próprio contêiner:

```
docker exec juice-shop /nodejs/bin/node -e "fetch('https://example.com').then(r=>console.log('SAIU',r.status),e=>console.log('BLOQUEADO',e.cause?.code||e.message))"
docker run --rm node:24.24.0-trixie-slim node -e "fetch('https://example.com').then(r=>console.log('SAIU',r.status),e=>console.log('BLOQUEADO',e.cause?.code||e.message))"
```

Confere: o primeiro imprime `BLOQUEADO EAI_AGAIN` (o nome nem chega a ser resolvido; outro código de DNS ou de conexão também vale); o segundo, o controle fora de `lab`, imprime `SAIU 200`. Na primeira vez ele baixa uns 90 MB, e as linhas `Pulling` vêm antes. Se o controle também falhar, o teste não prova nada: a caixa está sem internet, e isso se resolve antes de seguir. Esta é a ideia que a trilha repete: teste que não pode falhar não prova nada. Se o primeiro imprimir `SAIU`, o alvo tem uma segunda rede: `docker inspect -f '{{json .NetworkSettings.Networks}}' juice-shop` tem de listar só `lab`.

## Bloco 7. O navegador de laboratório (no computador)

Burp, aba Proxy > Intercept, "Open browser"; interceptação desligada ("Intercept is off"). No navegador que abriu, o endereço do alvo:

| Caminho | Juice Shop |
|---|---|
| A, Docker Desktop | `http://127.0.0.1:3080` |
| B, VM | `http://<IP-DA-CAIXA>:3000` |

No caminho A o endereço é outro porque o computador não alcança o IP da caixa; o Docker Desktop leva a 3080 do computador, só em `127.0.0.1`, até a 3000 dela. Em qualquer aula que diga "pelo IP da VM", ele usa `127.0.0.1` com a porta que o `./oficina subir` mostrar.

Confere: a loja do Juice Shop aparece, e a aba HTTP history mostra as requisições para esse endereço. Ele não configura o navegador do dia a dia para o Burp e não instala o certificado do Burp no sistema. Se aparecer 502, o Juice Shop ainda está subindo: espere um minuto e recarregue. Se a página não abrir, teste de dentro da caixa com `curl -sI http://$OFICINA_IP:3000`: se lá responde, o problema está entre o computador e a caixa (endereço trocado, IP antigo, VPN ligada); se não, volte ao bloco 5. Página parada, carregando para sempre, é a interceptação ligada. Alternativa sem Burp, só até a 2.1: um perfil de navegador novo, sem login em nada e sem extensões.

## Bloco 8. Nada de credencial na caixa

Na caixa:

```
gh auth status 2>&1 | head -2
ls -la ~/.ssh ~/.aws 2>&1
echo "agente SSH: ${SSH_AUTH_SOCK:-nenhum}"
git config --global --get credential.helper || echo "sem credential helper"
env | grep -iE 'token|secret|api_key|password' || echo "nenhuma variavel suspeita"
```

Confere: `gh` não instalado (`command not found`) ou sem login; `~/.aws` inexistente; `agente SSH: nenhum`; sem credential helper; nenhuma variável suspeita. `~/.ssh`: no caminho A, não existe (`No such file or directory` é a resposta certa); no B, só tem `authorized_keys`, a chave pública com que o Multipass entra na VM, não uma chave dele. No caminho B, rode também no computador `multipass info oficina` de novo: `Mounts: --`.

Se aparecer alguma credencial, não basta apagar o arquivo: ela esteve numa caixa feita para ser invadida. Troque a credencial no serviço de origem, remova da VM e repita o bloco. Se apareceu antes do primeiro alvo, é só susto, e é para isso que o bloco existe.

## Bloco 9. O agente contido (na caixa)

Ele cria `~/.claude/settings.json` (configuração de usuário da caixa: vale em toda pasta dela, inclusive num repositório clonado, e um deny daqui vence um allow de projeto). Cole tudo de uma vez; a primeira linha e a última são o que grava o arquivo:

```
mkdir -p ~/.claude && cat > ~/.claude/settings.json <<'FIM'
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
FIM
```

Por que `//**/.env` e não `.env`: o padrão sem prefixo só pega abaixo da pasta onde a sessão começou; o `//` ancora na raiz e pega qualquer `.env` da caixa. Por que repetir com `~/`: no Linux, o sandbox ignora um curinga logo depois da raiz, e só a forma com `~/` esconde o arquivo de um script. Depois:

```
mkdir -p ~/oficina/teste && echo 'SEGREDO_FALSO=nao-e-real-0-2' > ~/oficina/teste/.env
cd ~/oficina && claude
```

Dentro do Claude Code: `/sandbox`, que deve mostrar o sandbox ligado. Só na VM montada sem o kit (o kit já resolve), pode aparecer apenas a aba Dependencies acusando a restrição do AppArmor do Ubuntu; aí ele segue a seção "Add an AppArmor profile for bubblewrap" da página "Troubleshoot Bash sandboxing" (link no `referencias.md`, marco `agente-contido`): cria o perfil, recarrega o AppArmor, reinicia o Claude Code e abre `/sandbox` de novo. Enquanto a restrição estiver lá, os comandos rodam sem sandbox, então não siga sem resolver.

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

## Bloco 10. Conferência e guarda

Na caixa, nos dois caminhos:

```
bash ~/oficina/kit/verificar-0-2.sh
```

Repete os blocos 4 a 9 e imprime `OK` ou `FALHOU` por item, com a dica do conserto embaixo. Confere: a penúltima linha é `0.2: passa. Todos os itens OK.` O Juice Shop tem de estar de pé.

### Caminho A: Docker Desktop

Leve a evidência para o computador (no computador, na pasta da sala):

```
node oficina-kit/devcontainer/caixa.mjs trazer oficina/evidencias/verificar-0-2.txt ../oficina-seguranca
```

Confere: `Trazido para ...\oficina-seguranca`. Esse comando cria a pasta, ao lado de `seguranca`. Aqui não há snapshot; o que faz o papel dele é apagar e montar de novo, o que leva menos de um minuto, porque a montagem fica guardada (os alvos e o login do Claude se refazem):

```
node oficina-kit/devcontainer/caixa.mjs apagar --sim
node oficina-kit/devcontainer/caixa.mjs subir
```

Ele não precisa rodar isso agora. Antes de um dia apagar, traga o que quiser guardar.

**Nos outros dias.** `node oficina-kit/devcontainer/caixa.mjs parar` desliga a caixa e guarda tudo. Depois de reiniciar o computador ela também fica desligada. Para voltar: Docker Desktop aberto, `... caixa.mjs subir` (segundos), `... caixa.mjs entrar` e, na caixa, `cd ~/oficina/kit && ./oficina subir`, porque o Juice Shop não volta sozinho.

### Caminho B: VM

No computador:

```
multipass stop oficina
multipass snapshot oficina --name limpa
multipass start oficina
multipass list --snapshots
```

Confere: a linha `oficina  limpa`. O Juice Shop não volta sozinho depois de um `stop`, porque o compose não manda reiniciar: sempre que a VM religar, ele entra na caixa e roda `cd ~/oficina/kit && ./oficina subir`. `node oficina-kit/verificar-host-0-2.mjs`, no computador, confere o `Mounts` e o snapshot. Voltar ao limpo é `multipass restore oficina.limpa`, com a VM parada; ele perde o que fez desde o snapshot, e é para isso que serve. Para guardar evidência: crie uma vez a pasta (`mkdir ../oficina-seguranca`) e rode `multipass transfer oficina:/home/ubuntu/oficina/evidencias/verificar-0-2.txt ../oficina-seguranca/`.

## Sem o kit

Só para quem vai pela VM e não tem a pasta `oficina-kit/` na sala; o caminho A depende do kit. No bloco 1, o mesmo `multipass launch` sem `--cloud-init` e o que vem depois. Na caixa, ele instala pelas páginas oficiais: o Docker Engine (link no `referencias.md`), com `sudo usermod -aG docker ubuntu` e uma sessão nova depois; o Node.js LTS (https://nodejs.org/en/download); a Supabase CLI (https://supabase.com/docs/guides/local-development/cli/getting-started); o Claude Code (link no `referencias.md`); e `sudo apt-get install -y bubblewrap socat`. Confira com os comandos do bloco 2, entre no `claude` uma vez com a conta do Claude (só ela) e crie as pastas: `mkdir -p ~/oficina ~/alvos`.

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

No bloco 5, antes do `docker compose up -d`, preencha o endereço à mão: `export OFICINA_IP=<IP que o multipass info mostra>`. O resto dos blocos vale igual. Sem o `verificar-0-2.sh`, a conferência do bloco 10 é ler de novo as saídas dos blocos 4 a 8. Quando o Juice Shop subir, os avisos no log sobre desafios de chatbot sem acesso a `localhost:11434` são esperados: eles pedem um modelo de linguagem que a trilha não usa aqui.
