# Referências da trilha

Tudo aqui é opcional. A aula se sustenta sozinha: isto é para quem quer ir além, na hora ou depois. Você também pode pedir ao Claude, na sala: `/referencias`.

As **sugeridas** são o que o tutor oferece abrir ao lado durante a aula, cada uma no seu momento; se você for ver só uma coisa de uma aula, é uma delas. As **citadas** são a fonte do que foi dito na aula.

> Arquivo gerado por `node .claude/scripts/trilha.js dev referencias`. Para mudar algo, edite o `referencias.md` da aula e gere de novo.

## Módulo 0

### 0.1 Como funciona a trilha

**Sugerida**

- **GitHub Docs, *Olá, Mundo*** — GitHub, em português · 10 min
  https://docs.github.com/pt/get-started/using-github/hello-world
  Só para quem nunca fez commit, branch e pull request: a trilha supõe que você já fez, e este é o caminho mais curto.

**Citadas na aula**

- **Anthropic, *Models, usage, and limits in Claude Code*** — Central de Ajuda do Claude · 10 min de leitura
  https://support.claude.com/en/articles/14552983-models-usage-and-limits-in-claude-code
  Em que modelo você está, como trocar, e o que fazer quando o limite do plano bate.

- **Anthropic, *Commands*** — documentação do Claude Code · consulta
  https://code.claude.com/docs/en/commands
  A lista oficial dos comandos. É aqui que se confere quando um comando que você viu num vídeo antigo não existe mais.

- **Node.js, *Baixe o Node.js*** — site oficial, em português · consulta
  https://nodejs.org/pt-br/download
  A versão LTS do Node, para quando o `node --version` mostrar uma versão antiga ou nenhuma.

- **Git, *Install*** — site oficial · consulta
  https://git-scm.com/install/
  O instalador do Git para Windows, macOS e Linux.

## Módulo 1

### 1.1 Nivelamento: o caminho de uma requisição

**Sugerida**

- **Martin Kleppmann, *Distributed Systems 1.3: RPC*** — YouTube, Universidade de Cambridge, out/2020 · 19:45
  https://www.youtube.com/watch?v=S2osKiqQG9s&hl=en&persist_hl=1
  Um pagamento on-line que fica sem resposta, por um dos melhores professores do assunto. Marco `falha-parcial`. Em inglês, com legenda; bom para ver depois da aula.

- **CS50, *CS50W Lecture 8: Scalability and Security*** — YouTube, Harvard, jun/2021 · 1:27:46
  https://www.youtube.com/watch?v=6PWTxRGh_dk&hl=en&persist_hl=1
  Para quem quer uma aula longa sobre o que há atrás de um site. A primeira metade basta: várias máquinas, cópias do banco e cache.

**Citadas na aula**

- **Supabase Docs, *Row Level Security*** — Supabase · 15 min de leitura
  https://supabase.com/docs/guides/database/postgres/row-level-security
  A regra por linha, a diferença entre permissão na tabela e política, e por que uma view fura a proteção. É a fonte do checklist mínimo.

- **Supabase Docs, *API keys*** — Supabase · 5 min de leitura
  https://supabase.com/docs/guides/getting-started/api-keys
  O que a chave publicável e a secreta alcançam. As antigas `anon` e `service_role` saem de uso no começo de 2027.

- **Vercel Docs, *Fluid compute*** — Vercel, atualizado em 19/11/2026 · consulta, a seção "Isolation boundaries and global state"
  https://vercel.com/docs/fluid-compute
  Vários pedidos dividem a mesma cópia da função e a mesma memória: a causa do defeito do exemplo.

- **Donne Martin, *system-design-primer*, "Latency numbers every programmer should know"** — GitHub, CC BY 4.0 · 3 min a tabela
  https://github.com/donnemartin/system-design-primer#latency-numbers-every-programmer-should-know
  A lista clássica, da memória à volta entre continentes. É antiga, e as proporções continuam boas.

- **CloudPing, *AWS Latency Monitoring*** — cloudping.co · consulta
  https://www.cloudping.co/
  A mediana medida entre cada par de regiões da AWS, atualizada todo dia. Procure `sa-east-1` (São Paulo) e `us-east-1` (Virgínia).

- **Vercel Docs, *Configuring regions for Vercel Functions*** — Vercel, atualizado em 16/12/2026 · 5 min de leitura
  https://vercel.com/docs/functions/configuring-functions/region
  Onde a sua função roda hoje, como trocar, e a recomendação de ficar perto do banco. São Paulo é `gru1`.

- **Artificial Analysis, *Claude Haiku 5.5*** — medição independente · consulta
  https://artificialanalysis.ai/models/releases/claude-haiku-5-5
  Quanto um modelo rápido demora para começar a responder, em cada nível de esforço.

- **Jacob Gabrielson, *Challenges with distributed systems*** — Amazon Builders' Library, dez/2019 · 20 min de leitura
  https://builder.aws.com/content/3F08f7GPFiZMCgXD8gny6OjxR0Z/challenges-with-distributed-systems
  Uma ida e volta aberta em oito passos, cada um com o próprio jeito de falhar, e o erro que ninguém sabe classificar: o desconhecido.

- **Matt Palmer, *Statement on CVE-2025-48757*** — blog do autor, mai/2025 · 5 min de leitura
  https://mattpalmer.io/posts/statement-on-CVE-2025-48757/
  Os números e a linha do tempo do caso Lovable, por quem o relatou.

### 1.2 O que é arquitetura (e por que tudo é trade-off)

**Sugerida**

- **Mark Richards, *Lesson 145: Analyzing Tradeoffs*** — YouTube, set/2022 · 7:54
  https://www.youtube.com/watch?v=lfIvJF1ia6M&hl=en&persist_hl=1
  Uma escolha comum analisada do começo ao fim. Curto; cabe antes do marco `analise-de-tradeoff`. Em inglês, com legenda.

- **Mark Richards, *Lesson 167: Architecture vs Design*** — YouTube, ago/2023 · 12:09
  https://www.youtube.com/watch?v=0tEBv2kAuNY&hl=en&persist_hl=1
  Por que arquitetura e design são uma régua, e não duas caixas. Marco `definicao`, ou depois da aula.

**Citadas na aula**

- **Martin Fowler, *Who Needs an Architect?*** — IEEE Software, jul/2003 · 3 páginas
  https://martinfowler.com/ieeeSoftware/whoNeedsArchitect.pdf
  De onde vem "arquitetura é o que as pessoas percebem como difícil de mudar", e a ideia de que o bom arquiteto trabalha para ter menos disso.

- **Prime Video Tech, *Scaling up the Prime Video audio/video monitoring service and reducing costs by 90%*** — mar/2023, cópia do Internet Archive · 8 min de leitura
  https://web.archive.org/web/20240104065626/https://www.primevideotech.com/video-streaming/scaling-up-the-prime-video-audio-video-monitoring-service-and-reducing-costs-by-90
  O caso real, por quem fez: por que a primeira versão era boa, onde ela travou e o que a segunda perdeu.

- **Mark Richards e Neal Ford, *Fundamentals of Software Architecture*, 2ª edição** — O'Reilly, 2025 · livro, página do autor
  https://nealford.com/books/SAF2e.html
  O livro das leis da arquitetura. Se for ler só dois capítulos, o 1 e o 2.

- **Jeff Bezos, *Carta aos acionistas de 2015*** — Amazon · 5 min, o trecho "one-way doors"
  https://s2.q4cdn.com/299287126/files/doc_financials/annual/2015-Letter-to-Shareholders.PDF
  Portas de mão única e de mão dupla, e o que acontece com quem trata todas como mão única.

- **Jeff Atwood, *The Last Responsible Moment*** — Coding Horror, out/2006 · 4 min de leitura
  https://blog.codinghorror.com/the-last-responsible-moment/
  Até quando adiar: o ponto em que não decidir já elimina uma alternativa importante.

- **Microsoft, *Estilos de arquitetura*** — Azure Architecture Center, em português · 10 min de leitura
  https://learn.microsoft.com/pt-br/azure/architecture/guide/architecture-styles/
  Estilo como conjunto de restrições, com o que cada um dá e cobra. Leia a seção das restrições; os nomes dos estilos voltam no módulo 2.

- **AWS, *Well-Architected Framework*, seção sobre a prática de arquitetura** — atualizado em 16/11/2026 · 5 min de leitura
  https://docs.aws.amazon.com/wellarchitected/latest/framework/welcome.html
  Do arquiteto central para os times: práticas que orientam e mecanismos que conferem.

- **Anthropic, *How Claude remembers your project*** — documentação do Claude Code · consulta
  https://code.claude.com/docs/en/memory
  O que o `CLAUDE.md` é e o que não é: contexto que o agente lê, e não regra imposta.

### 1.3 Requisitos e atributos de qualidade mensuráveis

**Sugerida**

- **Mark Richards, *Lesson 188: Identifying Architectural Characteristics*** — YouTube, jun/2024 · 9:44
  https://www.youtube.com/watch?v=j11MWnz2vYQ&hl=en&persist_hl=1
  Como sair do pedido do cliente e chegar às poucas características que importam. Marco `identificar-e-priorizar`. Em inglês, com legenda.

**Citadas na aula**

- **arc42, *ISO/IEC 25010*** — quality.arc42.org · consulta
  https://quality.arc42.org/standards/iso-25010
  As nove características da versão de 2023, com o que cada uma quer dizer. Use para achar o que faltou, e não como formulário.

- **arc42, *Section 10: Quality requirements*** — docs.arc42.org · 5 min de leitura
  https://docs.arc42.org/section-10/
  As partes de um cenário, na forma curta e na longa, e a regra: específico e mensurável.

- **AWS, *REL13-BP01: definir os objetivos de recuperação*** — Well-Architected, em português · 8 min de leitura
  https://docs.aws.amazon.com/pt_br/wellarchitected/latest/framework/rel_planning_for_recovery_objective_defined_recovery.html
  RPO e RTO definidos, com as perguntas a fazer ao cliente para chegar aos dois números.

- **Supabase Docs, *Database Backups*** — Supabase · 8 min de leitura
  https://supabase.com/docs/guides/platform/backups
  O que cada plano guarda, por quantos dias, e quanto custa voltar a um minuto exato. Repare que a volta é do projeto inteiro.

- **Atlassian, *Post-Incident Review on the April 2022 outage*** — abr/2022 · 20 min de leitura
  https://www.atlassian.com/blog/atlassian-engineering/post-incident-review-april-2022-outage
  O caso real contado por quem viveu, com a linha do tempo e o motivo de a volta ter demorado até 14 dias.

- **Google, *Site Reliability Engineering*, cap. 4: Service Level Objectives** — CC BY-NC-ND 4.0 · 25 min de leitura
  https://sre.google/sre-book/service-level-objectives/
  Indicador, objetivo e contrato, por que percentil e não média, e como escolher poucos objetivos.

- **Werner Vogels, *The Frugal Architect*** — as sete leis · 10 min de leitura
  https://thefrugalarchitect.com/laws/
  Custo como requisito, ao lado de segurança e disponibilidade. As leis 1, 2 e 4 são as desta aula.

- **Anthropic, *Pricing*** — documentação da API do Claude · consulta
  https://platform.claude.com/docs/en/about-claude/pricing
  Os preços por milhão de tokens usados na conta, e os descontos de cache e de lote que ela não usou.

### 1.4 Registrar e desenhar: ADR e C4

**Sugerida**

- **Simon Brown, *The C4 Model for Software Architecture*** — YouTube, Agile on the Beach 2019 · 35:33
  https://www.youtube.com/watch?v=x2-rSnhpw0g&hl=en&persist_hl=1
  O autor mostrando desenhos ruins de verdade e consertando. Depois da aula, antes da fluência. Em inglês, com legenda.

- **Mark Richards, *Lesson 168: ADRs and Architecture Stories*** — YouTube, ago/2023 · 10:13
  https://www.youtube.com/watch?v=DGUv_bgLmXo&hl=en&persist_hl=1
  Como a decisão escrita vira trabalho a fazer. Marco `quando-escrever`. Em inglês, com legenda.

**Citadas na aula**

- **Michael Nygard, *Documenting Architecture Decisions*** — Cognitect, nov/2011 · 5 min de leitura
  https://cognitect.com/blog/2011/11/15/documenting-architecture-decisions
  A origem do ADR, e as duas saídas ruins de quem encontra uma decisão sem motivo: aceitar às cegas ou mudar às cegas.

- **MADR, *Markdown Architectural Decision Records*** — versão 4.0.0, set/2024 · consulta
  https://github.com/adr/madr
  O modelo usado na aula, na forma curta e na completa. Copie o curto.

- **Microsoft, *Registro de decisão de arquitetura*** — Azure Well-Architected, em português · 6 min de leitura
  https://learn.microsoft.com/pt-br/azure/well-architected/architect-role/architecture-decision-record
  Por que o registro só recebe acréscimo, o grau de confiança e como começar num sistema que já existe.

- **GitHub, *October 21 post-incident analysis*** — out/2018 · 12 min de leitura
  https://blog.github.com/news-insights/company-news/oct21-post-incident-analysis/
  O caso real: 43 segundos de rede cortada, um dia de serviço degradado e uma decisão tomada com o incidente em andamento.

- **Simon Brown, *The C4 model*** — c4model.com, página dos diagramas · 10 min de leitura
  https://c4model.com/diagrams
  Os quatro níveis e os de apoio, e a recomendação: para a maioria dos times, contexto e contêiner bastam.

- **Simon Brown, *Notation*** — c4model.com · 5 min de leitura
  https://c4model.com/diagrams/notation
  O que todo diagrama precisa ter para ser lido sem o autor: título, legenda, tecnologia e seta com verbo.

- **GitHub Docs, *Criando diagramas*** — GitHub, em português · consulta
  https://docs.github.com/pt/get-started/writing-on-github/working-with-advanced-formatting/creating-diagrams
  Como pôr Mermaid num arquivo Markdown, numa issue ou num PR, e ver o desenho aparecer.

- **Simon Brown, *Risk-storming*** — riskstorming.com · 5 min de leitura
  https://riskstorming.com/
  Os quatro passos, com a identificação em silêncio e a conta de chance vezes estrago.

## Módulo 2

