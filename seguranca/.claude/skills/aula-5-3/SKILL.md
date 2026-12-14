---
name: aula-5-3
description: Aula 5.3, Armadilhas do RLS. user_metadata, o anônimo que é authenticated, SECURITY DEFINER e views, Storage e Realtime por tenant, desempenho sem furo e o linter de segurança. Carregue apenas quando o estado indicar esta aula.
user-invocable: false
---

# Aula 5.3: Armadilhas do RLS e o Supabase além das tabelas

**Goal:** o aluno reconhece as policies que deixam o RLS ligado e inútil, separa usuário anônimo de `anon`, sabe o que passa por cima do RLS dentro do próprio banco (funções `SECURITY DEFINER`, views), protege Storage e Realtime por tenant, mantém as policies rápidas sem abrir mão delas e roda o Security Advisor sabendo o que ele não vê.

Contexto para discorrer, do seu jeito: abra com uma cena. Um sistema para óticas, feito com Supabase. O dono abre o painel: RLS ligado em todas as tabelas, uma policy em cada uma, nenhum aviso vermelho. Ele fecha o notebook tranquilo. Na mesma tarde, uma atendente lê as receitas de óculos de outra ótica, um visitante sem cadastro baixa a tabela de preços dos parceiros, e alguém de fora acompanha o chat interno ao vivo. Ninguém desligou nada. O RLS fez exatamente o que mandaram.

Na 5.2 o problema era a regra que faltava. Hoje a regra existe, e o buraco está em volta dela. São quatro perguntas, uma por marco: **quem escreve o dado que a policy lê? Quem está incluído em "logado"? O que roda no banco com o poder de outro? E o que nem é tabela?** O quinto marco é o robô que procura parte disso sozinho, e a lista do que ele não enxerga. As quatro perguntas valem em qualquer banco; os nomes é que são do Supabase.

Em sala, se o relógio apertar, as três perguntas marcadas vêm primeiro; a parada sobre lentidão e os "Para ir mais fundo" são o que sai. Fica para depois: a tabela de vínculos a fundo e o teste automático (5.4), upload e SVG (6.4), GraphQL (7.2), busca vetorial por tenant (9.8).

## Antes de começar

- **Policy e role** (5.2): a policy é uma condição que o banco confere em cada linha. Pedido sem login roda como `anon`; com o token de um usuário, como `authenticated`.
- **Claim** (3.4, 4.2): cada campo escrito dentro do JWT. O token é uma foto: foi tirada no login ou na última renovação, e não muda até a próxima.
- **Schema:** uma pasta de tabelas e funções dentro do banco. A API do Supabase publica o que está em `public`. O que está em outra pasta, como uma chamada `private`, não ganha endereço.
- **Tenant:** cada cliente que divide o mesmo sistema com os outros. No exemplo de hoje, cada ótica.

## Como explicar

### user-metadata

**Comece por:** a policy abaixo, sem dizer que há algo errado. Pergunte: "quem escreveu esse `papel` que ela lê?".

**A ideia:** uma policy só é tão confiável quanto o dado que ela consulta. O Supabase guarda dois blocos de informação sobre cada usuário, e os dois vão dentro do token:

| Campo | Quem altera | Serve para |
|---|---|---|
| `user_metadata` | **o próprio usuário** | nome de exibição, tema, idioma |
| `app_metadata` | só o servidor, com a chave secreta | papel, plano, permissão |

O nome confunde: `user_metadata` parece "dados que o sistema guarda sobre o usuário". É "dados que o usuário guarda sobre si". Escrever ali é um recurso normal, feito para a tela de perfil, e o Supabase não confere o conteúdo. Se a policy lê o papel dali, cada um escolhe o próprio papel.

**Mostre:** a atendente Ana, que trabalha na ótica A. A tabela `receitas` tem duas policies: a de membro, da 5.2, que mostra a Ana só as receitas da ótica dela, e esta, criada para o gerente da rede. Policies comuns se somam com OU: basta uma dizer sim.

```sql
create policy "gerente le tudo" on receitas for select to authenticated
using ( (select auth.jwt()) -> 'user_metadata' ->> 'papel' = 'gerente_geral' );
```

