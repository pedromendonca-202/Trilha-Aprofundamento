-- O banco da lojinha. O dono de tudo é o postgres; o app entra como app_rw e só faz o que está concedido aqui.
create extension pgcrypto;
create role app_rw login password 'so-deste-lab';

create table lojas (id int primary key, nome text not null, cancelada_em timestamptz);
create table usuarios (
  id int generated always as identity primary key, loja_id int not null references lojas,
  email text not null unique, senha_hash text not null, papel text not null default 'atendente'
);
create table clientes (
  id uuid primary key default gen_random_uuid(), loja_id int not null references lojas,
  nome text not null, email text not null, cpf text not null, arquivado boolean not null default false
);
create table pedidos (
  id int generated always as identity primary key, loja_id int not null references lojas,
  cliente_id uuid references clientes on delete set null,
  total numeric(10,2) not null, endereco text, observacao text, criado_em timestamptz not null default now()
);
create table mensagens (
  id int generated always as identity primary key, cliente_id uuid not null references clientes on delete cascade,
  texto text not null, criada_em timestamptz not null default now()
);
-- Resumos que um job escreve a partir das conversas. O texto cita a pessoa pelo nome.
create table resumos (
  id int generated always as identity primary key, loja_id int not null references lojas,
  texto text not null, sobre_cliente uuid, criado_em timestamptz not null default now()
);
create table boletim (email text primary key);

-- Eventos de uso, que ninguém altera. Guardam um código sorteado no lugar do cliente; quem liga os dois é "pseudonimos".
create table pseudonimos (cliente_id uuid primary key, codigo uuid not null unique default gen_random_uuid());
create table eventos (
  id bigint generated always as identity primary key, codigo uuid not null, acao text not null, criado_em timestamptz not null default now()
);
create function eventos_so_acrescenta() returns trigger language plpgsql as $$ begin raise exception 'eventos só aceita inserção'; end $$;
create trigger eventos_sem_alterar before update or delete on eventos for each row execute function eventos_so_acrescenta();
create trigger eventos_sem_esvaziar before truncate on eventos for each statement execute function eventos_so_acrescenta();

grant select, insert, update, delete on lojas, usuarios, clientes, pedidos, mensagens, resumos, boletim, pseudonimos to app_rw;
grant select, insert on eventos to app_rw;
grant usage on all sequences in schema public to app_rw;
