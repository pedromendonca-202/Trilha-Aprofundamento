# Referências, aula 7.4

Formato dos itens: bullet de três linhas, título, link, por que vale. É esse formato
que o `REFERENCIAS.md` da raiz lê. A prosa fora dos bullets é instrução para você,
o tutor, e não chega ao aluno.

URLs abertas em 11/12/2026. As duas páginas da Stripe abrem em português quando o navegador pede; o conteúdo é o mesmo. O link antigo da Stripe para verificação de assinatura (`docs.stripe.com/webhooks/signature`) hoje redireciona para a página de gerenciar endpoints; o passo a passo da verificação e o trecho sobre replay estão na página principal de webhooks, que é a que vai abaixo. Não há caso real conferido de webhook de pagamento sem verificação: não invente um. O caso real de webhook vem na 7.5, com o n8n.

## Citadas

Link solto no parágrafo em que o assunto aparece. Sem convite, sem cerimônia, sem parar a aula.

**marco `url-publica`**

- **Stripe, *Receive Stripe events in your webhook endpoint*** — docs.stripe.com · ~15 min de leitura
  https://docs.stripe.com/webhooks
  As práticas recomendadas inteiras: verificar a origem, eventos duplicados, ordem não garantida, retry por até três dias, replay e tolerância de 5 minutos, responder 2xx rápido.

- **Stripe, *Manage webhook endpoints*** — docs.stripe.com · ~10 min de leitura
  https://docs.stripe.com/events/manage-webhook-endpoints
  A frase da aula na voz do provedor: sem verificação, um atacante manda eventos falsos que liberam pedido e acesso. Tem também a rotação de segredo com sobreposição de até 7 dias e a seção de erros de verificação causados por corpo modificado.

**marco `hmac-corpo-cru`**

- **Standard Webhooks, especificação** — standard-webhooks, GitHub
  https://github.com/standard-webhooks/standard-webhooks/blob/main/spec/standard-webhooks.md
  A especificação neutra: `webhook-id`, `webhook-timestamp`, `webhook-signature`, conteúdo assinado `id.timestamp.corpo`, prefixo `whsec_`, simétrica `v1` e assimétrica `v2a` (Ed25519), rotação por várias assinaturas.

- **Standard Webhooks** — standardwebhooks.com
  https://www.standardwebhooks.com/
  A página do projeto, com quem adota e as bibliotecas de referência.

- **GitHub Docs, *Validating webhook deliveries*** — docs.github.com · ~6 min de leitura
  https://docs.github.com/en/webhooks/using-webhooks/validating-webhook-deliveries
  Outro formato real: HMAC do corpo em `X-Hub-Signature-256`, com `sha256=` na frente, e o aviso para nunca usar `==`.

- **Mercado Pago, SDK Node.js, `src/utils/webhook/index.ts`** — mercadopago, GitHub
  https://github.com/mercadopago/sdk-nodejs/blob/master/src/utils/webhook/index.ts
  O validador oficial mostra o que é assinado: um manifesto com `id`, `request-id` e `ts`, não o corpo. É a prova de que "verifiquei a assinatura" não quer dizer "posso confiar no corpo".

- **Mercado Pago Developers, *Webhooks*** — mercadopago.com.br, em português · ~10 min de leitura
  https://www.mercadopago.com.br/developers/pt/docs/checkout-pro-orders/resources/notifications/webhooks
  A documentação do provedor brasileiro: o cabeçalho `x-signature` com `ts` e `v1` e onde pegar a chave secreta.

A página do Mercado Pago tem abas ("Com SDKs" e "Sem SDKs"), e o texto da aba sem SDK não aparece em toda leitura; o fato do manifesto está no código do SDK, que é a fonte a citar. O endereço antigo (`.../your-integrations/notifications/webhooks`) redireciona para este.

**marco `tempo-constante`**

- **Node.js, `crypto.timingSafeEqual(a, b)`** — nodejs.org, API docs
  https://nodejs.org/api/crypto.html
  Compara em tempo constante, serve para digest de HMAC, lança erro se os tamanhos diferem, e avisa que o código em volta pode vazar tempo mesmo assim. A seção está na página longa do módulo `crypto`; diga o nome da função para ele buscar.

- **UC Berkeley CS 161, *Message Authentication Codes (MACs)*** — textbook.cs161.org
  https://textbook.cs161.org/crypto/macs.html
  Revisão da 3.1: o que um MAC garante, o que não garante, e por que HMAC.

**marco `replay-e-idempotencia`**

Os trechos de replay e de duplicados estão na página de webhooks da Stripe, acima (seções "Evitar ataques de repetição" e "Gerenciar eventos duplicados" na versão em português). A especificação do Standard Webhooks diz que o `webhook-id` não muda entre tentativas e serve de chave de idempotência.

**marco `saida`**

- **Standard Webhooks, especificação, seções de entrega e SSRF** — standard-webhooks, GitHub
  https://github.com/standard-webhooks/standard-webhooks/blob/main/spec/standard-webhooks.md
  Para quem envia: 3xx é falha, timeout de 15 a 30 s, 410 desliga o endpoint, retry com backoff e jitter, e SSRF com proxy que filtra IP interno e workers numa sub-rede isolada.

- **OWASP Cheat Sheet Series, *Server Side Request Forgery Prevention Cheat Sheet*** — cheatsheetseries.owasp.org · ~12 min de leitura
  https://cheatsheetseries.owasp.org/cheatsheets/Server_Side_Request_Forgery_Prevention_Cheat_Sheet.html
  Revisão da 6.3 aplicada à URL que o cliente cadastra.

**Laboratório**

- **Next.js, *route.js*** — nextjs.org, docs
  https://nextjs.org/docs/app/api-reference/file-conventions/route
  O Route Handler e o objeto `Request`: `request.text()` dá o corpo cru antes de qualquer parse.

## Sugeridas

Não há vídeo curto conferido para esta aula. A leitura longa da semana é a especificação do Standard Webhooks inteira: é curta para uma especificação e cobre os dois lados.
