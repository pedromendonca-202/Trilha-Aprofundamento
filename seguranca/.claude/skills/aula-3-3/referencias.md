# Referências, aula 3.3

Formato dos itens: bullet de três linhas, título, link, por que vale. É esse formato
que o `REFERENCIAS.md` da raiz lê. A prosa fora dos bullets é instrução para você,
o tutor, e não chega ao aluno.

A fonte dos números desta aula é a folha da OWASP; se ela mudar os parâmetros, a aula muda junto. Confira a seção de argon2id antes de citar números. Tudo em inglês.

## Citadas

Link solto no parágrafo em que o assunto aparece. Sem convite, sem parar a aula.

**marco `derivar-nao-cifrar`**

- **OWASP, *Password Storage Cheat Sheet*, seções "Hashing vs Encryption", "Salting" e "Peppering"** — cheatsheetseries.owasp.org · ~10 min de leitura (as três seções)
  https://cheatsheetseries.owasp.org/cheatsheets/Password_Storage_Cheat_Sheet.html#hashing-vs-encryption
  Por que senha se deriva e não se cifra, o que o sal faz, e o pepper como segredo guardado fora do banco que não se troca sem a senha de cada um.

- **Berkeley CS161, *Passwords*** — textbook.cs161.org, livro aberto · ~15 min de leitura
  https://textbook.cs161.org/crypto/passwords.html
  O ataque offline, o papel do sal contra tabelas pré-computadas e a ideia de hash lento de propósito.

**marco `parametros`**

- **OWASP, *Password Storage Cheat Sheet*, seção "Password Hashing Algorithms"** — cheatsheetseries.owasp.org · ~8 min de leitura (a seção)
  https://cheatsheetseries.owasp.org/cheatsheets/Password_Storage_Cheat_Sheet.html#argon2id
  Os mínimos que a aula usa: argon2id com 19 MiB, 2 iterações e paralelismo 1; scrypt com N=2^17, r=8, p=1; bcrypt custo 10 e limite de 72 bytes; PBKDF2 com 600.000 iterações para FIPS.

- **IETF, RFC 9106, *Argon2 Memory-Hard Function for Password Hashing and Proof-of-Work Applications*** — rfc-editor.org, set/2021 · referência, não leitura
  https://www.rfc-editor.org/rfc/rfc9106.html
  A especificação do Argon2 e das variantes i, d e id; cite para dizer que o algoritmo é padrão aberto, não mande ler.

- **Node.js, `crypto.argon2(algorithm, parameters, callback)`** — nodejs.org, documentação da API · ~5 min de leitura
  https://nodejs.org/api/crypto.html#cryptoargon2algorithm-parameters-callback
  O argon2 nativo do Node, desde a 24.7, sem pacote; os parâmetros `memory`, `passes` e `parallelism` são os mesmos da OWASP.

- **node-argon2** — GitHub, ranisalt/node-argon2 · ~5 min o README
  https://github.com/ranisalt/node-argon2
  O pacote `argon2` do npm usado no laboratório, que já devolve o hash no formato PHC.

A seção "Input Limits of bcrypt" e a seguinte, sobre pré-hash, valem para quem herdou bcrypt; quem começa do zero não precisa delas. Se o aluno usar o pacote do npm, diga que os padrões dele são mais altos que o mínimo da OWASP e que isso é bom, desde que o servidor aguente.

**marco `como-se-quebra`**

- **hashcat, *Example hashes*** — hashcat.net, wiki · referência
  https://hashcat.net/wiki/doku.php?id=example_hashes
  A tabela de modos: 1400 é SHA-256 puro, 34000 é Argon2; mostra que o formato do hash diz à ferramenta como atacar.

- **SecLists, `10k-most-common.txt`** — GitHub, danielmiessler/SecLists · lista de texto
  https://github.com/danielmiessler/SecLists/blob/master/Passwords/Common-Credentials/10k-most-common.txt
  A lista do laboratório: dez mil senhas reais e comuns, o primeiro passo de qualquer ataque offline.

**marco `migrar`**

- **OWASP, *Password Storage Cheat Sheet*, seção "Upgrading Legacy Hashes"** — cheatsheetseries.owasp.org · ~3 min de leitura (a seção)
  https://cheatsheetseries.owasp.org/cheatsheets/Password_Storage_Cheat_Sheet.html#upgrading-legacy-hashes
  Os dois caminhos da aula: recalcular no próximo login, e expirar os inativos ou embrulhar o hash antigo num algoritmo moderno.

- **Supabase, *Password security*** — supabase.com · ~5 min de leitura
  https://supabase.com/docs/guides/auth/password-security
  A documentação diz que o Supabase Auth guarda o hash da senha com bcrypt.

- **Supabase, *Migrate from Auth0 to Supabase Auth*** — supabase.com · ~3 min de leitura (a parte de senhas)
  https://supabase.com/docs/guides/platform/migrating-to-supabase/auth0
  Diz que o Supabase lê hashes bcrypt e argon2 importados de outro sistema, e que usuário novo sempre ganha bcrypt.

- **Better Auth, *Email & Password*** — better-auth.com · ~8 min de leitura
  https://www.better-auth.com/docs/authentication/email-password
  A seção de hash diz que o Better Auth usa scrypt, nativo do Node, e mostra como trocar a função.

**caso real**

- **Have I Been Pwned, LinkedIn** — haveibeenpwned.com, adicionado em mai/2016 · 1 min de leitura
  https://haveibeenpwned.com/PwnedWebsites#LinkedIn
  O registro do vazamento de 2012 que reapareceu em 2016: 164 milhões de contas, SHA-1 sem sal, a grande maioria quebrada nos dias seguintes.

- **Troy Hunt, *Observations and thoughts on the LinkedIn data breach*** — troyhunt.com, mai/2016 · ~10 min de leitura
  https://www.troyhunt.com/observations-and-thoughts-on-the-linkedin-data-breach/
  A análise de quem carregou os dados no HIBP, com o que eles mostram sobre senhas repetidas.

## Sugeridas

**marco `derivar-nao-cifrar`**

- **Computerphile, *How NOT to Store Passwords!*** — YouTube, Mike Pound, nov/2013 · 9:24
  https://www.youtube.com/watch?v=8ZtInClXe1Q&hl=en&persist_hl=1
  Texto claro, cifra, hash rápido e hash com sal, em ordem, com o porquê de cada degrau; cabe pausando a aula depois da pergunta do marco.

**marco `como-se-quebra`**

- **Harvard CS50 Cybersecurity, aula 1 "Securing Data", trecho "Hashing"** — YouTube, canal CS50, 2023 · trecho de 37 min, de 2:21 a 39:52
  https://www.youtube.com/watch?v=X3DVaMnl5n8&t=141s&hl=en&persist_hl=1
  Hash, sal e tabelas pré-computadas explicados do zero; longo, para depois da aula.

Ofereça o Computerphile depois que o aluno responder a pergunta de conceito do primeiro marco, nunca antes: o vídeo dá a resposta. O trecho do CS50 só no fechamento, para quem quer rever a base.
