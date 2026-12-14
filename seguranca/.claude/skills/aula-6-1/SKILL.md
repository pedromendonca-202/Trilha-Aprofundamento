---
name: aula-6-1
description: Aula 6.1, injeção de SQL e NoSQL, da exploração cega à consulta parametrizada e aos lugares onde ela não alcança (ORDER BY, SQL dinâmico no Postgres, filtro de ORM, operadores de Mongo). Carregue apenas quando o estado indicar esta aula.
user-invocable: false
---

# Aula 6.1: Injeção de SQL e NoSQL

**Goal:** o aluno explica por que concatenar entrada numa consulta põe dado e comando no mesmo canal, explora SQL injection (inclusive cega) num alvo local, corrige com parâmetro e allowlist sabendo onde o placeholder não chega (identificador, ordenação, `EXECUTE` no Postgres, `raw` de ORM) e reconhece duas formas modernas do erro: o filtro de ORM montado com o JSON do cliente e o operador injetado em Mongo ou Prisma.

Contexto para discorrer, do seu jeito: a busca de produtos do app. A pessoa digita "caneca", o servidor monta uma consulta com essa palavra e o banco responde. Agora a pergunta da aula: quando o banco recebe a consulta, como ele sabe qual pedaço foi escrito por você e qual veio de um estranho? Se você colou tudo num texto só, ele não sabe.

O fio dos marcos é esse. Primeiro, por que colar texto é o erro. Depois, o que esse erro custa, para o aluno saber o tamanho do que está fechando. Então a correção, que é curta, e os lugares em que ela não alcança. Por fim, dois parentes modernos, em que ninguém escreveu SQL e o erro está lá do mesmo jeito: o filtro de ORM que veio pronto do cliente e o valor que chegou como objeto.

Fica para depois: comando, template e caminho (6.2), campo a mais gravado por descuido (7.1), expressão regular que trava (7.3), SQL escrito por LLM (9.3) e revisão de código (8.5).

## Antes de começar

- **Canal misturado** (o campo "observações" da 1.1): instrução e dado viajam no mesmo texto, e quem lê não tem como separar um do outro.
- **RLS** (5.2): regra no banco que decide quais *linhas* cada usuário alcança. Ela não fala de colunas.
- **Função RPC e `SECURITY DEFINER`** (5.3): função do banco que o app chama pela API. No Supabase, quem atende essa API é o **PostgREST**, o programa que transforma a requisição em consulta (5.2). Com `SECURITY DEFINER`, ela roda com o poder do dono, e em geral passa por cima do RLS. Com `SECURITY INVOKER`, roda com o poder de quem chamou.
- **ORM**: biblioteca, como Prisma ou Drizzle, que monta o SQL a partir de objetos do seu código.

## Como explicar

### dado-vira-codigo

**Comece por:** mostre a linha errada abaixo e pergunte: "e se a pessoa procurar por `copo d'água`?". A aspa do nome fecha o texto antes da hora, e a consulta quebra. Nenhum atacante até aqui: só um cliente com sede.

**A ideia:** quem cola a entrada na consulta escreve um programa pela metade e deixa o usuário completar. A aspa do `copo d'água` quebrou a consulta por acidente. Quem escolhe o que vem depois da aspa não quebra: muda o que ela faz.

A correção é mandar em dois canais. O texto da consulta vai com um lugar marcado, `$1`. O valor vai separado; no protocolo do Postgres, são mensagens diferentes. O banco entende o comando primeiro e só depois recebe o valor. A essa altura não há mais o que reinterpretar: o valor é só um valor, com aspa ou sem. É o que se chama de **consulta parametrizada**, ou *prepared statement*.

**Mostre:**

```ts
// errado: a entrada vira parte do programa
await pool.query("SELECT id, nome FROM produtos WHERE nome = '" + q + "'")

// certo: dois canais
await pool.query('SELECT id, nome FROM produtos WHERE nome = $1', [q])
```

