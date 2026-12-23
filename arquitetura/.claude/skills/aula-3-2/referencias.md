# Referências, aula 3.2

Formato dos itens: bullet de três linhas, título, link, por que vale. É esse formato
que o `REFERENCIAS.md` da raiz lê. A prosa fora dos bullets é instrução para você,
o tutor, e não chega ao aluno.

Se ele for abrir uma coisa só, é o relato da CircleCI: curto, e com a história do rollback
que não voltou. As regras do Google e da Zalando são para consulta, com uma mudança na mão.
Versões de ferramenta (OpenAPI 3.2.1, Spectral 6.17, oasdiff 1.46) foram conferidas em
22 e 23/12/2026.

## Citadas

Link solto no parágrafo em que o assunto aparece. Sem convite, sem cerimônia, sem parar a aula.

**marco `contrato-primeiro`**

- **RFC 9457, *Problem Details for HTTP APIs*** — IETF, 2023 · 15 min de leitura
  https://www.rfc-editor.org/rfc/rfc9457.html
  O formato padrão de erro, e a regra de que o programa decide pelo `type`, e não pelo texto.
- **CloudEvents** — CNCF · consulta
  https://github.com/cloudevents/spec
  O envelope de evento. O guia introdutório do repositório explica onde vai a versão do seu esquema.

**marco `compatibilidade`**

- **AIP-180, *Backwards compatibility*** — Google · 10 min de leitura
  https://google.aip.dev/180
  A lista do que quebra e do que não quebra, com o motivo. Boa para resolver discussão.
- **RESTful API and Event Guidelines** — Zalando · consulta
  https://github.com/zalando/restful-api-guidelines
  Regras com MUST e SHOULD para API e evento, incluindo como aposentar. Compare com as do Google onde discordam.

**marco `versionamento`**

- **APIs as infrastructure: future-proofing Stripe with versioning** — Brandur Leach, Stripe, 2017 · 10 min de leitura
  https://stripe.com/blog/api-versioning
  Versão por data, fixada na conta, e as funções que traduzem a resposta para trás.

**marco `compatibilidade-no-ci`**

- **oasdiff, *Breaking changes*** — projeto oasdiff, Apache-2.0 · consulta
  https://github.com/oasdiff/oasdiff/blob/main/docs/BREAKING-CHANGES.md
  A ferramenta que compara dois contratos, com os níveis de gravidade e como usar no CI.
- **What is Pact good for?** — Pact · 4 min de leitura
  https://docs.pact.io/getting_started/what_is_pact_good_for
  Quando o teste orientado ao consumidor ajuda e quando não serve, dito por quem faz a ferramenta.

**marco `esquema-e-contrato` e caso real**

- **Incident Report: November 8, 2021** — CircleCI, 2021 · 5 min de leitura
  https://discuss.circleci.com/t/incident-report-november-8-2021-jobs-stuck-in-a-not-running-state/41890
  Um campo muda de tipo, e o rollback encontra dado que não sabe ler.
- **Ensuring rollback safety during deployments** — Sandeep Pokkunuri, Amazon, 2019 · 15 min de leitura
  https://builder.aws.com/content/3F04j2yRAAMBuPSPs50xwXZqg01/ensuring-rollback-safety-during-deployments
  Preparar e ativar: as duas publicações que mantêm a volta possível.

## Sugeridas

Pela regra do relógio: curto, até uns cinco minutos ou trecho recortado, pode pausar a aula colado ao marco; longo, um só, no fechamento.

- **API Design in System Design Interviews** — Hello Interview, 2025 · 29 min · em inglês
  https://www.youtube.com/watch?v=DQ57zYedMdQ&hl=en&persist_hl=1
  Recursos, paginação e versão desenhados em voz alta. Para o fechamento, com o caderno aberto ao lado.
