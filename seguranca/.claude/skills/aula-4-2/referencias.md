# Referências, aula 4.2

Formato dos itens: bullet de três linhas, título, link, por que vale. É esse formato que o `REFERENCIAS.md` da raiz lê. A prosa fora dos bullets é instrução para você, o tutor, e não chega ao aluno.

Tudo em inglês. As páginas do Supabase mudam com frequência e a doc de Next.js já fala de `proxy.ts` (Next.js 16): se o aluno estiver num Next.js anterior, o arquivo é `middleware.ts` e o código do Supabase é o mesmo. Vale a versão da máquina dele.

## Citadas

Link solto no parágrafo em que o assunto aparece. Sem convite, sem cerimônia, sem parar a aula.

**marco `opaco-x-autocontido`**

- **Lucia, *auth_session.ts*** — pilcrowonpaper, repositório lucia-auth/lucia (MIT), biblioteca descontinuada em março de 2025 · ~10 min de leitura (um arquivo de 190 linhas)
  https://github.com/lucia-auth/lucia/blob/main/code/auth_session.ts
  A sessão opaca inteira num arquivo: segredo de 32 bytes aleatórios, só o SHA-256 no banco, comparação em tempo constante e expiração que desliza a cada uso. É o código que o README do Lucia manda usar no lugar do pacote.

- **The Copenhagen Book, *Sessions*** — pilcrowonpaper, thecopenhagenbook.com (MIT; repositório arquivado em 2026, conteúdo estável) · ~8 min de leitura
  https://copenhagen.pilcrowonpaper.com/sessions
  Guia curto de sessão para a web: tempo de vida, "sudo mode" (a reautenticação desta aula), invalidação e fixação, cada um em poucos parágrafos.

**marco `ciclo-de-vida`**

- **OWASP, *Session Management Cheat Sheet*, seção "Renew the Session ID After Any Privilege Level Change"** — OWASP Cheat Sheet Series, sem data · ~3 min de leitura (a seção)
  https://cheatsheetseries.owasp.org/cheatsheets/Session_Management_Cheat_Sheet.html#renew-the-session-id-after-any-privilege-level-change
  Por que o identificador muda no login e em toda mudança de privilégio; a mesma página traz o mínimo de 64 bits de entropia e as expirações ociosa e absoluta.

- **NIST, *SP 800-63B-4*, "Reauthentication" do AAL2** — NIST, julho de 2025 · ~2 min de leitura (a seção)
  https://pages.nist.gov/800-63-4/sp800-63b.html#aal2reauth
  A régua de tempo do AAL2: no máximo 24 horas de sessão e 1 hora ociosa; as seções vizinhas dão 30 dias no AAL1 e 12 horas e 15 minutos no AAL3.

**marco `logout-de-verdade`**

- **MDN, *Clear-Site-Data*** — MDN Web Docs, sem data · ~4 min de leitura
  https://developer.mozilla.org/en-US/docs/Web/HTTP/Reference/Headers/Clear-Site-Data
  O cabeçalho que manda o navegador apagar cookies, storage e cache da origem; só funciona em contexto seguro, e o suporte varia por diretiva (a tabela no fim da página mostra).

**marco `conta-desativada`**

- **Supabase, *Realtime Authorization*, seção "Updating RLS policies"** — Supabase Docs, sem data · ~2 min de leitura (a seção)
  https://supabase.com/docs/guides/realtime/authorization#updating-rls-policies
  A frase da aula na voz do Supabase: quem perdeu o acesso continua recebendo mensagens numa conexão aberta até o JWT expirar ou um novo chegar, e por isso o JWT precisa ser curto.

- **Supabase, *User sessions*, pergunta "How to ensure an access token (JWT) cannot be used after a user signs out"** — Supabase Docs, sem data · ~3 min de leitura (a pergunta e a anterior)
  https://supabase.com/docs/guides/auth/sessions#how-to-ensure-an-access-token-jwt-cannot-be-used-after-a-user-signs-out
  A saída para a ação mais sensível: conferir se o `session_id` do JWT ainda tem linha em `auth.sessions`; e, na pergunta anterior, a recomendação de 1 hora como padrão e de não descer abaixo de 5 minutos.

- **Supabase, *CLI configuration*, `auth.jwt_expiry`** — Supabase Docs, sem data · ~1 min de leitura (o item)
  https://supabase.com/docs/guides/local-development/cli/config#auth.jwt_expiry
  Onde se muda a vida do JWT no Supabase local: 3.600 segundos por padrão. É o número que o laboratório baixa para 300.

Use a pergunta da doc para dar o terceiro caminho além de JWT curto e `getUser`: checar `auth.sessions` só nas ações que valem o custo. A própria doc avisa que sessão vencida por tempo pode continuar com a linha na tabela; a checagem pega logout, não expiração. E o piso de 5 minutos é dela: o laboratório usa exatamente o piso.

**marco `supabase-servidor`**

- **Supabase, *Setting up Server-Side Auth for Next.js*, seção "Hook up proxy"** — Supabase Docs, sem data · ~6 min de leitura (a seção)
  https://supabase.com/docs/guides/auth/server-side/nextjs#hook-up-proxy
  O aviso que é o marco: qualquer um forja o cookie de sessão; `getSession` lê o cookie sem revalidar; `getClaims` verifica a assinatura a cada chamada, localmente com chave assimétrica e no servidor de Auth com chave simétrica.

- **Supabase, *JavaScript reference*, `getUser`** — Supabase Docs, sem data · ~2 min de leitura
  https://supabase.com/docs/reference/javascript/auth-getuser
  O contraste com `getClaims`: `getUser` faz uma requisição ao servidor de Auth a cada chamada e por isso é a checagem que enxerga usuário banido e sessão encerrada.

**caso real**

- **CircleCI, *CircleCI incident report for January 4, 2023 security incident*** — Rob Zuber, CircleCI, 12/01/2023 · ~13 min de leitura
  https://circleci.com/blog/jan-4-2023-incident-report/
  O relatório de primeira mão: malware no notebook, sessão de SSO validada com 2FA roubada, acesso a produção e saída de variáveis de ambiente, tokens e chaves de clientes.

Leia com o aluno só o parágrafo "What happened?"; a linha do tempo e os indicadores são da 13.2 (resposta a incidente). O ponto da aula é um só: cookie de sessão roubado pula o segundo fator.

## Sugeridas

**marco `ciclo-de-vida`**

- **Stanford CS253, *Lecture 03: Session Attacks*** — Feross Aboukhadijeh, Stanford, 2019 · 1:19:16
  https://www.youtube.com/watch?v=QuhgjXKzfI8&hl=en&persist_hl=1
  A aula de faculdade sobre ataques à sessão, a continuação da aula de cookies e sessões do mesmo curso; o material longo desta aula, no fechamento, para quem quer o assunto pelo lado de quem ataca.

É longo e gravado em 2019: ofereça só no fechamento, e avise que o que se diz ali sobre cookies é anterior ao `SameSite=Lax` como padrão dos navegadores (a 2.2 já tratou disso).
