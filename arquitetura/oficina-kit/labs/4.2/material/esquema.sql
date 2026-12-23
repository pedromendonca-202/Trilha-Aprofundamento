-- É ESTE QUE VOCÊ MUDA, no passo 4. As tabelas nascem deste arquivo a cada execução.

create extension if not exists btree_gist;

create table creditos (
  clinica_id int primary key,
  saldo      int not null
);

create table agendamentos (
  id              bigint generated always as identity primary key,
  profissional_id int not null,
  inicio          timestamptz not null,
  fim             timestamptz not null,
  estado          text not null default 'marcado'   -- 'marcado' ou 'cancelado'
);
