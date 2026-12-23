# Referências, aula 4.1

Formato dos itens: bullet de três linhas, título, link, por que vale. É esse formato
que o `REFERENCIAS.md` da raiz lê. A prosa fora dos bullets é instrução para você,
o tutor, e não chega ao aluno.

Se for ler uma coisa só, que seja o relato da incident.io: é curto e mostra um engano
que quase todo sistema tem. Todas as páginas foram abertas em 22/12/2026.

## Citadas

Link solto no parágrafo em que o assunto aparece. Sem convite, sem parar a aula.

**marco `modelos-de-dados`**

- **AWS, *Qual é a diferença entre OLAP e OLTP?*** — AWS, em português · 8 min de leitura
  https://aws.amazon.com/pt/compare/the-difference-between-olap-and-oltp/
  O trabalho do dia a dia e o relatório lado a lado, com exemplos de cada um.

**marco `indices-e-busca`**

- **Supabase, *Full Text Search*** — documentação · consulta
  https://supabase.com/docs/guides/database/full-text-search
  Do `tsvector` ao índice GIN, com exemplos para colar. Troque `english` por `portuguese`.

- **pgvector, *README*** — GitHub · consulta
  https://github.com/pgvector/pgvector
  Quando a busca exata basta, e o que muda entre HNSW e IVFFlat em memória, tempo de criação e acerto.

**marco `identificadores`**

- **incident.io, *One, Two, Skip a Few...*** — jul/2021 · 6 min de leitura
  https://incident.io/blog/one-two-skip-a-few
  O caso real: do INC-7 para o INC-39, a investigação até o código do Postgres e a correção.

- **PostgreSQL, *Sequence Manipulation Functions*** — documentação · consulta
  https://www.postgresql.org/docs/current/functions-sequence.html
  O aviso oficial de que a sequência não serve para numeração sem buraco, e o motivo.

**marco `tempo-e-fuso`**

- **Jon Skeet, *Storing UTC is not a silver bullet*** — mar/2019 · 15 min de leitura
  https://codeblog.jonskeet.uk/2019/03/27/storing-utc-is-not-a-silver-bullet/
  Um evento marcado para anos depois e uma lei que muda no meio, comparando três jeitos de guardar.

- **Brasil, *Decreto nº 9.772*** — Planalto, abr/2019 · 1 min de leitura
  https://www.planalto.gov.br/ccivil_03/_ato2019-2022/2019/decreto/D9772.htm
  O decreto que encerrou a hora de verão no Brasil, e mudou horários já marcados em muitos sistemas.

## Sugeridas

- **Hello Interview, *Data Modeling in System Design Interviews*** — YouTube, set/2025 · 30:35
  https://www.youtube.com/watch?v=TUcPS6dsWx4&hl=en&persist_hl=1
  Um desenho de dados feito em voz alta, da pergunta ao índice. Depois da aula, antes da fluência. Em inglês, com legenda.

- **CMU, *B+Trees: The Best Data Structure in the World*** — YouTube, Andy Pavlo, 2025 · 1:24:42
  https://www.youtube.com/watch?v=u7ii_Lvm9rM&hl=en&persist_hl=1
  Como o índice funciona por dentro. Os primeiros 25 minutos já valem. Marco `indices-e-busca`. Em inglês, com legenda.
