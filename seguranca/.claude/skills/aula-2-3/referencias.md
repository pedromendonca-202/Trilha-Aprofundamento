# Referências, aula 2.3

Formato dos itens: bullet de três linhas, título, link, por que vale. É esse formato que o `REFERENCIAS.md` da raiz lê. A prosa fora dos bullets é instrução para você, o tutor, e não chega ao aluno.

Tudo em inglês, menos o artigo da web.dev, que abre traduzido; URLs abertas em 11/12/2026, e as da web.dev, da Snyk, da Computerphile, do Chrome e da RFC 6265 em 13/12/2026. As aulas de Stanford são de 2019, anteriores ao Lax por padrão do Chrome: o mecanismo da SOP e do CSRF continua exato, mas quando elas dizem que o cookie vai em todo POST entre sites, complete com a 2.2.

## Citadas

Link solto no parágrafo em que o assunto aparece. Sem convite, sem parar a aula.

**marco `sop`**

- **web.dev, *Same-origin policy*** — Mariko Kosaka, Google, 2018 · ~4 min
  https://web.dev/articles/same-origin-policy?hl=pt-br
  A versão para iniciante, em português: embutir de outra origem costuma ser permitido, ler não; com a lista de iframe, formulário, imagem e script.

- **Stanford CS253 Web Security, Lecture 04 "Cross-Site Request Forgery, Same Origin Policy"** — Feross Aboukhadijeh, YouTube, out/2019 · 1h17
  https://www.youtube.com/watch?v=0-q69vAYSwo&hl=en&persist_hl=1
  A SOP explicada como regra de leitura, com o CSRF como consequência direta, na mesma aula.

- **PortSwigger Web Security Academy, *CORS*, seção "Same-origin policy"** — portswigger.net · ~3 min a seção
  https://portswigger.net/web-security/cors#same-origin-policy
  A versão curta: a SOP limita o script de uma origem a acessar dados de outra, e o CORS é o relaxamento controlado disso.

- **IETF, RFC 6265, *HTTP State Management Mechanism*, seção 8.5 "Weak Confidentiality"** — rfc-editor.org, abr/2011 · ~1 min a seção
  https://www.rfc-editor.org/rfc/rfc6265.html#section-8.5
  A exceção da regra: cookie não é isolado por porta, e por isso a página de ataque do laboratório enxerga os cookies da loja.

**marco `csrf`**

- **OWASP, *Cross-Site Request Forgery Prevention Cheat Sheet*, seção "Fetch Metadata headers"** — cheatsheetseries.owasp.org · ~20 min a folha, ~5 min a seção
  https://cheatsheetseries.owasp.org/cheatsheets/Cross-Site_Request_Forgery_Prevention_Cheat_Sheet.html#fetch-metadata-headers
  As defesas em ordem (token sincronizado, double-submit assinado, Fetch Metadata, conferência de `Origin`) e como tratar `Sec-Fetch-Site` no servidor.

- **PortSwigger Web Security Academy, *Bypassing SameSite cookie restrictions*** — portswigger.net · ~15 min
  https://portswigger.net/web-security/csrf/bypassing-samesite-restrictions
  Os caminhos pelo Lax que a aula lista (GET com efeito, troca de método por `_method`, domínio irmão vulnerável), cada um com lab.

- **Next.js Docs, *How to think about data security*, seção "Allowed origins (advanced)"** — nextjs.org · ~2 min a seção
  https://nextjs.org/docs/app/guides/data-security#allowed-origins-advanced
  Server Actions só aceitam POST e comparam `Origin` com `Host` ou `X-Forwarded-Host`; a proteção é das Server Actions, não das route handlers.

**marco `cors-nao-e-acl`**

- **MDN, *Cross-Origin Resource Sharing (CORS)*, seção "Simple requests"** — developer.mozilla.org · ~5 min a seção
  https://developer.mozilla.org/en-US/docs/Web/HTTP/Guides/CORS#simple_requests
  Quais requisições saem sem preflight (métodos e `Content-Type` da lista segura): é a lista do que o CORS nunca impediu de executar.

- **PortSwigger Web Security Academy, *CORS*, seção "Server-generated ACAO header from client-specified Origin header"** — portswigger.net · ~10 min até o fim das falhas
  https://portswigger.net/web-security/cors#server-generated-acao-header-from-client-specified-origin-header
  As três falhas da aula em sequência: refletir a origem, erro ao comparar a origem e a origem `null` na lista, cada uma com lab.

