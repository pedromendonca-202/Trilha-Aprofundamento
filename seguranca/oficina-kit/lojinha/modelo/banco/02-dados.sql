-- Dados inventados. A senha de todas as contas é senha-do-lab.
insert into lojas values (1, 'Flor de Sal'), (2, 'Pão Nosso');
insert into usuarios (loja_id, email, senha_hash, papel)
select loja, email, crypt('senha-do-lab', gen_salt('bf', 6)), papel from (values
  (1, 'ana@flordesal.test', 'dona'), (1, 'beto@flordesal.test', 'atendente'),
  (2, 'carla@paonosso.test', 'dona'), (2, 'davi@paonosso.test', 'atendente')) v(loja, email, papel);
-- CPFs com dígitos verificadores errados de propósito: não são de ninguém.
insert into clientes (loja_id, nome, email, cpf)
select 1 + (n % 2), 'Cliente ' || n, 'cliente' || n || '@exemplo.test', '000.000.' || lpad(n::text, 3, '0') || '-99' from generate_series(1, 40) n;
insert into pedidos (loja_id, cliente_id, total, endereco, criado_em)
select c.loja_id, c.id, 20 + (row_number() over (order by c.nome, g)) % 70, 'Rua das Amostras, ' || g, now() - (g || ' days')::interval
from clientes c, generate_series(1, 3) g;
insert into mensagens (cliente_id, texto) select id, 'Oi, o meu pedido já saiu?' from clientes;
insert into pseudonimos (cliente_id) select id from clientes;
insert into eventos (codigo, acao) select codigo, 'abriu_cardapio' from pseudonimos;
