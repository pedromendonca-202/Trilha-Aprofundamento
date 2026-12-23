# Referências, aula 3.3

Formato dos itens: bullet de três linhas, título, link, por que vale. É esse formato
que o `REFERENCIAS.md` da raiz lê. A prosa fora dos bullets é instrução para você,
o tutor, e não chega ao aluno.

Se ele for abrir uma coisa só, é a especificação do Standard Webhooks: serve para os dois
lados e se lê em vinte minutos. Os prazos de cada provedor mudam; os da aula foram lidos em
22 e 23/12/2026. Antes de ele escrever código, a página do provedor dele vale mais que a tabela.

## Citadas

Link solto no parágrafo em que o assunto aparece. Sem convite, sem cerimônia, sem parar a aula.

**marcos `receber-com-seguranca` e `enviar-webhook`**

- **Standard Webhooks, especificação** — projeto Standard Webhooks · 20 min de leitura
  https://github.com/standard-webhooks/standard-webhooks/blob/main/spec/standard-webhooks.md
  Cabeçalhos, assinatura, tabela de repetição, 410 e segurança na saída, num documento só.
- **Webhook Security Cheat Sheet** — OWASP · 12 min de leitura
  https://cheatsheetseries.owasp.org/cheatsheets/Webhook_Security_Cheat_Sheet.html
  Lista de conferência para quem recebe e para quem envia. Boa para entregar ao agente numa revisão.

**marco `receber-com-confiabilidade`**

- **Receba eventos da Stripe no seu endpoint de webhook** — Stripe, em português · 15 min de leitura
  https://docs.stripe.com/webhooks
  Repetição por três dias, ordem que não é garantida e a recomendação de responder antes do trabalho demorado.
- **Webhooks** — Mercado Pago, em português · 10 min de leitura
  https://www.mercadopago.com.br/developers/pt/docs/checkout-pro-orders/resources/notifications/webhooks
  Quanto ele espera, quando repete e a consulta que se faz depois do aviso.
- **Best practices for using webhooks** — GitHub · 6 min de leitura
  https://docs.github.com/en/webhooks/using-webhooks/best-practices-for-using-webhooks
  Os dez segundos, e a entrega perdida que você mesmo precisa pedir de novo.

**marco `enviar-webhook`**

- **An update on recent service disruptions** — GitHub, 2022 · 4 min de leitura
  https://github.blog/2022-03-23-an-update-on-recent-service-disruptions/
  Quatro quedas em sequência; na última, o tráfego de webhooks foi segurado para aliviar o banco.

**marco `borda-de-saida`**

- **Smokescreen** — Stripe, código aberto · consulta
  https://github.com/stripe/smokescreen
  O proxy de saída que resolve o nome e recusa endereço interno na hora de conectar.

## Sugeridas

Pela regra do relógio: curto, até uns cinco minutos ou trecho recortado, pode pausar a aula colado ao marco; longo, um só, no fechamento.

- **Top 3 Things You Should Know About Webhooks!** — ByteByteGo, 2024 · 4 min · em inglês
  https://www.youtube.com/watch?v=x_jjhcDrISk&hl=en&persist_hl=1
  Webhook comparado com perguntar de tempos em tempos, em desenho. Bom no começo, para quem nunca usou um.
