# Referências, aula 2.4

Formato dos itens: bullet de três linhas, título, link, por que vale. É esse formato
que o `REFERENCIAS.md` da raiz lê. A prosa fora dos bullets é instrução para você,
o tutor, e não chega ao aluno.

O artigo do Fowler sobre eventos é a leitura que mais rende: é dele a separação em quatro
sentidos. Se o aluno estiver tentado a separar tudo, ofereça a conversa de Newman com Fowler.
O texto original do Prime Video está nas referências da 1.2, numa cópia do Internet Archive.

## Citadas

Link solto no parágrafo em que o assunto aparece. Sem convite, sem cerimônia, sem parar a aula.

**marco `imposto-dos-microsservicos`**

- **Microservice Premium** — Martin Fowler, 13/05/2015 · ~3 min
  https://martinfowler.com/bliki/MicroservicePremium.html
  O imposto, com o gráfico que ficou famoso: abaixo de certa complexidade, separar só atrasa.

**marco `decomposicao-incremental`**

- **Strangler Fig pattern** — Azure Architecture Center · ~6 min
  https://learn.microsoft.com/en-us/azure/architecture/patterns/strangler-fig
  As quatro fases desenhadas, os cuidados com a fachada e com o banco, e quando não compensa.

**marco `significados-de-evento`**

- **What do you mean by "Event-Driven"?** — Martin Fowler, 07/02/2017 · ~9 min
  https://martinfowler.com/articles/201701-event-driven.html
  Os quatro sentidos, com o que cada um dá e cobra, inclusive o comando disfarçado de evento.

**marco `coreografia-x-orquestracao`**

- **Choreography pattern** — Azure Architecture Center · ~8 min
  https://learn.microsoft.com/en-us/azure/architecture/patterns/choreography
  A comparação com o orquestrador e os problemas que aparecem quando o fluxo cresce.

**caso real**

- **A deep dive into Cloudflare's September 12, 2025 dashboard and API outage** — Cloudflare · ~8 min
  https://blog.cloudflare.com/deep-dive-into-cloudflares-sept-12-dashboard-and-api-outage/
  A linha do tempo minuto a minuto, com o conserto que piorou e o que mudaram depois.

## Sugeridas

Para quem quer mais. Ofereça uma, conforme o interesse dele.

- **When To Use Microservices (And When Not To!)** — Sam Newman e Martin Fowler, GOTO 2020, vídeo · ~39 min
  https://www.youtube.com/watch?v=GBTdnfD6s5Q&hl=en&persist_hl=1
  Uma conversa franca de quem ajudou a divulgar a ideia sobre quando não usá-la.

- **Monolith Decomposition Patterns** — Sam Newman, GOTO 2019, vídeo · ~44 min
  https://www.youtube.com/watch?v=9I9GdSQ1bbM&hl=en&persist_hl=1
  Como tirar pedaços de um sistema no ar, com atenção à parte difícil, o banco.

- **MonolithFirst** — Martin Fowler, 03/06/2015 · ~4 min
  https://martinfowler.com/bliki/MonolithFirst.html
  O argumento para começar por um programa só, mesmo achando que um dia vai separar.

- **CQRS** — Martin Fowler, 14/07/2011 · ~5 min
  https://martinfowler.com/bliki/CQRS.html
  O que é, e o aviso de que na maioria dos sistemas ele atrapalha mais do que ajuda.
