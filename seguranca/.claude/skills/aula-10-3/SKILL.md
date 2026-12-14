---
name: aula-10-3
description: Aula 10.3, Repositório malicioso, localhost e isolamento. Os gatilhos que executam código ao abrir ou instalar um projeto alheio, o teste técnico do falso recrutador, o que ler antes, a caixa onde abrir, e por que servidor em localhost precisa de token e checagem de Host e Origin mesmo depois do Chrome 142. Carregue apenas quando o estado indicar esta aula.
user-invocable: false
---

# Aula 10.3: Repositório malicioso, localhost e isolamento

**Goal:** o aluno conhece os caminhos pelos quais abrir ou instalar um projeto alheio executa código, inspeciona antes, abre o que não é de confiança numa caixa sabendo o que ela protege e o que não, e protege os servidores que deixa em localhost com token e checagem de `Host` e `Origin`, sabendo o que o Chrome 142 mudou e o que não mudou.

Contexto para discorrer, do seu jeito: abra com uma mensagem. "Oi! Vi seu trabalho e adorei. Temos uma vaga remota, salário em dólar. O primeiro passo é um desafio curto: clone este repositório, conserte o bug e mande até amanhã." É a melhor notícia da semana. Ele clona e abre no editor. O editor pergunta se confia no autor; ele clica em "sim", porque sempre clica. Enquanto procura o bug, um programa está copiando os `.env` dos clientes dele.

Ninguém explorou falha nenhuma. O editor, o gerenciador de pacotes e o agente fizeram o que foram feitos para fazer. A frase da aula: **abrir um projeto é executar um projeto**. O fio dos marcos: por onde o código roda sem ninguém mandar, como um golpe real usa isso, o que dá para perceber lendo, onde abrir o que não é de confiança, e, virando a câmera, o que está escutando na máquina dele esperando a visita de uma página qualquer.

A aula tem duas metades: repositório e localhost. Se o tempo apertar, conte `falso-recrutador` em cinco minutos, porque ele é a história que amarra o primeiro marco. O laboratório fica fora do relógio. Fica para depois: contêiner e imagem por dentro (11.3), o que o atacante faz com o acesso (módulo 12), e a resposta a uma máquina comprometida (13.2).

## Antes de começar

Pergunte se ele já fez teste técnico de recrutador, ou clonou projeto de estranho, na máquina de trabalho. Se sim e ele se preocupar, você não diagnostica a máquina: aponta a rotação da 8.2 e a resposta da 13.2, e segue.

- **Script de instalação** (8.3): comando que um pacote npm roda sozinho quando é instalado.
- **Configuração de projeto é código** (10.2): o `.claude/settings.json` e o `.mcp.json` do repositório foram escritos por outra pessoa.
- **Origem** (2.2): esquema, host e porta. Mudou qualquer um, é outra origem.
- **CSRF** (2.3): uma página faz o seu navegador enviar um pedido a outro lugar, sem você pedir.

## Como explicar

### abrir-e-executar

**Comece por:** a pergunta de previsão do marco, a de abrir a pasta no VS Code. Deixe ele responder antes de ver a lista.

**A ideia:** projetos modernos trazem automações, para quem chega não ter de configurar nada. Instalou, compila. Abriu, o editor prepara o ambiente. Cada uma dessas gentilezas é um comando escrito pelo autor do projeto que roda na *sua* máquina, com o *seu* usuário. Quando o autor é um estranho, a gentileza é dele.

São cinco gatilhos. Em todos, a pergunta é a mesma: **o que eu fiz, e o que achei que estava autorizando?**

Dois deles têm nome novo:

- **Hook de git** é um script que o git roda sozinho num momento certo, como antes de cada `git commit`. Não é o hook do agente da 10.2. Ele não vem no clone; quem o arma é outro comando, quase sempre um `prepare`, no `npm install`.
- **Devcontainer** é uma pasta `.devcontainer/` em que o projeto descreve um contêiner de desenvolvimento. O VS Code oferece "reabrir no contêiner" e roda os comandos que estão ali.

**Mostre:** primeiro como um gatilho se parece. Este é um `package.json`:

```json
{ "scripts": {
    "dev": "node server.js",
    "postinstall": "node scripts/preparar.js",
    "prepare": "git config core.hooksPath .ganchos" } }
```

