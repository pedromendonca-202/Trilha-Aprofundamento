---
name: aula-7-3
description: Aula 7.3, Consumo de recursos, rate limit, bots e fraude de SMS. O que custa caro numa API, ReDoS, o que limitar contra abuso e onde, fluxos abusáveis, SMS pumping e o que um captcha prova. Carregue apenas quando o estado indicar esta aula.
user-invocable: false
---

# Aula 7.3: Consumo de recursos, rate limit, bots e fraude de SMS

**Goal:** o aluno sabe o que cada rota dele consome (CPU, banco, banda e dinheiro: tokens de LLM, SMS, email) e põe teto de tamanho, de paginação e de tempo; reconhece e conserta uma regex que trava o servidor; decide o que limitar (IP, usuário, chave, custo), com que identificador e em que camada; trata conta falsa, crédito grátis e SMS como fluxos de negócio que o atacante automatiza; e sabe que captcha cobra custo, não prova identidade.

Contexto para discorrer, do seu jeito: até aqui, toda aula tinha um pedido *errado*: um campo a mais, uma URL estranha, um SQL no meio do texto. Hoje os pedidos estão todos certos. O atacante aperta o mesmo botão que o cliente, do jeito que o cliente aperta. Só que aperta dez mil vezes, ou aperta uma vez com uma entrada que faz o servidor pensar por horas.

Abra pela conta do mês. Quem hospeda em serverless ouviu que "escala sozinho", e é verdade: se chegarem cem vezes mais pedidos, ninguém cai. A fatura também escala sozinha. O ataque que antes derrubava o site agora faz o dono pagar por ele. O fio dos marcos: o que cada pedido gasta; o caso extremo, um pedido só que trava tudo; como contar e cortar; o que fazer quando o abuso usa um fluxo perfeitamente legítimo; e o que um captcha de fato prova. Fica para depois: regras do negócio (7.6), o custo do LLM a fundo (9.9) e o firewall da borda (11.4). Controle de carga como engenharia é da Arquitetura 5.6; se ele não fez, o que está aqui basta.

## Antes de começar

- **Limite de tentativas no login** (4.1): contar por IP e por conta, para frear o robô sem trancar a vítima. Hoje a ideia vale para qualquer rota.
- **Falhar fechado** (6.7): se a checagem deu erro, a resposta é "não".
- **Schema com teto** (7.1): todo texto tem `.max()`, todo número tem faixa.
- **Regex:** um padrão escrito em símbolos que descreve um texto. `[a-z]+` quer dizer "uma ou mais letras". O `+` e o `*`, que mandam repetir, se chamam *quantificadores*.

## Como explicar

### api4

**Comece por:** "qual é o pedido mais caro do seu sistema?". Deixe ele pensar. Quase sempre é um que ele nunca considerou caro.

**A ideia:** todo pedido gasta alguma coisa. Uns gastam memória e banco; outros gastam dinheiro direto, porque o servidor dele chama alguém que cobra: o LLM por token, o SMS por mensagem. Enquanto o uso é normal, ninguém repara. O ataque é achar o pedido em que **pedir é barato e atender é caro**, e repeti-lo. A OWASP chama de API4, consumo de recursos sem restrição. Quando o prejuízo é a fatura, há um apelido: *denial of wallet*, negação de carteira.

A defesa é monótona, e funciona: todo gasto tem um teto, e o teto é aplicado no servidor, *antes* de gastar.

**Mostre:** o mesmo app visto como uma lista de gastos. Tape a última coluna e peça que ele preencha.

| Pedido | O que gasta | O teto que falta |
|---|---|---|
| `GET /api/produtos?limite=100000` | banco, memória, banda | máximo por página |
| `POST /api/importar`, com um arquivo de 2 GB | memória | tamanho do corpo |
| `POST /api/assistente`, com um livro colado na pergunta | **dinheiro**, por token | tamanho da entrada *e* da resposta |
| `GET /api/relatorio?de=1990` | banco, função ligada por minutos | período, e tempo máximo |
| `POST /api/entrar-por-sms` | **dinheiro**, por mensagem | quantas vezes, para quem |

