# Referências, aula 5.2

Formato dos itens: bullet de três linhas, título, link, por que vale. É esse formato
que o `REFERENCIAS.md` da raiz lê. A prosa fora dos bullets é instrução para você,
o tutor, e não chega ao aluno.

A documentação do Supabase mudou muito em 2026 (chaves novas, grants padrão, testes com pgTAP na própria página de RLS) e continua mudando: antes de citar um detalhe, abra a página. Toda página de guia do Supabase tem uma versão em Markdown no mesmo endereço com `.md` no fim, que é a melhor para ler com o agente. Todas as URLs foram conferidas em 14/12/2026.

## Citadas

Link solto no parágrafo em que o assunto aparece. Sem convite, sem cerimônia, sem parar a aula.

**marco `chave-publica`**

- **Supabase, *API keys*** — Supabase Docs · ~10 min de leitura
  https://supabase.com/docs/guides/api/api-keys
  A tabela que a aula usa: chave publicável vira `anon` ou `authenticated`, chave secreta vira `service_role` com `BYPASSRLS`; a descontinuação das chaves `anon` e `service_role` legadas no início de 2027; e a chave secreta recusada com 401 quando chega de um navegador.

**marco `papeis-e-grants`**

- **Supabase, *Securing your API* — seções "Grants and RLS" e "Default privileges"** — Supabase Docs · ~8 min de leitura (as duas seções)
  https://supabase.com/docs/guides/api/securing-your-api
  As duas checagens em sequência, os privilégios que tabela nova em `public` recebia e a consulta que mostra o que o projeto dele concede hoje.

- **Supabase, *Breaking Change: Tables not exposed to Data and GraphQL API automatically*** — GitHub Discussions do Supabase, 28/04/2026 · ~5 min de leitura
  https://github.com/orgs/supabase/discussions/45329
  O anúncio com as datas: opção em 28/04/2026, padrão para projeto novo em 30/05/2026, aplicação prevista a todos em 30/10/2026; e a frase que importa, tabela que já existia mantém os grants.

Se o projeto dele é de antes de 2026, a mudança não o protege em nada: mande rodar a consulta de default privileges da página anterior e um `revoke` por tabela que não deveria estar na API.

**marco `using-x-with-check`**

- **Supabase, *Row Level Security* — seções "Write a policy for each operation" e "`auth.uid()`"** — Supabase Docs, atualizada em dez/2026 · ~12 min de leitura (as duas seções)
  https://supabase.com/docs/guides/database/postgres/row-level-security
  Uma policy por comando com o papel de cada cláusula, o aviso de que UPDATE precisa de SELECT, o `TO authenticated` e a armadilha do `or auth.uid() is null`, com o porquê.

- **PostgreSQL, *CREATE POLICY*** — documentação do PostgreSQL · ~10 min de leitura
  https://www.postgresql.org/docs/current/sql-createpolicy.html
  A fonte de como permissivas e restritivas se combinam e de qual cláusula vale para qual comando; a tabela "Policies Applied by Command Type" no fim da página é a referência rápida, e mostra que no UPDATE a linha nova também passa pela policy de SELECT quando o comando lê a tabela.

**marco `quem-fura`**

- **PostgreSQL, *Row Security Policies*** — documentação do PostgreSQL · ~10 min de leitura
  https://www.postgresql.org/docs/current/ddl-rowsecurity.html
  O parágrafo da aula, na fonte: superusuário e role com `BYPASSRLS` sempre ignoram; o dono da tabela normalmente também, a não ser com `FORCE ROW LEVEL SECURITY`; e sem policy, nega tudo.

- **OWASP, *Multi Tenant Security Cheat Sheet* — seções "Do Not Use an RLS-Bypassing Role for Tenant-Scoped Request Paths" e "Scope Tenant Context to the Transaction"** — OWASP Cheat Sheet Series · ~6 min de leitura (as duas seções)
  https://cheatsheetseries.owasp.org/cheatsheets/Multi_Tenant_Security_Cheat_Sheet.html
  Role de aplicação sem `BYPASSRLS`, checar `rolsuper` e `rolbypassrls` da role que roda de verdade, e por que o contexto do usuário vai na transação e não na sessão quando há pool.

- **PostgreSQL, *System Administration Functions*, `set_config`** — documentação do PostgreSQL · ~2 min de leitura (o item)
  https://www.postgresql.org/docs/current/functions-admin.html#FUNCTIONS-ADMIN-SET
  A função que põe o id do usuário na conexão; com o terceiro argumento verdadeiro, o valor vale só até o fim da transação.

