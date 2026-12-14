---
name: aula-13-1
description: Aula 13.1, Logs, auditoria, alertas e iscas. O que registrar e o que nunca registrar (nem pôr na URL), a trilha de auditoria que o atacante não apaga, poucos alertas que pegam os ataques da própria trilha e a linha-isca que denuncia a exfiltração (A09:2025). Carregue apenas quando o estado indicar esta aula.
user-invocable: false
---

# Aula 13.1: Logs, auditoria, alertas e iscas

**Goal:** o aluno decide quais eventos de segurança o sistema dele registra e com que campos, tira segredo e dado pessoal do log e da URL, monta uma trilha de auditoria só de inserção com cópia fora da conta, escreve no máximo cinco alertas com dono, planta uma isca no banco e prova, no Balcão, que os ataques que ele mesmo fez na trilha agora disparam alerta.

Contexto para discorrer, do seu jeito: abra com uma conta. Desde o módulo 2, ele testou senhas em série no Balcão, leu pedido de outra loja, entrou no banco sem passar pela tela. Pergunte quantos desses ataques alguém teria notado se o sistema fosse de verdade. A resposta honesta é nenhum. Nada quebrou, nenhuma tela ficou vermelha, e o dono da loja continuou vendendo. É assim que a maioria das invasões se parece por dentro: um dia comum.

Até aqui a trilha fechou portas. Este módulo parte da ideia de que alguma vai ficar aberta, e troca a pergunta: quando entrarem, quanto tempo até você saber, e o que vai sobrar para contar o que houve? Não perceber o ataque está na lista da OWASP com nome próprio, A09:2025, *Security Logging and Alerting Failures*. O fio de hoje: o que anotar, o que nunca anotar, como impedir que o invasor rasgue a anotação, como ser acordado só quando vale a pena e como deixar uma armadilha que ninguém honesto pisa.

Sala e oficina; o laboratório leva mais de uma hora, combine fora do relógio. Se o tempo apertar, deixe de fora os "Para ir mais fundo". Fica para depois: o que fazer quando o alerta toca (13.2), backup (13.3), o nome das pessoas na auditoria quando elas pedem exclusão (14.2). Operar painéis e coleta de logs é da trilha de Infraestrutura.

## Antes de começar

- **Requisição e URL** (2.1): o pedido do navegador é texto. O que vem depois do `?` no endereço, a *query*, faz parte desse texto, e passa por vários computadores até chegar ao código dele.
- **Os ataques de repetição** (4.1 e 5.1): testar senhas em série, na mesma conta ou em muitas; e trocar o ID na rota para ler o que é de outro (IDOR).
- **Role e dono da tabela** (5.2): no Postgres, cada conexão entra como uma role, e cada role tem permissões. A chave secreta entra como `service_role`; o dono da tabela, em geral `postgres`, manda nela.
- **Canarytoken** (10.1): credencial falsa que só existe para ser roubada. O uso dela avisa.

## Como explicar

### o-que-logar

**Comece por:** uma ligação. "Minha conta de administrador criou um usuário que eu não conheço, ontem à noite. Quem foi?" Pergunte que linha, em que lugar, responderia isso no sistema dele hoje.

**A ideia:** quase todo app já escreve log, e quase todo esse log serve para achar defeito: "erro ao salvar", uma pilha de chamadas, um tempo de resposta. Log de segurança responde outra pergunta: **quem fez o quê**. Cada evento é uma frase completa, com cinco partes: quem, o quê, quando (em UTC, para as fontes se encaixarem), de onde e com que resultado. Se falta uma, a frase não serve. "Papel alterado" sem quem é fofoca.

Duas partes costumam ser esquecidas. O **resultado**, porque a tentativa que falhou é a que conta o ataque: dez acessos negados seguidos são alguém experimentando números. E o **ID de requisição**, um código sorteado na entrada do pedido e repetido em toda linha que ele gera; é o barbante que amarra o que o app, o banco e a plataforma anotaram sobre o mesmo clique.

