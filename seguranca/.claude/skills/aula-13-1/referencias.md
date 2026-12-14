# Referências, aula 13.1

Formato dos itens: bullet de três linhas, título, link, por que vale. É esse formato que o `REFERENCIAS.md` da raiz lê. A prosa fora dos bullets é instrução para você, o tutor, e não chega ao aluno.

Retenção de log, plano que dá direito a log drain e o que o Auth grava mudam com frequência: antes de citar um número, abra a página. As do Supabase têm uma versão em Markdown no mesmo endereço com `.md` no fim. Todas as URLs foram conferidas em 14/12/2026.

## Citadas

Link solto no parágrafo em que o assunto aparece. Sem convite, sem cerimônia, sem parar a aula.

**marco `o-que-logar`**

- **OWASP, *A09:2025 Security Logging and Alerting Failures*** — OWASP Top 10:2025 · ~6 min de leitura
  https://top10.owasp.org/2025/A09_2025-Security_Logging_and_Alerting_Failures/
  A lista do que conta como falha, do login que falhou e ninguém gravou ao teste de invasão que não disparou alerta; a seção "How to prevent" é de onde saem a tabela só de inserção e as iscas desta aula. É a melhor leitura para começar: curta e quase sem jargão.

- **OWASP, *Logging Cheat Sheet* — seções "Which events to log" e "Event attributes"** — OWASP Cheat Sheet Series · ~8 min (as duas seções)
  https://cheatsheetseries.owasp.org/cheatsheets/Logging_Cheat_Sheet.html
  Quem, o quê, quando e de onde, campo por campo. É a fonte da lista de eventos que o aluno adapta ao sistema dele.

- **Supabase, *Logs in Studio* — seção "Missing results"** — Supabase Docs · ~2 min (a seção)
  https://supabase.com/docs/guides/observability/logs
  A tabela de retenção por plano e a frase que vale a aula: resultado vazio não prova que o usuário não fez nada.

- **Supabase, *Auth Audit Logs*** — Supabase Docs · ~4 min de leitura
  https://supabase.com/docs/guides/auth/audit-logs
  O que o Auth registra sozinho, a opção que grava ou não na tabela `auth.audit_log_entries` e o aviso de que o IP vem vazio na maioria dos logins.

- **Vercel, *Runtime Logs* — seção "Limits"** — Vercel Docs · ~2 min (a seção)
  https://vercel.com/docs/logs/runtime
  A retenção por plano: 1 hora no Hobby, 1 dia no Pro (30 com o Observability Plus, pago à parte). A tabela de campos mostra também o *Search Params*, a prova de que a plataforma guarda a query da URL. É o argumento mais curto para mandar os logs para fora.

- **GitHub, *Reviewing your security log*** — GitHub Docs · ~6 min de leitura
  https://docs.github.com/en/authentication/keeping-your-account-and-data-secure/reviewing-your-security-log
  O log da conta do próprio aluno, com 90 dias: ele pode abrir agora e ver o que já está registrado sobre ele.

- **GitHub, *Reviewing the audit log for your organization*** — GitHub Docs · ~3 min no começo da página
  https://docs.github.com/en/organizations/keeping-your-organization-secure/managing-security-settings-for-your-organization/reviewing-the-audit-log-for-your-organization
  O mesmo para uma organização: 180 dias, visível só para os donos dela, com exportação em JSON ou CSV.

**marco `o-que-nao-logar`**

- **OWASP, *Logging Cheat Sheet* — seção "Data to exclude"** — OWASP Cheat Sheet Series · ~3 min (a seção)
  https://cheatsheetseries.owasp.org/cheatsheets/Logging_Cheat_Sheet.html
  Sessão, senha, token, string de conexão, dado pessoal e valor sensível na query: o que sai ou vai mascarado.

- **MDN, *Referrer-Policy*** — MDN Web Docs · ~5 min de leitura
  https://developer.mozilla.org/en-US/docs/Web/HTTP/Reference/Headers/Referrer-Policy
  O que o navegador manda no `Referer` em cada política e qual é o padrão hoje: a URL inteira, com a query, para a mesma origem; só a origem para qualquer outra.

- **Brasil, *Lei 12.965/2014 (Marco Civil da Internet)*, art. 15** — Planalto · ~2 min (o artigo)
  https://www.planalto.gov.br/ccivil_03/_ato2011-2014/2014/lei/l12965.htm
  O dever de guardar registros de acesso a aplicações por 6 meses, sob sigilo, e para quem ele vale. Leitura de lei; a dúvida vai para o jurídico.

**marco `trilha-imutavel`**

