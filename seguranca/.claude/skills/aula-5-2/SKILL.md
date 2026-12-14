---
name: aula-5-2
description: Aula 5.2, RLS por dentro. A chave publicável como identificação pública, grants e policies como duas checagens, USING contra WITH CHECK, quem passa por cima do RLS (dono, BYPASSRLS, ORM como postgres) e o ataque só com curl. Carregue apenas quando o estado indicar esta aula.
user-invocable: false
---

# Aula 5.2: RLS por dentro, e quem fura o RLS

**Goal:** o aluno explica o caminho de uma requisição do navegador até a linha (chave publicável, papel do Postgres, grant, policy), escreve policies por comando com `USING` e `WITH CHECK`, prova com `curl` o vazamento de uma tabela sem RLS, e sabe que conexão direta como `postgres` passa por cima de tudo, trocando-a por uma role sem posse e sem `BYPASSRLS`.

Contexto para discorrer, do seu jeito: abra com uma pergunta de arquitetura. Num site comum, o navegador fala com o servidor, e o servidor fala com o banco. Num app com Supabase, quem fala com o banco? Muitas vezes, o próprio navegador. A linha `supabase.from('encomendas').select()` roda na máquina do visitante e vira, quase sem mudança, uma consulta no seu Postgres. É o que deixa o desenvolvimento tão rápido, e é por isso que a pergunta da 5.1, "onde a decisão é tomada?", aqui tem outra resposta: se não há servidor no meio, a regra precisa morar dentro do banco.

O fio dos marcos acompanha um pedido até a linha: o que a chave pública diz, as duas checagens que o banco faz, como se escreve a regra, quem passa por fora dela sem ninguém notar, e como um estranho testa tudo isso em cinco minutos com uma ferramenta de linha de comando. Fica para depois: policy que lê um campo que o usuário edita, usuário anônimo, funções e views, Storage e Realtime (5.3); o teste automático de isolamento (5.4); SQL escrito pelo modelo (9.3).

## Antes de começar

- **Autorização por objeto** (5.1): conferir, a cada pedido, se aquela linha é de quem pede. Hoje quem confere é o banco.
- **JWT do usuário** (4.2): o token assinado que o login entrega; dentro dele, o campo `sub` é o id da pessoa.
- **Role:** um usuário do próprio Postgres. Toda conexão com o banco roda como alguma role, e ela tem permissões. Não confunda com "dono" ou "atendente" da 5.1, que são papéis do seu negócio, guardados numa tabela sua.

## Como explicar

### chave-publica

**Comece por:** a pergunta de previsão do marco, a da confeitaria. Deixe ele se comprometer.

**A ideia:** o JavaScript do site traz a URL do projeto e uma chave, `sb_publishable_...`. Ela está lá de propósito: sem ela o navegador não conseguiria chamar o Supabase. Essa chave diz **qual app** está chamando. Não diz quem é a pessoa, e não prova nada.

Do outro lado existe o **PostgREST**, um programa que transforma endereço em consulta. Quem pede `/rest/v1/encomendas` está pedindo um `select` na tabela `encomendas`. Ele olha o que veio junto e escolhe com que role vai rodar a consulta:

| O que veio no pedido | Role no Postgres | Passa pelas regras do banco? |
|---|---|---|
| chave publicável, sem login | `anon` | sim |
| chave publicável + token do usuário | `authenticated` | sim |
| chave secreta (`sb_secret_...`) | `service_role` | **não** |

Entre a internet e a sua tabela, nas duas primeiras linhas, não existe código seu. Só o que o banco decidir.

**Mostre:** depois da resposta dele, o pedido que o site faz e o que o curioso faz.

```
O site pede:     /rest/v1/encomendas?select=*&cliente_id=eq.42
                 → select * from encomendas where cliente_id = 42

O curioso pede:  /rest/v1/encomendas?select=*
                 → select * from encomendas
```

O filtro `cliente_id=eq.42` estava no endereço, e o endereço é texto que qualquer um edita. Ele diz o que a tela quer mostrar, não o que a pessoa pode ver.

