# Referências, aula 4.6

Formato dos itens: bullet de três linhas, título, link, por que vale. É esse formato que o `REFERENCIAS.md` da raiz lê. A prosa fora dos bullets é instrução para você, o tutor, e não chega ao aluno.

Tudo em inglês. O vídeo do IppSec usa um app de exemplo gerado por IA para mostrar como a falha nasce: é um bom gancho com o público, mas não deixe virar "IA escreve código inseguro" como conclusão; a conclusão é que montar link com o `Host` da requisição é o caminho mais curto, e por isso é o que sai primeiro.

## Citadas

Link solto no parágrafo em que o assunto aparece. Sem convite, sem cerimônia, sem parar a aula.

**marco `elo-fraco`**

- **NIST, *SP 800-63B-4*, seção "Account Recovery"** — NIST, julho de 2025 · ~10 min de leitura (a seção e a de notificação)
  https://pages.nist.gov/800-63-4/sp800-63b.html#recovery
  Os quatro jeitos reconhecidos de recuperar uma conta, o código de recuperação com pelo menos 64 bits, a validade máxima de cada código emitido (24 horas por email, 10 minutos por SMS ou voz) e a regra de que toda recuperação notifica o titular.

- **NIST, *SP 800-63B-4*, seção "Recovery at AAL2"** — NIST, julho de 2025 · ~1 min de leitura (a seção)
  https://pages.nist.gov/800-63-4/sp800-63b.html#recovery-at-aal2
  Conta com dois fatores pede dois códigos por métodos diferentes, ou um código mais um fator que a pessoa ainda tem, ou nova prova de identidade.

- **OWASP, *Forgot Password Cheat Sheet*, seção "Forgot Password Request"** — OWASP Cheat Sheet Series, sem data · ~3 min de leitura (a seção)
  https://cheatsheetseries.owasp.org/cheatsheets/Forgot_Password_Cheat_Sheet.html#forgot-password-request
  Mensagem e tempo iguais para conta que existe e que não existe no pedido de reset: a enumeração da 4.1, agora na porta dos fundos.

- **Supabase Auth, *internal/api/verify.go*** — código no GitHub · consulta pontual
  https://github.com/supabase/auth/blob/master/internal/api/verify.go
  Abrir o link de recuperação já emite os tokens de uma sessão. No `user.go`, na mesma pasta, a troca de senha é recusada enquanto quem tem segundo fator não chega ao `aal2`.

**marco `token-de-reset`**

- **The Copenhagen Book, *Server-side tokens*** — pilcrowonpaper, thecopenhagenbook.com (MIT) · ~5 min de leitura
  https://copenhagen.pilcrowonpaper.com/server-side-tokens
  Entropia mínima de 112 bits (de 120 a 256 é a boa faixa), e a regra de que token de uso único é apagado na mesma operação que o lê.

- **Supabase, *Email templates*, seção "Email prefetching"** — Supabase Docs, sem data · ~2 min de leitura (a seção)
  https://supabase.com/docs/guides/auth/auth-email-templates#email-prefetching
  O filtro de email que abre o link e gasta o token antes da pessoa, e as saídas: mandar um código para digitar ou pôr um botão de confirmação no meio.

**marco `host-header`**

- **PortSwigger, *Password reset poisoning*** — Web Security Academy, sem data · ~6 min de leitura
  https://portswigger.net/web-security/host-header/exploiting/password-reset-poisoning
  O ataque explicado do zero: como um reset normal funciona, o que muda quando o link é montado com o `Host`, e o antivírus que abre o link no lugar da vítima. A melhor leitura para quem está vendo o assunto pela primeira vez.

- **MDN, *Referrer-Policy*** — MDN Web Docs · consulta pontual
  https://developer.mozilla.org/en-US/docs/Web/HTTP/Reference/Headers/Referrer-Policy
  O que cada valor manda no `Referer`; o padrão atual, `strict-origin-when-cross-origin`, já corta o caminho e a query para outros sites, e `no-referrer` não manda nada.

- **OWASP, *Forgot Password Cheat Sheet*, seção "URL Tokens"** — OWASP Cheat Sheet Series, sem data · ~3 min de leitura (a seção)
  https://cheatsheetseries.owasp.org/cheatsheets/Forgot_Password_Cheat_Sheet.html#url-tokens
  As três regras do link: não montar a URL com o cabeçalho `Host` (fixa ou validada contra uma lista), HTTPS, e `Referrer-Policy: no-referrer` na página de reset; mais o limite contra força bruta no token.