### 2.1 Complexidade, acoplamento e coesão

**Sugerida**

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

**Citadas na aula**

- **A Philosophy of Software Design** — John Ousterhout, Talks at Google, 2018, vídeo · ~62 min
  https://www.youtube.com/watch?v=bmSAYlu0NcY&hl=en&persist_hl=1
  O autor da ideia explicando complexidade e módulo profundo. A primeira meia hora cobre os dois primeiros marcos.

- **CS 190, Modular Design** — John Ousterhout, Stanford, notas de aula · ~8 min
  https://web.stanford.edu/~ouster/cgi-bin/cs190-winter18/lecture.php?topic=modularDesign
  As notas curtas da disciplina: o que conta como interface, inclusive a parte que não se escreve em tipo, e por que muitas classes pequenas pioram.

- **Integration Strength** — Vlad Khononov, coupling.dev · ~8 min
  https://coupling.dev/posts/dimensions-of-coupling/integration-strength/
  Os quatro degraus do que uma parte sabe da outra, do contrato à invasão, cada um com exemplo.

- **Balance** — Vlad Khononov, coupling.dev · ~6 min
  https://coupling.dev/posts/core-concepts/balance/
  A conta com força, distância e volatilidade, inclusive por que não vale consertar o que não muda.

- **Goodbye Microservices: From 100s of problem children to 1 superstar** — Alexandra Noonan, Segment, 10/07/2018 · ~12 min
  https://www.twilio.com/en-us/blog/developers/best-practices/goodbye-microservices
  A ida e a volta contadas por quem fez, com o que melhorou e o que piorou.

### 2.2 DDD essencial: domínio, contextos e fronteiras

**Sugerida**

- **Bounded Contexts** — Eric Evans, DDD Europe 2020, vídeo · ~34 min
  https://www.youtube.com/watch?v=am-HXycfalo&hl=en&persist_hl=1
  O autor do DDD falando só deste conceito, para quem quer ouvir da fonte.

- **DDD Starter Modelling Process** — DDD Crew · ~15 min
  https://github.com/ddd-crew/ddd-starter-modelling-process
  Os oito passos para quem vai começar um projeto grande, com a ferramenta de cada um.

- **Conway's Law** — Martin Fowler, 20/10/2022 · ~8 min
  https://martinfowler.com/bliki/ConwaysLaw.html
  Por que o desenho do sistema acaba igual ao desenho da equipe, e o que fazer com isso.

**Citadas na aula**

- **Supabase, Self-Hosting** — documentação oficial · ~5 min
  https://supabase.com/docs/guides/self-hosting
  O que muda, e o que você perde, ao hospedar o Supabase por conta própria. É a porta de saída dele, dita por ele.

- **Next.js, Deploying** — documentação oficial, 06/08/2026 · ~4 min
  https://nextjs.org/docs/app/getting-started/deploying
  A tabela do que funciona fora da Vercel: servidor Node e Docker têm todos os recursos.

- **BoundedContext** — Martin Fowler, 15/01/2014 · ~4 min
  https://martinfowler.com/bliki/BoundedContext.html
  Curto e claro, com o exemplo da mesma palavra em departamentos diferentes de uma empresa de energia.

- **Context Mapping, em português** — DDD Crew, cartão de padrões · ~10 min
  https://github.com/ddd-crew/context-mapping/blob/master/translations/pt-br/README.md
  Os nove padrões, com desenho e definição. Serve de cola na hora de fazer o mapa.

- **Anti-corruption Layer pattern** — Azure Architecture Center · ~5 min
  https://learn.microsoft.com/en-us/azure/architecture/patterns/anti-corruption-layer
  O padrão com os custos dele, inclusive quando não usar.

- **The Bounded Context Canvas** — DDD Crew · ~10 min
  https://github.com/ddd-crew/bounded-context-canvas
  O formulário que a tarefa usa em versão curta, com a explicação de cada campo.

### 2.3 O estilo padrão: monólito modular na plataforma serverless

**Sugerida**

- **Under Deconstruction: The State of Shopify's Monolith** — Philip Müller, Shopify, 16/09/2020 · ~15 min
  https://shopify.engineering/shopify-monolith
  A continuação do caso real, com o que ainda não tinha dado certo três anos depois.

- **Modular Monoliths** — Simon Brown, GOTO 2018, vídeo · ~47 min
  https://www.youtube.com/watch?v=5OjqD-ow8GE&hl=en&persist_hl=1
  Por que tanto monólito vira bagunça, e como organizar por componente antes de pensar em separar serviços.

- **Lesson 159, Modular Monolith Architecture** — Mark Richards, vídeo · ~7 min
  https://www.youtube.com/watch?v=ikuu3QIuJuc&hl=en&persist_hl=1
  Sete minutos com o que o estilo ganha e perde.

**Citadas na aula**

- **Vercel Functions Limits** — documentação oficial, 11/12/2026 · ~6 min
  https://vercel.com/docs/functions/limitations
  Duração, tamanho, memória e conexões, plano por plano. É a fonte da tabela da aula.

- **Connecting to your database** — documentação do Supabase · ~8 min
  https://supabase.com/docs/guides/database/connecting-to-postgres
  Qual porta usar em cada caso, e o que o modo transação deixa de fora.

- **Asynchronous Request-Reply pattern** — Azure Architecture Center · ~8 min
  https://learn.microsoft.com/en-us/azure/architecture/patterns/asynchronous-request-reply
  A troca de mensagens completa, com os códigos de resposta e o que fazer quando o trabalho falha.

- **Next.js, Caching** — documentação oficial · ~12 min
  https://nextjs.org/docs/app/getting-started/caching
  Como a página mistura a parte pronta com a parte da pessoa, e o que entra na chave do cache.

### 2.4 Distribuir quando se paga: microsserviços e eventos

**Sugerida**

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

**Citadas na aula**

- **Microservice Premium** — Martin Fowler, 13/05/2015 · ~3 min
  https://martinfowler.com/bliki/MicroservicePremium.html
  O imposto, com o gráfico que ficou famoso: abaixo de certa complexidade, separar só atrasa.

- **Strangler Fig pattern** — Azure Architecture Center · ~6 min
  https://learn.microsoft.com/en-us/azure/architecture/patterns/strangler-fig
  As quatro fases desenhadas, os cuidados com a fachada e com o banco, e quando não compensa.

- **What do you mean by "Event-Driven"?** — Martin Fowler, 07/02/2017 · ~9 min
  https://martinfowler.com/articles/201701-event-driven.html
  Os quatro sentidos, com o que cada um dá e cobra, inclusive o comando disfarçado de evento.

- **Choreography pattern** — Azure Architecture Center · ~8 min
  https://learn.microsoft.com/en-us/azure/architecture/patterns/choreography
  A comparação com o orquestrador e os problemas que aparecem quando o fluxo cresce.

- **A deep dive into Cloudflare's September 12, 2025 dashboard and API outage** — Cloudflare · ~8 min
  https://blog.cloudflare.com/deep-dive-into-cloudflares-sept-12-dashboard-and-api-outage/
  A linha do tempo minuto a minuto, com o conserto que piorou e o que mudaram depois.

### 2.5 Ambientes: preview, staging e produção

**Sugerida**

- **Promoting a deployment** — documentação da Vercel · ~7 min
  https://vercel.com/docs/deployments/promoting-a-deployment
  Quando a promoção reconstrói, quando não, e como conferir o pacote exato antes de ele ir ao ar.

- **Managing environments** — documentação do Supabase · ~10 min
  https://supabase.com/docs/guides/deployment/managing-environments
  Um projeto de staging e um de produção, com as migrations publicadas pelo GitHub Actions.

**Citadas na aula**

- **Vercel, Environments** — documentação oficial, 16/12/2026 · ~8 min
  https://vercel.com/docs/deployments/environments
  Local, preview e produção, e os três jeitos de ter um staging, com o plano que cada um exige.

- **Preview branches on Vercel** — documentação do Supabase · ~5 min
  https://supabase.com/docs/guides/integrations/vercel-preview-branches
  O aviso sobre o preview que grava na produção, dito pelo próprio Supabase, e como ligar um banco a cada PR.

- **Seeding your database** — documentação do Supabase · ~4 min
  https://supabase.com/docs/guides/local-development/seeding-your-database
  Onde mora a semente, quando ela roda e como dividi-la em vários arquivos.

- **Lei nº 13.709/2018, a LGPD, texto atualizado** — Câmara dos Deputados · ~5 min nos artigos 5º, 6º e 12
  https://www2.camara.leg.br/legin/fed/lei/2018/lei-13709-14-agosto-2018-787077-normaatualizada-pl.html
  O que é dado sensível, o princípio da necessidade e quando um dado deixa de ser pessoal.

- **Supabase, Branching** — documentação oficial · ~8 min
  https://supabase.com/docs/guides/deployment/branching
  Com o que um banco por PR nasce, o que ele não copia e quando ele some.

- **Vercel, Instant Rollback** — documentação oficial · ~5 min
  https://vercel.com/docs/instant-rollback
  O que o botão devolve, o que ele não toca e por que os merges param de ir ao ar depois dele.

- **Introducing a safer way to Vibe Code with Replit Databases** — Replit, julho de 2025 · ~3 min
  https://replit.com/blog/introducing-a-safer-way-to-vibe-code-with-replit-databases
  A empresa explicando que havia um banco só, e o que mudou.

## Módulo 3

### 3.1 Síncrono, assíncrono e estilos de API

**Sugerida**

- **Top 6 Most Popular API Architecture Styles** — ByteByteGo, 2023 · 4 min · em inglês
  https://www.youtube.com/watch?v=4vLxWqE94l4&hl=en&persist_hl=1
  Panorama rápido dos estilos em desenho. Antes ou logo depois do marco `rpc-graphql-pelo-consumidor`.

- **Usando eventos enviados pelo servidor** — MDN, em português · 10 min de leitura
  https://developer.mozilla.org/pt-BR/docs/Web/API/Server-sent_events/Using_server-sent_events
  O formato do SSE, a reconexão e o limite de conexões por navegador. Para quem vai mexer no código do streaming.

- **Server-Sent Events Crash Course** — Hussein Nasser, 2020 · 30 min · em inglês
  https://www.youtube.com/watch?v=4HlNv1qpZFY&hl=en&persist_hl=1
  Constrói um do zero e compara com WebSocket. Para o fechamento, se o sistema dele tem IA respondendo na tela.

**Citadas na aula**

- **Asynchronous Request-Reply pattern** — Microsoft, Azure Architecture Center · 12 min de leitura
  https://learn.microsoft.com/en-us/azure/architecture/patterns/asynchronous-request-reply
  O roteiro inteiro do relatório: aceitar, dar o endereço de status, dizer quando voltar e o que responder se falhar.

- **Next.js Docs, *after*** — Vercel · 4 min de leitura
  https://nextjs.org/docs/app/api-reference/functions/after
  A documentação diz o que ele não garante: não repete e para no tempo máximo. É a fonte de "after não é fila".

- **MDN, *ETag*** — Mozilla, em português · 5 min de leitura
  https://developer.mozilla.org/pt-BR/docs/Web/HTTP/Reference/Headers/ETag
  O carimbo da versão, com a edição simultânea explicada pelo mesmo par `If-Match` e 412.

- **RFC 9110, *HTTP Semantics*, seções 9.2 e 15** — IETF, 2022 · consulta
  https://www.rfc-editor.org/rfc/rfc9110.html
  A norma que define o que cada método promete e o que cada código quer dizer. Para tirar dúvida, e não para ler inteira.

- **REST APIs must be hypertext-driven** — Roy Fielding, 2008 · 5 min de leitura
  https://roy.gbiv.com/untangled/2008/rest-apis-must-be-hypertext-driven
  O criador do termo dizendo por que quase nenhuma API chamada de REST é REST.

- **Next.js Docs, *Data Security*** — Vercel · 15 min de leitura
  https://nextjs.org/docs/app/guides/data-security
  Server Action é alcançável por `POST` direto, e a proteção da página não vale para ela. Leitura obrigatória para quem gera código com agente.

- **GraphQL, *Performance*** — GraphQL Foundation, 2026 · 8 min de leitura
  https://graphql.org/learn/performance/
  O N+1 e o agrupador, contados por quem mantém o padrão.

- **Vercel Docs, *Configuring Maximum Duration*** — Vercel · 5 min de leitura
  https://vercel.com/docs/functions/configuring-functions/duration
  Quanto uma função pode durar em cada plano. Confira aqui antes de prometer conexão longa.

- **Supabase Docs, *Realtime Limits*** — Supabase, 2026 · 4 min de leitura
  https://supabase.com/docs/guides/realtime/limits
  Conexões e mensagens por plano. São os números a comparar com o total de telas abertas.

### 3.2 Contratos e versionamento

**Sugerida**

- **API Design in System Design Interviews** — Hello Interview, 2025 · 29 min · em inglês
  https://www.youtube.com/watch?v=DQ57zYedMdQ&hl=en&persist_hl=1
  Recursos, paginação e versão desenhados em voz alta. Para o fechamento, com o caderno aberto ao lado.

**Citadas na aula**

- **RFC 9457, *Problem Details for HTTP APIs*** — IETF, 2023 · 15 min de leitura
  https://www.rfc-editor.org/rfc/rfc9457.html
  O formato padrão de erro, e a regra de que o programa decide pelo `type`, e não pelo texto.

- **CloudEvents** — CNCF · consulta
  https://github.com/cloudevents/spec
  O envelope de evento. O guia introdutório do repositório explica onde vai a versão do seu esquema.

- **AIP-180, *Backwards compatibility*** — Google · 10 min de leitura
  https://google.aip.dev/180
  A lista do que quebra e do que não quebra, com o motivo. Boa para resolver discussão.

- **RESTful API and Event Guidelines** — Zalando · consulta
  https://github.com/zalando/restful-api-guidelines
  Regras com MUST e SHOULD para API e evento, incluindo como aposentar. Compare com as do Google onde discordam.

- **APIs as infrastructure: future-proofing Stripe with versioning** — Brandur Leach, Stripe, 2017 · 10 min de leitura
  https://stripe.com/blog/api-versioning
  Versão por data, fixada na conta, e as funções que traduzem a resposta para trás.