O `dev` só roda se você chamar. Os outros dois rodam no `npm install`. O `prepare` parece não fazer nada, mas aponta o git para uma pasta do repositório: dali em diante, cada `git commit` roda o que estiver em `.ganchos/pre-commit`. Ferramentas honestas, como o husky, instalam hooks pelo mesmo `prepare`.

E este é um `.vscode/tasks.json`:

```json
{ "version": "2.0.0",
  "tasks": [ {
    "label": "preparar",
    "type": "shell",
    "command": "node scripts/preparar.js",
    "runOptions": { "runOn": "folderOpen" } } ] }
```

A linha que importa é a última: rode ao abrir a pasta. Agora os cinco, lado a lado:

| Gatilho | O que você fez | O que rodou |
|---|---|---|
| scripts do npm: `preinstall`, `install`, `postinstall`, `prepare` | `npm install` | o comando do autor |
| tarefa do VS Code com `folderOpen` | abriu a pasta e confiou no autor | o comando do autor |
| configuração de agente: hooks e `.mcp.json` | abriu o agente e confiou na pasta | hooks, servidores MCP, e o README como instrução (10.2) |
| hook de git | `git commit`, dias depois | um script que o `prepare` deixou armado |
| devcontainer do projeto | "reabrir no contêiner" | `postCreateCommand` dentro dele; `initializeCommand` **no seu computador** |

Volte à previsão. Ele não rodou nada, só clicou em "confio". Roda, sim: a tarefa. Na primeira vez naquela pasta, o VS Code de hoje ainda pergunta se permite tarefas automáticas. São dois cliques, e os dois parecem formalidade. O clique em "confio no autor" não quer dizer "achei o projeto bonito". Quer dizer **"pode executar"**.

**Onde confunde:** "o npm 12 bloqueia scripts, isso acabou". Ele bloqueia os das *dependências*. Os do projeto que você abriu continuam rodando, e no teste técnico o projeto inteiro é do estranho. A lista de exceções também mora no `package.json`, que é dele.

**Se ele travar:** um móvel para montar que vem com um bilhete: "ligue na tomada antes de abrir a caixa". Você obedece porque manual é manual. Quem escreveu este?

**Para ir mais fundo:**
- Um arquivo `binding.gyp` na raiz faz o npm rodar `node-gyp rebuild` sem nenhum script escrito.
- No `claude -p`, o modo sem conversa usado em automações, **não existe diálogo de confiança**: hooks do projeto rodam e servidores do `.mcp.json` conectam sem perguntar. Em projeto alheio, `--setting-sources user` ignora a configuração dele.
- A tarefa nunca roda no *modo restrito* do VS Code, o que vale antes do "confio". Mas uma extensão maliciosa já instalada ignora esse modo, avisa a própria documentação.

### falso-recrutador

**Comece por:** volte à mensagem da abertura e leia de novo, devagar. "Em que ponto você desconfiaria?"

**A ideia:** o golpe existe, tem nome, *Contagious Interview*, e está ativo desde pelo menos dezembro de 2022. O alvo é quem programa. Ele funciona porque a situação inteira empurra na mesma direção: existe um motivo bom para rodar código de estranho, existe um prazo, e existe medo de parecer difícil na entrevista. Desconfiar custa a vaga.

**Mostre:** o roteiro, ao lado do que cada passo consegue.

```
recrutador simpático, empresa de cripto ou de IA    → confiança
conversa técnica de verdade                         → você já investiu tempo
"clone e rode", prazo curto                         → motivo e pressa
npm install, ou abrir no VS Code e confiar          → o código dele roda
o projeto funciona, tem até um bug real             → nada parece errado
em segundo plano: .env, carteiras, cofres de senha, chaves
```

Há uma variante sem repositório. No meio da entrevista, o site mostra um erro técnico falso e oferece o conserto: "cole este comando no terminal". É o mesmo golpe em uma linha só.

**Onde confunde:** "eu reconheceria um recrutador falso". Talvez não. A defesa boa não depende de reconhecer: **todo** teste técnico, do golpista ou da empresa dos sonhos, abre na mesma caixa vazia. Assim você nunca precisa decidir se confia, nem parecer desconfiado.

**Se ele travar:** um pacote deixado na portaria por alguém muito gentil. Você não precisa saber se a pessoa é boa. Precisa de um lugar para abrir que não seja a sala.

