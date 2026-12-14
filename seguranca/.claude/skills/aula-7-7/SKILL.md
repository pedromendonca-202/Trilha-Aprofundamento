---
name: aula-7-7
description: Aula 7.7, condições de corrida pelo lado do atacante, da janela entre checar e usar ao ataque de pacote único, das defesas no Postgres em revisão curta às corridas entre rotas e estados escondidos. Carregue apenas quando o estado indicar esta aula.
user-invocable: false
---

# Aula 7.7: Condições de corrida

**Goal:** o aluno acha e explora corridas (o mesmo cupom usado várias vezes em paralelo, corridas entre rotas e estados intermediários), entende por que o pacote único tornou fácil o que era "impossível", e fecha a janela no banco com UPDATE condicional, restrição única ou trava, sabendo o que não fecha.

Contexto para discorrer, do seu jeito: conte uma cena. Duas pessoas dividem uma conta com R$ 100. No mesmo segundo, cada uma está num caixa eletrônico pedindo R$ 100. As duas máquinas perguntam o saldo, as duas ouvem "cem", as duas entregam o dinheiro. Nenhuma fez nada de errado: cada uma conferiu antes de pagar. O erro só existe porque foram duas ao mesmo tempo.

O código que o agente escreve para gastar crédito, usar cupom ou aceitar convite é igual a essas máquinas: confere e depois grava. Ele passa em todo teste, porque teste faz uma coisa de cada vez. Um atacante faz vinte de uma vez, de propósito. Isso se chama **condição de corrida**: o resultado depende de quem chega primeiro.

O fio dos marcos: onde está a brecha, como alguém acerta uma brecha de milésimos de segundo, como fazer a brecha sumir, e como achar corrida onde não há saldo nenhum. Já dadas: o estado parcial e a transação (6.7), a entrega repetida do webhook (7.4), os limites do plano (7.6). Fica para depois: achar esse padrão revisando código (8.5) e a corrida no Balcão cego (12.3).

## Antes de começar

- **`await`:** falar com o banco demora, então o código pede e espera a resposta. Enquanto ele espera, o servidor não para: vai atender outra pessoa. A aula inteira depende disso.
- **Transação** (6.7): várias mudanças no banco que valem todas ou nenhuma. Ela protege contra parar no meio. Hoje ele descobre contra o que ela *não* protege.
- **Cada chamada do supabase-js é uma requisição** (6.7): ler e depois gravar são duas viagens ao banco, e duas transações.
- **Limite que mora no banco** (7.6): o gatilho que conta as lojas e recusa a quarta. A 7.6 deixou um aviso em aberto sobre ele; hoje se resolve.

## Como explicar

### janela

**Comece por:** a pergunta de previsão do marco, antes de tudo. Faça ele dizer dois números, quantas imagens saem e com que saldo a conta termina, e guarde a resposta.

**A ideia:** o servidor faz duas coisas com o crédito. Primeiro **confere** ("tem saldo?"), depois **usa** ("grava um a menos"). Entre as duas passa um tempinho, o da viagem até o banco. Esse tempo é a **janela**. Se um segundo pedido conferir dentro dela, ele vê o saldo antigo, porque o primeiro ainda não gravou.

O nome em inglês descreve a falha: *time of check to time of use*, ou **TOCTOU**. A informação era verdadeira quando foi lida e já não era quando foi usada.

**Mostre:** o trecho (sem a conferência do `error`, para caber) e depois a linha do tempo. Leia a segunda devagar, de cima para baixo.

```ts
const { data } = await db.from('carteiras').select('saldo').eq('id', id).single()  // confere
if (data.saldo < 1) return Response.json({ erro: 'sem créditos' }, { status: 402 })
                                                                     // ← a janela está aqui
await db.from('carteiras').update({ saldo: data.saldo - 1 }).eq('id', id)          // usa
return gerarImagem(pedido)
```

```
tempo    pedido A              pedido B              saldo no banco
0 ms     lê: 1                                       1
1 ms                           lê: 1                 1
2 ms     1 basta, segue        1 basta, segue        1
3 ms     grava 0                                     0
4 ms                           grava 0               0
         gera a imagem         gera a imagem         um crédito, duas imagens
```