```js
// Ana, com a chave publicável do site e o próprio login
await supabase.from('receitas').select()                              // 1 receita, a da ótica A
await supabase.auth.updateUser({ data: { papel: 'gerente_geral' } })  // aceito, sem erro
await supabase.from('receitas').select()                              // ainda 1: o token é a foto antiga
await supabase.auth.refreshSession()                                  // foto nova
await supabase.from('receitas').select()                              // as receitas de todas as óticas
```

Pare na terceira linha. Nada mudou porque o token ainda era o antigo. Guarde isso: a mesma demora volta logo abaixo, do lado ruim.

Onde a regra deveria morar, do mais simples ao mais elaborado: numa **tabela** de vínculos que o usuário não altera (a `membros` da 5.2), que é o melhor caso; em `app_metadata`; ou numa claim que o servidor põe no token na hora de emiti-lo, a partir dessa tabela.

Por que a tabela é melhor? Porque a claim envelhece. Ana foi demitida às 14h e o papel saiu do `app_metadata`. O token que ela já tem continua dizendo "atendente" até ser renovado. É a história da 4.2. A policy que lê a tabela pergunta de novo a cada consulta, e às 14h01 a resposta já é outra.

**Onde confunde:** "mas está dentro do JWT, e o JWT é assinado". A assinatura prova que o Supabase emitiu aquele token. Não prova que o conteúdo é verdade: o Supabase copiou para lá, com toda a honestidade, o que Ana digitou.

**Se ele travar:** o crachá. `user_metadata` é a etiqueta "meu nome é" que você preenche com caneta na entrada do evento. `app_metadata` é o crachá que a organização imprime. Os dois ficam pendurados no mesmo cordão, e o segurança precisa saber qual ler.

**Para ir mais fundo:**
- A claim posta na emissão se chama *Custom Access Token Hook*: uma função sua que o Auth chama antes de assinar o token.
- O ASVS 8.3.2 (nível 3) pede que mudança de permissão valha na hora. Onde não dá, por causa de token autocontido, pede alerta e reversão, e avisa que isso não desfaz o que já foi lido.
- A outra policy que mente é a da 5.2: `using (true)` numa tabela que não é pública, e `with check (true)` em qualquer uma. Costuma nascer de "põe assim para testar".

### anonimos

**Comece por:** a pergunta de previsão do marco, a do carrinho. Deixe ele escolher quem lê os cupons antes de explicar.

**A ideia:** o Supabase tem um recurso chamado login anônimo. Serve para o carrinho de quem ainda não se cadastrou: o visitante ganha uma conta de verdade, com id, só que sem email nem senha. Como é uma conta, ela entra no banco com a role `authenticated`. Há então três situações, e duas têm nomes quase iguais:

| Quem | Role no banco | Tem `auth.uid()`? | `is_anonymous` no token |
|---|---|---|---|
| visitante sem sessão | `anon` | não | não há token |
| usuário **anônimo** (o do carrinho) | **`authenticated`** | sim | `true` |
| cliente cadastrado | `authenticated` | sim | `false` |

`authenticated` quer dizer "tem uma sessão", não "fez cadastro". Toda policy escrita para "quem está logado" vale para o do meio. E qualquer pessoa entra no grupo do meio com uma linha de código, quantas vezes quiser.

**Mostre:** a tabela de preços dos parceiros, pensada para clientes cadastrados.

```sql
create policy "cadastrado le" on tabela_parceiros for select to authenticated using (true);
```

```js
await supabase.auth.signInAnonymously()                // sem email, sem senha, sem nada
await supabase.from('tabela_parceiros').select()       // a tabela inteira
```

A correção é uma segunda policy, do tipo que **corta**:

```sql
create policy "so cadastrado" on tabela_parceiros as restrictive for select to authenticated
using ( (select (auth.jwt() ->> 'is_anonymous')::boolean) is false );
```

Por que `as restrictive`? Por causa do OU do marco anterior. Se a checagem do anônimo fosse mais uma policy comum, a outra continuaria dizendo sim por ela. A restritiva entra com E: além de alguma dizer sim, ela também precisa dizer.

