---
name: aula-6-3
description: Aula 6.3, SSRF, o servidor que busca uma URL escolhida pelo atacante, das funcionalidades que buscam URL ao serviço de metadados da nuvem, por que filtro de string falha e a defesa por allowlist, IP resolvido e sem redirecionamento. Carregue apenas quando o estado indicar esta aula.
user-invocable: false
---

# Aula 6.3: SSRF

**Goal:** o aluno aponta no próprio sistema todo lugar em que o servidor busca uma URL vinda de fora (importar por URL, preview de link, webhook de saída, imagem remota, gerar PDF de HTML, ferramenta "fetch" de agente, nó HTTP de automação), explora um SSRF até um serviço de metadados simulado, explica por que validar a string da URL não valida o destino e implementa a defesa que funciona: allowlist quando der, senão DNS resolvido, IP conferido contra faixas internas, conexão nesse IP e nenhum redirecionamento seguido.

Contexto para discorrer, do seu jeito: cole um link num chat e aparece um cartão com título e foto. Quem foi buscar aquela página? Não foi o seu navegador: foi o servidor do chat. Agora o aluno constrói isso no app dele, em cinco linhas, e ganha uma funcionalidade em que *um estranho digita um endereço e o servidor vai até lá*. A pergunta da aula é: até onde esse servidor consegue ir?

O nome é **SSRF**, sigla em inglês para falsificação de requisição do lado do servidor. Os marcos seguem a ordem de quem conserta: entender o que o servidor alcança, achar no próprio sistema onde ele busca endereço de fora, ver o alvo mais valioso na nuvem, entender por que conferir o texto da URL não basta, e escrever a função que funciona.

Fica para depois: nó HTTP de automação (7.5), ferramenta de busca de agente e MCP (9.4, 9.7), ataque ao `localhost` do computador do dev (10.3) e o lado da nuvem, com IAM (11.1).

## Antes de começar

- **Requisição HTTP** (2.1): método, endereço, cabeçalhos e corpo. Uma resposta 302 diz "o que você quer está neste outro endereço", e o cliente costuma ir.
- **DNS**: a lista que troca um nome, como `loja.com.br`, por um endereço IP. Quem é dono do nome decide para qual IP ele aponta.
- **Menor privilégio** (1.2): cada parte do sistema só alcança o que precisa.
- **XXE** (6.2): um XML que faz o servidor buscar um endereço. É uma das portas de entrada desta aula.

## Como explicar

### servidor-proxy

**Comece por:** "o painel interno do seu sistema roda em `localhost:3001`, sem senha, porque ninguém de fora chega lá. Quem chega?". O próprio servidor.

**A ideia:** o servidor está dentro da rede, e o atacante não. Do lado de dentro, há coisas que ninguém protegeu direito porque "são internas":

- `localhost`: o painel interno, o Redis (banco em memória, muito usado para cache e filas), a porta de debug;
- a rede privada: os outros serviços do mesmo projeto no Railway, os contêineres do mesmo compose;
- numa VM de nuvem, o serviço de metadados (terceiro marco).

Se o servidor busca qualquer endereço que pedirem, ele empresta a posição dele a quem pediu. É um **deputado confuso**, nome que volta na 9.4: alguém com poder que o usa a mando de quem não tem. Por isso SSRF é falha de **controle de acesso**. Na lista da OWASP, deixou de ser categoria própria em 2025 e entrou na A01, justamente controle de acesso.

A melhor correção é não aceitar endereço. Muitas funcionalidades que pedem uma URL só precisam de uma **escolha**.

**Mostre:**

```
de fora:     atacante ──✗──> localhost:3001
por dentro:  atacante ──> seu servidor ──✓──> localhost:3001
```
```ts
// errado: await fetch(req.body.url)

// certo: o cliente escolhe o fornecedor; o endereço é seu
const CATALOGOS = new Map([
  ['alfa', 'https://api.alfa.example/catalogo.json'],
  ['beta', 'https://beta.example/export/produtos.json'],
])
const endereco = CATALOGOS.get(req.body.fornecedor)
if (!endereco) return recusar()
const resposta = await fetch(endereco, { redirect: 'error', signal: AbortSignal.timeout(5000) })
```

É a allowlist da 6.1, agora para destinos. O cliente não escreve nenhuma letra do endereço.

**Onde confunde:** "é só uma busca, um GET não faz mal". Para o painel interno, o pedido vem de dentro, da máquina em que ele confia. E muito serviço interno entrega dados, ou executa ação, com um GET.

