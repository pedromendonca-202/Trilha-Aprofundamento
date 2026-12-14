---
name: aula-5-4
description: Aula 5.4, Multi-tenant e isolamento provado. Silo, pool e ponte pelo olhar de quem ataca, como o tenant chega na policy, os vazamentos fora do banco e a suíte pgTAP de dois tenants que roda pelas duas portas e no CI. Carregue apenas quando o estado indicar esta aula.
user-invocable: false
---

# Aula 5.4: Multi-tenant e isolamento provado

**Goal:** o aluno sabe o que cada modelo de isolamento muda para quem ataca, faz o tenant chegar na policy por membership verificada, fecha os vazamentos que acontecem depois que o dado sai do banco (cache, job, storage, busca vetorial, log, canal) e prova o isolamento com uma suíte pgTAP que tenta ler, escrever e apagar dados de outro tenant em toda tabela, pelo PostgREST e pela conexão direta, e que quebra quando alguém tira uma policy.

Contexto para discorrer, do seu jeito: abra com a pergunta que um cliente grande faz antes de assinar: "outras empresas usam este mesmo sistema. Como você me garante que elas não veem os meus dados?". Peça que ele responda como responderia hoje. Quase sempre sai uma destas: "cada um tem o seu login", "eu testei", "tem RLS". Nenhuma é garantia; são três jeitos de dizer "acho que sim". E há um problema a mais: mesmo que fosse verdade na segunda-feira, na terça o agente cria uma tabela nova.

Hoje ele aprende a responder de outro jeito: "a cada mudança, um robô entra como o seu concorrente e tenta ler, alterar e apagar os seus dados, em toda tabela, por todos os caminhos. Se conseguir, a mudança não vai ao ar". O caminho até lá: onde fica a parede entre os clientes, como o banco sabe de que cliente você é, por onde o dado escapa depois de sair do banco, e então o teste, que é o coração da aula. Reserve metade do tempo para os dois últimos marcos; `modelos-isolamento` cabe em cinco minutos, mais a pergunta.

A aula usa o sistema das óticas da 5.3. Fica para depois: custo e operação de cada modelo (Arquitetura 6.1; se ele fez, fique só no ataque), permissão por relação e motor de permissão (Arquitetura 6.2), busca vetorial por tenant (9.8), CI endurecido (8.6 e 15.1).

## Antes de começar

- **Tenant:** um cliente do sistema, com os dados separados dos outros. Aqui, cada ótica.
- **As duas portas** (5.2): o navegador entra pelo PostgREST como `authenticated`. O servidor entra pela conexão direta, e ali deve ser a `app_rw`, que não é dona de nada e não tem `BYPASSRLS`.
- **Função `SECURITY DEFINER`** (5.3): roda com o poder de quem a criou. Perigosa quando obedece a um parâmetro, útil quando só responde sobre `auth.uid()`.
- **Transação:** um grupo de comandos entre `begin` e o fim. Se o fim é `rollback`, o banco desfaz tudo, como se nada tivesse acontecido.

## Como explicar

### modelos-isolamento

**Comece por:** três jeitos de guardar a papelada de vários clientes: um prédio para cada um, um andar para cada um, ou um arquivo só com uma etiqueta em cada folha. "Onde você tentaria entrar em cada caso?"

**A ideia:** todo sistema com vários clientes tem uma parede entre eles, e há três lugares para ela.

| Modelo | Como é | Onde está a parede |
|---|---|---|
| **Silo** | um banco por cliente | na senha de cada banco |
| **Ponte** | um banco, um schema (pasta) por cliente | nas permissões de cada schema |
| **Pool** | as mesmas tabelas, com `tenant_id` em cada linha | na policy de cada tabela |

Quem ataca procura a parede. No **pool**, basta uma tabela esquecida, e ela abre todos os clientes de uma vez; por isso o teste tem de cobrir todas. No **silo**, esquecer uma policy já não mistura clientes. Só que agora alguma coisa escolhe em que banco cada pedido cai, e nem tudo foi separado: cache, fila, painel de suporte e backup costumam continuar únicos. A parede não ficou mais alta; mudou de lugar.

