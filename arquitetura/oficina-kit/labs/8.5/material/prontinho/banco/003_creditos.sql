create table creditos (
  clinica_id int primary key references clinicas,
  saldo int not null default 0
);

create table resumos (
  id int generated always as identity primary key,
  clinica_id int not null references clinicas,
  consulta_id int not null references consultas,
  texto text,
  criado_em timestamptz not null default now()
);

alter table creditos enable row level security;
alter table resumos enable row level security;
create policy "a clinica ve o proprio saldo" on creditos for select to authenticated using (clinica_id = clinica_atual());
create policy "a clinica ve os proprios resumos" on resumos for select to authenticated using (clinica_id = clinica_atual());
