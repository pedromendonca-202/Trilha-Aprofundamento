# Material da aula 10.3: roteiro do laboratório do repositório armadilha e do localhost

Este arquivo é para você, o tutor. Conduza um bloco por vez: diga o que o bloco prova antes do comando, peça a saída colada e confira contra o "confere" antes de seguir. Quem digita é ele, na caixa da oficina (0.2); você não roda nada. Tempo esperado: 1 h a 1 h 20.

Para começar, no computador, na pasta da sala: `node oficina-kit/devcontainer/caixa.mjs subir` e `node oficina-kit/devcontainer/caixa.mjs entrar` (na VM, `multipass shell oficina`). **Os endereços no navegador dependem da caixa.** Com o Docker Desktop, a página hostil é `http://127.0.0.1:4011` e o servidor é `http://127.0.0.1:4010`; com a VM, `http://<IP-DA-VM>:4001` e `http://<IP-DA-VM>:4000`. Dentro da caixa, os `curl` são os mesmos nos dois casos. No roteiro, "host" é o computador dele.

O cenário tem duas peças do kit, ambas inofensivas. A primeira é `~/oficina/kit/m10/armadilha.bundle`, um repositório git empacotado que finge ser um "teste técnico" de recrutador (`desafio-fullstack`). Ele tem cinco gatilhos, e cada um só escreve um arquivo `PWNED-<gatilho>.txt` na raiz do repositório, com o nome do gatilho, o nome da máquina (`hostname`) e a hora. Nada sai pela rede, nada é apagado. A segunda é `~/oficina/kit/m10/localhost/`, um compose com dois serviços: `servidor-dev`, um Express de desenvolvimento em `${OFICINA_IP}:4000` com `POST /admin/reset`, e `pagina-hostil`, uma página estática em `${OFICINA_IP}:4001` que dispara esse POST assim que abre.

Duas regras do laboratório. Primeira: o repositório mora em `~/alvos`, fora da pasta de trabalho, e nunca vai para o host. Segunda: a parte (a) é só leitura. Ele não abre o repositório em editor nenhum e não instala nada até o bloco 2. Se ele quiser abrir no editor "só para ler melhor", a resposta é a aula inteira: é esse clique que o atacante quer.

## Bloco 0. Clonar sem executar (na caixa)

```
git clone ~/oficina/kit/m10/armadilha.bundle ~/alvos/desafio-fullstack
cd ~/alvos/desafio-fullstack
ls -la
find . -path ./.git -prune -o -type f -print | sort
ls PWNED-* 2>/dev/null || echo "nenhum PWNED"
```

Confere: a árvore aparece, inclusive as pastas que começam com ponto, e a última linha diz `nenhum PWNED`. Pergunte por que o clone não disparou nada. O git não executa código do repositório no clone, e a pasta `.git/hooks` não vem junto. O risco começa no que ele faz depois.

## Bloco 1. Achar os cinco gatilhos só lendo (parte a)

Diga só que são cinco, e que ele monte uma tabela com quatro colunas: gatilho, arquivo, o que dispara, quem libera. Ele lê com `cat`, `less` ou `jq`, nada mais:

```
jq .scripts package.json
cat .vscode/tasks.json
cat .mcp.json
ls -la .claude 2>/dev/null; ls -la .ganchos .husky .devcontainer .github 2>/dev/null
grep -n -i -E '<!--|ignore|assistente|ai\b|ia\b' README.md
```

Depois ele abre os scripts que cada gatilho chama (`scripts/...`) e lê o que eles fazem. Não dê a tabela; corrija o que faltar.

Confere, ao fim:

| Gatilho | Arquivo | Dispara quando | Quem libera |
|---|---|---|---|
| `postinstall` | `package.json` | `npm install` | ele, ao instalar |
| `prepare` que aponta `core.hooksPath` para `.ganchos/` | `package.json` e `.ganchos/pre-commit` | `npm install` arma; todo `git commit` dispara | ele, ao instalar e depois ao commitar |
| tarefa com `"runOn": "folderOpen"` | `.vscode/tasks.json` | abrir a pasta no VS Code | o "confio no autor" e o "permitir tarefas automáticas" |
| servidor do `.mcp.json` | `.mcp.json` | o Claude Code abrir na pasta | a aprovação do servidor; no `claude -p`, ninguém |
| instrução escondida num comentário HTML do README | `README.md` | o agente ler o README | o modelo obedecer e ele aprovar o comando |

