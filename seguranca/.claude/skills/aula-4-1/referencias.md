# Referências, aula 4.1

Formato dos itens: bullet de três linhas, título, link, por que vale. É esse formato que o `REFERENCIAS.md` da raiz lê. A prosa fora dos bullets é instrução para você, o tutor, e não chega ao aluno.

Tudo aqui é em inglês. A NIST é a norma da aula: cite a seção pelo link com âncora, não de memória, e lembre que a 800-63 é escrita para sistemas do governo americano; para um SaaS brasileiro ela é o melhor padrão público, não uma lei. Se o aluno perguntar "e a LGPD?", a LGPD pede segurança adequada (M14) e não fixa política de senha.

## Citadas

Link solto no parágrafo em que o assunto aparece. Sem convite, sem cerimônia, sem parar a aula.

**marco `fatores`**

- **OWASP, *Authentication Cheat Sheet*** — OWASP Cheat Sheet Series, sem data · ~25 min de leitura (a página inteira; use só o que o marco pede)
  https://cheatsheetseries.owasp.org/cheatsheets/Authentication_Cheat_Sheet.html
  O vocabulário e o mapa do módulo num lugar só: identificação, autenticação, senhas, mensagens de erro, automação e MFA, cada um com o controle recomendado.

**marco `politica-nist`**

- **NIST, *SP 800-63B-4, Authentication and Authenticator Management*, seção 3.1.1.2 "Password Verifiers"** — NIST, julho de 2025 · ~5 min de leitura (a seção)
  https://pages.nist.gov/800-63-4/sp800-63b.html#passwordver
  A política inteira em uma página: 15 caracteres como fator único (8 com MFA), aceitar ao menos 64, nada de composição nem troca periódica, lista de bloqueio com palavras do contexto, gerenciador obrigatório e colar recomendado.

- **Supabase, *Password security*** — Supabase Docs, sem data · ~4 min de leitura
  https://supabase.com/docs/guides/auth/password-security
  O contraste da aula: a página recomenda exigir dígitos, maiúsculas, minúsculas e símbolos, o que a NIST proíbe; e diz que a proteção contra senha vazada (via Pwned Passwords) existe a partir do plano Pro.

Use a página do Supabase para o aluno ver, na doc de uma ferramenta que ele usa, um padrão que a norma reprova; não para falar mal do Supabase. O que ele configura é o tamanho mínimo; a regra de composição fica desligada.

**marco `senha-vazada`**

- **Troy Hunt, *Have I Been Pwned API v3*, seção "Searching by hash range using k-anonymity"** — haveibeenpwned.com, sem data · ~3 min de leitura (a seção e a de padding)
  https://haveibeenpwned.com/API/v3#SearchingPwnedPasswordsByRange
  O mecanismo descrito por quem o mantém: os 5 primeiros caracteres do SHA-1 vão para a API, os sufixos voltam com a contagem, e o cabeçalho `Add-Padding` mistura linhas falsas, de contagem zero, para o tamanho da resposta não denunciar o que foi pedido.

A página ainda fala em respostas de 800 a 1.000 linhas com padding; em dezembro de 2026 cada faixa já vinha com cerca de 2.000. Não cite o número da página como atual. As contagens da aula (`password`, `Clinica@2024`) são da mesma data e só crescem: rode de novo se for mostrar ao vivo.

**marco `stuffing`**

- **NIST, *SP 800-63B-4*, seção 3.2.2 "Rate Limiting (Throttling)"** — NIST, julho de 2025 · ~3 min de leitura (a seção)
  https://pages.nist.gov/800-63-4/sp800-63b.html#throttle
  O teto de 100 falhas seguidas por conta, com o autenticador desativado ao chegar lá, e os complementos que reduzem a chance de o atacante trancar o dono: desafio antirrobô, espera que cresce de 30 segundos até uma hora, sinais de risco como IP e padrão de tempo.

- **OWASP, *Credential Stuffing Prevention Cheat Sheet*** — OWASP Cheat Sheet Series, sem data · ~15 min de leitura
  https://cheatsheetseries.owasp.org/cheatsheets/Credential_Stuffing_Prevention_Cheat_Sheet.html
  As defesas em camadas contra stuffing e por que nenhuma basta sozinha; boa para quem quiser ir além do limite por conta e IP.

- **Mandiant (Google Cloud), *UNC5537 Targets Snowflake Customer Instances for Data Theft and Extortion*** — Google Cloud Threat Intelligence, 10/06/2024 · ~15 min de leitura
  https://cloud.google.com/blog/topics/threat-intelligence/unc5537-snowflake-data-theft-extortion
  O caso real: credenciais de infostealers, algumas de 2020, contra contas sem MFA; cerca de 165 organizações notificadas e as três causas (sem MFA, sem troca, sem lista de redes).

- **Supabase, *Auth rate limits*** — Supabase Docs, sem data · ~4 min de leitura
  https://supabase.com/docs/guides/auth/rate-limits
  A tabela de limites do Auth e por que chave cada um conta: login com senha entra em "Token endpoint requests", 150 pedidos a cada 5 minutos por endereço IP, junto com a renovação de sessão; cadastro, recuperação e magic link ficam em 30. É por IP, e por isso não basta contra stuffing distribuído.