- **PostgreSQL, *CREATE TRIGGER*** — documentação do PostgreSQL · ~3 min na tabela do começo
  https://www.postgresql.org/docs/current/sql-createtrigger.html
  Quais comandos disparam cada tipo de trigger; a linha do `TRUNCATE`, só `FOR EACH STATEMENT`, é a que quase todo mundo esquece na tabela de auditoria.

- **MITRE, *CWE-117: Improper Output Neutralization for Logs*** — CWE · ~4 min de leitura
  https://cwe.mitre.org/data/definitions/117.html
  O exemplo do log forjado por uma quebra de linha no nome do usuário, e o que a codificação resolve. Só para quem quiser o detalhe avançado do marco.

- **Supabase, *PGAudit: Postgres Auditing*** — Supabase Docs · ~8 min de leitura
  https://supabase.com/docs/guides/database/extensions/pgaudit
  Como limitar a auditoria a uma role e a uma tabela, e por que registrar as linhas devolvidas ou os parâmetros expõe o que não devia estar em log.

- **Supabase, *Log Drains*** — Supabase Docs · ~6 min de leitura
  https://supabase.com/docs/guides/observability/log-drains
  A cópia que sai da conta enquanto o evento acontece: destinos, planos (a partir do Pro) e formato.

- **Vercel, *Drains*** — Vercel Docs · ~5 min de leitura
  https://vercel.com/docs/drains
  O mesmo do lado da Vercel; note que o drain dos logs de auditoria da conta só existe no Enterprise.

**marco `alertas`**

- **David Wagner, Nicholas Weaver, Peyrin Kao et al., *Computer Security (CS 161)*, cap. 36 "Intrusion Detection", seções 36.5 a 36.9** — UC Berkeley · ~12 min (as seções)
  https://textbook.cs161.org/network/intrusion-detection.html
  A conta da taxa-base da aula, na fonte, e as quatro estratégias de detecção com o que cada uma deixa passar.

- **SigmaHQ, *Sigma*** — GitHub, README · ~5 min
  https://github.com/SigmaHQ/sigma
  O formato aberto e o acervo de regras prontas. Serve para ver como gente experiente escreve a condição de um alerta; não é para instalar hoje.

**marco `iscas`**

- **Thinkst, *Unique email address Canarytoken*** — Canarytokens docs · ~2 min de leitura
  https://docs.canarytokens.org/guide/unique-email-token.html
  O email que vai no cadastro do cliente-isca: se alguém escreve para ele, a base saiu de casa.

**Caso real**

- **David Bradbury (Okta), *Unauthorized Access to Okta's Support Case Management System: Root Cause and Remediation*** — Okta Security, 03/11/2023 · ~8 min de leitura
  https://sec.okta.com/articles/2023/11/unauthorized-access-oktas-support-case-management-system-root-cause/
  A credencial salva na conta pessoal, os 14 dias sem ver os downloads porque o evento era outro, e a linha do tempo dia a dia.

- **David Bradbury (Okta), *October Customer Support Security Incident: Update and Recommended Actions*** — Okta Security, 29/11/2023 · ~6 min de leitura
  https://sec.okta.com/articles/october-security-incident-recommended-actions/
  A correção do alcance, de 134 clientes para todos os usuários do sistema de suporte, e como o tamanho do arquivo no log denunciou o relatório sem filtro.

## Sugeridas

Regra do relógio: curto (até uns cinco minutos) pode pausar a aula colado ao marco; longo, um só, no fechamento.

**marco `iscas`**

- **Skip to Secure, *Digital Tripwires: Know When a Hacker is Inside*** — YouTube, mar/2026 · 2 min 34 s
  https://www.youtube.com/watch?v=2qaEigwKCs0&hl=en&persist_hl=1
  Uma isca criada e disparada ao vivo no Canarytokens, e a ideia que fica: onde você põe a isca diz em que etapa o invasor está.

Ofereça antes de ele plantar a linha-isca. O número do começo ("mais de 200 dias" para notar um invasor) é do vídeo e não foi conferido: não repita.

**fechamento**

- **Max Burkhardt, *Information security in real life*, aula convidada do 6.858** — MIT, YouTube, abr/2020 · 1 h 30 min 08 s no total, trecho de 9 min 43 s, de 33:53 a 43:36
  https://www.youtube.com/watch?v=iGh-P3lEU_0&hl=en&persist_hl=1&t=2033
  Quem cuidava disso no Airbnb mostra o que o log padrão de um servidor web não responde e o que muda quando cada linha ganha o usuário e o dispositivo: duas contas no mesmo aparelho em seis segundos.

O resto da palestra volta na 13.2 (planejamento da resposta). Corte em 43:36.
