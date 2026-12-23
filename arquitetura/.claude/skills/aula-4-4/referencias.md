# Referências, aula 4.4

Formato dos itens: bullet de três linhas, título, link, por que vale. É esse formato
que o `REFERENCIAS.md` da raiz lê. A prosa fora dos bullets é instrução para você,
o tutor, e não chega ao aluno.

Se for ler uma coisa só, que seja o texto do Notion de 2021: conta o gatilho, a escolha
da chave e o que fariam diferente. Todas as páginas foram abertas em 22/12/2026.

## Citadas

Link solto no parágrafo em que o assunto aparece. Sem convite, sem parar a aula.

**marco `antes-de-particionar`**

- **Supabase, *Compute and Disk*** — documentação · consulta
  https://supabase.com/docs/guides/platform/compute-and-disk
  A tabela de tamanhos, conexões e preços. Os valores da aula são de dezembro de 2026.

- **PostgreSQL, *Table Partitioning*** — documentação, seção 5.12 · consulta
  https://www.postgresql.org/docs/current/ddl-partitioning.html
  Quando vale particionar, as limitações de chave única e o conselho de não exagerar no número de pedaços.

**marco `chave-e-hot-spot`**

- **Microsoft, *Padrão de fragmentação*** — Azure Architecture Center, em português · 15 min de leitura
  https://learn.microsoft.com/pt-br/azure/architecture/patterns/sharding
  Faixa, hash e tabela de endereços lado a lado, com o que cada um piora.

**caso real**

- **Notion, *Herding elephants: Lessons learned from sharding Postgres at Notion*** — out/2021 · 12 min de leitura
  https://www.notion.com/blog/sharding-postgres-at-notion
  Os 480 pedaços lógicos, a chave por workspace e o arrependimento de ter esperado demais.

- **Notion, *The Great Re-shard*** — jul/2023 · 10 min de leitura
  https://www.notion.com/blog/the-great-re-shard
  De 32 para 96 máquinas sem parar: a prova de que os pedaços lógicos valeram.

- **Figma, *How Figma's databases team lived to tell the scale*** — mar/2024 · 15 min de leitura
  https://www.figma.com/blog/how-figmas-databases-team-lived-to-tell-the-scale/
  Vertical primeiro, horizontal depois, e por que não havia uma chave única.

## Sugeridas

- **ByteByteGo, *7 Must-know Strategies to Scale Your Database*** — YouTube, jul/2024 · 8:41
  https://www.youtube.com/watch?v=_1IKwnbscQU&hl=en&persist_hl=1
  A escada da aula em nove minutos, com desenhos. Antes da fluência. Em inglês, com legenda.