**Mostre:** a noite da ligação, em quatro linhas.

```
quando (UTC)  quem        ação          alvo          resultado  ip            requisição
02:11:04      -           login         conta 88      falha      203.0.113.9   r-7f1
02:11:06      conta 88    login         conta 88      ok         203.0.113.9   r-7f3
02:13:40      conta 88    trocar_papel  conta 412     ok         203.0.113.9   r-80c
02:14:02      conta 412   exportar      clientes      ok         203.0.113.9   r-81a
```

Deixe ele contar a história. Alguém entrou como 88, deu poder à 412 e saiu com a lista de clientes por ela, do mesmo endereço. Nenhuma dessas linhas é um erro do programa; por isso nenhuma delas estaria no log de depuração.

Agora a lista do que vira evento. Não é para decorar; agrupe por pergunta:

- **Quem entrou?** Login e falha de login, MFA, recuperação de senha.
- **Quem ganhou poder?** Mudança de papel, de plano, de permissão; qualquer ação de administrador.
- **Quem foi barrado?** Acesso negado, limite estourado.
- **O que saiu ou custou?** Exportação em massa, uso de chave, gasto de crédito de IA, cada chamada de ferramenta do agente com os argumentos.
- **O que falhou?** Exceção inesperada e controle de segurança que não rodou (6.7).

Falta saber onde isso fica. O sistema dele já tem quatro ou cinco cadernos, cada um com a sua validade:

| Caderno | O que só ele sabe | Quanto dura |
|---|---|---|
| eventos do seu código | a ação no vocabulário do negócio | o que você decidir |
| Supabase: API, Postgres, Auth | o pedido que foi direto ao banco, sem passar pelo seu código | 1 dia no Free, 7 no Pro, 28 no Team |
| Vercel: log de execução | o pedido que chegou à plataforma | 1 hora no Hobby, 1 dia no Pro |
| GitHub | quem mexeu na conta e no código | 90 dias na conta, 180 na organização |
| provedor de LLM | quanto cada chave gastou | varia; confira no painel dele |

A última coluna é a que assusta. Se o ataque foi na sexta e a ligação é na segunda, no plano gratuito não há mais o que ler.

**Onde confunde:** "o Supabase já registra tudo". Ele registra, por pouco tempo e no vocabulário dele: vê um `PATCH` numa tabela, não vê "promoveu a atendente a administradora". O contrário também engana: se a tela de login chama o Supabase direto do navegador, o código dele não vê nenhum login. Aí, ou o login passa por uma rota dele (4.1), ou a fonte é o log do Auth.

**Se ele travar:** o livro da portaria de um prédio. Nome, hora, apartamento e se subiu ou foi barrado. Ninguém anota a cor da camisa, e ninguém anota só "entrou gente".

**Para ir mais fundo:** no Auth, a trilha só vai para a tabela `auth.audit_log_entries` se a opção estiver ligada, e o campo de IP vem vazio na maioria dos logins, saídas e renovações. O IP de uma sessão aberta está em `auth.sessions`; o seu próprio evento resolve gravando o dele. Na tela de logs do Supabase, resultado vazio não prova que o usuário não fez nada: pode ser o filtro, o tipo de log ou o prazo. A falha de login não tem "quem", só a conta tentada. Se a conta não existe, guarde um HMAC do que foi digitado (3.1), nunca o texto: muita gente digita a senha no campo do email.

### o-que-nao-logar

**Comece por:** a pergunta de previsão do marco, a da clínica. Deixe ele listar os lugares antes de você mostrar.

**A ideia:** log é uma cópia do que passou, e costuma ser a cópia mais mal guardada: pode durar anos, vai para outro fornecedor, e quase todo mundo do time consegue ler. Se uma senha passou por ali, ela vazou para o log. Se um CPF passou, aquele arquivo virou um banco de dados pessoais (**PII**, na sigla em inglês). Nunca entram: senha, token, cookie, chave, string de conexão, conversa de cliente com a IA, CPF inteiro.

