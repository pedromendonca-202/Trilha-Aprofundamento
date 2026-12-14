# Referências, aula 2.3

Formato dos itens: bullet de três linhas, título, link, por que vale. É esse formato
que o `REFERENCIAS.md` da raiz lê. A prosa fora dos bullets é instrução para você,
o tutor, e não chega ao aluno.

Em português há o texto da Kinsta, que resume os dois lados, e as páginas do GitHub. Cuidado com o assunto: a internet está cheia de defesa apaixonada de monorepo e de microsserviço. As fontes abaixo foram escolhidas por dizerem também quando a opção delas não serve.

## Citadas

Link solto no parágrafo em que o assunto aparece. Sem convite, sem cerimônia, sem parar a aula.

**marco `tres-decisoes`**

- **Vercel Docs, *Using Monorepos*** — Vercel, 2026 · ~6 min de leitura
  https://vercel.com/docs/monorepos
  Um repositório com vários projetos, cada um apontando para a pasta dele, e as condições para a Vercel pular o que o commit não tocou.

- **Railway Docs, *Deploying a Monorepo*** — Railway, 2026 · ~4 min de leitura
  https://docs.railway.com/deployments/monorepo
  A mesma ideia no Railway, com uma pegadinha: o arquivo de configuração não acompanha a pasta do serviço.

- **GitHub Docs, *About stacked pull requests*** — GitHub, em inglês · consulta
  https://docs.github.com/en/pull-requests/get-started/about-stacked-prs
  PRs em fila, um apontando para o de baixo. Exige todas as branches no mesmo repositório.

**marco `tres-perguntas`**

- **GitHub Docs, *Funções de repositório para uma organização*** — GitHub, em português · consulta
  https://docs.github.com/pt/organizations/managing-user-access-to-your-organizations-repositories/managing-repository-roles/repository-roles-for-an-organization
  A confirmação de que o acesso é dado por repositório, do papel que só lê ao que administra. A 2.4 volta nela.

- **Titus Winters e outros, *Software Engineering at Google*, capítulo 16** — O'Reilly, 2020, aberto para leitura · trecho, ~15 min
  https://abseil.io/resources/swe-book/html/ch16.html
  As seções "One Version" e "Monorepos": uma empresa conhecida por usar um repositório só dizendo em que condições ele serve, e em quais não.

**marco `medir-o-historico`**

- **CodeScene, *Change Coupling*** — documentação, em inglês · ~6 min de leitura
  https://codescene.io/docs/guides/technical/change-coupling.html
  Os três jeitos de decidir que duas mudanças são uma: mesmo commit, mesma pessoa em pouco tempo, mesmo número de tarefa. E o aviso de que o acoplamento, sozinho, não é bom nem ruim.

- **Adam Tornhill, *Code Maat*** — GitHub, GPL-3.0 · consulta
  https://github.com/adamtornhill/code-maat
  Ferramenta aberta que tira essas contas do histórico. Veja a opção `--temporal-period`, que junta os commits do mesmo dia: é a primeira conta da aula.

**marco `parte-publica`**

- **GitHub Docs, *Remover dados confidenciais de um repositório*** — GitHub, em português · ~8 min de leitura
  https://docs.github.com/pt/authentication/keeping-your-account-and-data-secure/removing-sensitive-data-from-a-repository
  Por que apagar depois não resolve: as cópias dos outros continuam, e o que é segredo se troca antes de qualquer limpeza.

**marco `decisao-de-repositorios`**

- **GOV.UK, RFC 175, *Consolidate Frontend Content-Rendering Apps*** — governo britânico, 2024 · ~12 min de leitura
  https://github.com/alphagov/govuk-rfcs/blob/main/rfc-175-frontend-fewer-apps.md
  O caso real na fonte: a dor, a proposta menor depois da recusa da grande, e o método rota por rota.

- **alphagov, *government-frontend*** — GitHub, arquivado em mar/2026 · consulta
  https://github.com/alphagov/government-frontend
  Como termina um repositório que foi absorvido: arquivado, e com a primeira linha do README dizendo para onde ir.

## Sugeridas

Pela regra do relógio: curto pode pausar a aula colado ao marco; longo, um só, no fechamento.

- **Kinsta, *Monorepo vs Multi-Repo: Vantagens e Desvantagens das Estratégias de Repositório de Código*** — Kinsta, em português · ~15 min de leitura
  https://kinsta.com/pt/blog/monorepo-vs-multi-repo/
  A lista dos dois lados, traduzida do inglês com alguns tropeços. Serve para ele montar o melhor argumento da opção que recusou.

- **Martin Fowler, *Monolith First*** — martinfowler.com, 2015 · ~5 min de leitura
  https://martinfowler.com/bliki/MonolithFirst.html
  Por que começar junto, com a ressalva do próprio autor. É sobre dividir o sistema, e não o repositório: peça que ele diga a qual das três decisões o texto se refere.
