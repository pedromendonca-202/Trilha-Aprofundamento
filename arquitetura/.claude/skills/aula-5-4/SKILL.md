---
name: aula-5-4
description: Aula 5.4, Escalar e medir. O aluno acha o recurso que está no limite antes de mexer em qualquer coisa, entende por que a espera explode perto de 100% de ocupação, mede com taxa de chegada em vez de usuários que esperam e escolhe entre corrigir o código, aumentar a máquina, pôr mais cópias ou pôr uma fila. Carregue apenas quando o estado indicar esta aula.
user-invocable: false
---

# Aula 5.4: Escalar e medir

**Goal:** o aluno olha para um sistema lento e, antes de mudar qualquer coisa, diz qual recurso está no limite e como sabe disso. Depois escolhe a alavanca que mexe naquele recurso, mede do jeito que não engana e sabe explicar por que um sistema 95% ocupado é muito pior do que um 80% ocupado.

Contexto para discorrer, do seu jeito: dia 1º, nove da manhã. Todas as recepções abrem a agenda do Agendê ao mesmo tempo, e as clínicas pedem o relatório do mês. A agenda, que ontem abria na hora, leva três segundos. Metade dos relatórios dá erro. Rafa abre o painel da nuvem, vê o botão "aumentar a máquina" e pergunta quanto custa. Lúcia pergunta outra coisa: "aumentar o quê?".

A aula é essa pergunta. Primeiro, achar o que está no limite. Depois, entender por que tudo parecia bem até ontem e desabou hoje, com poucos pedidos a mais. Em seguida, medir sem ser enganado pelo próprio medidor. E no fim, uma lista curta dos erros que mais causam isso em sistemas com Postgres e funções na nuvem. Fica para a 5.6 o caso em que a carga passa mesmo do que você aguenta e alguém precisa ouvir "não".

## Antes de começar

- **p50, p95 e p99** (1.1): ponha cem respostas em fila, da mais rápida para a mais lenta. O p95 é o tempo da nonagésima quinta. A média esconde as lentas; o percentil mostra.
- **Conexão com o banco:** antes da primeira consulta, o programa e o banco se apresentam e abrem um canal. Abrir custa tempo, e o banco tem um máximo de canais.
- **Índice** (4.1): o caminho que leva o banco direto às linhas certas, sem ler a tabela toda.
- **Fila com worker** (5.2): o pedido fica anotado, a pessoa recebe "aceito", e outro programa faz o trabalho depois.

## Como explicar

### gargalo-real

**Comece por:** a pergunta da Lúcia. "A agenda leva três segundos. O que você aumentaria?" Ouça a resposta e devolva: "como você sabe que é isso?".

**A ideia:** um pedido atravessa várias peças: função, conexão, banco, terceiros. A mais apertada decide quantos passam por segundo, como o gargalo de uma garrafa. Alargar o resto não muda nada.

Duas palavras que se confundem. **Latência** é quanto tempo um pedido demora. **Vazão** é quantos pedidos o sistema termina por segundo. Uma tela lenta com um usuário só é problema de latência, e pôr mais máquinas não ajuda: a segunda máquina é tão lenta quanto a primeira. Uma tela rápida com um usuário e lenta com cem é problema de vazão: algo está cheio.

Aí as alavancas, da mais barata para a mais cara:

1. **Gastar menos** do recurso cheio: um índice, uma consulta a menos, guardar o resultado pronto (4.1).
2. **Crescer para cima** (vertical): a mesma máquina, maior. Simples, com teto e com preço.
3. **Crescer para os lados** (horizontal): mais cópias iguais. Só funciona se o programa é **sem estado**, isto é, não guarda na própria memória nada de que o próximo pedido precise. As funções da Vercel já nascem assim, e multiplicam sozinhas.

E aqui está a armadilha da nossa pilha: o que multiplica sozinho é a função. O banco continua sendo um. Mais cópias da função são mais gente empurrando a mesma porta.

**Mostre:** a agenda do Agendê numa medida de verdade, num computador comum, com 400 mil agendamentos. Havia dois defeitos: cada pedido abria a própria conexão, e a consulta lia a tabela inteira.

| O que se corrigiu | Pedidos por segundo com p95 até 300 ms |
|---|---|
| nada | 20 |
| só a conexão (um grupo pequeno, reaproveitado por todos) | 60 |
| só o índice | 60 |
| os dois | pelo menos 320 (o teste acaba aí) |

Leia a tabela com ele. Cada correção sozinha ajudou pouco, porque **o gargalo mudou de lugar**: tirou-se um, apareceu o outro. Quem para na primeira conclui "índice quase não adianta".

