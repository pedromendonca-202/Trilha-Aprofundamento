# Referências, aula 3.4

Formato dos itens: bullet de três linhas, título, link, por que vale. É esse formato
que o `REFERENCIAS.md` da raiz lê. A prosa fora dos bullets é instrução para você,
o tutor, e não chega ao aluno.

A espinha da aula é a RFC 8725 (boas práticas de JWT) e a folha de JWT da OWASP, que segue as mesmas ameaças na mesma ordem dos marcos. Quando citar a RFC, cite a seção, não o documento. Tudo em inglês.

## Citadas

Link solto no parágrafo em que o assunto aparece. Sem convite, sem parar a aula.

**marco `estrutura`**

- **IETF, RFC 7519, *JSON Web Token (JWT)*, seção 4 "JWT Claims"** — rfc-editor.org, mai/2015 · ~10 min de leitura (a seção)
  https://www.rfc-editor.org/rfc/rfc7519.html#section-4
  A definição de `iss`, `sub`, `aud`, `exp`, `nbf`, `iat` e `jti`, que a aula usa como vocabulário.

- **OWASP, *JSON Web Token Cheat Sheet*, seção "Token Structure"** — cheatsheetseries.owasp.org · ~5 min de leitura (a seção)
  https://cheatsheetseries.owasp.org/cheatsheets/JSON_Web_Token_Cheat_Sheet.html#token-structure
  O token desmontado em cabeçalho, carga e assinatura, com a lembrança de que a carga só está codificada.

**marco `alg-none-e-confusao`**

- **IETF, RFC 8725, *JSON Web Token Best Current Practices*, seção 3.1 "Perform Algorithm Verification"** — rfc-editor.org, fev/2020 · ~3 min de leitura (a seção)
  https://www.rfc-editor.org/rfc/rfc8725.html#section-3.1
  A regra da aula: a biblioteca deixa a aplicação fixar os algoritmos aceitos, e cada chave é usada com um algoritmo só.

- **Tim McLean, *Critical vulnerabilities in JSON Web Token libraries*** — Auth0 Blog, 2015 · ~7 min de leitura
  https://auth0.com/blog/critical-vulnerabilities-in-json-web-token-libraries/
  A divulgação que mostrou bibliotecas aceitando `alg: none` como assinatura válida e caindo na troca de RS256 por HS256 com a chave pública como segredo.

- **PortSwigger, *JWT attacks*** — Web Security Academy · ~15 min de leitura
  https://portswigger.net/web-security/jwt
  O mapa dos ataques do laboratório, com os cabeçalhos `jwk`, `jku` e `kid` usados contra quem confia neles.

- **OWASP, *JSON Web Token Cheat Sheet*, seção "Trusting key material named in the token header"** — cheatsheetseries.owasp.org · ~4 min de leitura (a seção)
  https://cheatsheetseries.owasp.org/cheatsheets/JSON_Web_Token_Cheat_Sheet.html#trusting-key-material-named-in-the-token-header
  Por que `kid`, `jku` e `x5u` são entrada do atacante, e como a chave deve vir de configuração.

**marco `segredo-fraco`**

- **IETF, RFC 8725, seção 3.5 "Ensure Cryptographic Keys Have Sufficient Entropy"** — rfc-editor.org, fev/2020 · ~2 min de leitura (a seção)
  https://www.rfc-editor.org/rfc/rfc8725.html#section-3.5
  A frase que derruba o segredo "forte" escolhido por gente: chave HMAC precisa de entropia de máquina, porque o ataque é offline.

**marco `revogacao`**

- **OWASP, *JSON Web Token Cheat Sheet*, seção "JWT Revocation"** — cheatsheetseries.owasp.org · ~6 min de leitura (a seção)
  https://cheatsheetseries.owasp.org/cheatsheets/JSON_Web_Token_Cheat_Sheet.html#jwt-revocation
  Por que o token vale até expirar, e as saídas: vida curta, lista de revogação e lista de status.

**marco `validar-certo`**

