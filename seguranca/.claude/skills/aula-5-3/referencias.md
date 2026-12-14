# Referências, aula 5.3

Formato dos itens: bullet de três linhas, título, link, por que vale. É esse formato
que o `REFERENCIAS.md` da raiz lê. A prosa fora dos bullets é instrução para você,
o tutor, e não chega ao aluno.

Esta aula depende quase toda da documentação do Supabase, que muda de nome de seção e de comando com frequência. Abra a página antes de citar um detalhe. Os nomes dos lints são estáveis: são os do repositório do splinter. Duas diferenças que confundem: o lint `0024` se chama `rls_policy_always_true` no repositório e `permissive_rls_policy` na página de Advisors, e é o mesmo; a página diz que ele acusa SELECT com `true`, mas o SQL do lint deixa SELECT de fora de propósito. E a lista da página é maior que a do CLI: na 3.6.0, `supabase db advisors` não traz o `0025`, o `0028` nem o `0029` (conferido rodando, 14/12/2026). Todas as URLs foram conferidas em 14/12/2026.

## Citadas

Link solto no parágrafo em que o assunto aparece. Sem convite, sem cerimônia, sem parar a aula.

**marco `user-metadata`**

- **Supabase, *Row Level Security* — seção "`auth.jwt()`"** — Supabase Docs, atualizada em dez/2026 · ~4 min de leitura (a seção)
  https://supabase.com/docs/guides/database/postgres/row-level-security
  A doc do próprio Supabase: `raw_user_meta_data` o usuário altera com `updateUser()` e não serve para autorização; `raw_app_meta_data` não; e o aviso de que o JWT não reflete a mudança até ser renovado.

- **Supabase, *Custom Claims & Role-based Access Control (RBAC)*** — Supabase Docs · ~12 min de leitura
  https://supabase.com/docs/guides/api/custom-claims-and-role-based-access-control-rbac
  O caminho certo para papel no JWT: tabela de papéis e um Custom Access Token Hook que põe a claim no token antes de ele ser emitido.

**marco `anonimos`**

- **Supabase, *Anonymous sign-ins*** — Supabase Docs · ~5 min de leitura
  https://supabase.com/docs/guides/auth/auth-anonymous
  A tabela que separa usuário anônimo (role `authenticated`, `is_anonymous: true`), usuário permanente e a chave `anon`; o aviso de revisar as policies antes de ligar; o limite por IP; e o alerta de cache de página estática no Next.js.

- **Supabase, *Restrict anonymous user access*** — Supabase Docs · ~5 min de leitura
  https://supabase.com/docs/guides/auth/auth-anonymous/access-control
  A policy restritiva com `is_anonymous`, por que ela precisa ser restritiva (permissivas somam com OR) e a versão que lê `auth.users` por uma função para não depender da claim velha.

**marco `security-definer`**

- **Supabase, *Row Level Security* — seções "Use security definer functions" e "Expose a view safely"** — Supabase Docs · ~6 min de leitura (as duas seções)
  https://supabase.com/docs/guides/database/postgres/row-level-security
  A receita da aula na fonte: `search_path = ''`, nomes qualificados, nunca num schema exposto; e `security_invoker = true` para view no Postgres 15+.

- **Supabase, *Advisors* — lints `0010_security_definer_view`, `0011_function_search_path_mutable`, `0016_materialized_view_in_api` e `0028_anon_security_definer_function_executable`** — Supabase Docs · ~3 min por lint
  https://supabase.com/docs/guides/observability/advisors
  Cada lint com o porquê e a correção; o `0016` é onde a doc diz que view materializada não pode ser protegida por RLS.

**marco `realtime-e-storage`**

- **Supabase, *Control access to Storage files*** — Supabase Docs · ~8 min de leitura
  https://supabase.com/docs/guides/storage/security/access-control
  A tabela de quando a policy vale: bucket privado contra público, download com JWT, URL pública e URL assinada; e o aviso de que bucket público entrega qualquer arquivo a quem tem o caminho.

- **Supabase, *Realtime Authorization*** — Supabase Docs · ~10 min de leitura
  https://supabase.com/docs/guides/realtime/authorization
  Policies em `realtime.messages`, a de SELECT para ouvir e a de INSERT para mandar, `realtime.topic()`, `private: true` no cliente, a validação feita quando o cliente entra no canal e o aviso de desligar o acesso público para valer.