- **oasdiff, *Breaking changes*** — projeto oasdiff, Apache-2.0 · consulta
  https://github.com/oasdiff/oasdiff/blob/main/docs/BREAKING-CHANGES.md
  A ferramenta que compara dois contratos, com os níveis de gravidade e como usar no CI.

- **What is Pact good for?** — Pact · 4 min de leitura
  https://docs.pact.io/getting_started/what_is_pact_good_for
  Quando o teste orientado ao consumidor ajuda e quando não serve, dito por quem faz a ferramenta.

- **Incident Report: November 8, 2021** — CircleCI, 2021 · 5 min de leitura
  https://discuss.circleci.com/t/incident-report-november-8-2021-jobs-stuck-in-a-not-running-state/41890
  Um campo muda de tipo, e o rollback encontra dado que não sabe ler.

- **Ensuring rollback safety during deployments** — Sandeep Pokkunuri, Amazon, 2019 · 15 min de leitura
  https://builder.aws.com/content/3F04j2yRAAMBuPSPs50xwXZqg01/ensuring-rollback-safety-during-deployments
  Preparar e ativar: as duas publicações que mantêm a volta possível.

### 3.3 Webhooks nos dois sentidos

**Sugerida**

- **Top 3 Things You Should Know About Webhooks!** — ByteByteGo, 2024 · 4 min · em inglês
  https://www.youtube.com/watch?v=x_jjhcDrISk&hl=en&persist_hl=1
  Webhook comparado com perguntar de tempos em tempos, em desenho. Bom no começo, para quem nunca usou um.

**Citadas na aula**

- **Standard Webhooks, especificação** — projeto Standard Webhooks · 20 min de leitura
  https://github.com/standard-webhooks/standard-webhooks/blob/main/spec/standard-webhooks.md
  Cabeçalhos, assinatura, tabela de repetição, 410 e segurança na saída, num documento só.

- **Webhook Security Cheat Sheet** — OWASP · 12 min de leitura
  https://cheatsheetseries.owasp.org/cheatsheets/Webhook_Security_Cheat_Sheet.html
  Lista de conferência para quem recebe e para quem envia. Boa para entregar ao agente numa revisão.

- **Receba eventos da Stripe no seu endpoint de webhook** — Stripe, em português · 15 min de leitura
  https://docs.stripe.com/webhooks
  Repetição por três dias, ordem que não é garantida e a recomendação de responder antes do trabalho demorado.

- **Webhooks** — Mercado Pago, em português · 10 min de leitura
  https://www.mercadopago.com.br/developers/pt/docs/checkout-pro-orders/resources/notifications/webhooks
  Quanto ele espera, quando repete e a consulta que se faz depois do aviso.

- **Best practices for using webhooks** — GitHub · 6 min de leitura
  https://docs.github.com/en/webhooks/using-webhooks/best-practices-for-using-webhooks
  Os dez segundos, e a entrega perdida que você mesmo precisa pedir de novo.

- **An update on recent service disruptions** — GitHub, 2022 · 4 min de leitura
  https://github.blog/2022-03-23-an-update-on-recent-service-disruptions/
  Quatro quedas em sequência; na última, o tráfego de webhooks foi segurado para aliviar o banco.

- **Smokescreen** — Stripe, código aberto · consulta
  https://github.com/stripe/smokescreen
  O proxy de saída que resolve o nome e recusa endereço interno na hora de conectar.

## Módulo 4

### 4.1 Modelar e escolher onde guardar

**Sugerida**

- **Hello Interview, *Data Modeling in System Design Interviews*** — YouTube, set/2025 · 30:35
  https://www.youtube.com/watch?v=TUcPS6dsWx4&hl=en&persist_hl=1
  Um desenho de dados feito em voz alta, da pergunta ao índice. Depois da aula, antes da fluência. Em inglês, com legenda.

- **CMU, *B+Trees: The Best Data Structure in the World*** — YouTube, Andy Pavlo, 2025 · 1:24:42
  https://www.youtube.com/watch?v=u7ii_Lvm9rM&hl=en&persist_hl=1
  Como o índice funciona por dentro. Os primeiros 25 minutos já valem. Marco `indices-e-busca`. Em inglês, com legenda.

**Citadas na aula**

- **AWS, *Qual é a diferença entre OLAP e OLTP?*** — AWS, em português · 8 min de leitura
  https://aws.amazon.com/pt/compare/the-difference-between-olap-and-oltp/
  O trabalho do dia a dia e o relatório lado a lado, com exemplos de cada um.

- **Supabase, *Full Text Search*** — documentação · consulta
  https://supabase.com/docs/guides/database/full-text-search
  Do `tsvector` ao índice GIN, com exemplos para colar. Troque `english` por `portuguese`.

- **pgvector, *README*** — GitHub · consulta
  https://github.com/pgvector/pgvector
  Quando a busca exata basta, e o que muda entre HNSW e IVFFlat em memória, tempo de criação e acerto.

- **incident.io, *One, Two, Skip a Few...*** — jul/2021 · 6 min de leitura
  https://incident.io/blog/one-two-skip-a-few
  O caso real: do INC-7 para o INC-39, a investigação até o código do Postgres e a correção.

- **PostgreSQL, *Sequence Manipulation Functions*** — documentação · consulta
  https://www.postgresql.org/docs/current/functions-sequence.html
  O aviso oficial de que a sequência não serve para numeração sem buraco, e o motivo.

- **Jon Skeet, *Storing UTC is not a silver bullet*** — mar/2019 · 15 min de leitura
  https://codeblog.jonskeet.uk/2019/03/27/storing-utc-is-not-a-silver-bullet/
  Um evento marcado para anos depois e uma lei que muda no meio, comparando três jeitos de guardar.

- **Brasil, *Decreto nº 9.772*** — Planalto, abr/2019 · 1 min de leitura
  https://www.planalto.gov.br/ccivil_03/_ato2019-2022/2019/decreto/D9772.htm
  O decreto que encerrou a hora de verão no Brasil, e mudou horários já marcados em muitos sistemas.

### 4.2 Transações e isolamento

**Sugerida**

- **Jepsen, *Consistency Models*** — jepsen.io · consulta
  https://jepsen.io/consistency/models
  O mapa clicável dos níveis, com a definição de cada anomalia. Bom para tirar uma dúvida de nome.

- **CMU, *Concurrency Control Theory*** — YouTube, Andy Pavlo, 2025 · 1:20:45
  https://www.youtube.com/watch?v=tMFAgvDViAI&hl=en&persist_hl=1
  A teoria por trás da aula inteira, com calma. Depois do laboratório. Em inglês, com legenda.

- **CMU, *MVCC: Multi-Version Concurrency Control*** — YouTube, Andy Pavlo, 2025 · 1:23:20
  https://www.youtube.com/watch?v=tUFha9-DuSk&hl=en&persist_hl=1
  Como o banco guarda várias versões da mesma linha. Os primeiros 30 minutos bastam. Em inglês, com legenda.

**Citadas na aula**

- **PostgREST, *Transactions*** — documentação · consulta
  https://docs.postgrest.org/en/stable/references/transactions.html
  A prova de que cada chamada do Supabase é uma transação, e como dar outro nível de isolamento a uma função.

- **PostgreSQL, *Transaction Isolation*** — documentação, seção 13.2 · 15 min de leitura
  https://www.postgresql.org/docs/current/transaction-iso.html
  O que cada nível garante de verdade no Postgres, com os textos dos erros.

- **PostgreSQL, *Serialization Failure Handling*** — documentação, seção 13.5 · 2 min de leitura
  https://www.postgresql.org/docs/current/mvcc-serialization-failure-handling.html
  Por que repetir a transação inteira, com a decisão dentro, e que outros códigos de erro pedem o mesmo.

- **PostgreSQL, *Range Types*** — documentação, seção 8.17 · consulta
  https://www.postgresql.org/docs/current/rangetypes.html
  A restrição que impede horários sobrepostos, no fim da página, com o exemplo de reserva de sala.

- **PostgreSQL, *Explicit Locking*** — documentação, seção 13.3 · consulta
  https://www.postgresql.org/docs/current/explicit-locking.html
  `FOR UPDATE`, impasses e a regra de travar sempre na mesma ordem.

- **Egor Homakov, *Hacking Starbucks for unlimited coffee*** — Sakurity, mai/2015 · 5 min de leitura
  https://sakurity.com/blog/2015/05/21/starbucks.html
  O relato da corrida nos cartões-presente. Leia pensando em qual `update` teria impedido.

### 4.3 Replicação, atraso e consistência

**Sugerida**

- **Martin Kleppmann, *Distributed Systems 5.1: Replication*** — YouTube, Universidade de Cambridge · 25:20
  https://www.youtube.com/watch?v=mBUCF1WGI_I&hl=en&persist_hl=1
  A réplica explicada no quadro, por quem escreveu o livro da área. Depois da aula. Em inglês, com legenda.

- **Hello Interview, *CAP Theorem in System Design Interviews*** — YouTube, nov/2024 · 13:56
  https://www.youtube.com/watch?v=VdrEq0cODu4&hl=en&persist_hl=1
  A escolha por fluxo, com exemplos de produto. Marco `cap-pacelc`. Em inglês, com legenda.

**Citadas na aula**

- **Supabase, *Read Replicas*** — documentação · consulta
  https://supabase.com/docs/guides/database/replication/read-replicas
  O que a réplica gerenciada faz, o atraso e quando vale ligar uma, com os números de processador e de leitura.

- **PostgreSQL, *WAIT FOR*** — documentação do PostgreSQL 19 · consulta
  https://www.postgresql.org/docs/current/sql-wait.html
  O comando novo que faz a réplica esperar por uma posição do diário, feito para o caso desta aula.

- **Martin Kleppmann, *How to do distributed locking*** — fev/2016 · 15 min de leitura
  https://martin.kleppmann.com/2016/02/08/how-to-do-distributed-locking.html
  A cópia que congela, acorda e grava por cima, e a ficha crescente que resolve.

- **Vercel, *Managing Cron Jobs*** — documentação · consulta
  https://vercel.com/docs/cron-jobs/manage-cron-jobs
  O aviso oficial de que um agendamento pode disparar duas vezes, ou nenhuma, e o que fazer.

- **Jepsen, *Consistency Models*** — jepsen.io · consulta
  https://jepsen.io/consistency/models
  O mapa dos modelos, do mais forte ao mais fraco, com linearizável e serializável em lados diferentes.

- **Martin Kleppmann, *Please stop calling databases CP or AP*** — mai/2015 · 20 min de leitura
  https://martin.kleppmann.com/2015/05/11/please-stop-calling-databases-cp-or-ap.html
  O placar de Alice e Bob, e por que um líder com réplica assíncrona não é nem CP nem AP.

- **GitHub, *October 21 post-incident analysis*** — out/2018 · 12 min de leitura
  https://github.blog/news-insights/company-news/oct21-post-incident-analysis/
  Releia, agora prestando atenção nas réplicas atrasadas e nas gravações presas de um lado.

### 4.4 Particionamento e os limites do Postgres único

**Sugerida**

- **ByteByteGo, *7 Must-know Strategies to Scale Your Database*** — YouTube, jul/2024 · 8:41
  https://www.youtube.com/watch?v=_1IKwnbscQU&hl=en&persist_hl=1
  A escada da aula em nove minutos, com desenhos. Antes da fluência. Em inglês, com legenda.

**Citadas na aula**

- **Supabase, *Compute and Disk*** — documentação · consulta
  https://supabase.com/docs/guides/platform/compute-and-disk
  A tabela de tamanhos, conexões e preços. Os valores da aula são de dezembro de 2026.

- **PostgreSQL, *Table Partitioning*** — documentação, seção 5.12 · consulta
  https://www.postgresql.org/docs/current/ddl-partitioning.html
  Quando vale particionar, as limitações de chave única e o conselho de não exagerar no número de pedaços.

- **Microsoft, *Padrão de fragmentação*** — Azure Architecture Center, em português · 15 min de leitura
  https://learn.microsoft.com/pt-br/azure/architecture/patterns/sharding
  Faixa, hash e tabela de endereços lado a lado, com o que cada um piora.

- **Notion, *Herding elephants: Lessons learned from sharding Postgres at Notion*** — out/2021 · 12 min de leitura
  https://www.notion.com/blog/sharding-postgres-at-notion
  Os 480 pedaços lógicos, a chave por workspace e o arrependimento de ter esperado demais.

- **Notion, *The Great Re-shard*** — jul/2023 · 10 min de leitura
  https://www.notion.com/blog/the-great-re-shard
  De 32 para 96 máquinas sem parar: a prova de que os pedaços lógicos valeram.

- **Figma, *How Figma's databases team lived to tell the scale*** — mar/2024 · 15 min de leitura
  https://www.figma.com/blog/how-figmas-databases-team-lived-to-tell-the-scale/
  Vertical primeiro, horizontal depois, e por que não havia uma chave única.

### 4.5 Cache: consistência, capacidade e degradação

**Sugerida**

- **ByteByteGo, *Caching Pitfalls Every Developer Should Know*** — YouTube, mar/2024 · 6:40
  https://www.youtube.com/watch?v=wh98s0XhMmQ&hl=en&persist_hl=1
  Manada, chave inexistente e queda do cache, desenhados. Antes do laboratório. Em inglês, com legenda.

- **Hello Interview, *Caching in System Design Interviews*** — YouTube, nov/2025 · 30:13
  https://www.youtube.com/watch?v=1NngTUYPdpI&hl=en&persist_hl=1
  Onde pôr o cache num desenho e como defender a escolha. Em inglês, com legenda.

- **MIT 6.824, *Cache Consistency: Memcached at Facebook*** — YouTube, Robert Morris, 2020 · 1:18:00
  https://www.youtube.com/watch?v=Myp8z0ybdzM&hl=en&persist_hl=1
  A fresta da invalidação e os *leases*, com calma. Marco `consistencia-e-invalidacao`. Em inglês, com legenda.

**Citadas na aula**

- **Microsoft, *Padrão Cache-Aside*** — Azure Architecture Center, em português · 10 min de leitura
  https://learn.microsoft.com/pt-br/azure/architecture/patterns/cache-aside
  O padrão do dia a dia, com a ordem certa: gravar no banco e depois apagar do cache.

