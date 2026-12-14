# Referências, aula 4.5

Formato dos itens: bullet de três linhas, título, link, por que vale. É esse formato que o `REFERENCIAS.md` da raiz lê. A prosa fora dos bullets é instrução para você, o tutor, e não chega ao aluno.

Tudo em inglês. A especificação do WebAuthn é enorme e para quem implementa autenticador: nunca mande ler; aponte só os passos de verificação do servidor, se ele quiser ver onde está escrita a conferência de origem. O login por passkey do Supabase é experimental em dezembro de 2026: confira a página antes de citar e não prometa API estável.

## Citadas

Link solto no parágrafo em que o assunto aparece. Sem convite, sem cerimônia, sem parar a aula.

**marco `fatores-phishaveis`**

- **NIST, *SP 800-63B-4*, seção "Restricted Authenticators"** — NIST, julho de 2025 · ~3 min de leitura (a seção)
  https://pages.nist.gov/800-63-4/sp800-63b.html#restricted
  Por que o SMS e a voz pela rede telefônica são autenticadores "restritos", e o que o sistema precisa oferecer e avisar quando os aceita.

- **OWASP, *Multifactor Authentication Cheat Sheet*** — OWASP Cheat Sheet Series, sem data · ~20 min de leitura (use as seções do marco)
  https://cheatsheetseries.owasp.org/cheatsheets/Multifactor_Authentication_Cheat_Sheet.html
  Prós e contras de cada fator (OTP, SMS, email, chave física, passkey) e as seções de desenho que o marco `fallback` usa: hashing de OTP, tentativas falhas, reset e troca de fator.

**marco `aitm`**

- **NIST, *SP 800-63B-4*, seção "Phishing Resistance"** — NIST, julho de 2025 · ~5 min de leitura (a seção)
  https://pages.nist.gov/800-63-4/sp800-63b.html#verifimpers
  A frase da aula: autenticador de digitação manual não é resistente a phishing porque nada amarra a saída à sessão; e os dois métodos reconhecidos, amarração ao canal e ao nome do verificador.

- **Cloudflare, *The mechanics of a sophisticated phishing scam and how we stopped it*** — Cloudflare Blog, 09/08/2022 · ~10 min de leitura
  https://blog.cloudflare.com/2022-07-sms-phishing-attacks/
  O AitM descrito por quem sofreu: 76 funcionários com SMS em menos de um minuto, a página que repassava as credenciais pelo Telegram e pedia o TOTP, três pessoas que digitaram, e a chave FIDO2 que tornou tudo inútil.

- **Twilio, *Incident Report: Employee and Customer Account Compromise*** — Twilio Blog, agosto a outubro de 2022 · ~10 min de leitura (as atualizações de 24/08 e 27/10)
  https://www.twilio.com/en-us/blog/archive/2022/august-2022-social-engineering-attack
  O outro lado do mesmo ataque: a campanha que colhia credenciais e OTPs em páginas falsas de login, 163 clientes com dados acessados e, entre as medidas, chaves FIDO2 para todos os funcionários.

**marco `origem-amarrada`**

- **passkeys.dev, *What are passkeys?*** — membros do W3C WICA CG, da FIDO Alliance e da M3 Foundation, atualizada em 21/09/2026 · ~5 min de leitura
  https://passkeys.dev/docs/intro/what-are-passkeys/
  A explicação para desenvolvedores: o servidor guarda só a chave pública, e quem garante que a passkey só é usada no serviço certo é o navegador e o sistema, não a pessoa.

- **W3C, *Web Authentication Level 3*, seção "Verifying an Authentication Assertion"** — W3C Recommendation, 25/08/2026 · consulta pontual
  https://www.w3.org/TR/webauthn-3/#sctn-verifying-assertion
  A lista de passos que o servidor executa no login, com a conferência da origem no `clientDataJSON` e do hash do RP ID nos dados do autenticador.

**marco `registro-e-login`**

- **NIST, *SP 800-63B-4*, Apêndice B "Syncable Authenticators"** — NIST, julho de 2025 · ~10 min de leitura
  https://pages.nist.gov/800-63-4/sp800-63b.html#appB
  Por que a passkey sincronizada é aceita e com que cuidados; a seção do AAL3 explica por que ela não serve lá (a chave é exportável).

- **Supabase, *Passkey authentication*** — Supabase Docs, sem data · ~8 min de leitura
  https://supabase.com/docs/guides/auth/passkeys
  A cerimônia em três passos no stack dele e o aviso de desenho: a passkey é amarrada ao RP ID, e trocar o RP ID invalida todas as passkeys cadastradas.

**marco `fallback`**

- **Supabase, *Multi-Factor Authentication*** — Supabase Docs, sem data · ~10 min de leitura
  https://supabase.com/docs/guides/auth/auth-mfa
  O `aal1` e o `aal2` no JWT e a instrução de usar esse valor nas regras do frontend, do backend e do banco: é o MFA exigido no servidor.

- **PortSwigger, *Lab: 2FA simple bypass*** — PortSwigger, lab gratuito · ~10 min
  https://portswigger.net/web-security/authentication/multi-factor/lab-2fa-simple-bypass
  O MFA de enfeite na prática: com a senha da vítima, pular a tela do código e ir direto à página da conta.

Na OWASP, aponte a seção "Resetting MFA": ela diz que não existe um jeito melhor de devolver o acesso a quem perdeu o fator, e que o caminho de volta não pode virar o jeito de pular o MFA. É a ponte para a 4.6.

**laboratório**

- **MasterKale, *SimpleWebAuthn*** — repositório no GitHub (MIT), pasta `example/` · consulta durante o laboratório
  https://github.com/MasterKale/SimpleWebAuthn
  Biblioteca TypeScript de WebAuthn com um servidor de exemplo; no `example/index.ts`, `expectedOrigin` e `expectedRPID` aparecem nas duas verificações.

## Sugeridas

**marco `aitm`**

- **CS50 Cybersecurity, *Lecture 0: Securing Accounts*, trecho "Machine-in-the-Middle Attacks"** — Harvard, canal CS50, 2023 · trecho de 3 min 17 s, de 55:21 a 58:38
  https://www.youtube.com/watch?v=kUovJpWqEMk&t=3321s&hl=en&persist_hl=1
  O trecho da aula de Harvard sobre ataques de intermediário, curto o bastante para caber depois da pergunta de previsão.

**marco `origem-amarrada`**

- **Microsoft Security, *What are passkeys? Explained in under 4 minutes*** — canal Microsoft Security · 3:54
  https://www.youtube.com/watch?v=bdp8RdjV6PU&hl=en&persist_hl=1
  Uma volta rápida pelo que é a passkey, para quem nunca usou uma; cabe no meio da aula.

Ofereça o da Microsoft só se ele disser que nunca usou passkey; para quem já usa, pule.

**fechamento**

- **Computerphile, *How Passkeys Work*** — Mike Pound, Universidade de Nottingham, canal Computerphile, dezembro de 2025 · 19:07
  https://www.youtube.com/watch?v=xYfiOnufBSk&hl=en&persist_hl=1
  Mike Pound, da Universidade de Nottingham, explica o que é uma passkey e como ela funciona; o material longo da aula, no fechamento, para rever o mecanismo com outra voz.
