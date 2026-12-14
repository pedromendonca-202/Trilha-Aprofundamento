# Referências da trilha

Tudo aqui é opcional. A aula se sustenta sozinha: isto é para quem quer ir além, na hora ou depois. Você também pode pedir ao Claude, na sala: `/referencias`.

As **sugeridas** são o que o tutor oferece abrir ao lado durante a aula, cada uma no seu momento; se você for ver só uma coisa de uma aula, é uma delas. As **citadas** são a fonte do que foi dito na aula.

> Arquivo gerado por `node .claude/scripts/trilha.js dev referencias`. Para mudar algo, edite o `referencias.md` da aula e gere de novo.

## Módulo 0

### 0.1 Como funciona a trilha

**Citadas na aula**

- **Anthropic, *Models, usage, and limits in Claude Code*** — Central de Ajuda do Claude, em inglês · 10 min de leitura
  https://support.claude.com/en/articles/14552983-models-usage-and-limits-in-claude-code
  Em que modelo você está, como trocar, e o que fazer quando o limite do plano bate.

- **Node.js, *Download Node.js*** — site oficial · consulta
  https://nodejs.org/en/download
  A versão LTS do Node, para quando a conferência mostrar uma versão antiga ou nenhuma.

- **Git, *Install*** — site oficial, em inglês · consulta
  https://git-scm.com/install/
  O instalador do Git para Windows, macOS e Linux.

- **GitHub Docs, *Olá, Mundo*** — documentação do GitHub, em português · 15 min, fazendo
  https://docs.github.com/pt/get-started/using-github/hello-world
  Do repositório vazio ao primeiro pull request aceito, pelo site. É o mínimo que a trilha supõe.

- **Marco Tulio Valente, *Engenharia de Software Moderna*, apêndice A: Git** — livro aberto, em português · 30 min
  https://engsoftmoderna.info/capAp.html
  Commit, branch, merge e conflito explicados com exemplos curtos, para quem só usou o Git pelo agente.

## Módulo 1

### 1.1 Anatomia de um repositório profissional

**Sugerida**

- **MIT 6.102, *Static Checking*, seção "Hacking vs. engineering"** — notas de aula, 2026, em inglês · 2 min a seção
  https://web.mit.edu/6.102/www/sp26/classes/01-static-checking/#hacking_vs_engineering
  Três hábitos de quem programa no otimismo e três de quem faz engenharia. Quem constrói só no embalo do agente se reconhece na primeira lista.

- **Marco Tulio Valente, *Engenharia de Software Moderna*, capítulo 1** — livro aberto, em português · ~40 min
  https://engsoftmoderna.info/cap1.html
  O que é engenharia de software e os tipos de manutenção que um sistema recebe depois de pronto, com exemplos.

- **MIT Missing Semester, *Code Quality*** — notas de aula, 2026, em inglês · ~20 min
  https://missing.csail.mit.edu/2026/code-quality/
  Formatador, linter, testes e CI num texto só, com o conselho que virou o laboratório: ache um bom projeto parecido com o seu e leia a configuração dele.

**Citadas na aula**

- **Titus Winters e outros, *Software Engineering at Google*, capítulo 1** — O'Reilly, 2020, leitura aberta · ~30 min
  https://abseil.io/resources/swe-book/html/ch01.html
  A origem de "engenharia é programação integrada no tempo" e da ideia de código sustentável: o time é capaz de mudar o que precisar, mesmo que escolha não mudar.

- **DORA, *State of AI-assisted Software Development*** — Google Cloud, 2025 · 3 min a página de apresentação
  https://dora.dev/research/2025/dora-report/
  A frase citada na aula: o papel principal da IA é o de amplificador, do que a organização tem de forte e de fraco.

- **Martin Fowler, *Is High Quality Software Worth the Cost?*** — martinfowler.com, 2019 · ~12 min
  https://martinfowler.com/articles/is-quality-worth-cost.html
  Por que deixar a qualidade interna de lado atrasa o próprio time, e em quanto tempo. É argumento de experiência, e o autor diz isso.

- **James Walden, *The Impact of a Major Security Event on an Open Source Project: The Case of OpenSSL*** — 2020 · consulta
  https://arxiv.org/abs/2005.14242
  O estudo do `## Caso real`: estilo, autores e vulnerabilidades antes e depois da falha, e o dinheiro que entrou no período.

- **PCWorld, *OpenSSL project publishes roadmap to counter criticism*** — jul/2014 · 3 min
  https://www.pcworld.com/article/440133/openssl-project-publishes-roadmap-to-counter-criticism.html
  A lista de problemas que o próprio projeto admitiu, noticiada na semana em que saiu.

- **Epic Stack** — repositório aberto, MIT · 10 min com o raio-x
  https://github.com/epicweb-dev/epic-stack
  O projeto aberto do laboratório: pequeno, legível, com cada decisão numa página numerada em `docs/decisions`. Copie o jeito, não a tecnologia.

- **DORA, *Code maintainability*** — dora.dev · ~6 min
  https://dora.dev/capabilities/code-maintainability/
  A mesma régua em outras palavras: achar exemplo, reaproveitar, mudar código de outro time, atualizar dependência sem quebrar.

- **openstatus** — repositório aberto, no estado lido em dezembro de 2026 · 10 min
  https://github.com/openstatusHQ/openstatus/tree/0401ee0986c6e5accda9e49d63d0c0e9de9ca5d7
  O exemplo da tabela: produto de verdade, tocado quase por uma dupla, com agentes no dia a dia. Veja o `AGENTS.md` da raiz e o que não existe lá.

- **Next.js SaaS Starter** — repositório aberto, MIT, no estado lido em dezembro de 2026 · 5 min
  https://github.com/nextjs/saas-starter/tree/6e33e58b1e553a41fe22e6b941a7229a002de361
  O exercício inverso: pastas claras, e nenhum teste, linter ou CI. Um ponto de partida, e não um repositório de time.

- **GitHub Docs, *Como criar um arquivo padrão de integridade da comunidade*** — em português · consulta
  https://docs.github.com/pt/communities/setting-up-your-project-for-healthy-contributions/creating-a-default-community-health-file
  Os arquivos que o GitHub reconhece pelo nome, e as três pastas em que ele procura.

### 1.2 Pastas e arquivos

**Sugerida**

- **John Ousterhout e Robert Martin, *A Philosophy of Software Design vs Clean Code*** — GitHub, conversa por escrito · ~15 min a parte de tamanho de função
  https://github.com/johnousterhout/aposd-vs-clean-code
  Dois autores conhecidos discutem quanto dividir, com código na mesa. Concordam em que dividir demais existe, e discordam de onde começa.

- **John Ousterhout, *A Philosophy of Software Design*** — YouTube, Talks at Google, ago/2018 · 1:01:40, em inglês
  https://www.youtube.com/watch?v=bmSAYlu0NcY
  O autor de "módulo fundo" explica a ideia em uma palestra. É o longo da semana, para quem prefere ouvir.