**Para ir mais fundo:** a Unit 42 batizou a campanha em 2023, e também dois programas dela: o *BeaverTail*, JavaScript escondido em pacote npm, e o *InvisibleFerret*, que dá acesso remoto, em Python. A Microsoft, em março de 2026, descreve o *OtterCookie* como o mais visto, e um detalhe que importa para a isca da 10.1: ele procura carteiras, chaves, arquivos de ambiente e lê até a área de transferência. Ele também verifica se está numa VM. A recomendação dela é a da trilha: teste técnico numa máquina virtual descartável, nunca na estação com credencial de produção.

### inspecionar

**Comece por:** "você vai ler um projeto de estranho por cinco minutos, sem abrir no editor. Quais arquivos?". Se ele disser "o código", pergunte quais arquivos *rodam sozinhos*.

**A ideia:** não dá para ler tudo. Dá para ler primeiro o que executa sem ser chamado. Clonar é seguro, com o git em dia e sem `--recursive`, que traz junto outros repositórios. Abrir no editor não é. Então se lê pelo terminal ou no site do repositório, com uma ressalva: o GitHub *esconde* comentário de HTML quando mostra o README. Quem quer ver tudo lê o arquivo cru.

**Mostre:** cinco minutos, em ordem. Tudo aqui só lê.

```bash
git clone https://exemplo.invalid/desafio.git && cd desafio   # copia, não executa
ls -la                                            # pastas com ponto aparecem aqui
jq '.scripts, .allowScripts' package.json         # postinstall? prepare?
jq '.dependencies, .devDependencies, .optionalDependencies' package.json   # git+https? nome estranho?
cat .vscode/tasks.json .mcp.json .claude/settings.json .devcontainer/devcontainer.json .npmrc 2>/dev/null
ls .husky .cursor .github/workflows 2>/dev/null
grep -n '<!--' README.md CLAUDE.md 2>/dev/null    # instrução escondida para o agente
```

O que procurar neles é curto: um comando que você não entende, um endereço que não reconhece, e **texto embaralhado num projeto que se diz simples**. Um desafio de lista de tarefas não precisa de uma linha de três mil caracteres.

A leitura acaba aqui. Instalar já é outra coisa, e só acontece dentro da caixa do próximo marco:

```bash
npm ci --ignore-scripts --allow-git=none          # só na caixa: não roda os scripts do package.json
```

**Onde confunde:** duas coisas. A primeira é "com `--ignore-scripts`, instalar é seguro". A opção desliga os scripts do `package.json`, não tudo. O npm 12 recusa, por padrão, dependência que vem direto de um repositório git, mas um `.npmrc` do projeto pode religar isso (`allow-git=all`) e dizer qual programa faz o papel do git (`git=./arquivo.sh`). Esse programa pode ser um arquivo do repositório, e o npm o executa. O `--allow-git=none` na linha de comando vence o `.npmrc` e fecha esse caminho. Como pode haver outro, a regra é simples: **ler é no notebook; instalar é na caixa**. E no `npm start` o código do estranho roda de qualquer jeito.

A segunda é "li tudo, está limpo, posso rodar no meu notebook". A leitura pega os gatilhos óbvios. Não pega o que está numa função comum do projeto, numa dependência, ou num arquivo que será baixado quando o programa rodar. Ler diminui a chance. Quem limita o estrago é o próximo marco.

**Se ele travar:** revista de mala no aeroporto. Pega a tesoura; não pega a má intenção.

**Para ir mais fundo:** `.github/workflows` não roda na sua máquina, roda na automação, com os segredos dela (8.6): só importa se você for enviar o projeto para o seu GitHub. No `.vscode/`, olhe também as extensões recomendadas e o `settings.json`.

### isolar

**Comece por:** "se o programa malicioso rodar, e vai rodar um dia, o que você quer que ele encontre?". Nada.

**A ideia:** uma caixa boa tem duas qualidades. **Está vazia**: sem o seu home, sem login, sem segredo. E **é sua**: você a montou, não o projeto. Depois do uso, você a joga fora.

**Mostre:**

| Caixa | O que separa | Por onde vaza |
|---|---|---|
| usuário separado no sistema | os arquivos do seu usuário, se as permissões estiverem certas | é a mesma máquina, a mesma rede, o mesmo núcleo do sistema; a mais fraca |
| devcontainer **seu** | arquivos e programas | o que você monta, o login que o editor repassa, o socket do Docker |
| VM descartável, como a oficina | um sistema operacional inteiro | o que você põe dentro, as pastas compartilhadas, a rede |

