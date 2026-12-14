---
name: aula-6-1
description: Aula 6.1, injeção de SQL e NoSQL, da exploração cega à consulta parametrizada e aos lugares onde ela não alcança (ORDER BY, SQL dinâmico no Postgres, filtro de ORM, operadores de Mongo). Carregue apenas quando o estado indicar esta aula.
user-invocable: false
---

# Aula 6.1: Injeção de SQL e NoSQL

**Goal:** o aluno explica por que concatenar entrada numa consulta põe dado e comando no mesmo canal, explora SQL injection (inclusive cega) num alvo local, corrige com parâmetro e allowlist sabendo onde o placeholder não chega (identificador, ordenação, `EXECUTE` no Postgres, `raw` de ORM) e reconhece duas formas modernas do erro: o filtro de ORM montado com o JSON do cliente e o operador injetado em Mongo ou Prisma.

Contexto para discorrer, do seu jeito: abra pela ideia que volta na 9.1. Consulta concatenada é um programa escrito pela metade que o usuário completa: `"... WHERE nome = '" + q + "'"` vira outro programa quando `q` traz uma aspa. SQL, NoSQL, comando, template (6.2) e prompt (9.1) são a mesma família: um interpretador recebe comando e dado no mesmo canal. SQL e comando têm correção estrutural, isto é, dois canais de verdade. No SQL, o prepared statement manda texto e valores separados (no protocolo do Postgres, mensagens diferentes), e o banco nunca lê o valor como sintaxe. No comando, o `execFile` entrega o programa e uma lista de argumentos, sem shell para interpretar (6.2). Prompt não tem equivalente: instrução e dado chegam ao modelo no mesmo texto; por isso a 9.1 é mais difícil.

Como o atacante explora. Por erro: com a mensagem na tela (o debug da 6.6), um `CAST((SELECT senha ...) AS int)` faz o Postgres escrever o valor no próprio erro. Por UNION: soma o resultado dele ao original, acertando número de colunas e tipos (`ORDER BY 1, 2, 3...` ou `UNION SELECT NULL...` descobrem); a vitrine passa a mostrar usuários e senhas. Cega por booleano: a página muda conforme uma condição dele, e a senha sai um caractere por pergunta. Cega por tempo: nada muda, e um `pg_sleep` condicional vira resposta; é o caso da ordenação, que nunca mostra dado. Ele tira: qualquer tabela que o usuário do banco lê, bypass de login (`admin'--`), escrita e, se o driver aceitar várias instruções (o `pg` do Node aceita quando a consulta vai sem parâmetros), `; UPDATE ...`. Segunda ordem: o valor gravado com segurança é concatenado depois por quem confiou que "já veio do banco".

A correção e os buracos dela. Parâmetro (`$1`, `?`) resolve valores; nome de coluna, de tabela e `ASC/DESC` são sintaxe e vão por allowlist, um mapa de chave pública para identificador fixo (`{ preco: 'preco_centavos' }`), com o resto caindo no padrão. ORM protege até alguém usar a porta de serviço: `$queryRawUnsafe` do Prisma, `sql.raw()` do Drizzle, `knex.raw` com template string; o agente de código escolhe a versão "unsafe" quando a outra não compila. No Supabase o ponto cego é a função RPC em PL/pgSQL com `EXECUTE 'SELECT ... ORDER BY ' || ordem`: o PostgREST passou o valor como parâmetro para a função, e a função concatenou lá dentro. Correção: `format('... ORDER BY %I', coluna)` (identificador) ou `%L` (literal), valores por `EXECUTE ... USING`, e allowlist antes, porque `%I` de `'preco desc'` vira uma coluna inexistente e a direção precisa de lista própria. Se a função é `SECURITY DEFINER` (5.3), a injeção roda acima do RLS; se é `SECURITY INVOKER`, o RLS limita o estrago, mas não o tempo nem o que o papel já lê. Quando a entrada vira padrão de `LIKE` ou `RegExp`, escape `%`, `_` e os metacaracteres, senão a busca casa tudo ou trava (ReDoS, 7.3).

O ORM que vaza (Alex Brown, elttam; 2º no top 10 de técnicas de 2025 da PortSwigger). Busca "flexível" que repassa o filtro do cliente para o ORM (`where: req.body.filtro`) deixa filtrar por coluna que a tela não mostra: `{"resetToken": {"startsWith": "a"}}` responde sim ou não, e o token sai letra a letra, inclusive atravessando relações. O mesmo no PostgREST: `?select=id&reset_token=like.a*` filtra por uma coluna que o papel lê, mesmo sem devolvê-la; RLS é por linha, não por coluna, e o remédio é tirar a coluna do alcance: revogar o `SELECT` da tabela e conceder só as colunas permitidas (revogar uma coluna não anula o grant da tabela), ou mover a coluna para outra tabela. E a string do `.or()` do supabase-js é sintaxe do PostgREST: entrada concatenada nela acrescenta condições.