- **Supabase, *Secure configuration of Supabase products*** — Supabase Docs · ~2 min de leitura
  https://supabase.com/docs/guides/security/product-security
  O índice dos guias de endurecimento por produto (Auth, banco, Storage, Realtime); é a lista que ele relê antes de pôr um sistema no ar.

- **Supabase, *GraphQL*** — Supabase Docs · ~4 min de leitura (as seções de introspecção e de permissões)
  https://supabase.com/docs/guides/graphql
  A outra porta para as mesmas tabelas: quem vê o quê segue os grants, e desde o `pg_graphql` 1.6.0 a introspecção vem desligada.

**Desempenho (dentro do marco `security-definer` ou onde a conversa cair)**

- **Supabase, *Row Level Security performance*** — Supabase Docs · ~6 min de leitura
  https://supabase.com/docs/guides/database/postgres/row-level-security-performance
  Como medir se a policy é o gargalo e por que `(select auth.uid())` e índice nas colunas da policy resolvem sem tirar o RLS.

**marco `linter`**

- **Supabase, *splinter*** — GitHub, licença PostgreSQL · ~5 min o README, cada lint um arquivo SQL curto
  https://github.com/supabase/splinter
  O linter por trás do Security Advisor, inteiro no arquivo `splinter.sql`, com os lints que o CLI não traz. O README explica que, rodados por `psql` sem `pgrst.db_schemas` definido, os lints de exposição na API só olham o schema `public`: armadilha para quem expõe outros schemas.

- **Supabase CLI, *supabase db advisors*** — referência do CLI · ~3 min de leitura
  https://supabase.com/docs/reference/cli/supabase-db-advisors
  As flags que o laboratório usa (`--type security`, `--level`, `--fail-on`), o banco local como alvo padrão e o aviso de descontinuação em favor do `supabase issues`.

O `--fail-on` é o gancho para o CI da 5.4 e da 15.1: o mesmo comando que ele roda à mão pode barrar um deploy.

**Caso real**

- **Simon Willison, *Official statement from Tea on their data leak*** — simonwillison.net, 26/07/2025 · ~3 min de leitura
  https://simonwillison.net/2025/Jul/26/official-statement-from-tea/
  A nota da empresa (bucket legado, cerca de 72 mil imagens, umas 13 mil de selfies e documentos, o fim do pedido de documento em 2023), a localização nas fotos, o comentário de que o código era anterior ao vibe coding e a atualização de 28/07 sobre a segunda exposição.

## Sugeridas

Regra do relógio: curto (até uns cinco minutos) pode pausar a aula colado ao marco; longo, um só, no fechamento.

**marco `security-definer`**

- **Jon Meyers (Supabase), *Advanced Row Level Security (RLS) Policies // Authorization Deep Dive*** — YouTube, canal oficial do Supabase, jul/2024 · 23 min 21 s no total, trecho de 1 min 27 s, de 10:28 a 11:55
  https://www.youtube.com/watch?v=PdEutzhsrws&hl=en&persist_hl=1&t=628
  O capítulo "Enabling security_invoker to enforce RLS on Views": a view que mostrava tudo passa a respeitar o RLS com uma opção.

Ofereça depois da pergunta de conceito do marco. Se ele quiser o vídeo inteiro no fechamento, é o mesmo link sem o `&t=`: policies que atravessam tabelas relacionadas, para SELECT, DELETE e INSERT.

**marco `realtime-e-storage`**

- **Supabase, *Getting Started with File Storage on Supabase*** — YouTube, canal oficial do Supabase, abr/2026 · 7 min 56 s no total, trecho de 2 min 45 s, de 5:11 ao fim
  https://www.youtube.com/watch?v=ch2UGHMreB0&hl=en&persist_hl=1&t=311
  Bom para quem nunca viu um bucket: os capítulos "Setting RLS policies" e "Testing out the policy", com a policy escrita e testada na tela.

Ofereça se ele nunca usou Storage; o vídeo inteiro, do zero, fica para ver em casa. Na volta, peça que ele diga como a policy do vídeo ficaria com uma pasta por ótica.