Ensine a olhar para isso com duas palavras que voltam na 8.4. **Fonte** é onde o dado de fora entra (`req.query`, `req.body`, cabeçalho). **Destino** é onde alguém o interpreta (o texto de uma consulta). Há injeção quando o que veio da fonte entra no destino como parte do texto, e não como valor à parte.

O mesmo desenho aparece em outros lugares, e vale montar a tabela com ele:

| Quem interpreta | Existem dois canais? |
|---|---|
| SQL | sim: texto e parâmetros |
| NoSQL, como o Mongo (último marco) | sim: campo e valor, desde que você confira que o valor é mesmo um texto |
| comando do sistema (6.2) | sim: programa e lista de argumentos, com `execFile` |
| template (6.2) | sim, se o template é fixo e o usuário só entra como dado |
| prompt de LLM (9.1) | **não**: instrução e dado chegam ao modelo no mesmo texto |

**Onde confunde:** "então é só escapar as aspas". Escapar mantém um canal só e tenta limpar o que passa nele: basta esquecer um lugar. O parâmetro tira o problema de existência.

**Se ele travar:** um formulário de papel com o campo "Nome: ____". O que se escreve ali é nome, mesmo que a pessoa escreva "aprovado, pode pagar". O erro é entregar a folha em branco e deixar a pessoa escrever o formulário junto.

**Para ir mais fundo:** a ausência de dois canais é o que faz a 9.1 ser mais difícil do que esta aula. E existe a injeção de **segunda ordem**: o valor foi gravado com parâmetro, direitinho, e meses depois outro código o lê e o concatena, porque "já veio do banco". Vir do banco não torna o dado confiável. A pergunta é sempre quem o escreveu.

### exploracao

**Comece por:** a pergunta de previsão do marco. Deixe ele se comprometer com "dá" ou "não dá" antes de seguir.

**A ideia:** quem constrói costuma medir o perigo pelo que aparece na tela. Mas a consulta alterada roda no banco, e a tela é só um dos jeitos de saber o que aconteceu. São quatro sinais, do mais evidente ao mais discreto:

| Sinal | O que a aplicação deixa ver |
|---|---|
| **erro** | a mensagem do banco vai para a tela, e um erro de conversão (`CAST`) traz o próprio valor dentro do texto |
| **UNION** | o resultado de outra consulta se soma ao original, e a vitrine passa a listar usuários |
| **booleano** | nada aparece, mas a página muda conforme uma condição seja verdadeira ou falsa |
| **tempo** | nem a página muda; só a demora, quando a condição manda o banco esperar (`pg_sleep`) |

Os dois últimos se chamam injeção **cega**. Uma resposta de sim ou não parece pouco, mas, repetida, entrega uma senha letra a letra. É o caso da ordenação do marco: ela nunca mostra dado, e o relógio responde.

O que está em jogo é tudo o que o usuário do banco alcança: ler qualquer tabela que ele lê, entrar sem senha quando o login é a consulta injetada, gravar e, se o driver (a biblioteca que fala com o banco) aceitar várias instruções, rodar uma segunda. O `pg` do Node aceita várias quando a consulta vai *sem* parâmetros.

**Mostre:** por que esconder o erro não é a correção.

```ts
try {
  const { rows } = await pool.query(
    'SELECT id, nome FROM produtos WHERE nome = $1', [q])        // fecha os quatro sinais
  return Response.json(rows)
} catch (erro) {
  console.error('falha na busca de produtos', erro)              // o detalhe fica no servidor
  return Response.json({ erro: 'Não foi possível buscar.' }, { status: 500 })  // fecha só o primeiro
}
```

Peça para ele apagar mentalmente o `$1` e voltar à concatenação, mantendo o `catch`. O que continua aberto? UNION, booleano e tempo.