Como garantir? Há dois jeitos de escrever um logger. O primeiro grava tudo e risca o que é proibido; funciona até alguém inventar um cabeçalho novo que não está na lista de riscar. O segundo só grava o que está escrito na lista de entrada; o que ninguém previu fica de fora. Prefira sempre o segundo. Essa limpeza, chamada **redação**, acontece na origem, antes de a linha sair do programa, porque depois já há cópias.

**Mostre:**

```js
// grava o que chegou: o cookie de sessão vai junto
console.log(JSON.stringify({ url: req.url, cabecalhos: Object.fromEntries(req.headers) }))

// só entra o que está escrito aqui
console.log(JSON.stringify({
  quando: new Date().toISOString(),
  requisicao: id,
  metodo: req.method,
  rota: new URL(req.url).pathname,      // sem a query
  status,
}))
```

O segundo logger está certo, e ainda assim o CPF da clínica vazou, porque o código dele não é o único que escreve. Siga a URL:

```
GET /pacientes?cpf=111.444.777-35
 ├─ log do seu código .............. limpo
 ├─ log de acesso da plataforma .... CPF (ela grava a URL que recebeu)
 ├─ log do proxy na frente do app .. CPF (Nginx, Cloudflare)
 ├─ histórico do navegador ......... CPF, no computador da recepção
 └─ cabeçalho Referer .............. CPF, no próximo pedido para a mesma origem
```

Daí a regra: dado sensível nunca vai na URL. A busca passa a ser um `POST` com o CPF no corpo, que esses registros não costumam guardar.

**Onde confunde:** "está em HTTPS, então a URL é secreta". O HTTPS protege o caminho: quem só repassa os pacotes não vê a URL. Quem está nas pontas, o navegador, a plataforma e o proxy que abre o HTTPS para ela, lê tudo. E "então não guardo log nenhum, por causa da LGPD". Há uma lei que obriga a guardar um pedaço. O Marco Civil (art. 15) manda a empresa que oferece um site ou app com fins econômicos guardar por 6 meses, sob sigilo, o registro de acesso: data, hora e IP. Só isso. O resto segue a LGPD: guarda-se enquanto houver um motivo. É leitura de lei; o caso concreto vai para o jurídico.

**Se ele travar:** pergunte onde ele já colou um link por engano. O link vai para o chat, para o histórico, para o print. Tudo o que está no link viaja com ele.

**Para ir mais fundo:** o `Referer` é o cabeçalho com que o navegador conta de que página veio o pedido. O padrão atual (`strict-origin-when-cross-origin`) manda a URL inteira, com query, para a mesma origem, e só a origem para as outras; um subdomínio seu já é outra origem. Uma página pode afrouxar isso com `Referrer-Policy`. Cuidado também com o caminho: `/pacientes/11144477735` tem o mesmo defeito, sem `?` nenhum.

### trilha-imutavel

**Comece por:** "você invadiu o sistema e sabe que tudo foi anotado. Qual é a sua próxima ação?". Apagar. Então a pergunta do projeto é: com o que ele tem na mão, ele consegue?

**A ideia:** uma **trilha de auditoria** é o registro de quem fez o quê que nem quem fez consegue alterar. Ela se monta em três camadas, e cada uma para um atacante mais forte.

1. **O app não pode mexer.** A tabela aceita linha nova e recusa mudança. O app só precisa inserir, então só recebe permissão de inserir. Quem roubou a chave secreta do app herda exatamente isso.
2. **Nem por engano o dono mexe.** Um *trigger*, código que o banco roda antes da operação, devolve erro para quem tentar alterar, apagar ou esvaziar.
3. **Uma cópia sai da casa.** O dono da tabela pode desligar o trigger e devolver a permissão a si mesmo. Contra quem tem a senha do `postgres`, nada dentro daquele banco resiste. Por isso cada evento também vai, enquanto acontece, para outro lugar, com uma credencial que a produção não tem. Esse envio contínuo se chama **log drain**.