- **Next.js, *Caching*** — documentação · consulta
  https://nextjs.org/docs/app/getting-started/caching
  `use cache`, prazos e marcas, com exemplos. Confira a versão do seu projeto antes de copiar.

- **Next.js, *use cache: remote*** — documentação · consulta
  https://nextjs.org/docs/app/api-reference/directives/use-cache-remote
  Quando a memória da instância não basta, e a comparação entre os três tipos.

- **AWS, *Caching challenges and strategies*** — Amazon Builders' Library · 12 min de leitura
  https://builder.aws.com/content/3K9TeXp6strMiJ4vhakpRD7BQWO/caching-challenges-and-strategies
  O serviço "viciado" em cache, os dois prazos e o conselho de testar com o cache desligado.

- **RFC 5861, *HTTP Cache-Control Extensions for Stale Content*** — IETF, 2010 · 5 min de leitura
  https://www.rfc-editor.org/rfc/rfc5861
  `stale-while-revalidate` e `stale-if-error`: servir velho, com prazo, já previsto no HTTP.

- **Slack, *Slack's Incident on 2-22-22*** — Slack Engineering, abr/2022 · 15 min de leitura
  https://slack.engineering/slacks-incident-on-2-22-22/
  Um cache que esvazia no pico, um banco que satura e um sistema que não volta sozinho.

## Módulo 5

### 5.1 Falha parcial: timeouts, retries e circuit breaker

**Sugerida**

- **Martin Kleppmann, *Distributed Systems 2.3: System models*** — vídeo, em inglês · 21 min
  https://www.youtube.com/watch?v=y8f7ZG_UnGI&hl=en&persist_hl=1
  O que se pode supor sobre rede e máquinas que falham. Uma aula de universidade, calma e com desenho.

- **David Yanacek, *Implementação de verificações de integridade*** — Amazon Builders' Library, em português · 20 min de leitura
  https://aws.amazon.com/pt/builders-library/implementing-health-checks/
  Como um health check bem-intencionado tira a frota inteira do ar, e o raso contra o profundo.

**Citadas na aula**

- **Marc Brooker, *Tempos limite, novas tentativas e recuo com jitter*** — Amazon Builders' Library, dez/2019, em português · 15 min de leitura
  https://aws.amazon.com/pt/builders-library/timeouts-retries-and-backoff-with-jitter/
  De onde saem o limite escolhido pelo percentil, o "retry é egoísta" e as 243 chamadas. A tradução é dura; o original em inglês é claro.

- **Documentação da Claude, *SDK de TypeScript*** — Anthropic · consulta, os trechos de retries e timeouts
  https://platform.claude.com/docs/en/cli-sdks-libraries/sdks/typescript
  O que o SDK já repete sem você pedir, o limite de 10 minutos por tentativa e como desligar.

- **Google, *Site Reliability Engineering*, capítulo 22, Addressing Cascading Failures** — livro aberto · 40 min; leia "Retries" e "Latency and Deadlines"
  https://sre.google/sre-book/addressing-cascading-failures/
  A conta das 64 chamadas, o orçamento de retry e o prazo que passa de um serviço ao outro.

- **Google Cloud, *relatório do incidente de 12 de junho de 2025*** — página de status · 8 min de leitura
  https://status.cloud.google.com/incidents/ow5i3PPK96RduMcb1SsW
  O caso real por quem o viveu, com o efeito manada na volta de `us-central1`.

- **Microsoft, *Padrão de Disjuntor*** — Azure Architecture Center, em português · 12 min de leitura
  https://learn.microsoft.com/pt-br/azure/architecture/patterns/circuit-breaker
  Os três estados com desenho, e a lista de quando não usar.

- **cockatiel** — biblioteca de TypeScript, licença MIT · consulta
  https://github.com/connor4312/cockatiel
  As quatro peças da aula, retry, limite de tempo, disjuntor e bulkhead, com exemplo de cada uma. É a do laboratório.

- **Jacob Gabrielson, *Avoiding fallback in distributed systems*** — Amazon Builders' Library, dez/2019 · 12 min de leitura
  https://builder.aws.com/content/3EuS9Sakq7L3VLQIF3qzfMfke1Y/avoiding-fallback-in-distributed-systems
  A história do cache que derrubou a loja, e o que fazer no lugar do plano B que ninguém testa.

### 5.2 Idempotência, entrega e ordem

**Sugerida**

- **Malcolm Featonby, *Making retries safe with idempotent APIs*** — Amazon Builders' Library, jan/2021 · 15 min de leitura
  https://builder.aws.com/content/3Ev0BENTyBr0XxzRk5FDZzgNYos/making-retries-safe-with-idempotent-apis
  Como a AWS desenha isso por dentro, com os casos difíceis: pedido atrasado e parâmetro diferente.

- **Arpit Bhayani, *Build a robust Payments service using Idempotency Keys*** — vídeo, em inglês · 17 min
  https://www.youtube.com/watch?v=m6DtqSb1BDM&hl=en&persist_hl=1
  A compra da aula montada passo a passo num serviço de pagamentos.

**Citadas na aula**

- **Martin Kleppmann, *Distributed Systems 2.1: The two generals problem*** — vídeo, em inglês · 12 min
  https://www.youtube.com/watch?v=MDuWnzVnfpI&hl=en&persist_hl=1
  O problema explicado com calma, por um professor de Cambridge, em desenho e palavras simples.

- **Brandur Leach, *Designing robust and predictable APIs with idempotency*** — Stripe, fev/2017 · 10 min de leitura
  https://stripe.com/blog/idempotency
  Os três lugares onde um pedido pode falhar e por que a chave resolve os três. É curto e claro.

- **Stripe, *Idempotent requests*** — documentação da API · 5 min de leitura
  https://docs.stripe.com/api/idempotent_requests
  O que um provedor de verdade guarda, por quanto tempo, e o que muda entre a API v1 e a v2.

- **IETF, *The Idempotency-Key HTTP Header Field*, versão 09** — rascunho, nov/2026 · 15 min de leitura
  https://datatracker.ietf.org/doc/draft-ietf-httpapi-idempotency-key-header/
  De onde vêm o 400, o 409 e o 422. Confira se já virou norma antes de citar para um cliente.

- **Twilio, *Billing Incident Post-Mortem*** — jul/2013 · 8 min de leitura
  https://www.twilio.com/en-us/blog/company/communications/billing-incident-post-mortem-breakdown-analysis-and-root-cause-html
  O caso real, minuto a minuto, e a regra que eles escreveram depois.

- **Microsoft, *Padrão de comboio sequencial*** — Azure Architecture Center, em português · 10 min de leitura
  https://learn.microsoft.com/pt-br/azure/architecture/patterns/sequential-convoy
  A ordem por chave com desenho, e o aviso sobre a mensagem que bloqueia o grupo.

- **pg-boss, *Queues*** — documentação, licença MIT · consulta
  https://pgboss.io/api/queues
  As políticas de fila, entre elas a `key_strict_fifo`, e como achar e soltar uma chave travada. É a fila do laboratório.

### 5.3 Consistência entre serviços: outbox, sagas e execução durável

**Sugerida**

- **Caitie McCaffrey, *Applying the Saga Pattern*** — palestra na GOTO 2015, em inglês · 34 min
  https://www.youtube.com/watch?v=xDuwrtwYHu8&hl=en&persist_hl=1
  A melhor explicação em vídeo, com a viagem de avião, hotel e carro, e o que muda quando o desfazer falha.

- **Hello Interview, *Temporal In System Design Interviews*** — vídeo, em inglês, dez/2026 · 17 min
  https://www.youtube.com/watch?v=xKgx4XykUp0&hl=en&persist_hl=1
  O Temporal, um dos mais usados da família, explicado para quem vai desenhar um sistema com ele.

**Citadas na aula**

- **Chris Richardson, *Pattern: Transactional outbox*** — microservices.io · 5 min de leitura
  https://microservices.io/patterns/data/transactional-outbox.html
  O problema e a solução numa página, com o aviso de que a mensagem pode sair mais de uma vez.

- **Confluent, *What is the Transactional Outbox Pattern?*** — vídeo, em inglês, fev/2024 · 6 min
  https://www.youtube.com/watch?v=5YLpjPmsPCA&hl=en&persist_hl=1
  A escrita dupla e a caixa de saída desenhadas. Pule o que for específico do Kafka.

- **Microsoft, *Padrão de projeto Saga*** — Azure Architecture Center, em português · 12 min de leitura
  https://learn.microsoft.com/pt-br/azure/architecture/patterns/saga
  Os três tipos de passo (com volta, pivô, só para a frente) e orquestração contra coreografia.

- **Microsoft, *Padrão de Transação Compensatória*** — Azure Architecture Center, em português · 8 min de leitura
  https://learn.microsoft.com/pt-br/azure/architecture/patterns/compensating-transaction
  O que ninguém conta sobre desfazer: também falha, também se repete, e nem sempre volta ao estado de antes.

- **DBOS, *Durable Workflows in TypeScript*** — documentação, licença MIT · 15 min de leitura
  https://docs.dbos.dev/typescript/tutorials/workflow-tutorial
  A ferramenta do laboratório: como a função é retomada e por que tem de ser determinística.

- **DBOS, *Versioning & Upgrading TypeScript Workflow Code*** — documentação · 8 min de leitura
  https://docs.dbos.dev/typescript/tutorials/upgrading-workflows
  Como publicar código novo com workflows no meio do caminho. Leia antes do primeiro deploy, não depois.

- **Vercel, *Workflows*** — documentação · 10 min de leitura
  https://vercel.com/docs/workflows
  A mesma ideia dentro da Vercel, sem servidor próprio. Compare com o DBOS para o seu caso.

### 5.4 Escalar e medir

**Sugerida**

- **Back of the Envelope, *Why 90% busy is not 10% headroom*** — vídeo, em inglês, nov/2026 · 2 min
  https://www.youtube.com/watch?v=MkOfX-6wVEE&hl=en&persist_hl=1
  O supermercado da aula em animação: por que os últimos por cento de ocupação custam tanto.

- **Back of the Envelope, *How much capacity do you need? Little's law and backpressure*** — vídeo, em inglês · 4 min
  https://www.youtube.com/watch?v=WoAIYK4gEW4&hl=en&persist_hl=1
  A conta de capacidade feita com lápis, do mesmo jeito da lei de Little.

- **Gil Tene, *How NOT to Measure Latency*** — palestra na Strange Loop, em inglês, set/2015 · 43 min
  https://www.youtube.com/watch?v=lJ8ydIuPFeU&hl=en&persist_hl=1
  De onde vem a expressão omissão coordenada. Longa, engraçada, e muda o jeito de ler gráfico de latência.

**Citadas na aula**

- **Amazon, *resumo do evento do Kinesis em us-east-1*** — 25/11/2020 · 8 min de leitura
  https://aws.amazon.com/message/11201/
  O caso real por quem o viveu: crescer para os lados passou de um limite que ninguém olhava.

- **Marc Brooker, *Latency Sneaks Up On You*** — blog, ago/2021 · 6 min de leitura
  https://brooker.co.za/blog/2021/08/05/utilization.html
  A curva da espera contra a ocupação, desenhada, e por que o número de utilização engana.

- **Microsoft, *Padrão de Nivelamento de Carga Baseado em Fila*** — Azure Architecture Center, em português · 8 min de leitura
  https://learn.microsoft.com/pt-br/azure/architecture/patterns/queue-based-load-leveling
  Quando a fila nivela o pico, e a lista de quando não usar.

- **Grafana k6, *Open and closed models*** — documentação · 6 min de leitura
  https://grafana.com/docs/k6/latest/using-k6/scenarios/concepts/open-vs-closed/
  Os dois jeitos de gerar carga e como escolher a taxa de chegada na ferramenta usada em produção.

- **Microsoft, *Testes de desempenho e antipadrões*** — Azure Architecture Center, em português · catálogo, consulta
  https://learn.microsoft.com/pt-br/azure/architecture/antipatterns/
  Os dez, cada um com código errado, código certo e como detectar.

- **Vercel, *Database connection pool management*** — documentação · 5 min de leitura
  https://vercel.com/docs/functions/functions-api-reference/vercel-functions-package#database-connection-pool-management
  O pool fora da função e o `attachDatabasePool`, com exemplo pronto.

- **Supabase, *Connect to your database*** — documentação · consulta
  https://supabase.com/docs/guides/database/connecting-to-postgres
  Qual endereço usar em cada caso, e o que o modo transação não aceita.

### 5.5 Projetar para observar

**Sugerida**

- **OpenTelemetry, *convenções para IA generativa*** — especificação aberta, em desenvolvimento · consulta
  https://github.com/open-telemetry/semantic-conventions-genai
  Os nomes combinados para modelo, tokens e custo em cada span de chamada de LLM.

- **Google, *Alerting on SLOs*** — The Site Reliability Workbook, livro aberto · 25 min de leitura
  https://sre.google/workbook/alerting-on-slos/
  Como transformar o orçamento de erro num alarme que não acorda ninguém à toa.

**Citadas na aula**

- **Google, *Site Reliability Engineering*, capítulo 6, Monitoring Distributed Systems** — livro aberto · 25 min; leia "The Four Golden Signals"
  https://sre.google/sre-book/monitoring-distributed-systems/
  Os quatro sinais e por que a média de latência esconde gente esperando.

- **Grafana, *The RED Method: How to Instrument Your Services*** — blog, ago/2018 · 8 min de leitura
  https://grafana.com/blog/2018/08/02/the-red-method-how-to-instrument-your-services/
  O ponto de partida de três números por serviço, e a diferença para o USE.

- **OpenTelemetry, *Context propagation*** — documentação · 6 min de leitura
  https://opentelemetry.io/docs/concepts/context-propagation/
  O `traceparent` explicado campo a campo, e o cuidado com o contexto que vem de fora.

- **pg-boss, *OpenTelemetry*** — documentação da biblioteca · consulta
  https://github.com/timgit/pg-boss/blob/master/docs/opentelemetry.md
  A opção `propagateContext` do laboratório e o que acontece com lotes e novas tentativas.

- **Prometheus, *Instrumentation*** — documentação · leia "Do not overuse labels"
  https://prometheus.io/docs/practices/instrumentation/
  De onde saem os limites de 10 e 100 combinações por métrica.

