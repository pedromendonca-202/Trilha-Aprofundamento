---
name: aula-4-2
description: Aula 4.2, Transações e isolamento. O aluno vê, em linhas do tempo de duas sessões, como dois pedidos certos somam um resultado errado, sabe o que cada nível de isolamento do Postgres impede e escolhe a correção pela regra que quer proteger. Carregue apenas quando o estado indicar esta aula.
user-invocable: false
---

# Aula 4.2: Transações e isolamento

**Goal:** o aluno reconhece o "ler, decidir, gravar" no sistema dele, prevê o que acontece quando dois pedidos fazem isso juntos, e escolhe entre UPDATE condicional, trava, versão, restrição e Serializable sabendo o que cada um custa e o que nenhum deles cobre.

Contexto para discorrer, do seu jeito: a Clínica Aurora tem 10 créditos de IA. É segunda, oito da manhã, e cinquenta mensagens de pacientes chegam no mesmo segundo. O código está certo, você leria e aprovaria: busca o saldo, vê se há crédito, responde, grava o saldo menos um. No fim do mês, a conta do provedor de LLM não bate com os créditos gastos no painel, e por muito. Não conte os números ainda: eles são a previsão do marco `anomalias`.

Nada deu erro. Nenhum teste falha, porque teste roda um pedido por vez. O defeito não está em uma linha, está **entre** duas: o tempo que passa entre ler e gravar. Você vai ver isso acontecer devagar, com duas sessões lado a lado, e só depois dar nome. A Segurança 7.7 trata de quem provoca essa corrida de propósito; aqui ela acontece sozinha, numa segunda-feira, e o assunto é consertar.

## Antes de começar

- **Transação:** um grupo de comandos entre `begin` e `commit`. `rollback` desfaz o grupo.
- **Sessão:** uma conversa de um programa com o banco, por uma conexão. O app mantém um punhado delas abertas, o **pool**, e empresta uma por vez.
- **Regra de negócio que não pode quebrar** (o nome técnico é *invariante*): "saldo nunca negativo", "um profissional não atende dois ao mesmo tempo". A aula inteira é sobre protegê-las.
- Se fez a Segurança 7.7, você já viu a corrida pelo lado do ataque. Se não fez, não falta nada.

## Como explicar

### acid

**Comece por:** o recibo e o crédito são gravados em dois comandos. O servidor cai entre um e outro. "O que fica no banco?"

**A ideia:** uma transação promete quatro coisas, conhecidas pela sigla ACID. O valor está em saber o que cada uma **não** promete.

| Letra | Promete | Não promete |
|---|---|---|
| **A**tomicidade | tudo ou nada: caiu no meio, nada ficou | desfazer o que saiu do banco, como um e-mail |
| **C**onsistência | as restrições que você **escreveu** valem no fim | a regra que só está no seu código ou na sua cabeça |
| **I**solamento | transações simultâneas não se atrapalham... **até o nível escolhido** | proteção total; o padrão do Postgres não é o máximo |
| **D**urabilidade | depois do `commit`, sobrevive a uma queda | sobreviver à perda do disco, ou chegar já à réplica (4.3) |

Atomicidade e durabilidade vêm prontas. As outras duas dependem de você, e é nelas que os sistemas erram.

**Mostre:** a primeira promessa. Um erro no meio, e mesmo assim alguém manda o `commit`:

```
begin
update creditos set saldo = saldo - 1       → 1 linha
select 1/0                                  → ERRO: division by zero
commit                                      → ROLLBACK     ← o banco respondeu isto
select saldo                                → 10
```

O Postgres recusa confirmar uma transação que teve erro. O saldo não mudou.

**Onde confunde:** "eu uso transação, então não tenho corrida". A transação garante que os *seus* comandos valem juntos. Ela não garante que ninguém mexeu no que você leu. As duas sessões da próxima cena estão em transação, e erram.

**Se ele travar:** o `begin` põe os papéis num envelope; o `commit` entrega o envelope inteiro. Nada nisso impede outra pessoa de entregar um envelope que contradiz o seu.

**Para ir mais fundo:** no Supabase, cada chamada de `supabase-js` é uma transação **separada**. Dois `await supabase.from(...)` seguidos não estão no mesmo envelope, e o cliente não tem `begin`. O que precisa valer junto vai para uma função no banco, chamada com `rpc()`, ou para uma conexão direta com `pg`, Drizzle ou Prisma. É o deslize mais comum de quem começa por lá.