E um teto em código, que é o schema da 7.1 fazendo outro trabalho:

```ts
const Pagina = z.object({ limite: z.coerce.number().int().min(1).max(100).default(20) })
// ?limite=50 → 50     sem nada → 20     ?limite=100000 → erro, antes de tocar no banco
```

**Onde confunde:** "é serverless, aguenta". Aguenta, e cobra. E teto de *requisições* não é teto de *gasto*: uma pergunta de 50 mil caracteres conta como uma requisição.

**Se ele travar:** um rodízio e um restaurante por quilo. No rodízio, quem come por dez é problema da casa. O app dele é um rodízio, e o fornecedor lhe cobra por quilo.

**Para ir mais fundo:**
- Tetos que já vêm da plataforma, em dezembro de 2026: 1 MB no corpo de Server Action; 4,5 MB no corpo de uma função da Vercel, por padrão, e 300 segundos de duração; mil linhas por consulta na API do Supabase. Num servidor próprio, o Route Handler lê o que vier.
- Aquele teto de mil linhas engana. No PostgREST, ele vale **por nível** de uma consulta aninhada, como `lojas?select=*,pedidos(*,itens(*))`. Com o teto em 5, o teste devolveu 5 lojas, 5 pedidos em cada uma e 5 itens em cada pedido: multiplica.
- ASVS, nível 2: 15.1.3 pede documentar o que é caro e como não se deixa abusar; 15.2.2 pede a defesa implementada.

### redos

**Comece por:** a pergunta de previsão do marco. Não adiante o tema.

**A ideia:** para saber se um texto casa com um padrão, o motor de regex tenta. Se a tentativa falha no fim, ele volta e tenta *de outro jeito*. O nome disso é **retrocesso** (*backtracking*), e é normal. O problema aparece quando há jeitos demais.

Olhe `([a-z]+)*`: "um grupo de letras, repetido". De quantas formas dá para cortar `aaa` em grupos?

```
aaa      →  aaa     aa·a     a·aa     a·a·a          4 formas
aaaa     →  8 formas
30 letras →  mais de 500 milhões de formas
```

Cada letra a mais **dobra** o número. Se o texto casa, o motor acerta cedo e para. Se *não* casa, por causa de um único caractere no fim, ele precisa experimentar todas antes de dizer "não". É a regex dentro da regex, um quantificador sobre outro, que cria a explosão. O ataque se chama **ReDoS**.

E por que isso derruba o site, e não só o pedido do atacante? O Node atende todo mundo com uma linha de execução só. Enquanto ela testa formas, ninguém é atendido.

**Mostre:** um arquivo que roda em qualquer máquina com Node.

```js
// mede.mjs
const ruim = /^([a-z0-9]+\.?)*@[a-z0-9.]+$/     // "letras e talvez um ponto", repetido
const boa  = /^[a-z0-9.]+@[a-z0-9.]+$/          // um quantificador só por trecho

for (const re of [ruim, boa]) re.test('aaa!')   // aquecimento: a primeira execução é mais lenta

for (const n of [24, 26, 28]) {
  const email = 'a'.repeat(n) + '!'
  for (const [nome, re] of [['ruim', ruim], ['boa', boa]]) {
    const t = performance.now()
    re.test(email)
    console.log(n, nome, Math.round(performance.now() - t), 'ms')
  }
}
```

```
24 ruim 84 ms     26 ruim 293 ms     28 ruim 1152 ms        (a boa: 0 ms em todas)
```

Os números mudam com a máquina; o que não muda é a proporção. Duas letras a mais, quatro vezes o tempo: dobra a cada letra. Com 30 foram 5 segundos. Com as 40 da pergunta, a conta dá uma hora e meia.