**Se ele travar:** você liga para a portaria e pede ao porteiro que busque um envelope na sala 12. Você não pode entrar no prédio; ele pode. Se ele atende qualquer pedido, a tranca da porta não serviu para nada.

**Para ir mais fundo:** a outra metade da defesa é não confiar em quem está dentro. Serviço interno com autenticação própria continua protegido mesmo quando o servidor da frente é enganado.

### onde-mora

**Comece por:** "em quais telas do seu sistema alguém digita ou cola um endereço?". Depois da lista dele: "e em quais o endereço chega sem ninguém digitar?".

**A ideia:** SSRF não é uma linha de código com nome feio. É uma funcionalidade útil. O jeito de achar é procurar toda saída do servidor e perguntar de onde veio o endereço: do código, do usuário, de uma automação ou de um LLM.

**Mostre:** percorra a tabela com ele, marcando o que existe no sistema dele.

| Funcionalidade | Por que é uma busca do servidor |
|---|---|
| importar catálogo por URL | baixa o arquivo do endereço informado |
| preview de link | baixa a página para ler título e imagem |
| webhook que o cliente cadastra | envia o aviso para o endereço dele |
| imagem remota otimizada | o `/_next/image?url=` baixa a imagem no servidor |
| gerar PDF a partir de HTML | um navegador sem tela abre o HTML, e cada `<iframe>` é uma requisição |
| ler XML (6.2) | a entidade externa aponta para um endereço |
| ferramenta de agente que navega (9.4), nó HTTP do n8n (7.5) | o endereço vem do modelo ou do fluxo |

A da imagem se corrige na configuração. Deixe só o seu bucket, com o caminho:

```ts
// next.config.ts
const nextConfig = {
  images: {
    remotePatterns: [{
      protocol: 'https',
      hostname: 'abcdefgh.supabase.co',                          // nunca '**'
      pathname: '/storage/v1/object/public/produtos/**',
    }],
    maximumRedirects: 0,                                         // Next 16 ou mais novo
  },
}
export default nextConfig
```

Com um padrão amplo demais, qualquer pessoa escolhe o que aquela rota busca. E o `maximumRedirects: 0` está ali porque, sem ele, o Next segue até 3 redirecionamentos e não confere de novo a lista no endereço novo. O Next 16 também recusa, por padrão, imagem em IP local; não ligue o `dangerouslyAllowLocalIP`.

**Onde confunde:** "no webhook a resposta não volta para o cliente, então não há o que roubar". Isso é uma SSRF **cega**. Mesmo sem o corpo, o tempo e o código de status dizem se havia alguém naquela porta, e assim se desenha um mapa da rede interna. A do `next/image` em geral também é cega, porque a rota só devolve a resposta se ela for imagem.

**Se ele travar:** abra o projeto e busque `fetch(`, `axios` e `got`. Para cada um, uma pergunta: quem escreveu o endereço?

**Para ir mais fundo:** às vezes é o framework. No Next.js auto-hospedado, Server Actions com redirecionamento relativo montavam o endereço a partir do cabeçalho `Host`, que é escrito por quem faz a requisição; um `Host` forjado escolhia onde o servidor ia buscar (CVE-2024-34351, corrigido no 14.1.1). É mais um motivo para manter a versão em dia.

### metadados

**Comece por:** "seu app, numa VM da AWS, lê um bucket sem nenhuma chave no `.env`. De onde ele tirou a permissão?".

**A ideia:** a nuvem entrega credenciais à máquina por um endereço que só existe dentro dela, `169.254.169.254`, o **serviço de metadados**. O app pergunta, e recebe as credenciais temporárias do **papel IAM** daquela VM, isto é, do conjunto de permissões que a conta da AWS deu a ela. É prático, porque ninguém guarda chave em arquivo. E é o alvo preferido de quem tem uma SSRF, porque a resposta é a chave.

Na primeira versão, o **IMDSv1**, bastava um GET simples. Uma funcionalidade que busca URL faz exatamente isso. Foi o que aconteceu no caso real desta aula.

O **IMDSv2**, anunciado em novembro de 2019, meses depois do caso, exige uma conversa em duas etapas: um `PUT` com um cabeçalho próprio, que devolve um token; depois, o GET com o token em outro cabeçalho. A SSRF típica só controla o endereço. Não escolhe o método nem os cabeçalhos, e para na primeira etapa.