### anomalias

**Comece por:** a previsão do marco, com papel: duas colunas, A e B, saldo 10.

**A ideia:** duas sessões leem antes de qualquer uma gravar. Cada uma decide com um valor que já era velho quando foi usado.

**Mostre:** a primeira cena, no nível padrão do Postgres.

```
 sessão A                                  sessão B                              saldo gravado
 begin                                     begin                                      10
 select saldo → 10                                                                    10
                                           select saldo → 10                          10
 update set saldo = 9                                                                 10
 commit                                                                                9
                                           update set saldo = 9                        9
                                           commit                                      9
```

Dois gastos, um desconto. Com os cinquenta da segunda-feira: cinquenta respondidos, saldo **9**. O Agendê pagou cinquenta chamadas de LLM e cobrou uma. A gravação de A existiu, foi confirmada, e B passou por cima sem saber. O nome é **lost update**, atualização perdida. O retrato no código é sempre o mesmo: `select`, uma conta no programa, `update` com o **resultado** da conta.

A segunda cena é mais traiçoeira, porque cada sessão grava uma linha **diferente**. O profissional 7, em 10 de março:

```
 sessão A                                  sessão B
 alguém entre 10:00 e 10:30?  → 0
                                           alguém entre 10:15 e 10:45?  → 0
 insert 10:00 a 10:30
                                           insert 10:15 a 10:45
 commit                                    commit
 resultado: dois pacientes na mesma cadeira às 10:15
```

Ninguém sobrescreveu ninguém. As duas leram o mesmo estado, as duas concluíram certo, e **juntas** quebraram a regra. O nome é **write skew**. Aparece onde a regra fala de um conjunto de linhas: não sobrepor horário, no máximo 3 usuários no plano, ao menos um profissional de plantão, cupom usado até 100 vezes.

A pergunta que separa as duas: *as sessões gravam a mesma linha?* Se sim, há um lugar para brigar. Se não, o banco não vê conflito nenhum, a não ser que você conte a regra a ele.

**Onde confunde:** "isso é raríssimo". A janela é de milissegundos, mas os pedidos não chegam espalhados: são o clique duplo, a repetição automática do webhook, as oito da manhã.

**Se ele travar:** o casal com uma conta conjunta. Cada um olha o aplicativo, vê 100 reais e compra algo de 80. Os dois conferiram.

**Para ir mais fundo:** há dois fenômenos mais brandos. *Leitura não repetível*: você lê a mesma linha duas vezes na transação e vem diferente. *Fantasma*: repete a busca e aparece uma linha nova. Um relatório com totais e detalhes sofre dos dois. *Leitura suja*, ver o que o outro ainda não confirmou, não existe no Postgres em nível nenhum.

### niveis-de-isolamento

**Comece por:** "e se o banco, sozinho, percebesse que uma atrapalhou a outra?". Ele percebe, se você pedir, e a resposta vem na forma de um erro.

**A ideia:** primeiro, como duas sessões leem coisas diferentes sem se esperar. O Postgres não apaga o valor antigo ao mudar uma linha: escreve uma **versão nova** ao lado, com o número da transação que a criou. Cada leitura enxerga as versões que valem para ela. Enquanto A não confirma, B lê a versão velha, sem fila. Isso é o **MVCC**. As versões mortas são recolhidas depois, pelo `VACUUM`.

O **nível de isolamento** decide de que momento é a foto que a transação enxerga, e o que o banco faz quando ela envelhece.

| Nível | A foto | Lost update | Write skew |
|---|---|---|---|
| **Read Committed** (o padrão) | uma nova a **cada comando** | acontece | acontece |
| **Repeatable Read** | uma só, tirada no primeiro comando | barrado, com erro | **acontece** |
| **Serializable** | uma só, e o banco vigia quem leu o quê | barrado, com erro | barrado, com erro |

**Mostre:** as mesmas duas cenas, mudando só o `begin`.

```
begin isolation level repeatable read     (lost update do saldo)
  B: update set saldo = 9    → ERRO 40001: could not serialize access due to concurrent update

begin isolation level repeatable read     (os dois horários)
  A: commit → ok      B: commit → ok      → 2 agendamentos. A foto parada não ajudou

begin isolation level serializable        (os dois horários)
  A: commit → ok
  B: commit → ERRO 40001: could not serialize access due to read/write dependencies among transactions
                                          → 1 agendamento
```