- **Supabase, *CLI configuration*, `auth.site_url` e `auth.additional_redirect_urls`** — Supabase Docs, sem data · ~2 min de leitura (os dois itens)
  https://supabase.com/docs/guides/local-development/cli/config#auth.site_url
  O `site_url` serve de lista de redirecionamentos permitidos e de base para montar as URLs dos emails; o item vizinho é a lista de URLs exatas permitidas.

Use a página do Supabase para mostrar que o reset do provedor já resolve o envenenamento por configuração, e que o risco está no reset escrito à mão. Na mesma página, `auth.email.double_confirm_changes` (confirmação no email antigo e no novo, ligada por padrão) é o ponto do marco `troca-de-email`, junto com `auth.email.secure_password_change` (login recente) e `auth.email.require_current_password` (senha atual), que não vêm ligadas.

**marco `troca-de-email`**

- **OWASP, *Multifactor Authentication Cheat Sheet*, seção "Resetting MFA"** — OWASP Cheat Sheet Series, sem data · ~3 min de leitura (a seção)
  https://cheatsheetseries.owasp.org/cheatsheets/Multifactor_Authentication_Cheat_Sheet.html#resetting-mfa
  Não existe um jeito melhor para todos: códigos de recuperação, mais de um fator cadastrado, suporte com verificação rigorosa; e o alerta de que esse caminho não pode virar o jeito de pular o MFA.

**marco `mapa-ato`**

- **OWASP, *ASVS 5.0.0*, capítulo V6 "Authentication"** — OWASP, 2025 · consulta pontual (6.2.3, 6.4.3 e 6.4.4)
  https://github.com/OWASP/ASVS/blob/v5.0.0/5.0/en/0x15-V6-Authentication.md
  A régua para preencher a coluna do corte: senha atual para trocar a senha, reset que não pula o MFA e fator perdido com prova do mesmo nível do cadastro.

**caso real**

- **GitLab, *GitLab Critical Security Release: 16.7.2, 16.6.4, 16.5.6*** — GitLab, 11/01/2024 · ~8 min de leitura (o item da CVE e as perguntas frequentes)
  https://docs.gitlab.com/releases/patches/patch-release-gitlab-16-7-2-released/
  A CVE-2023-7028 contada pelo GitLab: o link de reset entregue a um email não verificado, nota 10,0, a pista do parâmetro `email` como array JSON, e a nota de que contas com 2FA tiveram a senha redefinida mas não foram tomadas.

## Sugeridas

**marco `host-header`**

- **IppSec, *Attacking Password Resets with Host Header Injection*, trecho** — canal IppSec, abril de 2023 · 13:52 no total, trecho de 3 min 40 s, de 1:50 a 5:30
  https://www.youtube.com/watch?v=KcYBV1L2w_s&t=110s&hl=en&persist_hl=1
  O ataque inteiro em menos de quatro minutos: o `Host` alterado aparece no email de reset, um robô abre o link sem a vítima clicar, e o endereço IP mostra que foi um serviço automático.

Ofereça depois da pergunta de previsão do marco, nunca antes: o trecho dá a resposta. Corte em 5:30; o resto do vídeo (gerar o app com IA e corrigir) fica para o fechamento, se ele quiser.

- **PortSwigger, *Lab: Basic password reset poisoning*** — PortSwigger, lab gratuito · ~15 min
  https://portswigger.net/web-security/host-header/exploiting/password-reset-poisoning/lab-host-header-basic-password-reset-poisoning
  O mesmo ataque do laboratório num alvo que autoriza, com a vítima que clica em qualquer link recebido.

- **PortSwigger, *Lab: Password reset poisoning via middleware*** — PortSwigger, lab gratuito · ~20 min
  https://portswigger.net/web-security/authentication/other-mechanisms/lab-password-reset-poisoning-via-middleware
  A variação que mais acontece com proxy na frente: o cabeçalho que o app confia não é o `Host`, é o que o middleware repassa.

Os dois labs são prática para depois da aula, no fechamento, para quem quiser um segundo alvo; não abra no meio.

**fechamento**

- **IppSec, *Attacking Password Resets with Host Header Injection*** — canal IppSec, abril de 2023 · 13:52
  https://www.youtube.com/watch?v=KcYBV1L2w_s&hl=en&persist_hl=1
  O vídeo inteiro: o ataque, um app de exemplo gerado por IA que nasce vulnerável, e as formas de proteger, com a lista de domínios permitidos como a principal.
