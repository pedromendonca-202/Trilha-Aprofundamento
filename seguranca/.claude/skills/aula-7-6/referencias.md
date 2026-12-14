# Referências, aula 7.6

Formato dos itens: bullet de três linhas, título, link, por que vale. É esse formato que o `REFERENCIAS.md` da raiz lê. A prosa fora dos bullets é instrução para você, o tutor, e não chega ao aluno.

Links conferidos em 14/12/2026. Dois cuidados para a aula inteira. A documentação da Stripe abre em português para quem acessa do Brasil, com trechos ainda em inglês no meio; as âncoras não mudam, e o conteúdo é o mesmo. E a Stripe entra pelo conceito (checkout hospedado, webhook como fonte da verdade, entrega idempotente), que vale igual para Mercado Pago e Asaas; não transforme a aula em tutorial de um provedor, nem afirme como o Mercado Pago ou o Asaas fazem algo que você não abriu.

## Citadas

Link solto no parágrafo em que o assunto aparece. Sem convite, sem cerimônia, sem parar a aula.

**marco `maquina-de-estados`**

- **PortSwigger Web Security Academy, *Business logic vulnerabilities*, seção "How do business logic vulnerabilities arise?"** — portswigger.net · ~4 min de leitura (a seção)
  https://portswigger.net/web-security/logic-flaws
  A definição da aula: falha de lógica nasce de suposição errada sobre o que o usuário faz, e por isso escapa de scanner e de teste que só segue o caminho feliz.

- **PortSwigger Web Security Academy, *Lab: Insufficient workflow validation*** — portswigger.net · lab, ~15 min
  https://portswigger.net/web-security/logic-flaws/examples/lab-logic-flaws-insufficient-workflow-validation
  A etapa pulada em forma pura: a confirmação do pedido é alcançável sem passar pelo pagamento.

- **PortSwigger Web Security Academy, *Examples of business logic vulnerabilities*** — portswigger.net · ~10 min de leitura
  https://portswigger.net/web-security/logic-flaws/examples
  As suposições erradas mais comuns, uma por uma. Daqui saem o segundo fator que se pula (marco `maquina-de-estados`) e o desconto que fica depois de tirar os itens (marco `numeros`).

**marco `numeros`**

- **PortSwigger Web Security Academy, *Lab: High-level logic vulnerability*** — portswigger.net · lab, ~10 min
  https://portswigger.net/web-security/logic-flaws/examples/lab-logic-flaws-high-level
  Quantidade negativa no carrinho compensando o item caro: é a pergunta do marco, com o total positivo e um item negativo.

- **PortSwigger Web Security Academy, *Lab: Low-level logic flaw*** — portswigger.net · lab, ~30 min, exige Burp Intruder
  https://portswigger.net/web-security/logic-flaws/examples/lab-logic-flaws-low-level
  O estouro de inteiro que vira preço negativo; mais trabalhoso, vale para quem quer ver o limite do tipo virar falha de negócio.

- **PostgreSQL, *Numeric Types*** — postgresql.org, documentação · ~5 min de leitura
  https://www.postgresql.org/docs/current/datatype-numeric.html
  Por que `numeric` é exato e ponto flutuante não é, com a recomendação de usar `numeric` para dinheiro.

Ofereça o Low-level só se ele perguntar sobre estouro: o lab pede muitas requisições e não é o centro da aula.

**marco `limites-escritos`**

- **OWASP API Security Top 10 2023, *API6:2023 Unrestricted Access to Sensitive Business Flows*** — OWASP · ~5 min de leitura
  https://api-security.owasp.org/editions/2023/en/0xa6-unrestricted-access-to-sensitive-business-flows/
  O fluxo de negócio que a API expõe sem limite (compra, cadastro, reserva) e a pergunta "o que o negócio sofre se alguém usar isto em excesso?", que é como se escrevem os limites no total.

- **PostgreSQL, *Visibility of Data Changes*** — postgresql.org, documentação · ~2 min de leitura
  https://www.postgresql.org/docs/current/trigger-datachanges.html
  Por que o gatilho por linha conta certo mesmo quando várias linhas chegam num comando só: ele enxerga as linhas já processadas do mesmo comando.

- **PostgREST, *Tables and Views*, seção "Bulk Insert"** — docs.postgrest.org · ~2 min de leitura (a seção)
  https://docs.postgrest.org/en/stable/references/api/tables_views.html
  Uma lista JSON vira um único `INSERT`: é o pedido que fura a contagem feita dentro de uma policy.

Uma versão anterior desta aula oferecia a policy com `WITH CHECK` e contagem como alternativa ao gatilho. Não ofereça: testada no Postgres 17, com a contagem escrita direto na policy, ela recusa a quarta loja quando chegam uma a uma e aceita cinco de uma vez.