Como se descobre o que está cheio, no Postgres, durante a lentidão:

```sql
-- quem está fazendo o quê agora
select state, wait_event_type, count(*) from pg_stat_activity where datname = current_database() group by 1, 2 order by 3 desc;

-- quais consultas mais gastaram tempo somado (extensão pg_stat_statements)
select calls, round(mean_exec_time) as media_ms, round(total_exec_time) as total_ms, left(query, 60)
from pg_stat_statements order by total_exec_time desc limit 5;
```

Na primeira, procure três coisas: o total perto do máximo de conexões; muitas `active` esperando `Lock`, que é gente parada atrás de uma trava; e muitas `idle in transaction`, que é conexão presa por quem abriu a transação e foi fazer outra coisa. Na segunda, ordene pelo total, e não pela média: uma consulta de 30 ms chamada cem mil vezes pesa mais que uma de 5 s chamada duas.

**Onde confunde:** "o servidor está com CPU em 20%, então não é ele". O recurso cheio nem sempre é CPU. Pode ser o número de conexões, uma trava em que todos esperam (4.2), ou o limite de um terceiro. Tudo parado esperando dá CPU baixa e tela lenta.

**Se ele travar:** uma cozinha com cinco cozinheiros e um forno. O restaurante atrasa e o dono contrata o sexto cozinheiro. Pergunte o que mudou.

**Para ir mais fundo:** às vezes crescer para os lados **piora**. É o caso real desta aula. E há um passo antes de separar leitura e escrita em modelos diferentes (o CQRS da 2.4): uma view materializada, que é o resultado de uma consulta pesada guardado pelo próprio Postgres e refeito de tempos em tempos com `refresh materialized view`. Resolve a maior parte dos painéis, ao custo de mostrar um número um pouco velho.

### filas-no-desenho

**Comece por:** um supermercado, sem falar de computador. Um caixa leva 3 minutos por cliente. Então atende 20 por hora. Chegam 18 por hora. "Tem folga?" Quase todos dizem que sim: sobram dois.

**A ideia:** se os clientes chegassem com hora marcada, um a cada 3 minutos e 20 segundos, e cada um levasse exatos 3 minutos, ninguém esperaria. Só que gente chega ao acaso: ninguém por dez minutos, e depois quatro de uma vez. A fila nasce desse acaso, e não da média.

Quando o caixa tem bastante tempo livre, o tempo livre engole os amontoados. Quando ele está quase sempre ocupado, cada amontoado encontra o anterior ainda na fila.

**Mostre:** o mesmo caixa, de 3 minutos por cliente em média, em quatro supermercados. São resultados de uma simulação com três milhões de clientes.

| Chegam por hora | Caixa ocupado | Tempo no caixa, com a fila | Gente ali, em média |
|---|---|---|---|
| 10 | 50% | 6 min | 1 |
| 16 | 80% | 15 min | 4 |
| 18 | 90% | 30 min | 9 |
| 19 | 95% | perto de 1 hora | 19 |

De 16 para 19 clientes, menos de 20% a mais, a espera quadruplicou. A fração do tempo em que o caixa está ocupado se chama **utilização**. O ponto em que a curva vira para cima é o **joelho**. É o dia 1º do Agendê: não chegou o dobro de gente. Chegou um pouco mais, depois do joelho.

Agora a fórmula, que ele já sabe usar: tempo total = tempo de atendimento ÷ (1 − utilização). Com 90%, 3 ÷ 0,1 = 30. E a última coluna sai de outra conta, a **lei de Little**: quantos estão dentro = quantos chegam × quanto cada um fica. 18 por hora × meia hora = 9.

A lei de Little responde uma pergunta de arquiteto: quantas conexões eu preciso? Oitenta pedidos por segundo, cada um segurando a conexão por 0,3 s, são 24 conexões ocupadas ao mesmo tempo. Com a consulta corrigida para 0,01 s, menos de uma. **Consulta lenta gasta conexão**, e é por isso que "acabaram as conexões" costuma ser falta de índice.

E a decisão de desenho: quando vale pôr uma fila de propósito? Quando a chegada tem **pico**, o trabalho pode **esperar**, e quem consome dá conta **na média**.

```
40 pedidos de relatório no mesmo segundo; o serviço de PDF faz 16 por segundo (4 por vez, 250 ms)

sem fila   40 batem juntos no PDF   → 15 prontos, 25 com erro
com fila   40 anotados, "aceito"    → 4 consumidores tiram 4 por vez → prontos em uns 4 s, nenhum erro

e se chegarem 20 por segundo o dia inteiro?  sobram 4 por segundo → em uma hora, 14.400 na fila
```

