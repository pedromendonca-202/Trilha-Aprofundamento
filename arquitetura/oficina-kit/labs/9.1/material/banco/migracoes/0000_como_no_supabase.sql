-- O que o Supabase já traz pronto: os papéis da API, auth.uid() e o schema public aberto a eles (nos projetos de 2026 em diante,
-- a tabela nova pode nascer sem esse grant; o RLS continua valendo para o dia em que alguém o der).
do $$ begin
  if not exists (select from pg_roles where rolname = 'anon') then create role anon nologin; end if;
  if not exists (select from pg_roles where rolname = 'authenticated') then create role authenticated nologin; end if;
end $$;
create schema auth;
create function auth.uid() returns uuid language sql stable
  as $$ select nullif(current_setting('request.jwt.claim.sub', true), '')::uuid $$;
grant usage on schema auth, public to anon, authenticated;
alter default privileges in schema public grant select, insert, update, delete on tables to anon, authenticated;