- **Martin Fowler, *Function Length*** — martinfowler.com, nov/2016 · ~4 min
  https://martinfowler.com/bliki/FunctionLength.html
  O critério dele não é linha: se dá trabalho descobrir o que um trecho faz, dê um nome a esse "o quê".

- **MIT 6.102, *Specifications*, a seção "Modules"** — MIT, 2026 · ~4 min
  https://web.mit.edu/6.102/www/sp26/classes/04-specifications/
  Em TypeScript, cada arquivo é um módulo; o que ele exporta é a promessa, e o resto pode mudar à vontade.

**Citadas na aula**

- **Marco Tulio Valente, *Engenharia de Software Moderna*, capítulo 5** — livro aberto, em português · ~15 min as seções 5.3 e 5.4
  https://engsoftmoderna.info/cap5.html
  Ocultamento de informação e coesão, com exemplo: a peça esconde uma decisão sujeita a mudança e tem um motivo só para ser modificada.

- **David Parnas, *On the Criteria To Be Used in Decomposing Systems into Modules*** — Communications of the ACM, dez/1972 · 6 páginas
  https://wstomv.win.tue.nl/edu/2ip30/references/criteria_for_modularization.pdf
  O artigo dos dois cortes. A página que importa é a da seção "Changeability": trocar a forma de guardar mexe em todas as peças de um, e em uma do outro.

- **John Ousterhout, notas de aula *Modular Design*** — CS 190, Stanford, inverno de 2019 · ~8 min
  https://web.stanford.edu/~ouster/cgi-bin/cs190-winter19/lecture.php?topic=modularDesign
  Módulo fundo e módulo raso, a parte da interface que não aparece no tipo e a "decomposição temporal". Está em tópicos; leia até "Information Hiding".

- **Martin Fowler, *Presentation Domain Data Layering*** — martinfowler.com, ago/2015 · ~5 min
  https://martinfowler.com/bliki/PresentationDomainDataLayering.html
  Por que separar tela, regra e dados, e por que essa divisão deixa de servir como primeiro nível quando o sistema cresce.

- **The GDS Way, *Using Node.js at GDS*** — governo britânico · 2 min, a seção "Project directory structure"
  https://gds-way.digital.cabinet-office.gov.uk/manuals/programming-languages/nodejs/
  A regra em uma frase, com a árvore de pastas ao lado: funcionalidade primeiro, teste junto, nada de lógica no `index`.

- **Next.js, *Project structure*** — documentação oficial · consulta
  https://nextjs.org/docs/app/getting-started/project-structure
  O que `app/` exige e o que fica por sua conta. A própria página diz que o Next.js não tem opinião sobre onde moram os outros arquivos.

- **bulletproof-react, *Project Structure*** — GitHub, MIT · ~5 min
  https://github.com/alan2207/bulletproof-react/blob/master/docs/project-structure.md
  A versão mais dura da regra das setas: partilhado, depois assunto, depois página, sem um assunto importar de outro, e a configuração do linter que cobra isso.

- **Excalidraw, PR 12918, *move the context menu logic out of App.tsx*** — GitHub, dez/2026 · 3 min a descrição
  https://github.com/excalidraw/excalidraw/pull/12918
  Como se tira um assunto de um arquivo enorme: o que foi movido, o que não foi só mover e os testes que faltavam.

- **Xu, Subramanian e Karthik, *AI Agent Pull Requests on GitHub: Frequency, Structure, and Merge Conflict Rates*** — arXiv, jul/2026 · consulta
  https://arxiv.org/html/2607.04697
  A fonte dos números de conflito entre PRs de agentes. São projetos abertos, e só o conflito de texto foi medido.

- **Google, *Small CLs*** — eng-practices, CC BY 3.0 · 2 min a parte "Separate Out Refactorings"
  https://google.github.io/eng-practices/review/developer/small-cls.html
  Mover e mudar em pedidos separados, dito por quem revisa muito código.

### 1.3 Nomes e código que se explica

**Sugerida**

- **MIT 6.102, *Code Review*** — MIT, 2026 · ~20 min
  https://web.mit.edu/6.102/www/sp26/classes/03-code-review/
  Repetição, número mágico, nome e comentário num exercício só, a função `dayOfYear`. Responda às perguntas do texto com o agente fechado.

- **John Ousterhout e Robert Martin, *A Philosophy of Software Design vs Clean Code*** — GitHub, conversa por escrito · ~15 min a parte de comentários
  https://github.com/johnousterhout/aposd-vs-clean-code
  Quanto comentar, discutido por dois autores que discordam de verdade, com o mesmo trecho de código reescrito pelos dois.

- **Martin Fowler, *Parallel Change*** — martinfowler.com · 3 min
  https://martinfowler.com/bliki/ParallelChange.html
  Para o nome que já saiu do código: o velho e o novo convivem por um tempo, em três passos. Prepara a 2.5.

**Citadas na aula**

- **Marco Tulio Valente, *Domain-Driven Design (DDD): Um Resumo*** — artigo aberto, em português · 5 min a seção 1.2
  https://engsoftmoderna.info/artigos/ddd.html
  Linguagem ubíqua com exemplo de biblioteca: os termos que o especialista e o código precisam dividir, da conversa à tabela do banco.

- **Martin Fowler, *Ubiquitous Language*** — martinfowler.com, out/2006 · 2 min
  https://martinfowler.com/bliki/UbiquitousLanguage.html
  A ideia em poucos parágrafos: quem entende do negócio reclama do termo esquisito, e quem programa caça a ambiguidade.

- **formbricks, `GLOSSARY.md`** — GitHub, arquivo real · 3 min
  https://github.com/formbricks/formbricks/blob/main/GLOSSARY.md
  Um glossário de verdade com a linha "Avoid" em cada termo. Serve de modelo de formato, e de aviso de tamanho.

- **formbricks, PR 10012, *trim GLOSSARY.md to domain terms*** — GitHub, nov/2026 · 2 min
  https://github.com/formbricks/formbricks/pull/10012
  A poda: sai caminho de arquivo e detalhe interno, e some um termo definido duas vezes com conselhos opostos.

- **Sandi Metz, *The Wrong Abstraction*** — sandimetz.com, jan/2016 · ~5 min
  https://sandimetz.com/blog/2016/1/20/the-wrong-abstraction
  Como a função juntada por semelhança ganha um parâmetro por pedido, e por que a saída mais rápida é copiar de volta e recomeçar.

- **Titus Winters e outros, *Software Engineering at Google*, capítulo 12** — O'Reilly, 2020, leitura aberta · 5 min a parte "DAMP, Not DRY"
  https://abseil.io/resources/swe-book/html/ch12.html
  O lugar onde repetir é bom: em teste, o caso claro vale mais que a linha poupada.

