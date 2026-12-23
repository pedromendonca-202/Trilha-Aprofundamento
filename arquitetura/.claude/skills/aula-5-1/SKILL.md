---
name: aula-5-1
description: Aula 5.1, Falha parcial, timeouts, retries e circuit breaker. O aluno põe limite de tempo em toda chamada remota, decide quando e em que camada tentar de novo, conta a multiplicação das tentativas, usa um disjuntor e escolhe o que a tela mostra quando o outro lado não responde. Carregue apenas quando o estado indicar esta aula.
user-invocable: false
---

# Aula 5.1: Falha parcial: timeouts, retries e circuit breaker

**Goal:** o aluno olha para uma chamada a outro sistema e decide quatro coisas por escrito: quanto tempo esperar, se tenta de novo (e em qual camada), quando parar de insistir e o que o usuário vê enquanto isso. E sabe dizer que estrago cada uma dessas proteções faz quando é mal regulada.

Contexto para discorrer, do seu jeito: segunda-feira, nove da manhã. A recepcionista da Clínica Aurora abre a página "Conversas de hoje" do Agendê, que mostra se cada mensagem de WhatsApp foi entregue. Quem sabe disso é o provedor de WhatsApp, e naquela manhã ele está lento. A página gira por sete segundos e dá erro. A recepcionista aperta F5. As outras recepcionistas também.

O banco do Agendê está bem. O código não tem bug nenhum. Mesmo assim o Agendê está fora do ar, e o mais curioso: parte da culpa é de uma linha escrita por alguém cuidadoso, que dizia "se falhar, tenta três vezes". A aula segue essa página do começo ao fim. Primeiro ela ganha um limite de tempo, depois uma nova tentativa bem-educada, depois a conta de quantas tentativas existem escondidas, depois um disjuntor, e por fim uma resposta para dar quando nada disso resolve.

A página só **lê**. Repetir uma leitura não estraga nada, e por isso ela é o exemplo certo para hoje. Repetir uma cobrança é outro problema, e é a aula seguinte. Fica para a 5.6 o outro lado da história: como o Agendê se protege de quem insiste demais com ele.

## Antes de começar

- **A rede falha** (1.1): uma chamada a outro computador pode demorar, sumir ou voltar pela metade. Uma chamada de função, não.
- **Falha parcial:** um pedaço do sistema parou e os outros continuam. É o estado normal de quem depende de terceiros, e é mais difícil do que "tudo caiu", porque o pedaço bom fica esperando o ruim.
- **p50, p95 e p99** (1.1): ponha cem respostas em fila, da mais rápida para a mais lenta. O p95 é o tempo da nonagésima quinta. A média esconde as lentas; o percentil mostra.

## Como explicar

### timeout-e-orcamento

**Comece por:** "se o provedor de WhatsApp aceitar a conexão e nunca responder, quanto tempo a sua página espera?". Deixe ele chutar. A resposta honesta, em quase todo código gerado por agente, é "não sei, ninguém escolheu".

**A ideia:** lento é pior do que caído. Se o provedor está caído, o erro chega na hora. Se está lento, cada página aberta fica parada segurando memória e conexão. Chegando 30 páginas por segundo e cada uma demorando 7 segundos, são mais de 200 páginas penduradas ao mesmo tempo, num sistema acostumado a ter três ou quatro. O problema do outro virou seu.

A defesa é o **timeout**: o tempo máximo que você aceita esperar por uma resposta. Passou, você desiste e segue.

Quanto? Não é um número redondo que parece bom. Olhe quanto o outro lado demora quando está **bem**. No nosso caso, metade das respostas chega em 75 ms, e as mais lentas, em uns 340 ms. Um limite de 200 ms cortaria uma resposta boa a cada dez, todo dia, com tudo funcionando. Um limite de 10 segundos não protege ninguém. Uns 500 ms deixam passar as boas e cortam as doentes. A pergunta que gera o número é: "de cada mil respostas boas, quantas eu aceito jogar fora?". Se a resposta é uma, o limite é o p99,9 do outro lado, com uma folga.

