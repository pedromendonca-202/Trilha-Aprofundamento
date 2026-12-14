# Referências, aula 1.5

Formato dos itens: bullet de três linhas, título, link, por que vale. É esse formato
que o `REFERENCIAS.md` da raiz lê. A prosa fora dos bullets é instrução para você,
o tutor, e não chega ao aluno.

Em português há o processo de decisão da AWS (tradução automática, mas legível) e a página do
Claude Code. O melhor custo por minuto é a página de boas práticas do Google: cinco minutos, e
cabe no meio da aula.

## Citadas

Link solto no parágrafo em que o assunto aparece. Sem convite, sem parar a aula.

**marco `um-leitor-uma-pergunta`**

- **The GDS Way, *Writing READMEs*** — governo britânico, revisto em jul/2026 · 3 min
  https://gds-way.digital.cabinet-office.gov.uk/manuals/readme-guidance.html
  As quatro coisas que o leitor espera de um README, o aviso contra "é só" e o conselho de testar as instruções antes de publicar.

- **matklad, *ARCHITECTURE.md*** — blog do autor, fev/2021 · 5 min
  https://matklad.github.io/2021/02/06/ARCHITECTURE.md.html
  O desenho do sistema como mapa curto: onde fica o que faz X, o que é proibido, e por que revê-lo só algumas vezes por ano. É daqui a estimativa das dez vezes.

**marco `documento-que-mente`**

- **Titus Winters e outros, *Software Engineering at Google*, capítulo 10: Documentation** — O'Reilly, 2020, leitura aberta · ~30 min
  https://abseil.io/resources/swe-book/html/ch10.html
  A história da wiki sem donos, com os sete a dez documentos sobre o mesmo sistema, e o que mudou quando a documentação foi para junto do código.

- **Documenso, `ARCHITECTURE.md`** — repositório aberto, no estado lido em dezembro de 2026 · consulta
  https://github.com/documenso/documenso/blob/4275507de3401e3059df2bde9cb1c408d4a7ae1c/ARCHITECTURE.md
  Um bom documento com uma mentira dentro: a tabela diz React 18, e o `package.json` do mesmo commit pede o 19.

**marco `registrar-a-decisao`**

- **Michael Nygard, *Documenting Architecture Decisions*** — Cognitect, nov/2011 · 5 min
  https://www.cognitect.com/blog/2011/11/15/documenting-architecture-decisions
  O texto que deu origem ao formato, escrito ele mesmo como um registro de decisão. Daqui vem "aceitar às cegas ou mudar às cegas".

- **Martin Fowler, *Architecture Decision Record*** — martinfowler.com, mar/2026 · 4 min
  https://martinfowler.com/bliki/ArchitectureDecisionRecord.html
  Versão atual e curta: o que entra, por que não se edita uma decisão aceita e o que faria rever.

- **MADR, *Markdown Any Decision Records*** — adr.github.io · consulta
  https://adr.github.io/madr/
  Modelos prontos em Markdown, do mínimo ao completo, para quem não quer inventar os títulos.

**marco `claude-md-do-time`**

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

## Sugeridas

Pela regra do relógio: a primeira é curta e cabe colada ao marco `documento-que-mente`. As outras são para depois; ofereça uma só.

- **Google, *Documentation Best Practices*** — guia de estilo aberto, em inglês · 5 min
  https://google.github.io/styleguide/docguide/best_practices.html
  Documentação mínima que se mantém, mudar o documento junto com o código e apagar o que morreu. É a aula em uma página.

- **AWS, *Processo de ADR*** — orientação prescritiva, em português (tradução automática) · 8 min
  https://docs.aws.amazon.com/pt_br/prescriptive-guidance/latest/architectural-decision-records/adr-process.html
  Como uma decisão nasce, é revista, aceita e substituída, com desenhos. É o processo de uma empresa grande: copie as etapas, não as reuniões.

- **Diátaxis** — diataxis.fr, em inglês · 10 min a introdução
  https://diataxis.fr/
  A mesma ideia de "uma pergunta por documento" levada adiante: aprender, resolver, consultar e entender são quatro textos diferentes.
