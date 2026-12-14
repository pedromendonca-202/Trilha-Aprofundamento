# Referências, aula 2.5

Formato dos itens: bullet de três linhas, título, link, por que vale. É esse formato
que o `REFERENCIAS.md` da raiz lê. A prosa fora dos bullets é instrução para você,
o tutor, e não chega ao aluno.

Se ele for ler uma coisa só, que seja o capítulo 10 do Marco Tulio Valente, em português. Em inglês, o texto curto do Fowler sobre conflito de sentido rende mais por minuto.

## Citadas

Link solto no parágrafo em que o assunto aparece. Sem convite, sem cerimônia, sem parar a aula.

**marco `dividir-a-tarefa`**

- **Marco Tulio Valente, *Engenharia de Software Moderna*, cap. 10 (DevOps)** — livro aberto, em português · leia as seções 10.2 e 10.3, ~20 min
  https://engsoftmoderna.info/cap10.html
  Controle de versões, integração contínua e desenvolvimento na branch principal, com a seção que quase nenhum texto tem: quando não usar.

- **Trunk Based Development, *Short-Lived Feature Branches*** — Paul Hammant e colaboradores · ~10 min de leitura
  https://trunkbaseddevelopment.com/short-lived-feature-branches/
  De onde vêm os dois dias e o dono único por branch, já atualizado para uma pessoa com vários agentes.

- **MIT 6.102, *Team Version Control with Git*** — MIT, 2026 · ~15 min de leitura
  https://web.mit.edu/6.102/www/sp26/tools/git-3-team-version-control/
  Três casos pequenos, de duas pessoas mexendo no mesmo arquivo, em que o Git junta bem, acusa conflito ou junta errado.

**marco `tres-conflitos`**

- **Martin Fowler, *Semantic Conflict*** — martinfowler.com, ago/2011 · ~4 min de leitura
  https://martinfowler.com/bliki/SemanticConflict.html
  O conflito de sentido explicado com uma função renomeada, e as duas defesas: teste e junção frequente.

**marco `migrations-paralelas`**

- **Supabase, *Managing Environments*** — documentação oficial · vá direto a "Rebasing new migrations"
  https://supabase.com/docs/guides/deployment/managing-environments
  O conserto oficial quando a migration de um colega entrou antes: renomear a sua com data nova e recriar o banco local.

- **Supabase, *Database Migrations*** — documentação oficial · seção "Working with a team"
  https://supabase.com/docs/guides/deployment/database-migrations
  As regras do time: ninguém altera o banco remoto à mão, e uma pessoa publica por vez.

- **Redgate, *Validate error codes*** — documentação do Flyway, em inglês · consulta
  https://documentation.red-gate.com/fd/validate-error-codes-287015530.html
  O erro que aparece quando uma migration de versão menor chega depois, e as duas saídas: ignorá-la ou aplicá-la fora de ordem.

- **Adam Johnson, *django-linear-migrations*** — GitHub, licença MIT · só o README
  https://github.com/adamchainz/django-linear-migrations
  O arquivo de uma linha que transforma a colisão silenciosa em conflito de texto. A ideia serve a qualquer ferramenta.

**marco `tres-publicacoes`**

- **PlanetScale, *Backward compatible database changes*** — blog da empresa · ~8 min de leitura
  https://planetscale.com/blog/backward-compatible-databases-changes
  A mesma troca de coluna em seis passos menores, com o código de cada um.

- **Danilo Sato, *Parallel Change*** — martinfowler.com · ~5 min de leitura
  https://martinfowler.com/bliki/ParallelChange.html
  O nome e a origem de expandir, migrar, contrair, e o aviso: parar no meio deixa pior do que estava.

- **Vercel, *Instant Rollback*** — documentação oficial · consulta
  https://vercel.com/docs/instant-rollback
  O que volta e o que fica desligado depois de voltar. Leia antes de precisar.

**marco `acordo-do-time`**

- **Google, *The Standard of Code Review*** — eng-practices, CC BY 3.0 · ~5 min de leitura
  https://google.github.io/eng-practices/review/reviewer/standard.html
  A regra de aprovar o que melhora o código, mesmo imperfeito, e o porquê dela.

- **GitHub Docs, *Examinar o código gerado por IA*** — em português · ~8 min de leitura
  https://docs.github.com/pt/copilot/tutorials/review-ai-generated-code
  O que olhar em código de agente: testes, dependência que não existe, código que convence e não faz o pedido.

**caso real**

- **Tuist, *server/priv/AGENTS.md*** — GitHub, dez/2026 · procure por "collided"
  https://github.com/tuist/tuist/blob/main/server/priv/AGENTS.md
  O registro das colisões de migration, escrito para quem vier depois. O arquivo muda toda semana.

- **GoCardless, *Zero-downtime Postgres migrations: the hard parts*** — blog de engenharia · ~10 min de leitura
  https://gocardless.com/blog/zero-downtime-postgres-migrations-the-hard-parts/
  Os 15 segundos fora do ar, a fila de travas explicada e as regras que o time adotou.

## Sugeridas

Um longo, no fechamento, para quem quiser ir além.

- **Martin Fowler, *Continuous Integration*** — martinfowler.com · ~40 min de leitura
  https://martinfowler.com/articles/continuousIntegration.html
  O texto de referência sobre juntar todo dia: por que puxar não é integrar, como esconder trabalho inacabado e por que desfazer primeiro.

- **Trunk Based Development, *Continuous Code Review*** — ~8 min de leitura
  https://trunkbaseddevelopment.com/continuous-review/
  A discussão atual sobre revisão com agentes: coautor não revisa, e o que um revisor separado precisa ter.

- **Pete Hodgson, *Feature Toggles*** — martinfowler.com · consulta
  https://martinfowler.com/articles/feature-toggles.html
  Para quando esconder a tela não basta. O custo de cada chave ligada e como não acumular.