Por que a foto parada não resolve a agenda? Porque ela é justamente o problema: B decide olhando uma foto em que A não está. O Serializable faz outra coisa. Ele anota o que cada transação leu e, se o resultado não puder ser explicado por *alguma ordem, uma de cada vez*, derruba uma.

O código **40001** quer dizer "não deu desta vez, tente de novo". Quem usa esses níveis assina um contrato: **repetir a transação inteira**, desde a leitura. Repetir só o `update` traria a decisão velha de volta.

**Onde confunde:** três coisas. O nome Repeatable Read sugere pouco, e no Postgres ele é uma foto completa (*snapshot isolation*). A foto não é tirada no `begin`, e sim no primeiro comando. E Serializable só protege se **todas** as transações que tocam a regra usarem Serializable: o script de importação em Read Committed passa por fora.

**Se ele travar:** Read Committed é a janela: cada olhada mostra a rua como está. Repeatable Read é uma foto da rua. Serializable é a foto, com um porteiro que lembra quem olhou para onde.

**Para ir mais fundo:** o erro pode vir em qualquer comando, inclusive no `commit`, e um dado lido em Serializable só vale depois de ele dar certo. Outro erro que pede repetição é o **40P01**, impasse: A espera B, e B espera A. O banco nota em cerca de um segundo e derruba um. Previne-se pegando as linhas sempre na mesma ordem.

### quatro-correcoes

**Comece por:** mostre as cinco linhas da tabela e peça a melhor para o crédito e a melhor para a agenda, antes de explicar.

**A ideia:** o defeito é a distância entre ler e gravar. Cada correção encurta essa distância de um jeito.

**Mostre:** as quatro. O crédito está em 1, e chegam dois pedidos juntos. (A terceira aparece no cadastro do paciente, onde ela serve melhor.)

```sql
-- 1. UPDATE CONDICIONAL: ler, decidir e gravar num comando só
update creditos set saldo = saldo - 1 where clinica_id = $1 and saldo >= 1;
-- A: 1 linha. B espera A confirmar, confere a condição DE NOVO na versão nova: 0 linhas = sem saldo

-- 2. TRAVA: quem lê segura a linha até o commit
begin;
select saldo from creditos where clinica_id = $1 for update;   -- B para aqui, e quando segue lê 0
-- decide no programa, faz o update, commit

-- 3. VERSÃO (otimista): grava só se ninguém mexeu desde que eu li
update pacientes set nome = $2, versao = versao + 1 where id = $1 and versao = $3;   -- 0 linhas = alguém mudou antes

-- 4. RESTRIÇÃO: a regra vira parte da tabela
alter table creditos add check (saldo >= 0);                   -- quem tentar ficar negativo recebe o erro 23514
```

Cuidado com a quarta: sozinha, ela não conserta a primeira cena. Lá as duas sessões gravam o **resultado** da conta, 0 e 0, e zero é permitido: dois gastos, e a restrição calada. Ela pega quem desconta com `saldo = saldo - 1` e esqueceu o `where`. Por isso é a rede de baixo, e o UPDATE condicional é o conserto.

E a agenda? Ali não há uma linha para travar: o conflito é com uma linha que **ainda não existe**. `unique (profissional_id, inicio)` pega 10:00 contra 10:00 e deixa passar 10:00 contra 10:15. O Postgres tem a restrição exata para isso:

```sql
create extension if not exists btree_gist;
alter table agendamentos add constraint sem_sobreposicao
  exclude using gist (profissional_id with =, tstzrange(inicio, fim) with &&)
  where (estado <> 'cancelado');
```

Leia em voz alta: "recuse duas linhas com o **mesmo** profissional e intervalos que se **cruzam**, entre as não canceladas". A segunda sessão espera a primeira confirmar e recebe o erro `23P01`; o app traduz para "esse horário acabou de ser ocupado". Consultas vizinhas, 10:00 a 10:30 e 10:30 a 11:00, entram, porque o intervalo não inclui o fim.