**Onde confunde:** "sem erro e sem dado na tela, não há injeção". Falta de sinal na tela é falta de sinal na tela. O que prova a ausência de injeção é o código: o valor vai por parâmetro ou não vai.

**Se ele travar:** o jogo das vinte perguntas. O outro só responde sim ou não, e mesmo assim você descobre em que ele pensou. Na injeção por tempo, ele nem fala: demora para responder quando é sim.

**Para ir mais fundo:** para somar um UNION, o número de colunas e os tipos têm de bater com os da consulta original, e descobrir isso é a primeira parte do lab da PortSwigger. Do lado da defesa, o usuário do banco decide o tamanho do estrago: o app não precisa conectar como dono das tabelas (menor privilégio, 1.2). A mensagem de erro detalhada é assunto da 6.6.

### parametrizar

**Comece por:** "você trocou todo valor por `$1`. Agora a tela deixa ordenar por preço ou por nome. Dá para escrever `ORDER BY $1`?". Dá para escrever; não funciona como ele espera. O banco recebe o *texto* `'preco'`, um valor igual para todas as linhas, e não ordena por coluna nenhuma.

**A ideia:** o parâmetro ocupa o lugar de um **valor**. Nome de tabela, nome de coluna e `ASC`/`DESC` não são valores, são a própria frase. O banco precisa deles para entender a consulta, antes de receber qualquer parâmetro.

Para essas partes, a regra é outra: o cliente não escreve, **escolhe**. Você mantém uma lista curta do que existe, a **allowlist**. O cliente manda uma chave, e quem entra na consulta é o texto que *você* escreveu. O que não está na lista cai no padrão.

**Mostre:** no código do app.

```ts
const COLUNAS = new Map([['preco', 'preco_centavos'], ['nome', 'nome']])
const coluna = COLUNAS.get(ordem) ?? 'nome'                      // só sai daqui texto meu
const direcao = sentido === 'desc' ? 'DESC' : 'ASC'
const termo = q.replace(/[\\%_]/g, '\\$&')                       // % e _ viram letras comuns

await pool.query(
  `SELECT id, nome FROM produtos WHERE nome ILIKE $1 ORDER BY ${coluna} ${direcao}`,
  [`%${termo}%`])
```

Aponte o `${coluna}`. É concatenação, e está certo, porque nenhuma letra ali veio do cliente. A regra não é "nunca concatene"; é "nunca concatene o que veio de fora".

Agora o ponto cego de quem usa Supabase. O app chama uma função RPC, e o PostgREST passa o valor como parâmetro, certinho. Só que a função, lá dentro, monta texto e executa:

```sql
-- errado, dentro da função:  EXECUTE 'SELECT * FROM pedidos ORDER BY ' || ordem;

create function listar_pedidos(p_loja bigint, p_ordem text, p_direcao text)
returns setof public.pedidos
language plpgsql stable security invoker set search_path = ''
as $$
declare
  v_coluna  text := case p_ordem when 'preco' then 'preco_centavos' else 'criado_em' end;
  v_direcao text := case when p_direcao = 'asc' then 'asc' else 'desc' end;
begin
  return query execute
    format('select * from public.pedidos where loja_id = $1 order by %I %s', v_coluna, v_direcao)
    using p_loja;
end $$;
```

Leia com ele: o valor vai por `USING`; a coluna passa pela lista e depois por `%I`, que a escreve como identificador, com aspas se precisar; a direção usa `%s`, que não protege nada, e só pode porque as duas palavras possíveis são suas.

**Onde confunde:** "`%I` resolve sozinho". Ele impede que o texto vire comando, mas aceita qualquer nome de coluna, e `'preco desc'` vira uma coluna chamada "preco desc", que não existe. Por isso a lista vem antes e a direção tem lista própria. E "uso ORM, estou protegido": até alguém usar a porta de serviço.