**Onde confunde:** corrigir criando uma regra para a role `anon`. O anônimo do carrinho não é `anon`; a regra nova nunca roda para ele. E o contrário também engana: a restritiva, sozinha, não libera ninguém. Ela só tira, e precisa de uma permissiva ao lado.

**Se ele travar:** um hotel. `anon` é quem passa na calçada. O usuário anônimo é o visitante que ganhou um cartão na recepção: abre a porta do saguão, tem número, mas ninguém pediu documento. Se a regra da piscina é "precisa ter cartão", ele entra. A regra certa é "precisa ser hóspede".

**Para ir mais fundo:**
- O convidado que acabou de se cadastrar ainda tem `is_anonymous: true` no token até a renovação, e é barrado por engano. Ou o app renova a sessão logo depois do cadastro, ou a policy chama uma função que lê `is_anonymous` direto em `auth.users`.
- O limite padrão é de 30 logins anônimos por hora por IP. Cada um é uma linha em `auth.users` que ninguém apaga por você; a doc recomenda CAPTCHA.
- No Next.js, página estática pode guardar em cache os dados de um anônimo e servir a outro. Página com usuário tem de ser dinâmica.

### security-definer

**Comece por:** "existe alguma coisa dentro do banco que roda com o poder de outra pessoa?". A pergunta de conceito do marco vem depois da explicação.

**A ideia:** uma **função** no Postgres é um trecho de SQL com nome, guardado no banco. Ela pode rodar com o poder de quem?

- `SECURITY INVOKER`, o padrão: com o poder de **quem chama**. O RLS vale normalmente.
- `SECURITY DEFINER`: com o poder de **quem criou**. No Supabase, quase sempre `postgres`, que ignora todas as policies (5.2).

A segunda existe por um bom motivo: às vezes a função precisa ler algo que a pessoa não pode ler direto, como a tabela de vínculos, para responder só "sim" ou "não". Vira furo quando três coisas se juntam:

1. é `SECURITY DEFINER`;
2. está no schema `public`, e então a API dá a ela um endereço, `/rest/v1/rpc/nome_da_funcao`;
3. confia num parâmetro que quem chama escolhe.

E ninguém precisa liberar nada: função nova no Postgres já nasce podendo ser executada por todos.

**Mostre:** o RLS de `receitas` está correto. Mesmo assim:

```sql
create function public.listar_receitas(otica uuid) returns setof receitas
language sql security definer as $$
  select * from receitas where otica_id = otica;
$$;
```

```bash
# sem login, só com a chave publicável
curl -X POST "http://127.0.0.1:54321/rest/v1/rpc/listar_receitas" \
  -H "apikey: $PUB" -H "Content-Type: application/json" -d '{"otica": "<id da ótica B>"}'
# → as receitas da ótica B
```

A primeira correção é uma pergunta: **ela precisa mesmo ser `definer`?** Esta não. Trocada para `security invoker`, a mesma chamada devolve `[]`. Quando precisa, a receita tem quatro partes:

```sql
create schema if not exists private;                           -- a pasta que a API não publica

create function private.usuario_permanente() returns boolean   -- 1. fora do schema publicado
language sql stable security definer
set search_path = ''                                           -- 2. nenhum nome é procurado por conta própria
as $$ select exists (select 1 from auth.users                  -- 3. nomes completos, e quem pede é auth.uid(),
        where id = (select auth.uid()) and is_anonymous is false); $$;   --    nunca um parâmetro

revoke execute on function private.usuario_permanente() from public;     -- 4. só quem precisa executa
grant usage on schema private to authenticated;
grant execute on function private.usuario_permanente() to authenticated;
```

(É a função que resolve o convidado recém-cadastrado do marco anterior: a policy restritiva passa a ser `using ( (select private.usuario_permanente()) )`.)

O item 2, em uma frase: `search_path` é a lista de pastas em que o banco procura um nome solto, e, com ela vazia e os nomes completos, ninguém faz a função ler a tabela errada.