**Onde confunde:** "achei a chave no bundle, vazou!". A publicável foi feita para isso, e trocá-la não muda nada, porque a nova vai para o mesmo lugar. A que nunca sai do servidor é a secreta. E outro engano: chamar com a chave publicável não significa ser anônimo. O visitante logado usa a mesma chave; o que muda é o token que vai junto.

**Se ele travar:** a chave publicável é o endereço do prédio. Todo mundo pode ter, e serve para chegar à portaria. O token do login é o documento do morador. A chave secreta é a chave mestra do zelador.

**Para ir mais fundo:** a versão antiga da chave publicável se chama `anon` e é um JWT longo que começa com `eyJ`; a da secreta se chama `service_role`. O Supabase anuncia a aposentadoria das duas para o início de 2027. Se uma chave secreta chega de um navegador, o Supabase recusa com 401, mas decide isso pelo cabeçalho `User-Agent`, que o atacante escreve como quiser: é proteção contra descuido, não contra ataque.

### papeis-e-grants

**Comece por:** as quatro respostas do "Mostre", sem os comentários à direita. O pedido é o mesmo. Pergunte quais são vazamento e o que ele acha que mudou de uma para a outra.

**A ideia:** o Postgres faz duas perguntas, nesta ordem.

1. **Esta role pode mexer nesta tabela?** Quem responde é o **grant**, uma permissão dada à role sobre a tabela inteira, por operação: ler, inserir, alterar, apagar. Se a resposta é não, acabou ali, com erro.
2. **Em quais linhas?** Quem responde é o **RLS** (*row level security*, segurança por linha), por meio das **policies**, que são condições em SQL. A linha que não satisfaz nenhuma policy não dá erro: ela simplesmente não aparece.

O RLS é um interruptor por tabela. Desligado, a segunda pergunta não é feita, e vale só o grant. Ligado e sem nenhuma policy, a resposta é "em nenhuma".

**Mostre:** o mesmo `GET /rest/v1/notas`, sem login, em quatro estados da tabela.

```
grant sim, RLS desligado          200  [todas as notas]        ← vazamento
grant sim, RLS ligado, sem policy 200  []                      ← fechada
grant sim, RLS com USING (true)   200  [todas as notas]        ← vazamento com RLS ligado
sem grant                         401  {"code": "42501",
                                        "message": "permission denied for table notas"}
```

Pare na terceira linha. O painel mostra RLS ligado, e a tabela está aberta, porque a condição "verdadeiro" vale para toda linha. Ligado não quer dizer protegido.

**Onde confunde:** dois enganos. "Escrevi as policies, então ninguém mexe": policy não retira grant; se a tabela só deve ser lida, tire também a permissão de escrever. E "veio lista vazia, a tabela está vazia": a lista vazia é a forma de o RLS dizer não. Vale igual para alterar: um `PATCH` numa linha que você não pode tocar responde sucesso e não muda nada.

**Se ele travar:** um arquivo com gavetas. O grant é a permissão para abrir a gaveta. O RLS é alguém dentro dela que só entrega as pastas com o seu nome. Sem permissão, a gaveta nem abre; com permissão e sem pasta sua, você recebe a mão vazia, sem bronca. Quebra num ponto: se ninguém ligou o RLS, não há ninguém na gaveta, e você leva tudo.

**Para ir mais fundo:**
- De onde vem o grant que ninguém escreveu? Por anos, toda tabela nova no schema `public` nasceu com todos os privilégios para `anon` e `authenticated`. Em abril de 2026 o Supabase anunciou a mudança: tabela nova deixa de ser exposta sozinha, como padrão em projeto novo desde 30/05/2026 e com aplicação a todos os projetos marcada para 30/10/2026. Tabela que já existia **mantém** os grants. Não suponha em que estado o projeto dele está: a consulta "Check your default privileges", na doc, mostra.
- Tabela criada pelo painel do Supabase já nasce com RLS ligado. Criada por SQL, que é o que o agente e a migração fazem, não.
- O código `42501` aparece em dois casos, então leia a mensagem. `permission denied for table` é grant faltando. `new row violates row-level security policy` é a policy recusando uma escrita, assunto do próximo marco.
- Cuidado com a dica que vem junto do `permission denied`. O PostgREST 16.7 sugere o comando pronto, `GRANT SELECT ON public.notas TO anon`, e é o que o agente vai rodar. Ele dá a leitura da tabela a quem não fez login: só serve se ela deve mesmo ser pública.