Quase todo sistema feito com Supabase é pool, e o resto da aula trata dele.

**Mostre:**

```
pool    pedido ──► banco único ──► policy ──► linhas da ótica A
                                   ▲ esqueceu em UMA tabela: todas as óticas, naquela tabela

silo    pedido ──► quem escolhe o banco? ──► banco da ótica A
                   ▲ o atacante vai aqui     cache, fila, suporte, backup: ainda um só
```

**Onde confunde:** ler a tabela como um ranking de segurança. Cada modelo tem um ponto fraco diferente, e o teste precisa bater nele: no pool, tabela por tabela; no silo, quem escolhe o banco e tudo o que ainda é compartilhado.

**Se ele travar:** volte ao prédio. Com um prédio por cliente, ninguém acha uma folha trocada no arquivo. Mas se o porteiro manda cada um para o prédio que a pessoa disser, a separação acabou na portaria.

**Para ir mais fundo:** na ponte, o ponto fraco são os grants e o `search_path`: um nome solto que cai na pasta errada lê o cliente errado. Existe ainda o híbrido, com os clientes grandes em silo e os outros no pool; aí são duas paredes para testar. A folha Multi Tenant da OWASP descreve a fronteira de cada um.

### membership

**Comece por:** o pedido abaixo. "Ana trabalha na ótica A. O que o servidor deveria fazer com isto?"

```http
GET /api/receitas HTTP/1.1
X-Tenant-ID: <id da ótica B>
Cookie: sessao=<login da Ana>
```

**A ideia:** o pedido traz duas informações, e só uma merece confiança. O **login** foi conferido: é a Ana. O **id da ótica** é texto que ela escreveu. Isso vale para cabeçalho, corpo, endereço e subdomínio.

O id não é inútil: quem trabalha em duas óticas precisa dizer em qual está agora. Ele é um **seletor**, o dedo apontando. Quem diz se pode é uma tabela que o usuário não altera, a de **membership**: quem pertence a qual tenant, e com que papel. Sempre a mesma pergunta: esta pessoa, conferida pelo login, tem uma linha ligada a este tenant?

O papel mora nessa linha, e não no usuário. Ana é dona em A e atendente em B. Se `papel = 'dono'` estivesse no cadastro dela, ela seria dona em todo lugar.

**Mostre:** a tabela e a função que as policies usam. O bloco conta com o schema `private` (5.3) e a role `app_rw` (5.2). Quem não a tem cria antes, com `create role app_rw login password '...'`; sem isso, sai `role "app_rw" does not exist`.

```
membros:  otica_id | user_id | papel
          A        | ana     | dono
          B        | ana     | atendente
```

```sql
create schema if not exists private;

create function private.minhas_oticas(papel_exigido text default null) returns setof uuid
language sql stable security definer set search_path = '' as $$
  select otica_id from public.membros
  where user_id = (select auth.uid())
    and (papel_exigido is null or papel = papel_exigido);
$$;
revoke execute on function private.minhas_oticas(text) from public;
grant usage on schema private to authenticated, app_rw;
grant execute on function private.minhas_oticas(text) to authenticated, app_rw;

create policy "membro le" on receitas for select to authenticated, app_rw
  using ( otica_id in (select private.minhas_oticas()) );
create policy "dono apaga" on receitas for delete to authenticated, app_rw
  using ( otica_id in (select private.minhas_oticas('dono')) );
```

Leia com ele: a função não recebe usuário nem ótica. Recebe no máximo o papel, que só estreita a resposta. Por isso ela pode ser `definer` sem virar furo: tudo o que ela conta é sobre quem pergunta. E a regra "quem é membro" fica num lugar só, em vez de copiada em quarenta policies.

