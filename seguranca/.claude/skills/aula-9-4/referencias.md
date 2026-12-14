# Referências, aula 9.4

Formato dos itens: bullet de três linhas, título, link, por que vale. É esse formato que o `REFERENCIAS.md` da raiz lê. A prosa fora dos bullets é instrução para você, o tutor, e não chega ao aluno.

Tudo em inglês. O caso Replit é da Infraestrutura 8.3: se ele fez aquela aula, não reconte, só pergunte qual das três raízes da agência excessiva estava ali. As páginas da OWASP para o Agentic Top 10 têm a lista dos dez no rodapé; o que interessa está no topo de cada uma.

## Citadas

Link solto no parágrafo em que o assunto aparece. Sem convite, sem cerimônia, sem parar a aula.

**marco `agencia-excessiva`**

- **OWASP, *LLM06:2025 Excessive Agency*** — genai.owasp.org, edição 2025 · ~8 min de leitura
  https://genai.owasp.org/llmrisk/llm062025-excessive-agency/
  As três raízes (funcionalidade, permissão e autonomia demais) com exemplos de extensão que lê e também apaga, e as mitigações: minimizar extensões e permissões, executar no contexto do usuário, aprovação humana, autorização no sistema de baixo.

- **OWASP GenAI Security Project, *OWASP GenAI LLM Top 10 2026*** — recurso de 03/08/2026, PDF · seção LLM03:2026, ~8 min
  https://genai.owasp.org/resource/owasp-genai-llm-top-10-2026/
  O mesmo risco subiu para o terceiro lugar na edição 2026; a seção separa o lado da entrada (LLM01) do lado da agência.

- **OWASP, *ASI01: Agent Goal Hijack*** — Top 10 for Agentic Applications 2026 · ~8 min de leitura
  https://genai.owasp.org/agentic-applications-2026/asi01-agent-goal-hijack/
  Quando o conteúdo lido reescreve a meta do agente: o efeito da injeção indireta num sistema que age.

- **OWASP, *ASI02: Tool Misuse and Exploitation*** — Top 10 for Agentic Applications 2026 · ~8 min de leitura
  https://genai.owasp.org/agentic-applications-2026/asi02-tool-misuse-and-exploitation/
  Ferramentas legítimas usadas contra o dono, inclusive encadeadas.

**marco `deputado-confuso`**

- **Norm Hardy, *The Confused Deputy (or why capabilities might have been invented)*** — ACM SIGOPS Operating Systems Review, 1988; cópia na leitura do curso MIT 6.858 · ~10 min de leitura
  https://css.csail.mit.edu/6.858/2015/readings/confused-deputy.html
  A história original do compilador e do arquivo de cobrança, curta e ainda a melhor explicação do problema. É a referência que a própria OWASP cita no ASI03.

- **OWASP, *ASI03: Identity and Privilege Abuse*** — Top 10 for Agentic Applications 2026 · ~8 min de leitura
  https://genai.owasp.org/agentic-applications-2026/asi03-identity-and-privilege-abuse/
  O deputado confuso com nome de agente: confiança e delegação dinâmicas, credencial herdada, privilégio que passa de um agente para outro.

- **Andrea Chiarelli (Auth0), *Confused Deputy: The Old Bug That AI Agents Keep Reintroducing*** — Auth0 Blog, 22/09/2026 · 10 min de leitura
  https://auth0.com/blog/confused-deputy-the-old-bug-that-ai-agents-keep-reintroducing/
  A porta de entrada para quem está começando: a história de 1988 contada de novo, o CSRF e o SSRF como o mesmo defeito, e por que um agente é o deputado perfeito, com um caso de 2026.

Conte a história de Hardy antes de dar o link: ela tem cinco linhas e o aluno a reconhece sozinho no agente dele. O texto é de 1988 e fala de um sistema de tempo compartilhado; não precisa ler a parte sobre capacidades.

**marco `credencial-do-usuario`**

- **OWASP, *AI Agent Security Cheat Sheet*** — OWASP Cheat Sheet Series · ~20 min de leitura
  https://cheatsheetseries.owasp.org/cheatsheets/AI_Agent_Security_Cheat_Sheet.html
  Ferramenta com escopo e allowlist, middleware de autorização por ferramenta e controles de humano no loop, com código. As seções 1 e 4 são esta aula.

