# Referências, aula 2.5

Formato dos itens: bullet de três linhas, título, link, por que vale. É esse formato que o `REFERENCIAS.md` da raiz lê. A prosa fora dos bullets é instrução para você, o tutor, e não chega ao aluno.

Tudo em inglês; URLs abertas em 14/12/2026. A doc de CSP do Next.js muda a cada versão maior (no 16, o arquivo é `proxy.ts`, que substituiu o `middleware.ts`); antes de citar o nome do arquivo ou a lista de limitações do nonce, confira a página na versão que o Balcão fixa. O `proxy.ts` e o `layout.tsx` da aula, as mensagens do console e o payload bloqueado foram executados com Next.js 16.5.1 em produção, no Edge 159.

## Citadas

Link solto no parágrafo em que o assunto aparece. Sem convite, sem parar a aula.

**marco `csp-nonce`**

- **web.dev, *Mitigate cross-site scripting (XSS) with a strict Content Security Policy (CSP)*** — Google, web.dev · ~15 min
  https://web.dev/articles/strict-csp
  A política estrita da aula, com nonce ou hash, `strict-dynamic`, `object-src 'none'` e `base-uri 'none'`, e o porquê de não usar lista de hosts.

- **Next.js Docs, *How to set a Content Security Policy (CSP) for your Next.js application*, seção "Static vs Dynamic Rendering with CSP"** — nextjs.org · ~15 min a página
  https://nextjs.org/docs/app/guides/content-security-policy#static-vs-dynamic-rendering-with-csp
  O nonce gerado no `proxy.ts` e o custo dito pela própria doc: toda página dinâmica, sem estático nem ISR, PPR incompatível, sem cache de CDN. Um pouco acima, "Forcing dynamic rendering" mostra o `await connection()`; mais abaixo, o caminho experimental por SRI.

- **MDN, *Content Security Policy (CSP)*** — developer.mozilla.org · ~20 min
  https://developer.mozilla.org/en-US/docs/Web/HTTP/Guides/CSP
  O guia de referência das diretivas, com a seção "Strict CSP" e o limite dela: script de terceiro que carrega outros scripts ou usa inline não repassa o nonce e quebra.

- **OWASP ASVS 5.0.0, capítulo V3, seção V3.4 Browser Security Mechanism Headers** — GitHub do OWASP, mai/2025 · ~5 min a seção
  https://github.com/OWASP/ASVS/blob/v5.0.0/5.0/en/0x12-V3-Web-Frontend-Security.md
  Os requisitos da aula: HSTS (3.4.1), CSP mínima (3.4.3), `nosniff` (3.4.4), `Referrer-Policy` (3.4.5), `frame-ancestors` (3.4.6) e COOP (3.4.8).

Mostre na doc do Next.js os dois exemplos lado a lado: o "Without Nonces" usa `'unsafe-inline'` em `script-src`, e o com nonce usa `base-uri 'self'`. É o melhor exemplo da aula de que copiar a doc do framework não é cumprir o padrão.

- **Jan Goebel, *Content Security Policy explained*** — YouTube, mar/2021 · 9 min
  https://www.youtube.com/watch?v=txHc4zk6w3s&hl=en&persist_hl=1
  Introdução para quem nunca viu CSP: o que é, o que as diretivas fazem e a ligação com o XSS. Trabalha com lista de endereços permitidos, a forma que a aula supera com o nonce.

- **Philippe De Ryck, *Demystifying CSP for modern applications*** — NDC Oslo 2026, YouTube, out/2026 · 1h01
  https://www.youtube.com/watch?v=Ijd6Tr3EtXs&hl=en&persist_hl=1
  Palestra recente de um dos autores da RFC 10017, sobre CSP em aplicação moderna e a confusão em torno do `'unsafe-inline'`. Para quem quiser ir além da aula.

**marco `report-only`**

- **MDN, *Content-Security-Policy-Report-Only header*** — developer.mozilla.org · ~5 min
  https://developer.mozilla.org/en-US/docs/Web/HTTP/Reference/Headers/Content-Security-Policy-Report-Only
  O cabeçalho que relata sem bloquear, e como apontar o destino dos relatórios.

**marco `cabecalhos`**

- **OWASP, *HTTP Headers Cheat Sheet*** — cheatsheetseries.owasp.org · ~20 min
  https://cheatsheetseries.owasp.org/cheatsheets/HTTP_Headers_Cheat_Sheet.html
  Cada cabeçalho de segurança com o valor recomendado, e os que estão obsoletos e devem sair.

