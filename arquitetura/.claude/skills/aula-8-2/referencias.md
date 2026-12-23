# Referências, aula 8.2

Formato dos itens: bullet de três linhas, título, link, por que vale. É esse formato
que o `REFERENCIAS.md` da raiz lê. A prosa fora dos bullets é instrução para você,
o tutor, e não chega ao aluno.

Páginas abertas em 22/12/2026, em inglês. O Stripe entra como exemplo bem documentado: os
nomes mudam em outro provedor, os quatro problemas (repetir, trocar a ordem, sumir, demorar) não.

## Citadas

Link solto no parágrafo em que o assunto aparece. Sem convite, sem cerimônia, sem parar a aula.

**marco `requisitos-e-estimativas`**

- **Stripe, *How subscriptions work*** — docs.stripe.com · ~12 min
  https://docs.stripe.com/billing/subscriptions/overview
  Os estados da assinatura, um por um, e o aviso de que `active` pode vir antes do dinheiro.

- **Stripe, *Boleto payments*** — docs.stripe.com · ~6 min
  https://docs.stripe.com/payments/boleto
  Prazo de confirmação, vencimento e o que acontece com reembolso, com os números do Brasil.

**marco `webhook-para-acesso`**

- **Stripe, *Fulfill orders*** — docs.stripe.com · ~8 min
  https://docs.stripe.com/checkout/fulfillment
  Diz com todas as letras que a entrega pode ser chamada várias vezes, até ao mesmo tempo, para a mesma compra.

- **Stripe, *Idempotent requests*** — docs.stripe.com · ~3 min
  https://docs.stripe.com/api/idempotent_requests
  O que a chave guarda, por quanto tempo e o que acontece se você repetir com outros dados.

- **Standard Webhooks, *Specification 1.0.0*** — GitHub · ~12 min
  https://github.com/standard-webhooks/standard-webhooks/blob/main/spec/standard-webhooks.md
  O lado de quem envia: id que não muda, assinatura, novas tentativas. Útil no dia em que o seu sistema avisar outros.

**marco `reconciliacao`**

- **Stripe, *Process undelivered webhook events*** — docs.stripe.com · ~4 min
  https://docs.stripe.com/webhooks/process-undelivered-events
  Como recuperar avisos perdidos, e o limite de 30 dias que obriga a comparar pagamentos.

- **Twilio, *Billing incident post-mortem*** — twilio.com, jul. 2013 · ~7 min
  https://www.twilio.com/blog/2013/07/billing-incident-post-mortem-breakdown-analysis-and-root-cause.html
  O relato do ciclo de cobrança e de como o livro de partida dobrada permitiu refazer os saldos.

## Sugeridas

Para depois da aula, se ele quiser continuar.

**marco `webhook-para-acesso`**

- **Arpit Bhayani, *Build a robust Payments service using Idempotency Keys*** — YouTube, abr. 2022 · 17 min
  https://www.youtube.com/watch?v=m6DtqSb1BDM&hl=en&persist_hl=1
  A chave de idempotência explicada no quadro, do ponto de vista de quem escreve o serviço de pagamento.

- **Chris Richardson, *Pattern: Transactional outbox*** — microservices.io · ~5 min
  https://microservices.io/patterns/data/transactional-outbox.html
  O passo 2 do desenho, "aviso e trabalho na mesma transação", na forma de padrão.
