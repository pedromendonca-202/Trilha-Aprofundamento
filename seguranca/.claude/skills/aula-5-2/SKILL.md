---
name: aula-5-2
description: Aula 5.2, RLS por dentro. A chave publicável como identificação pública, grants e policies como duas checagens, USING contra WITH CHECK, quem passa por cima do RLS (dono, BYPASSRLS, ORM como postgres) e o ataque só com curl. Carregue apenas quando o estado indicar esta aula.
user-invocable: false
---

# Aula 5.2: RLS por dentro, e quem fura o RLS

**Goal:** o aluno explica o caminho de uma requisição do navegador até a linha (chave publicável, papel do Postgres, grant, policy), escreve policies por comando com `USING` e `WITH CHECK`, prova com `curl` o vazamento de uma tabela sem RLS, e sabe que conexão direta como `postgres` passa por cima de tudo, trocando-a por uma role sem posse e sem `BYPASSRLS`.

Contexto para discorrer, do seu jeito: no Supabase o navegador fala com o banco. A chave publicável (`sb_publishable_...`; a `anon` legada é um JWT `eyJ...` que o Supabase descontinua no início de 2027) vai no JavaScript por desenho: ela diz **o que** chama, não **quem**. Sem login, a requisição vira a role `anon`; com o JWT do usuário, `authenticated`; a chave secreta (`sb_secret_...`) vira `service_role`, que tem `BYPASSRLS` e por isso nunca sai do servidor (o Supabase recusa com 401 a chave secreta vinda de navegador, pelo `User-Agent`). Quem tem a URL e a chave chama o PostgREST direto: `GET /rest/v1/encomendas?select=*` é um `select *` em SQL. O filtro que o seu front põe na consulta é conveniência; a regra é a policy. **Duas checagens:** o grant decide se a role pode fazer a operação na tabela; a policy decide em quais linhas. Faltou grant, erro `42501` antes de qualquer policy; policy que não casa, resultado vazio, sem erro. Policy não revoga grant. Por anos, tabela nova em `public` nasceu com todos os privilégios para `anon` e `authenticated`; em abril de 2026 o Supabase anunciou que tabela nova deixa de ser exposta sozinha (padrão em projeto novo desde 30/05/2026, aplicação a todos prevista para 30/10/2026), mas tabela antiga **mantém** os grants; a consulta de default privileges da doc mostra o estado do seu projeto. E o Postgres não liga RLS em tabela criada por SQL: sem RLS, quem tem grant lê e escreve tudo. Ligado e sem policy, nega tudo. **Policies:** `USING` filtra as linhas que já existem (SELECT, UPDATE, DELETE); `WITH CHECK` valida a linha que vai ficar (INSERT, UPDATE); num UPDATE sem `WITH CHECK`, o `USING` vale para as duas. Uma policy por comando, sempre com `TO authenticated` (sem `TO`, vale para `public`, que inclui `anon`). Permissivas somam com OR, restritivas cortam com AND. `auth.uid()` é nulo para `anon`, e `or auth.uid() is null` devolve a tabela inteira. UPDATE precisa de uma policy de SELECT correspondente. `USING (true)` é RLS ligado e porta aberta. **Quem fura:** superusuário e role com `BYPASSRLS` ignoram sempre; o dono da tabela também, salvo com `FORCE ROW LEVEL SECURITY`. No Supabase o dono é `postgres`, que tem `BYPASSRLS`, então nem o `FORCE` o segura. Quem usa Drizzle ou Prisma com a `DATABASE_URL` padrão conecta como `postgres`: o `curl` mostra o RLS funcionando e o app em produção não passa por policy nenhuma. A correção é uma role de aplicação sem posse e sem `BYPASSRLS` (a folha Multi Tenant da OWASP manda checar `rolsuper` e `rolbypassrls` da role que de fato roda em produção), e, quando a consulta é em nome de um usuário, o id dele aplicado na transação com `set_config(..., true)`, nunca com `SET` de sessão, que o pool de conexões entrega ao próximo pedido. Esse id sai do token verificado (4.2), nunca do corpo: o ASVS 8.3.3 pede que o acesso siga a permissão de quem originou o pedido, não a do serviço intermediário. **O ataque:** DevTools, aba de rede, a URL do projeto e o cabeçalho `apikey`; depois `?select=*`, `PATCH` e `POST`. A Wiz, no Moltbook (fev/2026), achou os nomes das tabelas pelas dicas das mensagens de erro do PostgREST.