- **openstatus, `packages/assertions`** — GitHub, código real (AGPL-3.0: olhar, e não copiar) · 2 min
  https://github.com/openstatusHQ/openstatus/tree/main/packages/assertions
  A mesma regra em Go e em TypeScript, vigiada por `parity-cases.json`: os casos que as duas versões têm de acertar.

- **MIT, *The Missing Semester*, *Beyond the Code*** — 2026 · 5 min a parte de comentários
  https://missing.csail.mit.edu/2026/beyond-code/
  Os tipos de comentário que quase sempre valem a pena, entre eles o "por que não" do caminho óbvio e o motivo de uma constante.

- **Marco Tulio Valente, *Engenharia de Software Moderna*, capítulo 9** — livro aberto, em português · consulta: 9.2, 9.5.1 e 9.5.10
  https://engsoftmoderna.info/cap9.html
  Remoção de código morto, código duplicado e comentário usado para desculpar código ruim, cada um em meia página.

- **Google, *What to look for in a code review*** — eng-practices, CC BY 3.0 · 2 min "Naming" e "Comments"
  https://google.github.io/eng-practices/review/reviewer/looking-for.html
  As duas perguntas do revisor: o nome comunica sem ficar comprido, e o comentário diz por que o código existe?

- **Knip** — ferramenta aberta para JavaScript e TypeScript · consulta
  https://knip.dev/
  Lista arquivo, export e dependência sem uso. Para quando o projeto passar do que se procura à mão.

- **Claude Code, *Melhores práticas*, a parte "Mantenha o CLAUDE.md curto"** — documentação oficial, em português · 5 min
  https://code.claude.com/docs/pt/best-practices
  De onde vem o conselho de apontar um exemplo a seguir, de avisar do padrão velho que não se deve copiar e da pasta que só parece sem uso.

- **CodeRabbit, *State of AI vs Human Code Generation Report*** — dez/2025 · 5 min
  https://www.coderabbit.ai/blog/state-of-ai-vs-human-code-generation-report
  A fonte do "quase duas vezes mais" em nomes inconsistentes. A autoria foi inferida e a empresa vende revisão: leia o método antes do número.

- **Google TypeScript Style Guide, "Exports" e "Identifiers"** — Google, CC BY 3.0 · consulta
  https://google.github.io/styleguide/tsguide.html
  Por que não usar `export default` e quais abreviações ninguém de fora entende. Exemplos curtos do certo e do errado.

### 1.4 Padrões automáticos

**Sugerida**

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

**Citadas na aula**

- **CMU 17-313, *Recitation 9: Deployment and CI*** — Carnegie Mellon, 2026 · exercício de ~1 h
  https://cmu-313.github.io/recitations/reci9-vercel/
  O jogo publicado com o preview de um código quebrado no ar, e a regra na branch segurando o merge. É a prova, passo a passo, de que a CI informa e quem impede é a regra.

- **GitHub Docs, *Status checks*** — GitHub · consulta
  https://docs.github.com/en/pull-requests/reference/status-checks
  O que é um check e a armadilha do job pulado, relatado como sucesso mesmo quando é obrigatório.

- **GitHub Docs, *Sobre conjuntos de regras*** — GitHub, em português · ~5 min
  https://docs.github.com/pt/repositories/configuring-branches-and-merges-in-your-repository/managing-rulesets/about-rulesets
  Onde mora a regra que obriga o check e em quais planos ela existe: público no grátis, privado só nos pagos.

- **Node.js, *Modules: TypeScript*** — Node.js · consulta
  https://nodejs.org/api/typescript.html
  A frase que desfaz o engano do marco: o Node troca os tipos por espaços e não confere nenhum.

- **TypeScript, *noUncheckedIndexedAccess*** — Microsoft · ~2 min
  https://www.typescriptlang.org/tsconfig/noUncheckedIndexedAccess.html
  A opção que faz o compilador lembrar que um item pode não existir. No laboratório, ela acha a turma-b.

- **Biome, *noExplicitAny*** — Biome · ~2 min
  https://biomejs.dev/linter/rules/no-explicit-any/
  Mostra a gravidade padrão de uma regra: esta é só aviso, e aviso não reprova.

- **npm Docs, *package.json*: `engines` e `devEngines`** — npm · consulta, dois trechos
  https://docs.npmjs.com/cli/v11/configuring-npm/package-json
  A diferença entre o campo que avisa e o que impede de instalar e rodar.

- **npm Docs, *npm ci*** — npm · ~3 min
  https://docs.npmjs.com/cli/v11/commands/npm-ci
  A lista curta do que muda em relação ao `npm install`: exige o lockfile, para se ele discordar e nunca o altera.

- **Vercel Docs, *Supported Node.js versions*** — Vercel · ~3 min
  https://vercel.com/docs/functions/runtimes/node-js/node-js-versions
  A tabela que mostra uma faixa aberta em `engines` indo parar na versão mais nova.

- **Google, *What to look for in a code review*** — eng-practices, CC BY 3.0 · ~10 min
  https://google.github.io/eng-practices/review/reviewer/looking-for.html
  O pedido de mandar a reformatação sozinha, porque misturada ela esconde a mudança e complica juntar e voltar atrás.

- **Supabase, PR 40156, *add eslint ratcheting*** — Supabase, nov/2025 · ~5 min
  https://github.com/supabase/supabase/pull/40156
  A catraca de verdade: conta as violações de hoje, reprova o PR que aumenta e baixa a marca toda semana.

- **Software Engineering at Google, capítulo 8, *Style Guides and Rules*** — O'Reilly, 2020, leitura aberta · ~40 min; bastam "Guiding Principles" e "Applying the Rules"
  https://abseil.io/resources/swe-book/html/ch08.html
  Por que uma regra precisa valer o próprio peso, e o que muda quando a ferramenta a cobra no lugar das pessoas.

- **openstatus, PR 2569** — openstatus, ago/2026 · ~5 min
  https://github.com/openstatusHQ/openstatus/pull/2569
  O relato do caso: falha local que passava na CI por versão solta, e um "lint" que não obrigava nada.

### 1.5 Documentação que as pessoas usam

**Sugerida**

- **Google, *Documentation Best Practices*** — guia de estilo aberto, em inglês · 5 min
  https://google.github.io/styleguide/docguide/best_practices.html
  Documentação mínima que se mantém, mudar o documento junto com o código e apagar o que morreu. É a aula em uma página.

- **AWS, *Processo de ADR*** — orientação prescritiva, em português (tradução automática) · 8 min
  https://docs.aws.amazon.com/pt_br/prescriptive-guidance/latest/architectural-decision-records/adr-process.html
  Como uma decisão nasce, é revista, aceita e substituída, com desenhos. É o processo de uma empresa grande: copie as etapas, não as reuniões.

