-- Não mexa. As tabelas do laboratório, criadas de novo a cada medida.
create table clinicas (
  id text primary key,
  creditos int not null default 0
);

-- Uma linha por compra. A chave vem de quem compra e é a mesma em toda repetição daquela compra.
create table compras (
  chave text primary key,
  clinica text not null,
  creditos int not null,
  trabalhando_ate timestamptz,      -- alguém está cuidando desta compra até esta hora; depois disso, foi abandonada
  resposta jsonb                    -- o que respondemos quando terminou; vazia enquanto não terminou
);

-- O caderno de entrada de quem credita: quais compras já viraram crédito.
create table creditos_lancados (
  compra text primary key,
  em timestamptz not null default now()
);

create table respostas (id int generated always as identity, conversa text, mensagem int);
create table para_alguem_olhar (conversa text, mensagem int, motivo text);