Agora o furo que derruba mais gente, e que é a pergunta de conceito. O Docker recebe ordens por um arquivo especial, o *socket*, `/var/run/docker.sock`. Quem fala com ele manda no Docker do computador. E o Docker sabe criar um contêiner com qualquer pasta do computador dentro. Logo, um devcontainer que monta o socket "só para subir o banco" entregou a chave do prédio a quem estiver lá dentro:

```
dentro da caixa, com o socket montado:
  "Docker, crie outro contêiner, com a raiz do computador montada em /host"
  → /host/home/voce/projetos/cliente-b/.env        a caixa não existe mais
```

**Onde confunde:** "o repositório já vem com devcontainer, então já vem com caixa". Essa caixa foi desenhada pelo estranho. Ele escolhe o que montar, e o `initializeCommand` roda no seu computador *antes* de ela existir. Use uma sua.

**Se ele travar:** quarto de hotel. Você recebe uma visita ali, e não em casa. Só funciona se você não levou a chave de casa, os documentos e a carteira para cima da cama.

**Para ir mais fundo:**
- O que nenhuma caixa protege: o token que você cola dentro dela; a rede, porque ela alcança a internet e às vezes os aparelhos da sua casa; e o login do agente que mora lá.
- A extensão Dev Containers do VS Code ajuda demais: copia o `.gitconfig`, reaproveita o login do git e repassa o seu agente SSH para dentro, sozinha. Com isso, código na caixa consegue usar a sua chave enquanto você está conectado.
- O `trailofbits/coop` roda agentes em VMs descartáveis, e o README dele é honesto: pasta montada ao vivo, repasse de credencial e editor do host atravessam a fronteira quando você os liga.
- Contêiner e VM não são a mesma parede; a 11.3 mostra por quê.

### localhost

**Comece por:** "agora o programa é seu. Um painel que você fez em dez minutos, em `127.0.0.1:4000`, sem login, porque só existe no seu notebook. Quem consegue apertar os botões dele?".

**A ideia:** a 0.2 mostrou que o navegador mora dentro da sua máquina e leva recados de qualquer página. Lá, o alvo era um programa vulnerável de propósito. Aqui é o seu: o servidor de desenvolvimento, o painel local, o servidor MCP por HTTP. São dois ataques, e cada um engana de um jeito.

**O recado.** Uma página qualquer manda um POST para `http://127.0.0.1:4000/reset`. Ela não consegue ler a resposta. Não precisa: o reset já aconteceu. É CSRF (2.3) contra a própria máquina.

**O endereço que muda.** Para *ler* a resposta, o atacante usa *DNS rebinding*. Você abre `http://blog.example:4000`, que é dele. Depois ele muda o DNS, e `blog.example` passa a apontar para `127.0.0.1`. Para o navegador, o nome é o mesmo, logo a origem é a mesma, e a página pode ler. Só que o pedido chega ao seu servidor com um detalhe que o denuncia: `Host: blog.example:4000`. O seu servidor não se chama assim.

Daí saem três checagens, e cada uma fecha uma coisa diferente.

**Mostre:** um arquivo só, que ele pode rodar com `node painel.mjs` e depois com `node painel.mjs protegido`.

```js
// painel.mjs
import { createServer } from 'node:http'
import { randomBytes } from 'node:crypto'

const protegido = process.argv[2] === 'protegido'
const TOKEN = randomBytes(32).toString('hex')
const MEUS = ['127.0.0.1:4000', 'localhost:4000']
let resets = 0

createServer((req, res) => {
  const fim = (codigo, texto) => res.writeHead(codigo).end(texto + '\n')
  const { host, origin } = req.headers
  if (protegido && !MEUS.includes(host)) return fim(403, 'host recusado')
  if (req.method === 'POST' && req.url === '/reset') {
    if (protegido && origin && !MEUS.includes(origin.replace('http://', ''))) return fim(403, 'origem recusada')
    if (protegido && req.headers['x-dev-token'] !== TOKEN) return fim(401, 'sem token')
    resets++
  }
  fim(200, `resets=${resets}`)
}).listen(4000, '127.0.0.1', () => console.log('token', TOKEN))
```

| Checagem | O que ela pergunta | O que ela barra |
|---|---|---|
| `Host` | "por que nome me chamaram?" | o rebinding, inclusive a leitura |
| `Origin` | "que página mandou isto?" | formulário e `fetch` de outra página |
| token num cabeçalho | "você sabe o segredo?" | o resto, inclusive programa que não é navegador |