### using-x-with-check

**Comece por:** "quando você altera uma nota, quantas versões dela existem?". Duas: a que estava lá e a que vai ficar. A regra precisa olhar as duas.

**A ideia:** uma policy tem até duas condições, e cada uma olha um momento.

- **`USING`** olha a linha que **já existe**. Decide quais linhas você enxerga, altera ou apaga.
- **`WITH CHECK`** olha a linha que **vai ficar**. Decide o que você pode gravar.

O resto sai daí sem decorar. Ler e apagar só têm linha antiga: `USING`. Inserir só tem linha nova: `WITH CHECK`. Alterar tem as duas.

**Mostre:** a tabela `notas`, em que cada nota pertence a uma organização. `membros` diz quem está em qual organização e com que papel. `auth.uid()` é a função do Supabase que devolve o id de quem está no token.

```sql
alter table notas enable row level security;

create policy "membro le" on notas for select to authenticated
  using (org_id in (select org_id from membros where user_id = (select auth.uid())));

create policy "editor cria" on notas for insert to authenticated
  with check (org_id in (select org_id from membros          -- a nota que vai entrar é de uma org minha?
                         where user_id = (select auth.uid()) and papel = 'editor'));

create policy "editor altera" on notas for update to authenticated
  using      (org_id in (select org_id from membros          -- a nota que está lá é de uma org minha?
                         where user_id = (select auth.uid()) and papel = 'editor'))
  with check (org_id in (select org_id from membros          -- e a que vai ficar, também?
                         where user_id = (select auth.uid()) and papel = 'editor'));
```

Ana é editora em A. Siga com ele duas tentativas:

```
PATCH notas?id=eq.1  {"texto": "revisado"}   antes: org A ✓   depois: org A ✓   → grava
PATCH notas?id=eq.1  {"org_id": 2}           antes: org A ✓   depois: org B ✗   → 403, 42501:
                                             new row violates row-level security policy for table "notas"
```

A segunda é a que interessa. Ana não tentou mexer numa nota dos outros; tentou **empurrar a dela** para dentro de B. Só a segunda condição enxerga isso. Faça agora a pergunta de aplicação do marco.

**Onde confunde:** achar que `USING` protege a alteração inteira. Ele escolhe quais linhas você pega, e não diz nada sobre como você as devolve. Se o `WITH CHECK` for **omitido** no UPDATE, o Postgres usa o `USING` nas duas pontas, o que costuma ser bom. O perigo é escrever `with check (true)`, que desliga a segunda ponta.

**Se ele travar:** uma biblioteca com setores. `USING` é "de que estante você pode tirar livro". `WITH CHECK` é "em que estante você pode pôr". Quem só vigia a saída descobre um dia livros estranhos na estante dos outros.

**Para ir mais fundo:**
- Escreva uma policy por comando e sempre com `to authenticated`. Sem o `to`, ela vale para `public`, que inclui quem não fez login.
- Policies comuns se somam com **OU**: uma frouxa abre a tabela, por melhores que sejam as outras. As marcadas `as restrictive` cortam com **E**, e sozinhas não liberam nada.
- Para quem não fez login, `auth.uid()` é nulo. Uma condição como `or auth.uid() is null`, posta "para não quebrar", entrega a tabela inteira a qualquer visitante.
- Alterar também depende da policy de leitura. Sem uma policy de SELECT que mostre a linha, o `UPDATE` não encontra nada e não avisa. E, quando o comando lê a tabela (um `where` ou um `returning`, que é o caso pela API), a linha nova também precisa passar pela policy de SELECT. Por isso, com `with check (true)`, quem não é membro de B ainda seria recusado, por sorte da outra policy. Não conte com ela.
- A policy vale tanto quanto a tabela que ela consulta. Se `membros` aceita `INSERT` de qualquer um, Ana se inscreve em B e todas as policies de `notas` passam a dizer sim. `membros` precisa de RLS também. A 5.4 volta a isso.

### quem-fura