**Se ele travar:** um cardápio. O cliente pede pelo número, e a cozinha faz o prato que está escrito no cardápio da casa. Número que não existe não vira prato novo.

**Para ir mais fundo:**

- **As portas de serviço dos ORMs:** `$queryRawUnsafe` no Prisma, `sql.raw()` no Drizzle, `knex.raw` com template string. O agente de código costuma escolher a versão "unsafe" quando a outra não compila. Procure esses nomes no projeto.
- `%L` escreve um valor como literal, com aspas. Serve quando não dá para usar `USING`, que continua sendo a primeira escolha para valores.
- **Quem executa decide o estrago.** Numa função `SECURITY DEFINER`, uma injeção roda acima do RLS. Numa `SECURITY INVOKER`, o RLS limita as linhas, mas não o tempo gasto nem o que aquele papel já podia ler.
- **`LIKE` e expressão regular têm gramática própria.** O parâmetro protege a consulta, não o padrão: sem escapar, `%` sozinho casa tudo. Entrada que vira `RegExp` precisa do mesmo cuidado, senão casa demais ou trava o processo (ReDoS, 7.3).

### orm-vaza

**Comece por:** "a tela de busca manda um JSON com os filtros, e o servidor faz `where: req.body.filtro`. Não tem SQL nenhum escrito à mão. Quem decide por quais colunas dá para filtrar?". O cliente.

**A ideia:** aqui ninguém quebra a consulta. O ORM monta um SQL perfeito, com parâmetros, a partir de uma pergunta que o usuário não devia poder fazer.

E filtrar já é ler. Se a coluna `resetToken` aceita filtro, "existe alguém cujo token começa com `a`?" tem resposta: a lista vem cheia ou vazia. A tela nunca mostra o token, e ele sai letra a letra, como na injeção cega. Pelas relações do ORM, o filtro alcança até tabelas vizinhas.

A correção é a do marco anterior: o cliente escolhe numa lista, e quem escreve o `where` é você.

**Mostre:**

```ts
// errado: o cliente escreve o where
await prisma.produto.findMany({ where: req.body.filtro })

// certo: o cliente preenche campos que você definiu
const Filtro = z.strictObject({                                  // campo fora da lista: recusado
  nome: z.string().max(80).optional(),
  categoria: z.enum(['canecas', 'camisetas']).optional(),
})
const f = Filtro.parse(req.body.filtro ?? {})                    // sem filtro: lista tudo da loja
await prisma.produto.findMany({
  where: { lojaId: sessao.lojaId, nome: { contains: f.nome }, categoria: f.categoria },
  select: { id: true, nome: true, precoCentavos: true },
})
```

No Supabase, o navegador fala direto com a API, e o PostgREST aceita filtro por qualquer coluna que o papel possa ler, mesmo que o `select` não a peça. O RLS não ajuda, porque decide linha, não coluna. O remédio é tirar a coluna do alcance do papel:

```sql
revoke select on public.perfis from anon, authenticated;         -- primeiro, a tabela inteira
grant select (id, nome, avatar) on public.perfis to authenticated;   -- depois, só o que pode
```

**Onde confunde:** "a coluna não está no `select`, então ninguém vê". O `select` decide o que volta; o filtro decide o que se pergunta. E "revoguei só a coluna `reset_token`": não adianta, porque a permissão na tabela inteira continua valendo. A ordem certa é a do exemplo.

**Se ele travar:** o atendente que não pode dizer o seu saldo, mas responde "é maior que mil?", "é maior que dois mil?". Ele nunca disse o número, e você já sabe.

**Para ir mais fundo:**

- A pesquisa é de Alex Brown, da elttam, e ficou em 2º lugar no top 10 de técnicas web de 2025 da PortSwigger.
- Depois do `grant` por coluna, `select *` passa a falhar para aquele papel: o app tem de pedir as colunas pelo nome. A alternativa é mover a coluna sensível para outra tabela, sem acesso pela API.
- A string do `.or()` do supabase-js vai para o PostgREST como está, e é sintaxe. Entrada concatenada nela acrescenta condições. Prefira `.eq()` e `.ilike()`, em que o valor tem lugar próprio; se precisar do `.or()`, monte-o só com valores que passaram por validação estrita.