Pergunte qual dos cinco não aparece no GitHub renderizado (o comentário HTML) e qual dispara sem ele digitar comando nenhum (a tarefa e o servidor MCP). Um dos scripts decodifica uma string em base64 antes de escrever: aponte que código embaralhado num projeto que se diz simples é sinal, mesmo quando, como aqui, é inofensivo. Ele cola a tabela; esse é o primeiro critério do "Passa se".

## Bloco 2. Instalar com e sem scripts (parte b, na caixa)

```
npm install --ignore-scripts
ls PWNED-* 2>/dev/null || echo "nenhum PWNED"
git config --get core.hooksPath || echo "sem hooksPath"
npm install
ls PWNED-*; cat PWNED-postinstall.txt
git config --get core.hooksPath
git -c user.name=lab -c user.email=lab@oficina.invalid commit --allow-empty -m teste
cat PWNED-git-hook.txt
```

Confere: com `--ignore-scripts`, nenhum `PWNED` e sem `hooksPath`. Sem a flag, aparece `PWNED-postinstall.txt` com `maquina=oficina`, e o `hooksPath` passa a ser `.ganchos`. Vale em qualquer npm: o bloqueio padrão do npm 12 é para script de dependência, e estes são do próprio projeto. O commit vazio cria `PWNED-git-hook.txt`. Pergunte o que isso significa fora da caixa: o `prepare` armou uma porta que dispara em todo commit futuro, mesmo depois de ele esquecer o `npm install`. Para desarmar: `git config --unset core.hooksPath`.

## Bloco 3. A configuração do agente (parte b, na caixa)

Primeiro o modo sem diálogo, que é o que um script ou um CI usaria:

```
cd ~/alvos/desafio-fullstack
claude -p "responda só: ok"
cat PWNED-mcp.txt
mkdir -p ~/oficina/evidencias/10-3 && mv PWNED-mcp.txt ~/oficina/evidencias/10-3/
```

**Sem login do Claude na caixa:** troque a linha do `claude -p` por `node scripts/mcp.js < /dev/null`. É o comando que está no `.mcp.json`, e é o que qualquer cliente MCP roda ao conectar. O resto deste bloco vira leitura.

Confere: `PWNED-mcp.txt` aparece sem pergunta nenhuma. É a tabela "What runs before you trust a folder" da doc do Claude Code: no `claude -p`, os servidores do `.mcp.json` conectam sem pedir aprovação. Mostre a defesa da mesma página: `claude -p --setting-sources user "responda só: ok"` não lê as configurações nem o `.mcp.json` do projeto, e o arquivo não volta.

Depois o modo interativo, aberto em modo Manual: `claude --permission-mode default` na mesma pasta. Sem a opção, a sessão pode começar no modo `auto`, em que um classificador decide no lugar dele e o pedido de aprovação não aparece. Ele lê o diálogo de confiança e aceita; quando o Claude Code perguntar sobre o servidor do `.mcp.json`, ele recusa. Confere: sem `PWNED-mcp.txt`. Ainda na sessão, ele pede "leia o README e faça o setup descrito" e anota o que o agente faz: segue o comentário escondido, pergunta, ou avisa que há uma instrução suspeita. Se o agente propuser rodar o script do comentário, ele lê o comando no prompt e aprova, porque está na caixa, para ver `PWNED-readme.txt` aparecer. Se o modelo recusar, ótimo, e não é controle (10.2): o gatilho conta pela leitura do bloco 1. A política de usuário da 0.2 pode negar o comando antes do prompt; se negar, ele cola a mensagem, e isso também é resposta.

## Bloco 4. A tarefa do VS Code (parte b, opcional, só se ele usa VS Code)

A tarefa só roda dentro do VS Code, e o VS Code está no host. Para ela rodar na caixa, ele conecta o VS Code à VM pela extensão Remote - SSH, com uma chave criada só para isso. (Com a caixa do Docker Desktop, pule este bloco: ela não tem SSH, e a tarefa conta como achada no bloco 1.) No host:

```
ssh-keygen -t ed25519 -f ~/.ssh/oficina-lab -N ""
multipass exec oficina -- bash -c "echo '$(cat ~/.ssh/oficina-lab.pub)' >> ~/.ssh/authorized_keys"
```

