---
name: aula-4-3
description: Aula 4.3, Replicação, atraso e consistência. O aluno prevê o que cada pessoa vê quando o sistema lê de uma cópia do banco, conserta o "salvei e não apareceu" sem abrir mão da réplica, evita que o job agendado rode duas vezes e escolhe a garantia de cada fluxo. Carregue apenas quando o estado indicar esta aula.
user-invocable: false
---

# Aula 4.3: Replicação, atraso e consistência

**Goal:** o aluno diz por que copiaria o banco e o que cada forma de copiar arrisca, prevê o que aparece na tela quando a leitura vem de uma réplica, sabe rotear a leitura de quem acabou de gravar, e escreve, fluxo por fluxo, se prefere esperar ou mostrar algo talvez velho.

Contexto para discorrer, do seu jeito: a agenda ficou lenta de manhã. Alguém leu que réplica de leitura resolve, ligou uma, e apontou as listas para ela. A tela ficou rápida. Às nove e dez, a recepção da Clínica Aurora marca a Dora, a página recarrega, e a Dora **não está**. A recepcionista marca de novo. Agora há duas Doras, ou uma mensagem estranha de "horário ocupado" por ninguém.

O banco não perdeu nada. O sistema passou a ter duas cópias da verdade, e a segunda chega um pouco depois. A 1.1 avisou que a rede não é instantânea; esta aula é essa ideia dentro do banco. Você vai ver a cópia chegar atrasada, com o relógio do lado, e decidir quem pode esperar por ela.

## Antes de começar

- **Commit:** a gravação confirmada. Depois dele, o banco prometeu (4.2).
- **WAL**, o log de escrita: antes de mexer nas tabelas, o Postgres anota cada mudança num diário, em ordem. É dele que sai a durabilidade, e é ele que a réplica lê.
- **LSN:** a posição nesse diário, como `0/3007540`. Só cresce. Pense no número da página.
- **Partição de rede:** as máquinas estão de pé e não conseguem se falar. Uma não sabe se a outra morreu.

## Como explicar

### replicacao

**Comece por:** "para que alguém copia um banco inteiro para outra máquina?". Há três motivos, e eles pedem coisas diferentes: continuar se a máquina morrer, atender mais leitura, ficar perto de quem lê.

**A ideia:** o arranjo comum é **líder e seguidores**. Um só aceita gravação, o **primário**; os outros copiam o diário dele e respondem leitura. Existem outros dois.

| Forma | Quem grava | O que pode dar errado | Onde se vê |
|---|---|---|---|
| **Líder e seguidores** | um | o seguidor está atrasado; trocar de líder é delicado | Postgres, Supabase, quase tudo |
| **Vários líderes** | dois ou mais | os dois mudam a mesma linha, e alguém tem de escolher | regiões distantes, app que funciona sem internet |
| **Sem líder** | várias cópias de cada vez | lê-se de várias e compara-se a versão | Cassandra, Riak |

No sem líder, vale uma conta: com 3 cópias, grave em 2 e leia de 2. Os dois grupos sempre têm uma cópia em comum, e essa sabe o valor novo. Chama-se **quórum**.

Com líder, falta a pergunta que decide tudo: **o primário espera a réplica antes de responder "gravado"?**

- **Assíncrona** (o padrão): não espera. É rápido, e os últimos instantes existem numa máquina só.
- **Síncrona**: espera. Não perde nada, cada gravação paga a viagem, e se a réplica síncrona cai, **a gravação para**.

**Mostre:** o que se perde na assíncrona. Rodamos com dois Postgres:

```
primário: Bia, Caio                     réplica: Bia, Caio
(a réplica perde o contato)
primário: grava Dora → "commit, ok" → a tela diz "consulta marcada"
(o primário morre; a réplica é promovida a líder)
novo líder: Bia, Caio                   ← a Dora foi confirmada e não existe
```

Trocar de líder chama-se **failover**. Ele traz outro risco: o antigo volta sem saber que foi trocado, e os dois aceitam gravação. É o **split-brain**, dois donos. Por isso quem promove precisa antes ter certeza de que o antigo está isolado.

