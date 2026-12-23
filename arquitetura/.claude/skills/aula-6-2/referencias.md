# Referências, aula 6.2

Formato dos itens: bullet de três linhas, título, link, por que vale. É esse formato
que o `REFERENCIAS.md` da raiz lê. A prosa fora dos bullets é instrução para você,
o tutor, e não chega ao aluno.

Tudo em inglês. As páginas foram abertas em 22/12/2026. Se ele for abrir uma só, é a de
conceitos do OpenFGA: é curta e usa as mesmas palavras do laboratório.

## Citadas

Link solto no parágrafo em que o assunto aparece. Sem convite, sem parar a aula.

**marco `revisao-autorizacao`**

- **Supabase Docs, *Row Level Security*** — supabase.com · ~15 min
  https://supabase.com/docs/guides/database/postgres/row-level-security
  Por que `app_metadata` serve para decidir e `user_metadata` não, e o atraso do papel que viaja no token.

**marco `permissao-por-relacao`**

- **Google, *Zanzibar: Google's Consistent, Global Authorization System*** — USENIX ATC, 2019 · resumo de 2 min, artigo de ~1 h
  https://research.google/pubs/zanzibar-googles-consistent-global-authorization-system/
  O artigo que popularizou as tuplas. O resumo já dá a escala; a parte do *new enemy* vale a leitura de quem gostar.

- **OpenFGA Docs, *Concepts*** — openfga.dev · ~10 min
  https://openfga.dev/docs/concepts
  Tupla, relação, *check* e *list objects*, com definições curtas. É o vocabulário do laboratório.

**marco `autorizacao-fora-da-requisicao`**

- **OpenFGA Docs, *Search with Permissions*** — openfga.dev · ~6 min
  https://openfga.dev/docs/interacting/search-with-permissions
  As três saídas para busca com permissão, e o tamanho de lista em que cada uma deixa de servir.

**Caso real**

- **Wiz Research, *Critical Vulnerability in Base44*** — wiz.io, 29/07/2025 · ~8 min
  https://www.wiz.io/blog/critical-vulnerability-base44
  O relato de quem achou a falha: um identificador público fazendo papel de permissão.

## Sugeridas

Para depois da aula, uma de cada vez, conforme o interesse dele.

**marco `permissao-por-relacao`**

- **SpiceDB Docs, *Consistency*** — authzed.com · ~10 min
  https://authzed.com/docs/spicedb/concepts/consistency
  O que acontece quando a permissão é retirada e o texto muda logo depois, e o preço de cada resposta.

- **OpenFGA, o repositório** — Apache-2.0 · consulta
  https://github.com/openfga/openfga
  O motor aberto que se usa em produção no lugar das duas funções do laboratório.
