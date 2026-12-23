---
name: aula-4-1
description: Aula 4.1, Modelar e escolher onde guardar. O aluno decide onde mora cada dado do sistema dele, separa o que é fonte do que é derivado, liga cada índice a uma consulta, escolhe IDs e números de negócio e guarda horário futuro sem que ele mude de hora sozinho. Carregue apenas quando o estado indicar esta aula.
user-invocable: false
---

# Aula 4.1: Modelar e escolher onde guardar

**Goal:** o aluno escreve o mapa de dados do sistema dele: onde mora cada dado e por quê, qual é a fonte e qual é cópia recomputável, que índice serve a que consulta, que tipo de ID usa e onde ele aparece, e como se guarda um compromisso marcado para daqui a três meses.

Contexto para discorrer, do seu jeito: a contadora da Clínica Aurora liga: "o recibo 1043 não existe. Tem o 1042 e o 1044. Vocês apagaram um recibo?". Rafa procura e não acha nada apagado. Na mesma semana, uma recepcionista jura que marcou o doutor às nove, e o lembrete saiu dizendo oito. E o painel mostra 212 créditos, enquanto a soma do histórico dá 209.

Três sustos, e nenhum é um programa quebrado. São três escolhas de modelagem que alguém fez, ou deixou o agente fazer, no primeiro dia: um número que não prometia ser contínuo, um horário guardado pela metade e um saldo que ninguém sabe de onde veio. Código ruim se troca numa tarde; dado gravado errado fica (é a porta de mão única da 1.2). Esta aula é sobre as poucas perguntas que evitam isso. Fica para depois: dois pedidos ao mesmo tempo (4.2), cópias em outra máquina (4.3), tabela grande demais (4.4) e cache (4.5).

## Antes de começar

- **Tabela, linha, chave primária:** a lista, um item dela, e o valor que identifica o item sem repetir.
- **Página:** o Postgres lê e grava em blocos de 8 KB, chamados páginas. "Leu 12 páginas" é uma boa medida de esforço, porque não depende da velocidade da máquina.
- **Dono do dado** (2.2): cada dado tem um módulo que manda nele. Se fez a Codebase 2.2, é a mesma ideia. Aqui a pergunta é a seguinte: das cópias que existem, qual vale?
- **Transação:** várias gravações que valem todas ou nenhuma. Por enquanto basta isso; a 4.2 abre o assunto.

## Como explicar

### modelos-de-dados

**Comece por:** liste em voz alta o que o Agendê guarda: consultas marcadas, conversas de WhatsApp, foto de exame, resposta crua do provedor de pagamento, trechos de documentos para a IA buscar. "Isso é um banco ou são cinco?"

**A ideia:** cada tipo de banco é bom em uma forma de perguntar.

| Modelo | A pergunta em que ele é bom | No Agendê |
|---|---|---|
| **Relacional** (tabelas ligadas) | "as consultas de março, por profissional, com o nome do paciente" | quase tudo |
| **Documento** (um JSON inteiro) | "me dê esta ficha completa, do jeito que foi salva" | resposta crua do provedor |
| **Chave-valor** | "o que há nesta chave?", muito rápido | sessão, cache |
| **Vetorial** | "que textos têm sentido parecido com este?" | documentos para a IA |
| **Grafo** | "quem se liga a quem, a cinco passos de distância?" | nada, hoje |

A decisão não é escolher cinco produtos. O Postgres é relacional e também guarda JSON (`jsonb`), busca texto e guarda vetores (extensão `pgvector`). Um banco só tem uma vantagem que não aparece na tabela: **tudo muda na mesma transação e entra no mesmo backup**. No dia em que o agendamento está num banco e a mensagem em outro, alguém escreve o programa que mantém os dois de acordo, e esse programa falha.

A regra prática: comece no Postgres e mova um dado para outro lugar quando tiver um **número** que o Postgres não atinge. Duas exceções valem desde o primeiro dia.