O que o banco gerenciado faz por você: cuida da máquina, do disco, do backup, e cria uma réplica com um botão. O que ele não faz: decidir de onde cada tela lê, e contar ao seu usuário o que se perdeu. E leia com atenção a palavra vendida. A réplica de **leitura** do Supabase é assíncrona, e a documentação dela fala em dividir leitura, sem prometer que ela assuma sozinha no lugar do primário.

**Onde confunde:** réplica não é backup. O `delete` sem `where` chega à réplica em milissegundos (a 5.7 cuida disso).

**Se ele travar:** a professora escreve no quadro, a aluna copia. A cópia está sempre um pouco atrás. Se o quadro for apagado agora, a última frase existe só na cabeça da professora.

**Para ir mais fundo:** a réplica não aceita gravação: um `insert` nela devolve `cannot execute INSERT in a read-only transaction`. E, com várias réplicas síncronas, dá para exigir a resposta de só uma delas, para que a queda de uma não pare tudo.

### atraso-de-replica

**Comece por:** a previsão do marco. Depois mostre o relógio.

**A ideia:** na réplica, a mudança passa por dois momentos: **receber** o trecho do diário e **aplicar** nas tabelas. A leitura só enxerga o aplicado. Em dia calmo, a distância costuma ficar abaixo de um segundo. Cresce quando há muita gravação de uma vez, ou quando um relatório longo na réplica a faz esperar.

**Mostre:** uma réplica com 2 segundos de atraso proposital.

```
            primário gravou a Dora, na posição 0/3007540
tempo      réplica recebeu até     aplicou até         enxerga
0,1 s      0/3007540               0/3007518           0 linhas
1,3 s      0/3007540               0/3007518           0 linhas
1,9 s      0/3007540               0/3007540           1 linha
```

Para quem só abriu a agenda, dois segundos não são nada. Para quem acabou de marcar, é um defeito. O que essa pessoa precisa chama-se **read-your-writes**: *ver o que eu mesmo gravei*. Três consertos, em ordem de capricho:

| Conserto | Como | Quando falha |
|---|---|---|
| **Usar a resposta** | o `insert ... returning` já devolve a linha; mostre-a, sem reler | outra tela, ou a página recarregada |
| **Prazo no primário** | quem gravou lê do primário por alguns segundos | no dia em que a réplica atrasa mais que o prazo |
| **Posição (LSN)** | leve a posição da gravação e pergunte à réplica se já passou dela | não depende de palpite; custa uma pergunta por leitura, feita à **mesma** réplica em que se vai ler |

O terceiro, por inteiro:

```sql
-- no primário, depois do commit. Guarde num cookie da pessoa:
select pg_current_wal_insert_lsn();

-- na leitura seguinte, na réplica:
select pg_last_wal_replay_lsn() >= $1::pg_lsn as alcancou;   -- sim: leia aqui. não: leia do primário
```

Por que num cookie, e não numa variável do servidor? Porque na Vercel a leitura pode cair em outra instância, que não viu a gravação.

Há um segundo incômodo. Com duas réplicas, uma em dia e outra atrasada, a pessoa recarrega e a consulta aparece, some e volta. O tempo andou para trás. A garantia que falta é a **leitura monotônica**: *depois de ver, não desvejo*. O conserto é mandar a mesma pessoa sempre para a mesma réplica.

**Onde confunde:** o conserto cobre **quem gravou**. O profissional que olha no celular dele não tem o cookie. Se a tela dele também não pode atrasar, ela lê do primário, e pronto. E uma decisão nunca se toma lendo da réplica: "ainda há saldo?" se pergunta no primário, dentro do `update` da 4.2.

**Se ele travar:** você posta uma foto e a sua própria página não mostra. Um amigo não notaria. Você posta de novo.

**Para ir mais fundo:** o PostgreSQL 19, de novembro de 2026, ganhou um comando para isso: `wait for lsn '...' with (timeout '500ms')`, que faz a própria réplica esperar até alcançar, ou dar erro no fim do prazo. Muitos bancos gerenciados ainda estão no 17; lá, vale a pergunta da tabela. E há uma opção no primário, `synchronous_commit = remote_apply`, com réplica síncrona, em que o `commit` só volta quando a mudança já é visível nela. Você paga em toda gravação.