- **Diátaxis** — diataxis.fr, em inglês · 10 min a introdução
  https://diataxis.fr/
  A mesma ideia de "uma pergunta por documento" levada adiante: aprender, resolver, consultar e entender são quatro textos diferentes.

**Citadas na aula**

- **The GDS Way, *Writing READMEs*** — governo britânico, revisto em jul/2026 · 3 min
  https://gds-way.digital.cabinet-office.gov.uk/manuals/readme-guidance.html
  As quatro coisas que o leitor espera de um README, o aviso contra "é só" e o conselho de testar as instruções antes de publicar.

- **matklad, *ARCHITECTURE.md*** — blog do autor, fev/2021 · 5 min
  https://matklad.github.io/2021/02/06/ARCHITECTURE.md.html
  O desenho do sistema como mapa curto: onde fica o que faz X, o que é proibido, e por que revê-lo só algumas vezes por ano. É daqui a estimativa das dez vezes.

- **Titus Winters e outros, *Software Engineering at Google*, capítulo 10: Documentation** — O'Reilly, 2020, leitura aberta · ~30 min
  https://abseil.io/resources/swe-book/html/ch10.html
  A história da wiki sem donos, com os sete a dez documentos sobre o mesmo sistema, e o que mudou quando a documentação foi para junto do código.

- **Documenso, `ARCHITECTURE.md`** — repositório aberto, no estado lido em dezembro de 2026 · consulta
  https://github.com/documenso/documenso/blob/4275507de3401e3059df2bde9cb1c408d4a7ae1c/ARCHITECTURE.md
  Um bom documento com uma mentira dentro: a tabela diz React 18, e o `package.json` do mesmo commit pede o 19.

- **Michael Nygard, *Documenting Architecture Decisions*** — Cognitect, nov/2011 · 5 min
  https://www.cognitect.com/blog/2011/11/15/documenting-architecture-decisions
  O texto que deu origem ao formato, escrito ele mesmo como um registro de decisão. Daqui vem "aceitar às cegas ou mudar às cegas".

- **Martin Fowler, *Architecture Decision Record*** — martinfowler.com, mar/2026 · 4 min
  https://martinfowler.com/bliki/ArchitectureDecisionRecord.html
  Versão atual e curta: o que entra, por que não se edita uma decisão aceita e o que faria rever.

- **MADR, *Markdown Any Decision Records*** — adr.github.io · consulta
  https://adr.github.io/madr/
  Modelos prontos em Markdown, do mínimo ao completo, para quem não quer inventar os títulos.

- **Anthropic, *Como Claude se lembra do seu projeto*** — documentação do Claude Code, em português · consulta
  https://code.claude.com/docs/pt/memory
  Quando acrescentar uma linha, o alvo de menos de 200 linhas, o que acontece com instruções que se contradizem e quando o `AGENTS.md` é lido.

- **Gloaguen e outros, *Evaluating AGENTS.md*** — arXiv, 2026 · 2 min o resumo
  https://arxiv.org/abs/2602.11988
  O estudo que não achou ganho geral de acerto: instrução é seguida, e visão geral do repositório não ajuda.

- ***On the Impact of AGENTS.md Files on the Efficiency of AI Coding Agents*** — arXiv, 2026 · 2 min o resumo
  https://arxiv.org/abs/2601.20404
  O contraponto: em 124 PRs de 10 repositórios, tempo mediano menor e menos tokens, com conclusão parecida das tarefas.

- **openstatus, PR 3212** — repositório aberto, dez/2026 · 6 min
  https://github.com/openstatusHQ/openstatus/pull/3212
  A fonte do `## Caso real`: de 72 KB para 16,9 KB de instrução, o que virou conferência e os limites do teste que fizeram.

- **openstatus, PR 2569** — repositório aberto, ago/2026 · 6 min
  https://github.com/openstatusHQ/openstatus/pull/2569
  A outra metade do caso: decisões congeladas, com o motivo, e o programa que achou quatro citações de um arquivo que nunca existiu.

## Módulo 2

### 2.1 Vercel, Supabase e Railway

**Sugerida**

- **The Twelve-Factor App, *Processos* e *Configurações*** — Adam Wiggins, em português · ~5 min cada
  https://12factor.net/pt_br/processes
  Por que um programa publicado não guarda nada no próprio disco. Antigo e ainda certo. A página de configurações é a vizinha, no mesmo menu.

- **Martin Fowler, *Continuous Integration*** — artigo, versão de 2024 · ~40 min, em inglês
  https://martinfowler.com/articles/continuousIntegration.html
  O argumento completo para uma linha só até a produção, incluindo tornar visível qual versão está no ar.

- **Vercel, *Vercel Pro Plan*** — documentação oficial · ~5 min
  https://vercel.com/docs/plans/pro-plan
  Quantas pessoas, quanto custa cada uma e o que o crédito cobre. Leia antes de convidar o time.

- **Supabase, *About billing on Supabase*** — documentação oficial · ~5 min
  https://supabase.com/docs/guides/platform/billing-on-supabase
  Por que a cobrança é por organização, e o que cada projeto a mais acrescenta.

- **Railway, *Pricing Plans*** — documentação oficial · ~5 min
  https://docs.railway.com/pricing/plans
  O preço por memória e processador, com dois exemplos de conta no fim do mês.

**Citadas na aula**

- **Vercel, *Vercel Functions Limits*** — documentação oficial · ~5 min, a primeira tabela basta
  https://vercel.com/docs/functions/limitations
  O tempo máximo por plano, o tamanho e a memória. É a página para abrir quando a pergunta for "isto cabe numa função?".

- **Railway, *Services*** — documentação oficial · ~5 min
  https://docs.railway.com/services
  Os tipos de serviço (sempre ligado, com hora marcada, site) e o aviso de que arquivo fora de um volume não sobrevive à próxima publicação.

- **Railway, *Volumes*** — documentação oficial · consulta, a seção "Caveats"
  https://docs.railway.com/volumes/reference
  O preço de guardar arquivo no servidor: um volume por serviço, sem réplicas, e uma parada curta a cada publicação.

- **Vercel, *Configuring regions for Vercel Functions*** — documentação oficial · ~3 min
  https://vercel.com/docs/functions/configuring-functions/region
  Diz que projeto novo nasce em Washington, recomenda rodar perto da fonte de dados e mostra a linha do `vercel.json`.

- **Supabase, *Available regions*** — documentação oficial · ~2 min
  https://supabase.com/docs/guides/platform/regions
  A lista de cidades, com São Paulo, e a frase que obriga a escolher certo na primeira vez: a região não muda depois.

- **Microsoft, *Azure network round-trip latency statistics*** — documentação oficial, dados de julho de 2026 · consulta
  https://learn.microsoft.com/en-us/azure/networking/azure-network-latency
  De onde saíram os 118 ms entre São Paulo e a Virgínia. Serve para estimar qualquer outro par de cidades.

