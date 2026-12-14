# Referências, aula 5.4

Formato dos itens: bullet de três linhas, título, link, por que vale. É esse formato
que o `REFERENCIAS.md` da raiz lê. A prosa fora dos bullets é instrução para você,
o tutor, e não chega ao aluno.

A folha Multi Tenant da OWASP é a espinha desta aula e foi reescrita em 2026; ela abre no topo e é longa, então diga qual seção ele procura. Os helpers de teste do basejump estão parados desde 2024, mas a página de testes avançados do Supabase ainda os recomenda e fixa a versão 0.0.6; na oficina eles entram copiados, sem internet. O arquivo de teste e as sabotagens da aula foram rodados em 14/12/2026 com o CLI 3.6.0. Todas as URLs foram conferidas em 14/12/2026.

## Citadas

Link solto no parágrafo em que o assunto aparece. Sem convite, sem cerimônia, sem parar a aula.

**marco `modelos-isolamento`**

- **OWASP, *Multi Tenant Security Cheat Sheet* — seção "2. Database Isolation Strategies"** — OWASP Cheat Sheet Series · ~4 min de leitura (a tabela)
  https://cheatsheetseries.owasp.org/cheatsheets/Multi_Tenant_Security_Cheat_Sheet.html
  A tabela da aula: banco separado, schema separado, tabela compartilhada e híbrido, com a fronteira de cada um e o que cada um exige; para o pool, "testes de caminho negativo" está escrito ali.

A dona dos modelos é a Arquitetura 6.1. Se ele fez, não repita custo e operação; fique no que muda para quem ataca.

**marco `membership`**

- **OWASP, *Multi Tenant Security Cheat Sheet* — seção "1. Tenant Identification & Context Management"** — OWASP Cheat Sheet Series · ~4 min de leitura (a seção)
  https://cheatsheetseries.owasp.org/cheatsheets/Multi_Tenant_Security_Cheat_Sheet.html
  A regra de que id de tenant vindo do cliente é só seletor, e o contexto do tenant se prende à identidade verificada e à membership atual.

- **usebasejump, *basejump* — migração `basejump-accounts.sql`** — GitHub, licença MIT · ~10 min de leitura (as funções e as policies)
  https://github.com/usebasejump/basejump/blob/main/supabase/migrations/20240414161947_basejump-accounts.sql
  Um multi-tenant real em Supabase para ler: a tabela `account_user` com o papel, `has_role_on_account` e `get_accounts_with_role` como `SECURITY DEFINER`, e as policies que as usam.

Leia com ele, não copie: as funções usam `set search_path = public`, e a 5.3 ensinou `search_path = ''`. Pergunte o que muda; é um bom exercício de revisão.

**marco `fora-do-banco`**

- **OWASP, *Multi Tenant Security Cheat Sheet* — seções "4. Cache & Session Isolation", "Tenant-Aware Asynchronous Work" e "6. File Storage & Blob Isolation"** — OWASP Cheat Sheet Series · ~8 min de leitura (as três)
  https://cheatsheetseries.owasp.org/cheatsheets/Multi_Tenant_Security_Cheat_Sheet.html
  Tenant em toda chave de cache que varia por tenant, autorizar antes de ler do cache; job que restabelece o contexto do tenant no consumidor e não aceita o tenant de um campo da mensagem; objetos classificados como globais, do tenant ou do usuário.

- **OWASP GenAI, *LLM08:2025 Vector and Embedding Weaknesses*** — genai.owasp.org, edição 2025 · ~8 min de leitura
  https://genai.owasp.org/llmrisk/llm082025-vector-and-embedding-weaknesses/
  A ponte para a 9.8: vazamento entre tenants num banco vetorial compartilhado está na lista de riscos; na edição 2026 o mesmo risco é o LLM09.

**marco `pgtap`**

- **Supabase, *Row Level Security* — seção "Policy tests"** — Supabase Docs, atualizada em dez/2026 · ~8 min de leitura (a seção)
  https://supabase.com/docs/guides/database/postgres/row-level-security
  O modelo da suíte: `set local role`, `set local request.jwt.claim.sub`, a tabela de qual negação dá erro e qual dá vazio, e a regra de nunca provar escrita permitida com `lives_ok`.

- **Supabase, *Test Row Level Security policies with pgTAP*** — Supabase Docs · ~8 min de leitura
  https://supabase.com/docs/guides/database/postgres/testing-row-level-security
  O passo a passo com `supabase test new` e `supabase test db`, um prompt para usar com o agente, e a regra que muita gente erra: apagar a policy não prova que o teste enxerga vazamento, porque sem policy tudo é negado; acrescente uma policy `using (true)` temporária e veja a suíte falhar.

- **Supabase, *Advanced pgTAP Testing*** — Supabase Docs · ~8 min de leitura
  https://supabase.com/docs/guides/local-development/testing/pgtap-extended
  Os helpers do basejump (`tests.create_supabase_user`, `tests.authenticate_as`, `tests.rls_enabled`) e o arquivo de preparação que roda primeiro por ordem alfabética.

- **usebasejump, *supabase-test-helpers*** — GitHub, licença MIT · ~6 min o README
  https://github.com/usebasejump/supabase-test-helpers
  A instalação manual ("copie a versão mais recente no primeiro arquivo de teste"), que é como funciona sem internet, e a lista de funções.

