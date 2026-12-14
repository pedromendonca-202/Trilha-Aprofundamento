# Referências, aula 4.4

Formato dos itens: bullet de três linhas, título, link, por que vale. É esse formato que o `REFERENCIAS.md` da raiz lê. A prosa fora dos bullets é instrução para você, o tutor, e não chega ao aluno.

Tudo em inglês. A RFC 10017 é recente (agosto de 2026) e longa: o que a aula usa são as seções 5 (o que o código malicioso faz) e 6 (os três padrões). As páginas do Supabase são a voz do stack dele; confira antes de citar, porque a vinculação de identidades muda de comportamento entre versões. O mesmo vale para a lista de valores de `prompt` do Google.

## Citadas

Link solto no parágrafo em que o assunto aparece. Sem convite, sem cerimônia, sem parar a aula.

**marco `vincular-por-email`**

- **Supabase, *Identities*, seção "How Auth links identities"** — Supabase Docs, sem data · ~2 min de leitura (a seção)
  https://supabase.com/docs/guides/auth/identities#how-auth-links-identities
  O Supabase vincula automaticamente identidades com o mesmo email, nomeia o pre-account takeover como o risco de vincular a email não verificado e diz o que faz para evitar: remove as identidades não confirmadas da conta.

- **Supabase, *General configuration*, opção "Confirm Email"** — Supabase Docs, sem data · ~1 min de leitura (o item)
  https://supabase.com/docs/guides/auth/general-configuration
  A frase que importa: com a opção desligada, o Supabase confirma implicitamente o email no banco. É o que tira o chão da proteção contra pre-account takeover.

- **Supabase, *CLI configuration*, `auth.email.enable_confirmations`** — Supabase Docs, sem data · ~1 min de leitura (o item)
  https://supabase.com/docs/guides/local-development/cli/config#auth.email.enable_confirmations
  No ambiente local, a confirmação de email vem desligada por padrão: confira o `config.toml` além do painel.

- **Supabase, *Single Sign-On with SAML 2.0*, seção "User accounts and identities"** — Supabase Docs, sem data · ~2 min de leitura (a seção)
  https://supabase.com/docs/guides/auth/enterprise-sso/auth-sso-saml#user-accounts-and-identities
  Conta de SSO não é vinculada a conta existente "por razões de segurança", o mesmo email pode existir duas vezes, e a doc manda referenciar o usuário pelo UUID.

- **Descope, *nOAuth: How Microsoft OAuth Misconfiguration Can Lead to Full Account Takeover*** — Descope, 20/06/2023 · ~8 min de leitura (use o exemplo do ataque)
  https://www.descope.com/blog/post/noauth
  O lado do provedor: no Azure AD, o email que vinha no token era editável e não verificado, e apps que juntavam contas por ele entregavam a conta da vítima.

- **Avinash Sudhodanan e Andrew Paverd, *Pre-hijacked accounts: An Empirical Study of Security Failures in User Account Creation on the Web*** — USENIX Security 2022 · ~1 min de leitura (o resumo)
  https://www.usenix.org/conference/usenixsecurity22/presentation/sudhodanan
  O lado do app, medido: de 75 serviços populares, pelo menos 35 eram vulneráveis a alguma forma de sequestro feito antes de a vítima criar a conta.

**marco `caminhos-de-login`**

- **OWASP, *ASVS 5.0.0*, capítulo V6 "Authentication"** — OWASP, 2025 · ~20 min de leitura (o capítulo; a aula usa 6.1.3 e 6.8)
  https://github.com/OWASP/ASVS/blob/v5.0.0/5.0/en/0x15-V6-Authentication.md
  O requisito 6.1.3 é o marco: se há vários caminhos de autenticação, todos ficam documentados com os controles e a força que valem em todos; o 6.8.1 é a vinculação, com a mitigação de identificar o usuário pelo emissor junto do identificador.

**marco `bff-e-tokens`**

- **IETF, *RFC 10017: OAuth 2.0 for Browser-Based Applications*, seção 6 "Application Architecture Patterns"** — Parecki, De Ryck, Waite, agosto de 2026 (BCP 212) · ~25 min de leitura (a seção 6)
  https://www.rfc-editor.org/rfc/rfc10017.html#section-6
  BFF, backend mediador de tokens e cliente no navegador, cada um com a análise do que o código malicioso consegue; na análise do BFF, a frase de que nada impede o sequestro do cliente a não ser não executar o código malicioso.

- **IETF, *RFC 10017*, seção 5.1.3 "Acquisition and Extraction of New Tokens"** — Parecki, De Ryck, Waite, agosto de 2026 · ~3 min de leitura (a seção)
  https://www.rfc-editor.org/rfc/rfc10017.html#section-5.1.3
  A ideia central do marco em uma página: o script ignora os tokens do app e pede um par novo, e nem token curto, nem rotação, nem DPoP resolvem.

- **IETF, *RFC 9449: OAuth 2.0 Demonstrating Proof of Possession (DPoP)*** — Fett et al., setembro de 2023 · ~10 min (introdução e visão geral)
  https://www.rfc-editor.org/rfc/rfc9449.html
  O DPoP como conceito: o token fica preso a uma chave que o cliente prova possuir a cada chamada; a aula só precisa da introdução.