**Mostre:** como se exige a versão 2 numa máquina que já existe.

```
aws ec2 modify-instance-metadata-options \
  --instance-id i-0123456789abcdef0 \
  --http-tokens required \
  --http-put-response-hop-limit 1
```

| O mesmo GET sem cabeçalho, pedido pelo servidor | IMDSv1 aceito | IMDSv2 obrigatório |
|---|---|---|
| credenciais em `169.254.169.254` | entrega | 401 |
| painel em `localhost:3001` | responde | **responde** |

Cubra a segunda linha e faça a pergunta de conceito do marco antes de mostrar.

**Onde confunde:** "ativei o IMDSv2, corrigi a SSRF". Você tirou o prêmio maior, e a porta continua aberta. O IMDSv2 protege as credenciais da máquina; o painel, o Redis e os outros serviços nunca pediram token nenhum.

**Se ele travar:** o cofre do hotel passou a exigir senha. Ótimo para o que está no cofre. O porteiro continua entrando em qualquer quarto a pedido de estranhos.

**Para ir mais fundo:**

- `--http-tokens required` é o que desliga o IMDSv1. Uma instância que aceita as duas versões continua exposta.
- A AWS recusa o `PUT` que traz `X-Forwarded-For`, sinal de que passou por um proxy. E o limite de saltos (quantos trechos de rede a resposta pode atravessar), 1 por padrão, impede a resposta do token de ir além da própria máquina. Um contêiner pode contar como salto a mais; aumente só se precisar.
- Google e Azure exigem um cabeçalho fixo nas requisições de metadados, com o mesmo objetivo.
- O que a credencial pode fazer é decidido pelo papel IAM. Papel mínimo é a camada que sobra quando todo o resto falha (11.1).

### filtro-falha

**Comece por:** a pergunta de previsão do marco. Peça uma resposta para cada um dos três endereços, com o motivo.

**A ideia:** o reflexo é conferir o texto: "se contém `localhost` ou `127.0.0.1`, recuso". Só que a URL é um *nome* para o destino, e o destino é um IP. Entre um e outro acontecem três coisas que o texto não mostra:

1. **O mesmo IP tem muitas grafias.** Decimal (`2130706433`), hexadecimal, octal, abreviada (`127.1`), IPv6. Todas chegam a `127.0.0.1`.
2. **O nome aponta para onde o dono quiser.** Um domínio comum, com cara de público, pode ter o DNS apontado para `127.0.0.1`.
3. **O destino muda no caminho.** A URL é pública de verdade e responde 302 para um endereço interno. O `fetch` segue redirecionamento por padrão.

Então a conferência precisa sair do texto e ir para o IP. E de um jeito que não dependa de lembrar todas as faixas ruins: aceite só o que for endereço público comum.

**Mostre:**

```ts
import ipaddr from 'ipaddr.js'

export function ipPermitido(ip: string) {
  if (!ipaddr.isValid(ip)) return false
  return ipaddr.process(ip).range() === 'unicast'                // fora de toda faixa especial que a biblioteca conhece
}

ipPermitido('127.0.0.1')          // false: loopback
ipPermitido('10.0.0.5')           // false: private
ipPermitido('169.254.169.254')    // false: linkLocal
ipPermitido('::ffff:127.0.0.1')   // false: o process() desembrulha o IPv4 que vem dentro do IPv6
```

Volte à pergunta de previsão. O domínio que aponta para `127.0.0.1` e o 302 passam por qualquer filtro de texto. O `2130706433` passa se o filtro olha o texto que chegou; se olha o `hostname` depois do `new URL`, é pego, porque o `new URL` reescreve essa grafia como `127.0.0.1`. Uma sorte dessas não é defesa.

**Onde confunde:** "vou completar a minha lista". A lista de grafias não acaba, e o problema 2 nem é de grafia. Quando a resposta certa é "olhe outra coisa", melhorar o filtro é perder tempo.

**Se ele travar:** conferir o nome no envelope não diz quem mora no endereço. A pessoa pode ter vários apelidos, pode ter se mudado, e pode haver um bilhete na porta: "estou na casa ao lado".

**Para ir mais fundo:**