| Correção | Escolha quando | O preço |
|---|---|---|
| UPDATE condicional | a regra cabe num `where` da própria linha | quase nenhum. Comece por aqui |
| Trava | a decisão precisa do programa, com dados de mais de uma tabela | fila, e risco de impasse |
| Versão | uma pessoa edita por minutos e salva | alguém ouve "mudou, confira de novo" |
| Restrição | a regra é crítica, outros programas gravam ali, e o banco consegue enxergar a quebra | é preciso tratar o erro; nem toda regra cabe |
| Serializable | a regra cruza várias linhas e nada acima serve | repetir em 40001; ruim com muita disputa |

Medido com todos brigando pela **mesma linha**, 20 conexões num computador comum: condicional, uns 11 mil gastos por segundo; trava, 1.600; Serializable, 200, por causa das repetições. É o pior caso de propósito. Com clínicas diferentes, cada uma na sua linha, a disputa some e a distância encolhe.

A regra que resume: **corrija no código para responder bem, e ponha a restrição no banco para o dia em que alguém esquecer**. O agente que escrever a próxima rota não leu esta aula.

**Onde confunde:** trava dentro do programa (uma variável `ocupado = true`). Na Vercel há várias cópias do programa, e cada uma tem a sua variável. Quem todas enxergam é o banco.

**Se ele travar:** volte ao crédito e pergunte só: "dá para pôr a condição dentro do `where`?". Se dá, acabou.

**Para ir mais fundo:** com a restrição, dois pedidos exatamente simultâneos podem terminar em impasse, 40P01, no lugar de 23P01. Não é defeito: repita, e a segunda tentativa recebe a resposta certa. No PostgreSQL 18 há também `primary key (..., periodo without overlaps)`, a mesma ideia com sintaxe do padrão SQL, mas sem o `where` que libera o horário cancelado.

### transacao-e-mundo-externo

**Comece por:** "beleza: `begin`, travo o saldo, chamo o LLM, desconto, `commit`. Resolvido?" Deixe ele procurar o que está errado.

**A ideia:** a transação governa o banco, e o mundo lá fora não participa dela. Pôr a chamada externa dentro dela traz dois problemas.

1. **Prende o que é escasso.** Enquanto o LLM pensa por 5 segundos, a conexão fica emprestada e a linha fica travada.
2. **Não desfaz.** Se o `commit` falhar, a mensagem já foi enviada e o cartão já foi cobrado. `rollback` não chama ninguém de volta.

**Mostre:** 30 pedidos, pool de 10 conexões, uma chamada externa de 3 segundos. Cada um numa clínica, sem disputa de linha:

```
                             os 30 terminam em     um "select 1" de outra tela espera
chamada DENTRO da transação              9,1 s                                  8,7 s
chamada FORA dela                        3,0 s                                  0,001 s
```

Uma tela que não tem nada com a IA ficou parada quase nove segundos. O banco estava ocioso; o que faltava era conexão.

O desenho certo tem três passos, com o mundo externo no meio e transações curtas nas pontas:

```
1. RESERVAR    begin; update saldo - 1 where saldo >= 1; insert gasto (estado 'reservado'); commit
2. CHAMAR      o LLM, o pagamento, o WhatsApp                          ← nenhuma transação aberta
3. FECHAR      deu certo → 'confirmado'      falhou → 'devolvido', saldo + 1, na mesma transação
```

E se o programa morrer entre 2 e 3? Fica uma reserva parada. Uma rotina procura as antigas e pergunta ao provedor o que houve, ou devolve. Esse estado do meio não é feiura: é a verdade do sistema, gravada.

**Onde confunde:** "então gravo depois de chamar". Aí a corrida volta: cinquenta chamam o LLM e só depois descobrem que não havia saldo. Reservar antes é o que protege.

**Se ele travar:** hotel. Eles bloqueiam o valor no cartão, você se hospeda, e no fim cobram ou liberam. Ninguém segura a fila da recepção durante a estadia.

**Para ir mais fundo:** no passo 2 mora a dúvida "a chamada caiu; ela aconteceu ou não?". A resposta é a chave de idempotência, da 5.2. Quando há muitos passos externos em sequência, cada um com o seu desfazer, o nome é *saga*, na 5.3.

### Agora, depois, exagero

| Agora, de uma a cinco pessoas | Quando crescer | Exagero |
|---|---|---|
| UPDATE condicional em saldo, estoque e cupom | contadores divididos, quando uma linha só vira gargalo | fila para tudo que desconta |
| restrição no banco para as 3 regras que mais doem | Serializable nos fluxos com regra que cruza tabelas | Serializable em tudo, sem repetição |
| nenhuma chamada externa dentro de transação | limite de tempo para transação parada no banco | trava distribuída para um banco só |

