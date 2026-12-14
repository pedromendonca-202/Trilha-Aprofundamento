# Referências, aula 7.3

Formato dos itens: bullet de três linhas, título, link, por que vale. É esse formato
que o `REFERENCIAS.md` da raiz lê. A prosa fora dos bullets é instrução para você,
o tutor, e não chega ao aluno.

Quase tudo em inglês; dois vídeos são em português. URLs abertas em 14/12/2026. Os números de produto desta aula mudam: limites do Supabase Auth, 1 MB da Server Action, 4,5 MB do corpo e 300 s de duração na Vercel, 5 minutos do token do Turnstile, 5 segundos do `timeout` do `@upstash/ratelimit` (versão 2.2.4). Antes de citar um deles, confira a página; não afirme de memória número que não está aqui.

## Citadas

Link solto no parágrafo em que o assunto aparece. Sem convite, sem cerimônia, sem parar a aula.

**marco `api4`**

- **OWASP, *API4:2023 Unrestricted Resource Consumption*** — api-security.owasp.org · ~6 min de leitura
  https://api-security.owasp.org/editions/2023/en/0xa4-unrestricted-resource-consumption/
  Os recursos que se esgotam (CPU, memória, banda, e serviços pagos como SMS e email) e os tetos que a prevenção pede.

- **Next.js, `serverActions` (next.config.js)** — nextjs.org, docs · ~2 min de leitura
  https://nextjs.org/docs/app/api-reference/config/next-config-js/serverActions
  O limite de 1 MB do corpo de Server Action e por que existe: evitar consumo excessivo ao interpretar corpo grande.

- **Vercel, *Functions limitations*** — vercel.com, docs · ~5 min de leitura
  https://vercel.com/docs/functions/limitations
  Corpo de requisição até 4,5 MB por padrão, duração padrão de 300 s, e os outros limites da função.

- **Supabase, *CLI config*, `api.max_rows`** — supabase.com, docs · ~1 min, só o item
  https://supabase.com/docs/guides/local-development/cli/config
  O teto de linhas da API, 1.000 por padrão. A aula testou num PostgREST 16.7 que ele vale por nível da consulta aninhada.

**marco `redos`**

- **OWASP Community, *Regular expression Denial of Service - ReDoS*** — owasp.org · ~6 min de leitura
  https://owasp.org/www-community/attacks/Regular_expression_Denial_of_Service_-_ReDoS
  Por que o retrocesso explode, os padrões perigosos e exemplos de regex real que travam.

- **vulnerable-node, *Lab 14: ReDoS*** — cr0hn, GitHub
  https://github.com/cr0hn/vulnerable-node/blob/master/docs/labs/14-redos.md
  O laboratório da aula, com o roteiro, os tempos do autor e as correções propostas.

- **Zod, *Defining schemas*, seção "abort"** — zod.dev, docs do Zod 4 · ~1 min, só a seção
  https://zod.dev/api
  Por padrão, o zod roda todas as checagens mesmo depois de uma falhar; `abort: true` faz parar. É a armadilha do `.max().regex()`.

