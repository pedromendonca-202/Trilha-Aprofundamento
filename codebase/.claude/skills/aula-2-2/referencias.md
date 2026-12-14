# Referências, aula 2.2

Formato dos itens: bullet de três linhas, título, link, por que vale. É esse formato
que o `REFERENCIAS.md` da raiz lê. A prosa fora dos bullets é instrução para você,
o tutor, e não chega ao aluno.

Quase tudo é em inglês. Em português há três leituras: a página de APIs e a de mensagens mortas da Microsoft e o texto do TabNews. Se ele for ler uma coisa só, que seja o *Tolerant Reader*, que é curto e cobre a metade da aula.

## Citadas

Link solto no parágrafo em que o assunto aparece. Sem convite, sem cerimônia, sem parar a aula.

**marco `um-dono`**

- **Martin Fowler, *Integration Database*** — martinfowler.com, 2004, revisto em 2015 · ~2 min de leitura
  https://martinfowler.com/bliki/IntegrationDatabase.html
  O que se ganha e o que se perde quando vários programas gravam no mesmo banco. Meia página, com o lado bom dito também.

- **GOV.UK Developer Docs, *Rename a country*** — governo britânico, dez/2026 · consulta
  https://docs.publishing.service.gov.uk/manual/rename-a-country.html
  O caso real: seis blocos de trabalho e oito repositórios para trocar um nome. O bloco 6 mostra os dois PRs, um para aceitar os dois nomes e outro para largar o velho.

**marco `regra-num-lugar`**

- **openstatus, ADR 0001, *Workspace business logic lives in a framework-agnostic services layer*** — GitHub, mai/2026 · ~5 min de leitura
  https://github.com/openstatusHQ/openstatus/blob/main/docs/adr/0001-business-logic-lives-in-the-services-layer.md
  Um projeto aberto em Next.js que tinha a mesma operação entrando por quatro portas e a regra presa numa delas. Bom também como modelo de registro de decisão, com as opções recusadas.

**marco `contrato`**

- **Hyrum Wright, *Hyrum's Law*** — hyrumslaw.com · ~1 min de leitura
  https://www.hyrumslaw.com/
  A frase original e a tirinha que a explica melhor do que qualquer parágrafo.

- **TypeScript Handbook, *Type Assertions*** — typescriptlang.org · trecho, ~2 min
  https://www.typescriptlang.org/docs/handbook/2/everyday-types.html#type-assertions
  A confirmação oficial de que o `as` é retirado pelo compilador e não confere nada quando o programa roda.

- **Cloudflare, *Cloudflare outage on November 18, 2025*** — blog da Cloudflare, nov/2025 · ~15 min de leitura
  https://blog.cloudflare.com/18-november-2025-outage/
  O segundo caso real, contado por quem caiu. Para a aula bastam a parte da consulta sem filtro e a lista de correções no fim.

**marco `versoes-convivem`**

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

## Sugeridas

Pela regra do relógio: curto pode pausar a aula colado ao marco; longo, um só, no fechamento.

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