1. **Arquivo vai para o storage; o banco guarda a referência**: caminho, dono, tamanho, tipo. Foto de 8 MB dentro da tabela engorda backup, réplica e memória para guardar algo que nunca se consulta por dentro.
2. **Relatório pesado não disputa com a recepção.** Marcar uma consulta toca poucas linhas e tem gente esperando: é **OLTP**, o trabalho do dia a dia. "Faturamento dos últimos dois anos, por convênio" lê milhões de linhas para devolver doze: é **OLAP**, análise. São formas opostas de usar o disco.

**Mostre:** as duas formas no mesmo Postgres, num computador comum.

```
OLTP   agenda de um dia de uma clínica (500 mil agendamentos)       12 páginas      0,04 ms
OLAP   soma de 1,3 milhão de linhas, por clínica                17.500 páginas    430    ms
```

Um relatório desses de vez em quando não faz mal. Vinte pessoas abrindo na segunda de manhã, faz. A escada, em ordem de custo: rodar de madrugada e guardar o resultado; uma réplica só para relatório (4.3); um banco analítico, como BigQuery ou ClickHouse, que guarda por coluna.

**Onde confunde:** `jsonb` para tudo, "porque o formato pode mudar". O formato muda dos dois jeitos. Na coluna, a mudança é uma migration que alguém revisa; no JSON, ela é silenciosa, e daqui a um ano há três formatos misturados. Se você filtra, soma ou exige aquele campo, ele é coluna. Se guarda para o caso de precisar, é JSON.

**Se ele travar:** cozinha. A panela faz quase tudo. Compra-se a panela de pressão quando há feijão todo dia, e não na mudança.

**Para ir mais fundo:** o banco de documento é excelente quando o documento é lido e gravado inteiro e não divide pedaços com outros. O paciente que aparece em cem consultas é um pedaço dividido: ou é copiado cem vezes, ou é uma ligação. Ligação é o que o relacional faz.

### registro-x-derivado

**Comece por:** o saldo. O painel diz 212, o histórico soma 209. "Qual dos dois está certo?" Deixe ele perceber que a pergunta não tem resposta se ninguém decidiu antes.

**A ideia:** todo dado do sistema é uma de duas coisas.

- **Fonte** (ou registro): o fato, gravado uma vez, no lugar que manda. "Em 3/3, às 10h12, a Aurora gastou 1 crédito na conversa 881."
- **Derivado**: calculado a partir da fonte, guardado para ler rápido. O saldo, o total do painel, o índice, o resumo que a IA fez, o vetor de um texto, o cache.

O teste é uma pergunta: **"se eu apagar isto agora, consigo refazer?"**. Se sim, é derivado, e você pode errar nele sem perder nada. Se não, é fonte, e merece o backup e o cuidado.

Todo derivado precisa de três linhas escritas: **de onde vem, o que o refaz e quanto pode atrasar**. Sem isso, ele vira uma segunda fonte, e um dia as duas discordam.

**Mostre:**

```sql
create table movimentos (            -- FONTE: só recebe linha nova; não se edita nem se apaga
  id          bigint generated always as identity primary key,
  clinica_id  int not null,
  quando      timestamptz not null default now(),
  delta       int not null,          -- +100 na compra, -1 em cada resposta
  motivo      text not null
);

-- DERIVADO: creditos.saldo. A recomputação é esta consulta, e ela também serve de conferência:
select c.clinica_id, c.saldo, coalesce(sum(m.delta), 0) as deveria_ser
  from creditos c left join movimentos m using (clinica_id)     -- left: saldo sem histórico também aparece
 group by c.clinica_id, c.saldo
having c.saldo <> coalesce(sum(m.delta), 0);
```

Rodada toda madrugada, essa consulta devolve zero linhas. No dia em que devolver uma, você soube antes da contadora. E sabe qual vale: o histórico.

| Derivado | Fonte | O que refaz | Atraso aceitável |
|---|---|---|---|
| `creditos.saldo` | `movimentos` | a soma | nenhum: muda na mesma transação |
| painel do mês | `agendamentos` | consulta de madrugada | um dia, escrito na tela |
| vetor do documento | o arquivo e o modelo que o gerou | rodar de novo; custa dinheiro | minutos |
| resumo da conversa pela IA | `mensagens` | rodar de novo; **sai diferente** | minutos |