**Onde confunde:** "validei que o `otica_id` existe e é um UUID". Isso prova que a ótica existe, não que é a dele.

**Se ele travar:** "para qual andar?", pergunta o elevador. Você aperta o 7. Apertar escolhe; quem abre a porta do 7 é o crachá.

**Para ir mais fundo:**
- O tenant também pode vir numa claim do JWT. É mais rápido, e envelhece (5.3): quem saiu da ótica continua nela até o token renovar. Com a tabela, vale na hora.
- A tabela `membros` é a que mais precisa de regra. Se alguém pode inserir uma linha nela, inscreve-se onde quiser, e todas as outras policies passam a dizer sim. Escrita ali é só do servidor, ou do dono daquele tenant.
- O basejump, um projeto aberto de multi-tenant em Supabase, usa `has_role_on_account(account_id, role)`, que responde sim ou não para uma conta. O próprio código avisa que, em consulta grande, isso é lento, porque roda linha a linha; melhor é a que devolve o conjunto de contas, como a nossa. Note também que as funções dele usam `search_path = public`. A 5.3 pediu vazio: o que muda?

### fora-do-banco

**Comece por:** "o banco entregou só as linhas certas. Para onde elas vão depois?". Peça que ele siga o dado no sistema dele.

**A ideia:** o RLS vigia a porta do banco. Quando a linha sai, ele não a acompanha. Cada lugar onde o dado para depois precisa saber de quem ele é, e ninguém põe isso ali por você.

| Onde o dado para | Como vaza | O que fecha |
|---|---|---|
| **Cache** | uma chave única guarda o resultado de um e entrega a outro | o tenant na chave de tudo que varia por tenant, e conferir a permissão antes de ler |
| **Job** (tarefa em segundo plano) | roda com a chave secreta, que ignora as policies | o próprio job filtra o tenant, sempre |
| **Arquivo** | bucket público, ou pasta que ninguém confere | bucket privado, com a pasta na policy (5.3) |
| **Busca vetorial** | "os trechos mais parecidos", de todos os clientes | RLS na tabela de embeddings e filtro na consulta (9.8) |
| **Log e painel de suporte** | mostram dado de todos a quem só precisava de um | registrar o id, não o dado; painel com permissão própria |
| **Canal ao vivo** | quem sabe o nome entra | canal privado com policy (5.3) |

**Mostre:** o job, que é o mais esquecido, porque não tem tela nem usuário.

```js
// admin = cliente com a chave secreta. Nenhuma policy vale aqui.

// ERRADO: acredita no que veio escrito na mensagem, e esquece o filtro
const { paraQuem } = tarefa
const { data } = await admin.from('receitas').select('paciente, grau')
await enviarEmail(paraQuem, resumo(data))                 // todas as óticas, num email só
```

```js
// CERTO: a tarefa foi gravada por um código que conferiu o vínculo, e o filtro é explícito
const { data } = await admin.from('receitas').select('paciente, grau').eq('otica_id', tarefa.otica_id)
await enviarEmail(await emailDoDono(tarefa.otica_id), resumo(data))
```

Por que desconfiar de `paraQuem` e aceitar `otica_id`, se os dois vêm da mesma tarefa? O que decide é **quem consegue escrever na fila**. No código certo, só o servidor grava a tarefa, depois de conferir que a pessoa é daquela ótica, e o endereço do email sai do banco. Se o usuário pudesse gravar a tarefa, `otica_id` voltaria a ser só um seletor, e o job teria de conferir o vínculo ele mesmo.

No código errado não há nada estranho à vista. Com o cliente do usuário, aquela mesma consulta sem filtro seria inofensiva: o RLS cortaria. É a troca da chave que a torna um vazamento.

**Onde confunde:** "o RLS está ligado, então posso esquecer o filtro". Vale enquanto quem consulta obedece ao RLS. O filtro explícito segura quando a chave é outra, e ainda deixa a consulta mais rápida.