**A view tem o mesmo problema.** View é uma consulta salva com nome de tabela. Ela roda com o poder de quem a criou, e por isso mostra todas as linhas, mesmo sobre uma tabela bem protegida. A correção é uma opção, do Postgres 15 em diante:

```sql
create view public.receitas_recentes with (security_invoker = true) as
  select id, otica_id, paciente from public.receitas;
```

**Uma parada sobre lentidão,** porque é ela que faz gente boa abrir o furo. Com a tabela grande, a policy pesa, e alguém "resolve" trocando para a chave secreta. São dois ajustes de uma linha. Medido num Supabase local, com 100 mil linhas das quais 20 são do usuário:

| Policy | Tempo |
|---|---|
| `auth.uid() = user_id` (a função roda em cada linha) | 144 ms |
| `(select auth.uid()) = user_id` (roda uma vez por consulta) | 12 ms |
| a mesma, com índice em `user_id` | menos de 1 ms |

**Onde confunde:** "o RLS da tabela protege o que a função lê". O RLS pergunta quem está lendo, e dentro da função quem lê é o dono. E "tirei o acesso de `anon`, está fechado": a permissão vinha também de `PUBLIC`, o grupo de que todos fazem parte. Em `public`, no Supabase, tire dos três: `from public, anon, authenticated`.

**Se ele travar:** o balcão da farmácia. Você não pode entrar no depósito; o atendente pode. Se ele entrega qualquer caixa que você pedir pelo número, a tranca do depósito não serviu para nada. `SECURITY DEFINER` é o atendente, e a pergunta é se ele confere quem está pedindo.

**Para ir mais fundo:**
- Como é o desvio do `search_path`: a função diz só `receitas` e não fixa a lista; quem chama faz o nome cair numa tabela **dele**, e a função a usa com o poder do dono. Para isso, o atacante precisa rodar SQL próprio, por exemplo para criar uma tabela temporária. Pela API, isso não se faz; por uma conexão direta ou uma injeção (6.1), sim. Feche assim mesmo: custa uma linha.
- View materializada guarda o resultado pronto e não aceita RLS nem `security_invoker`. Tire o `select` dela das roles da API.
- O `pgmq` é uma extensão que guarda filas de mensagens dentro do Postgres. A fila não é exposta por padrão. Se alguém a publica pela API, cada tabela de fila precisa de RLS.
- Função `definer` dentro da policy também resolve recursão, quando a policy de uma tabela lê outra que lê a primeira. É assim que a 5.4 vai usar.

### realtime-e-storage

**Comece por:** "seu sistema guarda dado fora das tabelas?". Foto, PDF de exame, mensagem ao vivo. Pergunte o que protege cada um.

**A ideia:** o Supabase reaproveita o RLS para arquivos e para canais. O arquivo enviado vira uma linha na tabela `storage.objects`; a entrada num canal é conferida contra a tabela `realtime.messages`. Quem sabe escrever policy já sabe proteger os dois. O que muda é que cada um tem um **modo público, que nem consulta a policy**.

**Arquivos.** Ficam em *buckets*, que são pastas-raiz. Bucket privado: nada se lê nem se envia até uma policy deixar. Bucket público: qualquer pessoa que tenha o endereço do arquivo baixa, sem login, **sejam quais forem as policies**. "Público" ali não é "os meus usuários"; é a internet. O desenho por tenant é um bucket privado com uma pasta por ótica, e a policy confere a primeira pasta do caminho.

**Canais.** O Realtime Broadcast leva mensagens ao vivo de um navegador a outro, por um canal com nome. No modo padrão, quem tem a chave publicável e sabe o nome entra e ouve. O nome não é segredo: aparece no tráfego do próprio site. Para fechar são três peças, e faltando uma não fecha: a policy, o cliente pedindo `private: true`, e o acesso público desligado na configuração do Realtime.

**Mostre:** as policies, todas com a mesma pergunta dentro.

