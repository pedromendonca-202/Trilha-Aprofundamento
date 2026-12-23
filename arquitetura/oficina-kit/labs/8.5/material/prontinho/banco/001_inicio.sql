create extension if not exists btree_gist;

create table clinicas (id int primary key, nome text not null);

-- A clínica de quem está logado, tirada do login.
create function clinica_atual() returns int language sql stable as $$
  select (nullif(current_setting('request.jwt.claims', true), '')::jsonb -> 'app_metadata' ->> 'clinica_id')::int
$$;

create table consultas (
  id int generated always as identity primary key,
  clinica_id int not null references clinicas,
  paciente_id int not null,
  profissional text not null,
  inicio timestamptz not null,
  fim timestamptz not null,
  tipo text not null default 'consulta',
  anotacao text not null default '',
  exclude using gist (clinica_id with =, profissional with =, tstzrange(inicio, fim) with &&)
);

alter table clinicas enable row level security;
alter table consultas enable row level security;
create policy "a clinica ve a propria agenda" on consultas to authenticated using (clinica_id = clinica_atual());