**Se ele travar:** o cofre do banco e o troco. O cofre é ótimo. Se o caixa deixa todos os envelopes no mesmo balcão, sem nome, a qualidade do cofre não ajuda.

**Para ir mais fundo:**
- Tarefa que fica horas na fila pode rodar depois que a pessoa perdeu o acesso. Se a ação é sensível, o job confere o vínculo de novo na hora de executar.
- A chave do cache leva tudo o que muda a resposta: tenant, e também papel, idioma ou plano, se mudarem.
- Vazamento entre clientes em busca vetorial está na lista da OWASP para LLM (LLM08 na edição de 2025, LLM09 na de 2026).

### pgtap

**Comece por:** a pergunta de previsão do marco. É contraintuitiva, e a resposta dele mostra por onde entrar.

**A ideia:** um teste de isolamento é uma invasão encenada, que o banco repete quando você mandar. O **pgTAP** é uma extensão do Postgres para escrever teste em SQL, e o `supabase test db` roda os arquivos da pasta `supabase/tests/`. Cada arquivo monta um cenário com dois clientes, finge ser um deles, tenta o proibido e desfaz tudo com `rollback`. O banco sai como entrou.

Antes de escrever, é preciso saber que cara tem um "não". São duas:

| O que ela tenta em B | O que acontece | Como se prova |
|---|---|---|
| criar uma linha, ou empurrar uma dela para lá | erro `42501` | `throws_ok` |
| ler, alterar ou apagar | **nenhum erro**, zero linhas | `is_empty`, e depois conferir que a linha de B continua como era |

E só o "não" não basta. Uma regra quebrada, que nega tudo a todo mundo, também passa em todos os testes de "não". Por isso toda suíte tem o **controle positivo**: Ana lê e altera o que é dela. Um lado prova que a parede existe; o outro, que há gente morando dentro.

**Mostre:** um arquivo inteiro, que roda como está (`supabase/tests/receitas.sql`).

```sql
begin;
select plan(7);                                    -- quantas provas vêm a seguir

-- cenário: duas óticas, uma receita em cada, Ana é dona da A
insert into auth.users (id, email) values ('11111111-1111-1111-1111-111111111111', 'ana@teste.test');
insert into oticas (id, nome) values
  ('aaaaaaaa-1111-0000-0000-000000000000', 'A'), ('bbbbbbbb-1111-0000-0000-000000000000', 'B');
insert into membros (otica_id, user_id, papel) values
  ('aaaaaaaa-1111-0000-0000-000000000000', '11111111-1111-1111-1111-111111111111', 'dono');
insert into receitas (otica_id, paciente, grau) values
  ('aaaaaaaa-1111-0000-0000-000000000000', 'Paciente A', '-1.25'),
  ('bbbbbbbb-1111-0000-0000-000000000000', 'Paciente B', '-3.00');

-- daqui em diante, sou a Ana
set local role authenticated;
set local request.jwt.claim.sub = '11111111-1111-1111-1111-111111111111';

-- o que ela PODE
select results_eq($$select grau from receitas where paciente = 'Paciente A'$$,
  array['-1.25'], 'lê a receita de A');
select results_eq($$update receitas set grau = '-1.50' where paciente = 'Paciente A' returning grau$$,
  array['-1.50'], 'altera a receita de A');

-- o que ela NÃO pode
select is_empty($$select 1 from receitas where paciente = 'Paciente B'$$, 'não lê B');
select throws_ok($$insert into receitas (otica_id, paciente, grau)
    values ('bbbbbbbb-1111-0000-0000-000000000000', 'X', '0')$$, '42501', null, 'não cria em B');
select is_empty($$update receitas set grau = '0' where paciente = 'Paciente B' returning 1$$, 'não altera B');
select is_empty($$delete from receitas where paciente = 'Paciente B' returning 1$$, 'não apaga B');

-- e a linha de B continua lá, como estava
reset role;
select results_eq($$select grau from receitas where paciente = 'Paciente B'$$,
  array['-3.00'], 'a receita de B está intacta');

select * from finish();
rollback;
```

