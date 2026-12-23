create table pacientes (
  id int generated always as identity primary key,
  clinica_id int not null references clinicas,
  nome text not null,
  telefone text not null,
  observacao text
);