A última linha é a que separa quem entendeu. A fila guarda o pico para depois. Ela não faz o consumidor andar mais rápido. Se falta capacidade na média, a fila só adia a má notícia, e cada pessoa espera mais que a anterior.

**Onde confunde:** "vou pôr mais consumidores". Só ajuda se o gargalo for o número de consumidores. No exemplo, com 12 consumidores o serviço de PDF volta a recusar, porque ele atende 4. A quantidade de consumidores é a torneira que protege o que vem depois.

**Se ele travar:** volte ao supermercado e tire o acaso. Chegando um a cada 3 minutos e 20, cabe? Cabe. Então o que fez a fila? Deixe ele dizer "chegarem juntos".

**Para ir mais fundo:** a fórmula vale para um caixa só, com chegada e atendimento ao acaso. Com dois caixas e **fila única**, a 90% de ocupação, o tempo cai de 30 para uns 16 minutos: quem chega usa o primeiro que vagar. O joelho anda para a direita e continua existindo. Por isso se planeja com folga: mirar uns 70% no pico é um ponto de partida razoável, e não uma lei. E filas têm prioridade: a resposta ao paciente não pode ficar atrás de 40 relatórios. Duas filas com consumidores próprios resolvem de forma mais simples do que uma fila esperta.

### medir-sem-se-enganar

**Comece por:** "seu site congelou por 10 segundos, no meio de um teste de 20. O relatório do teste diz p99 de 0,1 s. O relatório está errado?". Peça uma aposta.

**A ideia:** depende de como o testador faz os pedidos, e há dois jeitos.

- **Com usuários que esperam** (modelo fechado): cada usuário de mentira pede, espera a resposta e só então pede de novo. Quando o site trava, o testador trava junto. Ele deixa de medir justamente na hora ruim.
- **Com taxa de chegada** (modelo aberto): saem 10 pedidos por segundo, respondendo ou não. É o mundo real. Quem abre o Agendê às nove não sabe que outra recepcionista ainda está esperando.

O engano do primeiro tem nome, **omissão coordenada**: o medidor e o sistema combinaram, sem querer, de não olhar para o problema.

**Mostre:** a conta do congelamento, com um site que responde em 0,1 s fora dele.

| | Pedidos medidos | p50 | p95 | p99 |
|---|---|---|---|---|
| 1 usuário que espera | 101 | 0,1 s | 0,1 s | 0,1 s |
| 10 pedidos por segundo | 200 | 0,1 s | **9,1 s** | **9,9 s** |

O primeiro mandou um único pedido durante os 10 segundos ruins e o afogou em cem bons. No segundo aparecem os cem que chegaram com o site congelado.

E numa medida real, a agenda lenta do quadro anterior: com 5 usuários que esperam, 38 pedidos por segundo, p95 de 0,2 s, nenhum erro. Parece bom. Com 80 pedidos por segundo chegando de qualquer jeito, p50 de 0,8 s e um em cada cinco com erro. O primeiro teste não mediu um sistema bom. Mediu um sistema que freou o testador.

Então, a regra para ler e escrever critérios: "p95 abaixo de 300 ms **a 50 pedidos por segundo**". Sem a taxa, o número não quer dizer nada. E suba a taxa em degraus: o joelho é o último degrau em que o critério ainda vale.

**Onde confunde:** tirar média de percentil. Um servidor respondeu 900 pedidos em 0,1 s; outro, 100 pedidos em 2 s. Os p95 são 0,1 e 2, e a média é 1,05. O p95 de verdade, juntando os mil, é 2 s: um em cada dez é lento. Para juntar percentis é preciso juntar as medidas, e não os resultados.

**Se ele travar:** pesquisa de satisfação feita só com quem saiu da loja. Quem desistiu na fila não respondeu.

**Para ir mais fundo:** em produção, a ferramenta comum é o k6, com `constant-arrival-rate` (taxa fixa) e `ramping-arrival-rate` (taxa crescente). O padrão dele, com usuários fixos, é o modelo fechado. O modelo fechado serve quando o mundo é fechado: um worker que só pega o próximo item depois de terminar. E teste só contra o que é seu: contra um terceiro, isso é ataque. Mesmo no seu, a plataforma pode ter regra e a conta é sua, então comece pequeno.

### antipadroes-de-desempenho

**Comece por:** um trecho de rota que o agente dele escreveria. "Isto passa em qualquer revisão. Onde está o problema?"

