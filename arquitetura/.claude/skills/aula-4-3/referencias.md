# Referências, aula 4.3

Formato dos itens: bullet de três linhas, título, link, por que vale. É esse formato
que o `REFERENCIAS.md` da raiz lê. A prosa fora dos bullets é instrução para você,
o tutor, e não chega ao aluno.

Se for ler uma coisa só, que seja o texto do Kleppmann sobre travas: dez minutos que
mudam o jeito de olhar para "só uma cópia rodando". Páginas abertas em 22 e 23/12/2026.

## Citadas

Link solto no parágrafo em que o assunto aparece. Sem convite, sem parar a aula.

**marco `replicacao`**

- **Supabase, *Read Replicas*** — documentação · consulta
  https://supabase.com/docs/guides/database/replication/read-replicas
  O que a réplica gerenciada faz, o atraso e quando vale ligar uma, com os números de processador e de leitura.

**marco `atraso-de-replica`**

- **PostgreSQL, *WAIT FOR*** — documentação do PostgreSQL 19 · consulta
  https://www.postgresql.org/docs/current/sql-wait.html
  O comando novo que faz a réplica esperar por uma posição do diário, feito para o caso desta aula.

**marco `modelos-de-consistencia`**

- **Martin Kleppmann, *How to do distributed locking*** — fev/2016 · 15 min de leitura
  https://martin.kleppmann.com/2016/02/08/how-to-do-distributed-locking.html
  A cópia que congela, acorda e grava por cima, e a ficha crescente que resolve.

- **Vercel, *Managing Cron Jobs*** — documentação · consulta
  https://vercel.com/docs/cron-jobs/manage-cron-jobs
  O aviso oficial de que um agendamento pode disparar duas vezes, ou nenhuma, e o que fazer.

- **Jepsen, *Consistency Models*** — jepsen.io · consulta
  https://jepsen.io/consistency/models
  O mapa dos modelos, do mais forte ao mais fraco, com linearizável e serializável em lados diferentes.

**marco `cap-pacelc`**

- **Martin Kleppmann, *Please stop calling databases CP or AP*** — mai/2015 · 20 min de leitura
  https://martin.kleppmann.com/2015/05/11/please-stop-calling-databases-cp-or-ap.html
  O placar de Alice e Bob, e por que um líder com réplica assíncrona não é nem CP nem AP.

**caso real**

- **GitHub, *October 21 post-incident analysis*** — out/2018 · 12 min de leitura
  https://github.blog/news-insights/company-news/oct21-post-incident-analysis/
  Releia, agora prestando atenção nas réplicas atrasadas e nas gravações presas de um lado.

## Sugeridas

- **Martin Kleppmann, *Distributed Systems 5.1: Replication*** — YouTube, Universidade de Cambridge · 25:20
  https://www.youtube.com/watch?v=mBUCF1WGI_I&hl=en&persist_hl=1
  A réplica explicada no quadro, por quem escreveu o livro da área. Depois da aula. Em inglês, com legenda.

- **Hello Interview, *CAP Theorem in System Design Interviews*** — YouTube, nov/2024 · 13:56
  https://www.youtube.com/watch?v=VdrEq0cODu4&hl=en&persist_hl=1
  A escolha por fluxo, com exemplos de produto. Marco `cap-pacelc`. Em inglês, com legenda.