NoSQL e tipo. Em Mongo a fronteira é entre valor e operador: `{"senha": {"$ne": null}}` não compara nada. Chega também por query string, porque o parser estendido transforma `senha[$ne]=x` em objeto (padrão no Express 4; o Express 5 passou a usar o simples, mas `express.urlencoded({ extended: true })` continua fazendo). O Prisma tem o mesmo problema: `where: { resetToken: req.body.resetToken as string }` com `{"not": "E"}` acha o primeiro usuário com token, e o `as string` do TypeScript não executa nada em tempo de execução. Correção: validar o tipo no servidor (zod, `typeof`) antes de consultar.

Sala e oficina. A 1.1 (canal misturado), a 5.2 e a 5.3 (RLS, `SECURITY DEFINER`) já foram dadas: referencie. Fica para depois: comando, template e caminho (6.2), mass assignment (7.1), ReDoS (7.3), SQL gerado por LLM (9.3), revisão de código (8.5).

## Marcos

`node .claude/scripts/trilha.js milestone 6.1 <id>`:

- `dado-vira-codigo`: ele explica por que concatenação mistura os canais e nomeia a família (SQL, NoSQL, comando, template, prompt), e por que SQL (parâmetro) e comando (lista de argumentos) têm correção estrutural e prompt não.
- `exploracao`: ele sabe o que o atacante faz com erro, UNION, booleano e tempo, e o que tira com cada um. *Previsão, antes:* a ordenação do catálogo concatena o parâmetro, mas a página nunca mostra erro e a lista sai igual para qualquer valor inválido; dá para tirar a senha do admin? Como? Caça quem acha que, sem erro nem dado na tela, não há injeção explorável.
- `parametrizar`: ele corrige com parâmetro e allowlist e sabe onde o placeholder não chega. *Conceito:* você trocou todo valor por `$1`, mas a função RPC ainda faz `EXECUTE '... ORDER BY ' || ordem`; por que o `$1` não serve ali, e o que entra no lugar? Caça quem acha que parametrizar é universal ou que escapar aspas resolve.
- `orm-vaza`: ele reconhece o filtro montado com o JSON do cliente e a coluna sensível ao alcance do PostgREST.
- `nosql`: ele valida tipo antes de consultar. *Aplicação:* a rota de reset faz `prisma.user.findFirst({ where: { resetToken: req.body.resetToken as string } })`; o que o atacante manda, e qual linha de código fecha? Caça quem confia no `as string` do TypeScript como checagem.

## Caso real

MOVEit Transfer (2023). A partir de 27/05/2023, o grupo CL0P explorou uma injeção de SQL desconhecida (CVE-2023-34362) no MOVEit Transfer, da Progress; pela injeção instalou um web shell (LEMURLOOT) e levou dados dos bancos dos servidores expostos (alerta CISA/FBI). Lição: SQLi não é coisa de 2005; num produto comercial de 2023 virou execução de código e roubo em massa.

## Laboratório

Na oficina, outra janela, alvos locais. Opcional, recomendado (★).

1. Suba o vulnerable-node pelo kit da oficina (rede `lab`, porta só no IP da oficina, como na 0.2). Lab 03: entre como admin sem senha, liste usuários e senhas pela busca com UNION e confirme a injeção na ordenação de pedidos. Lab 03b: todos os documentos com `{"$ne": null}` e um valor extraído com `$regex`.
2. PortSwigger Academy: um lab de UNION (número de colunas) e um cego (resposta condicional ou tempo).
3. Corrija no vulnerable-node o login e a busca (parâmetro, `%` escapado), a ordenação (allowlist) e a rota NoSQL (tipo forçado a string). Reconstrua e rode `npm run verify:fixes` com `APP_URL` no endereço do kit: `03-sqli-login`, `03b-sqli-union` e `03c-nosql-meta` dizem `PASS` (os outros seguem `FAIL`, e está certo); a ordenação o script não testa: repita o payload à mão.
4. Opcional, no Balcão: ache a ordenação que chega a uma função do banco e prove a injeção cega por tempo; corrija com `format('%I')` e allowlist.

Ele mostra: o payload funcionando antes, o diff da correção (parâmetro e allowlist, nada de escape manual) e o mesmo payload falhando depois.

Próxima: 6.2, Comando, template, caminho e XML.