A API6 conversa com a 7.3 (abuso automatizado); aqui o ponto é o documento de limites e onde cada um é imposto. Não reabra rate limit.

**marco `checkout-hospedado`**

- **Stripe Docs, *Fulfill orders* (Checkout), seções "Webhooks are required for fulfillment" e a de evitar execuções repetidas** — docs.stripe.com · ~6 min de leitura (as duas seções)
  https://docs.stripe.com/checkout/fulfillment
  As duas frases da aula na voz do provedor: não dá para entregar o pedido só pela página de retorno, porque o cliente pode pagar e perder a conexão antes de ela carregar; e a função de entrega pode ser chamada várias vezes, inclusive ao mesmo tempo, para a mesma sessão.

- **Stripe Docs, *Integration security guide*, seção de PCI** — docs.stripe.com · ~3 min de leitura (a seção)
  https://docs.stripe.com/security/guide
  PCI DSS como responsabilidade compartilhada: o provedor é certificado, e o lojista ainda precisa aceitar pagamento de forma conforme e atestar isso todo ano. É o "encolhe, não zera" da aula.

- **Stripe Docs, *Webhooks*** — docs.stripe.com · ~10 min de leitura
  https://docs.stripe.com/webhooks
  O webhook como fonte da verdade sobre o pagamento; a verificação em si foi da 7.4.

- **Stripe Docs, *How disputes work*** — docs.stripe.com · ~6 min de leitura (a tabela do começo)
  https://docs.stripe.com/disputes/how-disputes-work
  O que é chargeback, o valor e a tarifa que saem do seu saldo, e os prazos: em geral até 120 dias para o cliente contestar.

- **Eaton Works, *I'm Lovin' It: Exploiting McDonald's APIs to hijack deliveries and order food for a penny*** — eaton-works.com, 19/12/2024 · ~12 min de leitura
  https://eaton-works.com/2024/12/19/mcdelivery-india-hack/
  O caso real: os trechos "The big bite: Ordering anything for a penny" (o preço no carrinho e a assinatura que cobriu o preço falso) e "Timeline" (relato em 20/07/2024, correção conferida em 29/09/2024).

O texto conta outras falhas (pedidos de terceiros acessíveis pelo número, endereço de entrega trocado enquanto o pedido esperava o pagamento). São das aulas 5.1 e 7.1; aqui fique no preço.

O "várias vezes, inclusive ao mesmo tempo" da página de fulfillment é a ponte para a 7.7: deixe a frase no ar e não resolva a corrida aqui.

**marco `confirmar-transacao`**

- **OWASP Cheat Sheet Series, *Transaction Authorization Cheat Sheet*, princípio "What You See Is What You Sign" e as diretrizes 2.3, 2.4, 2.6, 2.9 e 2.10** — cheatsheetseries.owasp.org · ~6 min de leitura (os trechos)
  https://cheatsheetseries.owasp.org/cheatsheets/Transaction_Authorization_Cheat_Sheet.html
  O usuário confirma vendo os dados que importam (para onde e quanto); os dados de verificação nascem no servidor, as transições de estado são controladas, e a credencial de autorização vale uma operação e por tempo limitado.

O texto foi escrito pensando em banco e transferência. Traduza para o público: trocar a conta de repasse, transferir créditos entre lojas, apagar a loja.

## Sugeridas

**marco `maquina-de-estados`**

- **Rana Khalil, *Business Logic Vulnerabilities | Complete Guide*** — YouTube, em inglês · 18:57, trecho de 2:10 a 13:05
  https://www.youtube.com/watch?v=HLS2-kGHupU&t=130s&hl=en&persist_hl=1
  O que é falha de lógica e os tipos mais comuns, do zero, por quem ensina os labs da PortSwigger um a um. São 11 minutos; diga o corte em voz alta.

Ofereça depois da pergunta de previsão. Se ele lê melhor do que ouve em inglês, a página de exemplos da PortSwigger cobre o mesmo.

**marco `numeros`**

- **cr0hn/vulnerable-node, *Lab 06: Price tampering at checkout*** — GitHub, documento do lab · ~3 min de leitura
  https://github.com/cr0hn/vulnerable-node/blob/master/docs/labs/06-price-tamper-checkout.md
  O exploit em `curl` e a correção que recalcula o valor a partir do catálogo, em JavaScript, a linguagem do aluno.

É o primeiro passo do laboratório; se ele não for fazer o laboratório, a leitura sozinha já mostra a correção.

Para o fechamento, a leitura que vale é o relato do McDelivery inteiro: é divertido, e mostra a cabeça de quem procura suposições.