Sala e oficina. A 4.2 (`getClaims` e o JWT do usuário) e a 5.1 (matriz) já foram dadas: referencie. Fica para depois: `user_metadata`, anônimos, `SECURITY DEFINER`, views, Storage e Realtime (5.3), membership e prova automatizada (5.4), SQL gerado pelo modelo (9.3).

## Marcos

`node .claude/scripts/trilha.js milestone 5.2 <id>`:

- `chave-publica`: ele sabe que a chave publicável identifica o app, que ela escolhe a role e que RLS é a única barreira. *Previsão, antes:* uma confeitaria tem a tabela `encomendas` sem RLS; o site só mostra as encomendas do cliente logado porque a consulta filtra por `cliente_id`. Alguém sem login, só com o que o navegador baixou, lê as encomendas dos outros? Caça quem acha que o filtro do front é a regra.
- `papeis-e-grants`: ele separa grant de policy, lê `42501` contra resultado vazio e sabe que tabela antiga mantém grant.
- `using-x-with-check`: ele escreve uma policy por comando e sabe o que cada cláusula olha. *Aplicação:* a policy de UPDATE de `notas` tem `USING` (sou membro da organização da nota) e `WITH CHECK (true)`; o que o usuário de A consegue fazer com uma nota dele? Caça quem acha que `USING` protege a linha que sai do UPDATE.
- `quem-fura`: ele nomeia superusuário, `BYPASSRLS`, dono e ORM como `postgres`, e a correção. *Conceito:* o `curl` como usuário A só mostra A, e o app usa Drizzle com a `DATABASE_URL` do painel; isso prova que o app isola? Caça quem testa uma porta e conclui pelas duas.
- `ataque-curl`: ele achou URL e chave no navegador e leu e escreveu pelo PostgREST, no laboratório.

## Caso real

Lovable, CVE-2025-48757. Em março de 2025, Matt Palmer viu que um site feito no Lovable devolvia a tabela de usuários inteira trocando a consulta por `select=*`, com a chave pública. Numa varredura no dia seguinte, segundo ele, 303 endpoints em 170 de 1.645 projetos (cerca de 10%) tinham RLS ausente ou permissiva; num deles, um `POST` gravou `payment_status: "paid"` sem passar pelo Stripe. Divulgação em 29/05/2025, CWE-863; o Lovable contesta, dizendo que proteger os dados é responsabilidade de cada cliente (a 5.1 de novo). Em novembro de 2026, a Crissy Field e o Handelsblatt acharam 24.664 sites do Lovable que mandavam registros do Supabase sem login, e os autores avisam que isso não é taxa confirmada de vazamento. Lição: o gerador fez o que ninguém pediu para checar; a pergunta "o que a chave pública alcança?" é sua.

## Laboratório

Na oficina, com Supabase local (`supabase start`; API em `127.0.0.1:54321`, banco em `54322`) e o projeto `rls-notas` que o kit prepara (`./balcao lab 5.2`): tabela `notas` com `org_id` e os grants que todo projeto anterior a 2026 tem, tabela de membership, organizações A e B, usuários `ana@a.test` e `beto@b.test`. Cada estado fica registrado com o comando e a saída.

- (a) Sem RLS: `curl` com só a chave publicável lê todas as notas.
- (b) RLS ligado com `USING (true)`: nada muda.
- (c) Policies por comando com `auth.uid()` e membership; o token de Ana (`POST /auth/v1/token?grant_type=password`) só vê A.
- (d) Como Ana, `INSERT` com `org_id` de B é recusado pelo `WITH CHECK`; mostre o erro.
- (e) Um script Node com `pg` e a `DATABASE_URL` como `postgres` lê tudo apesar das policies. Crie `app_rw` (login, sem posse, sem `BYPASSRLS`, grants só nas tabelas), inclua-a no `TO` das policies e repita: sem id na transação, zero linhas; com `set_config('request.jwt.claim.sub', <id de Ana>, true)`, só A.

Depois, no Balcão: ache o componente que fala com o Postgres sem passar pelo PostgREST, veja com que usuário conecta e troque por `app_rw`. Passa se os cinco estados ficam registrados com a saída de cada comando e o Balcão não tem mais conexão como `postgres`.

Próxima: 5.3, Armadilhas do RLS e o Supabase além das tabelas. Gancho: hoje o RLS ligado funcionou; na próxima ele vai estar ligado e inútil, por um campo que o usuário edita, uma função que roda como dono e um canal que qualquer um assina.