**Comece por:** a pergunta de conceito do marco. Ele acabou de ver o RLS funcionar no `curl`; é a hora em que mais confia nele.

**A ideia:** o RLS não vale para todo mundo. O Postgres deixa passar, sem olhar policy nenhuma:

| Quem | Por quê | No Supabase |
|---|---|---|
| superusuário | manda em tudo | não é entregue a você |
| role com o atributo `BYPASSRLS` | alguém marcou assim | `service_role` e **`postgres`** |
| o **dono** da tabela | é dele; `FORCE ROW LEVEL SECURITY` o obriga a obedecer | `postgres`, se foi ele que criou |

Agora a parte que pega quem constrói. Há duas portas para o mesmo banco, e o app costuma usar as duas.

```
navegador ──► PostgREST ──► anon / authenticated ──► policies valem ──► tabela
servidor, worker, ORM ──► DATABASE_URL ──► postgres ──► nenhuma policy ──► tabela
```

Drizzle, Prisma e qualquer script que usa a `DATABASE_URL` copiada do painel entram pela segunda, como `postgres`. Não há erro nem aviso. As policies existem, o painel as mostra, e aquele código lê os dados de todos os clientes.

**Mostre:** a pergunta que revela tudo, feita pela mesma conexão que o app usa:

```sql
select current_user, rolsuper, rolbypassrls from pg_roles where rolname = current_user;

--  postgres | f | t     ← o RLS não existe para esta conexão
--  app_rw   | f | f     ← agora existe
```

A correção é criar uma role só para o app, que não é dona de nada e não tem `BYPASSRLS`, com grant só nas tabelas que usa. Faltam duas peças.

A primeira: as policies dizem `to authenticated`, e a `app_rw` é outra role. Para ela, nenhuma policy vale ainda, e RLS sem policy fecha. Inclua-a, também na tabela que a policy consulta:

```sql
alter policy "membro le" on notas to authenticated, app_rw;
-- e o mesmo na policy de leitura de membros, se ela tiver RLS
```

A segunda: por essa porta não há token, então `auth.uid()` viria nulo. O servidor precisa dizer ao banco em nome de quem está consultando:

```js
await cliente.query('begin')
await cliente.query("select set_config('request.jwt.claim.sub', $1, true)", [idDoUsuario])
const { rows } = await cliente.query('select * from notas')
await cliente.query('commit')
```

O `true` quer dizer "só nesta transação". E se alguém esquecer essa linha? `auth.uid()` é nulo, nenhuma policy casa, voltam zero linhas. Esquecer passa a falhar fechado.

**Onde confunde:** "testei com `curl` e o usuário A só vê A, então está isolado". O teste provou uma porta. A outra precisa do próprio teste, com a role que roda de verdade em produção. E `FORCE ROW LEVEL SECURITY` não resolve aqui: ele segura o dono, mas não quem tem `BYPASSRLS`, e no Supabase o `postgres` é os dois. Por fim, depois da troca: zero linhas com o id certo quase sempre é a role fora do `TO`. Voltar para `postgres` "porque funcionava" é desligar a proteção.

**Se ele travar:** peça que ele procure no projeto dele a palavra `DATABASE_URL` e leia o nome que vem logo depois de `postgresql://`. Se for `postgres` (ou `postgres.` e o código do projeto), é essa a porta.

**Para ir mais fundo:**
- Um `SET` sem `LOCAL`, ou `set_config(..., false)`, dura a sessão inteira. Com um **pool** (conexões reaproveitadas entre pedidos), o próximo usuário recebe a conexão ainda com o id do anterior.
- O `idDoUsuario` vem do token verificado no servidor (4.2), nunca do corpo do pedido. Senão, a policy obedece a quem o atacante disser que é.
- A folha Multi Tenant da OWASP manda conferir `rolsuper` e `rolbypassrls` da role que de fato está no ar, não da que está escrita no repositório.
- O ASVS 8.3.3 (nível 3) pede a mesma ideia em geral: o acesso segue a permissão de quem originou o pedido, não a do serviço que está no meio.
- Para migração, `postgres` continua certo. E a chave secreta no seu servidor fura do mesmo jeito: ali, quem segura é o DAL da 5.1.