- **Vercel, *Account Management*, seção de aprovação de novos membros** — documentação oficial · ~3 min
  https://vercel.com/docs/accounts#collaboration-settings
  Como um push vira uma vaga paga sem confirmação, e onde trocar para aprovação manual.

- **Supabase, *Database Backups*** — documentação oficial · ~5 min
  https://supabase.com/docs/guides/platform/backups
  O que cada plano guarda, por quantos dias, e o que fica de fora: os arquivos. Apagar o projeto apaga as cópias.

- **Railway, *Incident Report: May 19, 2026*** — relato do fornecedor · ~8 min
  https://blog.railway.com/p/incident-report-may-19-2026-gcp-account-outage
  O caso real da aula, contado por quem viveu, com a linha do tempo minuto a minuto.

- **Vercel, *Performing an Instant Rollback on a Deployment*** — documentação oficial · ~5 min
  https://vercel.com/docs/instant-rollback
  O que volta em segundos, o que não volta, e por que os próximos merges param de ir ao ar até você desfazer a volta.

- **Supabase, *Database Migrations*** — documentação oficial · a seção sobre trabalhar em equipe
  https://supabase.com/docs/guides/deployment/database-migrations
  A regra de nunca mudar o banco remoto direto, e o que quebra quando alguém muda.

### 2.2 Como os sistemas conversam

**Sugerida**

- **Microsoft Learn, *Práticas recomendadas de design de API Web*, seção de controle de versão** — Microsoft, em português · trecho, ~8 min
  https://learn.microsoft.com/pt-br/azure/architecture/best-practices/api-design
  Os jeitos de dizer a versão de uma API, com o preço de cada um, e a regra que a aula usou: quem não manda versão é tratado como versão 1.

- **Vinicius Casarin, *Seu frontend não quebra por acaso, ele quebra por suposição*** — TabNews, 2025, em português · 4 min de leitura
  https://www.tabnews.com.br/casarinvinicius/seu-frontend-nao-quebra-por-acaso-ele-quebra-por-suposicao
  A Lei de Hyrum vista do lado da tela, com exemplos em TypeScript. Peça que ele ache o defeito do primeiro exemplo: preço que falta vira zero, e isso é adivinhar.

- **Zod** — zod.dev · consulta
  https://zod.dev/
  A biblioteca que escreve a conferência e o tipo de uma vez. Para quando o laboratório feito à mão começar a cansar.

- **Ian Robinson, *Consumer-Driven Contracts*** — martinfowler.com, 2006 · ~25 min de leitura
  https://martinfowler.com/articles/consumerDrivenContracts.html
  O passo seguinte do teste de contrato: quem consome manda os próprios testes para quem fornece. Só para quem já tem dois times.

**Citadas na aula**

- **Martin Fowler, *Integration Database*** — martinfowler.com, 2004, revisto em 2015 · ~2 min de leitura
  https://martinfowler.com/bliki/IntegrationDatabase.html
  O que se ganha e o que se perde quando vários programas gravam no mesmo banco. Meia página, com o lado bom dito também.

- **GOV.UK Developer Docs, *Rename a country*** — governo britânico, dez/2026 · consulta
  https://docs.publishing.service.gov.uk/manual/rename-a-country.html
  O caso real: seis blocos de trabalho e oito repositórios para trocar um nome. O bloco 6 mostra os dois PRs, um para aceitar os dois nomes e outro para largar o velho.

- **openstatus, ADR 0001, *Workspace business logic lives in a framework-agnostic services layer*** — GitHub, mai/2026 · ~5 min de leitura
  https://github.com/openstatusHQ/openstatus/blob/main/docs/adr/0001-business-logic-lives-in-the-services-layer.md
  Um projeto aberto em Next.js que tinha a mesma operação entrando por quatro portas e a regra presa numa delas. Bom também como modelo de registro de decisão, com as opções recusadas.

- **Hyrum Wright, *Hyrum's Law*** — hyrumslaw.com · ~1 min de leitura
  https://www.hyrumslaw.com/
  A frase original e a tirinha que a explica melhor do que qualquer parágrafo.

- **TypeScript Handbook, *Type Assertions*** — typescriptlang.org · trecho, ~2 min
  https://www.typescriptlang.org/docs/handbook/2/everyday-types.html#type-assertions
  A confirmação oficial de que o `as` é retirado pelo compilador e não confere nada quando o programa roda.

- **Cloudflare, *Cloudflare outage on November 18, 2025*** — blog da Cloudflare, nov/2025 · ~15 min de leitura
  https://blog.cloudflare.com/18-november-2025-outage/
  O segundo caso real, contado por quem caiu. Para a aula bastam a parte da consulta sem filtro e a lista de correções no fim.

- **Martin Fowler, *Tolerant Reader*** — martinfowler.com, 2011 · ~3 min de leitura
  https://martinfowler.com/bliki/TolerantReader.html
  Leia só o que usa, ignore o resto e deixe um único pedaço de código fazer essa leitura. É a porta da aula, com outro nome.

- **Danilo Sato, *Parallel Change*** — martinfowler.com, 2014 · ~4 min de leitura
  https://martinfowler.com/bliki/ParallelChange.html
  Por que quem recebe muda primeiro, em três fases: ampliar, migrar, encolher. Volta na 2.5, com banco.

- **Microsoft Learn, *Filas de mensagens mortas do Barramento de Serviço*** — Microsoft, em português · trecho, ~3 min
  https://learn.microsoft.com/pt-br/azure/service-bus-messaging/service-bus-dead-letter-queues
  A lista de separados da aula, como peça pronta de um serviço de filas: guardar o que não pôde ser processado para alguém olhar, corrigir e reenviar.

- **Vercel Docs, *Skew Protection*** — Vercel, 2026 · consulta
  https://vercel.com/docs/skew-protection
  A versão velha e a nova convivendo na web, e o que a plataforma faz a respeito. Confira os planos no dia.

### 2.3 Um repositório ou vários

**Sugerida**

- **Kinsta, *Monorepo vs Multi-Repo: Vantagens e Desvantagens das Estratégias de Repositório de Código*** — Kinsta, em português · ~15 min de leitura
  https://kinsta.com/pt/blog/monorepo-vs-multi-repo/
  A lista dos dois lados, traduzida do inglês com alguns tropeços. Serve para ele montar o melhor argumento da opção que recusou.

- **Martin Fowler, *Monolith First*** — martinfowler.com, 2015 · ~5 min de leitura
  https://martinfowler.com/bliki/MonolithFirst.html
  Por que começar junto, com a ressalva do próprio autor. É sobre dividir o sistema, e não o repositório: peça que ele diga a qual das três decisões o texto se refere.

**Citadas na aula**

- **Vercel Docs, *Using Monorepos*** — Vercel, 2026 · ~6 min de leitura
  https://vercel.com/docs/monorepos
  Um repositório com vários projetos, cada um apontando para a pasta dele, e as condições para a Vercel pular o que o commit não tocou.