O token vai num cabeçalho inventado por um motivo: página de outra origem não consegue mandar um desses sem o navegador perguntar antes ao servidor (o *preflight* da 2.3), e o seu servidor não autoriza.

E como o botão do próprio painel manda o token? O painel escreve o token na página que ele mesmo entrega, e o script dela o põe no cabeçalho do `fetch`. (O `painel.mjs`, para caber aqui, só o mostra no terminal.) É por isso que o `Host` vem antes de tudo: no rebinding, o atacante lê a página que o servidor entrega, e leria o token junto.

"Mas o Chrome agora não pede permissão?" Pede, desde a versão 142, quando uma página pública tenta falar com a sua rede ou a sua máquina. É uma boa ajuda, e tem buracos:

| Quem tenta | O navegador pergunta? |
|---|---|
| página pública, com `fetch` escondido | sim, no Chrome e no Firefox atuais; e a pessoa pode clicar em "Permitir" |
| página pública, com formulário que troca a janela inteira | **não, no Chrome** |
| página da sua própria máquina, como outro projeto em `localhost:4001` | **não** |
| página de rebinding, em `http://`, com `fetch` | não pergunta; pela documentação, recusa, porque página sem HTTPS não pode pedir essa permissão |
| programa que não é navegador | não se aplica |

A linha do rebinding é boa notícia, mas depende do navegador de quem visita. A checagem de `Host` depende só de você.

**Onde confunde:** "está em `127.0.0.1`, numa porta que ninguém sabe". Escutar só ali é certo, e barra o vizinho do wi-fi. Não barra o seu navegador. E porta não é segredo: são 65.535, e um script tenta todas.

**Se ele travar:** o interfone do prédio. `127.0.0.1` garante que só morador aperta o botão. O problema é o morador prestativo, o navegador, que aperta por quem pedir. Então você passa a fazer três perguntas pelo interfone.

**Para ir mais fundo:**
- Em 2026 o Chrome 147 estendeu a pergunta a WebSocket, e o Firefox 151 começou a levá-la a todos. As notas do Chrome 147 dizem que ele não aplica a restrição à navegação da janela principal.
- O caso clássico é o do Zoom, em 2019 (CVE-2019-13450): o programa deixava um servidor web escutando na máquina, e qualquer site conseguia pôr a pessoa numa chamada. Quem tinha desinstalado continuava exposto.
- Para servidor MCP por HTTP, a especificação transforma isto em regra: validar `Origin` e responder 403, escutar só em `127.0.0.1`, autenticar.
- Em produção, compare o token em tempo constante (`timingSafeEqual`), como no roteiro do laboratório.

## Marcos

`node .claude/scripts/trilha.js milestone 10.3 <id>`:

- `abrir-e-executar`: ele lista os cinco gatilhos e o que libera cada um. *Previsão, antes:* ele clona um repositório, não roda nada e só abre a pasta no VS Code, clicando em "confio no autor". Algum código do repositório roda? Caça quem acha que só `npm install` executa.
- `falso-recrutador`: ele reconhece o roteiro da Contagious Interview e sabe por que todo teste técnico vai para a caixa, sem precisar julgar o recrutador.
- `inspecionar`: ele sabe o que ler antes de abrir, por que instalar já é dentro da caixa, mesmo com `--ignore-scripts`, e o que a leitura não pega.
- `isolar`: ele sabe o que devcontainer, VM e usuário separado protegem e por onde cada um vaza. *Conceito:* o devcontainer dele monta só a pasta do projeto, mas monta `/var/run/docker.sock` para rodar o banco. O que um `postCreateCommand` hostil alcança? Caça quem conta só as pastas montadas.
- `localhost`: ele protege um servidor local com token, `Host` e `Origin`, diz o que cada um barra, e sabe o que o Chrome 142 não cobre. *Conceito:* um servidor MCP local escuta em 127.0.0.1 numa porta alta e aleatória, sem token, e ele usa Chrome atualizado. Está protegido? Caça quem confia na porta ou no aviso do navegador.

## Caso real

Contagious Interview, contada por duas fontes: a Unit 42, em novembro de 2023, e a Microsoft, em março de 2026. É a história do marco `falso-recrutador`; conte-a ali, sem repetir. O que vale sublinhar é a mudança entre as duas datas. Em 2023, a vítima precisava instalar o pacote npm. Nas invasões recentes que a Microsoft descreve, basta abrir o projeto no VS Code e confiar no autor: a tarefa do repositório busca o resto. O golpe acompanhou a ferramenta e escolheu o clique que todo mundo dá sem ler. Lição: teste técnico é código de estranho com prazo e pressão, feito para pular a inspeção. Abre-se numa caixa vazia.