- Outras grafias para a bateria de testes da sua função: `0x7f.1`, `0177.0.0.1`, `[::1]`, `0.0.0.0` e `[::ffff:127.0.0.1]`, que o `new URL` reescreve como `[::ffff:7f00:1]`; um teste por `127.` não pega.
- Em `http://permitido.com@127.0.0.1/`, o que vem antes do `@` é usuário, não host. Por isso "a URL começa com o meu domínio" não é conferência.
- Validador e cliente HTTP podem discordar sobre qual é o host da mesma URL. Orange Tsai mostrou isso em 2017. Use um só parser, o `new URL`, e passe adiante o objeto que ele devolveu.
- As faixas que precisam ficar de fora, caso a biblioteca seja outra: loopback, privadas, link-local (`169.254.0.0/16` e `fe80::/10`), `0.0.0.0/8`, CGNAT (`100.64.0.0/10`), `fc00::/7` multicast (`224.0.0.0/4` e `ff00::/8`) e IPv4 embutido em IPv6 (`::ffff:0:0/96`, `64:ff9b::/96`, `64:ff9b:1::/48`).
- O `unicast` do `ipaddr.js` quer dizer "não caiu em nenhuma faixa especial", e a biblioteca não conhece a sua nuvem. No Azure, o `168.63.129.16` é um IP público na forma, e quem responde nele é a própria plataforma: recuse-o à parte. É mais um motivo para a camada de rede do próximo marco.

### ip-resolvido

**Comece por:** a pergunta de aplicação do marco. Escreva as três linhas (resolve, confere, `fetch(url)`) e pergunte quantas vezes o DNS foi consultado. Duas.

**A ideia:** quando a URL precisa ser livre, como no preview de link, a defesa tem uma ordem: aceitar só `https`, resolver o nome, conferir **todos** os IPs e conectar **num dos que foram conferidos**.

A última parte é a que se esquece. Se você confere o IP e depois chama `fetch(url)`, o cliente resolve o nome outra vez. Quem controla o DNS responde um IP público na primeira consulta e um interno na segunda. Chama-se **DNS rebinding**. A saída é não haver segunda consulta: você entrega ao cliente os IPs que já conferiu.

O redirecionamento é o mesmo problema com outra roupa: um destino novo, que ninguém conferiu. Não siga. Se a funcionalidade precisar, trate cada salto como uma URL nova e repita tudo.

**Mostre:**

```ts
import dns from 'node:dns/promises'
import { Agent, fetch } from 'undici'                            // ipPermitido: a função do marco anterior

const LIMITE = 1024 * 1024

export async function buscarDeFora(texto: string) {
  const url = new URL(texto)
  if (url.protocol !== 'https:') throw new Error('só https')

  // 1. resolve uma vez e confere todos os IPs
  const host = url.hostname.replace(/^\[|\]$/g, '')              // IPv6 vem entre colchetes
  const ips = await dns.lookup(host, { all: true })
  if (!ips.length || !ips.every((i) => ipPermitido(i.address))) throw new Error('destino não permitido')

  // 2. a conexão usa esses IPs, sem consultar o DNS de novo
  const agente = new Agent({
    connect: {
      lookup: (_host, opcoes, pronto) =>
        opcoes.all ? pronto(null, ips) : pronto(null, ips[0].address, ips[0].family),
    },
  })
  try {
    // 3. não segue redirecionamento, não espera para sempre, não baixa sem fim
    const resposta = await fetch(url, {
      dispatcher: agente, redirect: 'manual', signal: AbortSignal.timeout(5000),
    })
    if (!resposta.ok || !resposta.body) throw new Error('resposta recusada')   // um 302 cai aqui
    const partes: Uint8Array[] = []
    let total = 0
    for await (const parte of resposta.body) {
      total += parte.length
      if (total > LIMITE) throw new Error('resposta grande demais')
      partes.push(parte)
    }
    return Buffer.concat(partes).toString('utf8')
  } finally {
    await agente.destroy()
  }
}
```

Peça para ele apontar duas linhas: onde o IP é conferido e onde a conexão usa esse mesmo IP. É o que o laboratório cobra.

Falta o que fazer com o resultado. Quem chama essa função extrai o título e a imagem e devolve **só isso**. A resposta crua nunca vai para o usuário, e a mensagem de erro também não conta o que havia do outro lado.

**Onde confunde:** "eu resolvi o DNS e conferi, está pronto". Conferiu um endereço e conectou em outro, talvez. A conferência só vale para a conexão que usa o resultado dela. E "confiro o primeiro IP": um nome pode ter vários, e o cliente escolhe qual usar.