Falta a soma. A página chama o provedor, depois o banco, depois a IA. Cada um tem o seu limite, mas a recepcionista só tem uma paciência. Isso é o **orçamento de tempo**: a página inteira tem, digamos, 3 segundos, e cada chamada recebe o que sobrou, e não um limite novo.

**Mostre:**

```js
const prazo = AbortSignal.timeout(3000)                       // a página inteira
const ate = (ms) => AbortSignal.any([prazo, AbortSignal.timeout(ms)])

await fetch(urlDoProvedor, { signal: ate(500) })              // até 500 ms, ou o que sobrou dos 3 s
await fetch(urlDaIA,       { signal: ate(2500) })             // idem
```

```
sem limite    |—— provedor 7 s ————————————————| erro      a recepcionista espera 7 s para nada
com limite    |— 0,5 s —| segue sem o provedor             ela espera 0,5 s e vê a página
```

**Onde confunde:** "deu timeout" não quer dizer "não aconteceu". Quer dizer "não sei". O pedido pode ter chegado, sido feito, e só a resposta se perdeu. Numa leitura tanto faz. Numa cobrança, é a diferença inteira, e é onde a próxima aula começa.

**Se ele travar:** você liga para um restaurante e ninguém atende. Em algum momento desliga e liga para outro. Quem nunca desliga passa a noite com fome, embora o segundo restaurante estivesse aberto. O timeout é decidir **antes** quantos toques esperar.

**Para ir mais fundo:** a Amazon parte da taxa de falsos timeouts que aceita (0,1%, por exemplo) e usa o percentil correspondente do destino; quando p50 e p99,9 são quase iguais, soma uma folga, para um soluço pequeno não virar uma onda de cortes. Serviços encadeados podem passar o prazo adiante, para ninguém trabalhar num pedido de que já desistiram: no livro do Google, o pedido entra com 30 s, o primeiro serviço gasta 7 e repassa 23. Confira também os padrões das bibliotecas: o SDK da Claude em TypeScript espera até 10 minutos por tentativa, e uma função da Vercel é cortada, por padrão, aos 300 segundos. Quem não escolhe fica com a escolha dos outros.

### retry-com-jitter

**Comece por:** "uma em cada oito chamadas ao provedor falha à toa, e a seguinte dá certo. O que você faz?". Ele vai dizer "tenta de novo", e está certo. Agora: quando? Quantas vezes? E se forem quinhentas páginas fazendo isso juntas?

**A ideia:** muita falha é passageira: um servidor reiniciando, um pacote perdido. Tentar de novo (**retry**) resolve essas quase de graça. Três perguntas antes:

1. **Posso repetir?** Só o que não muda nada ou o que tem proteção contra repetição (a chave da 5.2). Ler, sim. Cobrar, sem essa proteção, nunca.
2. **Adianta repetir?** Erro 5xx, 429 e timeout podem passar. Um 400 ou um 404 vai responder a mesma coisa para sempre.
3. **Quando?** Não agora. Quem está sobrecarregado e recebe o mesmo pedido de volta na hora fica pior. Espere, e a cada falha espere mais: é o **backoff exponencial** (100 ms, 200, 400...), com um teto.

E falta um detalhe que parece bobo. O provedor engasga e quinhentas páginas falham no mesmo instante. Todas esperam exatos 100 ms e voltam juntas: nova pancada, nova falha, todas esperam 200 ms, voltam juntas outra vez. A espera fixa não espalha ninguém, só marca hora. Por isso cada uma sorteia a sua espera. Esse sorteio é o **jitter**.

**Mostre:** 8 clientes que falharam no instante zero, cada `x` é uma nova chamada.

```
espera fixa      |          xxxxxxxx                       pancada nova, 100 ms depois
espera sorteada  |  x    x x     x   x      x  x    x      o provedor atende um por vez
                 0        100 ms        200 ms
```

```js
retry(handleAll, { maxAttempts: 1, backoff: new ExponentialBackoff({ initialDelay: 100, maxDelay: 400 }) })
```