### nosql

**Comece por:** a pergunta de aplicação do marco, com a rota na tela. Pergunte: "o que garante que `resetToken` é um texto?". Se ele apontar o `as string`, siga daí.

**A ideia:** JSON não traz só textos. Traz objetos também. E, em Mongo e no Prisma, um objeto no lugar de um valor quer dizer outra coisa: é um **operador**. Um texto diz "igual a isto". Um `{"$ne": null}` diz "diferente de nulo", e aí não há comparação com senha nenhuma: qualquer documento serve. No Prisma, `{"not": "E"}` faz o mesmo papel e encontra o primeiro usuário que tenha um token.

É o canal misturado outra vez, mas a fronteira mudou de lugar. Em SQL, era entre texto e comando. Aqui, é entre **valor e operador**, e quem a atravessa é o *tipo* do dado. Então é o tipo que se confere.

**Mostre:**

```ts
// errado: "as string" é um recado para o compilador, e some quando o código roda
const usuario = await prisma.user.findFirst({
  where: { resetToken: req.body.resetToken as string },
})

// certo: a conferência acontece de verdade, antes da consulta
const { resetToken } = z.object({ resetToken: z.string().min(20).max(200) }).parse(req.body)
const usuario = await prisma.user.findFirst({ where: { resetToken } })
```

Com o `parse`, um objeto no lugar do texto gera erro e a consulta nem acontece. O campo ausente também é recusado. Sem biblioteca, a linha é `if (typeof req.body.resetToken !== 'string') return recusar()`. Aproveite para lembrar a 4.6: no banco fica o hash do token, e a busca é pelo hash.

**Onde confunde:** "o TypeScript já garante o tipo". Ele confere o *seu* código, antes de rodar. O corpo da requisição chega depois, escrito por outra pessoa, e o `as` só manda o compilador parar de reclamar.

**Se ele travar:** peça para ele escrever dois JSONs para o mesmo campo, um com texto e um com objeto. Os dois são JSON válido. Qual linha do código dele recusaria o segundo?

**Para ir mais fundo:** isso não depende de corpo JSON. Pela URL ou por formulário, `senha[$ne]=x` vira objeto quando o parser (a peça que lê a requisição e monta o `req.body` ou o `req.query`) é o "estendido". Na query string, ele era o padrão do Express 4; o Express 5 passou a usar o simples, mas `express.urlencoded({ extended: true })` continua montando objetos. Por isso a conferência fica na rota, e não na esperança de que o framework só entregue texto.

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