**Mostre:**

```sql
create table audit_log (
  id         bigint generated always as identity primary key,
  criado_em  timestamptz not null default now(),
  quem       text,
  acao       text not null,
  alvo       text,
  resultado  text not null,
  ip         inet,
  requisicao text
);
alter table audit_log enable row level security;

-- camada 1: as roles do app só inserem
revoke all on audit_log from anon, authenticated, service_role, app_rw;
grant insert on audit_log to service_role, app_rw;
create policy "app registra" on audit_log for insert to app_rw with check (true);

-- camada 2: alterar, apagar e esvaziar dão erro
create function recusa_mudanca() returns trigger language plpgsql as $$
begin
  raise exception 'audit_log só aceita inserção';
end $$;
create trigger sem_alterar  before update or delete on audit_log
  for each row execute function recusa_mudanca();
create trigger sem_esvaziar before truncate on audit_log
  for each statement execute function recusa_mudanca();
```

```
com a chave secreta, pela API   DELETE em audit_log       → permission denied for table audit_log
como dono, postgres             delete from audit_log;    → audit_log só aceita inserção
como dono, decidido             alter table audit_log disable trigger user;
                                delete from audit_log;    → apagou tudo
```

A terceira linha é a razão da camada 3. Pergunte por que há dois triggers: `TRUNCATE` esvazia a tabela sem passar linha por linha e não dispara o trigger de `DELETE`. É a porta que quase todo mundo esquece.

**Onde confunde:** achar que "não apaga" quer dizer "não mente". Com a chave secreta dá para **inserir** linhas falsas e encher a trilha de barulho. Quem desmente é a comparação com os outros cadernos: uma linha forjada traz um ID de requisição que a plataforma nunca viu.

**Se ele travar:** cofre boca de lobo, o dos caixas de loja. Todo funcionário enfia o envelope pela fenda; ninguém pesca de volta. O gerente tem a chave, e por isso uma cópia do recibo vai para a matriz.

**Para ir mais fundo:** existe também o ataque de escrever *dentro* da linha (injeção em log, CWE-117). Se o log é texto corrido e o atacante põe uma quebra de linha no campo do email, ele cria uma linha inteira com cara de verdadeira. Log estruturado em JSON resolve, porque o codificador escreve a quebra como `\n` dentro do valor. O log drain existe no Supabase e na Vercel a partir do Pro; o dos eventos da conta, na Vercel, só no Enterprise. O **pgaudit**, extensão do Postgres, anota a consulta feita direto no banco, sem passar pelo app. Use escopo estreito, uma role e uma tabela: ele escreve muito, e a documentação do Supabase avisa que registrar as linhas devolvidas expõe valores sensíveis no log.

### alertas

**Comece por:** "você recebe 40 avisos por dia do seu sistema. O que faz com o de número 41?". Todo mundo já silenciou um grupo.

**A ideia:** log que ninguém lê só serve depois do estrago. O alerta é a regra que lê por você. A vontade é criar muitos, e aí mora o problema: ataque é raro e uso normal é enorme. Uma regra que erra pouquíssimo, aplicada ao uso normal inteiro, produz uma montanha de aviso falso.

**Mostre:** a conta do livro de segurança de Berkeley. A regra acusa por engano 1 pedido honesto em cada mil. Parece ótima. Há 5 ataques por dia.

```
1.000 pedidos por dia        →       1 alarme falso para 5 ataques      → dá para olhar todos
10.000.000 pedidos por dia   →  10.000 alarmes falsos para 5 ataques    → ninguém olha nenhum
```

