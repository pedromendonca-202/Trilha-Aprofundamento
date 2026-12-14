# Referências, aula 7.3

Formato dos itens: bullet de três linhas, título, link, por que vale. É esse formato
que o `REFERENCIAS.md` da raiz lê. A prosa fora dos bullets é instrução para você,
o tutor, e não chega ao aluno.

Tudo em inglês. URLs abertas em 11/12/2026. Os números de produto desta aula mudam: limites do Supabase Auth (página atualizada em 04/12/2026), 1 MB da Server Action, 4,5 MB do corpo na Vercel, 5 minutos do token do Turnstile. Antes de citar um deles, confira a página; não afirme de memória número que não está aqui.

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
  Corpo de requisição até 4,5 MB por padrão, e os outros limites da função.

**marco `redos`**

- **OWASP Community, *Regular expression Denial of Service - ReDoS*** — owasp.org · ~6 min de leitura
  https://owasp.org/www-community/attacks/Regular_expression_Denial_of_Service_-_ReDoS
  Por que o retrocesso explode, os padrões perigosos e exemplos de regex real que travam.

- **vulnerable-node, *Lab 14: ReDoS*** — cr0hn, GitHub
  https://github.com/cr0hn/vulnerable-node/blob/master/docs/labs/14-redos.md
  O laboratório da aula, com os tempos medidos (24, 28 e 31 dígitos) e as correções propostas.

- **google/re2** — Google, GitHub
  https://github.com/google/re2
  O motor de tempo linear; o README diz o que ele não suporta, e é por isso que é seguro. Para Node, o binding é o `re2` (https://github.com/uhop/node-re2).

- **Cloudflare Blog, *Details of the Cloudflare outage on July 2, 2019*** — John Graham-Cumming, 12/07/2019 · ~25 min de leitura
  https://blog.cloudflare.com/details-of-the-cloudflare-outage-on-july-2-2019/
  O caso real: a regex, a cadeia de causas, os 27 minutos, e um apêndice que explica retrocesso com desenhos.

O apêndice sobre retrocesso é o melhor trecho para quem quer entender o mecanismo; o corpo do post é sobre processo de publicação, que é o tema da 15.1. Não precisa ler tudo.

**marco `rate-limit`**

- **Upstash, *Ratelimiting algorithms*** — upstash.com, docs · ~5 min de leitura
  https://upstash.com/docs/redis/sdks/ratelimit-ts/algorithms
  Janela fixa, janela deslizante e token bucket, com o problema da borda da janela fixa explicado.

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
  A taxonomia OAT: 21 ameaças com identificador (OAT-019 criação de contas, OAT-011 scraping, OAT-021 denial of inventory, OAT-009 contornar captcha).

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

Não há vídeo curto conferido para esta aula. Para o fechamento, o apêndice do post da Cloudflare sobre retrocesso de regex (citado acima) é a leitura longa que vale a semana.
