create table pagamentos (
  id int generated always as identity primary key,
  evento_id text not null,
  clinica_id int not null references clinicas,
  creditos int not null,
  recebido_em timestamptz not null default now()
);

alter table pagamentos enable row level security;