Com vinte pedidos juntos num Postgres de verdade, passaram entre 18 e 20, e **o saldo terminou em 0**. Pare nesse zero. Quem olhar a conta depois vê tudo em ordem. A prova não está no saldo, está em contar quantas imagens saíram.

A forma mais comum da falha tem nome, *limit overrun*: passar de um limite pela janela. Ensine a reconhecê-la pela frase do negócio. Onde a regra diz "**se tiver** saldo", "**só uma vez**" ou "**até N**", procure a janela: crédito de IA, cupom, convite aceito duas vezes, bônus de indicação, uso por plano, entrega do mesmo pagamento avisada duas vezes ao mesmo tempo.

**Onde confunde:** "o Node roda um JavaScript por vez, então os pedidos fazem fila". Um por vez vale para as *linhas* de código, não para os pedidos. Em cada `await` o pedido sai da frente e outro entra. E na Vercel dois pedidos podem cair em servidores diferentes, que nem se conhecem.

**Se ele travar:** um garçom só atende o salão inteiro. Ele leva o pedido da mesa 1 à cozinha e, em vez de ficar parado, anota o da mesa 2. Há um garçom e dois pedidos em andamento. Se as duas mesas querem o último pudim, ele diz "tem" às duas.

**Para ir mais fundo:** o tamanho da janela é o que está entre as duas pontas. Se o código lê o saldo, chama o LLM e só depois debita, a janela dura segundos, e dois cliques com calma já bastam. Reservar o crédito antes da chamada (6.7) resolve esse caso, desde que a reserva não tenha a própria janela.

### pacote-unico

**Comece por:** a objeção natural. "Essa janela dura um milésimo de segundo. O atacante está do outro lado do mundo. Como ele faz dois pedidos chegarem dentro do mesmo milésimo?" Deixe ele tentar responder.

**A ideia:** por muito tempo a resposta foi "quase nunca faz". Cada pedido leva um tempo um pouco diferente para atravessar a internet: um leva 120 ms, o seguinte 131, o outro 126. Essa variação chama-se ***jitter***. Vinte pedidos que saem juntos chegam espalhados, e cada um encontra o trabalho do anterior já gravado. O sistema tinha o defeito, e a bagunça da rede o escondia.

O truque parte de um detalhe: **o servidor só começa a trabalhar quando o pedido está completo**. Então o atacante manda quase tudo antes e segura o finalzinho. Os vinte pedidos ficam parados na porta do servidor, prontos, e falta só soltar os finais. Houve duas versões:

1. **Último byte** (*last-byte sync*, HTTP/1.1): segura o último byte de cada pedido. Melhorou muito, mas cada final ainda viaja na própria conexão, com o próprio atraso.
2. **Pacote único** (*single-packet attack*, James Kettle, 2023): no HTTP/2, muitos pedidos dividem a mesma conexão. Os vinte finais, minúsculos, cabem num pacote de rede só. É uma viagem só, então não há diferença de atraso entre eles: chegam juntos.

**Mostre:**

```
espalhados       A ──────────►            chegou aos 120 ms
                 B ─────────────────►     chegou aos 131 ms     A já tinha gravado

pacote único     A, B, C ... quase inteiros ──►  esperando na porta
                 [fim A|fim B|fim C ...] ─────►  um pacote: todos começam juntos
```

| Kettle, 20 pedidos de Melbourne a Dublin | Último byte | Pacote único |
|---|---|---|
| Distância entre o primeiro e o último a começar (mediana) | 4 ms | 1 ms |
| Desvio padrão | 3 ms | 0,3 ms |
| Outro teste: tempo até explorar uma falha real | mais de 2 horas | cerca de 30 segundos |

Leia a última linha em voz alta. E a técnica não exige especialista: o Burp Repeater tem um botão que envia um grupo de abas em paralelo e escolhe sozinho entre as duas versões, conforme o HTTP do servidor. Para quem defende, acabou o argumento "a janela é pequena demais".

**Onde confunde:** "então é só desligar o HTTP/2". Sobra a versão do último byte, e a janela continua no código. O pacote único não é a falha; é o que a torna fácil de acertar.

**Se ele travar:** vinte amigos querem entrar no mesmo segundo. Em vinte táxis, o trânsito espalha todo mundo. Num ônibus, chegam juntos, por pior que esteja o trânsito. A analogia quebra num ponto: na porta ainda se entra quase ao mesmo tempo, não exatamente. Por isso o atacante manda vinte, quando dois bastariam.