Na `cockatiel`, biblioteca que faz isso em TypeScript, o `ExponentialBackoff` já vem com o sorteio, e `maxAttempts` conta só as tentativas **a mais**: com 1, são duas chamadas ao todo. Em outras bibliotecas o mesmo nome conta a primeira. Leia sempre o que o número conta.

**Onde confunde:** achar que mais tentativas dão mais confiabilidade. Se cada chamada falha à toa uma vez em oito, uma repetição já deixa a falha dupla em uma a cada 64. A quinta tentativa quase não melhora nada nos dias bons, e nos dias ruins multiplica a carga por cinco.

**Se ele travar:** acabou o show e todo mundo pede carro no mesmo minuto. Não tem. Se todos combinarem de tentar de novo às 23h10 em ponto, às 23h10 não tem de novo.

**Para ir mais fundo:** o 429 e às vezes o 503 trazem o cabeçalho `Retry-After`, que diz quanto esperar: obedeça a ele em vez do seu sorteio. O sorteio serve também para tarefa agendada: se todo cliente roda o relatório à meia-noite em ponto, a meia-noite é o seu pico.

### amplificacao

**Comece por:** a pergunta de previsão do marco. Faça ele pôr um número antes de qualquer explicação.

**A ideia:** o retry é egoísta. Cada um que repete gasta mais do outro lado para aumentar a própria chance. Quando a falha é rara, ninguém nota. Quando o outro lado está caindo, todos repetem juntos, no pior momento.

E as camadas se **multiplicam**. O navegador tenta 3 vezes o servidor do Agendê. Para cada uma, o servidor tenta 3 vezes o módulo de atendimento. Para cada uma dessas, o módulo tenta 3 vezes o provedor. Ninguém escreveu 27 em lugar nenhum. Cada autor escreveu 3, e achou prudente.

**Mostre:** uma página aberta, o provedor fora do ar.

| Camadas que repetem | Tentativas em cada | Chamadas no provedor |
|---|---|---|
| 1 | 3 | 3 |
| 2 | 3 | 9 |
| 3 | 3 | **27** |
| 5 | 3 | **243** |

A regra que sai daí: **uma camada só repete**. Em geral, a mais próxima da chamada, que sabe se o erro é passageiro. As outras deixam o erro subir.

O segundo freio é o **orçamento de retry**: em vez de "até 3 por pedido", "as repetições podem ser até tanto por cento do tráfego". Um balde de fichas faz isso em meia dúzia de linhas:

```js
let fichas = 10
async function comOrcamento(chamar) {
  try { const r = await chamar(); fichas = Math.min(10, fichas + 0.1); return r } catch (e) {
    if (fichas < 1) throw e        // acabou a folga: isto não é um soluço
    fichas -= 1
    return chamar()
  }
}
```

Rodando mil chamadas: com uma falha passageira a cada vinte, todas são repetidas e o provedor recebe 1050. Com o provedor morto, recebe 1010, e não 2000. O mesmo código é generoso no dia bom e econômico no ruim, sem ninguém trocar uma configuração.

**Onde confunde:** a camada que ele não sabe que tem. O SDK da Claude já tenta mais 2 vezes sozinho. O da Stripe em Node, mais 1. O `supabase-js`, desde a versão 2.102, repete leituras. Pôr um "tenta 3 vezes" em volta do SDK da Claude são 9 chamadas, e não 3. Some a isso a fila, que também repete, e a pessoa, que aperta F5. Ou você desliga uma (`maxRetries: 0`), ou não escreve a outra.

**Se ele travar:** desenhe as camadas dele, uma embaixo da outra, e escreva ao lado de cada uma quantas vezes ela tenta. Depois multiplique. O desenho convence mais do que a regra.

**Para ir mais fundo:** o livro de SRE do Google conta a mesma história com 4 tentativas em três camadas, 64 chamadas, e limita as repetições de cada cliente a 10% dos pedidos. A Microsoft cataloga o antipadrão com o nome de *Retry Storm*, a tempestade de novas tentativas. O balde de fichas está dentro do SDK da AWS desde 2016.

### circuit-breaker-e-bulkhead