A última linha é nova no mundo com LLM. Refazer não devolve o mesmo texto. Se alguém tomou uma decisão lendo aquele resumo, ele deixou de ser só derivado: guarde o texto que a pessoa viu, com data e modelo.

**Onde confunde:** "então nunca guardo o que dá para calcular". Guarde quando calcular for caro ou frequente, sabendo o preço: dois lugares para manter de acordo. Faça a pergunta do marco antes de contar o resto: há um falso derivado que engana muita gente: o **preço no recibo**. Ele parece vir da tabela de preços, mas a tabela muda. O preço combinado naquele dia é um fato, e fato se grava.

**Se ele travar:** extrato e saldo. Se o visor do caixa pifa, o banco soma o extrato. Se o extrato some, o visor não ajuda.

**Para ir mais fundo:** levar isso ao extremo, com todo o sistema guardado como eventos, chama-se *event sourcing*, e a 2.4 já mostrou quando não vale. Aqui basta uma tabela que só recebe linhas, nos pontos em que há dinheiro ou disputa.

### indices-e-busca

**Comece por:** a previsão do marco. Depois os números.

**A ideia:** sem índice, para achar as consultas de uma clínica num dia, o banco lê a tabela **inteira** e joga fora o que não serve. O **índice** é uma segunda estrutura, em ordem, que diz em que página está cada valor: o índice remissivo de um livro. O tipo padrão, a árvore B, serve para igualdade, faixa e ordenação.

Em índice de duas colunas, a **ordem** decide quem ele atende. A lista telefônica está em ordem de sobrenome e depois de nome: acha "Souza, Ana" na hora e ajuda pouco quem só sabe "Ana". A regra: primeiro a coluna comparada com `=`, depois a da faixa ou da ordenação.

**Mostre:** 500 mil agendamentos de 200 clínicas; a agenda de um dia de uma delas, que tem 9 linhas.

```sql
create index on agendamentos (clinica_id, inicio);
```

```
                      páginas lidas   linhas jogadas fora    tempo
sem índice                    7.693               499.991    33,6 ms
com o índice                     12                     0     0,04 ms
```

Trinta milissegundos parecem pouco. Cem recepcionistas com a tela aberta fazem deles um banco ocupado o dia todo.

Agora o preço. Cada linha nova entra na tabela e em **todos** os índices:

```
inserir 200 mil linhas, só com a chave primária        1,2 s
inserir as mesmas 200 mil, com mais 5 índices      9 a 11   s
```

Além do tempo, há o espaço: naquela tabela de 60 MB, esse índice sozinho ocupa 15 MB. Por isso cada índice nasce com o nome da consulta que atende. Índice "por via das dúvidas" é imposto sem serviço.

Para dois tipos de busca, a árvore B não serve:

| A pergunta | O índice | Um cuidado |
|---|---|---|
| "texto que fala de *dor* e *cabeça*", em qualquer forma | **GIN** sobre `to_tsvector('portuguese', texto)` | casa palavra, não sentido. "Enxaqueca" fica de fora |
| "trechos com sentido parecido" | **HNSW**, da extensão `pgvector` | é aproximado: pode deixar passar um vizinho bom |

O GIN funciona ao contrário da tabela: guarda cada palavra e a lista das linhas em que ela aparece. "Paciente relata dores de cabeça frequentes" vira `cabec`, `dor`, `frequent`, `pacient`, `relat`, e por isso a busca por "dor cabeça" encontra "dores de cabeça". O HNSW é uma rede de atalhos entre vetores próximos. Com poucos milhares de vetores por cliente, a busca exata, sem índice, dá a resposta certa em tempo bom: meça antes de criar.

A busca para IA tem aula própria, a 7.3.

**Onde confunde:** "a consulta está lenta, põe um índice". Antes, veja o plano: `explain (analyze, buffers)` mostra se foi `Seq Scan` e quantas páginas leu. Se a consulta devolve metade da tabela, o banco ignora o índice, e com razão: ler tudo em sequência sai mais barato.

**Se ele travar:** peça as três telas mais abertas do sistema dele e a frase que cada uma pergunta ao banco. O `where` da frase é o rascunho do índice.