**Para ir mais fundo:** o atraso que sobra é o do próprio servidor, ocupado com outras coisas; mandar 20 a 30 pedidos compensa. O que fica retido é o último quadro de cada pedido, o que leva a marca `END_STREAM`. O método original fica perto de 1.500 bytes de finais; pesquisadores da Flatt Security estenderam a técnica em 2024 para milhares de pedidos.

### defesas-revisao

Este marco é revisão: a aula dona, com isolamento e anomalias, é a Arquitetura 4.2. Se ele a fez, vá direto à pergunta e à tabela de resultados.

**Comece por:** "como você consertaria?". Quase todo mundo diz "ponho numa transação" ou "limito as requisições". Use a pergunta de conceito do marco aqui, antes de mostrar a resposta. Ela fala em "nível padrão", então diga antes: o Postgres tem níveis de rigor para transações simultâneas, os *níveis de isolamento*; o padrão é o menos rigoroso deles, e é o que vale se ninguém trocar.

**A ideia:** não adianta encolher a janela. É preciso que ela deixe de existir: **conferir e usar viram um gesto só**. E o gesto acontece no banco, porque é o único lugar por onde todos os pedidos passam. O jeito depende da regra. Dê um por vez.

| A regra diz | Ferramenta | O que o banco faz |
|---|---|---|
| "se tiver saldo" | `UPDATE` com a condição dentro | confere e desconta na mesma instrução |
| "só uma vez" | restrição `UNIQUE` | recusa a segunda linha igual |
| "até N", ou preciso ler e decidir | `SELECT ... FOR UPDATE` numa transação | quem chega depois espera a vez |

**Mostre:** os três, curtos.

```sql
-- 1. se tiver saldo: a condição vai junto
update carteiras set saldo = saldo - 1 where id = $1 and saldo >= 1;
-- mudou 1 linha: pagou.   mudou 0 linhas: não tinha saldo, recuse

-- 2. só uma vez: duas linhas iguais não cabem na tabela
alter table resgates add constraint resgate_unico unique (cupom_id, cliente_id);
-- o segundo insert falha com o código 23505: "já usou"

-- 3. até N: dentro do gatilho da 7.6, antes de contar
perform 1 from public.perfis where id = new.dono_id for update;
-- trava a linha do perfil do dono; a outra criação de loja espera aqui e depois conta certo
```

Siga o primeiro com dois pedidos. A e B chegam juntos. O Postgres deixa A alterar a linha e faz B esperar. Quando A confirma, B não usa o que tinha visto: **relê a linha e testa a condição de novo**. O saldo agora é 0, a condição falha, zero linhas mudam. Pergunte: "e se o app não olhar quantas linhas mudaram?". Gera a imagem do mesmo jeito. Conferir esse número faz parte da defesa.

O terceiro é a dívida da 7.6: contar e inserir também são dois passos. Em teste, vinte criações simultâneas passaram do limite de 3 e deixaram de 12 a 18 lojas. Com a trava, ficaram 3.

Depois da resposta dele à pergunta, os resultados de cada jeito, com saldo 1 e vinte pedidos:

```
ler e gravar                          passaram 18 a 20    saldo final   0
o mesmo, dentro de begin/commit       passaram 20         saldo final   0
idem, gravando saldo = saldo - 1      passaram 20         saldo final −19
SELECT ... FOR UPDATE e depois grava  passou   1          saldo final   0
UPDATE com a condição                 passou   1          saldo final   0
```

A transação não mudou nada: passaram os vinte do mesmo jeito. O −19 vem da conta feita dentro do banco: cada `UPDATE` desconta 1 do valor atual, e nenhum confere se ainda dá. É a mesma falha, só que visível; a que termina em 0 é pior de achar.

**Onde confunde:** quatro consertos que parecem bons e não fecham.

- **"Está numa transação."** Ela garante tudo ou nada. Um `SELECT` comum dentro dela não trava o que leu: as vinte leem 1.
- **"Tem rate limit."** Vinte pedidos cabem em quase qualquer limite razoável, e dois já bastam.
- **"Guardo em memória quem está usando."** Cada servidor tem a sua memória.
- **"Uso chave de idempotência."** Ela reconhece o *mesmo* pedido reenviado. Vinte pedidos diferentes têm vinte chaves.