**Se ele travar:** você confere o documento de quem está na porta, fecha a porta e abre de novo sem olhar. Quem entrou? Deixe entrar a pessoa que você conferiu, sem fechar a porta no meio.

**Para ir mais fundo:**

- O `fetch` e o `Agent` do exemplo vêm do mesmo pacote, `undici`. Misturar o `fetch` embutido do Node com o `Agent` de outra versão do pacote pode dar erro: o `fetch` do Node 24.18 com o `Agent` do undici 8.14 dá erro, por exemplo.
- A imagem do preview é uma segunda URL, escolhida pela página de fora. Passa pela mesma função, ou não é baixada pelo servidor.
- **Em volta do código**, onde você controla a rede (VPS, contêiner), libere a saída só para os destinos necessários. Some IMDSv2 obrigatório e papel IAM mínimo (11.1). Se a função falhar um dia, essas camadas seguram.
- Não conte com a SSRF "cega" ficar cega. Em 2025, Shubham Shah mostrou um laço de redirecionamentos que fez uma aplicação devolver a resposta inteira dos metadados.

## Marcos

`node .claude/scripts/trilha.js milestone 6.3 <id>`:

- `servidor-proxy`: ele explica o que o servidor alcança e o atacante não, e por que isso é controle de acesso.
- `onde-mora`: ele lista as funcionalidades do próprio sistema que buscam URL vinda de usuário, de automação ou de LLM.
- `metadados`: ele sabe o que o `169.254.169.254` entrega e o que o IMDSv2 muda. *Conceito:* o app roda numa VM com IMDSv2 obrigatório e o SSRF é um GET sem cabeçalho; o atacante leva as credenciais? E o painel interno em `localhost:3001`? Caça quem trata IMDSv2 como correção do SSRF.
- `filtro-falha`: ele sabe por que a string da URL não diz o destino. *Previsão, antes:* o preview de link recusa host `localhost`, `127.0.0.1` ou começando com `10.`, `192.168.` ou `169.254.`; quais passam: `http://2130706433/`, um domínio cujo DNS aponta para `127.0.0.1`, uma URL pública que responde 302 para `http://169.254.169.254/`? Caça quem acha que validar o texto valida o destino.
- `ip-resolvido`: ele implementa a checagem do IP resolvido sem redirecionamento. *Aplicação:* a função resolve o DNS, confere o IP e depois chama `fetch(url)`; onde ainda fura, e o que muda no código? Caça quem resolve para checar e deixa o cliente HTTP resolver de novo e seguir redirecionamento.

## Caso real

Capital One (2019). Em 19/07/2019 o banco determinou que uma pessoa de fora tinha obtido dados de clientes e candidatos a cartão: cerca de 100 milhões de pessoas nos EUA e 6 milhões no Canadá (página oficial). Segundo a apuração da KrebsOnSecurity, um WAF de código aberto mal configurado foi levado por SSRF a falar com o serviço de metadados da EC2; as credenciais do papel do WAF tinham permissão para listar e ler os buckets S3. Lição: o SSRF abriu a porta, o IMDSv1 entregou a chave e o IAM amplo decidiu o tamanho do estrago; a 11.1 volta ao caso pelo lado do IAM.

## Laboratório

**O que dá para fazer hoje.** O passo 1 vale como está: o vulnerable-node já está no kit (na caixa, `cd ~/oficina/kit && ./oficina subir vulnerable-node`; roteiro em `~/alvos/vulnerable-node/docs/labs/02-ssrf-imds.md`). O Balcão e os serviços de teste dos passos 2 a 4 ainda não foram publicados. No lugar deles, ele protege um projeto dele, em `localhost`; sem nenhum que busque URL, usa a função `buscarDeFora` da aula num arquivo à parte.

- **Conferir:** onde o servidor busca um endereço que veio de fora (preview de link, importar imagem, webhook de saída)?
- **Corrigir:** aplique a ordem da aula: só `https`, todos os IPs conferidos, conexão no IP conferido, sem redirecionamento, com prazo.
- **Como saber que ficou certo:** `https://127.0.0.1`, `https://2130706433` e `https://[::ffff:127.0.0.1]` são recusados antes de qualquer conexão, um endereço que só redireciona não é seguido, e uma página pública comum continua abrindo.

**Corrigir o que atacou.** A ferramenta que leu o IMDS, no passo 1, também se conserta: é a rota `/tools/fetch`, em `~/alvos/vulnerable-node/routes/tools.js`.