Leia em quatro pedaços: cenário, "sou a Ana", pode, não pode. O `returning` nas escritas é o que mostra se alguma linha foi tocada.

Falta uma coisa, e é a que mais escapa: **este arquivo testa `receitas`. E a tabela que o agente criar amanhã?** Quem esquece o RLS numa tabela nova também esquece de pô-la no teste. Por isso a lista não pode sair da memória de ninguém. Sai do **catálogo**, as tabelas em que o Postgres descreve a si mesmo:

```sql
select is_empty(
  $$select relname from pg_class
    where relnamespace = 'public'::regnamespace and relkind in ('r', 'p') and not relrowsecurity$$,
  'toda tabela de public tem RLS');
```

No mesmo arquivo, uma segunda prova compara o catálogo com uma lista escrita à mão, em que cada tabela é "do tenant", "compartilhada" ou "interna":

```sql
select is_empty(
  $$select relname from pg_class
    where relnamespace = 'public'::regnamespace and relkind in ('r', 'p')
      and relname not in (select tabela from (values
        ('oticas', 'do tenant'), ('membros', 'do tenant'), ('receitas', 'do tenant'),
        ('tabela_parceiros', 'compartilhada')) as lista(tabela, tipo))$$,
  'toda tabela de public está classificada');
```

Crie uma tabela `cupons` e rode: a suíte cai e diz o nome, `Unexpected records: (cupons)`. Alguém é obrigado a decidir. As duas provas entram num arquivo com a mesma moldura do anterior: `begin`, `plan`, `finish`, `rollback`.

**Onde confunde:** usar `lives_ok` ("rodou sem erro") para provar que Ana consegue alterar. Um `update` que não encontra linha nenhuma também roda sem erro. Prove com `returning` e o valor.

**Se ele travar:** testar a fechadura da porta. Girar a maçaneta sem chave e ver que não abre é metade. Se a chave certa também não abre, você não tem uma porta segura; tem uma porta emperrada.

**Para ir mais fundo:**
- O pacote `supabase-test-helpers`, do basejump, encurta o cenário: `tests.create_supabase_user('ana')` e `tests.authenticate_as('ana')`. Uma pegadinha, vista rodando a 0.0.6: o `tests.rls_enabled('public')` conta view como tabela sem RLS, e falha se houver qualquer view em `public`; a consulta acima não tem esse problema.
- Nos dois jeitos de fingir ser a Ana, o do arquivo acima e o do pacote, ela sai sem a claim `is_anonymous`. A policy restritiva da 5.3, na versão que lê a claim, pergunta se ela é falsa, recebe vazio e barra a Ana. O cenário precisa dizer as duas coisas, com a linha que está no passo 3 do laboratório. A versão que lê `auth.users` por função não tem esse problema.
- Storage e Realtime também se testam em SQL. Para arquivo, `select` e `insert` em `storage.objects`; `delete` por SQL o Storage recusa para todo mundo, então não prova nada. Para canal, ponha uma linha em `realtime.messages`, diga o canal com `set local realtime.topic = 'otica:<B>'` e, como Ana, confira que o `select` volta vazio. É o que o Realtime faz quando alguém entra.
- Além de ler e escrever, teste o empurrão da 5.2: `update receitas set otica_id = '<B>'` precisa dar `42501`.

### teste-no-ci

**Comece por:** "a suíte está verde. Como você sabe que ela ficaria vermelha?".

**A ideia:** são três passos para o teste virar garantia.

**Um: as duas portas.** O arquivo acima entrou como `authenticated`, que é a porta do navegador. O mesmo arquivo, com `set local role app_rw`, prova a do servidor. E o arquivo de cobertura ganha duas provas sobre a própria role, que não pode ignorar o RLS nem ser dona de tabela:

```sql
select is_empty(
  $$select rolname from pg_roles where rolname = 'app_rw' and (rolsuper or rolbypassrls)$$,
  'app_rw obedece ao RLS');
select is_empty(
  $$select tablename from pg_tables where tableowner = 'app_rw'$$, 'app_rw não é dona de tabela');
```

**Dois: o teste do teste.** Um alarme que nunca tocou pode estar sem pilha. Sabote de propósito e veja o que acende.

**Três: ninguém precisa lembrar.** A suíte roda sozinha a cada mudança proposta, num serviço de CI (integração contínua: um computador que executa os testes quando alguém abre um pull request ou envia código). Só que rodar não é barrar. No GitHub, um teste que falha mostra um X vermelho, e o botão de merge continua funcionando. Para virar trava, é preciso ir à proteção do branch `main` e marcar o job `banco` como *required status check*, uma checagem obrigatória. Aí, sim: vermelho, não entra.

**Mostre:** as sabotagens, com o que aconteceu quando rodamos.

| Sabotagem | Provas que caem | O que isso diz |
|---|---|---|
| uma policy a mais, `for all ... using (true)` | as de "não" | o teste enxerga vazamento |
| apagar a policy de leitura | as de "pode" | o teste enxerga sistema quebrado |
| trocar `app_rw` por `postgres` | as de "não", na segunda porta | o teste enxerga a conexão errada |
| criar uma tabela sem RLS | a do catálogo | o teste enxerga o esquecimento |
| apagar a policy de exclusão | **nenhuma: continua verde** | falta provar que a dona apaga o que é dela |

A última linha é o motivo do exercício. O arquivo parecia completo, e ninguém veria o buraco lendo.

```yaml
# .github/workflows/isolamento.yml
name: isolamento
on:
  pull_request:
  push:
    branches: [main]        # pega também quem envia direto, sem pull request
permissions:
  contents: read
jobs:
  banco:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@3d3c42e5aac5ba805825da76410c181273ba90b1   # v7.0.1
      - uses: supabase/setup-cli@689adcfb80d947100a1eab127289b97d1fb07b13 # v3.2.0
        with:
          version: 3.6.0          # fixada, a mesma da oficina
      - run: supabase db start    # sobe o banco e aplica as migrações do repositório
      - run: supabase db advisors --type security --level warn --fail-on warn
      - run: supabase test db
```

**Onde confunde:** dois enganos. "O CI está vermelho, então não foi ao ar": só se a checagem for obrigatória. E achar que apagar uma policy prova a proteção. Sem policy, o banco nega tudo; os testes de "não" continuam verdes, e quem cai são os de "pode". Para ver se a suíte enxerga um **vazamento**, abra a porta: acrescente uma regra `using (true)`. As duas sabotagens testam metades diferentes.

**Se ele travar:** simulado de incêndio. Você não espera o fogo para saber se a sirene funciona. Acende a fumaça de propósito, num dia calmo, e conta quantas salas ouviram.

**Para ir mais fundo:**
- A proteção de branch tem dois limites. Repositório privado no plano gratuito do GitHub não a tem: só repositório público ou plano pago. E, por padrão, ela não vale para quem administra o repositório, que é o caso de quem trabalha sozinho; a opção *Do not allow bypassing the above settings* inclui o administrador.
- Para a suíte poder vestir a `app_rw`, o usuário que roda os testes precisa de licença. São as duas permissões do passo 1 do laboratório. Sem a primeira, sai `permission denied to set role`; sem a segunda, `function results_eq(...) does not exist`.
- O advisor roda **antes** da suíte. Os helpers do basejump deixam no banco funções sem `search_path` fixo, e o linter reclama delas.
- O código comprido depois do `@` é o commit exato da action. O porquê é da 8.6.
- A OWASP pede mais um teste: dois clientes, um depois do outro, na mesma conexão reaproveitada, para provar que o segundo não herda o id do primeiro (5.2). Esse não cabe no pgTAP; é um script pelo pool do app.