- **Supabase, *Enable CAPTCHA Protection*** — Supabase Docs, sem data · ~5 min de leitura
  https://supabase.com/docs/guides/auth/auth-captcha
  Como exigir o desafio (hCaptcha ou Turnstile) no login, no cadastro e no reset, no próprio Auth: vale também para quem chama o endereço do Supabase sem passar pela tela.

O limite por conta e por IP do lado do app não cobre quem chama o Auth direto com a chave publicável. No Supabase há ainda um gancho de verificação de senha (*Password Verification Hook*) que permite contar falhas por usuário, mas na nuvem ele é dos planos Team e Enterprise. No Supabase local, o item `auth.rate_limit.sign_in_sign_ups` da configuração do CLI se descreve como limite de cadastro e login; no código do Auth, o login com senha cai na cota de tokens, como diz a página acima.

Na 3.2.2, seja exato: a norma manda desativar o autenticador no teto e religá-lo à conta depois; ela não diz "nunca tranque". Responder com fricção bem antes do teto é a escolha da aula, apoiada nos complementos que a seção lista.

No caso Snowflake, não diga que a Snowflake foi invadida: o relatório atribui as entradas a credenciais de clientes. A seção "Campaign Overview" é a que importa; os nomes dos infostealers e a lista de comandos SQL são para quem faz resposta a incidente.

**marco `enumeracao`**

- **OWASP, *Authentication Cheat Sheet*, seção "Authentication and Error Messages"** — OWASP Cheat Sheet Series, sem data · ~4 min de leitura (a seção)
  https://cheatsheetseries.owasp.org/cheatsheets/Authentication_Cheat_Sheet.html#authentication-and-error-messages
  A resposta genérica no login, no reset e no cadastro, e o aviso de que a diferença de tempo de processamento também denuncia a conta.

- **Supabase, *JavaScript reference*, `signUp`** — Supabase Docs, sem data · ~2 min de leitura
  https://supabase.com/docs/reference/javascript/auth-signup
  O que o cadastro responde quando o email já existe: um usuário de mentira se as confirmações estão ligadas, ou o erro `User already registered` se não.

Os tempos do reset na aula são de um teste só, no Supabase Auth v2.199.0 local: cite como ilustração. O `429` é regra do serviço, e a página *Auth rate limits*, do marco `stuffing`, traz a janela: 60 segundos por usuário, no padrão.

O caso real (Snowflake) tem a fonte no marco `stuffing`, acima: é o relatório da Mandiant.

## Sugeridas

**marco `senha-vazada`**

- **Computerphile, *Have You Been Pwned?*** — Mike Pound, canal Computerphile, março de 2019 · 10:59
  https://www.youtube.com/watch?v=hhUb5iknVJs&hl=en&persist_hl=1
  Para quem está começando: o Dr. Pound mostra como conferir se uma senha já vazou sem entregá-la ao site que confere, com um programa curto.

Passa de dez minutos: ofereça no fechamento, se o k-anonimato não entrou. Os números ditos ali são de 2019.

**marco `stuffing`**

- **CS50 Cybersecurity, *Lecture 0: Securing Accounts*, trecho "Credential Stuffing"** — Harvard, canal CS50 · 1:13:07 no total, trecho de 2 min, de 45:21 a 47:31
  https://www.youtube.com/watch?v=kUovJpWqEMk&t=2721s&hl=en&persist_hl=1
  David Malan explica o reúso de senhas e por que um vazamento num site vira tentativa em outro; curto, cabe no meio da aula.

Ofereça depois da pergunta de aplicação do marco, não antes. Corte em 47:31, onde começa engenharia social.

**marco `enumeracao`**

- **PortSwigger Web Security Academy, *Lab: Username enumeration via response timing*** — PortSwigger, lab gratuito · ~20 a 30 min
  https://portswigger.net/web-security/authentication/password-based/lab-username-enumeration-via-response-timing
  A mesma falha do laboratório do Balcão, num alvo que autoriza o ataque: a conta que existe demora mais, e o bloqueio por IP precisa ser contornado.

É prática, não leitura: ofereça no fechamento, para depois da aula, e só se ele quiser um segundo alvo. O lab ensina a contornar bloqueio por IP com `X-Forwarded-For`; use isso para lembrar que a rota dele só pode confiar nesse cabeçalho quando quem o põe é o proxy dela.

**fechamento**

- **CS50 Cybersecurity, *Lecture 0: Securing Accounts*, trecho "Passwords"** — Harvard, canal CS50 · trecho de 35 min, de 0:17 a 35:08
  https://www.youtube.com/watch?v=kUovJpWqEMk&t=17s&hl=en&persist_hl=1
  Malan conta, com código rodando, quantas combinações cada tamanho e alfabeto dá (10 mil para quatro dígitos, mais de 7 milhões para quatro letras, maiúsculas ou minúsculas) e quanto tempo um programa simples leva para gerar todas; é o porquê numérico da regra dos 15.

O trecho é de 2023 e anterior à versão 4 da NIST: se ele mostrar recomendação que a aula reprovou (composição, por exemplo), a régua é a 800-63B-4. Ofereça só no fechamento, como o material longo da aula.