**marco `sessao-federada`**

- **OpenID Foundation, *OpenID Connect Core 1.0*, "Authentication Request"** — OpenID Foundation, sem data · ~5 min de leitura (os parâmetros `prompt` e `max_age`)
  https://openid.net/specs/openid-connect-core-1_0.html#AuthRequest
  Onde estão `prompt=login` e `max_age`, que pedem ao provedor uma autenticação nova ou recente, e o `auth_time` que volta no ID token para o app conferir.

- **Google, *OpenID Connect*, parâmetros `prompt` e `auth_time`** — Google for Developers, sem data · consulta pontual
  https://developers.google.com/identity/openid-connect/openid-connect#authenticationuriparameters
  A lista de `prompt` tem `none`, `consent` e `select_account`, sem `login`; e o `auth_time` só volta se pedido e habilitado. Na mesma página, o aviso de usar `sub`, nunca o email, como identificador.

- **Microsoft, *OAuth 2.0 authorization code flow*, parâmetro `prompt`** — Microsoft Learn, sem data · consulta pontual
  https://learn.microsoft.com/en-us/entra/identity-platform/v2-oauth2-auth-code-flow
  O contraste com o Google: no Entra ID, `prompt=login` obriga a pessoa a digitar a credencial naquele pedido.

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

- **Microsoft, *Develop and plan provisioning for a SCIM endpoint in Microsoft Entra ID*** — Microsoft Learn, sem data · consulta pontual (o ciclo de sincronização)
  https://learn.microsoft.com/en-us/entra/identity/app-provisioning/use-scim-to-provision-users-and-groups
  O que o Entra ID manda para o seu app por SCIM e de quanto em quanto tempo: cerca de 40 minutos entre uma sincronização e outra.

- **Keycloak, *Server Administration Guide*, "Managing users and groups through SCIM"** — Keycloak, sem data · ~3 min de leitura (a introdução e como ligar)
  https://www.keycloak.org/docs/latest/server_admin/index.html#_managing_scim
  O Keycloak recebe usuários e grupos por SCIM, e a opção é ligada em cada realm.

O post do GitHub é técnico e longo: use o primeiro parágrafo e a conclusão. Os detalhes de XPath e de canonicalização não são desta aula. A WorkOS entra como exemplo de provedor, não como recomendação de compra; o Supabase tem SAML a partir do plano Pro, sem SCIM na documentação (dezembro de 2026), e o Keycloak é a opção auto-hospedada com os dois. Confira de novo antes de citar.

**ponte para a 9.7**

- **Model Context Protocol, *Authorization* (revisão 2026-07-28)** — modelcontextprotocol.io · ~5 min de leitura (a seção "Roles")
  https://modelcontextprotocol.io/specification/latest/basic/authorization
  O servidor MCP protegido é um servidor de recurso OAuth 2.1 e o cliente MCP é um cliente OAuth: as regras da 4.3 valem inteiras.

## Sugeridas

**marco `bff-e-tokens`**

- **Philippe De Ryck, *Breaking & Securing OAuth 2.0 in Frontends*, trecho sobre o login silencioso do atacante** — YOW! 2025, canal GOTO Conferences · 40:39 no total, trecho de 4 min 34 s, de 21:30 a 26:04
  https://www.youtube.com/watch?v=oGktdQ45bTg&t=1290s&hl=en&persist_hl=1
  Um dos autores da RFC 10017 explica por que esconder o token não adianta e demonstra, a partir de 23:50, o script pedindo tokens novos num iframe invisível.

Ofereça depois da pergunta de conceito do marco, nunca antes. Corte em 26:04, no fim da demonstração. A outra, em que a rotação do refresh token falha, vem antes (de 15:43 a 21:30) e fica para o fechamento.

**marco `sso-corporativo`**

- **ByteByteGo, *What Is Single Sign-on (SSO)? How It Works*** — canal ByteByteGo, novembro de 2022 · 4:54
  https://www.youtube.com/watch?v=O1cRJWYF-g4&hl=en&persist_hl=1
  O passo a passo do SSO em desenho, do clique no app à volta do provedor, com SAML e OIDC lado a lado; para quem nunca viu um.

- **Cisco Duo, *What is SAML? The beer drinker's guide*** — Duo Blog · ~15 min de leitura (a primeira metade basta)
  https://duo.com/blog/the-beer-drinkers-guide-to-saml
  SAML explicado com uma pulseira de festival: quem confere o documento, quem serve e o que é a asserção, sem pressupor nada.

O vídeo do ByteByteGo cabe no meio da aula, antes do caso real, se ele nunca usou SSO de empresa. O texto da Duo é para depois.

**fechamento**

- **Philippe De Ryck, *Breaking & Securing OAuth 2.0 in Frontends*** — YOW! 2025, canal GOTO Conferences · 40:39
  https://www.youtube.com/watch?v=oGktdQ45bTg&hl=en&persist_hl=1
  A palestra inteira: as duas demonstrações de ataque contra clientes OAuth no navegador e a saída estrutural pelo BFF, na voz de quem escreveu a especificação.