**A ideia:** quase toda lentidão repete meia dúzia de erros conhecidos. Cada um é razoável numa leitura isolada e ruim quando mil pedidos o fazem juntos. O mais caro na nossa pilha é criar, a cada pedido, algo que devia ser criado uma vez.

**Mostre:**

```ts
// errado: cada pedido se apresenta ao banco, faz uma pergunta e vai embora
export async function GET() {
  const pool = new Pool({ connectionString: process.env.DATABASE_URL })
  const { rows } = await pool.query('select count(*) from agendamentos')
  return Response.json(rows)
}

// certo: um pool por cópia do programa, criado fora do pedido
import { Pool } from 'pg'
import { attachDatabasePool } from '@vercel/functions'

const pool = new Pool({ connectionString: process.env.DATABASE_URL, max: 5, idleTimeoutMillis: 5000 })
attachDatabasePool(pool)      // na Vercel: fecha as conexões ociosas antes de a cópia ser suspensa

export async function GET() {
  const { rows } = await pool.query('select count(*) from agendamentos')
  return Response.json(rows)
}
```

**Pool** é um grupo pequeno de conexões abertas que os pedidos usam em revezamento. Falta a conta entre cópias: 20 cópias da função × 5 conexões são 100, e o Postgres do tamanho Micro do Supabase aceita 60. Por isso existe um segundo pool, do lado do banco, o **pooler**: as funções se ligam a ele, e ele divide poucas conexões reais entre muitos. No Supabase, é a porta 6543, no modo transação.

Os outros, com a cara que têm no código gerado por agente:

| O erro | Como aparece | A saída |
|---|---|---|
| Conversa miúda (*Chatty I/O*) | uma consulta para a lista e mais uma por item: 50 agendamentos, 51 viagens | uma consulta com `join` ou `in` |
| Buscar demais (*Extraneous Fetching*) | `select *` e o filtro feito no JavaScript | pedir só as colunas e linhas usadas |
| Banco ocupado demais (*Busy Database*) | o banco montando HTML, JSON enorme ou regra pesada | deixar no banco o que ele faz bem: filtrar, juntar, somar |
| Tudo no mesmo banco (*Monolithic Persistence*) | arquivos e logs dentro das tabelas da agenda | cada dado no seu lugar (4.1) |
| Sem cache (*No Caching*) | a lista de feriados lida mil vezes por minuto | a 4.5, com as condições dela |
| Esperar parado (*Synchronous I/O*) | gerar o PDF dentro do pedido | aceitar, enfileirar, avisar |

**Onde confunde:** "então nunca crio cliente do Supabase por pedido". O `supabase-js` fala HTTP com a API do Supabase, e quem segura as conexões é o lado de lá. No servidor, criar um por pedido é o jeito certo, porque ele carrega a sessão **daquela** pessoa; reaproveitar misturaria usuários. O erro é repetir o que segura conexão: `pg`, Prisma, Drizzle.

**Se ele travar:** peça uma tela lenta do sistema dele e conte, juntos, quantas vezes ela vai ao banco. O número costuma bastar.

**Para ir mais fundo:** com o pooler no meio, a documentação do Supabase sugere começar com 1 conexão por cópia, e subir só se os pedidos de uma mesma cópia estiverem esperando vez. No modo transação, o pooler troca de conexão entre uma transação e outra. O que depende de lembrar algo na conexão não funciona ali: `LISTEN`, trava de sessão e comandos preparados. A lista completa da Microsoft tem dez; os dois que faltam aqui, *Noisy Neighbor* e *Retry Storm*, são da 5.6 e da 5.1, e o *Busy Front End*, jogar trabalho pesado em segundo plano no mesmo servidor que atende a tela, é o motivo de o worker ser outro processo.

### Agora, depois, exagero

- **Agora** (1 a 5 pessoas): pool fora do pedido, pooler do Supabase, índice nas três telas mais abertas, PDF e IA longa em fila. Uma medida em degraus antes de um dia de pico conhecido.
- **Depois** (o sinal: a consulta já é boa e o banco passa boa parte do dia acima de 70% de CPU): banco maior, que é um clique. Em seguida, painel em view materializada ou réplica de leitura (4.3).
- **Exagero:** partir em serviços, trocar de banco ou montar um cluster porque uma tela sem índice ficou lenta.

## Marcos

`node .claude/scripts/trilha.js milestone 5.4 <id>`:

- `gargalo-real`: ele separa latência de vazão, procura o recurso cheio antes de escolher a alavanca e sabe que o gargalo muda de lugar depois de corrigido. *Aplicação:* no sistema dele, se dez vezes mais gente chegasse amanhã, o que encheria primeiro, e onde ele olharia para confirmar? Caça quem responde "aumento a máquina" ou "a Vercel escala" sem dizer o que está no limite.
- `filas-no-desenho`: ele explica a espera pelo acaso da chegada e pela utilização, usa a lei de Little uma vez e diz quando a fila nivela e quando só esconde. *Previsão, antes da tabela:* o caixa atende 20 por hora; com 16 clientes por hora, cada um fica 15 minutos; com 19, quanto? Caça quem responde "uns 18 minutos" e quem acha que fila aumenta a vazão.
- `medir-sem-se-enganar`: ele sabe por que o testador que espera esconde o travamento e escreve critério com percentil **e** taxa. Caça quem confia em "100 usuários simultâneos" e quem tira média de p95.
- `antipadroes-de-desempenho`: ele reconhece o cliente criado por pedido, faz a conta cópias × conexões e acha a conversa miúda numa tela. *Conceito:* por que criar um `pg.Pool` por pedido derruba o banco, e criar um `supabase-js` por pedido, no servidor, não? Caça quem decora "nunca crie cliente por pedido".

## Caso real

Amazon Kinesis, 25 de novembro de 2020, véspera de feriado nos Estados Unidos. De madrugada, a equipe acrescentou uma quantidade pequena de servidores à frente do serviço, que já tinha milhares. Crescer para os lados, a alavanca mais segura que existe.

Só que cada servidor mantinha uma linha de execução (*thread*) aberta para **cada um dos outros**. Máquina nova significava mais uma thread em todas as que já estavam lá. Naquele dia a conta passou do limite do sistema operacional, na frota inteira ao mesmo tempo. Os servidores perderam o mapa de para onde mandar cada pedido. Levou o dia todo: a volta ao normal foi às 22h23, e outros serviços da Amazon que dependiam do Kinesis sofreram junto.

O relatório deles separa gatilho de causa: a capacidade nova foi o gatilho. E a primeira providência foi usar **menos** servidores, maiores. Conte depois do marco `gargalo-real` e pergunte: o que, no sistema dele, cresce quando ele põe mais uma cópia? A resposta que se procura é "conexões com o banco".

## Laboratório

Opcional para concluir a aula. Na oficina, de 35 a 45 minutos, só contra a própria máquina.

`node ../arquitetura/oficina-kit/kit.mjs preparar 5.4` cria `labs/5.4`, com um `LEIA.md` que tem os passos inteiros. É a agenda do Agendê com 400 mil linhas, um banco que aceita 30 conexões e um serviço de PDF que atende 4 por vez.

1. **Prever**, lendo o `servidor.mjs`: quantos pedidos por segundo ele aguenta e o que enche primeiro?
2. **Medir em degraus:** `node medir.mjs antes`. *Esperado:* a tabela para num degrau baixo (entre 20 e 60 pedidos por segundo, conforme a máquina), com uma conexão aberta por pedido.
3. **O medidor que engana:** `node medir.mjs usuarios`. *Esperado:* o mesmo servidor parece aceitável com 5 usuários que esperam, e péssimo a 80 pedidos por segundo.
4. **Pool e índice, um de cada vez**, medindo depois de cada um. *Esperado:* cada um ajuda um pouco, e os dois juntos levam a escada até o fim. Se o segundo não ajudou, o índice não tem as duas colunas do `where`.
5. **A rajada de 40 relatórios:** `node rajada.mjs`. *Esperado antes:* mais da metade com erro. *Depois da fila:* 40 aceitos, zero recusas do PDF, tudo pronto em 3 a 5 segundos. Se o PDF voltar a recusar, há consumidores demais.

Ele traz as duas tabelas e uma linha por alavanca: qual recurso estava cheio e por que ela era a correção dele. A explicação do joelho tem de citar a utilização. `kit.mjs conferir 5.4` confere conexões, linhas lidas e a fila, e derruba o servidor no meio para ver se algum relatório aceito se perde. Em produção, a carga se faz com o k6, e a fila é o `pg-boss` da 5.2.

## Para fixar

No fim, ele deveria conseguir dizer, sem olhar:

- Antes de aumentar qualquer coisa, eu digo qual recurso está cheio e onde vi isso.
- A espera não cresce em linha reta: perto de 100% de ocupação, um pouco mais de gente dobra o tempo.
- Fila guarda o pico para depois. Se falta capacidade na média, ela só esconde.
- Meço com taxa de chegada, e o meu critério tem percentil e taxa: "p95 abaixo de ___ a ___ pedidos por segundo".
- No meu sistema, a conta cópias × conexões dá ___, e o banco aceita ___.

Próxima: 5.5, Projetar para observar.