- **Railway Docs, *Deploying a Monorepo*** — Railway, 2026 · ~4 min de leitura
  https://docs.railway.com/deployments/monorepo
  A mesma ideia no Railway, com uma pegadinha: o arquivo de configuração não acompanha a pasta do serviço.

- **GitHub Docs, *About stacked pull requests*** — GitHub, em inglês · consulta
  https://docs.github.com/en/pull-requests/get-started/about-stacked-prs
  PRs em fila, um apontando para o de baixo. Exige todas as branches no mesmo repositório.

- **GitHub Docs, *Funções de repositório para uma organização*** — GitHub, em português · consulta
  https://docs.github.com/pt/organizations/managing-user-access-to-your-organizations-repositories/managing-repository-roles/repository-roles-for-an-organization
  A confirmação de que o acesso é dado por repositório, do papel que só lê ao que administra. A 2.4 volta nela.

- **Titus Winters e outros, *Software Engineering at Google*, capítulo 16** — O'Reilly, 2020, aberto para leitura · trecho, ~15 min
  https://abseil.io/resources/swe-book/html/ch16.html
  As seções "One Version" e "Monorepos": uma empresa conhecida por usar um repositório só dizendo em que condições ele serve, e em quais não.

- **CodeScene, *Change Coupling*** — documentação, em inglês · ~6 min de leitura
  https://codescene.io/docs/guides/technical/change-coupling.html
  Os três jeitos de decidir que duas mudanças são uma: mesmo commit, mesma pessoa em pouco tempo, mesmo número de tarefa. E o aviso de que o acoplamento, sozinho, não é bom nem ruim.

- **Adam Tornhill, *Code Maat*** — GitHub, GPL-3.0 · consulta
  https://github.com/adamtornhill/code-maat
  Ferramenta aberta que tira essas contas do histórico. Veja a opção `--temporal-period`, que junta os commits do mesmo dia: é a primeira conta da aula.

- **GitHub Docs, *Remover dados confidenciais de um repositório*** — GitHub, em português · ~8 min de leitura
  https://docs.github.com/pt/authentication/keeping-your-account-and-data-secure/removing-sensitive-data-from-a-repository
  Por que apagar depois não resolve: as cópias dos outros continuam, e o que é segredo se troca antes de qualquer limpeza.

- **GOV.UK, RFC 175, *Consolidate Frontend Content-Rendering Apps*** — governo britânico, 2024 · ~12 min de leitura
  https://github.com/alphagov/govuk-rfcs/blob/main/rfc-175-frontend-fewer-apps.md
  O caso real na fonte: a dor, a proposta menor depois da recusa da grande, e o método rota por rota.

- **alphagov, *government-frontend*** — GitHub, arquivado em mar/2026 · consulta
  https://github.com/alphagov/government-frontend
  Como termina um repositório que foi absorvido: arquivado, e com a primeira linha do README dizendo para onde ir.

### 2.4 GitHub de empresa

**Sugerida**

- **Richard Schneeman, *RubyGems Fracture Incident Report*** — março de 2026 · ~40 min, em inglês
  https://www.schneems.com/2026/03/31/rubygems-fracture-incident-report/
  O caso inteiro, com a linha do tempo tirada do registro do GitHub e a lista de lições. Longo, e o melhor estudo que encontramos do que acontece quando não há roteiro de saída.

- **Carnegie Mellon, *Team Contract Workshop*** — curso 17-313 · ~5 min, em inglês
  https://cmu-313.github.io/recitations/reci2-teamcontract/
  As perguntas para escrever o combinado do time: expectativas, prazo de resposta, rodízio e o que fazer quando alguém não entrega.

- **Martin Fowler, *Code Ownership*** — nota curta · ~3 min, em inglês
  https://martinfowler.com/bliki/CodeOwnership.html
  Três jeitos de um time dividir a posse do código, e o que ele acha de cada um.

- **GOV.UK, *Application ownership*** — documentação para desenvolvedores · ~3 min, em inglês
  https://docs.publishing.service.gov.uk/manual/ownership-meaning.html
  O que se espera de quem cuida de um sistema, e o que não: ser dono não é ser o único que mexe. A própria página avisa que está sem revisão há um tempo.

- **formbricks, modelo de PR** — arquivo real · ~2 min, em inglês
  https://github.com/formbricks/formbricks/blob/main/.github/pull_request_template.md
  A pergunta que vale copiar: desfazer o merge resolve, ou é uma porta que só abre para um lado?

- **GitHub, *Arquivar repositórios*** — documentação oficial, em português · ~2 min
  https://docs.github.com/pt/repositories/archiving-a-github-repository/archiving-repositories
  O que fica só para leitura, e o que fechar antes.

**Citadas na aula**

- **GitHub, *Manter a continuidade da titularidade na sua organização*** — documentação oficial, em português · ~2 min
  https://docs.github.com/pt/organizations/managing-peoples-access-to-your-organization-with-roles/maintaining-ownership-continuity-for-your-organization
  A recomendação de pelo menos dois donos, com o motivo e o passo a passo para promover alguém.

- **GitHub, *Transferir um repositório*** — documentação oficial, em português · ~5 min
  https://docs.github.com/pt/repositories/creating-and-managing-repositories/transferring-a-repository
  O que vai junto e o que se perde ao tirar um repositório da conta pessoal, e o aviso sobre reutilizar o endereço antigo.

- **GitHub, *Funções de repositório para uma organização*** — documentação oficial, em português · consulta
  https://docs.github.com/pt/organizations/managing-user-access-to-your-organizations-repositories/managing-repository-roles/repository-roles-for-an-organization
  Os seis cargos, do menor para o maior, com a tabela do que cada um faz. Traz também o aviso sobre a chave de deploy de quem saiu.

- **GitHub, *Definindo permissões base para uma organização*** — documentação oficial, em português · ~2 min
  https://docs.github.com/pt/organizations/managing-user-access-to-your-organizations-repositories/managing-repository-roles/setting-base-permissions-for-an-organization
  A base vale para todo membro em todo repositório, e um acesso maior vence. É a regra do cálculo que ele fez na aula.

- **GitHub, *Sobre os conjuntos de regras*** — documentação oficial, em português · ~6 min
  https://docs.github.com/pt/repositories/configuring-branches-and-merges-in-your-repository/managing-rulesets/about-rulesets
  Em que plano a regra vale, como várias se somam e quem consegue vê-las.

- **GitHub, *Sobre os proprietários de código*** — documentação oficial, em português · ~8 min
  https://docs.github.com/pt/repositories/managing-your-repositorys-settings-and-features/customizing-your-repository/about-code-owners
  A sintaxe do CODEOWNERS, com o exemplo comentado em que a última linha vence. Leia o exemplo antes da prosa.

