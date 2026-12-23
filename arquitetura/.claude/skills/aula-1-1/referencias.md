# Referências, aula 1.1

Formato dos itens: bullet de três linhas, título, link, por que vale. É esse formato
que o `REFERENCIAS.md` da raiz lê. A prosa fora dos bullets é instrução para você,
o tutor, e não chega ao aluno.

Quase tudo aqui é em inglês. Se ele for abrir uma coisa só, é o vídeo do Kleppmann
(em Sugeridas). Todas as páginas foram abertas em 22/12/2026; os números de latência
e de velocidade de modelo mudam toda semana, e a aula os usa pela ordem de grandeza.

## Citadas

Link solto no parágrafo em que o assunto aparece. Sem convite, sem parar a aula.

**Antes de começar**

- **Supabase Docs, *Row Level Security*** — Supabase · 15 min de leitura
  https://supabase.com/docs/guides/database/postgres/row-level-security
  A regra por linha, a diferença entre permissão na tabela e política, e por que uma view fura a proteção. É a fonte do checklist mínimo.

- **Supabase Docs, *API keys*** — Supabase · 5 min de leitura
  https://supabase.com/docs/guides/getting-started/api-keys
  O que a chave publicável e a secreta alcançam. As antigas `anon` e `service_role` saem de uso no começo de 2027.

**marco `onde-mora-o-estado`**

- **Vercel Docs, *Fluid compute*** — Vercel, atualizado em 19/11/2026 · consulta, a seção "Isolation boundaries and global state"
  https://vercel.com/docs/fluid-compute
  Vários pedidos dividem a mesma cópia da função e a mesma memória: a causa do defeito do exemplo.

**marco `numeros-de-latencia`**

- **Donne Martin, *system-design-primer*, "Latency numbers every programmer should know"** — GitHub, CC BY 4.0 · 3 min a tabela
  https://github.com/donnemartin/system-design-primer#latency-numbers-every-programmer-should-know
  A lista clássica, da memória à volta entre continentes. É antiga, e as proporções continuam boas.

- **CloudPing, *AWS Latency Monitoring*** — cloudping.co · consulta
  https://www.cloudping.co/
  A mediana medida entre cada par de regiões da AWS, atualizada todo dia. Procure `sa-east-1` (São Paulo) e `us-east-1` (Virgínia).

- **Vercel Docs, *Configuring regions for Vercel Functions*** — Vercel, atualizado em 16/12/2026 · 5 min de leitura
  https://vercel.com/docs/functions/configuring-functions/region
  Onde a sua função roda hoje, como trocar, e a recomendação de ficar perto do banco. São Paulo é `gru1`.

- **Artificial Analysis, *Claude Haiku 5.5*** — medição independente · consulta
  https://artificialanalysis.ai/models/releases/claude-haiku-5-5
  Quanto um modelo rápido demora para começar a responder, em cada nível de esforço.

**marco `falha-parcial`**

- **Jacob Gabrielson, *Challenges with distributed systems*** — Amazon Builders' Library, dez/2019 · 20 min de leitura
  https://builder.aws.com/content/3F08f7GPFiZMCgXD8gny6OjxR0Z/challenges-with-distributed-systems
  Uma ida e volta aberta em oito passos, cada um com o próprio jeito de falhar, e o erro que ninguém sabe classificar: o desconhecido.

**marco `fronteira-de-confianca`**

- **Matt Palmer, *Statement on CVE-2025-48757*** — blog do autor, mai/2025 · 5 min de leitura
  https://mattpalmer.io/posts/statement-on-CVE-2025-48757/
  Os números e a linha do tempo do caso Lovable, por quem o relatou.

## Sugeridas

- **Martin Kleppmann, *Distributed Systems 1.3: RPC*** — YouTube, Universidade de Cambridge, out/2020 · 19:45
  https://www.youtube.com/watch?v=S2osKiqQG9s&hl=en&persist_hl=1
  Um pagamento on-line que fica sem resposta, por um dos melhores professores do assunto. Marco `falha-parcial`. Em inglês, com legenda; bom para ver depois da aula.

- **CS50, *CS50W Lecture 8: Scalability and Security*** — YouTube, Harvard, jun/2021 · 1:27:46
  https://www.youtube.com/watch?v=6PWTxRGh_dk&hl=en&persist_hl=1
  Para quem quer uma aula longa sobre o que há atrás de um site. A primeira metade basta: várias máquinas, cópias do banco e cache.