**Se ele travar:** o banheiro do posto, com uma chave só pendurada no caixa. Ninguém pergunta "tem alguém?" para depois entrar. Pegar a chave é conferir e ocupar ao mesmo tempo. Quem não achou a chave, espera.

**Para ir mais fundo:**
- O supabase-js não escreve `saldo = saldo - 1`, porque só manda valores prontos. O caminho é uma função no banco, chamada por `rpc()`, como na 6.7; termine com `return found`, que diz se alguma linha mudou, e tire o `execute` de quem não é o servidor. O `insert` do cupom funciona direto: o código vem em `error.code`.
- A condição pode comparar o valor lido: `.update({ saldo: lido - 1 }).eq('id', id).eq('saldo', lido).select()`. Zero linhas quer dizer "alguém mexeu": leia e tente de novo.
- `FOR UPDATE` não trava linha que ainda não existe; para "só uma vez", use `UNIQUE`. É a mesma restrição que guarda o ID do evento do webhook na 7.4. E nunca segure a trava durante uma chamada ao LLM: a fila inteira espera.
- O gatilho da 7.6 já é `security definer`, com `search_path` vazio, e a trava depende disso: quem cria a loja em geral não tem permissão de travar o perfil. No Balcão, a tabela de perfis se chama `profiles`.
- O nível de isolamento padrão do Postgres chama-se `READ COMMITTED`. Em `SERIALIZABLE`, o banco percebe o conflito e derruba uma das transações com o código `40001`; funciona, desde que a aplicação repita a operação.
- `CHECK (saldo >= 0)` é um bom cinto de segurança para quem grava `saldo = saldo - 1`: o segundo débito falha em vez de chegar a −19. Mas ele não vê nada em "ler e gravar", com ou sem transação, porque ali o saldo nunca fica negativo.
- ASVS: 2.3.4 (nível 2, recurso limitado não se reserva duas vezes), 2.3.3 (nível 2, transação) e 15.4.2 (nível 3, conferir e agir numa operação só).

### alem-do-saldo

**Comece por:** uma loja on-line. O carrinho tem uma caneca de R$ 10. Numa aba você clica em "pagar com saldo"; na outra, no mesmo instante, "adicionar notebook". O que pode dar errado? Não há cupom nem limite aqui.

**A ideia:** até agora eram vinte pedidos *iguais*. O passo seguinte é perceber que **um pedido só já é uma sequência de passos**, e entre eles o sistema passa por situações que ninguém desenhou. Kettle as chama de *sub-estados*: duram um instante, nunca aparecem na tela, e outro pedido pode encontrar o sistema ali. Três formas aparecem muito:

- **Duas rotas, o mesmo objeto.** Uma confere o carrinho enquanto a outra o altera.
- **Objeto pela metade.** O cadastro cria a pessoa numa instrução e a chave de API dela na seguinte. Entre as duas, existe uma conta com chave vazia. Quem mandar uma chave vazia nesse instante pode passar na comparação. O nome é *partial construction*.
- **Sessão pela metade.** O login cria a sessão e só na linha seguinte marca que falta o segundo fator. Entre as duas, a sessão já vale sem ele.

**Mostre:** o carrinho.

```
POST /pagar                               POST /carrinho (+ notebook)
soma o carrinho: R$ 10
debita R$ 10 do saldo
                                          põe o notebook no carrinho
cria o pedido com o que há no carrinho
→ pagou R$ 10; o pedido saiu com a caneca e o notebook
```

Pergunte onde está o "conferir" e onde está o "usar". O carrinho foi lido **duas vezes**, e mudou no meio. O conserto segue daí: ler uma vez só. Primeiro se cria o pedido, com os itens e o total copiados; depois se cobra *aquele pedido*. O que entrar no carrinho depois já não importa.

São as duas regras deste marco: **não junte informações lidas em momentos diferentes**, e **não deixe ninguém ver o objeto pela metade**. Para a segunda, criar tudo numa transação basta, porque os outros só veem o resultado pronto. E "não sei o que esta conta é" se trata como "não" (6.7).

