# Referências, aula 2.2

Formato dos itens: bullet de três linhas, título, link, por que vale. É esse formato que o `REFERENCIAS.md` da raiz lê. A prosa fora dos bullets é instrução para você, o tutor, e não chega ao aluno.

Tudo em inglês, menos o artigo da web.dev, que abre na tradução em português (feita por máquina em parte; o original está no mesmo endereço sem `?hl=pt-br`); URLs abertas em 11/12/2026. Cinco fatos desta aula mudam com o tempo e precisam ser reconferidos por turma: o comportamento padrão de `SameSite` em cada navegador (tabela de compatibilidade do MDN, reconferida em 13/12/2026: Chrome, Edge e Opera aplicam Lax; Firefox só com uma preferência ligada; Safari não), o tratamento de cookie de terceiros por navegador (guia do MDN abaixo), o suporte ao prefixo `__Host-Http-` (dados do MDN em 13/12/2026: Chrome e Edge 140, Firefox 143, Safari não), os padrões de cookie do `@supabase/ssr` (eles estão em `src/utils/constants.ts` do repositório `supabase/ssr`; conferidos na 0.12.7) e o texto da FAQ do Supabase sobre `HttpOnly`.

## Citadas

Link solto no parágrafo em que o assunto aparece. Sem convite, sem parar a aula.

**marco `atributos`**

- **MDN, *Using HTTP cookies*** — developer.mozilla.org · ~15 min
  https://developer.mozilla.org/en-US/docs/Web/HTTP/Guides/Cookies
  O guia de referência: como o servidor grava, quando o navegador devolve e o que cada atributo restringe.

- **MDN, *Set-Cookie*, seção "Cookie prefixes"** — developer.mozilla.org · ~4 min a seção
  https://developer.mozilla.org/en-US/docs/Web/HTTP/Reference/Headers/Set-Cookie#cookie_prefixes
  As regras exatas de `__Secure-`, `__Host-` e dos novos `__Http-` e `__Host-Http-`, com exemplos de cookies que o navegador recusa.

- **IETF HTTPbis, *draft-ietf-httpbis-rfc6265bis*** — datatracker.ietf.org · referência
  https://datatracker.ietf.org/doc/draft-ietf-httpbis-rfc6265bis/
  A especificação de cookies em revisão, ainda rascunho: é onde `SameSite` e os prefixos estão definidos.

**marco `lax-implicito`**

- **MDN, *Set-Cookie*, atributo `SameSite`** — developer.mozilla.org · ~3 min a seção
  https://developer.mozilla.org/en-US/docs/Web/HTTP/Reference/Headers/Set-Cookie#samesitesamesite-value
  A nota que importa: alguns navegadores usam Lax quando o atributo falta, e esse Lax deixa o cookie ir em POST se ele foi gravado há no máximo dois minutos.

- **PortSwigger Web Security Academy, *Bypassing SameSite cookie restrictions*, seção "How does SameSite work?"** — portswigger.net · ~6 min a seção
  https://portswigger.net/web-security/csrf/bypassing-samesite-restrictions#how-does-samesite-work
  Quem aplica Lax por padrão (o Chrome) e quem trata a falta como None (os outros grandes), na voz de quem ensina ataque.

- **MDN, *Third-party cookies*, seção "How do browsers handle third-party cookies?"** — developer.mozilla.org · ~3 min a seção
  https://developer.mozilla.org/en-US/docs/Web/Privacy/Guides/Third-party_cookies#how_do_browsers_handle_third-party_cookies
  Navegador por navegador: Safari e Firefox protegem por padrão (o Firefox com um pote de cookies por site), e o Chrome só bloqueia na janela anônima ou se o usuário ligar.

- **MDN, *Cookies Having Independent Partitioned State (CHIPS)*** — developer.mozilla.org · ~6 min
  https://developer.mozilla.org/en-US/docs/Web/Privacy/Guides/Third-party_cookies/Partitioned_cookies
  O atributo `Partitioned` com o exemplo do chat embutido em vários sites: um cookie por site que o embute, sempre com `Secure`.

**marco `origem-e-site`**

- **web.dev, *"Same-site" and "same-origin"*** — Google · ~6 min
  https://web.dev/articles/same-site-same-origin?hl=pt-br
  A leitura mais clara para iniciante, em português: as partes do endereço desenhadas, tabelas de exemplo e a lista de sufixos públicos explicada com `github.io`.

- **PortSwigger Web Security Academy, mesma página, seção "What's the difference between a site and an origin?"** — portswigger.net · ~4 min a seção
  https://portswigger.net/web-security/csrf/bypassing-samesite-restrictions#what-s-the-difference-between-a-site-and-an-origin
  A tabela que separa origem de site com exemplos; a regra que fica: uma requisição pode ser de outra origem e do mesmo site, nunca o contrário.