- **supabase/supabase, `.github/CODEOWNERS`** — arquivo real, licença Apache-2.0 · ~2 min
  https://github.com/supabase/supabase/blob/master/.github/CODEOWNERS
  Como fica num projeto com muitos times: preço é da cobrança, pagamento é da segurança, e um arquivo fica sem dono de propósito. Serve para ver o que **não** copiar com cinco pessoas.

- **GitHub, *Pricing*** — página de planos · ~3 min
  https://github.com/pricing
  Para conferir no dia o que é pago em repositório privado e quanto custa por pessoa.

- **GitHub, *Remover um integrante da organização*** — documentação oficial, em português · ~4 min
  https://docs.github.com/pt/organizations/managing-membership-in-your-organization/removing-a-member-from-your-organization
  O que fecha ao remover, e o que fica: as cópias locais são responsabilidade de quem administra.

- **GitHub, *Gerenciar chaves de implantação*** — documentação oficial, em português · a parte de chaves de implantação
  https://docs.github.com/pt/authentication/connecting-to-github-with-ssh/managing-deploy-keys
  A frase que muda o roteiro de saída: a chave continua ativa depois que a pessoa é removida, e não tem validade.

- **Ruby Central, *AWS Root Access Event, September 2025*** — relato da entidade · ~8 min, em inglês
  https://rubycentral.org/news/rubygems-org-aws-root-access-event-september-2025/
  A metade "o que continua aberto" do caso real: a senha compartilhada que ninguém trocou. O texto cita nomes; a aula não.

- **Rouan Wilsenach, *Ship / Show / Ask*** — martinfowler.com, 2021 · ~8 min, em inglês
  https://martinfowler.com/articles/ship-show-ask.html
  O argumento contra fazer todo PR esperar, e quando esperar vale a pena.

- **GitHub, *Syntax for issue forms*** — documentação oficial, em inglês · consulta
  https://docs.github.com/en/communities/using-templates-to-encourage-useful-issues-and-pull-requests/syntax-for-issue-forms
  Os campos que um formulário de tarefa aceita, com um exemplo inteiro para adaptar. O recurso ainda está em prévia pública.

### 2.5 Várias pessoas mexendo na mesma coisa

**Sugerida**

- **Martin Fowler, *Continuous Integration*** — martinfowler.com · ~40 min de leitura
  https://martinfowler.com/articles/continuousIntegration.html
  O texto de referência sobre juntar todo dia: por que puxar não é integrar, como esconder trabalho inacabado e por que desfazer primeiro.

- **Trunk Based Development, *Continuous Code Review*** — ~8 min de leitura
  https://trunkbaseddevelopment.com/continuous-review/
  A discussão atual sobre revisão com agentes: coautor não revisa, e o que um revisor separado precisa ter.

- **Pete Hodgson, *Feature Toggles*** — martinfowler.com · consulta
  https://martinfowler.com/articles/feature-toggles.html
  Para quando esconder a tela não basta. O custo de cada chave ligada e como não acumular.

**Citadas na aula**

- **Marco Tulio Valente, *Engenharia de Software Moderna*, cap. 10 (DevOps)** — livro aberto, em português · leia as seções 10.2 e 10.3, ~20 min
  https://engsoftmoderna.info/cap10.html
  Controle de versões, integração contínua e desenvolvimento na branch principal, com a seção que quase nenhum texto tem: quando não usar.

- **Trunk Based Development, *Short-Lived Feature Branches*** — Paul Hammant e colaboradores · ~10 min de leitura
  https://trunkbaseddevelopment.com/short-lived-feature-branches/
  De onde vêm os dois dias e o dono único por branch, já atualizado para uma pessoa com vários agentes.

- **MIT 6.102, *Team Version Control with Git*** — MIT, 2026 · ~15 min de leitura
  https://web.mit.edu/6.102/www/sp26/tools/git-3-team-version-control/
  Três casos pequenos, de duas pessoas mexendo no mesmo arquivo, em que o Git junta bem, acusa conflito ou junta errado.

- **Martin Fowler, *Semantic Conflict*** — martinfowler.com, ago/2011 · ~4 min de leitura
  https://martinfowler.com/bliki/SemanticConflict.html
  O conflito de sentido explicado com uma função renomeada, e as duas defesas: teste e junção frequente.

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

- **PlanetScale, *Backward compatible database changes*** — blog da empresa · ~8 min de leitura
  https://planetscale.com/blog/backward-compatible-databases-changes
  A mesma troca de coluna em seis passos menores, com o código de cada um.

- **Danilo Sato, *Parallel Change*** — martinfowler.com · ~5 min de leitura
  https://martinfowler.com/bliki/ParallelChange.html
  O nome e a origem de expandir, migrar, contrair, e o aviso: parar no meio deixa pior do que estava.

- **Vercel, *Instant Rollback*** — documentação oficial · consulta
  https://vercel.com/docs/instant-rollback
  O que volta e o que fica desligado depois de voltar. Leia antes de precisar.

- **Google, *The Standard of Code Review*** — eng-practices, CC BY 3.0 · ~5 min de leitura
  https://google.github.io/eng-practices/review/reviewer/standard.html
  A regra de aprovar o que melhora o código, mesmo imperfeito, e o porquê dela.

- **GitHub Docs, *Examinar o código gerado por IA*** — em português · ~8 min de leitura
  https://docs.github.com/pt/copilot/tutorials/review-ai-generated-code
  O que olhar em código de agente: testes, dependência que não existe, código que convence e não faz o pedido.

- **Tuist, *server/priv/AGENTS.md*** — GitHub, dez/2026 · procure por "collided"
  https://github.com/tuist/tuist/blob/main/server/priv/AGENTS.md
  O registro das colisões de migration, escrito para quem vier depois. O arquivo muda toda semana.

- **GoCardless, *Zero-downtime Postgres migrations: the hard parts*** — blog de engenharia · ~10 min de leitura
  https://gocardless.com/blog/zero-downtime-postgres-migrations-the-hard-parts/
  Os 15 segundos fora do ar, a fila de travas explicada e as regras que o time adotou.

## Módulo 3

### 3.1 Arrumar um sistema bagunçado sem quebrar

**Sugerida**

- **Understand Legacy Code** — blog de Nicolas Carlo · índice de artigos
  https://understandlegacycode.com/blog/
  Um artigo curto para cada situação: sem teste, sem tempo, sem quem explique. Vale procurar a sua.

**Citadas na aula**

- **Joel Spolsky, *Things You Should Never Do, Part I*** — Joel on Software, abr/2000 · ~8 min de leitura
  https://www.joelonsoftware.com/2000/04/06/things-you-should-never-do-part-i/
  O argumento clássico contra reescrever do zero, com o caso do Netscape. É opinião forte, boa para discordar em um ponto.