1. **Decida antes de escrever.** A [folha da OWASP sobre SSRF](https://cheatsheetseries.owasp.org/cheatsheets/Server_Side_Request_Forgery_Prevention_Cheat_Sheet.html#cases) separa dois casos: o app fala só com destinos conhecidos, ou com qualquer endereço de fora. No primeiro, basta uma lista fixa de destinos. Este alvo é o segundo, e pede a `buscarDeFora` inteira.
2. **Corrija.** Na pasta do alvo, `npm install undici ipaddr.js --package-lock-only`. Crie `buscar-de-fora.js` com a `ipPermitido` e a `buscarDeFora` da aula, sem os tipos. O projeto usa `require`: `const { Agent, fetch } = require("undici")`, e no fim `module.exports = { buscarDeFora }`. Na rota, troque o `fetch` e a leitura da resposta por `const text = await buscarDeFora(req.body.url)`, e tire o `status` do que vai para a tela. O cabeçalho com o `token` que vinha do formulário sai junto: quem pede a página não escolhe a credencial.
3. **Confira.** Na pasta do kit, `./oficina refazer vulnerable-node`, e ele entra de novo. Em Tools, peça `http://imds:8090/latest/meta-data/` e depois `https://imds:8090/latest/meta-data/`. *Esperado:* `só https` no primeiro e `destino não permitido` no segundo. O alvo não tem saída para a internet, então a página pública que continua abrindo se testa com a função num arquivo à parte.

**Entendeu se** ele diz por que o segundo teste vale mais que o primeiro: o esquema está certo, o nome não parece perigoso, e quem recusou foi o IP.

Ele traz para a sala: a evidência do passo 1, a lista de endereços com o resultado de cada um e as duas linhas do código (onde confere o IP, onde conecta nele). Para ver um filtro de texto falhar, há o lab gratuito [SSRF with blacklist-based input filter](https://portswigger.net/web-security/ssrf/lab-ssrf-with-blacklist-filter), da PortSwigger, nível Practitioner (o médio). O laboratório é opcional e não segura a aula.

Na oficina, outra janela, alvos locais. Opcional, recomendado (★).

1. vulnerable-node, lab 02: pela ferramenta de buscar URL, leia o IMDS simulado, pegue o token e troque no cofre pelo segredo. Tudo na rede interna do compose.
2. Balcão: ache a funcionalidade que busca uma URL mandada pelo usuário e alcance com ela o serviço interno de teste da oficina e o IMDS simulado. Não há rota dada: é a funcionalidade que você procura.
3. Implemente no Balcão a defesa: só `https` (ou `http` na oficina, se o kit pedir), DNS resolvido, todos os IPs conferidos contra as faixas, conexão no IP conferido, sem redirecionamento, timeout. A URL "pública" do kit fica em `198.51.100.0/24`, faixa reservada para documentação: se a biblioteca de IP do aluno a recusar (o `ipaddr.js` a classifica como `reserved`), libere essa faixa só na oficina, por configuração.
4. Teste com a bateria: `http://127.0.0.1`, `http://2130706433`, `http://[::ffff:127.0.0.1]`, o nome interno do serviço, e a URL do redirecionador do kit que manda para o interno; depois a URL pública permitida do kit.

Passa se: os quatro primeiros são recusados antes de qualquer conexão sair; no redirecionador, o app conecta no host público, recebe o 302 e não o segue, e o log do serviço interno não ganha nenhum acesso; a URL permitida funciona; e ele mostra no código onde o IP é conferido e onde a conexão usa esse mesmo IP.

## Para fixar

No fim, ele deveria conseguir dizer, sem olhar:

- Quando o meu servidor busca um endereço escolhido por outra pessoa, ele empresta a essa pessoa o lugar dele na rede.
- Se dá para oferecer uma lista de destinos, o cliente escolhe da lista e não escreve URL.
- O texto da URL não diz o destino; quem diz é o IP, e eu confiro o IP.
- Eu conecto no mesmo IP que conferi, e não sigo redirecionamento.
- IMDSv2 protege a credencial da máquina, não a minha rede interna.

Onde isso entra: ele lista cada `fetch` do servidor cujo endereço vem de usuário, de automação ou de LLM, e marca em cada um: lista fixa, função segura ou ainda aberto.

Próxima: 6.4, Upload e armazenamento de arquivos.