As defesas, na ordem em que se tenta:

1. **Não escreva a regex.** Para email, `z.email()` já existe e responde na hora até a texto enorme.
2. **Tire o quantificador de dentro do outro.** A versão boa acima faz quase o mesmo serviço.
3. **Use um motor de tempo linear**, como o RE2 (no Node, o pacote `re2`). Ele não retrocede, nunca.
4. **Nunca compile um padrão que o usuário mandou.** Se o produto exige, use RE2, ou um *worker*: uma linha de execução separada, que pode ser encerrada depois de um prazo sem derrubar o site.

**Onde confunde:** "eu ponho um limite de tamanho". É preciso, e não basta: 40 letras cabem em qualquer limite de email. O teto salva dos casos que crescem devagar e contém o estrago. E no zod há uma armadilha: ele roda **todas** as checagens, mesmo depois de uma falhar.

```ts
z.string().max(10).regex(ruim)                    // com 28 caracteres, ainda trava por segundos
z.string().max(10, { abort: true }).regex(ruim)   // para no tamanho; 0 ms
```

**Se ele travar:** um cadeado de três rodinhas tem mil combinações. Cada rodinha a mais multiplica tudo. Quem acerta de primeira nem percebe quantas havia; quem tem a combinação errada precisa tentar todas para ter certeza de que não abre.

**Para ir mais fundo:** o RE2 paga a garantia com recursos a menos: não tem referência a um grupo anterior (`\1`) nem *lookaround*. Nem toda explosão é quantificador aninhado: `.*.*=.*`, a do caso real, cresce mais devagar e derrubou uma rede inteira. Numa função serverless, o prazo da função corta o travamento, e você paga os minutos até lá. A regex perigosa mora também em biblioteca de rota e leitor de log. E se um texto do usuário entra *dentro* de um padrão, escape antes, com `RegExp.escape` (Node 24; ASVS 1.2.9).

### rate-limit

**Comece por:** "dez por minuto". Pergunte: dez por minuto *de quem*? E contados *onde*?

**A ideia:** *rate limit* é um teto de pedidos por tempo. Contar é a parte fácil. Três decisões fazem o limite valer ou não: **como** contar, **quem** é a unidade contada e **onde** o contador mora.

**Como contar** (se ele fez a Arquitetura 5.6, pule). O jeito ingênuo é zerar o contador a cada minuto, a **janela fixa**. Quem gasta dez às 00:59 e dez às 01:00 fez vinte em um segundo, dentro da regra. A **janela deslizante** olha sempre os últimos sessenta segundos, e aí o salto não existe. O **token bucket** é um balde de fichas que enche num ritmo constante: permite uma rajada curta e segura a média.

```
limite de 10 por minuto; 10 pedidos às 00:59 e mais 10 às 01:00
janela fixa        → passaram 20
janela deslizante  → passaram 10
```

**Quem contar.** Cada resposta tem um furo, e por isso se usa mais de uma:

| Contar por | Pega | Fura quando |
|---|---|---|
| IP | robô simples, antes do login | o atacante aluga milhares de IPs de casas comuns; e no celular muita gente divide o mesmo IP da operadora, então um limite baixo barra cliente |
| Usuário | o logado que abusa | ele cria outra conta |
| Chave de API | o cliente que integra | a chave vaza |
| **Custo** (tokens ou reais por dia) | a fatura, venha de onde vier | quase nunca; é o que salva no fim |

Falta o *onde*. Faça agora a pergunta de aplicação do marco, que chega nele. Se ele não souber o que acontece com o `Map`, dê só este fato e devolva a pergunta: a Vercel pode ligar várias cópias da mesma função ao mesmo tempo.