- **Anthropic, *A postmortem of three recent issues*** — blog de engenharia, set/2025 · 12 min de leitura
  https://www.anthropic.com/engineering/a-postmortem-of-three-recent-issues
  O caso real: por que foi difícil ligar os relatos aos defeitos.

- **Google, *Example Error Budget Policy*** — The Site Reliability Workbook, livro aberto · 5 min de leitura
  https://sre.google/workbook/error-budget-policy/
  Uma política pronta, de uma página, para copiar e encolher.

### 5.6 Sobrecarga e controle de carga

**Sugerida**

- **Amazon Builders’ Library, *Workload isolation using shuffle-sharding*** — em inglês · 12 min de leitura
  https://builder.aws.com/content/3F06NpJ8YeoIGP8VHTw4n81pFn8/workload-isolation-using-shuffle-sharding
  Os 8 servidores e os 28 pares, com desenho.

- **Kyle Lexmond, *We're Still Down: A Metastable Failure Tale*** — palestra na SREcon, em inglês, mar/2023 · 25 min
  https://www.youtube.com/watch?v=5ksTcC3uSUE&hl=en&persist_hl=1
  O caso real desta aula, contado por quem estava lá.

**Citadas na aula**

- **ByteByteGo, *Rate Limiter System Design: Token Bucket, Leaky Bucket, Scaling*** — vídeo, em inglês, out/2025 · 8 min
  https://www.youtube.com/watch?v=YXkOdWBwqaA&hl=en&persist_hl=1
  Os algoritmos da tabela em animação, e o passo para várias máquinas.

- **Paul Tarjan, *Scaling your API with rate limiters*** — blog da Stripe, mar/2017 · 10 min de leitura
  https://stripe.com/blog/rate-limiters
  Os quatro limitadores que eles usam, na ordem em que valem a pena, e o modo de observação antes de ligar.

- **Vercel, *WAF Rate Limiting*** — documentação, nov/2026 · consulta
  https://vercel.com/docs/vercel-firewall/vercel-waf/rate-limiting
  O que a borda conta em cada plano, e que os contadores são por região.

- **Fred Hebert, *Queues Don't Fix Overload*** — blog, nov/2014 · 10 min de leitura
  https://ferd.ca/queues-don-t-fix-overload.html
  A pia e o ralo, contada por quem viu muita fila encher.

- **Amazon Builders’ Library, *Avoiding insurmountable queue backlogs*** — em inglês · 20 min de leitura
  https://builder.aws.com/content/3EuRcgkTP1MI0c7zM8W6HL3WIqA/avoiding-insurmountable-queue-backlogs
  O que fazer com a fila velha depois de uma parada, e como medir a idade dela.

- **David Yanacek, *Fairness in multi-tenant systems*** — Amazon Builders’ Library, em inglês · 20 min de leitura
  https://builder.aws.com/content/3Eupj3d2bo4fEvlzYbICMZNhQ3B/fairness-in-multi-tenant-systems
  A diferença entre 429 e 503, e como uma cota protege os outros clientes.

- **Marc Brooker, *Metastability and Distributed Systems*** — blog, mai/2021 · 6 min de leitura
  https://brooker.co.za/blog/2021/05/24/metastable/
  Gatilho e laço em poucas palavras, com o artigo original apontado no fim.

### 5.7 Recuperar: backup, desastre e dependências

**Sugerida**

- **Amazon, *resumo da interrupção do DynamoDB em us-east-1*** — out/2025 · 12 min de leitura
  https://aws.amazon.com/message/101925/
  Como um defeito num serviço derruba outros na mesma região: a dependência de segunda mão.

- **AWS Well-Architected, *Plan for Disaster Recovery*** — em inglês · consulta
  https://docs.aws.amazon.com/wellarchitected/latest/reliability-pillar/plan-for-disaster-recovery-dr.html
  As cinco práticas, com a de ensaiar e a de vigiar a deriva do lugar reserva.

**Citadas na aula**

- **AWS, *Opções de recuperação de desastres na nuvem*** — whitepaper, em português · 15 min de leitura
  https://docs.aws.amazon.com/pt_br/whitepapers/latest/disaster-recovery-workloads-on-aws/disaster-recovery-options-in-the-cloud.html
  As quatro estratégias com desenho, e o aviso de que replicação não protege de dado corrompido.

- **PostgreSQL, *Continuous Archiving and Point-in-Time Recovery*** — documentação oficial · 25 min de leitura
  https://www.postgresql.org/docs/current/continuous-archiving.html
  Como a cópia base e o diário viram uma volta no tempo. É o que o laboratório faz à mão.

- **GitLab, *Postmortem of database outage of January 31*** — blog, fev/2017 · 20 min de leitura
  https://about.gitlab.com/blog/2017/02/10/postmortem-of-database-outage-of-january-31/
  Cada mecanismo de cópia e o motivo de ele não ter funcionado naquela noite.

- **Supabase, *Database Backups*** — documentação · 8 min de leitura
  https://supabase.com/docs/guides/platform/backups
  O que cada plano guarda, por quantos dias, e o que fica de fora.

- **Supabase, *Backup and restore using the CLI*** — documentação · consulta
  https://supabase.com/docs/guides/platform/migrating-within-supabase/backup-restore
  Os três comandos da exportação completa e a lista do que é preciso refazer no projeto novo.

- **Supabase, *Restore to a new project*** — documentação · 5 min de leitura
  https://supabase.com/docs/guides/platform/clone-project
  O caminho para abrir uma cópia sem tocar na produção, com o aviso sobre o `pg_cron`.

- **Atlassian, *Post-incident review on the April 2022 outage*** — blog de engenharia, abr/2022 · 25 min de leitura
  https://www.atlassian.com/blog/atlassian-engineering/post-incident-review-april-2022-outage
  O caso real: como se restauram centenas de clientes no meio de outros que seguem trabalhando.

## Módulo 6

### 6.1 Modelos de tenancy e isolamento

**Sugerida**

- **Tod Golding e Bill Tarr, *Building Multi-Tenant SaaS Architectures*** — GOTO 2024 · 40 min
  https://www.youtube.com/watch?v=KYf-3pXANto&hl=en&persist_hl=1
  A conversa com quem escreveu o livro do assunto: por que tenancy é decisão de negócio antes de ser de banco.

- **AWS re:Invent 2024, *SaaS meets cell-based architecture* (SAS315)** — AWS Events, 2024 · vídeo
  https://www.youtube.com/watch?v=wYm_PJc2U8c&hl=en&persist_hl=1
  Quando dividir clientes em células, e o que isso cobra. Para quem já tem clientes demais num banco só.

**Citadas na aula**

- **AWS, *Silo, Pool, and Bridge Models*** — SaaS Lens, AWS Well-Architected · ~5 min
  https://docs.aws.amazon.com/wellarchitected/latest/saas-lens/silo-pool-and-bridge-models.html
  A origem dos três nomes, e a diferença entre silo e serviço gerenciado, em que cada cliente tem a sua versão.

- **Supabase Docs, *Compute and Disk*** — supabase.com · ~10 min
  https://supabase.com/docs/guides/platform/compute-and-disk
  O preço de cada tamanho de banco e quantas conexões ele aguenta. É a tabela por trás da conta dos 200 clientes.

- **Microsoft, *Tenancy models for a multitenant solution*** — Azure Architecture Center, 16/11/2026 · ~20 min
  https://learn.microsoft.com/en-us/azure/architecture/guide/multitenant/considerations/tenancy-models
  O isolamento como espectro, a separação entre tenant e implantação, e o risco de cada modelo escrito sem propaganda.

- **OWASP, *Multi-Tenant Security Cheat Sheet*** — OWASP Cheat Sheet Series · ~20 min
  https://cheatsheetseries.owasp.org/cheatsheets/Multi_Tenant_Security_Cheat_Sheet.html
  Cache, fila, arquivo e auditoria, camada por camada: o identificador que vem do cliente só escolhe, nunca prova.

- **Anthropic, *Prompt caching*** — Claude Docs · ~15 min
  https://platform.claude.com/docs/en/build-with-claude/prompt-caching
  Onde está escrito entre quem o cache de prompt é ou não é dividido. Dentro da sua conta, separar os seus clientes é com você.

- **The Register, sobre a falha do servidor MCP da Asana** — The Register, 18/06/2025 · ~4 min
  https://www.theregister.com/2025/06/18/asana_mcp_server_bug/
  As datas da falha, do desligamento e da volta, e o texto que os clientes receberam.

- **Turso, *Incident 2023-12-04: data leak and loss in some free tier databases*** — Turso, dez. 2023 · ~8 min
  https://turso.tech/blog/incident-2023-12-04-data-leak-and-loss-in-some-free-tier-databases-7cba5bc7
  Um banco por cliente, e mesmo assim dados se misturaram: o identificador do backup estava vazio.

### 6.2 Autorização: onde a decisão mora e como ela cresce

**Sugerida**

- **SpiceDB Docs, *Consistency*** — authzed.com · ~10 min
  https://authzed.com/docs/spicedb/concepts/consistency
  O que acontece quando a permissão é retirada e o texto muda logo depois, e o preço de cada resposta.

- **OpenFGA, o repositório** — Apache-2.0 · consulta
  https://github.com/openfga/openfga
  O motor aberto que se usa em produção no lugar das duas funções do laboratório.

**Citadas na aula**

- **Supabase Docs, *Row Level Security*** — supabase.com · ~15 min
  https://supabase.com/docs/guides/database/postgres/row-level-security
  Por que `app_metadata` serve para decidir e `user_metadata` não, e o atraso do papel que viaja no token.

- **Google, *Zanzibar: Google's Consistent, Global Authorization System*** — USENIX ATC, 2019 · resumo de 2 min, artigo de ~1 h
  https://research.google/pubs/zanzibar-googles-consistent-global-authorization-system/
  O artigo que popularizou as tuplas. O resumo já dá a escala; a parte do *new enemy* vale a leitura de quem gostar.

- **OpenFGA Docs, *Concepts*** — openfga.dev · ~10 min
  https://openfga.dev/docs/concepts
  Tupla, relação, *check* e *list objects*, com definições curtas. É o vocabulário do laboratório.

- **OpenFGA Docs, *Search with Permissions*** — openfga.dev · ~6 min
  https://openfga.dev/docs/interacting/search-with-permissions
  As três saídas para busca com permissão, e o tamanho de lista em que cada uma deixa de servir.

- **Wiz Research, *Critical Vulnerability in Base44*** — wiz.io, 29/07/2025 · ~8 min
  https://www.wiz.io/blog/critical-vulnerability-base44
  O relato de quem achou a falha: um identificador público fazendo papel de permissão.

### 6.3 Plano de controle: onboarding, planos, medição e o cliente corporativo

**Sugerida**

- **Supabase Docs, *Single Sign-On with SAML 2.0*** — supabase.com · ~15 min
  https://supabase.com/docs/guides/auth/enterprise-sso/auth-sso-saml
  O que o SSO do Supabase faz, em que plano, e o que ele não faz. Leia antes de prometer a um cliente.

- **BoxyHQ, *SaaS Starter Kit*** — Apache-2.0 · consulta
  https://github.com/boxyhq/saas-starter-kit
  Um SaaS em Next.js com SAML, SCIM e auditoria montados. Para ler o desenho, e não para copiar.

**Citadas na aula**

- **AWS, *Control plane vs. application plane*** — SaaS Architecture Fundamentals · ~5 min
  https://docs.aws.amazon.com/whitepapers/latest/saas-architecture-fundamentals/control-plane-vs.-application-plane.html
  A separação entre gerenciar clientes e atender clientes. A AWS marca o texto como referência histórica; o conceito é o mesmo.

- **Microsoft, *Pricing models for a multitenant solution*** — Azure Architecture Center, 11/10/2026 · ~15 min
  https://learn.microsoft.com/en-us/azure/architecture/guide/multitenant/considerations/pricing-models
  Oito formas de cobrar e o que cada uma exige medir, inclusive quando o preço é fixo.

- **Anthropic, *Pricing*** — Claude Docs · consulta
  https://platform.claude.com/docs/en/about-claude/pricing
  Os preços por milhão de tokens usados na tabela da margem.

- **Stripe Docs, *Record usage for billing*** — docs.stripe.com · ~8 min
  https://docs.stripe.com/billing/subscriptions/usage-based/recording-usage-api
  O identificador por evento, que impede a contagem em dobro, num sistema de cobrança de verdade.

- **EnterpriseReady, *Audit Logs*** — enterpriseready.io · ~8 min
  https://www.enterpriseready.io/features/audit-log/
  As colunas que o cliente corporativo espera, por quanto tempo guardar e como exportar.

- **GitHub, *Behind GitHub's new authentication token formats*** — GitHub Blog · ~5 min
  https://blog.github.com/engineering/platform-security/behind-githubs-new-authentication-token-formats/
  Por que uma chave tem prefixo: para que um robô a reconheça quando ela vaza.

- **Fórum da Netlify, *Netlify billing horror story*** — answers.netlify.com, fev. 2024 · ~5 min
  https://answers.netlify.com/t/netlify-billing-horror-story/113392
  O relato, e a resposta do presidente da empresa, na mesma página.

### 6.4 Arquitetura de segurança

**Sugerida**

- **Adam Shostack, *Threat Modeling in the Age of AI*** — DEF CON 32, 2024 · 26 min
  https://www.youtube.com/watch?v=tYOJeChUM4M&hl=en&persist_hl=1
  As quatro perguntas na voz de quem as popularizou, com sistemas de IA no exemplo.

- **OWASP Threat Dragon** — ferramenta gratuita · consulta
  https://owasp.org/www-project-threat-dragon/
  Desenha o diagrama com as fronteiras e guarda as ameaças de cada seta. Opcional na fluência.

**Citadas na aula**

- **NIST, *SP 800-207: Zero Trust Architecture*** — Rose, Borchert, Mitchell e Connelly, ago. 2020 · seção 2, ~10 min
  https://csrc.nist.gov/pubs/sp/800/207/final
  Os sete princípios, em uma página. Serve também para responder à planilha de um cliente corporativo.

