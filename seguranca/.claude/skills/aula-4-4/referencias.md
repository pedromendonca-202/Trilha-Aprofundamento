# Referências, aula 4.4

Formato dos itens: bullet de três linhas, título, link, por que vale. É esse formato que o `REFERENCIAS.md` da raiz lê. A prosa fora dos bullets é instrução para você, o tutor, e não chega ao aluno.

Tudo em inglês. A RFC 10017 é recente (agosto de 2026) e longa: o que a aula usa são as seções 5 (o que o código malicioso faz) e 6 (os três padrões). As páginas do Supabase são a voz do stack dele; confira antes de citar, porque a vinculação de identidades muda de comportamento entre versões.

## Citadas

Link solto no parágrafo em que o assunto aparece. Sem convite, sem cerimônia, sem parar a aula.

**marco `vincular-por-email`**

- **Supabase, *Identities*, seção "How Auth links identities"** — Supabase Docs, sem data · ~2 min de leitura (a seção)
  https://supabase.com/docs/guides/auth/identities#how-auth-links-identities
  O Supabase vincula automaticamente identidades com o mesmo email, nomeia o pre-account takeover como o risco de vincular a email não verificado e diz o que faz para evitar: remove as identidades não confirmadas da conta.

- **Supabase, *Single Sign-On with SAML 2.0*, seção "User accounts and identities"** — Supabase Docs, sem data · ~2 min de leitura (a seção)
  https://supabase.com/docs/guides/auth/enterprise-sso/auth-sso-saml#user-accounts-and-identities
  Conta de SSO não é vinculada a conta existente "por razões de segurança", o mesmo email pode existir duas vezes, e a doc manda referenciar o usuário pelo UUID.

**marco `caminhos-de-login`**

- **OWASP, *ASVS 5.0.0*, capítulo V6 "Authentication"** — OWASP, 2025 · ~20 min de leitura (o capítulo; a aula usa 6.1.3 e 6.8)
  https://github.com/OWASP/ASVS/blob/v5.0.0/5.0/en/0x15-V6-Authentication.md
  O requisito 6.1.3 é o marco: se há vários caminhos de autenticação, todos ficam documentados com os controles e a força que valem em todos; o 6.8.1 é a vinculação, com a mitigação de identificar o usuário pelo emissor junto do identificador.

**marco `bff-e-tokens`**

- **IETF, *RFC 10017: OAuth 2.0 for Browser-Based Applications*, seção 6 "Application Architecture Patterns"** — Parecki, De Ryck, Waite, agosto de 2026 (BCP 212) · ~25 min de leitura (a seção 6)
  https://www.rfc-editor.org/rfc/rfc10017.html#section-6
  BFF, backend mediador de tokens e cliente no navegador, cada um com a análise do que o código malicioso consegue; na análise do BFF, a frase de que nada impede o sequestro do cliente a não ser não executar o código malicioso.

- **IETF, *RFC 9449: OAuth 2.0 Demonstrating Proof of Possession (DPoP)*** — Fett et al., setembro de 2023 · ~10 min (introdução e visão geral)
  https://www.rfc-editor.org/rfc/rfc9449.html
  O DPoP como conceito: o token fica preso a uma chave que o cliente prova possuir a cada chamada; a aula só precisa da introdução.

**marco `sessao-federada`**

- **OpenID Foundation, *OpenID Connect Core 1.0*, "Authentication Request"** — OpenID Foundation, sem data · ~5 min de leitura (os parâmetros `prompt` e `max_age`)
  https://openid.net/specs/openid-connect-core-1_0.html#AuthRequest
  Onde estão `prompt=login` e `max_age`, que pedem ao provedor uma autenticação nova ou recente, e o `auth_time` que volta no ID token para o app conferir.

- **Supabase, *Single Sign-On with SAML 2.0*, pergunta "Why doesn't IdP-initiated SAML flow work with PKCE"** — Supabase Docs, sem data · ~2 min de leitura
  https://supabase.com/docs/guides/auth/enterprise-sso/auth-sso-saml#why-doesnt-idp-initiated-saml-flow-work-with-pkce-and-whats-the-alternative
  A resposta que chega sem ter sido pedida não tem o `verifier`, e a alternativa é um atalho no provedor que aponta para uma rota do app que inicia o fluxo.

**marco `sso-corporativo`**

- **GitHub Security Lab (Peter Stöckli), *Sign in as anyone: Bypassing SAML SSO authentication with parser differentials*** — GitHub Blog, 12/03/2025 · 13 min de leitura
  https://blog.github.com/security/vulnerability-research/sign-in-as-anyone-bypassing-saml-sso-authentication-with-parser-differentials/
  O caso real: dois parsers XML no caminho da assinatura, uma assinatura válida virando login como qualquer usuário, corrigido na 1.18.0, com uma instância explorável achada no GitLab.

- **WorkOS, *Directory Sync*** — WorkOS Docs, sem data · ~5 min de leitura (definições)
  https://workos.com/docs/directory-sync
  O que é SCIM e o ciclo de vida do usuário (entrar, mudar, sair do diretório do cliente) explicados por um provedor que vende exatamente isso.

O post do GitHub é técnico e longo: use o primeiro parágrafo e a conclusão. Os detalhes de XPath e de canonicalização não são desta aula. A WorkOS entra como exemplo de provedor, não como recomendação de compra; o Supabase tem SAML a partir do plano Pro e o Keycloak é a opção auto-hospedada.

**ponte para a 9.7**

- **Model Context Protocol, *Authorization* (revisão 2026-07-28)** — modelcontextprotocol.io · ~5 min de leitura (a seção "Roles")
  https://modelcontextprotocol.io/specification/latest/basic/authorization
  O servidor MCP protegido é um servidor de recurso OAuth 2.1 e o cliente MCP é um cliente OAuth: as regras da 4.3 valem inteiras.

## Sugeridas

**marco `bff-e-tokens`**

- **Philippe De Ryck, *Breaking & Securing OAuth 2.0 in Frontends*, trecho "Sidestepping refresh token rotation"** — YOW! 2025, canal GOTO Conferences · 40:39 no total, trecho de 4 min 34 s, de 21:30 a 26:04
  https://www.youtube.com/watch?v=oGktdQ45bTg&t=1290s&hl=en&persist_hl=1
  Um dos autores da RFC 10017 mostra por que a rotação do refresh token não protege um cliente no navegador contra código malicioso na página.

Ofereça depois da pergunta de conceito do marco, nunca antes. Corte em 26:04, onde começa a demonstração de pedir tokens novos; essa parte fica para o fechamento.

**fechamento**

- **Philippe De Ryck, *Breaking & Securing OAuth 2.0 in Frontends*** — YOW! 2025, canal GOTO Conferences · 40:39
  https://www.youtube.com/watch?v=oGktdQ45bTg&hl=en&persist_hl=1
  A palestra inteira: as duas demonstrações de ataque contra clientes OAuth no navegador e a saída estrutural pelo BFF, na voz de quem escreveu a especificação.