A regra é a mesma nos dois casos. O que mudou foi o tamanho do uso normal. Isso se chama **taxa-base**, e é por isso que a meta é ter **no máximo cinco** alertas. Cada um precisa passar em três perguntas: quem recebe, o que essa pessoa faz em seguida (o roteiro é a 13.2) e se um dia comum o dispararia.

Candidatos para um SaaS pequeno, e o ataque da trilha que cada um vê:

- muitas contas falhando do mesmo IP, ou muitas falhas e depois um sucesso na mesma conta (4.1);
- acesso negado em série, do mesmo usuário (5.1);
- administrador novo, ou uma policy de RLS alterada (5.2);
- gasto de LLM fora do padrão;
- login de administrador vindo de um país novo.

Um deles, escrito como consulta sobre a `audit_log`:

```sql
-- o décimo acesso negado do mesmo usuário em 5 minutos
create view alerta_negados_em_serie with (security_invoker = true) as
select quem, criado_em as quando, acao, alvo
from (
  select *, count(*) over (
    partition by quem order by criado_em
    range between interval '5 minutes' preceding and current row) as negados
  from audit_log where resultado = 'negado' and quem is not null
) t
where negados = 10;
```

Leia de dentro para fora. Para cada negação, a consulta conta quantas o mesmo usuário teve nos cinco minutos anteriores, e mostra a que completou dez. O `quem is not null` evita que todos os anônimos juntos virem um suspeito só. E o `security_invoker`, na primeira linha, faz a view respeitar a permissão de quem pergunta: sem isso, ela lê como dona e abre a auditoria pela API (5.3).

Uma tarefa agendada dentro do banco, que roda como o dono, lê a view e manda a mensagem. A chave secreta não serve para isso, porque ela só insere. A regra fala "dez em cinco minutos" porque gente clica num link velho uma vez; quem erra dez vezes seguidas está contando IDs.

**Onde confunde:** diante do barulho, a reação é subir o número: de 5 falhas para 50. O barulho acaba, e o ataque também some do radar, porque o atacante erra menos que isso. Alerta barulhento se conserta acrescentando **contexto** (de onde veio, se aquilo já aconteceu naquela conta), não esticando o limite.

**Se ele travar:** alarme de carro. Toca com caminhão, com chuva, com gato, e ninguém mais olha pela janela. O problema não é o volume.

**Para ir mais fundo:** conte a negação que o seu código registrou, não o status HTTP: a 5.1 manda responder 404 para não confirmar que o pedido existe, e 404 comum não é ataque. E lembre que o RLS nega em silêncio, devolvendo lista vazia, sem evento nenhum; quem registra é a função que esperava uma linha e não achou. O **Sigma** é um formato aberto para escrever detecções uma vez e traduzir para cada ferramenta; basta saber que o acervo existe.

### iscas

**Comece por:** "existe algum dado no seu banco que, se alguém ler, é com certeza curiosidade indevida?". Hoje não. Dá para criar um.

**A ideia:** os alertas do marco anterior tentam separar o estranho do normal, e por isso erram. A isca inverte: ela é um dado que **nenhum uso normal toca**. A OWASP, na própria A09, recomenda isso com o nome de *honeytoken* e diz que quase não dá falso positivo. Na 10.1 a isca era uma credencial; aqui é uma linha no banco. Um cliente inventado, arquivado, que nenhuma tela mostra. Ninguém pesquisa por ele, ninguém vende para ele. Se ele aparece numa resposta, alguém puxou a tabela inteira.

Só que o banco não avisa sozinho quando uma linha é lida: no Postgres não existe trigger de leitura. Alguém precisa conferir, e **o lugar da conferência decide o que ela enxerga**.

**Mostre:** a mesma isca, três caminhos.

```
isca: cliente "Marina Teste Duarte", arquivada, email único criado no Canarytokens

pela tela ou rota do app ─► função que busca clientes ─► confere os IDs ─► ALERTA
direto, com a chave secreta ─────────────► banco ─► ninguém conferiu    ─► silêncio
                                              └─ com pgaudit na tabela  ─► uma linha no log do Postgres
a base foi vendida, alguém escreve para a lista ─► email da Marina      ─► ALERTA, lá de fora
```

