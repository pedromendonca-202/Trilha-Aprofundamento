# Referências, aula 1.3

Formato dos itens: bullet de três linhas, título, link, por que vale. É esse formato
que o `REFERENCIAS.md` da raiz lê. A prosa fora dos bullets é instrução para você,
o tutor, e não chega ao aluno.

Em português há os textos do Marco Tulio Valente, sobre linguagem ubíqua e sobre código duplicado,
morto e comentado. Em inglês, o mais útil e curto é o de Sandi Metz sobre a abstração errada.

## Citadas

Link solto no parágrafo em que o assunto aparece. Sem convite, sem parar a aula.

**marco `um-nome-por-coisa`**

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

**marco `repeticao`**

- **Sandi Metz, *The Wrong Abstraction*** — sandimetz.com, jan/2016 · ~5 min
  https://sandimetz.com/blog/2016/1/20/the-wrong-abstraction
  Como a função juntada por semelhança ganha um parâmetro por pedido, e por que a saída mais rápida é copiar de volta e recomeçar.

- **Titus Winters e outros, *Software Engineering at Google*, capítulo 12** — O'Reilly, 2020, leitura aberta · 5 min a parte "DAMP, Not DRY"
  https://abseil.io/resources/swe-book/html/ch12.html
  O lugar onde repetir é bom: em teste, o caso claro vale mais que a linha poupada.

- **openstatus, `packages/assertions`** — GitHub, código real (AGPL-3.0: olhar, e não copiar) · 2 min
  https://github.com/openstatusHQ/openstatus/tree/main/packages/assertions
  A mesma regra em Go e em TypeScript, vigiada por `parity-cases.json`: os casos que as duas versões têm de acertar.

**marco `morto-e-porque`**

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

**marco `decisao-de-nomes`**

- **Claude Code, *Melhores práticas*, a parte "Mantenha o CLAUDE.md curto"** — documentação oficial, em português · 5 min
  https://code.claude.com/docs/pt/best-practices
  De onde vem o conselho de apontar um exemplo a seguir, de avisar do padrão velho que não se deve copiar e da pasta que só parece sem uso.

- **CodeRabbit, *State of AI vs Human Code Generation Report*** — dez/2025 · 5 min
  https://www.coderabbit.ai/blog/state-of-ai-vs-human-code-generation-report
  A fonte do "quase duas vezes mais" em nomes inconsistentes. A autoria foi inferida e a empresa vende revisão: leia o método antes do número.

- **Google TypeScript Style Guide, "Exports" e "Identifiers"** — Google, CC BY 3.0 · consulta
  https://google.github.io/styleguide/tsguide.html
  Por que não usar `export default` e quais abreviações ninguém de fora entende. Exemplos curtos do certo e do errado.

## Caso real

- **GOV.UK, RFC 63, *Naming new apps and gems*** — GitHub, abr/2017 · 3 min
  https://github.com/alphagov/govuk-rfcs/blob/main/rfc-063-naming-new-apps-gems-on-gov-uk.md
  A regra de nomes do time, com a coluna dos que não ficaram bons. O `rummager` está nela.

- **alphagov/search-api, PR 1532** — GitHub, mai/2019 · 1 min
  https://github.com/alphagov/search-api/pull/1532
  O "primeiro passo" para tirar o nome velho do código, dois anos depois da regra.

## Sugeridas

- **MIT 6.102, *Code Review*** — MIT, 2026 · ~20 min
  https://web.mit.edu/6.102/www/sp26/classes/03-code-review/
  Repetição, número mágico, nome e comentário num exercício só, a função `dayOfYear`. Responda às perguntas do texto com o agente fechado.

- **John Ousterhout e Robert Martin, *A Philosophy of Software Design vs Clean Code*** — GitHub, conversa por escrito · ~15 min a parte de comentários
  https://github.com/johnousterhout/aposd-vs-clean-code
  Quanto comentar, discutido por dois autores que discordam de verdade, com o mesmo trecho de código reescrito pelos dois.

- **Martin Fowler, *Parallel Change*** — martinfowler.com · 3 min
  https://martinfowler.com/bliki/ParallelChange.html
  Para o nome que já saiu do código: o velho e o novo convivem por um tempo, em três passos. Prepara a 2.5.
