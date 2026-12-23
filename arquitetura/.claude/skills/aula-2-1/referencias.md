# Referências, aula 2.1

Formato dos itens: bullet de três linhas, título, link, por que vale. É esse formato
que o `REFERENCIAS.md` da raiz lê. A prosa fora dos bullets é instrução para você,
o tutor, e não chega ao aluno.

Se ele for ler uma coisa só, é o texto da Segment. A palestra do Ousterhout é a melhor
porta para complexidade e módulo profundo, e a primeira metade basta. O vocabulário de
força, distância e volatilidade é do Khononov: ele usa quatro degraus de força, e os
nomes em português são tradução nossa.

## Citadas

Link solto no parágrafo em que o assunto aparece. Sem convite, sem cerimônia, sem parar a aula.

**marco `complexidade`**

- **A Philosophy of Software Design** — John Ousterhout, Talks at Google, 2018, vídeo · ~62 min
  https://www.youtube.com/watch?v=bmSAYlu0NcY&hl=en&persist_hl=1
  O autor da ideia explicando complexidade e módulo profundo. A primeira meia hora cobre os dois primeiros marcos.

**marco `modulo-profundo`**

- **CS 190, Modular Design** — John Ousterhout, Stanford, notas de aula · ~8 min
  https://web.stanford.edu/~ouster/cgi-bin/cs190-winter18/lecture.php?topic=modularDesign
  As notas curtas da disciplina: o que conta como interface, inclusive a parte que não se escreve em tipo, e por que muitas classes pequenas pioram.

**marco `tipos-de-acoplamento`**

- **Integration Strength** — Vlad Khononov, coupling.dev · ~8 min
  https://coupling.dev/posts/dimensions-of-coupling/integration-strength/
  Os quatro degraus do que uma parte sabe da outra, do contrato à invasão, cada um com exemplo.

**marco `acoplamento-balanceado`**

- **Balance** — Vlad Khononov, coupling.dev · ~6 min
  https://coupling.dev/posts/core-concepts/balance/
  A conta com força, distância e volatilidade, inclusive por que não vale consertar o que não muda.

**caso real**

- **Goodbye Microservices: From 100s of problem children to 1 superstar** — Alexandra Noonan, Segment, 10/07/2018 · ~12 min
  https://www.twilio.com/en-us/blog/developers/best-practices/goodbye-microservices
  A ida e a volta contadas por quem fez, com o que melhorou e o que piorou.

## Sugeridas

Para quem quer mais. Ofereça uma, conforme o interesse dele.

- **Balancing Coupling in Software Design** — Vlad Khononov, DDD Europe 2023, vídeo · ~51 min
  https://www.youtube.com/watch?v=KTy4rqgPOjg&hl=en&persist_hl=1
  A palestra que monta a régua da aula inteira, para quem prefere ouvir.

- **Lesson 211, Architectural Modularity** — Mark Richards, vídeo · ~8 min
  https://www.youtube.com/watch?v=DApenk3-0Gc&hl=en&persist_hl=1
  Oito minutos sobre modularidade como qualidade do sistema, e não como organização de pastas.

- **Lesson 138, sobre quantum arquitetural** — Mark Richards, 09/05/2022 · ~10 min
  https://www.developertoarchitect.com/lessons/lesson138.html
  Como dois quanta viram um: recurso dividido ou chamada que espera a resposta.

- **Connascence** — connascence.io, guia de referência · ~10 min
  https://connascence.io/
  O vocabulário fino do acoplamento, tipo por tipo, com exemplo de código e o caminho para enfraquecer cada um.
