# Referências, aula 1.2

Formato dos itens: bullet de três linhas, título, link, por que vale. É esse formato
que o `REFERENCIAS.md` da raiz lê. A prosa fora dos bullets é instrução para você,
o tutor, e não chega ao aluno.

A melhor leitura para quem quer o princípio é a seção 5.3 do livro do Marco Tulio Valente, em
português e aberto: conta o artigo de Parnas com exemplo. O resto é em inglês e serve colado ao
marco. Os projetos abertos são para olhar uma pasta, e não para ler inteiros.

## Citadas

Link solto no parágrafo em que o assunto aparece. Sem convite, sem parar a aula.

**marco `o-que-muda-junto`**

- **Marco Tulio Valente, *Engenharia de Software Moderna*, capítulo 5** — livro aberto, em português · ~15 min as seções 5.3 e 5.4
  https://engsoftmoderna.info/cap5.html
  Ocultamento de informação e coesão, com exemplo: a peça esconde uma decisão sujeita a mudança e tem um motivo só para ser modificada.

- **David Parnas, *On the Criteria To Be Used in Decomposing Systems into Modules*** — Communications of the ACM, dez/1972 · 6 páginas
  https://wstomv.win.tue.nl/edu/2ip30/references/criteria_for_modularization.pdf
  O artigo dos dois cortes. A página que importa é a da seção "Changeability": trocar a forma de guardar mexe em todas as peças de um, e em uma do outro.

- **John Ousterhout, notas de aula *Modular Design*** — CS 190, Stanford, inverno de 2019 · ~8 min
  https://web.stanford.edu/~ouster/cgi-bin/cs190-winter19/lecture.php?topic=modularDesign
  Módulo fundo e módulo raso, a parte da interface que não aparece no tipo e a "decomposição temporal". Está em tópicos; leia até "Information Hiding".

**marco `por-assunto`**

- **Martin Fowler, *Presentation Domain Data Layering*** — martinfowler.com, ago/2015 · ~5 min
  https://martinfowler.com/bliki/PresentationDomainDataLayering.html
  Por que separar tela, regra e dados, e por que essa divisão deixa de servir como primeiro nível quando o sistema cresce.

- **The GDS Way, *Using Node.js at GDS*** — governo britânico · 2 min, a seção "Project directory structure"
  https://gds-way.digital.cabinet-office.gov.uk/manuals/programming-languages/nodejs/
  A regra em uma frase, com a árvore de pastas ao lado: funcionalidade primeiro, teste junto, nada de lógica no `index`.

- **Next.js, *Project structure*** — documentação oficial · consulta
  https://nextjs.org/docs/app/getting-started/project-structure
  O que `app/` exige e o que fica por sua conta. A própria página diz que o Next.js não tem opinião sobre onde moram os outros arquivos.

**marco `quem-importa-quem`**

- **bulletproof-react, *Project Structure*** — GitHub, MIT · ~5 min
  https://github.com/alan2207/bulletproof-react/blob/master/docs/project-structure.md
  A versão mais dura da regra das setas: partilhado, depois assunto, depois página, sem um assunto importar de outro, e a configuração do linter que cobra isso.

**marco `dividir-ou-deixar`**

- **Excalidraw, PR 12918, *move the context menu logic out of App.tsx*** — GitHub, dez/2026 · 3 min a descrição
  https://github.com/excalidraw/excalidraw/pull/12918
  Como se tira um assunto de um arquivo enorme: o que foi movido, o que não foi só mover e os testes que faltavam.

- **Xu, Subramanian e Karthik, *AI Agent Pull Requests on GitHub: Frequency, Structure, and Merge Conflict Rates*** — arXiv, jul/2026 · consulta
  https://arxiv.org/html/2607.04697
  A fonte dos números de conflito entre PRs de agentes. São projetos abertos, e só o conflito de texto foi medido.

- **Google, *Small CLs*** — eng-practices, CC BY 3.0 · 2 min a parte "Separate Out Refactorings"
  https://google.github.io/eng-practices/review/developer/small-cls.html
  Mover e mudar em pedidos separados, dito por quem revisa muito código.

## Laboratório

- **Git, *git merge-tree*** — documentação oficial · consulta
  https://git-scm.com/docs/git-merge-tree
  O comando que simula a junção de dois ramos sem tocar na pasta. O modo usado aqui é o `--write-tree`.

- **openstatus, o módulo `status-report`** — GitHub, código real (AGPL-3.0: olhar, e não copiar) · 3 min
  https://github.com/openstatusHQ/openstatus/tree/main/packages/services/src/status-report
  Um assunto com porta: um arquivo por ação, `internal.ts` para o que é de casa e `index.ts` como única entrada.

## Sugeridas

Um item longo por semana. O texto de Ousterhout e Martin é a melhor escolha para quem discordou de você no último marco.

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