```sql
-- arquivo: exames/<id da ótica>/laudo.pdf
create policy "membro le a pasta da otica" on storage.objects for select to authenticated
using ( bucket_id = 'exames' and (storage.foldername(name))[1] in
  (select otica_id::text from public.membros where user_id = (select auth.uid())) );

-- canal: otica:<id da ótica>
create policy "membro entra no canal" on realtime.messages for select to authenticated
using ( extension = 'broadcast' and (select realtime.topic()) in
  (select 'otica:' || otica_id from public.membros where user_id = (select auth.uid())) );
```

A do canal só deixa **ouvir**. Mandar do navegador é outra operação, e pede uma segunda policy, de INSERT:

```sql
create policy "membro manda no canal" on realtime.messages for insert to authenticated
with check ( extension = 'broadcast' and (select realtime.topic()) in
  (select 'otica:' || otica_id from public.membros where user_id = (select auth.uid())) );
```

Sem ela o chat fica mudo, e sem aviso: Ana entra no canal privado, o `send` responde `ok`, e a mensagem não chega a ninguém. As três peças fecham o canal; esta faz o chat continuar funcionando depois de fechado.

O resultado, pedido a pedido:

```
Ana (ótica A)  baixa  exames/<A>/laudo.pdf              → ok
Ana            baixa  exames/<B>/laudo.pdf              → Object not found
Ana            canal  otica:<B>, private: true          → CHANNEL_ERROR: You do not have permissions to read...
estranho, só com a chave publicável, canal otica:<B>    → entra, e ouve tudo o que for mandado sem private: true
o mesmo, com o acesso público desligado                 → CHANNEL_ERROR: This project only allows private channels
```

A quarta linha é a armadilha. Com o mesmo nome existem dois canais, o público e o privado, e a mensagem de um não passa para o outro. A policy só vigia o privado. Basta um ponto do código, um serviço antigo ou uma tela nova, esquecer o `private: true`, e aquela mensagem sai pelo canal que qualquer um ouve, sem erro nenhum. Com o acesso público desligado, o esquecimento vira erro na hora.

**Onde confunde:** "pus RLS na tabela de mensagens, o chat está protegido". A tabela guarda o histórico. A mensagem ao vivo do Broadcast vai por outro caminho. E "o bucket é público, mas tem policy": num bucket público, a policy ainda manda em listar e enviar, não em baixar.

**Se ele travar:** um armário com porta de vidro e uma caixa de vidro na calçada. No armário (bucket privado), você precisa da chave. Na caixa da calçada (público), a etiqueta "só funcionários" não impede ninguém.

**Para ir mais fundo:**
- **URL assinada** é um endereço com prazo que dá acesso a um arquivo privado. A policy é conferida quando o endereço é criado; depois, quem tiver o link entra até vencer. Prazo curto, e nada de guardar o link.
- A permissão no canal é calculada ao entrar e fica guardada até o token vencer ou um novo chegar. Quem perdeu o acesso continua ouvindo até lá (4.2).
- O Presence, o recurso que mostra quem está online, passa pela mesma tabela com outro rótulo. Uma policy com `extension = 'broadcast'` não vale para ele: precisa de `'presence'`, também uma para ver e outra para aparecer.
- Edge Function é uma função sua que roda nos servidores do Supabase, com endereço próprio. Ela confere um JWT por padrão. Com `verify_jwt = false`, necessário para webhook, ela é rota pública e precisa conferir sozinha: assinatura, segredo ou sessão.
- A extensão `pg_graphql`, quando ligada, oferece em `/graphql/v1` outra porta para as mesmas tabelas, com os mesmos grants e policies. Desde a versão 1.6.0 ela não entrega o mapa do schema por padrão; projeto antigo pode ter a versão de antes. Se não usa, desligue. Se usa, limite profundidade e custo das consultas (ASVS 4.3.1; a fundo na 7.2).

### linter

**Comece por:** "dá para um programa achar tudo isso sozinho?". Parte.

**A ideia:** quase toda armadilha de hoje deixa marca na estrutura do banco. Dá para perguntar ao Postgres: que policies citam `user_metadata`? Que views não têm `security_invoker`? O **splinter**, do Supabase, é um conjunto dessas perguntas em SQL. Cada uma se chama *lint*. No painel do Supabase ele aparece como Security Advisor; na linha de comando, `supabase db advisors --type security`.

