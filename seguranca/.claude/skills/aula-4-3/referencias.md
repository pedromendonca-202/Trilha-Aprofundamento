# Referências, aula 4.3

Formato dos itens: bullet de três linhas, título, link, por que vale. É esse formato que o `REFERENCIAS.md` da raiz lê. A prosa fora dos bullets é instrução para você, o tutor, e não chega ao aluno.

Tudo em inglês. As RFCs são a fonte e são longas: cite a seção pela âncora, nunca a RFC inteira. O OAuth 2.1 é rascunho em dezembro de 2026; não diga que "o OAuth 2.1 exige", diga que a RFC 9700 exige e que o 2.1 consolida.

## Citadas

Link solto no parágrafo em que o assunto aparece. Sem convite, sem cerimônia, sem parar a aula.

**marco `fluxo-pkce`**

- **IETF, *RFC 9700: Best Current Practice for OAuth 2.0 Security*, seção 2.1.1 "Authorization Code Grant"** — Lodderstedt et al., janeiro de 2025 (BCP 240) · ~3 min de leitura (a seção)
  https://www.rfc-editor.org/rfc/rfc9700.html#section-2.1.1
  A regra em duas linhas: cliente público é obrigado a usar PKCE, cliente confidencial deveria; e só `S256` não expõe o `verifier` na ida.

- **IETF, *RFC 9700*, seções 2.1.2 "Implicit Grant" e 2.4 "Resource Owner Password Credentials Grant"** — janeiro de 2025 · ~3 min de leitura (as duas seções)
  https://www.rfc-editor.org/rfc/rfc9700.html#section-2.1.2
  Por que o implicit não se usa (token na URL, sem como prender o token ao cliente) e por que o password grant é proibido (o cliente vê a senha).

- **IETF, *RFC 7636: Proof Key for Code Exchange*** — Sakimura, Bradley, Agarwal, setembro de 2015 · ~15 min de leitura (o fluxo está na seção 1)
  https://www.rfc-editor.org/rfc/rfc7636.html
  A origem do PKCE: o ataque de interceptação do código num app de celular, que é a pergunta de previsão da aula.

- **Aaron Parecki e Okta, *OAuth 2.0 Playground*** — oauth.com, sem data · ~10 min (interativo)
  https://www.oauth.com/playground/
  O fluxo com PKCE passo a passo no navegador, com a URL de cada etapa montada na tela; bom para o aluno ver a viagem inteira uma vez antes do laboratório.

**marco `state-nonce-redirect`**

- **IETF, *RFC 9700*, seção 2.1 "Protecting Redirect-Based Flows"** — janeiro de 2025 · ~4 min de leitura (a seção)
  https://www.rfc-editor.org/rfc/rfc9700.html#section-2.1
  Correspondência exata de string no `redirect_uri`, proibição de redirecionamento aberto, CSRF na volta e quando o PKCE pode fazer esse papel.

- **OWASP, *OAuth 2.0 Protocol Cheat Sheet*** — OWASP Cheat Sheet Series, sem data · ~10 min de leitura
  https://cheatsheetseries.owasp.org/cheatsheets/OAuth2_Cheat_Sheet.html
  A RFC 9700 resumida em lista de verificação, na mesma ordem dela; boa para o aluno guardar.

- **Supabase, *Redirect URLs*** — Supabase Docs, sem data · ~4 min de leitura
  https://supabase.com/docs/guides/auth/redirect-urls
  Onde ficam os endereços de volta no stack do aluno, quais curingas o Supabase aceita e a recomendação de usar o caminho exato em produção.

**marco `iss-e-mixup`**

- **IETF, *RFC 9207: OAuth 2.0 Authorization Server Issuer Identification*** — Meyer zu Selhausen e Fett, março de 2022 · ~10 min de leitura (seções 1 e 2)
  https://www.rfc-editor.org/rfc/rfc9207.html
  O parâmetro `iss` na resposta de autorização e a regra do cliente: comparar com o emissor guardado e abortar se diferir.

- **IETF, *RFC 9700*, seção 4.4 "Mix-Up Attacks"** — janeiro de 2025 · ~8 min de leitura (a seção)
  https://www.rfc-editor.org/rfc/rfc9700.html#section-4.4
  O ataque descrito passo a passo e as duas defesas: identificação do emissor e `redirect_uri` distinto por servidor.

Na seção 4.4, o aviso que vale ler em voz alta: guardar só a URL do servidor de autorização não basta, porque o atacante pode declarar como "dele" o endpoint de autorização de um servidor honesto e um endpoint de token próprio.

**marco `id-x-access`**

- **PortSwigger Web Security Academy, *OpenID Connect*** — PortSwigger, sem data · ~10 min de leitura
  https://portswigger.net/web-security/oauth/openid
  Papéis, claims e o ID token explicados pelo lado de quem ataca, com as falhas típicas de quem implementa.