**Comece por:** "as últimas cinquenta chamadas ao provedor falharam. A próxima pessoa que abrir a página deve esperar meio segundo para descobrir a mesma coisa?".

**A ideia:** o timeout e o retry olham uma chamada de cada vez, sem memória. O **circuit breaker**, ou disjuntor, lembra. É uma peça que fica na frente da chamada e tem três estados:

```
FECHADO        tudo passa; conta as falhas seguidas
   │  5 falhas seguidas
   ▼
ABERTO         nada passa; responde erro na hora, sem chamar ninguém
   │  passaram 2 segundos
   ▼
MEIO-ABERTO    deixa passar UMA chamada de teste
   ├─ deu certo  → FECHADO
   └─ falhou     → ABERTO de novo
```

Ganham os dois lados. A recepcionista não espera por uma resposta que não virá. E o provedor, caído, para de apanhar enquanto se levanta.

**Mostre:** as três peças juntas, na ordem em que uma embrulha a outra, e a medida da página do Agendê com o provedor fora do ar por 6 segundos, 180 páginas abertas.

```js
const limite    = timeout(500, TimeoutStrategy.Aggressive)
const disjuntor = circuitBreaker(handleAll, { halfOpenAfter: 2000, breaker: new ConsecutiveBreaker(5) })
const repetir   = retry(handleWhen((e) => !(e instanceof BrokenCircuitError)), { maxAttempts: 1, backoff: new ExponentialBackoff({ initialDelay: 100, maxDelay: 400 }) })
const politica  = wrap(repetir, disjuntor, limite)      // de fora para dentro; criada UMA vez, fora da função
```

| O que a página faz | Chamadas no provedor | Metade das pessoas esperou |
|---|---|---|
| 3 tentativas, sem limite | 540 | 6,5 s |
| limite e 1 repetição sorteada | 360 | 1,2 s |
| limite, 1 repetição e disjuntor | 23 | 0,05 s |

A segunda peça de hoje é o **bulkhead**, a divisória do casco de um navio: se um compartimento enche, o navio não afunda. No software, cada dependência tem um máximo de chamadas ao mesmo tempo. Se só 20 podem estar esperando o provedor de WhatsApp, a vigésima primeira falha na hora, e sobra servidor para quem quer apenas ver a agenda, que nem usa o WhatsApp. Na `cockatiel`, é `bulkhead(20)` no mesmo `wrap`.

**Onde confunde:** criar o disjuntor dentro da função que atende a página. Cada página ganha um disjuntor novo, com a contagem zerada, e ele nunca abre. O disjuntor só vale se for compartilhado. Pelo mesmo motivo, em funções serverless cada instância tem o seu, e a proteção é por instância. Costuma bastar, mas saiba disso.

**Se ele travar:** é o disjuntor da cozinha. A torradeira dá curto, ele desarma, e a casa não pega fogo. Só que o da cozinha espera você ir religar; este testa sozinho, de tempos em tempos. E o bulkhead é haver um disjuntor por cômodo, para a torradeira não apagar a sala.

**Para ir mais fundo:** o disjuntor não é unanimidade. No artigo da biblioteca da Amazon, Marc Brooker prefere o balde de fichas: o disjuntor cria um segundo modo de funcionamento, difícil de testar, e pode atrasar a volta. Outro risco é a chave grossa. Se o provedor falha só para uma clínica e o disjuntor é um para todas, a falha de uma vira a de todas. Para um time pequeno: comece por limite de tempo e uma repetição. Ponha o disjuntor nas dependências que, lentas, travam a tela principal. E em trabalho de fila ele raramente é preciso: a fila já espera e tenta depois.

### fallback-e-estabilidade

**Comece por:** "o disjuntor abriu. O que aparece na tela?". Se a resposta for "um erro", o trabalho ficou pela metade.

**A ideia:** quando a dependência some, há três respostas honestas. Escolher é decisão de produto, e não de biblioteca:

1. **O que eu já sabia.** Mostrar o último valor guardado, com a hora: "atualizado às 10:42". Serve para o que envelhece bem.
2. **Menos coisa.** A página abre sem a coluna "entregue". O resto funciona.
3. **Um erro claro e rápido.** Quando mostrar algo velho seria pior: horário livre na agenda, saldo, dose de remédio.

As duas primeiras são **degradação**: perder um pedaço para salvar o resto. O perigo mora numa quarta ideia, que parece esperta: "se o cache cair, vou direto no banco". Esse é um **fallback** que faz trabalho novo, por um caminho que ninguém exercita, no dia em que tudo está pior. O banco dimensionado para receber um décimo das leituras recebe todas, cai também, e agora são dois problemas.

O ideal tem nome feio e ideia simples: **estabilidade estática**. O sistema continua funcionando durante a falha porque não precisa fazer nada diferente. A página que a cada resposta boa guarda uma cópia e sempre lê da cópia já está nesse estado: o provedor cair só faz a cópia envelhecer.

**Mostre:** a pergunta "está tudo bem?" que derruba tudo. A plataforma chama um endereço do seu servidor de tempos em tempos (*health check*) e tira do ar quem responde mal.

```
/saude confere o provedor de WhatsApp     o provedor cai → as 4 cópias do Agendê respondem "mal"
                                          → a plataforma tira as 4 → agenda, cobrança, tudo fora

/saude confere só o próprio processo      o provedor cai → as 4 respondem "bem"
                                          → a coluna "entregue" some, a clínica continua agendando
```

O primeiro é um check **profundo**, e o segundo, **raso**. Quem decide tirar servidor do ar usa o raso. O profundo é ótimo para avisar uma pessoa.

**Onde confunde:** valor velho sem aviso. Mostrar "entregue: não" de ontem como se fosse de agora é pior do que não mostrar. Degradar é honesto; fingir, não.

**Se ele travar:** pegue uma tela do sistema dele e pergunte, para cada bloco: "se isto não carregar, a tela ainda serve?". O que responder sim não pode derrubar a página.

**Para ir mais fundo:** a história do cache é da própria Amazon, por volta de 2001: caiu o cache de prazos de entrega, todos os servidores foram ao banco de uma vez, e a queda levou o site inteiro e os centros de distribuição. A receita deles: melhorar o caminho principal, ou usar o caminho alternativo sempre, um pouco todo dia, para ele não estrear no incêndio. Modo degradado nunca testado é uma esperança. Desligue a dependência de propósito num ambiente de teste e olhe a tela.

### Agora, depois, exagero

- **Agora** (1 a 5 pessoas): limite de tempo em toda chamada para fora; no máximo uma camada repetindo, só leitura; a tela principal abre sem os terceiros; `/saude` raso.
- **Depois** (o sinal: um terceiro lento já derrubou o que não dependia dele): disjuntor e máximo de chamadas por dependência, e uma lista do que cada SDK já repete.
- **Exagero:** disjuntor em volta de cada função interna, ou uma malha de serviços para proteger um monólito que fala com três APIs.

## Marcos

`node .claude/scripts/trilha.js milestone 5.1 <id>`:

- `timeout-e-orcamento`: ele sabe por que lento é pior do que caído, tira o limite da demora de quando o outro lado está bem e soma os limites de uma página. Caça quem escolhe "30 segundos, para garantir" e quem lê timeout como "não aconteceu".
- `retry-com-jitter`: ele diz o que pode ser repetido, o que adianta repetir e por que a espera cresce e é sorteada. *Conceito:* um cadastro voltou com erro 400 e o agente propôs "três tentativas com backoff"; o que isso muda? Caça quem repete tudo e quem acha que a espera fixa basta.
- `amplificacao`: ele multiplica as camadas e escolhe uma. *Previsão, antes:* o navegador tenta 3 vezes, o servidor tenta 3 e o cliente do provedor tenta 3; com o provedor caído, quantas chamadas chegam lá por página? Caça quem soma (9), quem esquece o retry do SDK e quem "melhora" pondo mais tentativas.
- `circuit-breaker-e-bulkhead`: ele descreve os três estados, sabe que o disjuntor é compartilhado e o que a divisória salva. Caça quem cria o disjuntor a cada pedido.
- `fallback-e-estabilidade`: ele escolhe entre valor velho com aviso, menos coisa e erro claro, e desconfia do plano B que nunca rodou. *Aplicação:* no sistema dele, qual é a dependência que mais dói, e o que a tela mostra sem ela? Caça quem responde "aí usa o outro caminho" sem saber se ele aguenta, e quem põe terceiro no health check.

