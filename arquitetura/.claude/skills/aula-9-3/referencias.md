# Referências, aula 9.3

Formato dos itens: bullet de três linhas, título, link, por que vale. É esse formato
que o `REFERENCIAS.md` da raiz lê. A prosa fora dos bullets é instrução para você,
o tutor, e não chega ao aluno.

Tudo aqui é em inglês. Se ele for ler uma coisa só, que seja o caso da Photoroom, porque mostra teste verde e sistema parado no mesmo dia. Os links foram abertos em 22 e 23/12/2026.

## Citadas

Link solto no parágrafo em que o assunto aparece. Sem convite, sem cerimônia, sem parar a aula.

**marco `para-que-serve-teste`**

- **Test Coverage** — Martin Fowler, bliki · ~3 min de leitura
  https://martinfowler.com/bliki/TestCoverage.html
  Por que cobertura serve para achar o que falta testar, e não para dizer se os testes são bons.

**marco `piramide-e-trofeu`**

- **The Practical Test Pyramid** — Ham Vocke, fev/2018 · longo; a parte de integração basta
  https://martinfowler.com/articles/practical-test-pyramid.html
  A pirâmide com exemplos, e o conselho de rodar a dependência de verdade na própria máquina.

- **The Testing Trophy and Testing Classifications** — Kent C. Dodds, jun/2021 · ~7 min de leitura
  https://kentcdodds.com/blog/the-testing-trophy-and-testing-classifications
  O outro formato, explicado por quem o desenhou, com o que cada camada quer dizer.

- **Software Engineering at Google, capítulo 11** — Adam Bender, O'Reilly, livre na web · longo, consulta
  https://abseil.io/resources/swe-book/html/ch11.html
  O corte por tamanho (pequeno, médio, grande) e a conta do teste instável.

**marco `cada-camada-prova`**

- **Test Row Level Security policies with pgTAP** — documentação do Supabase · ~10 min de leitura
  https://supabase.com/docs/guides/database/postgres/testing-row-level-security
  Os dois caminhos para provar a RLS, em SQL e pelo cliente, e por que a alteração barrada não dá erro.

**marco `o-que-roda-onde`**

- **Playwright, *Best Practices*** — documentação do Playwright · ~10 min de leitura
  https://playwright.dev/docs/best-practices
  Como escrever ponta a ponta que não quebra à toa: o que o usuário vê, um teste isolado do outro, nada de terceiros.

## Sugeridas

Para depois da aula.

- **How a read replica almost took down its primary database** — Photoroom, out/2026 · ~15 min de leitura
  https://www.photoroom.com/inside-photoroom/how-a-read-replica-almost-took-down-its-primary-database
  A fonte do caso real. A lição 5 é a do banco de teste quase vazio; a 6, a de transformar lição em verificação automática.