**Para ir mais fundo:** o Postgres 18 aprendeu a usar um índice `(clinica_id, inicio)` mesmo quando só vem `inicio`, saltando de clínica em clínica (*skip scan*). Naquela tabela, leu 1.573 páginas: melhor que tudo, muito pior que o índice certo. Em produção, criar índice em tabela grande pede `create index concurrently`, que não trava as gravações (Codebase 2.5).

Um motor de busca à parte (Typesense, Meilisearch, OpenSearch) só entra quando você precisa do que o Postgres não faz bem, como corrigir erro de digitação enquanto a pessoa escreve. Ele guarda uma cópia do texto, portanto é derivado, e alguém precisa mantê-lo em dia.

### identificadores

**Comece por:** o recibo 1043. "Onde ele foi parar?"

**A ideia:** o contador automático do banco (a **sequência**, atrás de `identity` e `serial`) promete uma coisa só: não repetir. Ele não promete ser contínuo. Se a transação que pegou o 1043 falhou, o número foi gasto e não volta. É de propósito: se voltasse, cada gravação teria de esperar a anterior terminar.

**Mostre:** três recibos, com duas falhas no meio.

```
insert ... commit      → recibo 1
insert ... commit      → recibo 2
insert ... rollback    → pegou o 3, e sumiu
insert ... rollback    → pegou o 4, e sumiu
insert ... commit      → recibo 5
```

Então são duas coisas diferentes, que muita gente guarda numa coluna só:

- o **ID**, para o programa: não repete, não diz nada, nunca muda;
- o **número de negócio**, para as pessoas: "recibo 1043 da Clínica Aurora", contado por clínica.

Se o número precisa ser sem buraco, ele sai de um contador seu, na **mesma transação** do recibo:

```sql
begin;
update numeradores set ultimo = ultimo + 1
 where clinica_id = 1 returning ultimo;      -- devolve 1043, e segura a linha até o commit
insert into recibos (clinica_id, numero, valor) values (1, 1043, 180.00);
commit;                                      -- se falhar, o contador volta junto
```

Com 50 pedidos simultâneos, 10 deles falhando de propósito, saíram 40 recibos, de 1 a 40. O preço é a fila: dois recibos da mesma clínica esperam um pelo outro. Por clínica, ninguém nota; um contador único para o sistema inteiro seria um gargalo. Ponha ainda `unique (clinica_id, numero)`.

Para o ID, há três escolhas boas:

| Tipo | Bom | Ruim |
|---|---|---|
| `bigint` automático | 8 bytes, em ordem, fácil de ditar | na URL, conta quantos clientes você tem |
| UUID v4, sorteado | gerado em qualquer lugar, não revela nada | 16 bytes, e cai em pontos espalhados do índice |
| **UUIDv7**, com a hora na frente | gerado em qualquer lugar, entra em ordem no índice | revela quando foi criado |

Uma escolha razoável para começar é UUIDv7 em tudo que aparece fora do banco. No Postgres 18 há `uuidv7()`; se o seu é o 17, gere no programa, com uma biblioteca.

**Onde confunde:** achar que ID difícil de adivinhar é permissão. Quem recebe o link tem o ID. A conferência de dono continua obrigatória (Segurança 5.1).

**Se ele travar:** CPF e senha de atendimento. Um identifica a pessoa para sempre; a outra ordena a fila de hoje. Ninguém usa a senha da padaria como documento.

**Para ir mais fundo:** quanto custa cair em pontos espalhados? Inserindo um milhão de linhas, o v4 levou 5,9 s e o v7, 4,4 s, com índice de 38 MB contra 30 MB. A distância cresce quando o índice deixa de caber na memória.

E a exigência fiscal muda por documento e por município. Antes de prometer "sem buraco", pergunte à contabilidade se é preciso ser contínuo, ou se basta não repetir e registrar os cancelados. A segunda resposta é bem mais barata.

### tempo-e-fuso

**Comece por:** a previsão: "consulta marcada em janeiro para dezembro, às nove da manhã. No meio do ano o governo acaba com o horário de verão. A que horas o paciente chega?". Às nove. O relógio da parede manda, e é isso que o banco precisa saber.