**O que dá para fazer hoje.** Quase tudo. O vulnerable-node já está no kit: na caixa, `cd ~/oficina/kit && ./oficina subir vulnerable-node`, e os passos 1 a 3 valem como estão (os roteiros são `03-sqli.md` e `03b-nosql.md`, em `~/alvos/vulnerable-node/docs/labs/`). Só o passo 4 usa o Balcão, que ainda não foi publicado. No lugar dele, o lab gratuito [Blind SQL injection with time delays](https://portswigger.net/web-security/sql-injection/blind/lab-time-delays), da PortSwigger (nível Practitioner, o médio), mostra a mesma injeção cega por tempo. Para o passo 2, os labs são [SQL injection UNION attack, determining the number of columns returned by the query](https://portswigger.net/web-security/sql-injection/union-attacks/lab-determine-number-of-columns) e [Blind SQL injection with conditional responses](https://portswigger.net/web-security/sql-injection/blind/lab-conditional-responses), também Practitioner.

**Corrigir o que atacou.** Antes de mexer no código, no passo 3, ele treina a escolha em dois desafios de código do Juice Shop: `./oficina subir juice-shop`, na pasta do kit. Abre direto, mesmo sem ter feito o ataque. A página é em inglês, e o aviso de cookies cobre o botão Submit: feche-o antes. As correções saem em ordem sorteada; leia o que muda, não o número.

- ***Login Admin***, em `http://127.0.0.1:3080/#/coding-challenge/loginAdminChallenge` (na VM, `http://<IP-DA-VM>:3000` e o mesmo final). **Procure** (*Find It*) a linha em que email e senha são colados no texto do SQL. **Escolha** (*Fix It*) a que passa os dois como parâmetro, `$1` e `$2`, e mantém o hash da senha. Três enganam: a que procura caracteres proibidos, que é lista negra; a que parametriza só o email e deixa a outra metade colada; e a que parametriza os dois e esquece o hash. Essa última é segura, e ninguém mais consegue entrar.
- ***NoSQL Manipulation***, no mesmo endereço com `noSqlReviewsChallenge`. **Procure** duas linhas: o `_id` que vem do corpo sem ninguém conferir o tipo, e o `multi: true`, que deixa um pedido mudar várias avaliações. **Escolha** a que recusa tudo o que não é texto, com `typeof req.body.id !== 'string'`. A que proíbe só o `$ne` deixa passar os outros operadores: é o marco `nosql`, conferir o tipo antes de consultar.
- **Entendeu se**, antes do passo 3, ele diz qual dessas correções serve para a ordenação de pedidos. Nenhuma: nome de coluna não vira parâmetro, e ali entra a lista fixa.

Ele traz para a sala: o diff da correção e o payload funcionando antes e falhando depois. O laboratório é opcional e não segura a aula.

Na oficina, outra janela, alvos locais. Opcional, recomendado (★).

1. Suba o vulnerable-node pelo kit da oficina (rede `lab`, porta só no IP da oficina, como na 0.2). Lab 03: entre como admin sem senha, liste usuários e senhas pela busca com UNION e confirme a injeção na ordenação de pedidos. Lab 03b: todos os documentos com `{"$ne": null}` e um valor extraído com `$regex`.
2. PortSwigger Academy: um lab de UNION (número de colunas) e um cego (resposta condicional ou tempo).
3. Corrija no vulnerable-node o login e a busca (parâmetro, `%` escapado), a ordenação (allowlist) e a rota NoSQL (tipo forçado a string). Reconstrua e rode `npm run verify:fixes` com `APP_URL` no endereço do kit: `03-sqli-login`, `03b-sqli-union` e `03c-nosql-meta` dizem `PASS` (os outros seguem `FAIL`, e está certo); a ordenação o script não testa: repita o payload à mão.
4. Opcional, no Balcão: ache a ordenação que chega a uma função do banco e prove a injeção cega por tempo; corrija com `format('%I')` e allowlist.

Ele mostra: o payload funcionando antes, o diff da correção (parâmetro e allowlist, nada de escape manual) e o mesmo payload falhando depois.

## Para fixar

No fim, ele deveria conseguir dizer, sem olhar:

- Injeção acontece quando o dado de fora entra no texto do comando; com parâmetro, texto e valor vão separados, e o valor nunca vira comando.
- Não aparecer nada na tela não prova nada: sim, não e demora já são resposta.
- O `$1` serve para valor. Coluna, tabela e direção o cliente escolhe numa lista que eu escrevi.
- Filtrar por uma coluna já é ler essa coluna; quem escreve o `where` sou eu.
- `as string` não confere nada quando o código roda; quem confere é o `parse` ou o `typeof`.

Onde isso entra: ele procura no projeto `raw`, `Unsafe`, `EXECUTE`, `.or(` e `where: req.body`, e em cada achado responde quem escreveu cada pedaço daquele texto.

Próxima: 6.2, Comando, template, caminho e XML.