## Marcos

`node .claude/scripts/trilha.js milestone 5.4 <id>`:

- `modelos-isolamento`: ele diz o que silo, ponte e pool mudam para quem ataca e para o que o teste prova. *Conceito:* um sistema de gestão de academias dá um banco por academia, escolhido pelo subdomínio; onde o atacante procura agora, e o que o teste precisa provar? Caça quem acha que banco separado dispensa teste.
- `membership`: ele faz o tenant vir de membership verificada, com papel por tenant, e trata id vindo do cliente como seletor.
- `fora-do-banco`: ele acha o vazamento depois do banco. *Aplicação:* o painel de uma rede de lavanderias guarda por 60 segundos o resultado de `resumoDoDia()` na chave `"resumo-dia"`; o que vê a segunda lavanderia que abre o painel nesse minuto? Caça quem acha que o RLS protege o que já saiu do banco.
- `pgtap`: ele lê e escreve a suíte com negação, controle positivo e cobertura tirada do catálogo. *Previsão, antes:* a suíte só tem negações (ler B dá vazio, escrever em B dá erro) e alguém troca as policies por `USING (false)`, que nega tudo; ela passa? Caça quem acha que negar prova isolamento.
- `teste-no-ci`: ele sabe por que a suíte roda pelas duas portas, que sabotagem derruba qual metade, onde ela entra no CI e por que só barra se a checagem for obrigatória. No laboratório ela falha de verdade e fica num workflow.

## Caso real

Opcional; conte depois de `fora-do-banco`, se ele trabalha com agentes. Em 2025, a empresa de segurança Casco olhou os agentes de IA do lote de primavera da Y Combinator que estavam abertos ao público. Eram 16. Invadiu 7, cada um em até 30 minutos. Na palestra do Rene Brandel, o primeiro problema comum da lista não tem nada de IA: um usuário alcançando dado de outro, trocando um identificador. É a 5.1. A lição: o agente é mais uma porta para o mesmo dado. Se a permissão mora no prompt ou na tela, e não embaixo, ele passa por cima dela como qualquer outro cliente.

## Laboratório

**O que dá para fazer hoje.** A parte do Balcão ainda não foi publicada, mas os seis passos valem hoje com o sistema das óticas da 5.3, na caixa: o último parágrafo desta seção diz o que pôr nele, e onde o texto fala em `./balcao resetar` use `supabase db reset`. Fazer o mesmo no Balcão, com mais tabelas, fica para depois, sem prejuízo da aula.

Na oficina, no Balcão, com as correções das aulas 5.1 a 5.3 aplicadas (quem pulou roda `./balcao aplicar 5.1`, depois `5.2` e `5.3`). De uma hora e meia a duas. Ele pode escrever com o agente da oficina, mas antes de cada `supabase test db` diz a você o que espera ver.

1. **Preparo.** Crie `supabase/tests/000-preparo.sql`, o primeiro a rodar, por ordem alfabética:

   ```sql
   grant app_rw to postgres;                     -- quem roda os testes pode vestir a app_rw
   grant usage on schema extensions to app_rw;   -- e a app_rw enxerga as funções do pgTAP

   begin;
   select plan(1);
   select pass('preparo feito');                 -- todo arquivo da pasta precisa de ao menos uma prova
   select * from finish();
   rollback;
   ```

   Se quiser os helpers, ponha o conteúdo que o kit traz antes do `begin` (a instalação pela internet não funciona dentro da caixa). *Esperado:* `supabase test db` roda e passa. Se sair `No plan found`, faltou a prova. Se sair `role "app_rw" does not exist`, falta criar a role da 5.2.