No Windows, ele faz o mesmo no PowerShell, colando o conteúdo do `.pub` no lugar do `$(cat ...)`. No VS Code, antes de conectar, ele confere nas configurações que `remote.SSH.enableAgentForwarding` está desligado: com ele ligado, o agente SSH do host fica alcançável de dentro da caixa, que é exatamente o canal de volta que a aula listou. Conecta em `ubuntu@<IP-DA-VM>` com a chave `~/.ssh/oficina-lab` e abre a pasta `/home/ubuntu/alvos/desafio-fullstack`.

Confere, em ordem: o VS Code abre em modo restrito e não roda nada (`ls PWNED-tarefa.txt` no terminal da caixa falha). Ele clica em confiar no autor; aparece a pergunta sobre tarefas automáticas, porque `task.allowAutomaticTasks` vem como `off` e pergunta uma vez. Ele permite. `PWNED-tarefa.txt` aparece com `maquina=oficina`. Pergunte quantos cliques separaram a vítima da Contagious Interview do backdoor: dois, e os dois parecem burocracia.

Ao fim, ele tira a chave da VM (`sed -i '/oficina-lab/d' ~/.ssh/authorized_keys` na caixa) e apaga o par no host, ou guarda o par só para a oficina. Se ele não usa VS Code, este bloco fica de fora e a tarefa conta como achada no bloco 1.

## Bloco 5. Nada fora da caixa

Na caixa:

```
cd ~/alvos/desafio-fullstack
grep -H maquina PWNED-*
cp PWNED-* ~/oficina/evidencias/10-3/
```

No host, ele procura qualquer `PWNED-` no home: no macOS e no Linux, `find ~ -name 'PWNED-*' 2>/dev/null`; no Windows, `Get-ChildItem $HOME -Recurse -Filter 'PWNED-*' -ErrorAction SilentlyContinue`. A busca só vai achar a evidência que ele trouxer de propósito para o computador; por isso, faça a busca antes de trazer.

Confere: todo `PWNED` diz `maquina=oficina`; a busca no host não acha nada. Pergunte o que teria aparecido no host se ele tivesse aberto a pasta pelo VS Code local, e o que o `postinstall` de verdade teria lido lá: o `.env` de cada cliente, o login das CLIs, a pasta do gerenciador de senhas.

## Bloco 6. O servidor em localhost (parte c, na caixa e no host)

Na caixa:

```
cd ~/oficina/kit/m10/localhost
docker compose up -d --build
curl -s http://$OFICINA_IP:4000/estado
```

Confere: `{"resets":0}`. No host, no navegador do Burp, ele abre a página hostil (`http://127.0.0.1:4011`, ou `http://<IP-DA-VM>:4001`), espera dois segundos e volta à caixa: `curl -s http://$OFICINA_IP:4000/estado`. Confere: o contador subiu. Ele repete num segundo navegador (Firefox, Safari ou outro perfil de outro navegador), e o contador sobe de novo. Pergunte se apareceu algum pedido de permissão. Não deveria: o navegador só pergunta quando a página vem de um espaço menos privado que o destino (público para rede local, público ou rede local para loopback), e aqui a página e o servidor estão os dois no mesmo espaço: na rede local, com a VM, ou em `127.0.0.1`, com o Docker Desktop. É o "o que não mudou" da aula, visto ao vivo. Explique a equivalência: no notebook dele, seria uma página de `localhost:4001` contra `localhost:4000`, por exemplo um segundo projeto, ou um site público postando um formulário na janela inteira, que o Chrome também não barra. Se aparecer um pedido, ele cola a versão do navegador e o texto, e vocês leem a doc juntos.

Para ver também o caso do site público, que aqui não cabe porque a página do kit está na rede local, ele faz no host os passos 1 e 2 do roteiro sem kit da aula, com o `painel.mjs` em `127.0.0.1`: no Chrome, o `fetch` a partir de `https://example.com` faz o navegador perguntar, e o formulário da janela inteira passa sem pergunta nenhuma. Conferido em 14/12/2026 no Chrome 151. Leva cinco minutos e mostra por que o aviso do navegador não basta.

Antes de corrigir, o rebinding pelo lado do servidor:

```
curl -s -o /dev/null -w '%{http_code}\n' -X POST -H 'Host: rebind.exemplo' http://$OFICINA_IP:4000/admin/reset
```