O "confere os IDs" do primeiro caminho são três linhas, e terminam gravando um evento:

```js
// dentro da função que busca clientes, logo depois da consulta
if (linhas.some((c) => c.id === process.env.ISCA_ID)) {
  await registrar({ quem, acao: 'leu_isca', alvo: 'clientes', resultado: 'ok', ip, requisicao })
}
```

`registrar` é a função dele que insere na `audit_log`. O alerta é uma view que mostra as linhas com `acao = 'leu_isca'`; sem esse evento gravado, ela fica vazia para sempre.

O terceiro caminho é o mais barato e o mais teimoso. O Canarytokens gera um endereço de email que avisa quando recebe mensagem. Não importa por onde a base saiu: quem usa a lista escreve para a Marina.

**Onde confunde:** "a isca tocou, é invasão". Ela prova que alguém leu a lista toda, não que foi um ladrão. Se a exportação da loja inclui arquivados, a dona também a dispara quando faz a planilha do contador. Como isso é raro, a primeira pergunta é barata: "foi você?". E o contrário: isca quieta não prova que ninguém leu; prova que ninguém passou pelo ponto vigiado.

**Se ele travar:** o dono da livraria que põe no caixa uma nota marcada. Ela não impede o furto; mostra em que bolso o dinheiro foi parar.

**Para ir mais fundo:** deixe a isca plausível e anote em algum lugar fora do sistema que ela é falsa, ou alguém do time vai "limpar o cadastro de teste". Exclua-a das contas de faturamento e dos envios em massa, senão o seu próprio email de promoção dispara o alarme.

## Marcos

`node .claude/scripts/trilha.js milestone 13.1 <id>`:

- `o-que-logar`: ele lista os eventos de segurança do sistema dele, com quem, o quê, quando, de onde e resultado, e sabe onde cada camada guarda e por quanto tempo.
- `o-que-nao-logar`: ele tira segredo e dado pessoal do log por lista do que entra, e nada sensível vai na URL. *Previsão, antes:* uma clínica de estética de Goiânia busca pacientes por `?cpf=`, e o logger dela grava só método, rota sem query e status. Onde o CPF continua registrado? Caça quem acha que o log é só o que o código dele escreve.
- `trilha-imutavel`: ele monta a auditoria só de inserção e sabe por que ela precisa de cópia fora da conta. *Conceito:* você revogou UPDATE, DELETE e TRUNCATE das roles do app e pôs os triggers. Quem roubou a chave secreta apaga o rastro? E quem tem a senha do `postgres`? Boa resposta: o primeiro não apaga, mas insere linha falsa; o segundo desliga o trigger e apaga, e só a cópia de fora conta a história. Caça quem acha que REVOKE e trigger valem contra o dono da tabela.
- `alertas`: ele escreve poucos alertas, com dono, limite e roteiro. *Aplicação:* uma loja de roupas de Recife liga "5 falhas seguidas de sucesso na mesma conta"; na primeira semana toca 40 vezes, todas de clientes que erraram a senha. O que muda na regra? Boa resposta: acrescenta contexto, por exemplo só avisar quando o sucesso vem de um IP ou aparelho de onde aquela conta nunca entrou, ou quando o mesmo IP falhou em várias contas. Caça quem resolve subindo o limite até o alerta não pegar mais nada.
- `iscas`: ele planta a isca onde só leitura em massa alcança e sabe o que cada ponto de checagem enxerga.

## Caso real

Okta, setembro e outubro de 2023. A história começa na 2.2: alguém entrou no sistema de suporte com uma conta de serviço, e a via mais provável, segundo a empresa, foi a senha salva na conta Google pessoal de um funcionário. O acesso durou de 28 de setembro a 17 de outubro, e saíram arquivos com tokens de sessão de clientes.