- **MDN, *Strict-Transport-Security header*, seção "Preloading Strict Transport Security"** — developer.mozilla.org · ~5 min
  https://developer.mozilla.org/en-US/docs/Web/HTTP/Reference/Headers/Strict-Transport-Security#preloading_strict_transport_security
  O que o preload exige (`max-age` de pelo menos um ano e `includeSubDomains`) e o que ele faz.

- **HSTS Preload List Submission** — hstspreload.org · ~5 min
  https://hstspreload.org/
  A lista embutida nos navegadores, com os degraus de `max-age` para implantar HSTS e a posição atual da própria página: HSTS é recomendado, preload não. E o aviso que é a pergunta do marco: subdomínio interno também entra, e sair da lista leva meses.

- **LiveOverflow, *Missing HTTP Security Headers*** — YouTube, mar/2022 · 16 min
  https://www.youtube.com/watch?v=064yDG7Rz80&hl=en&persist_hl=1
  Cabeçalho por cabeçalho (X-Frame-Options, CSP, HSTS, CORS), com a pergunta que falta nas listas de scanner: a ausência dele é grave de verdade neste site?

- **Vercel Docs, *Encryption*, seção "Support for HSTS"** — vercel.com · ~2 min a seção
  https://vercel.com/docs/cdn-security/encryption#support-for-hsts
  O HSTS que a plataforma já manda: dois anos em domínio próprio, sem `includeSubDomains`.

**marco `clickjacking`**

- **PortSwigger Web Security Academy, *Clickjacking (UI redressing)*** — portswigger.net · ~10 min
  https://portswigger.net/web-security/clickjacking
  O ataque com iframe transparente, com labs, e a defesa por `frame-ancestors`.

- **MDN, *rel="noopener"*** — developer.mozilla.org · ~3 min
  https://developer.mozilla.org/en-US/docs/Web/HTML/Reference/Attributes/rel/noopener
  A nota de que `target="_blank"` já implica `noopener`, que é o que tira o tabnabbing dos links comuns.

**marco `terceiros`**

- **Sansec, *Polyfill supply chain attack hits 100K+ sites*** — sansec.io, 25/06/2024, com atualizações de 27 e 28/06 · ~6 min
  https://sansec.io/research/polyfill-supply-chain-attack
  A fonte do caso real: a compra do domínio e da conta do GitHub, o código que só ativava em celular e fugia de admin, e a resposta da Cloudflare e da Namecheap.

- **MDN, *Subresource Integrity*** — developer.mozilla.org · ~8 min
  https://developer.mozilla.org/en-US/docs/Web/Security/Defenses/Subresource_Integrity
  Como o navegador confere o hash do arquivo baixado e por que o atributo `crossorigin` é necessário.

- **Google, *CSP Evaluator*** — csp-evaluator.withgoogle.com · ferramenta
  https://csp-evaluator.withgoogle.com/
  Cola-se a política e ele aponta os bypasses conhecidos (`unsafe-inline`, hosts com JSONP ou bibliotecas antigas, falta de `object-src` e `base-uri`).

- **MDN, *HTTP Observatory*** — developer.mozilla.org · ferramenta
  https://developer.mozilla.org/en-US/observatory
  A nota de cabeçalhos de um site público; só alcança site publicado, não a oficina.

Ligue o polyfill.io à pergunta do marco: o script era gerado conforme os cabeçalhos da requisição, então nenhum hash fixo serviria, e SRI teria só quebrado a página. A saída que a Sansec e o autor original apontam é tirar o script ou usar uma cópia confiável.

## Sugeridas

**fechamento**

- **Artur Janc e Lukas Weichselbaum, *Securing Web Apps with Modern Platform Features*** — Google I/O 2019, canal Chrome for Developers, YouTube · 41 min
  https://www.youtube.com/watch?v=DDtM9caQ97I&hl=en&persist_hl=1
  Dois engenheiros do time de segurança do Google mostram os mecanismos do navegador contra injeção e para isolar o app de sites perigosos, e terminam com um checklist: o módulo inteiro visto pelo lado da defesa.

Ofereça no fim do módulo, depois do laboratório. É de 2019: a política estrita que ele defende é a de hoje, mas a lista de suporte de navegadores mudou; para suporte, vale o MDN.