A folha da OWASP volta inteira na 5.4. Aqui, só as duas seções.

**marco `ataque-curl`**

- **Gal Nagli (Wiz Research), *Hacking Moltbook: The AI Social Network Any Human Can Control*** — Wiz Blog, 02/02/2026 · ~10 min de leitura
  https://www.wiz.io/blog/exposed-moltbook-database-reveals-millions-of-api-keys
  O ataque da aula num caso de 2026: chave no JavaScript, `curl` no PostgREST, nomes de tabela tirados das dicas das mensagens de erro, leitura e escrita; a escrita continuou aberta depois da primeira correção.

O post mostra a chave e a URL do projeto real. Use pelo método; ninguém testa nada contra aquele endereço (regra da 1.4).

**Caso real**

- **Matt Palmer, *CVE-2025-48757*** — mattpalmer.io, 29/05/2025 · ~6 min de leitura
  https://mattpalmer.io/posts/CVE-2025-48757/
  A descrição técnica: RLS ausente ou insuficiente em projetos gerados, requisição direta com a chave pública, leitura e escrita; com a linha do tempo da divulgação.

- **Matt Palmer, *Statement on CVE-2025-48757*** — mattpalmer.io, 2025 · ~6 min de leitura
  https://mattpalmer.io/posts/statement-on-CVE-2025-48757/
  Os números da varredura de março (303 endpoints em 170 de 1.645 projetos) e, em maio, a volta ao primeiro site: sem o cabeçalho de login os controles caíam, e um `POST` gravou `payment_status: "paid"`. O texto não mostra qual era a policy. Diga sempre "segundo o pesquisador".

- **NIST NVD, *CVE-2025-48757*** — National Vulnerability Database · ~2 min de leitura
  https://nvd.nist.gov/vuln/detail/CVE-2025-48757
  O registro oficial, com CWE-863 e a nota de que o fornecedor contesta, porque cada cliente da plataforma aceita a responsabilidade de proteger os dados do próprio app: o marco `plataforma` da 5.1 escrito num CVE.

- **Crissy Field, *Lovable: Many Apps Built on the Platform Expose Sensitive Data*** — crissyfield.de, nov/2026 · ~10 min de leitura
  https://crissyfield.de/research/lovable-en/
  O retrato de 2026, feito com o Handelsblatt: 159.041 projetos do Common Crawl, 24.664 mandando registros do Supabase sem login e, desses, 7.403 com e-mails; leia também a seção "Limitations", que diz o que os números não provam.

## Sugeridas

Regra do relógio: curto (até uns cinco minutos) pode pausar a aula colado ao marco; longo, um só, no fechamento.

**marco `papeis-e-grants`**

- **Net Ninja, *Supabase Tutorial #10 - Intro to RLS & Policies*** — YouTube, set/2022 · 7 min 34 s
  https://www.youtube.com/watch?v=WAa3a-HxLVs&hl=en&persist_hl=1
  Introdução para quem nunca viu RLS, dentro de um curso de Supabase para iniciantes.

Ofereça só se ele travar na ideia de policy. É de 2022: o painel e os nomes das chaves mudaram, o mecanismo não.

**marco `using-x-with-check`**

- **Paul Copplestone (Supabase), *Everything you need to know about Postgres Row Level Security*, POSETTE 2024** — YouTube, canal Microsoft Developer, jun/2024 · 18 min 19 s no total, trecho de 3 min 15 s, de 9:41 a 12:56
  https://www.youtube.com/watch?v=vZT1Qx2xUCo&hl=en&persist_hl=1&t=581
  O capítulo "USING clause", o "WITH CHECK clause" e o de várias policies por tabela, no Postgres puro, sem Supabase.

Ofereça depois da pergunta de aplicação do marco. Corte em 12:56, onde começam as dicas de desempenho, que são da 5.3.

**fechamento**

- **Code Teardown, *Why Vibe-Coded Apps Leak Your Data (Supabase RLS)*** — YouTube, nov/2026 · 13 min 30 s
  https://www.youtube.com/watch?v=ELA90F-JqTY&hl=en&persist_hl=1
  A aula inteira contada de uma requisição só: a chave na página, o endereço que vira consulta, a role, os grants e a policy; cita o levantamento da Crissy Field e a mudança de grants do Supabase.

Canal pequeno. Os fatos da descrição do vídeo conferem com as fontes acima (conferidos em 11/12/2026); se o aluno trouxer um número do vídeo que não está aqui, diga que não foi conferido.