**Onde o contador mora.** Depois da resposta, feche a explicação. Em serverless, cada cópia da função tem a própria memória. Um contador guardado numa variável é um contador por cópia, e some quando ela é desligada. Com cinco cópias ligadas, o limite de 20 vira até 100. O contador precisa ficar num lugar só, fora da função: um Redis ou uma tabela do banco. E aí surge a última pergunta: se esse lugar cair, a rota libera ou nega?

**Mostre:** um limite com o contador fora da função. O 429 é o código HTTP de "pedidos demais", e o `Retry-After` diz em quantos segundos tentar de novo.

```ts
const porUsuario = new Ratelimit({                 // @upstash/ratelimit
  redis: Redis.fromEnv(),                          // um contador para todas as instâncias
  limiter: Ratelimit.slidingWindow(20, '60 s'),
})

const r = await porUsuario.limit('ia:' + usuario.id)
if (r.reason === 'timeout') return new Response(null, { status: 503 })   // sem contador, sem gasto
if (!r.success)
  return new Response('Muitas chamadas. Tente em um minuto.', {
    status: 429, headers: { 'Retry-After': '60' },
  })
// só daqui para baixo o LLM é chamado
```

A linha do `timeout` é a 6.7 em ação. Por padrão, se o Redis não responder em cinco segundos, essa biblioteca **deixa passar**, para não derrubar o seu app. Numa página de catálogo, é a escolha certa. Numa rota que custa dinheiro, é falhar aberto: derrubar o contador vira o ataque. Se o Redis recusa a conexão, em vez de demorar, a biblioteca lança erro; a rota responde 500, e o LLM não é chamado. É seguro, desde que ninguém ponha em volta um `catch` que libera.

**Onde confunde:** de onde vem o IP. O cabeçalho `X-Forwarded-For` é texto, e o cliente pode mandar o dele: `X-Forwarded-For: 1.2.3.4`, um valor novo a cada pedido, e cada pedido parece uma pessoa. Use o que a *sua* plataforma escreve. A Vercel sobrescreve o cabeçalho; atrás de um proxy seu, vale o endereço que o proxy acrescentou, não o primeiro da lista.

**Se ele travar:** uma loja com dez caixas e a regra "três por cliente", em que cada caixa anota num caderno próprio. O cliente leva três em cada caixa. Ou existe um caderno só, ou não existe regra.

**Para ir mais fundo:**
- Camadas: a borda corta volume por IP antes de custar processamento (11.4); a aplicação sabe quem é o usuário e qual o plano; o banco é a última linha. O contador pode ser uma tabela no próprio Postgres, com atualização atômica.
- O login do Supabase já tem limites: por padrão, 30 SMS por hora no projeto inteiro, 60 segundos entre dois códigos para a mesma pessoa, 30 cadastros ou envios de código por IP a cada 5 minutos, e 150 logins por senha ou renovações de token por IP no mesmo tempo.
- E uma armadilha: se é o *seu servidor* quem chama o login pelo usuário, todos chegam com o IP do servidor e dividem o mesmo limite. O repasse do IP real (`Sb-Forwarded-For`, com a chave secreta) precisa ser ligado em projeto novo.

### fluxos-abusaveis

**Comece por:** "que tela do seu app alguém usaria mil vezes, sem quebrar nada, e sairia no lucro?".

**A ideia:** aqui não há falha técnica. O fluxo faz exatamente o que foi desenhado, e o prejuízo está na quantidade. A OWASP chama de API6, acesso irrestrito a fluxo de negócio sensível. Três perguntas acham quase todas: **que valor este fluxo entrega? quanto custa repetir? que número mostraria o abuso?**

| Fluxo legítimo | Repetido por um robô |
|---|---|
| cadastro que dá crédito grátis de IA | fazenda de contas, e você paga os tokens |
| cupom de primeira compra, bônus por indicação | a mesma pessoa "indica" a si própria cem vezes |
| catálogo público | cópia diária dos seus preços |
| reserva sem pagamento | estoque ou agenda travados por quem não vai comprar |