- **Microsoft, *Valet Key pattern*** — Azure Architecture Center, 30/11/2026 · ~10 min
  https://learn.microsoft.com/en-us/azure/architecture/patterns/valet-key
  Quando usar, quando não usar e o que ainda precisa ser conferido depois do envio.

- **Microsoft, *Gatekeeper pattern*** — Azure Architecture Center, 19/11/2026 · ~6 min
  https://learn.microsoft.com/en-us/azure/architecture/patterns/gatekeeper
  A peça pobre na frente da peça que tem as chaves, com o custo dito com franqueza.

- **Supabase Docs, *Create signed upload URL*** — supabase.com · ~3 min
  https://supabase.com/docs/reference/javascript/storage-from-createsigneduploadurl
  A função do exemplo, com o prazo de validade do link de envio.

- **NVD, *CVE-2025-29927*** — NIST, 21/03/2025 · ~3 min
  https://nvd.nist.gov/vuln/detail/CVE-2025-29927
  A nota da falha e as versões corrigidas.

- **Vercel, *Postmortem on Next.js Middleware bypass*** — vercel.com, mar. 2025 · ~6 min
  https://vercel.com/blog/postmortem-on-next-js-middleware-bypass
  Quem foi atingido e a recomendação de não deixar o middleware como única proteção.

- **Brian Krebs, *What We Can Learn from the Capital One Hack*** — KrebsOnSecurity, 02/08/2019 · ~8 min
  https://krebsonsecurity.com/2019/08/what-we-can-learn-from-the-capital-one-hack/
  O alcance da credencial, contado por quem apurou. Os números oficiais estão na página da empresa, capitalone.com/digital/facts2019.

### 6.5 Dados sensíveis e privacidade

**Sugerida**

- **ANPD, *International Affairs*** — gov.br · ~5 min
  https://www.gov.br/anpd/pt-br/assuntos/assuntos-internacionais/international-affairs
  Quem a ANPD já reconheceu como adequado para receber dados do Brasil. Confira a data antes de citar.

- **Supabase Docs, *Available regions*** — supabase.com · ~3 min
  https://supabase.com/docs/guides/platform/regions
  As regiões, com São Paulo, e o que fazer quando o projeto nasceu na errada.

**Citadas na aula**

- **LGPD, Lei nº 13.709/2018, texto compilado** — Planalto · arts. 5º, 11, 18, 33 e 48, ~15 min
  https://www.planalto.gov.br/ccivil_03/_ato2015-2018/2018/lei/l13709.htm
  A fonte. O art. 11 é curto e mostra o que não está na lista de hipóteses para dado sensível.

- **OWASP, *Logging Cheat Sheet*, "Data to exclude"** — OWASP Cheat Sheet Series · ~3 min a seção
  https://cheatsheetseries.owasp.org/cheatsheets/Logging_Cheat_Sheet.html
  A lista do que nunca deve ir para o log, boa para comparar com o do seu sistema.

- **Anthropic, retenção dos dados da API** — Privacy Center · ~3 min
  https://privacy.claude.com/en/articles/7996866-how-long-do-you-store-my-organization-s-data
  Por quanto tempo fica o que o seu sistema manda ao modelo, com as exceções. Ache a página igual do seu provedor.

- **OWASP, *Cryptographic Storage Cheat Sheet*** — OWASP Cheat Sheet Series · ~15 min
  https://cheatsheetseries.owasp.org/cheatsheets/Cryptographic_Storage_Cheat_Sheet.html
  Em que camada cifrar, que algoritmo usar e por que a chave mora separada do dado.

- **Supabase Docs, *Vault*** — supabase.com · ~8 min
  https://supabase.com/docs/guides/database/vault
  Para que o Vault serve, e o alerta sobre quem consegue ler a view decifrada.

- **Lei nº 13.787/2018, prontuário digital** — Planalto · ~4 min
  https://www.planalto.gov.br/ccivil_03/_ato2015-2018/2018/lei/l13787.htm
  O art. 6º: o prazo mínimo de 20 anos que muda a resposta a "apaguem tudo sobre mim".

- **Agência Gov, a sanção da ANPD à Secretaria de Saúde de Santa Catarina** — out. 2023 · ~4 min
  https://agenciagov.ebc.com.br/noticias/202310/anpd-sanciona-mais-um-orgao-publico
  Os artigos descumpridos e o que a secretaria teve de fazer, em português.

## Módulo 7

### 7.1 O LLM como componente e a escada de complexidade

**Sugerida**

- **Barry Zhang, *How We Build Effective Agents*** — AI Engineer, 04/04/2025 · 15 min, vídeo
  https://www.youtube.com/watch?v=D7_ipDqhtwk&hl=en&persist_hl=1
  Um dos autores do texto da escada, em quinze minutos, com perguntas para decidir se o caso pede um agente.

- **OpenAI, *Structured model outputs*** — documentação · ~15 min
  https://developers.openai.com/api/docs/guides/structured-outputs.md
  A mesma ideia em outro provedor. Compare o que cada um pede que você confira depois.

**Citadas na aula**

- **Claude Docs, *Context windows*** — Anthropic · ~8 min
  https://platform.claude.com/docs/en/build-with-claude/context-windows
  O que conta na janela, e por que mais contexto não é automaticamente melhor.

- **Claude Docs, *Model deprecations*** — Anthropic · consulta
  https://platform.claude.com/docs/en/about-claude/model-deprecations
  O aviso mínimo e a data em que cada modelo deixa de responder. Bom para ver que versão de modelo vence.

- **Chip Huyen, *Building A Generative AI Platform*** — 25/07/2024 · ~35 min
  https://huyenchip.com/2024/07/25/genai-platform.html
  A ordem em que as camadas costumam aparecer, com o problema que faz cada uma entrar.

- **Anthropic, *Building effective agents*** — 19/12/2024 · ~15 min
  https://www.anthropic.com/engineering/building-effective-agents
  A diferença entre workflow e agente e os cinco desenhos do meio da escada. As ferramentas citadas mudaram; a escada não.

- **Azure Architecture Center, *AI agent orchestration patterns*** — Microsoft, atualizado em 09/12/2026 · ~25 min
  https://learn.microsoft.com/en-us/azure/architecture/ai-ml/guide/ai-agent-design-patterns
  A tabela do começo compara os degraus. O resto serve quando houver mais de um agente.

- **Claude Docs, *Structured outputs*** — Anthropic · ~12 min
  https://platform.claude.com/docs/en/build-with-claude/structured-outputs
  O que é garantido, o que não é, e quando a resposta pode sair fora do schema.

- **LinkedIn, *Musings on building a Generative AI product*** — Juan Pablo Bottaro e Karthik R., 25/04/2024 · ~12 min
  https://www.linkedin.com/blog/engineering/generative-ai/musings-on-building-a-generative-ai-product
  O relato de quem fez: o primeiro mês, os quatro seguintes e o leitor de formato tolerante.

### 7.2 Evals: medir antes de otimizar

**Sugerida**

- **Hamel Husain, *AI Eval Concepts Explained in 15 Minutes*** — vídeo · 14 min
  https://www.youtube.com/watch?v=3rlYBCDK0K4&hl=en&persist_hl=1
  Análise de erro a partir de 2:57, avaliadores automáticos em 6:55 e as armadilhas em 10:18.

- **Hamel Husain, *Your AI Product Needs Evals*** — 29/03/2024 · ~20 min
  https://hamel.dev/blog/posts/evals/
  O texto que popularizou o assunto, com um produto real do começo ao fim.

- **Stanford CME295, *Lecture 7*** — vídeo · 1h45
  https://www.youtube.com/watch?v=uoSynlTDyMs&hl=en&persist_hl=1
  Para ver a teoria: pass@k em 17:14, LLM-juiz em 33:48 e as manias do juiz em 44:27.

- **Langfuse, o repositório** — aberto · consulta
  https://github.com/langfuse/langfuse
  Guarda traces, versões de prompt e notas. Dá para rodar na própria máquina.

**Citadas na aula**

- **Hamel Husain e Shreya Shankar, *Evals FAQ*** — atualizado em 28/11/2026 · consulta por pergunta
  https://hamel.dev/blog/posts/evals-faq/
  Respostas curtas de quem ensina isso: quantas conversas ler, quando parar, juiz do mesmo modelo, o que pôr no CI.

- **Anthropic, *Demystifying evals for AI agents*** — 09/01/2026 · ~25 min
  https://www.anthropic.com/engineering/demystifying-evals-for-ai-agents
  O vocabulário da aula: transcrição, resultado, capacidade, regressão, pass@k e pass^k, com um roteiro para começar.

- **Claude Docs, *Define success criteria and build evaluations*** — Anthropic · ~15 min
  https://platform.claude.com/docs/en/test-and-evaluate/develop-tests
  Exemplos de avaliador em código e de prompt de juiz, com a resposta em sim ou não.

- **promptfoo Docs, *CI/CD integration*** — promptfoo.dev · ~10 min
  https://www.promptfoo.dev/docs/integrations/ci-cd/
  Como pôr uma suíte de verdade no CI e fazê-la barrar o merge. É a ferramenta aberta que ocupa o lugar do laboratório.

- **Anthropic, *A postmortem of three recent issues*** — 17/09/2025 · ~12 min
  https://www.anthropic.com/engineering/a-postmortem-of-three-recent-issues
  Três defeitos ao mesmo tempo, e o trecho honesto sobre por que as avaliações não viram.

### 7.3 RAG: ingestão, recuperação e avaliação

**Sugerida**

- **Hello Interview, *Vector Databases Explained for System Design Interviews*** — 18/10/2026 · 25 min, vídeo
  https://www.youtube.com/watch?v=Fq73E8DQprc&hl=en&persist_hl=1
  O que é um embedding, como o índice aproximado procura e quando o Postgres basta.

- **pgvector, o repositório** — aberto · consulta
  https://github.com/pgvector/pgvector
  As seções sobre filtro e sobre vários clientes no mesmo índice são as que decidem o desenho.

- **Stanford CS329Z, *Lecture 3: RAG*** — Stanford Online · 1h16, vídeo
  https://www.youtube.com/watch?v=psLc-46GqY0&hl=en&persist_hl=1
  Corte em 23:28, palavra contra sentido em 48:42, métricas e híbrida em 55:42, modos de falha em 1:14:29.

- **Docling, o repositório** — MIT · consulta
  https://github.com/docling-project/docling
  Lê PDF com tabela, página escaneada e planilha, e devolve texto com estrutura. Roda na própria máquina.

**Citadas na aula**

- **Azure Architecture Center, *Claim-Check pattern*** — Microsoft, atualizado em 19/11/2026 · ~8 min
  https://learn.microsoft.com/en-us/azure/architecture/patterns/claim-check
  Por que a fila leva a referência, e não o arquivo, e o cuidado com a ordem de gravar e avisar.

- **Anthropic, *Introducing Contextual Retrieval*** — 19/09/2024 · ~15 min
  https://www.anthropic.com/news/contextual-retrieval
  O exemplo do código de erro, a frase de contexto em cada trecho e quanto cada etapa reduziu a falha.

- **Supabase Docs, *Hybrid search*** — supabase.com · ~10 min
  https://supabase.com/docs/guides/ai/hybrid-search
  A mesma fusão do laboratório numa função de Postgres pronta para produção.

- **OWASP, *RAG Security Cheat Sheet*** — OWASP Cheat Sheet Series · ~15 min
  https://cheatsheetseries.owasp.org/cheatsheets/RAG_Security_Cheat_Sheet.html
  Permissão na hora da busca, exclusão que alcança os trechos e a lista do que não fazer.

- **CBC News, *Air Canada found liable for chatbot's bad advice on plane tickets*** — 15/02/2024 · ~6 min
  https://www.cbc.ca/news/canada/british-columbia/air-canada-chatbot-lawsuit-1.7116416
  O argumento da empresa e a resposta do tribunal, com as frases da decisão.

### 7.4 Agentes, ferramentas e contexto

**Sugerida**

- **Dex Horthy, *12-Factor Agents*** — AI Engineer · vídeo
  https://www.youtube.com/watch?v=8kMaTybvDUw&hl=en&persist_hl=1
  Por que os agentes que funcionam são, em boa parte, programa comum. Ferramenta como saída estruturada e laço sob seu controle.

- **AWS Well-Architected, *Agentic AI Lens*** — 10/06/2026 · consulta
  https://docs.aws.amazon.com/wellarchitected/latest/agentic-ai-lens/agentic-ai-lens.html
  Lista de perguntas para revisar um agente antes de produção: papel, limites, identidade e custo.

- **Cognition, *Don't Build Multi-Agents*** — Walden Yan, 12/06/2025 · ~10 min
  https://cognition.com/blog/dont-build-multi-agents
  O exemplo do jogo com o pássaro no estilo errado, e por que decisão não contada quebra o trabalho.

**Citadas na aula**

- **Anthropic, *Writing effective tools for agents*** — 11/09/2025 · ~20 min
  https://www.anthropic.com/engineering/writing-tools-for-agents
  Buscar em vez de listar, resposta curta e erro que ensina, com exemplos lado a lado.

- **Model Context Protocol, *Security Best Practices*** — especificação de 28/07/2026 · ~20 min
  https://modelcontextprotocol.io/specification/latest/basic/security_best_practices
  Deputado confuso, token repassado e handle roubado, cada um com o que o servidor é obrigado a fazer.

- **Anthropic, *Effective context engineering for AI agents*** — 29/09/2025 · ~18 min
  https://www.anthropic.com/engineering/effective-context-engineering-for-ai-agents
  O orçamento de atenção e as técnicas da aula, com o que cada uma perde.

- **Anthropic, *How we built our multi-agent research system*** — 13/06/2025 · ~20 min
  https://www.anthropic.com/engineering/multi-agent-research-system
  De onde vêm o 4x e o 15x, quando se pagou e os primeiros erros.

- **Cognition, *Multi-Agents: What's Actually Working*** — 22/04/2026 · ~12 min
  https://cognition.com/blog/multi-agents-working
  A revisão de quem tinha escrito "não construa multiagentes": muitos contribuem, um escreve.

- **Simon Willison, *Supabase MCP can leak your entire SQL database*** — 06/07/2025 · ~5 min
  https://simonwillison.net/2025/Jul/6/supabase-mcp-lethal-trifecta/
  O caso, passo a passo, e as três pernas apontadas.