### ataque-curl

**Comece por:** "me dê cinco minutos e o endereço do seu site. O que eu consigo ler?". Percorra como o atacante percorre.

**A ideia:** nada aqui exige habilidade rara, e é por isso que funciona em escala. O atacante só repete o que o navegador já faz, tirando os pedaços que o limitavam: o filtro, depois o login, depois troca o verbo.

**Mostre:** contra o Supabase local. `$PUB` é a chave publicável, que o `supabase status` mostra.

```bash
# 1. no DevTools, aba Network, filtre por "rest/v1": a URL do projeto, a chave e os nomes das tabelas estão ali

# 2. a mesma chamada, sem o filtro da tela
curl "http://127.0.0.1:54321/rest/v1/notas?select=*" -H "apikey: $PUB"

# 3. e para escrever? alterar uma linha que não é dele
curl -X PATCH "http://127.0.0.1:54321/rest/v1/notas?id=eq.4" \
  -H "apikey: $PUB" -H "Content-Type: application/json" \
  -H "Prefer: return=representation" -d '{"texto": "mudei sem login"}'
# tabela sem RLS:  [{"id":4,"org_id":2,"texto":"mudei sem login"}]
# tabela fechada:  []  ou o erro 42501
```

Teste cada tabela em dois estados: sem login e com o login de um usuário comum. São roles diferentes, e uma pode estar aberta com a outra fechada. O cabeçalho `Prefer` está ali para o banco devolver a linha alterada: sem ele, sucesso e "não mudei nada" têm a mesma cara.

**Onde confunde:** testar só a leitura. Escrita aberta costuma ser pior: muda preço, marca pedido como pago, planta texto que outra tela ou um agente vai ler. No caso Moltbook, da 1.1, a primeira correção fechou a leitura e a escrita continuou aberta.

**Se ele travar:** faça com a tela que ele conhece. Na aba Network, botão direito no pedido, copiar como cURL, colar no terminal, apagar o filtro. Ele fez o ataque, no próprio sistema local, sem escrever nada. (Esse comando copiado leva o token dele junto: não se cola em chat.)

**Para ir mais fundo:** tabela que o site não usa também se acha. No Moltbook, a Wiz pediu nomes que não existiam, e o erro do PostgREST sugeria o nome parecido que existia. Em teste local, as versões 14.5 e 14.17 sugerem; a 16.7 não devolveu a dica. Nomes também saem do JavaScript do site e do GraphQL, quando está ligado. Esconder nome de tabela não é defesa.

## Marcos

`node .claude/scripts/trilha.js milestone 5.2 <id>`:

- `chave-publica`: ele sabe que a chave publicável identifica o app, que a chave e o token escolhem a role e que, sem servidor no meio, quem decide é o banco. *Previsão, antes:* uma confeitaria tem a tabela `encomendas` sem RLS; o site só mostra as encomendas do cliente logado porque a consulta filtra por `cliente_id`. Alguém sem login, só com o que o navegador baixou, lê as encomendas dos outros? Caça quem acha que o filtro do front é a regra.
- `papeis-e-grants`: ele separa grant de policy, lê `42501` contra resultado vazio e sabe que tabela antiga mantém grant.
- `using-x-with-check`: ele escreve uma policy por comando e sabe o que cada cláusula olha. *Aplicação:* Ana é editora em A e só leitora em B; todo membro lê as notas da organização dele, e a policy de UPDATE tem `USING` (sou editora da organização da nota) e `WITH CHECK (true)`. O que Ana consegue fazer com uma nota de A? Resposta: mudar o `org_id` e pô-la em B, onde ela não pode escrever. Caça quem acha que `USING` protege a linha que sai do UPDATE.
- `quem-fura`: ele nomeia superusuário, `BYPASSRLS`, dono e ORM como `postgres`, e a correção. *Conceito:* o `curl` como usuário A só mostra A, e o app usa Drizzle com a `DATABASE_URL` do painel; isso prova que o app isola? Caça quem testa uma porta e conclui pelas duas.
- `ataque-curl`: ele sabe achar URL, chave e tabelas no navegador, e testar leitura e escrita pelo PostgREST, sem login e com login; faz isso no laboratório.