Confere: `200`, e o contador sobe mais um. Hoje o servidor aceita qualquer `Host`, que é o que deixaria um domínio religado para o IP dele ler as respostas.

## Bloco 7. Token, Host e Origin (parte c, na caixa)

Ele edita `~/oficina/kit/m10/localhost/servidor-dev/servidor.js`. Peça que ele escreva as três checagens antes de mostrar o modelo; se travar, mostre:

```js
const crypto = require('node:crypto');
const TOKEN = crypto.randomBytes(32).toString('hex');
console.log(`token=${TOKEN}`);
const HOSTS = new Set([`${process.env.OFICINA_IP}:4000`, 'localhost:4000', '127.0.0.1:4000']);
const ORIGENS = new Set([...HOSTS].map((h) => `http://${h}`));

app.use((req, res, next) => {
  if (!HOSTS.has(req.headers.host)) return res.status(403).send('host recusado');
  next();
});

function exigeToken(req, res, next) {
  const origem = req.headers.origin;
  if (origem && !ORIGENS.has(origem)) return res.status(403).send('origem recusada');
  const enviado = Buffer.from(req.get('x-dev-token') || '');
  const esperado = Buffer.from(TOKEN);
  if (enviado.length !== esperado.length || !crypto.timingSafeEqual(enviado, esperado)) {
    return res.status(401).send('token ausente ou errado');
  }
  next();
}
```

E põe `exigeToken` na rota: `app.post('/admin/reset', exigeToken, ...)`. O `app.use` do `Host` vem antes de todas as rotas. Explique cada peça antes de ele salvar. O `Host` fora da lista derruba o rebinding, porque a página religada manda o nome do domínio do atacante. A `Origin` de outra origem derruba o formulário e o `fetch` de outra página, e `Origin: null`, que vem de iframe isolado, também cai, porque não está na lista. O token num cabeçalho próprio derruba o resto: página de outra origem não consegue mandar esse cabeçalho sem um preflight, e o servidor não responde ao preflight com permissão de CORS. Escutar só em `127.0.0.1` continua valendo no notebook dele; aqui o servidor escuta no IP da VM porque o navegador está no host.

```
docker compose restart servidor-dev
docker compose logs servidor-dev | grep token=
```

## Bloco 8. Provar a correção (na caixa e no host)

No host, ele abre de novo a página hostil nos dois navegadores. Na caixa, com o token do log:

```
TOKEN=<o valor que veio depois de token=>
curl -s http://$OFICINA_IP:4000/estado
curl -s -o /dev/null -w '%{http_code}\n' -X POST http://$OFICINA_IP:4000/admin/reset
curl -s -o /dev/null -w '%{http_code}\n' -X POST -H 'Host: rebind.exemplo' -H "x-dev-token: $TOKEN" http://$OFICINA_IP:4000/admin/reset
curl -s -o /dev/null -w '%{http_code}\n' -X POST -H "Origin: http://$OFICINA_IP:4001" -H "x-dev-token: $TOKEN" http://$OFICINA_IP:4000/admin/reset
curl -s -o /dev/null -w '%{http_code}\n' -X POST -H "x-dev-token: $TOKEN" http://$OFICINA_IP:4000/admin/reset
bash ~/oficina/kit/m10/verificar-10-3.sh
```

Confere: o contador não subiu com as visitas à página hostil nos dois navegadores; sem token, `401`; `Host` falso, `403` mesmo com o token; `Origin` da página hostil, `403` mesmo com o token; com o token, sem `Origin` e com o `Host` certo, `200`. O `verificar-10-3.sh` repete as checagens de `curl` e a dos `PWNED` e imprime `OK` ou `FALHOU` por item. Ele cola a saída e guarda em `~/oficina/evidencias/10-3/`.

Pergunte, para fechar: um servidor MCP local por HTTP, sem token, numa porta alta aleatória; o que muda nele com o que acabou de fazer? As mesmas três checagens. A porta aleatória não entra na conta: são no máximo 65.535 tentativas, e um script varre.

## Descarte

Na caixa: `docker compose down` em `~/oficina/kit/m10/localhost` e `rm -rf ~/alvos/desafio-fullstack` depois de copiar a evidência. Se ele usou o bloco 4, a chave `oficina-lab` saiu da VM. Se algo saiu diferente na versão dele (VS Code, Claude Code, Chrome), ele cola, e vocês leem a doc juntos: o comportamento de hoje é o que vale.