- **pgTAP** — pgtap.org · referência, consulta pontual
  https://pgtap.org/
  A documentação das asserções (`is_empty`, `results_eq`, `throws_ok`) para quando ele precisar de uma que não está nos exemplos.

**marco `teste-no-ci`**

- **OWASP, *Multi Tenant Security Cheat Sheet* — seção "Verify Tenant Isolation"** — OWASP Cheat Sheet Series · ~3 min de leitura (a seção)
  https://cheatsheetseries.owasp.org/cheatsheets/Multi_Tenant_Security_Cheat_Sheet.html
  Os cinco pontos do marco: testar pela mesma role e caminho da produção, testar a matriz, tirar a cobertura do catálogo, afirmar que a role não tem `rolsuper` nem `rolbypassrls`, e exercitar conexão reaproveitada.

- **Supabase, *Automated testing using GitHub Actions*** — Supabase Docs · ~3 min de leitura
  https://supabase.com/docs/guides/deployment/ci/testing
  O workflow mínimo, que roda a cada pull request: `supabase/setup-cli`, `supabase db start`, `supabase test db`.

- **GitHub, *About protected branches*** — GitHub Docs · ~4 min de leitura (o começo e a seção "Require status checks before merging")
  https://docs.github.com/en/repositories/configuring-branches-and-merges-in-your-repository/managing-protected-branches/about-protected-branches
  O que transforma o X vermelho em trava: checagem obrigatória antes do merge, em que planos existe, e por que o administrador passa por cima se ninguém marcar a opção que o inclui.

O exemplo da doc usa `version: latest` e as actions por tag antiga; na trilha o CLI é fixado na versão da oficina e cada action no commit, pela regra da 8.6. Os commits da aula são os de `actions/checkout` v7.0.1 e `supabase/setup-cli` v3.2.0 (conferidos em 14/12/2026); confira se há release mais nova.

**Caso real (opcional)**

- **Rene Brandel (Casco), *How we hacked YC Spring 2025 batch's AI agents*** — YouTube, canal AI Engineer, jul/2025 · 17 min 32 s no total, trecho de 3 min 38 s, de 4:00 a 7:38
  https://www.youtube.com/watch?v=kv-QAuKWllQ&hl=en&persist_hl=1&t=240
  O capítulo "Common Issue 1: Cross-User Data Access (IDOR)": agentes de produto em produção, e o primeiro problema comum é um usuário alcançar dado de outro.

O caso é opcional: use se o aluno trabalha com agentes ou se a conversa pedir um exemplo de 2025. A palestra segue para execução de código e SSRF, que são da 9.5 e da 6.3.

## Sugeridas

Regra do relógio: curto (até uns cinco minutos) pode pausar a aula colado ao marco; longo, um só, no fechamento.

**marco `modelos-isolamento`**

- **IBM Technology, *Multitenancy Explained*** — YouTube, set/2019 · 3 min 1 s
  https://www.youtube.com/watch?v=60ccSmOxpMw&hl=en&persist_hl=1
  A ideia de vários clientes no mesmo sistema, com a analogia do prédio de apartamentos, num quadro. Para quem nunca ouviu a palavra.

Ofereça só se "tenant" ainda não assentou. O vídeo é sobre infraestrutura de nuvem, em geral, e não fala de RLS.

**marco `membership`**

- **Supabase, *If you're doing authorization in your API, it's too late!*** — YouTube, canal oficial do Supabase, jun/2026 · 11 min 54 s no total, trecho de 2 min 46 s, de 4:47 a 7:33
  https://www.youtube.com/watch?v=168PHFnxkok&hl=en&persist_hl=1&t=287
  O capítulo de RBAC por projeto num app de tarefas: papéis de dono, editor e leitor que moram na membership, não no usuário.

O vídeo é do fornecedor e defende autorização no banco; a aula defende as duas camadas (DAL e RLS). O capítulo das 10:35 se chama "The JWT caching gotcha (and why it's actually fine)"; se ele assistir, lembre o ASVS 8.3.2 e o que a 5.3 disse sobre ler o papel da tabela quando a mudança precisa valer na hora.

**marco `pgtap`**

- **Tech And Lax, *Test Your Supabase Database, Not Just Your App (pgTAP)*** — YouTube, out/2026 · 7 min 40 s
  https://www.youtube.com/watch?v=mU0H9UBIHHI&hl=en&persist_hl=1
  A aula em vídeo, com um app de salões de beleza: uma tabela nova nasce sem RLS, os 58 testes do app continuam verdes, e o teste do banco a acha. Passa pelo primeiro teste, pelos códigos de erro e pela armadilha de testar como `postgres`.

É o vídeo a oferecer se ele só tiver paciência para um. Canal pequeno: os fatos da descrição batem com a doc do Supabase; número que não está aqui, diga que não foi conferido. Pode ficar para o fechamento.

**fechamento**

- **AWS Events, *AWS re:Invent 2019: SaaS tenant isolation patterns (ARC372-P)*** — YouTube, dez/2019 · 52 min 40 s
  https://www.youtube.com/watch?v=fuDZq-EspNA&hl=en&persist_hl=1
  A referência conceitual de silo, pool e ponte: a sessão percorre as opções de isolamento por tipo de recurso (computação, armazenamento) e por modelo de multi-tenancy, partindo de que cada recurso pede uma abordagem diferente.

É da AWS e usa serviços da AWS como exemplo; o que vale para ele é o raciocínio por recurso, não os nomes dos serviços.
