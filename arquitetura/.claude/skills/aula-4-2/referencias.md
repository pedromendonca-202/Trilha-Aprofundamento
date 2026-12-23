# Referências, aula 4.2

Formato dos itens: bullet de três linhas, título, link, por que vale. É esse formato
que o `REFERENCIAS.md` da raiz lê. A prosa fora dos bullets é instrução para você,
o tutor, e não chega ao aluno.

Se for ler uma coisa só, que seja a página do PostgreSQL sobre isolamento, com as duas
linhas do tempo da aula do lado. Todas as páginas foram abertas em 22 e 23/12/2026.

## Citadas

Link solto no parágrafo em que o assunto aparece. Sem convite, sem parar a aula.

**marco `acid`**

- **PostgREST, *Transactions*** — documentação · consulta
  https://docs.postgrest.org/en/stable/references/transactions.html
  A prova de que cada chamada do Supabase é uma transação, e como dar outro nível de isolamento a uma função.

**marco `niveis-de-isolamento`**

- **PostgreSQL, *Transaction Isolation*** — documentação, seção 13.2 · 15 min de leitura
  https://www.postgresql.org/docs/current/transaction-iso.html
  O que cada nível garante de verdade no Postgres, com os textos dos erros.

- **PostgreSQL, *Serialization Failure Handling*** — documentação, seção 13.5 · 2 min de leitura
  https://www.postgresql.org/docs/current/mvcc-serialization-failure-handling.html
  Por que repetir a transação inteira, com a decisão dentro, e que outros códigos de erro pedem o mesmo.

**marco `quatro-correcoes`**

- **PostgreSQL, *Range Types*** — documentação, seção 8.17 · consulta
  https://www.postgresql.org/docs/current/rangetypes.html
  A restrição que impede horários sobrepostos, no fim da página, com o exemplo de reserva de sala.

- **PostgreSQL, *Explicit Locking*** — documentação, seção 13.3 · consulta
  https://www.postgresql.org/docs/current/explicit-locking.html
  `FOR UPDATE`, impasses e a regra de travar sempre na mesma ordem.

**caso real**

- **Egor Homakov, *Hacking Starbucks for unlimited coffee*** — Sakurity, mai/2015 · 5 min de leitura
  https://sakurity.com/blog/2015/05/21/starbucks.html
  O relato da corrida nos cartões-presente. Leia pensando em qual `update` teria impedido.

## Sugeridas

- **Jepsen, *Consistency Models*** — jepsen.io · consulta
  https://jepsen.io/consistency/models
  O mapa clicável dos níveis, com a definição de cada anomalia. Bom para tirar uma dúvida de nome.

- **CMU, *Concurrency Control Theory*** — YouTube, Andy Pavlo, 2025 · 1:20:45
  https://www.youtube.com/watch?v=tMFAgvDViAI&hl=en&persist_hl=1
  A teoria por trás da aula inteira, com calma. Depois do laboratório. Em inglês, com legenda.

- **CMU, *MVCC: Multi-Version Concurrency Control*** — YouTube, Andy Pavlo, 2025 · 1:23:20
  https://www.youtube.com/watch?v=tUFha9-DuSk&hl=en&persist_hl=1
  Como o banco guarda várias versões da mesma linha. Os primeiros 30 minutos bastam. Em inglês, com legenda.