### 7.5 Agentes duráveis e humano no loop

**Sugerida**

- **Vercel, *Workflows*** — Vercel Docs, 16/12/2026 · ~10 min
  https://vercel.com/docs/workflows
  A mesma ideia para quem está só na Vercel: passos gravados e espera por aprovação sem gastar computação.

- **DBOS, *Versioning & Upgrading TypeScript Workflow Code*** — DBOS Docs, TypeScript · ~8 min
  https://docs.dbos.dev/typescript/tutorials/upgrading-workflows
  O que fazer quando o código muda e ainda há fluxos esperando.

- **Andrej Karpathy, *Software Is Changing (Again)*** — Y Combinator, jun. 2025 · 39 min
  https://www.youtube.com/watch?v=LCEmiRjPEtQ&hl=en&persist_hl=1
  De onde vem a imagem do controle deslizante de autonomia.

- **AWS re:Invent 2025, *Implementing Human-in-the-Loop Controls for Multi-Agent AI Systems (CNS428)*** — AWS Events, dez. 2025 · 18 min
  https://www.youtube.com/watch?v=SC3pHo-CycI&hl=en&persist_hl=1
  A pausa para aprovação montada com serviços da AWS. Compare as peças com as da aula.

**Citadas na aula**

- **HumanLayer, *12-Factor Agents*** — Dex Horthy, GitHub · ~30 min
  https://github.com/humanlayer/12-factor-agents
  Os fatores 5, 6, 7 e 12 são esta aula: um estado só, pausar e retomar, falar com gente por ferramenta.

- **Vercel, *Configuring Maximum Duration for Vercel Functions*** — Vercel Docs, 16/12/2026 · consulta
  https://vercel.com/docs/functions/configuring-functions/duration
  Quanto tempo uma função pode durar em cada plano. Confira antes de citar: esse número muda.

- **DBOS, *Durable Workflows in TypeScript*** — DBOS Docs, TypeScript · ~10 min
  https://docs.dbos.dev/typescript/tutorials/workflow-tutorial
  As garantias do motor em poucas linhas: o passo roda pelo menos uma vez e, depois de terminar, nunca mais.

- **AWS, *AGENTREL02-BP05*** — Well-Architected, Agentic AI Lens · ~10 min
  https://docs.aws.amazon.com/wellarchitected/latest/agentic-ai-lens/agentrel02-bp05.html
  Os três níveis por impacto e reversibilidade, o que mostrar a quem revisa e os erros comuns.

- **Fortune, *AI-powered coding tool wiped out a software company's database*** — fortune.com, 23/07/2025 · ~5 min
  https://fortune.com/2025/07/23/ai-coding-tool-replit-wiped-database-called-it-a-catastrophic-failure/
  O caso Replit e SaaStr, com a resposta do presidente da empresa.

### 7.6 Gateway de LLM e fallback de provedor

**Sugerida**

- **Kanish Manuja, *Productionizing LLM Gateways: Architecture, Tradeoffs and Hard Lessons*** — Twilio, AI Engineer, ago. 2026 · 16 min
  https://www.youtube.com/watch?v=zrZ1amZBSPw&hl=en&persist_hl=1
  O relato de quem opera um gateway numa empresa que vive de mensagem.

- **LiteLLM, *Budget Reservation*** — LiteLLM Docs · ~5 min
  https://docs.litellm.ai/docs/proxy/budget_reservation
  A reserva do laboratório, numa ferramenta de produção, com o aviso sobre várias cópias.

- **Cloudflare, *AI Gateway: Caching*** — Cloudflare Docs · ~5 min
  https://developers.cloudflare.com/ai-gateway/features/caching/
  O que entra na chave do cache, e o que muda quando você define a sua.

**Citadas na aula**

- **Chip Huyen, *Building A Generative AI Platform*** — blog da autora, 25/07/2024 · ~40 min
  https://huyenchip.com/2024/07/25/genai-platform.html
  Onde o gateway entra no desenho inteiro, e por que ela desconfia do cache semântico.

- **Vercel, *AI Gateway*** — Vercel Docs, 16/12/2026 · ~5 min
  https://vercel.com/docs/ai-gateway
  Um gateway hospedado: o que ele faz, quanto cobra e como se liga a sua própria chave.

- **Anthropic, *Errors*** — Claude Docs · ~5 min
  https://platform.claude.com/docs/en/api/errors
  Cada código, o que ele quer dizer e o que a biblioteca já repete sozinha.

- **Amazon, *Avoiding fallback in distributed systems*** — Amazon Builders' Library · ~15 min
  https://builder.aws.com/content/3EuS9Sakq7L3VLQIF3qzfMfke1Y/avoiding-fallback-in-distributed-systems
  A história de 2001, e o argumento para manter os dois caminhos em uso o tempo todo.

- **Vercel, *AI Gateway: Budgets*** — Vercel Docs, 08/12/2026 · ~5 min
  https://vercel.com/docs/ai-gateway/observability-and-spend/budgets
  O teto mole explicado por quem o oferece: confere no começo, e o pedido que cruza termina.

- **OpenAI, *API, ChatGPT & Sora Facing Issues*** — status.openai.com, dez. 2024 · ~8 min
  https://status.openai.com/incidents/ctrsv3lwd797
  A linha do tempo e a causa, contadas pela empresa.

### 7.7 Custo, latência, qualidade e escolha de modelo

**Sugerida**

- **Anthropic, *Batch processing*** — Claude Docs · ~10 min
  https://platform.claude.com/docs/en/build-with-claude/batch-processing
  Metade do preço para o que pode esperar, com os limites e o prazo.

- **Chip Huyen, *AI Engineering Anti-patterns*** — Craft Conference, publicado em abr. 2026 · 44 min
  https://www.youtube.com/watch?v=PKtR41eEVDU&hl=en&persist_hl=1
  Erros comuns de quem põe IA em produção, por quem escreveu o livro da área.

- **Chip Huyen, *AI Engineering*: material de apoio** — GitHub · consulta
  https://github.com/chiphuyen/aie-book
  Resumos e leituras do livro; os capítulos 4 e 9 tratam de escolher modelo e de custo.

**Citadas na aula**

- **Anthropic, *Pricing*** — Claude Docs · consulta
  https://platform.claude.com/docs/en/about-claude/pricing
  As quatro parcelas da conta, modelo por modelo, e o desconto do Batch.

- **Anthropic, *Prompt caching*** — Claude Docs · ~20 min
  https://platform.claude.com/docs/en/build-with-claude/prompt-caching
  O que invalida o cache, o tamanho mínimo por modelo e como ler o `usage`.

- **Anthropic, *Optimizing for cost and intelligence*** — Claude Docs · ~25 min
  https://platform.claude.com/docs/en/about-claude/models/optimizing-for-cost-and-intelligence
  As alavancas na ordem em que vale tentar, com medidas de cache, de cascata e de custo por tarefa resolvida.

- **Anthropic, *Rate limits*** — Claude Docs · ~10 min
  https://platform.claude.com/docs/en/api/rate-limits
  RPM, ITPM e OTPM por faixa e por modelo, e o que conta em cada um.

- **Michael Truell, *Clarifying our pricing*** — blog da Cursor, 04/07/2025 · ~4 min
  https://cursor.com/blog/june-2025-pricing
  O pedido de desculpas e a explicação de por que contar pedidos deixou de funcionar.

## Módulo 8

### 8.1 A conversa com o cliente e o roteiro de um caso

**Sugerida**

- **Hello Interview, *How to Answer Any System Design Interview (The Delivery Framework)*** — YouTube, 10/11/2026 · 14 min
  https://www.youtube.com/watch?v=FkLAEAcQXcc&hl=en&persist_hl=1
  O roteiro mais usado hoje para entrevista. Serve para os passos 2 a 5 do nosso.

- **Gregor Hohpe, *Thinking Like an Architect*** — NDC London 2025, YouTube, 04/03/2025 · 1h02
  https://www.youtube.com/watch?v=xtxfrxf0mfE&hl=en&persist_hl=1
  O elevador entre a sala das máquinas e a cobertura, contado pelo autor da imagem.

- **Mark Richards, *Lesson 224: Creating an Architecture Narrative*** — YouTube, 04/10/2026 · 12 min
  https://www.youtube.com/watch?v=YgOhcG6bgtA&hl=en&persist_hl=1
  Uma aula curta só sobre contar a arquitetura como história.

**Citadas na aula**

- **Microsoft, *Architectural considerations for a multitenant solution*** — Azure Architecture Center, 30/10/2025 · ~8 min
  https://learn.microsoft.com/en-us/azure/architecture/guide/multitenant/considerations/overview
  A lista de perguntas a fazer quando o cliente vai atender outros clientes. Boa para levar impressa à reunião.

- **Donne Martin, *The System Design Primer*** — GitHub, seção "How to approach a system design interview question" · ~5 min
  https://github.com/donnemartin/system-design-primer
  O roteiro de entrevista em quatro passos. Compare com os nove da aula e veja o que falta nas pontas.

- **Meta, *Pricing on the WhatsApp Business Platform*** — developers.facebook.com, preços desde 01/10/2026 · ~10 min
  https://developers.facebook.com/documentation/business-messaging/whatsapp/pricing
  De onde saem o preço por mensagem no Brasil e as mil mensagens de serviço grátis por mês.

- **Supabase, *Pricing*** — supabase.com · ~3 min
  https://supabase.com/pricing
  O plano Pro e o adicional de recuperação por minuto, os dois números da conversa sobre backup com a Marta.

### 8.2 Caso: pagamento, assinatura e créditos de IA

**Sugerida**

- **Arpit Bhayani, *Build a robust Payments service using Idempotency Keys*** — YouTube, abr. 2022 · 17 min
  https://www.youtube.com/watch?v=m6DtqSb1BDM&hl=en&persist_hl=1
  A chave de idempotência explicada no quadro, do ponto de vista de quem escreve o serviço de pagamento.

- **Chris Richardson, *Pattern: Transactional outbox*** — microservices.io · ~5 min
  https://microservices.io/patterns/data/transactional-outbox.html
  O passo 2 do desenho, "aviso e trabalho na mesma transação", na forma de padrão.

**Citadas na aula**

- **Stripe, *How subscriptions work*** — docs.stripe.com · ~12 min
  https://docs.stripe.com/billing/subscriptions/overview
  Os estados da assinatura, um por um, e o aviso de que `active` pode vir antes do dinheiro.

- **Stripe, *Boleto payments*** — docs.stripe.com · ~6 min
  https://docs.stripe.com/payments/boleto
  Prazo de confirmação, vencimento e o que acontece com reembolso, com os números do Brasil.

- **Stripe, *Fulfill orders*** — docs.stripe.com · ~8 min
  https://docs.stripe.com/checkout/fulfillment
  Diz com todas as letras que a entrega pode ser chamada várias vezes, até ao mesmo tempo, para a mesma compra.

- **Stripe, *Idempotent requests*** — docs.stripe.com · ~3 min
  https://docs.stripe.com/api/idempotent_requests
  O que a chave guarda, por quanto tempo e o que acontece se você repetir com outros dados.

- **Standard Webhooks, *Specification 1.0.0*** — GitHub · ~12 min
  https://github.com/standard-webhooks/standard-webhooks/blob/main/spec/standard-webhooks.md
  O lado de quem envia: id que não muda, assinatura, novas tentativas. Útil no dia em que o seu sistema avisar outros.

- **Stripe, *Process undelivered webhook events*** — docs.stripe.com · ~4 min
  https://docs.stripe.com/webhooks/process-undelivered-events
  Como recuperar avisos perdidos, e o limite de 30 dias que obriga a comparar pagamentos.

- **Twilio, *Billing incident post-mortem*** — twilio.com, jul. 2013 · ~7 min
  https://www.twilio.com/blog/2013/07/billing-incident-post-mortem-breakdown-analysis-and-root-cause.html
  O relato do ciclo de cobrança e de como o livro de partida dobrada permitiu refazer os saldos.

### 8.3 Caso: assistente com RAG para empresas (SaaS multi-cliente com IA)

**Sugerida**

- **Calvin Qi e Chang She, *Scaling Enterprise-Grade RAG: Lessons from Legal Frontier*** — AI Engineer, YouTube, 29/07/2025 · 17 min
  https://www.youtube.com/watch?v=W1MiZChnkfA&hl=en&persist_hl=1
  Este mesmo caso com milhões de documentos jurídicos, e como eles avaliam em três camadas.

- **AWS, *Transforming from SaaS to multi-tenant agentic SaaS (SAS304)*** — re:Invent 2025, YouTube · 1h00
  https://www.youtube.com/watch?v=YOQlbZojPB4&hl=en&persist_hl=1
  Como levar o cliente certo do login até a chamada ao modelo. Os serviços são da AWS; o desenho serve em qualquer lugar.

- **AWS, *Generative AI Lens*** — Well-Architected, 19/11/2025 · consulta
  https://docs.aws.amazon.com/wellarchitected/latest/generative-ai-lens/generative-ai-lens.html
  Perguntas de revisão para sistemas com IA generativa, separadas por pilar.

**Citadas na aula**

- **Anthropic, *Pricing*** — platform.claude.com · ~5 min
  https://platform.claude.com/docs/en/about-claude/pricing
  O preço por milhão de tokens de cada modelo, para refazer a conta com os números dele.

- **OWASP, *RAG Security Cheat Sheet*** — OWASP Cheat Sheet Series · ~12 min
  https://cheatsheetseries.owasp.org/cheatsheets/RAG_Security_Cheat_Sheet.html
  Permissão na hora da busca, exclusão que se propaga e cache separado por permissão, em lista de conferência.

- **pgvector, *Filtering* e *Iterative index scans*** — GitHub, README da versão 1.0 · ~6 min
  https://github.com/pgvector/pgvector
  Por que um filtro apertado pode devolver menos resultados do que você pediu, e o que mudou na 1.0.

- **Anthropic, *How long do you store my organization's data?*** — privacy.claude.com · ~3 min
  https://privacy.claude.com/en/articles/7996866-how-long-do-you-store-my-organization-s-data
  Quanto tempo o que você envia pela API fica guardado, e as exceções.

