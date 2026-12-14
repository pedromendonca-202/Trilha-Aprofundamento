-- O banco da escola. Dados inventados.
create role servico nologin;
create role autenticador login password 'so-deste-lab' noinherit;
grant servico to autenticador;

create table alunos (nome text primary key, pontos int not null);
create table matriculas (aluno text primary key references alunos, status text not null);
create table bloqueios (id serial primary key, aluno text not null references alunos);
create table vales (
  id serial primary key, aluno text not null references alunos,
  premio text not null check (premio in ('caneca', 'camiseta')),
  resgate uuid not null unique
);
insert into alunos values ('ana', 100), ('beto', 100), ('caio', 100), ('dora', 100);
insert into matriculas values ('ana', 'ativa'), ('beto', 'suspensa'), ('dora', 'trancada');   -- o caio nunca se matriculou
insert into bloqueios (aluno) values ('beto');

grant select, insert, update on all tables in schema public to servico;
grant usage on all sequences in schema public to servico;