A defesa começa no desenho, antes do código: entregar o valor *depois* de algo que custa (telefone confirmado, cartão, primeira compra), e em parcelas menores.

**Mostre:** o caso que mais surpreende, o **SMS pumping**. Login por telefone, um campo e um botão. Quem ganha apertando?

```
1. O robô digita um número no campo e pede o código.
2. Você paga o SMS. A mensagem vai para uma operadora pequena, em outro país.
3. A operadora recebe por entregar, e divide com quem mandou o tráfego.
4. Ninguém digita código nenhum. Ninguém quer entrar no seu app.
```

Os números discados são dela. O seu formulário virou uma máquina de mandar dinheiro. Faça aqui a pergunta de conceito do marco.

Depois da resposta, os sinais e as defesas. Sinais: muitos envios para números em sequência (`...1201`, `...1202`, `...1203`), para um país em que você não tem cliente, e códigos que ninguém confirma. Se oito em cada dez códigos eram confirmados e hoje é um, isso aparece antes de o volume chamar atenção. Defesas, da que mais resolve para a que menos:

1. enviar só para os países que você atende;
2. limite por número e por *faixa* de números, além do IP;
3. um desafio antes de enviar (próximo marco);
4. alerta na taxa de confirmação e um teto de gasto por dia;
5. perguntar se precisa ser SMS: email e passkey (4.5) não dão comissão a ninguém.

**Onde confunde:** "é só um monte de requisição, o limite por IP resolve". Cada IP pode pedir um código só. O volume por origem é normal; o que é anormal é o destino, e o fato de ninguém voltar.

**Se ele travar:** a amostra grátis no supermercado. Um por pessoa, e o sujeito volta de boné, de óculos, de casaco. Ele não roubou nada. A pergunta útil não é "como reconheço o rosto?", é "por que dou algo que vale a pena buscar cem vezes?".

**Para ir mais fundo:** a OWASP cataloga essas ameaças automatizadas, cada uma com um código OAT: criação de contas é a OAT-019, cópia de conteúdo é a OAT-011, estoque travado é a OAT-021. O teto de 30 SMS por hora do Supabase segura a sua conta e, no mesmo ataque, impede o cliente de verdade de entrar. Teto global protege o dinheiro e sacrifica o serviço; por isso vem junto com os outros. Segundo a Twilio, a operadora pode ser cúmplice ou pode só não se importar com a origem do tráfego. No ASVS, 2.4.1 (nível 2) pede controle contra automação, e 6.6.3 (nível 2), limite também na *digitação* do código.

### captcha

**Comece por:** "o que fica provado quando alguém acerta um captcha?". A resposta instintiva é "que é uma pessoa".

**A ideia:** fica provado que alguém **pagou um custo**. Pode ter sido uma pessoa com cinco segundos. Pode ter sido uma IA que lê imagens, ou uma pessoa paga para resolver o dia inteiro, a serviço do robô; isso é um mercado, e tem preço. O captcha não responde "quem é você?", nem "você é um só?". Ele encarece a repetição. Se o que você entrega vale menos do que o desafio custa, o robô vai embora.

Há três formas de cobrar: um enigma visível; a **prova de trabalho**, em que o navegador gasta alguns instantes de cálculo, o que é nada para um visitante e muito para um milhão de tentativas; e a análise invisível do navegador, como o Turnstile e o BotID fazem.

**Mostre:** o desafio só existe se o servidor conferir.

```ts
const r = await fetch('https://challenges.cloudflare.com/turnstile/v0/siteverify', {
  method: 'POST',
  body: new URLSearchParams({ secret: process.env.TURNSTILE_SECRET_KEY!, response: token }),
  signal: AbortSignal.timeout(3000),
})
const { success } = await r.json()
if (!success) return new Response(null, { status: 403 })
// só agora o SMS é enviado
```