- **google/re2** — Google, GitHub
  https://github.com/google/re2
  O motor de tempo linear; o README diz o que ele não suporta, e é por isso que é seguro. Para Node, o binding é o `re2` (https://github.com/uhop/node-re2).

- **Cloudflare Blog, *Details of the Cloudflare outage on July 2, 2019*** — John Graham-Cumming, 12/07/2019 · ~25 min de leitura
  https://blog.cloudflare.com/details-of-the-cloudflare-outage-on-july-2-2019/
  O caso real: a regex, a cadeia de causas, os 27 minutos, e um apêndice que explica retrocesso com desenhos.

Os tempos da aula (24, 26, 28 e 30 caracteres) foram medidos em Node 24 num notebook comum, com o aquecimento que está no código: sem ele, o V8 roda a primeira execução da regex num modo mais lento, e 24 letras chegam a demorar mais que 26; no vulnerable-node, com o catálogo parado junto, em 14/12/2026. Os números da máquina do aluno serão outros; o que se confere é dobrar a cada caractere.

O apêndice sobre retrocesso é o melhor trecho para quem quer entender o mecanismo; o corpo do post é sobre processo de publicação, que é o tema da 15.1. Não precisa ler tudo.

**marco `rate-limit`**

- **Upstash, *Ratelimiting algorithms*** — upstash.com, docs · ~5 min de leitura
  https://upstash.com/docs/redis/sdks/ratelimit-ts/algorithms
  Janela fixa, janela deslizante e token bucket, com o problema da borda da janela fixa explicado.

- **Upstash, *Features*, seção "Timeout"** — upstash.com, docs · ~2 min a seção
  https://upstash.com/docs/redis/sdks/ratelimit-ts/features
  O padrão que falha aberto, na documentação: passado o `timeout` (5 s), a requisição é liberada, e o campo `reason` diz `timeout`.

- **upstash/ratelimit-js** — Upstash, GitHub (MIT)
  https://github.com/upstash/ratelimit-js
  A biblioteca mais usada com Vercel; o código dos algoritmos é curto e legível.

- **Supabase, *Auth rate limits*** — supabase.com, docs · ~5 min de leitura
  https://supabase.com/docs/guides/auth/rate-limits
  A tabela dos limites por rota do Auth, e o aviso de que o encaminhamento do IP do usuário precisa ser ligado em projeto novo.

Os algoritmos são da Arquitetura 5.6. Se ele fez aquela aula, pule a explicação e vá direto ao identificador e à camada.

**marco `fluxos-abusaveis`**

- **OWASP, *API6:2023 Unrestricted Access to Sensitive Business Flows*** — api-security.owasp.org · ~5 min de leitura
  https://api-security.owasp.org/editions/2023/en/0xa6-unrestricted-access-to-sensitive-business-flows/
  O fluxo legítimo usado em escala como risco de API, com cenários de compra, reserva e indicação.

- **OWASP, *Automated Threats to Web Applications*** — owasp.org · ~10 min de leitura
  https://owasp.org/www-project-automated-threats-to-web-applications/
  A taxonomia OAT: 21 ameaças automatizadas, cada uma com um código. A página inicial traz o índice; os códigos da aula estão nas páginas abaixo.

- **OWASP, *OAT-019 Account Creation*** — owasp.org · ~2 min de leitura
  https://owasp.org/www-project-automated-threats-to-web-applications/assets/oats/EN/OAT-019_Account_Creation.html
  Criação de contas em massa. As outras da aula seguem o mesmo endereço: OAT-011 Scraping, OAT-021 Denial of Inventory, OAT-009 CAPTCHA Defeat.

- **Twilio, *What is SMS Pumping Fraud?*** — twilio.com, glossário · ~4 min de leitura
  https://www.twilio.com/docs/glossary/what-is-sms-pumping-fraud
  O mecanismo (operadora que divide a receita), os sinais (números vizinhos, OTP não confirmado) e as defesas (permissão geográfica, Fraud Guard, tipo de linha).

**marco `captcha`**

- **Cloudflare, *Turnstile: Validate the token*** — developers.cloudflare.com · ~6 min de leitura
  https://developers.cloudflare.com/turnstile/get-started/server-side-validation/
  A validação no servidor é obrigatória; o widget sozinho não protege; token de uso único e válido por 300 segundos.

- **Vercel, *BotID*** — vercel.com, docs · ~6 min de leitura
  https://vercel.com/docs/botid
  Captcha invisível com decisão no servidor (`checkBotId`), níveis Basic e Deep Analysis, e a descrição de bots que imitam gente com Playwright e Puppeteer.

- **Supabase, *Enable CAPTCHA Protection*** — supabase.com, docs · ~4 min de leitura
  https://supabase.com/docs/guides/auth/auth-captcha
  Como pôr o desafio nas rotas do Auth (cadastro, login, reset), que é onde o SMS e o crédito grátis começam.

## Sugeridas

**marco `redos`**

- **Dias de Dev, *Ataque com Regex: negação de serviço com expressões regulares*** — YouTube, em português · 8:45
  https://www.youtube.com/watch?v=MEfgCLE3Dw8&hl=en&persist_hl=1
  Um navegador travando ao vivo com uma regex curta, e o padrão a evitar: quantificador dentro do grupo e outro logo fora.

Ofereça depois da pergunta de previsão do marco, nunca antes.

**marco `rate-limit`**

- **Augusto Galego, *O que é um Rate Limiter?*** — YouTube, em português · 6:10
  https://www.youtube.com/watch?v=H8gOOqC1WDQ&hl=en&persist_hl=1
  Para que serve, o custo de errar o número para o cliente legítimo, e os três lugares onde ele pode morar.

**marco `fluxos-abusaveis`**

- **Bird, *SMS Pumping Explained: The Fraud Scheme Aimed at Your OTP Form*** — YouTube · 2:11
  https://www.youtube.com/watch?v=gn876fqEmQ0&hl=en&persist_hl=1
  O golpe em dois minutos, por quem vende SMS; a parte final é sobre o produto deles.

**Fechamento**

- **ByteByteGo, *Rate Limiter System Design: Token Bucket, Leaky Bucket, Scaling*** — YouTube · 7:46
  https://www.youtube.com/watch?v=YXkOdWBwqaA&hl=en&persist_hl=1
  Os algoritmos desenhados e o problema do contador com vários servidores. Para quem não fez a Arquitetura 5.6.

Para quem prefere ler, o apêndice do post da Cloudflare sobre retrocesso de regex (citado acima) é a leitura longa que vale a semana.