## Caso real

Google Cloud, 12 de junho de 2025. Um pedaço de código novo, sem tratamento para campo em branco, estava em produção desde 29 de maio, e nunca tinha sido exercitado. Faltava a ele uma *feature flag*, a chave que liga código novo aos poucos, região por região. Naquela manhã uma configuração com campos em branco foi gravada e replicada para o mundo em segundos. O serviço que autoriza toda chamada de API do Google Cloud entrou em queda repetida, em todas as regiões. A equipe achou a causa em cerca de 10 minutos, e em 40 o trecho estava desligado em toda parte.

Aí vem a parte que é desta aula. Em `us-central1`, uma região grande, os servidores voltaram todos juntos e foram todos ao mesmo banco buscar o que precisavam. O relatório público diz que eles não tinham a espera exponencial aleatória apropriada. O efeito manada sobrecarregou o banco, e a região levou até umas 2h40 para se recuperar, com o defeito já desligado. Conte depois do marco `amplificacao` e pergunte: o que os servidores deviam ter feito de diferente ao ligar?

## Laboratório

Opcional para concluir a aula. Na oficina, de 30 a 40 minutos, só contra a própria máquina.

`node ../arquitetura/oficina-kit/kit.mjs preparar 5.1` cria `labs/5.1`, com um `LEIA.md` que tem os passos inteiros. É a página "Conversas de hoje", um provedor de mentira e uma rede ruim entre os dois. O `medir.mjs` abre 30 páginas por segundo em quatro fases: provedor saudável, com soluço, fora do ar, de volta.

1. **Prever**, lendo `buscar-status.mjs`: em 6 segundos de queda, 180 páginas, quantas perguntas chegam ao provedor e quanto espera cada pessoa? *Esperado ao medir:* 540 perguntas, espera de 6 a 7 segundos e 180 erros.
2. **Limite de tempo.** *Esperado:* a espera cai para menos de 2 segundos, e as perguntas continuam 540. O limite protegeu o Agendê, e não o provedor. Se a linha "saudável" piorou, o limite está curto demais: compare com o p95 dela.
3. **Uma repetição com espera sorteada.** *Esperado:* 360 perguntas na queda, e a fase "com soluço" segue com quase tudo fresco.
4. **Disjuntor.** *Esperado:* pouco mais de 20 perguntas. Se continuar em 360, ele está sendo criado dentro da função.
5. **Último valor guardado, com `antigo: true`.** *Esperado:* zero erros na queda, 180 páginas "antigas", e a página volta a ser fresca sozinha.

`kit.mjs conferir 5.1` mede de novo, em meio minuto a um minuto. Ele conta perguntas e páginas, e repete a fase em que a máquina engasgou. Se avisar que a máquina estava ocupada, feche o que estiver pesado e repita. Peça que ele compare com a previsão: a maioria acerta o 540 e erra a espera. Em produção as peças são as mesmas: a `cockatiel`, ou as opções do SDK que ele já usa.

## Para fixar

No fim, ele deveria conseguir dizer, sem olhar:

- Toda chamada para fora tem um limite de tempo que eu escolhi, olhando quanto o outro lado demora quando está bem.
- Só repito o que é seguro repetir, numa camada só, com espera que cresce e é sorteada; e já olhei o que o SDK repete por conta própria.
- Timeout quer dizer "não sei", e não "não aconteceu".
- O disjuntor lembra das falhas para a próxima pessoa não esperar à toa.
- Quando ___ cai no meu sistema, a tela mostra ___, e eu já testei isso desligando.

Próxima: 5.2, Idempotência, entrega e ordem.