Hoje interessa outra parte: por que demorou tanto para ver. Em 29 de setembro a 1Password, uma cliente, avisou. A Okta foi olhar os logs, e por 14 dias não achou os downloads. Eles estavam lá. Só que abrir um anexo por dentro do chamado gerava um tipo de evento, e ir direto à aba de arquivos, que foi o que o atacante fez, gerava outro. A equipe procurava pelo primeiro.

E o alcance também saiu errado. O relatório de 3 de novembro falava em 134 clientes. No dia 29 a empresa corrigiu: um relatório baixado pelo atacante tinha o nome e o email de todos os usuários daquele sistema de suporte. O que denunciou foi o tamanho do arquivo registrado no log, grande demais para a versão filtrada que eles tinham suposto.

Conte depois de `alertas` e feche assim: o log existia. Faltava saber que evento procurar, e um alerta para o caminho que ninguém usa.

## Laboratório

Na oficina, com a **lojinha**, um sistema pequeno do kit: app em Node, Postgres e um proxy na frente, com dados inventados. Uma hora a uma hora e meia. Para começar, no computador, na pasta da sala: `node oficina-kit/devcontainer/caixa.mjs subir` e `node oficina-kit/devcontainer/caixa.mjs entrar` (na VM, `multipass shell oficina`). Os comandos rodam na caixa, em `~/oficina/kit`; o código que ele edita fica em `~/oficina/lojinha/`.

1. **Veja o estrago antes.** Suba, entre e busque uma cliente pelo CPF:

   ```bash
   lojinha/lojinha.sh subir
   curl -s -c /tmp/c -H 'content-type: application/json' -d '{"email":"ana@flordesal.test","senha":"senha-do-lab"}' http://localhost:3003/entrar
   curl -s -b /tmp/c 'http://localhost:3003/clientes?cpf=000.000.002-99'
   lojinha/lojinha.sh logs | tail -n 2          # o app
   lojinha/lojinha.sh logs borda | tail -n 2    # o proxy na frente dele
   ```

   *Esperado:* no log do app, a senha no corpo do login, o cookie `sessao=` e o CPF na URL. No do proxy, o cookie sai como `REDACTED`, mas o CPF continua na URL. *Se a busca responder `entre primeiro`:* repita o login.
2. **A trilha.** Crie `~/oficina/lojinha/auditoria.sql` com o SQL do marco `trilha-imutavel`. Este banco não é um Supabase: no `revoke` e no `grant`, deixe só `app_rw`. Rode com `lojinha/lojinha.sh sql ~/oficina/lojinha/auditoria.sql`. Depois escreva o `insert` em `app/auditoria.mjs` (o servidor já chama a função nos momentos certos) e rode `lojinha/lojinha.sh refazer`. *Esperado:* depois de um login, `echo 'select quem, acao, resultado from audit_log' | lojinha/lojinha.sh sql` mostra a linha. Se o app responder `não deu certo`, o motivo está em `lojinha/lojinha.sh logs`: `permission denied` quer dizer que faltou o `grant insert` ou que há um `returning` no insert, porque devolver a linha exige ler; não dê SELECT à role. Erro de "row-level security" é a policy da `app_rw` que faltou.
3. **O logger.** Em `app/logger.mjs`, troque por um com lista do que entra, como o do marco `o-que-nao-logar`, com o ID de requisição. Aqui o `req.url` vem sem o endereço do site: a rota sai de `new URL(req.url, 'http://x').pathname`. Em `app/servidor.mjs`, a busca vira `POST /clientes/buscar`, com o CPF no corpo (`ctx.corpo.cpf`), e a rota antiga sai. *Esperado:* depois do `refazer`, uma busca nova não deixa senha, cookie nem CPF em nenhum dos dois logs.
4. **Os alertas e a isca.** Escreva `~/oficina/lojinha/alertas.sql` com quatro views, todas com `security_invoker`, e rode com o `sql`:
   - `alerta_conta`: 5 ou mais falhas de login e depois um sucesso na mesma conta, em 5 minutos;
   - `alerta_varredura`: o mesmo IP falhando em 10 ou mais contas em 5 minutos. Ela existe porque a primeira não vê quem testa uma senha por conta;
   - `alerta_negados`: 10 ou mais acessos negados do mesmo usuário em 5 minutos (é a view do marco `alertas`, com este nome);
   - `alerta_isca`: as linhas com `acao = 'leu_isca'`.

   Plante a isca na loja 1, como cliente arquivada, guarde o ID dela e confira esse ID na função `exportarClientes`, no lugar marcado do `servidor.mjs`:

   ```bash
   cat > ~/oficina/lojinha/isca.sql <<'FIM'
   insert into clientes (loja_id, nome, email, cpf, arquivado)
   values (1, 'Marina Teste Duarte', 'marina.teste@exemplo.test', '000.000.999-99', true)
   returning 'ISCA_ID=' || id;
   FIM
   lojinha/lojinha.sh sql ~/oficina/lojinha/isca.sql | grep -o 'ISCA_ID=.*' > ~/oficina/lojinha/.env
   cat ~/oficina/lojinha/.env
   lojinha/lojinha.sh refazer
   ```