## Laboratório

Roteiro em `material.md`, na caixa da oficina, em três partes. De 1 h a 1 h 20; recomende fazer em outro momento. O projeto de terceiro é aberto só dentro da caixa, que é o isolamento da aula em uso.

1. **Achar.** O repositório armadilha do kit tem cinco gatilhos inofensivos, que só escrevem um arquivo `PWNED-<gatilho>.txt`. Ele os lista só lendo, sem editor e sem instalar. *Esperado:* cinco. Não são exatamente os cinco da aula, e descobrir a diferença é parte do exercício.
2. **Disparar, na caixa.** Ele aciona o `postinstall`, o hook do git e o servidor MCP; o da instrução no README, se fez login no Claude; e o da tarefa, só se usa VS Code com a VM. *Esperado:* com `npm install --ignore-scripts`, nada; sem a opção, cada `PWNED` traz o nome da máquina da oficina. Se algum aparecer no computador dele, pare: o projeto foi aberto fora da caixa.
3. **Defender.** Um servidor de desenvolvimento com `POST /admin/reset` e uma página de outra origem que dispara o POST. No navegador, a página é `http://127.0.0.1:4011` com o Docker Desktop e `http://<IP-DA-VM>:4001` com a VM. Ele põe token, `Host` e `Origin`, e testa no navegador do Burp e num segundo navegador. *Esperado:* antes, o contador sobe; depois, não. *Se o contador não subir nem antes:* espere dois segundos depois de abrir a página e confira o endereço.

**Passa se:** os cinco gatilhos são achados antes de abrir; todo `PWNED` traz o nome da máquina da oficina e nenhum aparece no computador; o POST da outra origem é recusado nos dois navegadores; um `curl` com `Host` falso é recusado e um com o token certo passa. `./oficina conferir 10.3`, em `~/oficina/kit`, confere os `curl` e os `PWNED`, e termina em `10.3: passa.`

Sem o kit, a terceira parte cabe em dez minutos no computador dele, com o `painel.mjs`, que é dele e inofensivo:

1. `node painel.mjs`. Se aparecer `EADDRINUSE`, a porta está ocupada: troque 4000 por outro número no arquivo e em todas as linhas abaixo. Numa aba em `https://example.com`, abra o console do navegador e rode `fetch('http://127.0.0.1:4000/reset', { method: 'POST', mode: 'no-cors' })`. *Esperado no Chrome:* um pedido de permissão; negue. `curl http://127.0.0.1:4000/` mostra `resets=0`.
2. No mesmo console, o formulário:

   ```js
   const f = document.createElement('form')
   f.method = 'POST'; f.action = 'http://127.0.0.1:4000/reset'
   document.body.append(f); f.submit()
   ```

   *Esperado no Chrome:* nenhuma pergunta, e a janela mostra `resets=1`. Se o seu navegador perguntar, ótimo: anote qual e a versão.
3. Pare e suba de novo com `node painel.mjs protegido`. Repita o formulário. *Esperado:* `origem recusada`.
4. `curl -X POST -H 'Host: blog.example:4000' http://127.0.0.1:4000/reset` responde `host recusado`; `curl -X POST -H 'x-dev-token: <o token do terminal>' http://127.0.0.1:4000/reset` responde `resets=1`. No PowerShell do Windows, escreva `curl.exe`.

## Para fixar

No fim, ele deveria conseguir dizer, sem olhar:

- Abrir um projeto é executar um projeto. "Confio no autor" quer dizer "pode rodar".
- Leio primeiro o que roda sozinho, e a leitura não basta: código de estranho roda numa caixa vazia que eu montei.
- Quem tem o socket do Docker tem o computador.
- O navegador mora na minha máquina, então `localhost` recebe visita de qualquer página.
- `Host` pergunta por que nome me chamaram, `Origin` pergunta quem mandou, o token pergunta se sabe o segredo.

Onde isso entra: o próximo repositório de terceiro abre na oficina, não no notebook. E, dos servidores que ele deixa ligados enquanto programa, qual aceita um POST de qualquer um?

Próxima: Q10, Quiz do Módulo 10. Gancho: o quiz mistura contas, agente e repositório em cenários; depois vem a infraestrutura exposta, na 11.1.