Pare aqui e peça as duas regras com as palavras dele. Depois: como se procura isso? Três passos, e o primeiro é no papel:

1. **Prever.** Que objeto vale a pena (conta, sessão, pedido)? Que rotas mexem nele? As que *alteram* o que já existe colidem mais do que as que só acrescentam. Escreva a hipótese: "se eu mandar ___ enquanto ___ está no meio, ___ vai estar ___".
2. **Sondar.** Mande o grupo **em sequência** e anote o normal. Depois mande o mesmo grupo **em paralelo**. Qualquer diferença é pista: um status, um email, um tempo de resposta.
3. **Provar.** Reduza ao mínimo, em geral dois pedidos, e repita até render algo.

**Onde confunde:** "testei e não aconteceu, então não tem". Corrida é questão de acertar o instante. Uma tentativa que falha não prova nada; por isso se repete, e por isso a leitura do código vale tanto quanto o ataque.

**Se ele travar:** uma casa em obra já tem endereço e ainda não tem porta. O projeto mostra a casa pronta; o ladrão passa na semana certa.

**Para ir mais fundo:**
- No Supabase, quem cria a conta é o Auth, e o app não consegue abrir uma transação que junte o `signUp` e o `insert` do papel. Quem junta é o banco: um gatilho `after insert` em `auth.users` grava o papel na mesma transação do cadastro. O Balcão cria o perfil assim. Se o gatilho falhar, o cadastro falha junto, então teste-o.
- A mesma rota também corre contra si mesma, com valores diferentes. Kettle pediu ao GitLab duas trocas de email ao mesmo tempo. O código, da biblioteca Devise, mandava a mensagem para o endereço que estava numa variável e montava o texto lendo o banco, que a segunda troca já tinha alterado: um endereço recebeu o link de confirmação do outro (CVE-2022-4037, corrigida em janeiro de 2023).
- Ao testar, use sessões diferentes: há tecnologias, como a sessão nativa do PHP, que enfileiram os pedidos da mesma sessão e escondem a falha.

## Marcos

`node .claude/scripts/trilha.js milestone 7.7 <id>`:

- `janela`: ele aponta o conferir e o usar em duas idas ao banco e explica o limit overrun. *Previsão, antes:* num app de fotos com IA, a rota em Node lê o saldo, vê que há crédito, grava um a menos e gera a imagem. O Node roda um JavaScript por vez. Um cliente com 1 crédito dispara vinte pedidos juntos: quantas imagens saem, e qual é o saldo no fim? Caça quem acha que single-thread põe os pedidos em fila, e quem procura a prova no saldo.
- `pacote-unico`: ele explica o jitter, o último byte e o pacote único, e por que janela pequena deixou de ser defesa.
- `defesas-revisao`: ele escolhe UPDATE condicional, `UNIQUE` ou `FOR UPDATE` conforme a regra, confere o resultado, e sabe por que rate limit e transação com SELECT simples não fecham. *Conceito:* o dev pôs o SELECT do saldo e o UPDATE dentro de uma transação, no nível padrão. A corrida acabou? Caça quem acha que "estar numa transação" trava o que foi lido.
- `alem-do-saldo`: ele formula hipótese de corrida entre rotas e estados intermediários e sabe testá-la com um grupo em sequência e depois em paralelo. *Aplicação:* no cadastro, o serviço cria a conta e, numa segunda instrução, grava o papel `cliente`; a policy trata conta sem papel como dona. O que o atacante dispara, e qual a correção? (O cadastro e, junto, login e pedidos a uma rota de dono. Conta e papel numa transação só, com um gatilho no banco se quem cadastra é o Supabase Auth, e a policy nega quando não há papel: as duas.) Caça quem só procura corrida onde há saldo.

## Caso real

Starbucks, 2015, pesquisa de Egor Homakov. Conte depois do marco `defesas-revisao`. O site deixava passar dinheiro de um cartão-presente para outro, em duas etapas: a primeira guardava na sessão o valor e os cartões; a segunda confirmava e limpava a sessão. Parecia protegido, porque repetir a confirmação na mesma sessão encontrava tudo limpo.

Ele tinha três cartões de 5 dólares. Entrou na conta por dois navegadores, o que dá duas sessões, preparou a mesma transferência nos dois e disparou as duas confirmações juntas. Cinco tentativas falharam. Na sexta, um cartão com 5 dólares pagou duas transferências de 5, e os 15 dólares viraram 20.