```
token verdadeiro    → success: true
token inventado     → success: false, invalid-input-response
token já usado      → success: false, timeout-or-duplicate
```

O token do Turnstile vale uma vez e por cinco minutos.

**Onde confunde:** "coloquei o captcha na página". A caixinha na tela não protege nada: o robô não abre a tela, manda o POST direto. Sem a conferência no servidor, ela é decoração. E a ordem importa: o desafio vem *antes* do que custa.

**Se ele travar:** o pedágio. Ele prova que o carro pagou. Não diz quem dirige, nem quantas vezes já passou hoje, nem se vai bem-intencionado.

**Para ir mais fundo:** contornar captcha é tão comum que tem código próprio na OWASP, OAT-009. O BotID, da Vercel, decide no servidor com `checkBotId()`; o nível básico é gratuito em todos os planos. O Supabase aceita um desafio direto nas rotas de cadastro, login e recuperação. E enigma visual exclui quem não enxerga bem: prefira os invisíveis, com uma alternativa para quem for barrado por engano.

## Marcos

`node .claude/scripts/trilha.js milestone 7.3 <id>`:

- `api4`: ele lista o que cada rota consome e onde falta teto (paginação, corpo, aninhamento, tempo, dinheiro).
- `redos`: ele reconhece o padrão que retrocede, sabe as defesas e sabe que o teto de tamanho sozinho não basta. *Previsão, antes:* o cadastro de uma loja valida o email com uma regex que tem `([a-z0-9]+)*`, rodando no servidor Node. O que acontece com o site quando alguém manda um email de 40 caracteres bem escolhidos? Caça quem acha que regex lenta afeta só quem mandou.
- `rate-limit`: ele decide o identificador, a camada e o que acontece quando o limitador falha. *Aplicação:* a rota "gerar descrição com IA" de uma loja de cosméticos tem limite de 20 por minuto por IP num `Map` em memória, na Vercel; diga por que isso não segura um atacante nem protege a fatura, e o que você poria no lugar. (Cada instância tem o seu `Map`, e ele some quando ela morre; IP se troca; e mesmo respeitado, o limite deixa passar 28.800 gerações por dia por IP. Falta contador único, limite por usuário e teto de custo.) Caça quem confia em contador por instância e em IP como identidade.
- `fluxos-abusaveis`: ele enxerga o fluxo de negócio como alvo (conta falsa, crédito grátis, SMS) e sabe ler os sinais. *Conceito:* por que limite por IP não basta contra SMS pumping, e que número diz primeiro que está acontecendo? Caça quem trata fraude de SMS como problema de volume.
- `captcha`: ele sabe o que um desafio prova, que ele só vale validado no servidor, e por que é camada.

## Caso real

Cloudflare, 2 de julho de 2019. Conte depois do marco `redos`; se o tempo apertar, em duas frases. A empresa publicou uma regra nova no firewall que protege os sites dos clientes. A regra tinha uma regex que retrocedia demais. Em segundos, ela estava em toda a rede, e as CPUs que atendiam os sites chegaram perto de 100%. Por 27 minutos, quem abria um site servido pela Cloudflare via um erro 502.

O relato da própria empresa é generoso porque não para na regex. Uma proteção contra uso excessivo de CPU tinha sido retirada por engano semanas antes, justo numa mudança para gastar menos CPU. O motor de regex não tinha limite. Os testes conferiam se a regra acertava, e não quanto ela custava. E esse tipo de regra ia para o mundo todo de uma vez, sem passar por uma parte pequena antes.

Duas lições. Não é falha de iniciante: foi num produto de segurança, feito por quem entende. E raramente é uma causa só.

## Laboratório

**O que dá para fazer hoje.** Os passos 1 e 2 valem como estão, com o vulnerable-node do kit. Os passos 3 e 4 usam o Balcão, que ainda não foi publicado. No lugar deles, uma rota de um projeto dele que custa dinheiro (LLM, email, SMS), em `localhost`, com chave de teste e teto baixo no provedor. Para não gastar, ele troca a chamada paga por uma função que só conta quantas vezes foi chamada.