2. **Cobertura.** Escreva o teste do catálogo: toda tabela de `public` tem RLS e está classificada. *Esperado:* ele falha na primeira vez e lista as tabelas que faltam classificar. Essa lista é o mapa do resto do laboratório.
3. **Tabela por tabela.** Para cada uma que é da loja, como usuário de A: o que ele pode e o que não pode em B, nas quatro operações. Some um arquivo na pasta de B e a entrada no canal de B. *Esperado:* verde. Se um teste de "pode" voltar vazio numa tabela com a policy restritiva da 5.3, falta a claim no cenário: troque a linha do `request.jwt.claim.sub` por esta.

   ```sql
   set local request.jwt.claims = '{"sub": "<id da Ana>", "is_anonymous": false}';
   ```

   Se não for isso, confira se a matriz da 5.1 diz mesmo que aquele papel pode.
4. **A outra porta.** Repita como `app_rw`, com o id do usuário na transação, e prove que ela não tem `BYPASSRLS` nem é dona de nada. *Esperado:* verde nas tabelas que o worker usa; nas outras, `42501` por falta de grant, que também é um "não" e deve estar escrito como tal. Se sair `permission denied to set role`, faltou o `grant app_rw to postgres` do passo 1.
5. **Sabote, uma coisa por vez,** direto no banco local, e desfaça com `./balcao resetar` (sem o Balcão, `supabase db reset`). Ele recria o banco a partir das migrações, então correção feita só no banco some junto: antes de sabotar, confira que as suas estão em migração. As sabotagens: uma policy `using (true)` a mais; uma policy apagada; `app_rw` trocada por `postgres`. *Esperado:* vermelho nas três. Se alguma ficar verde, você achou um teste que falta. Escreva e repita.
6. **CI.** Escreva `.github/workflows/isolamento.yml` com as versões fixadas. O banco do CI nasce só das migrações: a `app_rw` precisa estar numa delas, criada sem senha (`create role app_rw login;`), porque senha não vai para o repositório. Rodar no GitHub é fora da caixa, no repositório dele. Lá, ligue a trava: rode o workflow uma vez, para o GitHub conhecer o job; depois, na proteção da `main`, exija o check `banco` e marque *Do not allow bypassing the above settings*. *Esperado:* um pull request com uma policy sabotada fica com o merge bloqueado. Se o botão continuar liberado, o check não está como obrigatório. Em repositório privado no plano gratuito a trava não existe: ele anota isso como limite ou testa num repositório público só com as óticas.

Ele traz as saídas: a verde, e as três vermelhas com o nome da prova que caiu. Passa se `supabase test db` passa com as policies corretas e falha quando ele remove uma policy ou troca a role por `postgres`. `./balcao conferir 5.4` confirma de fora.

Sem o Balcão à mão, vale com o sistema das óticas num `supabase init` vazio: as tabelas do fim do laboratório da 5.3, a função e as policies do marco `membership` (mais as de criar e alterar, que ele escreve), os grants de `receitas` para a `app_rw` e o arquivo de teste desta aula. A `membro le` da 5.3 tem o mesmo nome da nova: antes, `drop policy "membro le" on receitas;`.

## Para fixar

No fim, ele deveria conseguir dizer, sem olhar:

- Todo modelo tem uma parede; o teste bate na parede que o meu modelo tem.
- O id do tenant que vem do cliente só aponta; quem autoriza é a linha na tabela de membership.
- O RLS não acompanha o dado depois que ele sai: cache, job, arquivo e log precisam saber de quem ele é.
- Teste só de negação passa num sistema que nega tudo; preciso provar também o que pode.
- Uma suíte que eu nunca vi vermelha não prova nada, e uma que não é obrigatória no merge não barra nada. No meu sistema, a primeira tabela que eu testaria é ___.

Onde isso entra: quando um cliente perguntar "como você garante?", a resposta é mostrar a suíte. E toda migração que cria tabela traz, no mesmo pull request, a linha dela na classificação e o teste.

Próxima: Q5, Quiz do Módulo 5. Gancho: o módulo inteiro em cenários, sem nomes para decorar; depois dele, o P5 leva a suíte para o sistema dele.
