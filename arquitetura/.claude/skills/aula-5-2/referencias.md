# Referências, aula 5.2

Formato dos itens: bullet de três linhas, título, link, por que vale. É esse formato
que o `REFERENCIAS.md` da raiz lê. A prosa fora dos bullets é instrução para você,
o tutor, e não chega ao aluno.

O texto do blog da Stripe e o vídeo do Kleppmann cobrem metade da aula em meia hora.
As páginas foram abertas em 22 e 23/12/2026.

## Citadas

Link solto no parágrafo em que o assunto aparece. Sem convite, sem cerimônia, sem parar a aula.

**marco `nao-sei-se-executou`**

- **Martin Kleppmann, *Distributed Systems 2.1: The two generals problem*** — vídeo, em inglês · 12 min
  https://www.youtube.com/watch?v=MDuWnzVnfpI&hl=en&persist_hl=1
  O problema explicado com calma, por um professor de Cambridge, em desenho e palavras simples.

**marco `idempotency-key`**

- **Brandur Leach, *Designing robust and predictable APIs with idempotency*** — Stripe, fev/2017 · 10 min de leitura
  https://stripe.com/blog/idempotency
  Os três lugares onde um pedido pode falhar e por que a chave resolve os três. É curto e claro.

- **Stripe, *Idempotent requests*** — documentação da API · 5 min de leitura
  https://docs.stripe.com/api/idempotent_requests
  O que um provedor de verdade guarda, por quanto tempo, e o que muda entre a API v1 e a v2.

- **IETF, *The Idempotency-Key HTTP Header Field*, versão 09** — rascunho, nov/2026 · 15 min de leitura
  https://datatracker.ietf.org/doc/draft-ietf-httpapi-idempotency-key-header/
  De onde vêm o 400, o 409 e o 422. Confira se já virou norma antes de citar para um cliente.

**marco `efeito-externo`**

- **Twilio, *Billing Incident Post-Mortem*** — jul/2013 · 8 min de leitura
  https://www.twilio.com/en-us/blog/company/communications/billing-incident-post-mortem-breakdown-analysis-and-root-cause-html
  O caso real, minuto a minuto, e a regra que eles escreveram depois.

**marco `ordem-por-chave`**

- **Microsoft, *Padrão de comboio sequencial*** — Azure Architecture Center, em português · 10 min de leitura
  https://learn.microsoft.com/pt-br/azure/architecture/patterns/sequential-convoy
  A ordem por chave com desenho, e o aviso sobre a mensagem que bloqueia o grupo.

- **pg-boss, *Queues*** — documentação, licença MIT · consulta
  https://pgboss.io/api/queues
  As políticas de fila, entre elas a `key_strict_fifo`, e como achar e soltar uma chave travada. É a fila do laboratório.

## Sugeridas

**marco `efeito-externo`**

- **Malcolm Featonby, *Making retries safe with idempotent APIs*** — Amazon Builders' Library, jan/2021 · 15 min de leitura
  https://builder.aws.com/content/3Ev0BENTyBr0XxzRk5FDZzgNYos/making-retries-safe-with-idempotent-apis
  Como a AWS desenha isso por dentro, com os casos difíceis: pedido atrasado e parâmetro diferente.

- **Arpit Bhayani, *Build a robust Payments service using Idempotency Keys*** — vídeo, em inglês · 17 min
  https://www.youtube.com/watch?v=m6DtqSb1BDM&hl=en&persist_hl=1
  A compra da aula montada passo a passo num serviço de pagamentos.