## Caso real

Lovable, CVE-2025-48757. Conte depois do `ataque-curl`. Em março de 2025, Matt Palmer olhava as requisições de um site feito no Lovable, trocou a consulta para pedir tudo, e a tabela de usuários inteira voltou. A chave era a pública, como deve ser; faltava o RLS. Ele e um colega escreveram um script que abria a página inicial de 1.645 projetos e repetia o truque em cada chamada. Segundo eles, 303 endereços em 170 projetos, cerca de 10%, tinham RLS ausente ou mal escrito.

Em maio, voltaram ao primeiro site. Com o login de um usuário, o RLS parecia funcionar. Tiraram o cabeçalho de login, e tudo se abriu: a role passou de `authenticated` para `anon`, e para ela a porta estava aberta. O relato não mostra a regra. Só não era falta de policy com RLS ligado, porque isso fecha. Uma condição como `or auth.uid() is null` daria exatamente esse efeito: para quem não fez login, ela é sempre verdadeira. Nessa porta, um `POST` gravou um registro com `payment_status: "paid"`, sem passar pelo Stripe.

O registro oficial do CVE anota que o Lovable contesta: para ele, proteger os dados é responsabilidade de cada cliente. É o marco `plataforma` da 5.1. E não é só passado: em novembro de 2026, a Crissy Field e o jornal Handelsblatt publicaram que 24.664 sites do Lovable mandavam registros do Supabase sem login. Isso, sozinho, não é falha, dizem os autores: o dado pode ter sido feito para aparecer. Com mais algumas leituras, acharam e-mails em 7.403 desses sites (30%), e avisam que nem esse número é taxa confirmada de vazamento: o e-mail pode ser contato público ou dado de teste, e a amostra não representa todos os apps. A lição: a pergunta "o que a minha chave pública alcança?" é sua, e se responde com `curl`.

## Laboratório

**O que dá para fazer hoje.** O Balcão ainda não foi publicado, e com ele vêm o `./balcao lab 5.2` e a parte final (o componente que conecta como `postgres`). Os cinco estados, de (a) a (e), que são o coração da aula, ele faz hoje num projeto montado à mão na caixa, que já tem a Supabase CLI: o último parágrafo desta seção diz as tabelas e os grants. A PortSwigger não tem laboratório de RLS. A parte do Balcão fica para depois, sem prejuízo da aula.

Na caixa, só com as peças que esta aula usa (o download passa de 1 GB na primeira vez):

```
cd ~/oficina/kit && ./oficina parar tudo
mkdir -p ~/oficina/rls && cd ~/oficina/rls && supabase init
supabase start -x studio,realtime,storage-api,imgproxy,edge-runtime,logflare,vector,postgres-meta,mailpit
```

*Esperado:* no fim, uma tabela com a URL do banco e a chave `Publishable`. Se o `supabase init` perguntar algo, Enter aceita o padrão. O SQL entra com `psql postgresql://postgres:postgres@127.0.0.1:54322/postgres`. Se o primeiro `curl` depois de criar as tabelas vier com `PGRST205`, a API ainda não as viu: espere alguns segundos. Ana e Beto nascem pela API, porque o Studio não sobe aqui:

```
PUB=COLE_A_CHAVE_PUBLISHABLE
curl -s -X POST http://127.0.0.1:54321/auth/v1/signup -H "apikey: $PUB" \
  -H 'content-type: application/json' -d '{"email":"ana@a.test","password":"senha-do-lab"}'
```

`supabase stop`, na mesma pasta, desliga e guarda os dados.

Na oficina, com Supabase local (`supabase start`; API em `127.0.0.1:54321`, banco em `54322`) e o projeto `rls-notas`, que o kit prepara com `./balcao lab 5.2`: as tabelas `notas`, `membros` e `organizacoes`, com os grants que todo projeto antigo tem, as organizações A e B e as usuárias `ana@a.test` (de A) e `beto@b.test` (de B). Leva cerca de uma hora; combine que ele faça fora do relógio da aula. Antes de cada passo, ele diz o que espera; depois guarda o comando e a saída.

