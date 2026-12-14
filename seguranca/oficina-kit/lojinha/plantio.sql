-- Material da 13.3, só do laboratório. Um dia de uso normal e as marcas de uma invasão. Não leia antes do passo 4.
insert into pedidos (loja_id, cliente_id, total, endereco)
select 1, id, 61.50, 'Rua das Amostras, 901' from clientes where loja_id = 1 order by nome limit 1;
insert into pedidos (loja_id, cliente_id, total, endereco)
select 2, id, 34.00, 'Rua das Amostras, 902' from clientes where loja_id = 2 order by nome limit 1;
insert into usuarios (loja_id, email, senha_hash, papel) values (1, 'suporte-tecnico@flordesal.test', crypt('x', gen_salt('bf', 6)), 'dona');
insert into pedidos (loja_id, total, endereco, observacao) values (1, 0.01, 'retirada', 'lançado por suporte-tecnico');
create role leitura_bi;
grant select on clientes to leitura_bi;
create function ajuste_interno() returns trigger language plpgsql security definer as $$ begin return new; end $$;
create trigger ajuste before insert on usuarios for each row execute function ajuste_interno();
