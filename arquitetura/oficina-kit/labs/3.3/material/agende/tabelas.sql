-- ESTE É UM DOS QUATRO ARQUIVOS QUE VOCÊ MUDA.
-- O Agendê roda este arquivo inteiro cada vez que sobe: use sempre "create table if not exists".

-- Os créditos de IA que cada clínica comprou. Nada aqui impede o mesmo pagamento de entrar duas vezes, de propósito.
create table if not exists creditos (
  id bigint generated always as identity primary key,
  aviso_id text,
  pagamento_id text not null,
  valor_centavos integer not null
);

-- Falta uma tabela: a dos avisos que já chegaram.
