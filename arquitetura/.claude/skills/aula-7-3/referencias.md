# Referências, aula 7.3

Formato dos itens: bullet de três linhas, título, link, por que vale. É esse formato
que o `REFERENCIAS.md` da raiz lê. A prosa fora dos bullets é instrução para você,
o tutor, e não chega ao aluno.

Tudo em inglês. Se ele for abrir uma só, é a da Anthropic sobre *contextual retrieval*:
explica as duas buscas, a fusão e o reranking com números.

## Citadas

Link solto no parágrafo em que o assunto aparece. Sem convite, sem cerimônia, sem parar a aula.

**marco `ingestao`**

- **Azure Architecture Center, *Claim-Check pattern*** — Microsoft, atualizado em 19/11/2026 · ~8 min
  https://learn.microsoft.com/en-us/azure/architecture/patterns/claim-check
  Por que a fila leva a referência, e não o arquivo, e o cuidado com a ordem de gravar e avisar.

**marco `busca-hibrida`**

- **Anthropic, *Introducing Contextual Retrieval*** — 19/09/2024 · ~15 min
  https://www.anthropic.com/news/contextual-retrieval
  O exemplo do código de erro, a frase de contexto em cada trecho e quanto cada etapa reduziu a falha.

- **Supabase Docs, *Hybrid search*** — supabase.com · ~10 min
  https://supabase.com/docs/guides/ai/hybrid-search
  A mesma fusão do laboratório numa função de Postgres pronta para produção.

**marco `acl-no-indice`**

- **OWASP, *RAG Security Cheat Sheet*** — OWASP Cheat Sheet Series · ~15 min
  https://cheatsheetseries.owasp.org/cheatsheets/RAG_Security_Cheat_Sheet.html
  Permissão na hora da busca, exclusão que alcança os trechos e a lista do que não fazer.

**Caso real**

- **CBC News, *Air Canada found liable for chatbot's bad advice on plane tickets*** — 15/02/2024 · ~6 min
  https://www.cbc.ca/news/canada/british-columbia/air-canada-chatbot-lawsuit-1.7116416
  O argumento da empresa e a resposta do tribunal, com as frases da decisão.

## Sugeridas

Para depois da aula, uma de cada vez, conforme o interesse dele.

**marco `busca-hibrida`**

- **Hello Interview, *Vector Databases Explained for System Design Interviews*** — 18/10/2026 · 25 min, vídeo
  https://www.youtube.com/watch?v=Fq73E8DQprc&hl=en&persist_hl=1
  O que é um embedding, como o índice aproximado procura e quando o Postgres basta.

- **pgvector, o repositório** — aberto · consulta
  https://github.com/pgvector/pgvector
  As seções sobre filtro e sobre vários clientes no mesmo índice são as que decidem o desenho.

**marco `avaliar-recuperacao`**

- **Stanford CS329Z, *Lecture 3: RAG*** — Stanford Online · 1h16, vídeo
  https://www.youtube.com/watch?v=psLc-46GqY0&hl=en&persist_hl=1
  Corte em 23:28, palavra contra sentido em 48:42, métricas e híbrida em 55:42, modos de falha em 1:14:29.

**marco `ingestao`**

- **Docling, o repositório** — MIT · consulta
  https://github.com/docling-project/docling
  Lê PDF com tabela, página escaneada e planilha, e devolve texto com estrutura. Roda na própria máquina.