- **Salt Labs, *Oh-Auth: Abusing OAuth to take over millions of accounts*** — Aviad Carmel, Salt Security, 24/10/2023 · ~15 min de leitura
  https://salt.security/blog/oh-auth-abusing-oauth-to-take-over-millions-of-accounts
  O token emitido para um app aceito no login de outro, em Vidio, Bukalapak e Grammarly; todos corrigiram antes da publicação. É o ataque do marco com nome e data.

**marco `servidor-de-recurso`**

- **OWASP, *ASVS 5.0.0*, capítulo V10 "OAuth and OIDC"** — OWASP, 2025 · ~15 min de leitura
  https://github.com/OWASP/ASVS/blob/v5.0.0/5.0/en/0x19-V10-OAuth-and-OIDC.md
  Os requisitos verificáveis por papel (cliente, servidor de recurso, servidor de autorização); é daqui que saem os itens do "Meu padrão" desta aula e a checagem da 15.2.

**caso real**

- **Salt Labs, *Traveling with OAuth: Account Takeover on Booking.com*** — Aviad Carmel, Salt Security, 02/03/2023 · ~15 min de leitura
  https://salt.security/blog/traveling-with-oauth-account-takeover-on-booking-com
  As três falhas encadeadas: caminho livre no `redirect_uri`, redirecionamento aberto no mesmo domínio e o endereço da troca escolhido pelo cliente no app de celular; com a linha do tempo da correção.

É pesquisa de uma empresa que vende segurança de API, divulgada em acordo com as empresas citadas: use os fatos técnicos e a linha do tempo, não a propaganda. Não diga que houve contas roubadas; nenhuma das fontes afirma isso.

**laboratório**

- **Keycloak, *Get started with Keycloak on Docker*** — keycloak.org, sem data · ~10 min de leitura
  https://www.keycloak.org/getting-started/getting-started-docker
  O comando de subida com o administrador inicial, publicado só em `127.0.0.1`, e o passo a passo de realm, usuário e cliente.

- **Keycloak, *Server Administration Guide*** — keycloak.org, sem data · consulta pontual
  https://www.keycloak.org/docs/latest/server_admin/index.html
  Onde está escrito que "Valid Redirect URIs" compara por string exata, aceita curinga no fim e aceita `*` sozinho, com o aviso de não usar em produção; e a opção do método PKCE por cliente.

- **PortSwigger, *Lab: OAuth account hijacking via redirect_uri*** — PortSwigger, lab gratuito · ~30 min
  https://portswigger.net/web-security/oauth/lab-oauth-account-hijacking-via-redirect-uri
  O ataque do passo 4 num alvo que autoriza: o admin tem sessão ativa no provedor e abre o que vier do servidor de exploração.

- **PortSwigger, *Lab: Forced OAuth profile linking*** — PortSwigger, lab gratuito · ~30 min
  https://portswigger.net/web-security/oauth/lab-oauth-forced-oauth-profile-linking
  O `state` ausente na prática: um CSRF vincula o perfil social do atacante à conta do admin.

A versão do Keycloak que o kit fixa manda; o comando da página usa a versão do dia. O guia de administração é enorme: use a busca da página por "Valid Redirect URIs" e não mande o aluno ler.

## Sugeridas

**marco `fluxo-pkce`**

- **OktaDev, *An Illustrated Guide to OAuth and OpenID Connect*** — canal OktaDev, novembro de 2019 · 16:36
  https://www.youtube.com/watch?v=t18YB3xDfXI&hl=en&persist_hl=1
  Para quem nunca viu OAuth: os papéis, o código, os tokens e o OIDC em desenhos, com palavras simples. É a melhor porta de entrada da lista.

- **ByteByteGo, *OAuth 2 Explained In Simple Terms*** — canal ByteByteGo, junho de 2023 · 4:32
  https://www.youtube.com/watch?v=ZV5yTm4pT8g&hl=en&persist_hl=1
  A ideia central em menos de cinco minutos; cabe no meio da aula, antes dos parâmetros.

O curto cabe na aula; o ilustrado vai para o fechamento, no lugar dos dois abaixo se o aluno travou no fluxo.

**fechamento**

- **Nate Barbettini, *OAuth 2.0 and OpenID Connect (in plain English)*** — OktaDev, fevereiro de 2018 · 1:02:17
  https://www.youtube.com/watch?v=996OiexHze0&hl=en&persist_hl=1
  A explicação mais didática do assunto, com os papéis, o fluxo e a diferença entre OAuth e OIDC desenhados; o próprio canal avisa na descrição que a parte do implicit está desatualizada.

- **Nate Barbettini, *OAuth and OpenID Connect in Plain English*** — GOTO 2020, canal GOTO Conferences · 18:44
  https://www.youtube.com/watch?v=sSy5-3IkXHE&hl=en&persist_hl=1
  A mesma explicação condensada pelo mesmo autor, para quem quer o essencial em vinte minutos.

Ofereça um dos dois, no fechamento, pelo tempo que ele tem na semana, e sempre com o aviso: onde o vídeo mostra o implicit, a regra hoje é code com PKCE (RFC 9700).