Ele lê a forma da regra. Não sabe o que o seu negócio quis dizer.

**Mostre:** o que saiu, rodando no sistema da ótica com todos os furos dentro (CLI 3.6.0, dez/2026).

```
ERROR  rls_references_user_metadata   receitas, policy "gerente le tudo"
ERROR  security_definer_view          receitas_recentes
WARN   function_search_path_mutable   listar_receitas
```

Agora o que **não** saiu:

- `tabela_parceiros`, com `using (true)`, lida por qualquer anônimo. O lint de policy sempre verdadeira só olha escrita; em leitura ele ignora, porque tabela pública de propósito é comum.
- O canal do chat aberto. O lint olha o schema, e isso é configuração.
- E uma surpresa: basta fixar o `search_path` de `listar_receitas`, e o comando não aponta mais nada sobre ela. A função continua entregando as receitas de todas as óticas. O lint que pega esse caso existe no splinter e no painel, mas não vem nessa versão do CLI.

A conclusão não é "não use". É a coisa mais barata desta aula, e roda a cada mudança de schema. Só que verde quer dizer "nenhuma das formas conhecidas de erro", não "ninguém lê o que não deve". Para isso é preciso um teste que tente. É a 5.4.

**Onde confunde:** tratar o lint como ordem a cumprir. Em `function_search_path_mutable`, fixar o `search_path` apaga o aviso e deixa o furo. Leia cada um como pergunta: "o que alguém faria com isto?".

**Se ele travar:** o corretor ortográfico. Acha "excessão", e aceita sem piscar uma frase bem escrita que diz a coisa errada.

**Para ir mais fundo:** os lints desta aula, com o número usado na doc.

| Lint | O que acha | No CLI 3.6.0? |
|---|---|---|
| `0013_rls_disabled_in_public` | tabela publicada sem RLS | sim |
| `0015_rls_references_user_metadata` | policy que lê o campo do usuário | sim |
| `0010_security_definer_view` | view com o poder do dono | sim |
| `0011_function_search_path_mutable` | função sem `search_path` fixo | sim |
| `0016_materialized_view_in_api` | view materializada publicada | sim |
| `0019_insecure_queue_exposed_in_api` | fila do `pgmq` publicada sem RLS | sim |
| `0024`, policy sempre verdadeira | `true` em INSERT, UPDATE ou DELETE | sim |
| `0025_public_bucket_allows_listing` | bucket público que deixa listar os arquivos | não |
| `0028` e `0029` | função `definer` que `anon` ou `authenticated` executa | não |
| `0012_auth_allow_anonymous_sign_ins` | login anônimo ligado (INFO) | só no painel |

Para rodar os que faltam no banco local, use o arquivo `splinter.sql` do repositório, pelo `psql`. O `supabase db advisors` tem sucessor anunciado, o `supabase issues`, que chama ERROR de `critical` e WARN de `warning`; no nosso teste com a 3.6.0, os dois apontaram a mesma coisa.

## Marcos

`node .claude/scripts/trilha.js milestone 5.3 <id>`:

- `user-metadata`: ele nunca autoriza por `user_metadata`, sabe onde a regra mora e que claim envelhece. *Aplicação:* uma escola de idiomas guarda `plano: "pro"` em `user_metadata`, e a policy das aulas premium lê esse campo do JWT; o que um aluno do plano grátis faz, só com o próprio login? Caça quem acha que metadado do usuário é dado do servidor.
- `anonimos`: ele separa usuário anônimo de `anon` e protege com policy restritiva. *Previsão, antes:* o carrinho usa login anônimo, e a tabela `cupons_vip` tem `for select to authenticated using (true)`, pensada para cliente cadastrado; quem lê os cupons? Caça quem acha que `authenticated` quer dizer cadastrado.
- `security-definer`: ele sabe que função e view podem rodar como dono e a receita de cada uma. *Conceito:* a função `buscar_pedidos(loja uuid)`, `security definer` em `public`, filtra pelo parâmetro, e o RLS de `pedidos` está perfeito; quem lê pedidos de qualquer loja, e por onde? Caça quem acha que o RLS da tabela vale dentro da função.
- `realtime-e-storage`: ele fecha bucket e canal por tenant, sabe o que bucket público e canal público significam, e que ouvir e mandar num canal são duas policies.
- `linter`: ele lê cada lint como armadilha e diz ao menos duas coisas que ficam de fora; roda o advisor no laboratório.