- **Conferir:** quem limita essa rota, por quem, e onde mora o contador? Se a resposta é "uma variável" ou "ninguém", achou.
- **Corrigir:** limite por usuário e por IP, contador fora da memória da função, teto de tamanho na entrada e 429 com `Retry-After`, tudo antes da chamada paga.
- **Como saber que ficou certo:** repetindo o pedido além do limite, vem 429 e a conta de chamadas para de subir; a entrada gigante é recusada sem chamada; um pedido normal passa.

**Corrigir o que atacou.** No passo 2, o padrão vinha do usuário, e a saída foi trocar o motor. Quando o padrão é do programador, a correção é reescrevê-lo. O NodeGoat, um app de treino da OWASP, tem um caso, com a correção em comentário: [profile.js, linhas 52 a 61](https://github.com/OWASP/NodeGoat/blob/c5cb68a7084e4ae7dcc60e6a98768720a81841e8/app/routes/profile.js#L52-L61).

- **Procure** o quantificador dentro de outro em `/([0-9]+)+\#/`. É o marco `redos`.
- **Escolha** entre a correção do comentário, que tira o `+` de fora, e uma presa nas pontas, medindo em qualquer máquina com Node:

  ```bash
  node -e '
  const tempo = (re, n) => { const t = performance.now(); re.test("9".repeat(n)); return Math.round(performance.now() - t) + " ms" }
  console.log("original, 28 dígitos:          ", tempo(/([0-9]+)+\#/, 28))
  console.log("a do comentário, 100 mil:      ", tempo(/([0-9]+)\#/, 100000))
  console.log("presa nas pontas, 100 mil:     ", tempo(/^[0-9]+#$/, 100000))'
  ```

  *Esperado:* a primeira leva segundos com 28 dígitos. A segunda já não explode, mas ainda gasta segundos com 100 mil, porque recomeça a busca a partir de cada dígito. A terceira responde na hora. Os números mudam com a máquina; a ordem, não.
- **O contador:** o desafio de código *Reset Morty's Password*, do Juice Shop (`/#/coding-challenge/resetPasswordMortyChallenge`, com a loja de pé), é a pergunta "dez por minuto *de quem*?". A linha com falha deixa o pedido dizer quem ele é. Se ele fez na 4.1, peça só a explicação: por que baixar o limite de 100 para 10 não muda nada ali?
- **Entendeu se** ele diz por que o teto de tamanho e a regex reescrita são duas defesas, e não uma, e de onde sai o identificador no limite que ele pôs na própria rota.

Ele traz para a sala: a tabela de tempos do passo 2, a resposta 429 com os cabeçalhos e a conta de chamadas antes e depois. O laboratório é opcional e não segura a aula.

Na oficina, outra janela, cerca de uma hora e meia fora do relógio da aula. Os comandos supõem `OFICINA_IP` definido, como na 0.2.

1. **ReDoS, no vulnerable-node** (`./oficina subir vulnerable-node`, lab 14). Há uma ferramenta que testa qualquer regex que você mandar.

   ```bash
   V=http://$OFICINA_IP:8888
   curl -s -c cookies.txt -o /dev/null $V/login/auth -d username=alice -d password=alice123
   for n in 10 24 26 28 30; do
     curl -s -b cookies.txt -o /dev/null -w "$n: %{time_total}s\n" $V/tools/regex \
       --data-urlencode 'pattern=^(\d+)*$' \
       --data-urlencode "input=$(printf '1%.0s' $(seq $n))X"
   done
   ```

   *Esperado:* ignore a linha do 10, ela só aquece o motor. Do 24 em diante, o tempo mais ou menos dobra a cada dígito (quadruplica de linha em linha). *Se todos vierem em milésimos:* o login falhou, e a resposta é um redirecionamento. Agora a prova de que é problema de todos: rode de novo com 30 dígitos num terminal e, no outro, peça a página inicial com `curl -s -o /dev/null -w '%{time_total}\n' $V/`. *Esperado:* o catálogo espera o ataque terminar.
2. **Corrija.** Como o padrão vem do usuário, troque o motor por RE2 (a alternativa é um worker com prazo). Na pasta do alvo:

   ```bash
   cd ~/alvos/vulnerable-node
   npm install re2 --package-lock-only    # só anota a dependência; quem instala é a imagem
   ```

   ```js
   // routes/tools.js
   const RE2 = require('re2')             // no topo
   const re = new RE2(pattern)            // no lugar de new RegExp(pattern)
   ```

   Volte à pasta do kit, rode `./oficina refazer vulnerable-node`, entre de novo com o `curl` do login e repita o laço com `30 4000`. *Esperado:* os dois respondem na hora, e o catálogo não sente. *Se o contêiner não subir, com `NODE_MODULE_VERSION` no log:* você rodou o `npm install` comum, e o binário da caixa (Node 24) foi copiado por cima do da imagem (Node 22). Apague a pasta `node_modules` do alvo e refaça. Repare que o app já cortava a entrada em 5.000 caracteres: havia teto, e ele não salvou.
3. **Balcão.** Ache, sem ler o código, a funcionalidade que gasta dinheiro a cada chamada e não tem limite. Copie a requisição do Burp como `curl`, repita trinta vezes num laço e rode `./balcao custo` antes e depois. *Esperado:* trinta respostas 200, e o custo simulado sobe. Mande também uma entrada de 50 mil caracteres. *Se vier recusa por plano ou crédito:* use a conta da loja paga (`./balcao contas`).
4. **Correção.** Limite por usuário *e* por IP, janela deslizante, contador fora da memória da função (uma tabela no Postgres ou um Redis), teto de tamanho na entrada, 429 com `Retry-After`. *Esperado:* o laço começa a receber 429; a entrada grande é recusada **sem** o custo subir; uma pergunta normal continua funcionando. Se o custo sobe na recusa, a checagem está depois da chamada ao modelo.

Ele traz: a tabela de tempos antes e depois, o custo antes e depois e a resposta 429 com os cabeçalhos. Passa se a regex corrigida responde rápido com 30 e com 4 mil dígitos sem travar o catálogo, as chamadas passam a receber 429 e a entrada acima do teto não chega ao modelo. `./balcao verificar 7.3` confirma de fora. Peça que ele diga o que o código dele faz quando o contador está fora do ar.

Sem o kit à mão, o `mede.mjs` da aula mostra a regex em qualquer máquina, e os passos 3 e 4 valem na rota de LLM de um app dele em `localhost`, com uma chave de teto baixo.

## Para fixar

No fim, ele deveria conseguir dizer, sem olhar:

- Procuro o pedido que é barato de fazer e caro de atender, e ponho o teto antes do gasto.
- Quantificador dentro de quantificador dobra o trabalho a cada letra, e no Node quem trava é o site inteiro.
- Um limite vale pelo identificador, por morar num contador só e pelo que faz quando o contador cai.
- Abuso de fluxo não tem requisição errada; eu procuro o número que muda, como a taxa de confirmação do código.
- Captcha prova custo, não pessoa. No meu sistema, a rota que custa dinheiro e hoje não tem limite é ___.

Onde isso entra: hoje, ele lista as rotas que chamam LLM, SMS ou email e põe em cada uma limite por usuário, teto de tamanho e um alerta de gasto no painel do fornecedor, que é a última rede e leva cinco minutos.

Próxima: 7.4, Webhooks. Gancho: hoje o atacante chamava a sua rota mil vezes; na próxima ele chama uma só, a rota que recebe "pagamento aprovado" de fora, e o seu servidor acredita.