- **Public Suffix List** — Mozilla e colaboradores · referência
  https://publicsuffix.org/
  A lista que define o domínio registrável; `vercel.app`, `supabase.co`, `netlify.app` e `up.railway.app` estão nela (conferido em 11/12/2026).

**marco `decisao-de-sessao`**

- **Supabase Docs, *Advanced guide* (SSR), FAQ "How do I make the cookies HttpOnly?"** — supabase.com · ~1 min a resposta
  https://supabase.com/docs/guides/auth/server-side/advanced-guide#how-do-i-make-the-cookies-httponly-
  A posição oficial: não é necessário, porque o lado do navegador precisa do refresh token. É o caminho A dito pelo fornecedor.

- **Supabase Docs, *User sessions*, FAQ sobre reuso do refresh token** — supabase.com · ~3 min a seção
  https://supabase.com/docs/guides/auth/sessions#what-is-refresh-token-reuse-detection-and-what-does-it-protect-from
  O refresh token não expira e é de uso único, com janela de 10 segundos; o reuso fora dela derruba a sessão inteira. Um pouco acima, a recomendação de 1 h para o access token.

- **OWASP ASVS 5.0.0, capítulo V3 Web Frontend Security, seção V3.3 Cookie Setup** — GitHub do OWASP, mai/2025 · ~5 min a seção
  https://github.com/OWASP/ASVS/blob/v5.0.0/5.0/en/0x12-V3-Web-Frontend-Security.md
  Os requisitos 3.3.1 (L1) a 3.3.4 (L2) que decidem qual caminho atende qual nível; o 3.5.4 está no mesmo arquivo.

- **IETF, RFC 10017, *OAuth 2.0 for Browser-Based Applications*, seção 6.1 "Backend for Frontend (BFF)"** — Parecki, De Ryck e Waite, ago/2026, BCP 212 · ~15 min a seção
  https://www.rfc-editor.org/rfc/rfc10017.html#name-backend-for-frontend-bff
  O desenho do caminho B e a lista de atributos do cookie do BFF (Secure e HttpOnly obrigatórios; Strict, `Path=/`, sem `Domain` e prefixo `__Host-Http-` recomendados).

A RFC é sobre OAuth, mas a 6.1 e a seção 5.1.4 ("Proxying Requests via the User's Browser") servem sem OAuth: a 5.1.4 é a frase de que o BFF tira o token do alcance do XSS e não tira o XSS de agir como a vítima. Use para o "limita, não resolve". OAuth em si é a 4.3; não abra.

**marco `ataques-de-sessao`**

- **OWASP, *Session Management Cheat Sheet*, seção "Renew the Session ID After Any Privilege Level Change"** — cheatsheetseries.owasp.org · ~3 min a seção
  https://cheatsheetseries.owasp.org/cheatsheets/Session_Management_Cheat_Sheet.html#renew-the-session-id-after-any-privilege-level-change
  Por que trocar o identificador no login é obrigatório contra a fixação; a mesma folha explica como um app vizinho no mesmo domínio planta o cookie.

- **Okta Security, *Unauthorized Access to Okta's Support Case Management System: Root Cause and Remediation*** — David Bradbury, sec.okta.com, 03/11/2023 · ~6 min
  https://sec.okta.com/articles/2023/11/unauthorized-access-oktas-support-case-management-system-root-cause/
  A fonte do caso real: a credencial salva no perfil pessoal do Chrome, os arquivos HAR com tokens de sessão, os 134 clientes com arquivos acessados e os 5 com sessão sequestrada.

- **Stanford CS253 Web Security, Lecture 03 "Session Attacks"** — Feross Aboukhadijeh, YouTube, out/2019 · 1h19
  https://www.youtube.com/watch?v=QuhgjXKzfI8&hl=en&persist_hl=1
  Roubo, fixação e sequestro de sessão com demonstração; anterior ao Lax por padrão do Chrome, então o que diz de `SameSite` vale com a ressalva desta aula.

## Sugeridas

**fechamento**

- **Philippe De Ryck, *The truth about cookies, tokens and APIs*** — LocoMocoSec, YouTube, mai/2019 · 38 min
  https://www.youtube.com/watch?v=-zD11ubPsFM&hl=en&persist_hl=1
  Um dos autores da RFC 10017 desmonta o falso dilema "cookie contra token" e mostra o que cada escolha muda contra XSS e CSRF: é a decisão de hoje, com sete anos de antecedência.

Ofereça no fim, depois das cinco linhas da decisão escritas, nunca antes: a palestra é o argumento, e ele precisa ter feito o dele primeiro. Avise que é de 2019 e que o BFF que ela defende virou recomendação formal na RFC de 2026.