- **Brasil, *Lei 13.709/2018 (LGPD)*** — planalto.gov.br, em português · arts. 11, 18, 33 e 46, ~10 min
  https://www.planalto.gov.br/ccivil_03/_ato2015-2018/2018/lei/l13709.htm
  Dado sensível, pedido de eliminação, transferência internacional e segurança desde a concepção, no texto da lei.

- **UpGuard, *Asana discloses data exposure bug in MCP server*** — jun. 2025 · ~5 min
  https://www.upguard.com/blog/asana-discloses-data-exposure-bug-in-mcp-server
  A linha do tempo do caso em que a camada de IA não herdou a separação entre clientes.

### 8.4 Caso: agente com ferramentas que age no mundo

**Sugerida**

- **HumanLayer, *12-Factor Agents*** — GitHub · ~30 min
  https://github.com/humanlayer/12-factor-agents
  Doze decisões de desenho. Comece pela 7 (falar com pessoas por ferramenta) e pela 8 (o fluxo é seu).

- **Anthropic, *How we built our multi-agent research system*** — jun. 2025 · ~15 min
  https://www.anthropic.com/engineering/multi-agent-research-system
  Um agente longo em produção: retomar de onde parou, acompanhar sem ler conteúdo e publicar versão nova sem derrubar quem está no meio.

- **Microsoft, *AI agent orchestration patterns*** — Azure Architecture Center, 09/12/2026 · ~15 min
  https://learn.microsoft.com/en-us/azure/architecture/ai-ml/guide/ai-agent-design-patterns
  Para o dia em que alguém propuser vários agentes. O texto diz que um só, com ferramentas, costuma ser o ponto de partida certo.

- **Stanford CS329Z, *Lecture 12: How to Evaluate AI Agents, Benchmark Design*** — John Yang, YouTube, 26/11/2026 · 1h21
  https://www.youtube.com/watch?v=_iVIugwpiUI&hl=en&persist_hl=1
  Como se desenha uma prova para agentes. É sobre benchmark, e não sobre teste de produção; as armadilhas são parecidas.

**Citadas na aula**

- **WhatsApp, *Política do WhatsApp Business*** — whatsappbusiness.com, em português, 01/01/2026 · ~6 min
  https://whatsappbusiness.com/pt-br/policy/
  A exigência de um caminho rápido e claro até uma pessoa quando a conversa é automatizada, e os limites para saúde.

- **AWS, *Agentic AI Lens*** — Well-Architected, 10/06/2026 · consulta
  https://docs.aws.amazon.com/wellarchitected/latest/agentic-ai-lens/agentic-ai-lens.html
  Fazer sozinho, avisar ou pedir aprovação, conforme o impacto e a chance de desfazer, na forma de perguntas de revisão.

- **Simon Willison, *The lethal trifecta for AI agents*** — simonwillison.net, 16/06/2025 · ~8 min
  https://simonwillison.net/2025/Jun/16/the-lethal-trifecta/
  As três pontas, e por que um filtro que acerta 95% é nota de reprovação em segurança.

- **Anthropic, *Demystifying evals for AI agents*** — jan. 2026 · ~20 min
  https://www.anthropic.com/engineering/demystifying-evals-for-ai-agents
  Estado final, pass^k e de onde tirar os primeiros casos. É a base deste marco.

- **Fortune, *AI-powered coding tool wiped out a software company's database*** — 23/07/2025 · ~5 min
  https://fortune.com/2025/07/23/ai-coding-tool-replit-wiped-database-called-it-a-catastrophic-failure/
  O caso da Replit, com o que a empresa mudou depois.

### 8.5 Caso: sistema herdado de cliente, avaliar e sanear

**Sugerida**

- **Adam Tornhill, *Prioritizing Technical Debt as If Time & Money Matters*** — GOTO 2020, YouTube · 36 min
  https://www.youtube.com/watch?v=A2N58uQxclI&hl=en&persist_hl=1
  A ideia do hotspot contada pelo autor, em repositórios grandes e conhecidos.

- **Martin Fowler, *Technical Debt Quadrant*** — martinfowler.com, 14/10/2009 · ~3 min
  https://martinfowler.com/bliki/TechnicalDebtQuadrant.html
  Prudente ou imprudente, assumida ou por descuido: quatro nomes que melhoram a conversa com o cliente.

**Citadas na aula**

- **Matt Palmer, *Statement on CVE-2025-48757*** — mattpalmer.io, maio de 2025 · ~5 min
  https://mattpalmer.io/posts/2025/05/CVE-2025-48757/
  O relato de quem achou a falha dos projetos gerados pela Lovable, com a linha do tempo.

- **Supabase, *Row Level Security*** — supabase.com · ~10 min
  https://supabase.com/docs/guides/database/postgres/row-level-security
  O que acontece com uma tabela exposta sem RLS, e quem passa por cima dela.

- **Adam Tornhill, *code-maat*** — GitHub, GPL-3.0 · ~8 min
  https://github.com/adamtornhill/code-maat
  A ferramenta que tira hotspots e acoplamento de mudança do Git em repositório grande. Pede Java.

- **Microsoft, *Performance antipatterns for cloud applications*** — Azure Architecture Center · consulta
  https://learn.microsoft.com/en-us/azure/architecture/antipatterns/
  Dez defeitos com nome, sintoma e conserto. Serve de lista de conferência para um sistema que você não conhece.

- **AWS, *Well-Architected Framework*** — introdução, 16/11/2026 · ~5 min
  https://docs.aws.amazon.com/wellarchitected/latest/framework/welcome.html
  A revisão como conversa construtiva, e não como auditoria. Vale ler antes de escrever a primeira linha da tabela.

- **Cartwright, Horn e Lewis, *Patterns of Legacy Displacement*** — martinfowler.com, 05/03/2024 · ~20 min
  https://martinfowler.com/articles/patterns-legacy-displacement/
  Fatiar por resultado, arquitetura de transição e a armadilha de copiar tudo o que o antigo faz.

- **Microsoft, *Strangler Fig pattern*** — Azure Architecture Center, 24/11/2026 · ~7 min
  https://learn.microsoft.com/en-us/azure/architecture/patterns/strangler-fig
  Os passos da troca aos poucos e, principalmente, quando não usar.

## Módulo 9

### 9.1 Arquitetura evolutiva: fitness functions, entrega progressiva e dívida

**Sugerida**

- **Ward Cunningham, *Debt Metaphor*** — YouTube, fev/2009 · 4:44
  https://www.youtube.com/watch?v=pqeJFYwnkjE&hl=en&persist_hl=1
  Quem criou a metáfora explica o que quis dizer, e o que nunca quis: defender código malfeito. Marco `divida-tecnica`.

- **Building Evolutionary Architectures** — GOTO 2023, YouTube · 46:08
  https://www.youtube.com/watch?v=m2ZlX1je3as&hl=en&persist_hl=1
  Para depois da aula: a ideia inteira, com exemplos de guardião além dos quatro daqui.

- **Prioritizing Technical Debt as If Time & Money Matters** — Adam Tornhill, GOTO, dez/2020 · 35:36
  https://www.youtube.com/watch?v=A2N58uQxclI&hl=en&persist_hl=1
  Como achar no histórico do Git onde o juro mora. Par da 8.5.

**Citadas na aula**

- **Fitness Function Katas** — site do livro *Building Evolutionary Architectures* · ~5 min de leitura
  https://evolutionaryarchitecture.com/ffkatas/index.html
  A definição original, em um parágrafo, e exercícios prontos para fazer em grupo.

- **dependency-cruiser** — Sander Verweij, repositório · consulta
  https://github.com/sverweij/dependency-cruiser
  A ferramenta de fronteira entre módulos do laboratório. Vale para achar a regra que se quer escrever.

- **oasdiff** — site da ferramenta · consulta
  https://www.oasdiff.com/
  O que ela considera quebra de contrato numa API. É a versão pronta do guardião de contrato que ele conserta à mão.

- **Supabase CLI, *supabase issues*** — documentação do Supabase · consulta
  https://supabase.com/docs/reference/cli/supabase-issues
  A verificação pronta de segurança e desempenho. Atenção ao padrão: sem `--fail-on`, ela mostra o problema e termina em zero.

- **Feature Toggles (aka Feature Flags)** — Pete Hodgson, out/2017 · longo; a seção "Managing the carrying cost" basta
  https://martinfowler.com/articles/feature-toggles.html
  Os quatro tipos de flag, quanto cada um deve viver e por que toda flag tem custo de carregar.

- **SEC, ordem contra a Knight Capital** — SEC, out/2013 · PDF, consulta
  https://www.sec.gov/litigation/admin/2013/34-70694.pdf
  A fonte do caso real, com a flag reaproveitada, o oitavo servidor e os 97 emails.

- **Cloudflare outage on December 5, 2025** — Cloudflare, dez/2025 · ~8 min de leitura
  https://blog.cloudflare.com/5-december-2025-outage/
  A chave de desligar que nunca tinha sido usada naquele tipo de regra.

- **Technical Debt Quadrant** — Martin Fowler, out/2009 · ~3 min de leitura
  https://martinfowler.com/bliki/TechnicalDebtQuadrant.html
  A tabela da aula, com o motivo de a dívida prudente e sem querer acontecer com time bom.

- **Debt Behind the AI Boom** — estudo no arXiv, 2026 · resumo, ~2 min
  https://arxiv.org/abs/2603.28592
  De onde saem os 22,7%. Leia junto com o próximo, que aponta para outro lado.

- **Will It Survive?** — estudo no arXiv, 2026 · resumo, ~2 min
  https://arxiv.org/abs/2601.16809
  O estudo que não viu o código de agente ser mexido mais cedo que o humano.

### 9.2 Documentar e revisar a arquitetura

**Sugerida**

- **Conventional Comments** — conventionalcomments.org · ~4 min de leitura
  https://conventionalcomments.org/
  Um jeito combinado de rotular comentário de revisão. Útil se o time dele discute muito por tom. Marco `revisar-o-outro`.

**Citadas na aula**

- **arc42, visão geral do modelo** — arc42, CC BY-SA 4.0 · ~5 min de leitura
  https://arc42.org/overview
  As doze partes, com uma linha sobre cada uma. Serve de lista para conferir o que falta.

- **arc42 em português** — repositório do modelo · consulta
  https://github.com/arc42/arc42-template/tree/main/PT
  O texto do modelo traduzido, para copiar só as partes que ele vai usar.

- **Design Docs at Google** — Malte Ubl, jul/2020 · ~12 min de leitura
  https://www.industrialempathy.com/posts/design-docs-at-google/
  O que entra num design doc, o tamanho certo e quando não vale escrever um.

- **O processo de revisão** — AWS Well-Architected, em português · ~5 min de leitura
  https://docs.aws.amazon.com/pt_br/wellarchitected/latest/framework/the-review-process.html
  Horas, e não dias; conversa, e não auditoria. Traz respostas para "estamos muito ocupados".

- **AWS Well-Architected Framework** — AWS, edição de nov/2026 · consulta
  https://docs.aws.amazon.com/wellarchitected/latest/framework/welcome.html
  Todas as perguntas dos seis pilares, agora num documento só. Use o menu para sortear duas por pilar.

- **Generative AI Lens** — AWS, nov/2025 · consulta
  https://docs.aws.amazon.com/wellarchitected/latest/generative-ai-lens/generative-ai-lens.html
  As perguntas extras para sistema com modelo de linguagem.

- **Agentic AI Lens** — AWS, jun/2026 · consulta
  https://docs.aws.amazon.com/wellarchitected/latest/agentic-ai-lens/agentic-ai-lens.html
  As perguntas extras para quando o modelo age sozinho: identidade, limites, custo do raciocínio.

- **Risk-storming** — Simon Brown, CC BY 4.0 · ~5 min de leitura
  https://riskstorming.com/
  O passo a passo da técnica em grupo, com a nota de 1 a 9.

- **How to write code review comments** — Google, eng-practices · ~4 min de leitura
  https://google.github.io/eng-practices/review/reviewer/comments.html
  Falar do código e não da pessoa, explicar o porquê e rotular o que é detalhe. Vale igual para arquitetura.

- **C4 model** — Simon Brown · consulta
  https://c4model.com/
  Os níveis do mapa, para decidir qual deles merece ser mantido. Quase sempre, só os dois primeiros.

### 9.3 Estratégia de testes: o que provar, em que camada

**Sugerida**

- **How a read replica almost took down its primary database** — Photoroom, out/2026 · ~15 min de leitura
  https://www.photoroom.com/inside-photoroom/how-a-read-replica-almost-took-down-its-primary-database
  A fonte do caso real. A lição 5 é a do banco de teste quase vazio; a 6, a de transformar lição em verificação automática.

**Citadas na aula**

- **Test Coverage** — Martin Fowler, bliki · ~3 min de leitura
  https://martinfowler.com/bliki/TestCoverage.html
  Por que cobertura serve para achar o que falta testar, e não para dizer se os testes são bons.

- **The Practical Test Pyramid** — Ham Vocke, fev/2018 · longo; a parte de integração basta
  https://martinfowler.com/articles/practical-test-pyramid.html
  A pirâmide com exemplos, e o conselho de rodar a dependência de verdade na própria máquina.

- **The Testing Trophy and Testing Classifications** — Kent C. Dodds, jun/2021 · ~7 min de leitura
  https://kentcdodds.com/blog/the-testing-trophy-and-testing-classifications
  O outro formato, explicado por quem o desenhou, com o que cada camada quer dizer.

- **Software Engineering at Google, capítulo 11** — Adam Bender, O'Reilly, livre na web · longo, consulta
  https://abseil.io/resources/swe-book/html/ch11.html
  O corte por tamanho (pequeno, médio, grande) e a conta do teste instável.

- **Test Row Level Security policies with pgTAP** — documentação do Supabase · ~10 min de leitura
  https://supabase.com/docs/guides/database/postgres/testing-row-level-security
  Os dois caminhos para provar a RLS, em SQL e pelo cliente, e por que a alteração barrada não dá erro.

- **Playwright, *Best Practices*** — documentação do Playwright · ~10 min de leitura
  https://playwright.dev/docs/best-practices
  Como escrever ponta a ponta que não quebra à toa: o que o usuário vê, um teste isolado do outro, nada de terceiros.