- **Martin Fowler, *Strangler Fig*** — martinfowler.com · ~6 min de leitura
  https://martinfowler.com/bliki/StranglerFigApplication.html
  Como trocar um sistema por partes, com os dois no ar, e por que o código de transição compensa.

- **Fox e Patterson, *Engineering Software as a Service*, cap. 9** — curso CS169A de Berkeley, PDF oficial · consulta
  https://cs169.org/fa26/assets/textbook/09-software-maintenance-legacy-refactoring.pdf
  A definição de legado pela falta de teste e os quatro passos para mudar código assim.

- **Michael Feathers, *Characterization Testing*** — blog do autor, ago/2016 · ~6 min de leitura
  https://michaelfeathers.silvrback.com/characterization-testing
  A receita do teste `x`, passo a passo, e a história do defeito consertado de que os usuários reclamaram.

- **Hyrum Wright, *Hyrum's Law*** — ~3 min de leitura
  https://www.hyrumslaw.com/
  Com usuários suficientes, todo comportamento observável vira dependência de alguém. Uma frase que muda como se olha um defeito antigo.

- **Understand Legacy Code, *Characterization Tests or Approval Tests?*** — Nicolas Carlo · ~6 min de leitura
  https://understandlegacycode.com/blog/characterization-tests-or-approval-tests/
  Os nomes diferentes da mesma ideia, como variar as entradas e o cuidado com o que muda sozinho na saída.

- **Node.js, *Test runner*, seção "Snapshot testing"** — documentação oficial · consulta
  https://nodejs.org/docs/latest-v24.x/api/test.html#snapshot-testing
  A foto guardada pelo próprio Node, sem instalar nada.

- **Marco Tulio Valente, *Engenharia de Software Moderna*, cap. 9 (Refactoring)** — livro aberto, em português · leia a 9.1 e a 9.3, ~15 min
  https://engsoftmoderna.info/cap9.html
  Refatoração oportunista e planejada, e a frase do Kent Beck sobre tornar a mudança fácil primeiro.

- **Google, *Small CLs*** — eng-practices, CC BY 3.0 · vá à seção "Separate Out Refactorings"
  https://google.github.io/eng-practices/review/developer/small-cls.html
  Por que a refatoração vai em PR separado, e os testes antes dela.

- **Martin Fowler, *Legacy Seam*** — martinfowler.com · ~5 min de leitura
  https://martinfowler.com/bliki/LegacySeam.html
  A emenda, com exemplo em TypeScript: mudar o comportamento de um lugar sem editar ali.

- **Trunk Based Development, *Branch by Abstraction*** — ~6 min de leitura
  https://trunkbaseddevelopment.com/branch-by-abstraction/
  Trocar uma peça grande em commits que entram na principal, sem branch longa.

- **Martin Fowler, *Opportunistic Refactoring*** — martinfowler.com · ~5 min de leitura
  https://martinfowler.com/bliki/OpportunisticRefactoring.html
  Arrumar o que você já está tocando, e por que isso concentra o ganho no lugar certo.

- **openstatus, PR 3161** — GitHub · só a descrição
  https://github.com/openstatusHQ/openstatus/pull/3161
  A catraca de verdade: a regra vale para o código novo, e os arquivos antigos ficam marcados um por um.

- **Shopify Engineering, *Refactoring Legacy Code with the Strangler Fig Pattern*** — Adrianna Chang, mar/2020 · ~15 min de leitura
  https://shopify.engineering/refactoring-legacy-code-strangler-fig-pattern
  Os sete passos para tirar uma responsabilidade de uma classe de 3.000 linhas, com o código de cada um.

### 3.2 Seu padrão da casa

**Sugerida**

- **Atlassian Team Playbook, *Working agreements*** — Atlassian · roteiro de reunião
  https://www.atlassian.com/team-playbook/plays/working-agreements
  Para a conversa em que o time aceita o guia: um roteiro pronto, com a pergunta de quando rever o combinado.

- **Sourcegraph, *Developer onboarding*** — Sourcegraph · ~15 min
  https://sourcegraph.com/blog/developer-onboarding
  De onde vem a ideia de a primeira tarefa de quem chega ser consertar a documentação, enquanto a confusão é recente.

- **GDS Way, *README guidance*** — Governo do Reino Unido · ~5 min
  https://gds-way.digital.cabinet-office.gov.uk/manuals/readme-guidance.html
  Um padrão de empresa inteira em uma página, com o conselho de pedir a um colega que teste as instruções.

- **DORA, *Clear and communicated AI stance*** — Google Cloud, CC BY 4.0 · ~10 min
  https://dora.dev/capabilities/clear-and-communicated-ai-stance/
  Para o time que ainda não escreveu o que pode e o que não pode com IA: vira uma página do guia.

**Citadas na aula**

- **Software Engineering at Google, capítulo 8, *Style Guides and Rules*** — O'Reilly, 2020, leitura aberta · bastam "Rules must pull their weight" e "Changing the Rules", ~15 min
  https://abseil.io/resources/swe-book/html/ch08.html
  O custo de cada regra e o que fica de fora de um guia. É também a origem do caso do recuo de dois e de quatro espaços.

- **Software Engineering at Google, capítulo 1** — O'Reilly, 2020, leitura aberta · ~30 min
  https://abseil.io/resources/swe-book/html/ch01.html
  Por que "porque eu mandei" não serve de motivo, e por que uma decisão precisa poder ser revista.

- **GitHub Docs, *Criar um repositório de modelos*** — GitHub, em português · ~3 min
  https://docs.github.com/pt/repositories/creating-and-managing-repositories/creating-a-template-repository
  Onde se marca a caixa, o que é copiado e o aviso de que o histórico do novo não se liga ao original.

- **GitHub Docs, *Creating a repository from a template*** — GitHub · ~3 min
  https://docs.github.com/en/repositories/creating-and-managing-repositories/creating-a-repository-from-a-template
  A diferença entre nascer de um modelo e fazer um fork: um commit só, sem o passado.

- **Watershed, *The day-one ship*** — Watershed · ~5 min
  https://watershed.com/en-gb/inside/the-day-one-ship
  A primeira mudança publicada uma hora e meia depois de ligar o computador, e tudo que precisava estar pronto antes. Relato da própria empresa.

- **Claude Code Docs, *Memory*** — Anthropic · consulta
  https://code.claude.com/docs/en/memory
  Quais arquivos de instrução entram num chat novo: os da pasta, os das pastas de cima e os seus, pessoais. É o que explica clonar fora da trilha.

- **Spotify, *How we use Golden Paths to solve fragmentation in our software ecosystem*** — Spotify Engineering, ago/2020 · ~10 min
  https://engineering.atspotify.com/2020/08/how-we-use-golden-paths-to-solve-fragmentation-in-our-software-ecosystem
  O "desenvolvimento guiado por boato", o caminho opinativo e apoiado, e o que não funcionou na primeira tentativa.
