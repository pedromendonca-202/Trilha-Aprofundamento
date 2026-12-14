# Referências, aula 1.4

Formato dos itens: bullet de três linhas, título, link, por que vale. É esse formato
que o `REFERENCIAS.md` da raiz lê. A prosa fora dos bullets é instrução para você,
o tutor, e não chega ao aluno.

Quase tudo aqui é em inglês; a página do GitHub sobre regras está em português. A leitura que muda a
cabeça é o capítulo 8 do livro do Google, e bastam duas seções dele. O resto é consulta, para quando
um arquivo de configuração der trabalho.

## Citadas

Link solto no parágrafo em que o assunto aparece. Sem convite, sem cerimônia, sem parar a aula.

**marco `pedir-avisar-impedir`**

- **CMU 17-313, *Recitation 9: Deployment and CI*** — Carnegie Mellon, 2026 · exercício de ~1 h
  https://cmu-313.github.io/recitations/reci9-vercel/
  O jogo publicado com o preview de um código quebrado no ar, e a regra na branch segurando o merge. É a prova, passo a passo, de que a CI informa e quem impede é a regra.

- **GitHub Docs, *Status checks*** — GitHub · consulta
  https://docs.github.com/en/pull-requests/reference/status-checks
  O que é um check e a armadilha do job pulado, relatado como sucesso mesmo quando é obrigatório.

- **GitHub Docs, *Sobre conjuntos de regras*** — GitHub, em português · ~5 min
  https://docs.github.com/pt/repositories/configuring-branches-and-merges-in-your-repository/managing-rulesets/about-rulesets
  Onde mora a regra que obriga o check e em quais planos ela existe: público no grátis, privado só nos pagos.

**marco `quatro-perguntas`**

- **Node.js, *Modules: TypeScript*** — Node.js · consulta
  https://nodejs.org/api/typescript.html
  A frase que desfaz o engano do marco: o Node troca os tipos por espaços e não confere nenhum.

- **TypeScript, *noUncheckedIndexedAccess*** — Microsoft · ~2 min
  https://www.typescriptlang.org/tsconfig/noUncheckedIndexedAccess.html
  A opção que faz o compilador lembrar que um item pode não existir. No laboratório, ela acha a turma-b.

- **Biome, *noExplicitAny*** — Biome · ~2 min
  https://biomejs.dev/linter/rules/no-explicit-any/
  Mostra a gravidade padrão de uma regra: esta é só aviso, e aviso não reprova.

**marco `mesma-resposta`**

- **npm Docs, *package.json*: `engines` e `devEngines`** — npm · consulta, dois trechos
  https://docs.npmjs.com/cli/v11/configuring-npm/package-json
  A diferença entre o campo que avisa e o que impede de instalar e rodar.

- **npm Docs, *npm ci*** — npm · ~3 min
  https://docs.npmjs.com/cli/v11/commands/npm-ci
  A lista curta do que muda em relação ao `npm install`: exige o lockfile, para se ele discordar e nunca o altera.

- **Vercel Docs, *Supported Node.js versions*** — Vercel · ~3 min
  https://vercel.com/docs/functions/runtimes/node-js/node-js-versions
  A tabela que mostra uma faixa aberta em `engines` indo parar na versão mais nova.

**marco `projeto-que-ja-existe`**

- **Google, *What to look for in a code review*** — eng-practices, CC BY 3.0 · ~10 min
  https://google.github.io/eng-practices/review/reviewer/looking-for.html
  O pedido de mandar a reformatação sozinha, porque misturada ela esconde a mudança e complica juntar e voltar atrás.

- **Supabase, PR 40156, *add eslint ratcheting*** — Supabase, nov/2025 · ~5 min
  https://github.com/supabase/supabase/pull/40156
  A catraca de verdade: conta as violações de hoje, reprova o PR que aumenta e baixa a marca toda semana.

**marco `o-que-a-maquina-cobra`**

- **Software Engineering at Google, capítulo 8, *Style Guides and Rules*** — O'Reilly, 2020, leitura aberta · ~40 min; bastam "Guiding Principles" e "Applying the Rules"
  https://abseil.io/resources/swe-book/html/ch08.html
  Por que uma regra precisa valer o próprio peso, e o que muda quando a ferramenta a cobra no lugar das pessoas.

**`## Caso real`**

- **openstatus, PR 2569** — openstatus, ago/2026 · ~5 min
  https://github.com/openstatusHQ/openstatus/pull/2569
  O relato do caso: falha local que passava na CI por versão solta, e um "lint" que não obrigava nada.

## Sugeridas

Uma por vez, e só se combinar com o projeto dele.

- **Biome, *Continuous Integration*** — Biome · ~5 min
  https://biomejs.dev/recipes/continuous-integration/
  Para quem ficou com o Biome: o `biome ci`, que nem aceita `--write` e anota os erros no próprio PR.

- **ESLint, *Bulk suppressions*** — ESLint · ~5 min
  https://eslint.org/docs/latest/use/suppressions
  Para quem já tem ESLint e um monte de erros antigos: grava as violações de hoje e cobra só o que é novo.

- **Announcing TypeScript 7.0** — Microsoft, jul/2026 · ~20 min
  https://devblogs.microsoft.com/typescript/announcing-typescript-7-0/
  O que mudou e por que algumas ferramentas ainda pedem o 6, com a receita dos dois lado a lado.

- **MIT Missing Semester, *Code Quality*** — MIT, 2026, CC BY-NC-SA · ~40 min
  https://missing.csail.mit.edu/2026/code-quality/
  Uma volta por formatador, linter, testes e CI, para quem quer ver o assunto fora do JavaScript.

- **git blame** — documentação do Git · consulta, `--ignore-revs-file`
  https://git-scm.com/docs/git-blame
  Como fazer o Git pular o commit de formatação, e como deixar isso fixo com `blame.ignoreRevsFile`.