No Supabase, um detalhe surpreende: com réplica ligada, o endereço balanceado da API manda cada leitura ao banco mais próximo, primário ou réplica, sem olhar quem acabou de gravar. A leitura que não pode atrasar vai pelo endereço do primário.

### modelos-de-consistencia

**Comece por:** o placar. A partida acabou. Alice, com o celular na mão, diz "ganhamos!". Bob, ao lado, recarrega o dele e lê "em andamento". "O sistema está errado?" Depende do que ele prometeu.

**A ideia:** um **modelo de consistência** é a promessa sobre o que uma leitura pode devolver. Do mais forte ao mais fraco:

| Promessa | Em português | No Agendê |
|---|---|---|
| **Linearizável** | parece haver uma cópia só: depois que alguém viu o novo, ninguém mais vê o velho | saldo, vaga da agenda |
| **Causal** | a resposta nunca aparece antes da pergunta | conversa entre clínica e paciente |
| **Ver a própria escrita** | eu vejo o que fiz; os outros, daqui a pouco | cadastro, configurações |
| **Eventual** | se ninguém mexer mais, um dia todos ficam iguais | painel do mês |

Bob viu uma leitura não linearizável. Para um placar, tudo bem.

E **serializável**, da 4.2? Responde a outra pergunta. Serializável fala de *transações inteiras*: o resultado equivale a alguma ordem, uma de cada vez. Linearizável fala de *um dado* e do *relógio*: a leitura vê a última escrita terminada. São eixos diferentes, e um banco pode dar um sem o outro.

**Mostre:** onde isso morde num sistema pequeno, sem nenhuma réplica: *fazer algo uma vez só*. O job das 8h manda lembretes. A própria documentação da Vercel avisa que um agendamento pode, às vezes, disparar **mais de uma vez** ou começar com o anterior ainda rodando. Duas cópias acordam, e o paciente recebe dois lembretes.

A resposta mais lembrada é "trava no Redis". Você já tem um banco que sabe fazer isso:

```sql
begin;
select id from lembretes where estado = 'pendente'
 order by id limit 2 for update skip locked;      -- pule o que outro já pegou
-- cópia A recebe 1 e 2.     Cópia B, no mesmo instante, recebe 3 e 4.
-- mude para 'enviando', com a hora, commit, e só então chame o WhatsApp (4.2)
-- a hora serve para achar, depois, o que ficou preso porque a cópia morreu no meio
```

Falta uma peça: se as duas cópias também **criam** os lembretes do dia, um `unique (consulta_id, tipo)` impede a segunda leva.

Se só pode haver **uma** cópia rodando, há a trava com nome, `pg_try_advisory_xact_lock(42)`: a primeira recebe `true`; a outra recebe `false` e vai embora. Ela some sozinha no fim da transação. Prefira a versão com `xact`: a de sessão não funciona com o pooler em modo transação, que é o caminho usual na Vercel. E ela só serve a trabalho curto, dentro do banco: se o job chama uma API, segurar a transação até o fim é o erro da 4.2.

Para trabalho longo, usa-se uma trava com **prazo**: "é minha por 30 segundos". Cada entrega vem com um número que só cresce, a **ficha**. E a trava com prazo, em qualquer lugar, tem um buraco:

```
cópia 1 pega a trava por 30 s, ficha 33
cópia 1 congela por 40 s (a máquina parou, a rede engasgou)
a trava vence; a cópia 2 pega, ficha 34, trabalha e grava
cópia 1 acorda, acha que ainda tem a trava, e grava por cima
```

A cópia 1 não tem como saber. Quem barra é o **destino**: quem guarda o dado recusa número menor que o último que viu. Chama-se *fencing token*. Em SQL é um `where`: `update trabalho set ... , ficha = 33 where ficha <= 33`, e a resposta foi `0 linhas`.

**Onde confunde:** "eventual" não quer dizer "em alguns milissegundos". Quer dizer sem prazo. Se há prazo, é você quem mede e avisa.

**Se ele travar:** troque o nome pela pergunta: "se duas pessoas lado a lado compararem as telas, tudo bem serem diferentes? Por quanto tempo?".