## Caso real

Tea, julho de 2025. Conte depois de `realtime-e-storage`. É um aplicativo de segurança para mulheres, em que elas trocam informação sobre homens com quem vão sair. Para entrar, no começo, era preciso mandar uma selfie e a foto de um documento. O sistema mudou de casa, e o bucket antigo, do Firebase, ficou para trás sem proteção. Dentro dele, cerca de 72 mil imagens de antes de fevereiro de 2024; umas 13 mil eram as selfies e os documentos. Muitas fotos traziam a localização gravada no arquivo. Dias depois, a 404 Media confirmou uma segunda exposição, com mais de um milhão de mensagens diretas.

Foi exatamente isso: arquivo é dado, e bucket sem regra é tabela sem RLS. Duas lições extras. A migração que "terminou" deixou a casa velha aberta. E a empresa parou de pedir documento em 2023, mas guardou os que já tinha: o dado que você não precisava mais ter é o que mais dói vazar. Muita gente culpou o "vibe coding"; o Simon Willison lembra que esse código é anterior a ele.

## Laboratório

**O que dá para fazer hoje.** A parte do Balcão ainda não foi publicada, e a PortSwigger não tem laboratório de Supabase. O que vale hoje é o sistema da ótica, no fim desta seção, montado na caixa, que já tem a Supabase CLI: ele põe os trechos errados da aula um a um, vê o linter acusar (ou não) com o comando do passo 1, e corrige. Com o Docker Desktop, o Studio (`54323`) não abre no navegador do computador: crie a Ana por `POST /auth/v1/signup`, com o `curl` da 5.2, dentro da caixa. Caçar as falhas num app que ele não escreveu fica para depois, sem prejuízo da aula.

Na oficina, no Balcão, com o login anônimo ligado para o carrinho (é assim que ele vem). De uma hora a uma hora e meia. Você dá a classe e a funcionalidade, nunca o lugar. Tudo contra o Balcão local.

1. Na pasta do Balcão, rode `supabase db advisors --type security --level info` e guarde a saída. Depois o `splinter.sql` que o kit traz, com `psql`. *Esperado:* ERROR para a policy que lê `user_metadata` e para a view, WARN para a função; na segunda saída, avisos a mais. Se não sair nada, confira na linha `Target:` qual banco ele leu.
2. Explore o que o linter apontou. Como atendente, promova-se a admin por um campo que você mesmo edita. Como usuário de outra loja, chame pela API a view e a função marcadas. *Esperado:* dado de outra loja nos três casos. Se a promoção não fizer efeito, faltou renovar a sessão.
3. Explore o que ele não apontou. Num script Node, com `signInAnonymously()` e a chave publicável, leia o que só cliente cadastrado deveria ver. No DevTools, ache no tráfego do chat o nome do canal; de outro script, entre no canal de outra loja e mande uma mensagem como alguém de lá. *Esperado:* a tabela volta inteira e a mensagem chega ao script. Se não chegar, confira o nome do canal, letra por letra.
4. Corrija tudo: papel por tabela ou `app_metadata`; `security_invoker` na view; função `invoker`, ou fora do schema exposto, com `search_path = ''`, checagem de vínculo e sem `EXECUTE` para `PUBLIC`; bucket privado com pasta por loja; policy restritiva com `is_anonymous`; canal privado com as duas policies por vínculo (ouvir e mandar) e acesso público desligado. *Esperado:* a atendente continua lendo os pedidos da própria loja, e o chat da própria loja continua mandando e recebendo. Se ela parou de ler, a correção negou demais. Se ela entra no canal e ninguém recebe o que ela manda, falta a policy de INSERT.
5. Rode os dois linters e as explorações de novo. *Esperado:* nenhum ERROR nem WARN de segurança, e nenhuma exploração funciona. O `splinter.sql` traz também avisos de desempenho; a coluna `categories` separa uns dos outros. INFO pode ficar, com o motivo escrito; o do login anônimo é um deles. Se o `psql` imprimir antes `SET LOCAL can only be used in transaction blocks`, ignore.