## Marcos

`node .claude/scripts/trilha.js milestone 4.2 <id>`:

- `acid`: ele diz o que cada letra não cobre, e o que o banco faz com um `commit` depois de um erro. Caça "está em transação, então está protegido" e quem acha que dois `await` do Supabase formam uma transação.
- `anomalias`: ele desenha as duas linhas do tempo e aponta se as sessões gravam a mesma linha. *Previsão, antes:* saldo 10, cinquenta pedidos juntos, cada um lê, confere e grava o saldo que leu menos um. Quantos gastam, e que saldo aparece no fim? Caça quem responde "saldo negativo": o saldo fica alto, e por isso ninguém percebe.
- `niveis-de-isolamento`: ele sabe qual é o padrão, por que a foto parada não protege a agenda e o que fazer com 40001. *Conceito:* um colega trocou tudo para Repeatable Read e diz que acabaram os horários duplicados. O que ele viu melhorar, e o que continua igual? Caça repetir só o último comando.
- `quatro-correcoes`: ele escolhe pela regra, e não pela técnica preferida. *Aplicação:* uma regra do sistema dele que hoje é "ler e depois gravar"; qual correção, e que erro o app precisa tratar? Caça `unique` para sobreposição e trava em variável.
- `transacao-e-mundo-externo`: ele separa reservar, chamar e fechar, e diz o que há no banco se o programa morrer no meio. Caça chamada ao LLM entre `begin` e `commit`.

## Caso real

Starbucks, 2015. O site deixava mover dinheiro entre cartões-presente da mesma pessoa. O pesquisador Egor Homakov mandou transferências simultâneas de um cartão com 5 dólares; na sexta tentativa, duas passaram, e 5 dólares nasceram do nada. Ele avisou, e a correção veio depois de uns dez dias. A Segurança 7.7 conta o lado de quem procura a falha.

Aqui, faça o exercício de quem conserta. O código por dentro não foi publicado, então trabalhe com a hipótese mais simples: ler o saldo, conferir, mover. Peça que ele escreva a correção. São dois `update` na mesma transação, o débito com `where saldo >= valor`, mais um `check (saldo >= 0)`. Depois a pergunta que quase ninguém faz: e se, no mesmo instante, alguém transfere do cartão 1 para o 2 e do 2 para o 1? (Cada transação trava um e espera o outro: impasse. Trave sempre na ordem do número do cartão.)

## Laboratório

O laboratório 4.2 leva de 35 a 45 minutos, no computador. É opcional para concluir a aula, e é nele que a ideia assenta. Na pasta `oficina-arquitetura`:

```
node ../arquitetura/oficina-kit/kit.mjs preparar 4.2
```

Ele abre `labs/4.2/LEIA.md` e segue os passos com o Claude da oficina. É um Postgres de verdade, só dele. Primeiro prevê e dispara os 50 pedidos com saldo 10; aparecem 50 gastos e saldo 9. Depois vê a agenda em câmera lenta, com duas sessões, nos três níveis. Em seguida escreve três correções para o crédito, mede a vazão de cada uma, e põe a regra da agenda no banco.

```
node ../arquitetura/oficina-kit/kit.mjs conferir 4.2
```

A conferência repete os 50 pedidos três vezes em cada técnica e tenta horários que se cruzam sem começar juntos. A tabela de vazão e as escolhas vão para `caderno/05-dados.md`, na parte `## Corridas`. Quando ele voltar, pergunte: qual das três você levaria para o seu sistema, e o que a medida mudou na sua opinião? Pelo celular, refaça com ele as duas linhas do tempo no papel, trocando os valores, e o laboratório fica para depois.

## Para fixar

No fim, ele deveria conseguir dizer, sem olhar:

- O defeito mora entre ler e gravar. Teste com um pedido por vez não o encontra.
- Mesma linha: lost update. Linhas diferentes e uma regra em comum: write skew.
- O padrão do Postgres não me protege de nenhum dos dois. 40001 quer dizer repetir desde a leitura.
- Primeiro tento pôr a condição no `where`; e a regra que não pode quebrar também mora no banco.
- Chamada externa fica fora da transação: reservar, chamar, fechar.

Próxima: 4.3, Replicação, atraso e consistência.
