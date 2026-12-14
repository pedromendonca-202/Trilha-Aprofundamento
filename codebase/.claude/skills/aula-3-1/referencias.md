# Referências, aula 3.1

Formato dos itens: bullet de três linhas, título, link, por que vale. É esse formato
que o `REFERENCIAS.md` da raiz lê. A prosa fora dos bullets é instrução para você,
o tutor, e não chega ao aluno.

Em português, o capítulo 9 do Marco Tulio Valente cobre quando refatorar e por quê. O texto do Feathers é curto, é a origem da receita da foto e vale antes do laboratório.

## Citadas

Link solto no parágrafo em que o assunto aparece. Sem convite, sem cerimônia, sem parar a aula.

**marco `reescrever-ou-arrumar`**

- **Joel Spolsky, *Things You Should Never Do, Part I*** — Joel on Software, abr/2000 · ~8 min de leitura
  https://www.joelonsoftware.com/2000/04/06/things-you-should-never-do-part-i/
  O argumento clássico contra reescrever do zero, com o caso do Netscape. É opinião forte, boa para discordar em um ponto.

- **Martin Fowler, *Strangler Fig*** — martinfowler.com · ~6 min de leitura
  https://martinfowler.com/bliki/StranglerFigApplication.html
  Como trocar um sistema por partes, com os dois no ar, e por que o código de transição compensa.

- **Fox e Patterson, *Engineering Software as a Service*, cap. 9** — curso CS169A de Berkeley, PDF oficial · consulta
  https://cs169.org/fa26/assets/textbook/09-software-maintenance-legacy-refactoring.pdf
  A definição de legado pela falta de teste e os quatro passos para mudar código assim.

**marco `foto-do-comportamento`**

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

**marco `passos-pequenos`**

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

**marco `por-onde-comecar`**

- **Martin Fowler, *Opportunistic Refactoring*** — martinfowler.com · ~5 min de leitura
  https://martinfowler.com/bliki/OpportunisticRefactoring.html
  Arrumar o que você já está tocando, e por que isso concentra o ganho no lugar certo.

- **openstatus, PR 3161** — GitHub · só a descrição
  https://github.com/openstatusHQ/openstatus/pull/3161
  A catraca de verdade: a regra vale para o código novo, e os arquivos antigos ficam marcados um por um.

**caso real**

- **Shopify Engineering, *Refactoring Legacy Code with the Strangler Fig Pattern*** — Adrianna Chang, mar/2020 · ~15 min de leitura
  https://shopify.engineering/refactoring-legacy-code-strangler-fig-pattern
  Os sete passos para tirar uma responsabilidade de uma classe de 3.000 linhas, com o código de cada um.

## Sugeridas

- **Understand Legacy Code** — blog de Nicolas Carlo · índice de artigos
  https://understandlegacycode.com/blog/
  Um artigo curto para cada situação: sem teste, sem tempo, sem quem explique. Vale procurar a sua.