- **Stanford CS253 Web Security, Lecture 05 "Exceptions to the Same Origin Policy"** — Feross Aboukhadijeh, YouTube, out/2019 · 1h19
  https://www.youtube.com/watch?v=ud9cVQDte3A&hl=en&persist_hl=1
  CORS, `postMessage` e JSONP como exceções deliberadas à SOP, com o porquê de cada uma existir.

- **Chrome for Developers, *New permission prompt for Local Network Access*** — developer.chrome.com, jun/2025 · ~5 min
  https://developer.chrome.com/blog/local-network-access
  O pedido de permissão que o Chrome mostra, desde a versão 142, quando um site tenta alcançar a rede local de quem o visita.

A frase "CORS is not a substitute for server-side security policies" é o título de uma seção da mesma página da PortSwigger; se ele duvidar do marco, mostre a seção.

**marco `websocket`**

- **PortSwigger Web Security Academy, *Cross-site WebSocket hijacking*** — portswigger.net · ~6 min
  https://portswigger.net/web-security/websockets/cross-site-websocket-hijacking
  O ataque explicado como CSRF no handshake, com a diferença que importa: a conexão é de mão dupla, então o atacante lê as respostas.

- **PortSwigger Web Security Academy, lab "Cross-site WebSocket hijacking"** — portswigger.net · ~30 min
  https://portswigger.net/web-security/websockets/cross-site-websocket-hijacking/lab
  O lab do passo 6: a página de ataque no exploit server abre o socket do chat da vítima e exfiltra o histórico.

- **OWASP ASVS 5.0.0, capítulo V4 API and Web Service, seção V4.4 WebSocket** — GitHub do OWASP, mai/2025 · ~2 min a seção
  https://github.com/OWASP/ASVS/blob/v5.0.0/5.0/en/0x13-V4-API-and-Web-Service.md
  Os quatro requisitos que são a correção: WSS, `Origin` no handshake, token dedicado e esse token obtido pela sessão HTTPS.

A página da PortSwigger descreve o ataque sem insistir no `SameSite`. Complete: de outro site, o cookie só vai no handshake se for `SameSite=None`; de um domínio irmão, vai também com Lax ou Strict. A seção "Bypassing SameSite restrictions via vulnerable sibling domains" da página citada no marco `csrf` liga os dois assuntos.

O lab da PortSwigger pede o Burp Collaborator para receber os dados, e o Collaborator é da versão paga. Na Community, o aluno manda o `fetch` para a URL do próprio exploit server e lê o "Access log" dele; funciona igual para resolver o lab.

- **Snyk, *Gitpod remote code execution 0-day vulnerability via WebSockets*** — Elliot Ward, labs.snyk.io, 27/02/2023 · ~12 min
  https://labs.snyk.io/resources/gitpod-remote-code-execution-vulnerability-websockets/
  A fonte do caso real (CVE-2023-0957): o handshake que aceitava `Origin: evil.com`, o `SameSite` vencido por um subdomínio de `gitpod.io` e a linha do tempo da correção.

**marco `postmessage`**

- **MDN, *Window: postMessage() method*, seção "Security concerns"** — developer.mozilla.org · ~3 min a seção
  https://developer.mozilla.org/en-US/docs/Web/API/Window/postMessage#security_concerns
  Conferir sempre `origin` (e o formato da mensagem) ao receber, e nunca usar `"*"` como destino ao mandar dado sensível.

## Sugeridas

**marco `csrf`**

- **Computerphile, *Cross Site Request Forgery*** — Tom Scott, YouTube, dez/2013 · 9 min; o trecho de 2:00 a 5:00 já basta
  https://www.youtube.com/watch?v=vRBihr41JTo&t=120s&hl=en&persist_hl=1
  Um formulário de banco, um blog malicioso e papel: o ataque desenhado à mão para quem nunca ouviu falar dele.

É de 2013, anterior ao `SameSite`. Ofereça logo depois da ideia do marco, se ele não viu sentido no ataque, e avise que os quatro furos do Lax são a parte que o vídeo não tem.

**fechamento**

- **PwnFunction, *Cross-Site Request Forgery (CSRF) Explained*** — YouTube, abr/2019 · 14 min
  https://www.youtube.com/watch?v=eWEgUcHPle0&hl=en&persist_hl=1
  CSRF animado, do mecanismo ao token, com a frase da aula (a requisição é permitida, a leitura não), e depois CSRF com corpo JSON, que é o requisito 3.5.2 em ação: bom para rever tudo antes do laboratório.

O vídeo é anterior ao Lax por padrão do Chrome: ele conta o ataque como se todo cookie fosse em todo POST. A parte final, com Flash, é história: o Flash não existe mais. Ofereça como revisão, e diga isso antes.