- (a) **Sem RLS.** `curl` só com a chave publicável em `notas`. *Esperado:* todas as notas, de A e de B. Se vier `42501`, falta o grant para `anon`.
- (b) **RLS ligado com `USING (true)`.** Ligue o RLS em `notas` e rode `create policy "aberta" on notas for select using (true);`, sem `to authenticated`. Repita o `curl`. *Esperado:* a mesma lista. É o ponto do passo. Se vier `[]`, a policy ficou restrita a quem fez login.
- (c) **Policies por comando**, com `auth.uid()` e `membros`. Apague antes a policy do passo (b): `drop policy "aberta" on notas;`. Escreva as novas e pegue o token de Ana (`POST /auth/v1/token?grant_type=password`) e mande em `Authorization: Bearer`. *Esperado:* Ana só vê A; sem login, `[]`. Se Ana ainda vê B, a policy frouxa continua lá: policies se somam com OU, e uma aberta basta. Agora, como Ana, faça um `POST` em `membros` que a inscreva em B. *Esperado:* funciona, e ela passa a ver B. Desfaça, ligue o RLS em `membros` com uma policy só de leitura dos próprios vínculos, e repita: recusa.
- (d) **Escrita.** Como Ana, `POST` em `notas` com o `org_id` de B. *Esperado:* 403, `new row violates row-level security policy`. Se disser `permission denied`, a recusa veio do grant, não da policy.
- (e) **A outra porta.** Um script Node com `pg` e a `DATABASE_URL` como `postgres` conta as notas. *Esperado:* todas, apesar das policies. Crie a `app_rw` (`create role app_rw login password '...'`, com grants nas tabelas), inclua-a no `TO` das policies de `notas` e de `membros` e conecte com ela. *Esperado:* sem id na transação, zero; com `set_config('request.jwt.claim.sub', <id de Ana>, true)`, só as de A. Se der zero mesmo com o id, falta a `app_rw` no `TO` de uma das duas tabelas, ou o `set_config` ficou fora da transação da consulta.

Depois, no Balcão: ache o componente que fala com o Postgres sem passar pelo PostgREST, veja com que usuário ele conecta e troque pela `app_rw` (use a que o banco do Balcão já tiver, ou crie). *Esperado:* o aviso de um pedido novo continua saindo. Se ele parar sem erro nenhum, falta a `app_rw` no `TO` de alguma policy ou o id na transação.

Ele traz os cinco estados, com comando e saída, e o resultado da consulta a `pg_roles` feita pela conexão do componente do Balcão. Passa se os cinco estão registrados, o Balcão não tem mais conexão de aplicação como `postgres` e o aviso continua saindo. Tudo contra `127.0.0.1`; o projeto de produção dele não entra hoje, e o de mais ninguém entra nunca.

Se o kit não estiver à mão, uma pasta nova com `supabase init`, `supabase start` e três tabelas pequenas criadas por SQL serve; dê os grants a `anon` e `authenticated` à mão, porque um projeto novo pode nascer sem eles. Ana e Beto se criam no Studio local (`127.0.0.1:54323`) ou com `POST /auth/v1/signup`, e `membros` recebe os ids deles.

## Para fixar

No fim, ele deveria conseguir dizer, sem olhar:

- A chave publicável diz qual app chama; quem decide o que ela alcança são os grants e as policies, no banco.
- Grant responde "pode mexer na tabela?" e falha com erro; policy responde "em quais linhas?" e falha em silêncio.
- `USING` olha a linha que existe, `WITH CHECK` olha a linha que vai ficar.
- RLS ligado não protege a conexão como `postgres`; testei uma porta, falta testar a outra.
- No meu sistema, quem conecta pela `DATABASE_URL` é ___, com a role ___.

Onde isso entra: toda migração que cria tabela leva junto, no mesmo arquivo, o RLS, as policies e os grants. E, no próximo projeto com ORM, a role do app é criada no primeiro dia, não depois do incidente.

Próxima: 5.3, Armadilhas do RLS e o Supabase além das tabelas. Gancho: hoje o RLS ligado funcionou; na próxima ele vai estar ligado e inútil, por um campo que o usuário edita, uma função que roda como dono e um canal que qualquer um assina.