**A ideia:** existem dois tipos de tempo, e eles se guardam de jeitos diferentes.

1. **O que já aconteceu** é um instante: "a mensagem chegou". Guarde em `timestamptz`. O nome engana: o Postgres converte para UTC, a hora de referência do mundo, e **esquece** o fuso de origem.
2. **O que foi combinado para o futuro** é hora de parede num lugar: "10 de dezembro, nove horas, em São Paulo". O instante é uma conta sobre isso, e a conta depende de uma regra que o governo pode mudar.

O nome do lugar é a **zona IANA**, como `America/Sao_Paulo`. Ela carrega as regras, com histórico. `-03:00` não é zona: é só o resultado da conta num certo dia.

**Mostre:** aconteceu no Brasil. O decreto 9.772, de 25 de abril de 2019, encerrou a hora de verão. Uma consulta marcada em janeiro daquele ano para 10 de dezembro, às 9h:

```
em janeiro, a conta dava (com horário de verão)        11:00 UTC   ← foi só isto que o sistema guardou
em dezembro, 11:00 UTC em São Paulo, sem ele           08:00       ← o lembrete sai com a hora errada
```

Quem guardou também "09:00, America/Sao_Paulo" refez a conta e pronto:

```sql
create table agendamentos (
  id            uuid primary key default uuidv7(),
  clinica_id    int         not null,
  inicio_local  timestamp   not null,   -- FONTE: '2027-03-16 09:00', o que foi combinado
  zona          text        not null,   -- FONTE: 'America/Sao_Paulo'
  inicio        timestamptz not null    -- DERIVADO: para ordenar, comparar e disparar o lembrete
);

-- A base de zonas chega com a atualização do banco. Depois dela, refaça só o que ainda não aconteceu:
update agendamentos set inicio = inicio_local at time zone zona
 where inicio > now() and inicio is distinct from (inicio_local at time zone zona);
```

É a mesma ideia do segundo marco: hora e zona são fonte, o instante é derivado.

**Recorrência** segue a regra. "Toda terça às 9h" não é "a cada 168 horas". Veja as terças de março de 2027, em UTC:

```
              São Paulo, 9h    Nova York, 9h
  2/3             12:00            14:00
  9/3             12:00            14:00
 16/3             12:00            13:00      ← lá o relógio mudou no dia 14
```

Guarde a **regra** (terça, 09:00, zona, início e fim) como fonte e gere as consultas das próximas semanas como linhas de verdade. É nas linhas que se cancela uma terça só, e é nelas que o banco impede duas pessoas no mesmo horário (4.2).

**Onde confunde:** "guarde tudo em UTC" é um bom conselho para o passado e um conselho incompleto para o futuro. E a zona é a de quem atende, e não a do navegador de quem marcou: a paciente em viagem a Lisboa marca pelo horário da clínica.

**Se ele travar:** convite de casamento. Está escrito "sábado, 17h, na igreja tal". Ninguém escreve "20h UTC".

**Para ir mais fundo:** onde há horário de verão, uma hora por ano não existe e outra acontece duas vezes. Em Nova York, 14/3/2027 às 02:30 não existe, e o Postgres a transforma em 03:30 sem avisar. Se você atende fora do Brasil, a tela precisa tratar isso.

### Agora, depois, exagero

| Agora, de uma a cinco pessoas | Quando crescer | Exagero |
|---|---|---|
| um Postgres, arquivos no storage | réplica ou banco analítico para relatório | cinco bancos, um por tipo de dado |
| histórico só de dinheiro e crédito | histórico das entidades que geram disputa | tudo como evento |
| índice das 3 telas mais abertas | revisão dos índices que ninguém usa | um índice por coluna |
| `pgvector` no mesmo banco | busca dedicada, com número que justifique | banco vetorial para 5 mil trechos |

O sinal para a segunda coluna é sempre medido: o relatório que atrasa a recepção, a busca que passou do tempo combinado na 1.3.

## Marcos

`node .claude/scripts/trilha.js milestone 4.1 <id>`:

- `modelos-de-dados`: ele diz onde mora cada dado do sistema dele e que número o faria sair do Postgres. Separa o trabalho do dia a dia do relatório. Caça quem escolhe banco pela moda e quem põe arquivo na tabela.
- `registro-x-derivado`: para cada dado, ele responde "se apagar, refaço?". *Conceito:* o valor do sinal está na tabela de preços, e o recibo mostra o valor lendo essa tabela. O preço no recibo é fonte ou derivado? O que acontece no dia do reajuste? Caça derivado sem fonte escrita, e quem recalcula recibo antigo.
- `indices-e-busca`: ele liga índice a consulta e sabe o que a escrita paga. *Previsão, antes:* a tabela tem 500 mil agendamentos e a tela pede os 9 de um dia. Quantas linhas o banco lê sem índice? E o que piora se eu criar um índice para cada coluna? Caça quem cria índice sem apontar a tela, e quem espera sentido de uma busca por palavra.
- `identificadores`: ele separa ID de número de negócio e explica o buraco. Caça quem usa sequência para número sem buraco e quem trata UUID como permissão.
- `tempo-e-fuso`: ele guarda o futuro com hora local e zona. *Aplicação:* no sistema dele, qual horário é marcado hoje para acontecer depois, e o que está gravado? Caça "tudo em UTC resolve" e `-03:00` guardado como zona.

## Caso real

incident.io, 12 de julho de 2021. A ferramenta deles numera incidentes para cada empresa cliente: INC-1, INC-2. Um cliente avisou que o contador tinha pulado do INC-7 para o **INC-39**. Trinta e dois números. O time achou o 32 no código do Postgres: para gravar menos no log, a sequência reserva **32 valores adiantados** (`SEQ_LOG_VALS`). Naquele dia o banco tinha sido atualizado, promovendo uma cópia a principal, e a cópia só conhecia a reserva, não o ponto exato.

Nada estava errado no Postgres, que nunca prometeu continuidade. A correção foi parar de pedir isso à sequência: o número passou a sair do maior número daquela empresa mais um, dentro da mesma transação, com índice por empresa. (Se for copiar, ponha um `unique`: dois pedidos juntos leem o mesmo maior, e é a corrida da 4.2. O contador desta aula não tem esse problema.)

Conte depois de `identificadores` e pergunte: por que o defeito esperou uma troca de banco para aparecer? (Porque no dia comum os buracos são raros e de um em um. A troca só mostrou o que nunca foi garantido.) Dá para refazer a cena num Postgres 18: nove recibos no principal, a cópia promovida, e o recibo seguinte saiu com o número 41.

## Fluência

No caderno, de 25 a 30 minutos, sobre o sistema-âncora dele. Crie `caderno/05-dados.md`:

1. **Tabelas principais**: de cinco a oito, uma linha cada, com o módulo dono (2.2).
2. **Onde mora cada dado**: banco, storage, provedor de fora. Marque **fonte** ou **derivado**; em cada derivado, de onde vem, o que o refaz e quanto pode atrasar.
3. **As três consultas mais frequentes**, em português, e o índice de cada uma.
4. **IDs**: o tipo, onde ele aparece para fora, e se há algum número que não pode ter buraco.
5. **Um horário futuro**: a linha como ela fica no banco, com os valores.

Se o sistema dele não marca nada para o futuro, use um vencimento, um lembrete ou o fim de um período de teste. O agente da oficina pode listar as tabelas; a coluna fonte ou derivado é dele.

**Passa se:** (1) cada derivado aponta a fonte e o jeito de refazer; (2) cada índice está ligado a uma consulta concreta; (3) o horário futuro guarda hora local e zona, e não só UTC.

Registre com `fluencia 4.1 passou|nao-passou <tentativas>` e o motivo.

## Para fixar

No fim, ele deveria conseguir dizer, sem olhar:

- Começo no Postgres e só tiro um dado de lá com um número na mão. Arquivo vai para o storage.
- Se eu apagar e conseguir refazer, é derivado; e está escrito de onde ele vem.
- Cada índice tem o nome de uma tela. Os outros só cobram.
- Sequência não repete, e não promete ser contínua. Número sem buraco sai de um contador na mesma transação.
- O que aconteceu é um instante. O que foi combinado é hora local, com a zona.

Próxima: 4.2, Transações e isolamento.
