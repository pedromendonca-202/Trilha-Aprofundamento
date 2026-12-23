-- O schema interno não é publicado pela API: anon e authenticated não têm acesso a ele.
create schema interno;
create table interno.mensagens_a_enviar (
  id bigint generated always as identity primary key,
  telefone text not null,
  texto text not null,
  enviada_em timestamptz
);