**Para ir mais fundo:** como várias máquinas concordam sobre quem é o líder? Votando, e só a **maioria** decide. Com 3, a ilha com 2 segue e a com 1 para; duas maiorias não existem ao mesmo tempo. É a intuição do **Raft**, e o motivo de se usar 3 ou 5, nunca 2. Já o **2PC** faz dois bancos confirmarem juntos: "todos prontos? então gravem". Se o coordenador cai entre as duas frases, todos ficam com as linhas travadas, esperando. Por isso, entre serviços, usa-se a 5.3.

### cap-pacelc

**Comece por:** "alguém disse numa reunião: o Postgres é CP. Isso ajuda a decidir o quê?" Quase nada, e o aluno vai saber por quê.

**A ideia:** a rede entre duas cópias cortou. Chega um pedido na cópia que ficou isolada. Só há duas respostas:

- **recusar**, porque não dá para saber se o que tenho é o último. Escolheu a **C**onsistência;
- **responder com o que tenho**. Escolheu a **A**vailability, a disponibilidade.

Esse é o teorema **CAP** inteiro. O corte (**P**) não é uma escolha: ele acontece. O CAP não fala de lentidão, nem do dia comum, e o "C" dele é só a linearizabilidade.

O **PACELC** completa: se há **P**artição, escolha entre **A** e **C**; **E**lse, no resto do tempo, entre **L**atência e **C**onsistência. A segunda metade vale todos os dias. Ler da réplica é escolher latência. Esperar a réplica síncrona é escolher consistência.

Por que não rotular bancos? Porque o rótulo muda com a configuração e com a operação. Um Postgres com réplica assíncrona nem se encaixa: isolado do primário, você não grava (não é "A"), e a réplica pode devolver valor velho (não é "C"). **Quem tem garantia é o fluxo.**

**Mostre:** a folha que vale mais que a sigla.

| Fluxo do Agendê | Se a cópia estiver incerta | De onde lê | Por quê |
|---|---|---|---|
| Gastar crédito | recusa | primário, no `update` | crédito gasto a mais é dinheiro |
| Marcar consulta | recusa e avisa | primário | duas pessoas na mesma cadeira |
| Agenda de quem acabou de marcar | espera ou vai ao primário | posição (LSN) | senão, marca de novo |
| Agenda do dia, em modo leitura | mostra, com a hora | réplica | saber quem vem às 10h, mesmo de cinco minutos atrás, é melhor que tela branca |
| Painel do mês | mostra | réplica | ninguém decide por minuto |

Repare: a mesma agenda aparece com três respostas. A garantia é do **momento**, e não da tabela.

**Onde confunde:** "escolha dois de três". Ninguém escolhe abrir mão da partição. A frase útil é: *quando cortar, este fluxo recusa ou arrisca?*

**Se ele travar:** caixa eletrônico sem comunicação com o banco. Uns recusam tudo; outros liberam um valor pequeno e acertam depois. É decisão de negócio, com limite em reais.

**Para ir mais fundo:** "arriscar" exige um plano para o acerto. Se dois lados aceitaram mudanças, quem reconcilia, com que regra, e quem avisa o cliente? Se ninguém sabe responder, o fluxo recusa.

### Agora, depois, exagero

| Agora, de uma a cinco pessoas | Quando crescer | Exagero |
|---|---|---|
| **sem réplica**: índice (4.1) e máquina maior custam menos | réplica para relatório; depois para listas, com LSN | réplicas em três continentes para clientes de uma cidade |
| `skip locked` ou trava com nome no próprio Postgres | fila de verdade (5.2) | grupo de consenso próprio |
| folha de garantias para 5 fluxos | teste automático do "grava e lê" | discutir se é CP ou AP |

Quando ligar uma réplica? O Supabase sugere que ela ajuda quando o processador passa de 70% de forma contínua, com as consultas já arrumadas, **e** uns 80% do trabalho é leitura. Mesmo aí, a máquina maior costuma ser o caminho mais simples; a réplica ganha quando você quer isolar o relatório, atender gente longe, ou já está na maior máquina. Gravação não se divide assim: toda réplica repete todas elas.

## Marcos

`node .claude/scripts/trilha.js milestone 4.3 <id>`:

- `replicacao`: ele diz para que serve cada cópia e o que a assíncrona pode perder. *Conceito:* a gravação voltou "ok" e o primário morreu no instante seguinte. Em que caso a consulta da Dora some, e o que custaria garantir que não? Caça "réplica é backup".
- `atraso-de-replica`: ele explica o "salvei e não apareceu" e escolhe um conserto sabendo quando ele falha. *Previsão, antes:* a réplica está 2 segundos atrás. Dez pessoas marcam e recarregam; dez só abrem a lista. Quem vê o quê? Caça "manda tudo para o primário" e o `sleep` de um segundo.
- `modelos-de-consistencia`: ele troca nomes por promessas, sabe fazer o job rodar uma vez só e explica por que a trava com prazo não basta. Caça "eventual é rapidinho" e trava em variável do programa.
- `cap-pacelc`: ele enuncia o que acontece no corte e preenche a folha por fluxo. *Aplicação:* três fluxos do sistema dele: cada um recusa ou arrisca, e por quê? Caça "escolha dois de três" e banco rotulado.

## Caso real

GitHub, 21 de outubro de 2018, o mesmo caso da 1.4, agora por dentro do banco. A rede da costa leste caiu por **43 segundos**. O programa que cuida da troca de líder decide por maioria; a maioria, do lado de fora do corte, promoveu bancos na costa oeste. Ele fez exatamente o que devia.

Quando a rede voltou, a costa leste tinha gravações que nunca saíram de lá, e a oeste já tinha mais de meia hora de gravações novas. Em um dos conjuntos mais ocupados, eram **954** gravações presas de um lado. Nenhum lado podia ser jogado fora. A equipe escolheu, durante o incidente, a integridade acima da volta rápida: 24 horas e 11 minutos de serviço degradado. No caminho, leituras em réplicas horas atrasadas mostraram dados que pareciam perdidos.

Pergunte: que marcos desta aula aparecem? (Assíncrona perdendo o fim da fila; failover; dois lados com escrita; atraso visível ao usuário; e a escolha entre recusar e arriscar, feita no meio do incidente por não estar escrita antes.) Uma das correções foi impedir promoção entre regiões. O banco deles é MySQL; o mecanismo é o mesmo.

## Laboratório

O laboratório 4.3 leva de 30 a 40 minutos, no computador. É opcional para concluir a aula, e é nele que a ideia assenta. Na pasta `oficina-arquitetura`:

```
node ../arquitetura/oficina-kit/kit.mjs preparar 4.3
```

Ele abre `labs/4.3/LEIA.md` e segue os passos com o Claude da oficina. Sobem dois Postgres de verdade, o segundo réplica do primeiro, com 2 segundos de atraso proposital. Antes de rodar, ele prevê; depois vê a gravação sumir em 10 de 10 vezes. Conserta primeiro com um prazo, que funciona até a réplica atrasar 6 segundos, e depois com a posição no diário, que não adivinha nada.

```
node ../arquitetura/oficina-kit/kit.mjs conferir 4.3
```

A conferência testa quem gravou, quem não gravou, se a pessoa volta para a réplica depois, e um dia ruim com 8 segundos de atraso. As três telas do sistema dele vão para `caderno/05-dados.md`, na parte `## Leitura atrasada`. Quando ele voltar, pergunte: o seu conserto cobre o profissional olhando no celular dele? Em produção a réplica é a do provedor, como a do Supabase. Pelo celular, siga com ele a tabela do relógio e peça que decida, linha a linha, de onde ler.

## Para fixar

No fim, ele deveria conseguir dizer, sem olhar:

- Réplica assíncrona é rápida e pode perder o fim da fila. Síncrona não perde, e pode parar a gravação.
- Quem acabou de gravar precisa ver o que gravou. Prazo é palpite; posição no diário é certeza.
- Decisão se toma no primário. Réplica serve para mostrar.
- Trava com prazo não segura quem congelou. Quem barra é o destino, recusando a ficha velha.
- Quando a rede cortar, cada fluxo meu recusa ou arrisca, e isso está escrito antes.

Próxima: 4.4, Particionamento e os limites do Postgres único.