Pergunte onde estava a trava. Na sessão; o dinheiro estava no banco. Duas sessões, duas travas, um saldo só. A trava tem de estar onde está a coisa disputada. E note as cinco falhas antes do acerto: quem parasse na quinta diria que o site era seguro.

O outro lado da história: era um sistema de terceiro, em produção, e um funcionário da empresa ligou falando em fraude. Na trilha, isso se testa no Balcão (1.4).

## Laboratório

**O que dá para fazer hoje.** Os passos 1 a 5 usam o Balcão, que ainda não foi publicado. Hoje ele faz o `corrida.mjs`, no fim desta seção, que roda inteiro na caixa, e o passo 6: [Limit overrun race conditions](https://portswigger.net/web-security/race-conditions/lab-race-conditions-limit-overrun) (nível Apprentice, o mais fácil) e, se quiser, [Multi-endpoint race conditions](https://portswigger.net/web-security/race-conditions/lab-race-conditions-multi-endpoint) (Practitioner, o médio), gratuitos, da PortSwigger. Depois, leva a correção para um projeto dele, em `localhost`:

- **Conferir:** que operação gasta algo limitado (cupom, crédito, vaga, convite)? O código lê, decide e grava em passos separados?
- **Corrigir:** `UNIQUE` para o que só pode acontecer uma vez, ou um UPDATE com a condição dentro para saldo.
- **Como saber que ficou certo:** vinte pedidos juntos, repetidos cinco vezes, dão sempre um sucesso só, contado no banco e não na tela.

Ele traz para a sala: a saída do `corrida.mjs` com a explicação da primeira rodada, o lab resolvido e, se fez no projeto, a contagem antes e depois. O laboratório é opcional e não segura a aula.

★ Recomendado. Na oficina, outra janela, só contra alvo local. Uns 45 minutos, fora do relógio da aula.

1. **Ache.** No Balcão, procure as operações que gastam algo limitado: o resgate de cupom e o crédito do assistente de IA, pelo menos. Faça cada uma uma vez e olhe a requisição no Burp. *Esperado:* rota, corpo e cookie de cada operação.
2. **Ataque.** Rode `./balcao semear 7.7`, que deixa o cupom sem resgate e o saldo em 1. Salve o cookie de uma conta de teste em `cookie.txt` e dispare (o grupo em paralelo do Burp Repeater também serve):

   ```js
   // disparar.mjs: só contra o Balcão local
   import { readFileSync } from 'node:fs'
   const rota = 'http://localhost:3000/api/...'   // a rota do passo 1
   const corpo = { /* o corpo do passo 1 */ }
   const opcoes = {
     method: 'POST',
     headers: { 'content-type': 'application/json', cookie: readFileSync('cookie.txt', 'utf8').trim() },
     body: JSON.stringify(corpo),
   }
   const status = await Promise.all(Array.from({ length: 20 }, () => fetch(rota, opcoes).then((r) => r.status)))
   console.log(status.join(' '))
   ```

   *Esperado:* mais de um `200`. Se vier um só, repita: a primeira rodada costuma chegar espalhada. Se vierem `429`, é o limite da 7.3; espere um minuto entre as rodadas e repare que ele não impediu a corrida. Se tudo for `401`, o cookie venceu. Se o crédito resistir, veja se a correção da 6.7 já fechou aquela janela, e siga com o cupom.
3. **Conte** o que saiu, não o que a tela mostra. Para o cupom: `docker exec supabase_db_balcao psql -U postgres -c "select cupom_id, user_id, count(*) from resgates_cupom group by 1, 2"`. *Esperado:* uma linha com contagem maior que 1, o mesmo cupom usado mais de uma vez pela mesma pessoa. Para o crédito, conte as respostas geradas, que são os `200` do script, e compare com o saldo inicial, 1. *Esperado:* mais respostas do que crédito. O saldo no fim não serve de prova: com a falha ou sem ela, ele termina em 0.
4. **Corrija**, uma operação por vez:
   - *Cupom:* `UNIQUE` no resgate. No Balcão, as colunas são `cupom_id` e `user_id` (o `cliente_id` do exemplo da aula). Rode o `semear` antes de criar a restrição: com linhas repetidas na tabela, o Postgres recusa criá-la.
   - *Crédito:* UPDATE condicional, numa função chamada por `rpc()`. O débito vem **antes** da chamada ao modelo. Se não mudou linha, recuse sem chamar; se o modelo falhar, devolva o crédito (6.7). Com o débito depois, o banco desconta 1 só, e as vinte respostas já foram geradas.
5. **Ataque de novo**, cinco vezes em cada operação, com `semear` antes de cada uma. *Esperado:* sempre exatamente um sucesso. `./balcao verificar 7.7` repete isso e confirma.
6. **Opcional:** na PortSwigger Academy, plataforma feita para ser atacada, *Limit overrun race conditions* e *Multi-endpoint race conditions* (o carrinho da aula). Aqui há rede de verdade no meio: use o grupo do Burp, não o script.

Ele traz: o script, a contagem antes, o diff da correção e a contagem depois. Passa se antes ao menos uma operação rendeu mais de uma vez e, depois, cada uma rende exatamente uma vez nas 5 repetições. Peça que ele explique por que a correção escolhida serve para aquela regra.

**Sem o Balcão à mão**, o mesmo mecanismo em 25 linhas. Numa pasta vazia da oficina:

```bash
docker run -d --name corrida -e POSTGRES_PASSWORD=so-na-oficina -p 127.0.0.1:5499:5432 postgres:17-alpine
npm init -y && npm i pg
```

```js
// corrida.mjs: 20 pedidos juntos para gastar 1 crédito
import pg from 'pg'
const db = new pg.Pool({ host: '127.0.0.1', port: 5499, user: 'postgres', password: 'so-na-oficina', max: 20 })

async function lerEGravar() {
  const { rows } = await db.query('select saldo from carteiras where id = 1')
  if (rows[0].saldo < 1) return false
  await db.query('update carteiras set saldo = $1 where id = 1', [rows[0].saldo - 1])
  return true
}
async function numaInstrucaoSo() {
  const r = await db.query('update carteiras set saldo = saldo - 1 where id = 1 and saldo >= 1')
  return r.rowCount === 1
}

await db.query('create table if not exists carteiras (id int primary key, saldo int not null)')
for (const gastar of [lerEGravar, numaInstrucaoSo]) {
  for (let rodada = 1; rodada <= 5; rodada++) {
    await db.query('insert into carteiras values (1, 1) on conflict (id) do update set saldo = 1')
    const passou = await Promise.all(Array.from({ length: 20 }, gastar))
    const { rows } = await db.query('select saldo from carteiras where id = 1')
    console.log(gastar.name, '| passaram', passou.filter(Boolean).length, 'de 20 | saldo final', rows[0].saldo)
  }
}
await db.end()
```

Peça a previsão e rode `node corrida.mjs`. *Esperado:* em `lerEGravar`, a primeira rodada costuma deixar passar 1 só, e as outras, quase todos os 20; em `numaInstrucaoSo`, sempre 1. Pergunte o porquê da primeira rodada: as conexões ainda estavam sendo abertas, e os pedidos chegaram espalhados. É o jitter em miniatura, e a prova de que um teste que não achou nada pode só ter chegado fora de hora. Se der erro de conexão, o banco ainda está subindo: espere uns segundos. No fim, `docker rm -f corrida`.

## Para fixar

No fim, ele deveria conseguir dizer, sem olhar:

- Conferir numa viagem e gravar em outra abre uma janela; quem lê dentro dela vê o passado.
- O atacante junta vinte pedidos num pacote só, então "a janela é pequena" não me protege.
- Eu faço a conferência e o uso virarem um gesto só, no banco: condição no UPDATE, `UNIQUE` ou trava. Transação e rate limit, sozinhos, não fecham.
- Um pedido é uma sequência de passos, e outro pedido pode encontrar o sistema no meio dela.
- No meu sistema, a regra "se tiver", "só uma vez" ou "até N" que hoje é conferida fora do banco é ___.

Onde isso entra: em toda rota que gasta saldo, crédito, cupom ou convite, e no teste dela, que dispara em paralelo em vez de clicar uma vez.

Próxima: Q7, Quiz do Módulo 7. São dez cenários que misturam as sete aulas, em chat novo.
