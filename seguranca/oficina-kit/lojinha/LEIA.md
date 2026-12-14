# A lojinha (aulas 13.1, 13.3 e 14.2)

Um sistema pequeno para várias lojas: um app em Node, um Postgres e um proxy na frente. Os dados são inventados. Ele só responde dentro da caixa, em `http://localhost:3003`. Tudo se roda em `~/oficina/kit`.

```
lojinha/lojinha.sh              mostra todos os comandos
lojinha/lojinha.sh subir        copia o código para ~/oficina/lojinha e sobe
lojinha/lojinha.sh refazer      depois de você editar o código
lojinha/lojinha.sh sql <arq>    roda um arquivo .sql como dono do banco
lojinha/lojinha.sh de-novo      banco de volta ao começo; o seu código fica
lojinha/lojinha.sh apagar       apaga banco, cofre e imagens; o seu código fica
```

| Arquivo, em `~/oficina/lojinha/` | O que é |
|---|---|
| `app/servidor.mjs` | as rotas: entrar, buscar cliente, exportar clientes, ver pedido |
| `app/logger.mjs` | o log de cada pedido (13.1) |
| `app/auditoria.mjs` | a função que grava a trilha, ainda vazia (13.1) |
| `app/excluir.mjs` | não existe: é você quem escreve (14.2) |
| `banco/` | as tabelas e os dados do começo |

Duas contas no banco: `postgres`, o dono, usado pelo `sql`; e `app_rw`, a do app, usada pelo `sql-app`. Não é um Supabase: não há `anon`, `authenticated` nem `service_role`. A `app_rw` faz aqui o papel que a chave secreta faz lá.

O `plantio.sql` é da 13.3: não leia antes do passo 4, ele estraga o exercício.