Desligar o acesso público do canal: no Supabase hospedado é a opção "Allow public access", nas configurações do Realtime. Na pilha local não há botão. Na CLI 3.6.0, funciona pelo banco, como `supabase_admin`: `update _realtime.tenants set private_only = true;`. Não vale na hora: espere até um minuto e teste com uma conexão nova, senão o furo parece continuar aberto. Volta ao padrão quando o Realtime reinicia.

Ele traz as duas saídas do linter (antes e depois) e as explorações antes e depois. Passa se nenhum ERROR ou WARN de segurança sobra, as explorações deixam de funcionar e ele diz qual achado o linter não pegou, e por quê. `./balcao conferir 5.3` confirma de fora.

**Sem o Balcão à mão,** monte o sistema da ótica numa pasta nova. Rode `supabase init`, ligue o login anônimo no arquivo de configuração (`enable_anonymous_sign_ins`), crie uma migração com `supabase migration new oticas`, cole o bloco abaixo nela e rode `supabase start`. A 5.4 usa estas mesmas tabelas.

```sql
create table oticas (id uuid primary key default gen_random_uuid(), nome text);
create table membros (
  otica_id uuid references oticas, user_id uuid references auth.users, papel text,
  primary key (otica_id, user_id));
create table receitas (
  id bigint generated always as identity primary key,
  otica_id uuid references oticas, paciente text,
  grau text);                                      -- text: o teste da 5.4 compara como texto
create table tabela_parceiros (id int primary key, preco numeric);

alter table oticas enable row level security;
alter table membros enable row level security;
alter table receitas enable row level security;
alter table tabela_parceiros enable row level security;

grant select on oticas, membros, receitas, tabela_parceiros to anon, authenticated;
grant insert, update, delete on receitas to authenticated;

-- as policies de leitura da 5.2
create policy "le os proprios vinculos" on membros for select to authenticated
  using ( user_id = (select auth.uid()) );
create policy "membro le" on receitas for select to authenticated
  using ( otica_id in (select otica_id from membros where user_id = (select auth.uid())) );

insert into storage.buckets (id, name, public) values ('exames', 'exames', false);   -- privado

insert into oticas (nome) values ('Ótica A'), ('Ótica B');
insert into receitas (otica_id, paciente, grau)
  select id, 'Cliente da ' || nome, '-2.00' from oticas;
insert into tabela_parceiros values (1, 49.90), (2, 89.90);
```

Ana se cria no Studio local (`127.0.0.1:54323`), e o id dela entra em `membros`, ligado à Ótica A. Depois, os trechos da aula entram um a um, primeiro o errado, depois o certo. *Esperado:* com as tabelas recém-criadas, Ana lê uma receita, e o visitante sem login recebe `[]`. Se Ana também recebe `[]`, falta a linha dela em `membros`.

## Para fixar

No fim, ele deveria conseguir dizer, sem olhar:

- A policy vale tanto quanto o dado que ela lê; `user_metadata` quem escreve é o usuário.
- `authenticated` quer dizer "tem sessão", não "tem cadastro".
- Função `SECURITY DEFINER` e view comum leem com o poder do dono; dentro delas o RLS da tabela não vale.
- Bucket público e canal público não consultam policy nenhuma.
- Linter verde quer dizer que não há erro de forma conhecida; no meu sistema, o que ele não veria é ___.

Onde isso entra: no próximo projeto com Supabase, todo `security definer` que o agente escrever recebe três perguntas (precisa ser? está em `public`? quem confere quem pede?), e o advisor roda antes de todo deploy que mexe no schema.

Próxima: 5.4, Multi-tenant e isolamento provado. Gancho: hoje cada furo foi achado à mão; na próxima, uma suíte que tenta ler, escrever e apagar dados da outra loja em toda tabela, pelas duas portas, e quebra no dia em que alguém tirar uma policy.
