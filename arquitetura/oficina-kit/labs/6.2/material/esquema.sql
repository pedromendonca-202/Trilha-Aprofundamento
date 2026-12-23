-- Não mexa. As tabelas do laboratório.
create table documentos (
  id        text primary key,
  tenant_id text not null,
  titulo    text not null,
  criado_em date not null
);

-- Uma tupla é uma frase: <sujeito> tem <relacao> com <objeto>.
--   documento:x  leitor  usuario:nina            Nina lê o documento x
--   pasta:p      leitor  grupo:g#membro          todo membro do grupo g lê a pasta p
--   grupo:g      membro  usuario:nina            Nina é membro do grupo g
--   documento:x  pai     pasta:p                 o documento x está dentro da pasta p
create table tuplas (
  tenant_id text not null,
  objeto    text not null,
  relacao   text not null check (relacao in ('leitor', 'membro', 'pai')),
  sujeito   text not null,
  primary key (tenant_id, objeto, relacao, sujeito)
);
create index on tuplas (tenant_id, sujeito, relacao);