5. **Ataque de novo.** `lojinha/lojinha.sh atacar senhas`, depois `varredura`, `negados` e `exportar`. Depois de cada um, consulte a view: `echo 'select * from alerta_conta' | lojinha/lojinha.sh sql`. *Esperado:* cada ataque na sua view, com quem ou de onde, e quando. Se a `alerta_isca` ficar vazia, o `.env` está sem o ID ou faltou o `refazer`.
6. **Tente apagar.** `echo 'delete from audit_log' | lojinha/lojinha.sh sql-app` usa a conta do app, que faz aqui o papel da chave secreta; sem o `-app`, é o dono. *Esperado:* `permission denied for table audit_log` na primeira e `audit_log só aceita inserção` na segunda.
7. **Confira.** `./oficina conferir 13.1` repete tudo de fora. *Esperado:* `13.1: passa`. No fim, `lojinha/lojinha.sh parar`.

Passa se cada ataque aparece num alerta; a exportação dispara a isca; os logs não têm cookie, senha nem CPF; e nenhuma linha de auditoria é alterada ou apagada, nem pela conta do app nem pelo dono por engano. Ele mostra `alertas.sql`, a saída dos alertas e a tentativa de apagar recusada, e diz quem recebe cada alerta e o que faz em seguida.

Sem a caixa à mão, os passos 2, 4 e 6 valem no Supabase local de um app dele, com dados inventados e o SQL dos marcos como está. Se o app dele não tem a `app_rw`, tire-a do `revoke` e do `grant` e apague a linha da policy; a `service_role` passa por cima do RLS.

## Para fixar

No fim, ele deveria conseguir dizer, sem olhar:

- Evento de segurança é uma frase inteira: quem, o quê, quando, de onde, com que resultado. A tentativa que falhou também conta.
- Meu logger grava só o que está na lista, e dado sensível não vai na URL, porque a URL é copiada por gente que não sou eu.
- O app só insere na auditoria; contra o dono do banco, só a cópia fora da conta vale.
- Tenho no máximo cinco alertas, cada um com dono, e conserto barulho com contexto, não com limite maior.
- Minha isca vigia ___; por ___ alguém leria o banco sem tocar nela.

Onde isso entra: no próximo sistema, a tabela de auditoria nasce junto com a tabela de usuários, e antes de ir para o ar ele sabe por quantos dias cada log dura.

Próxima: 13.2, Resposta a incidente e comunicação. Gancho: o alerta tocou às duas da manhã; agora alguém precisa saber o que fazer primeiro, e o que não apagar.