- **IETF, RFC 8725, seções 3.8 a 3.12** — rfc-editor.org, fev/2020 · ~8 min de leitura (as cinco seções)
  https://www.rfc-editor.org/rfc/rfc8725.html#section-3.8
  Validar emissor, público e tipo, não confiar em claims recebidos, e regras que um tipo de token não satisfaz pelo outro.

- **IETF, RFC 9068, *JWT Profile for OAuth 2.0 Access Tokens*** — rfc-editor.org, out/2021 · referência, não leitura
  https://www.rfc-editor.org/rfc/rfc9068.html
  A origem do `typ: at+jwt` que separa access token de ID token.

- **panva/jose, `JWTVerifyOptions`** — GitHub, documentação da biblioteca · ~5 min de leitura
  https://github.com/panva/jose/blob/main/docs/jwt/verify/interfaces/JWTVerifyOptions.md
  As opções que a aula fixa: `algorithms`, `issuer`, `audience`, `typ`, `requiredClaims`, `maxTokenAge` e `clockTolerance`.

- **Supabase, *getClaims*** — supabase.com, referência do supabase-js · ~3 min de leitura
  https://supabase.com/docs/reference/javascript/auth-getclaims
  Diz que o `getClaims` verifica o JWT pelo JWKS do projeto e, quando a chave não é assimétrica, chama o servidor do Auth.

- **Supabase, *JWT Signing Keys*** — supabase.com · ~10 min de leitura
  https://supabase.com/docs/guides/auth/signing-keys
  A tabela de algoritmos: ES256 recomendado, RS256 aceito, HS256 não recomendado em produção.

- **Supabase, *JWT Claims Reference*** — supabase.com · ~5 min de leitura
  https://supabase.com/docs/guides/auth/jwt-fields
  Os claims que o Supabase põe no token (`aud: authenticated`, `iss`, `role`, `aal`, `session_id`), para o aluno saber o que validar.

A `jose` recusa `alg: none` e recusa usar uma chave pública como segredo de HMAC quando recebe a chave como objeto; o furo volta quando alguém passa o PEM como bytes, copiando o exemplo de HS256, e não fixa `algorithms`. Diga isso com essas palavras: a biblioteca boa não salva a chamada errada. A parte de `getSession` no servidor é da 4.2; aqui, só o que o `getClaims` confere.

**caso real**

- **Cyber Safety Review Board, *Review of the Summer 2023 Microsoft Exchange Online Intrusion*** — CISA, 20/03/2024 · relatório de 34 páginas; a seção "How Storm-0558 Used the 2016 MSA Key" tem ~3 min
  https://www.cisa.gov/resources-tools/resources/CSRB-Review-Summer-2023-MEO-Intrusion
  O relatório que descreve a chave de consumidor de 2016 forjando tokens aceitos no e-mail corporativo, por um endpoint OIDC comum e SDKs que não separavam as chaves.

O link antigo do PDF (pasta `2024-04`) deixou de abrir; esta é a página atual do relatório no site da CISA. Na 1.1 o caso foi lido como cascata; aqui use só a parte da validação. Não diga como a chave foi obtida: o próprio relatório registra que a Microsoft não conseguiu confirmar.

## Sugeridas

**marco `validar-certo`**

- **Philippe De Ryck, *The Parts of JWT Security Nobody Talks About*** — YouTube, canal Israeli Tech Radar, jun/2019 · 37:18
  https://www.youtube.com/watch?v=DPrhem174Ws&hl=en&persist_hl=1
  Um especialista em OAuth mostra o que dá errado além do `alg: none`: chaves vindas do cabeçalho, JWKS, `kid` e tokens de um tipo aceitos como outro.

**marco `alg-none-e-confusao`**

- **PortSwigger, *Lab: JWT authentication bypass via flawed signature verification*** — Web Security Academy, lab gratuito
  https://portswigger.net/web-security/jwt/lab-jwt-authentication-bypass-via-flawed-signature-verification
  O `alg: none` na prática, numa plataforma que autoriza o ataque; é o segundo dos três labs da aula.

Ofereça o De Ryck no fechamento, como o longo da aula: são 37 minutos. O lab da PortSwigger é para a oficina, depois da aula; o da confusão de algoritmo (nível Expert) fica para quem terminou os três e quer mais.