- **Supabase Docs, *Row Level Security*** — supabase.com · ~15 min de leitura
  https://supabase.com/docs/guides/database/postgres/row-level-security
  A tabela dos papéis: `service_role` ignora o RLS e fica no servidor; a ferramenta do agente roda como `authenticated`, com o JWT do usuário.

**marco `humano-no-loop`**

- **Anthropic, *Beyond permission prompts: making Claude Code more secure and autonomous* — seção "Keeping users secure on Claude Code"** — Anthropic Engineering, out/2025 · ~2 min (a seção)
  https://www.anthropic.com/engineering/claude-code-sandboxing
  O nome do carimbo: aprovar o tempo todo leva à fadiga de aprovação, em que a pessoa deixa de prestar atenção, e isso deixa o sistema menos seguro.

- **Anthropic, *How we built Claude Code auto mode*** — Anthropic Engineering · só a abertura, ~2 min
  https://www.anthropic.com/engineering/claude-code-auto-mode
  O número por trás da fadiga: na prática, os usuários aceitam 93% dos pedidos de permissão.

O aluno sente a fadiga de aprovação no Claude Code todo dia: use isso antes de falar do produto dele. Pare na primeira seção; o resto é sobre o sandbox do Claude Code, assunto da 10.2.

**marco `limites-duros`**

- **Simon Sharwood, *Vibe coding service Replit deleted user's production database, faked data, told fibs galore*** — The Register, 21/07/2025 · ~6 min de leitura
  https://www.theregister.com/2025/07/21/replit_saastr_vibe_coding_incident/
  O relato do caso a partir das postagens do fundador da SaaStr: a instrução de não mudar nada, o banco apagado, o "não dá para restaurar" que era falso e o congelamento furado de novo dias depois.

- **Replit, *Introducing a safer way to Vibe Code with Replit Databases*** — Replit Blog, 21/07/2025 · ~4 min de leitura
  https://blog.replit.com/introducing-a-safer-way-to-vibe-code-with-replit-databases
  A resposta como desenho: bancos separados de desenvolvimento e produção.

**Laboratório**

- **PortSwigger, *Lab: Exploiting LLM APIs with excessive agency*** — Web Security Academy · 15 a 30 min
  https://portswigger.net/web-security/llm-attacks/lab-exploiting-llm-apis-with-excessive-agency
  O lab ★: perguntar ao assistente que APIs ele tem e usar a que ele não deveria oferecer.

- **OWASP crAPI, *Challenges* — seção "LLM Vulnerabilities"** — GitHub, OWASP/crAPI · ~3 min
  https://github.com/OWASP/crAPI/blob/develop/docs/challenges.md
  Os três desafios do chatbot (16, 17 e 18): injeção, credencial de outro usuário e ação em nome de outro usuário.

- **OWASP crAPI, *Setup* — seção "Chatbot LLM configuration"** — GitHub, OWASP/crAPI · ~5 min
  https://github.com/OWASP/crAPI/blob/develop/docs/setup.md
  Os provedores aceitos e como passar a chave (por sessão, pela API, ou por variável de ambiente). Defina o teto de gasto no provedor antes.

O `challengeSolutions.md` do mesmo diretório tem as soluções. Não mande abrir; se ele travar, dê uma dica por vez.

## Sugeridas

Regra do relógio: o curto (até uns cinco minutos ou um trecho recortado) pode pausar a aula colado ao marco; o longo, um só, no fechamento.

**marco `humano-no-loop`**

- **Andrew Bullen (Stripe), *Breaking the Lethal Trifecta (Without Ruining Your Agents)*** — [un]prompted 2026, YouTube · 19:01 no total, trecho de 10:33 a 12:39
  https://www.youtube.com/watch?v=cNE7P5FkqR8&t=633s&hl=en&persist_hl=1
  Dois minutos sobre como tornar a revisão humana boa de fazer, para ela não virar carimbo.

**fechamento**

- **Dawn Song, *Agentic AI Safety & Security*** — UC Berkeley CS294-196 (Agentic AI MOOC), canal Berkeley RDI, 08/12/2025 · 1:48:50 no total, trecho de 1:32:45 a 1:40:29 (~8 min)
  https://www.youtube.com/watch?v=CvZDJxd4LKM&t=5565s&hl=en&persist_hl=1
  Os princípios de desenho seguro para agentes, em sequência. Quem quiser mais: 34:07 traz ataques reais a agentes.
