---
name: aula-8-2
description: Aula 8.2 da trilha de Arquitetura, Caso, pagamento, assinatura e créditos de IA. O aluno desenha de ponta a ponta o caminho "pagou, tem acesso" de um SaaS com assinatura, boleto, Pix e créditos de IA, com ledger de partida dobrada, webhook que aguenta repetição e desordem e reconciliação diária. Carregue apenas quando o estado indicar esta aula.
user-invocable: false
---

# Aula 8.2: Caso: pagamento, assinatura e créditos de IA

**Goal:** o aluno desenha o caminho inteiro entre "a pessoa pagou" e "o acesso abriu", em que nenhum crédito nasce ou some sem explicação, cada falha conhecida cai num mecanismo com nome, e uma conferência diária acha o que os mecanismos deixaram passar.

Contexto para discorrer, do seu jeito: abra com três mensagens de segunda-feira. O Salão da Praça: "paguei o boleto na sexta e o sistema diz que estou devendo". A Clínica Aurora: "comprei 500 créditos e apareceram 1.000". E a Lúcia, olhando a conta: "tem gente usando IA com saldo negativo". São três defeitos diferentes. Nenhum aparece quando você testa sozinho, com um cartão de teste, uma vez.

É a primeira **kata em sala**: ele desenha, você conduz. Em cada marco há uma pergunta para ele responder no papel **antes** de você mostrar a referência. Compare as duas depois; a dele pode ser diferente e estar certa. As peças já são conhecidas: aviso assinado (3.3), débito atômico (4.2), chave de idempotência (5.2), outbox e compensação (5.3), direitos do plano (6.3). A novidade é encaixá-las sem sobrar fresta. Você faz o papel da Lúcia, que é a cliente deste caso.

## Antes de começar

- **Idempotência** (5.2): repetir o pedido não repete o efeito, porque a repetição é reconhecida por uma chave.
- **Corrida** (4.2): dois pedidos leem o mesmo saldo antes que um deles grave.
- **Webhook** (3.3): o provedor chama o seu sistema para contar que algo aconteceu. Ele tenta de novo se você não responder, então repete.
- **Outbox** (5.3): gravar o fato e o "falta fazer isto" na mesma transação, para um nunca existir sem o outro.

## Como explicar

### requisitos-e-estimativas

**Comece por:** o pedido da Lúcia: "plano mensal, e pacotes extras de crédito para a IA. Cartão, Pix e boleto, que clínica gosta de boleto". Peça as perguntas da 8.1. Entregue só o que ele perguntar: não guardar número de cartão; duas pessoas no time; crédito comprado não vence; reembolso em até 7 dias; boleto atrasado não pode derrubar a agenda da clínica.

**A ideia:** o requisito que muda o desenho é um só: **pagar e confirmar são dois momentos**. Cada meio tem o seu intervalo, e o sistema precisa de um estado para o meio do caminho.

| Meio | Entre a pessoa mandar pagar e você saber |
|---|---|
| Cartão | segundos |
| Pix avulso | segundos depois que ela paga; ela pode demorar, ou nem pagar |
| Boleto | até um dia útil depois de pago, e ela tem dias para pagar |
| Pix automático, na mensalidade | dias: há aviso antes da cobrança, e novas tentativas se falhar |

Por isso existe o "aguardando pagamento", e por isso a página de "obrigado" não prova nada. Quem fechou a aba logo depois de pagar nunca a viu, e quem digitou o endereço dela a vê sem ter pago.

**Mostre:** a pergunta de estimativa: "de que tamanho é isto, com 2.000 clientes?". Depois da conta dele:

```
pagamentos   2.000 mensalidades + 1.000 pacotes      = 3.000 por mês, 100 por dia
avisos       uns 4 por pagamento                     = 12.000 por mês, um a cada 3 ou 4 minutos
usos de IA   2.000 clientes × 300                    = 600.000 por mês
             em 10 horas úteis por dia               = 0,6 por segundo; no pico, uns 3
ledger       600.000 usos × 2 linhas                 = 1,2 milhão de linhas por mês
```

Um Postgres comum faz isso com folga. O caso é de **correção**, e não de volume. Quem propuser Kafka aqui precisa explicar para qual dos números acima.

**Onde confunde:** "assinatura ativa" parece querer dizer "paga". No Stripe, com meio de confirmação demorada, a assinatura pode ficar `active` com o dinheiro ainda em processamento, e só depois virar `past_due` se ele não cair. Decidir se abre o acesso nesse intervalo é escolha de negócio, e vira ADR.

**Se ele travar:** a padaria que vende fiado. Existe "pagou", existe "não pagou", e existe "disse que ia passar mais tarde".

**Para ir mais fundo:** não guardar cartão se decide na primeira caixa. A página de pagamento é a do provedor, e o número nunca passa pelo seu servidor. Isso tira do seu caminho quase todo o trabalho de conformidade com o padrão do setor de cartões.

### ledger

**Comece por:** "a Aurora diz que comprou 500 e gastou 120, e a tela mostra 290. Quem está certo?". Com uma coluna `saldo`, ninguém sabe: o número está lá, e a história dele, não.

**A ideia:** um **ledger** é um livro em que só se acrescenta. Nada é editado nem apagado; erro se corrige com um lançamento novo, ao contrário. Na **partida dobrada**, cada lançamento tem dois lados: sai de uma conta e entra em outra, no mesmo valor. A soma de um lançamento é sempre zero. Crédito não aparece do nada: veio de "vendidos". Não some: foi para "consumidos".

Pergunta para ele: "quais são as contas, e o que se escreve quando a clínica compra, usa, e quando a IA falha no meio?".

**Mostre:** a referência.

```
                          agende:vendidos   cliente:aurora   agende:consumidos
compra:cs_81 (500)             −500              +500
uso:resumo_77 (3)                                  −3               +3
estorno:resumo_77 (3)                              +3               −3      a IA falhou
```

```sql
create table saldos      (conta text primary key, saldo bigint not null default 0 check (saldo >= 0));
create table lancamentos (id bigint generated always as identity primary key,
                          chave text not null unique, motivo text not null, em timestamptz not null default now());
create table partidas    (lancamento_id bigint not null references lancamentos,
                          conta text not null, valor bigint not null check (valor <> 0));

create function lancar(p_chave text, p_motivo text, p_de text, p_para text, p_valor bigint)
returns boolean language plpgsql as $$
declare v_id bigint;
begin
  if p_valor <= 0 then raise exception 'o valor tem de ser positivo'; end if;
  insert into lancamentos (chave, motivo) values (p_chave, p_motivo)
    on conflict (chave) do nothing returning id into v_id;
  if v_id is null then return false; end if;                 -- já foi lançado: nada a fazer
  insert into partidas values (v_id, p_de, -p_valor), (v_id, p_para, p_valor);
  update saldos set saldo = saldo + case when conta = p_de then -p_valor else p_valor end
   where conta in (p_de, p_para);                            -- só conta de cliente tem saldo guardado
  if not found then raise exception 'cliente desconhecido'; end if;
  return true;
end $$;
```

Três travas, cada uma contra um defeito de segunda-feira. A `chave` única: a mesma compra, lançada duas vezes, conta uma. A soma dentro do `update`: dois pedidos simultâneos entram em fila. O `check (saldo >= 0)`: o uso que não cabe derruba a transação inteira, e o lançamento não fica pela metade. O Postgres devolve o erro 23514 (4.2), e a tela o traduz: "sem crédito". Num teste com 500 créditos, 200 usos de 3 ao mesmo tempo e alguns estornos no meio, o saldo bateu com o livro.

E o saldo guardado, não é a coluna de antes? É uma **cópia de leitura**, atualizada na mesma transação. A verdade é o livro, e uma consulta diária compara os dois.

**Onde confunde:** achar que o `check` sozinho já resolvia. Ele impede o negativo. Não impede somar em dobro, nem perder uma soma calculada no JavaScript.

**Se ele travar:** o caderno do bar. Ninguém apaga a linha de ontem; escreve "devolveu uma garrafa" embaixo.

**Para ir mais fundo:** as contas `agende:...` não têm saldo guardado de propósito. Se tivessem, todos os clientes disputariam a mesma linha a cada uso. O total delas se calcula com uma soma. E valor é sempre inteiro: créditos, ou centavos.

### webhook-para-acesso

**Comece por:** "desenhe as setas, do botão 'comprar' até o crédito aparecer. Depois eu quebro uma por vez". Quebre nesta ordem: o aviso chega duas vezes; chega fora de ordem; não chega; o seu servidor cai no meio.

**A ideia:** o aviso serve para **acordar** o sistema, e não para dizer a verdade. Ao recebê-lo, você guarda, responde rápido e, num trabalho separado, **pergunta ao provedor** como a compra está agora. Assim a ordem deixa de importar: dois avisos trocados levam à mesma pergunta, que tem uma resposta só. O provedor é a **fonte da verdade** do dinheiro. O seu banco é a fonte da verdade do crédito.

**Mostre:**

```
Navegador      Agendê                              Provedor
   │ comprar      │                                    │
   │─────────────►│ grava pedido 412 "aguardando"      │
   │              │ cria a página, chave "pedido-412" ►│   deu timeout? repete com a MESMA chave
   │◄── endereço ─│◄───────────────────────────────────│
   │──────────────────── paga ────────────────────────►│
   │              │◄──────────── aviso assinado ───────│
   │              │ 1. confere a assinatura
   │              │ 2. grava aviso (id único) + trabalho, na mesma transação
   │              │ 3. responde 2xx
   │              │
   │              │ trabalho, um por vez para cada compra:
   │              │ 4. "como está a compra cs_81?" ───►│
   │              │◄────────────────────── paga ───────│
   │              │ 5. numa transação: lancar('compra:cs_81', ...) e pedido 412 "pago"
```

A pergunta que separa um bom desenho de um ótimo: guardar o `id` do aviso não basta? Não. O provedor pode mandar **dois avisos diferentes sobre a mesma compra**, um de "página concluída" e outro de "pagamento caiu". Ids diferentes, uma compra só. Quem protege o crédito é a chave do lançamento, feita com o id **da compra**.

Para a assinatura, o caminho é igual, e a tabela que ele precisa escrever é a que liga o estado ao acesso:

| Estado no provedor | O que o Agendê faz |
|---|---|
| incompleta | sem acesso; mostra "aguardando pagamento" |
| ativa | acesso conforme o plano (6.3) |
| atrasada (`past_due`) | tudo funciona por 7 dias, com aviso na tela |
| não paga, cancelada | a IA para; a agenda fica para ler e exportar |

E o gasto? Débito **antes** da chamada, com a chave do pedido: `lancar('uso:resumo_77', ...)`. Se a IA falhar, lança o estorno. Tentar de novo depois do estorno é outro uso, com outra chave (`uso:resumo_77:2`): com a mesma, `lancar` responde "já foi", e a IA sairia de graça. Se o servidor cair entre os dois, a linha do resumo ficou em `gerando`; um trabalho periódico procura as que estão assim há mais de 15 minutos e estorna. É a **compensação** da 5.3.

**Onde confunde:** responder o aviso só depois de fazer tudo. Se a sua parte demora, o provedor desiste, conta como falha e manda de novo. Guardar é rápido; o resto vai para a fila.

**Se ele travar:** a campainha. Ela diz que há alguém na porta. Quem é, você vê abrindo.

**Para ir mais fundo:** o Stripe guarda a resposta de uma chave de idempotência por pelo menos 24 horas, inclusive a de erro 500. Repetir com a mesma chave devolve o mesmo erro; se ele persistir, consulte antes de criar outro pedido com outra chave. A especificação aberta Standard Webhooks diz o mesmo para quem **envia** avisos: um id que não muda entre tentativas, e nenhuma garantia de ordem.

### reconciliacao

**Comece por:** a previsão do marco. Depois: "tudo o que desenhamos funciona. O que ainda pode dar errado sem ninguém ver?".

**A ideia:** o aviso pode nunca chegar. O Stripe tenta por até três dias; se a sua rota esteve quebrada no feriado, acabou. **Reconciliação** (a conciliação da 5.2) é comparar, de tempos em tempos, o seu registro com o do provedor, e dizer o que se faz com cada diferença. Sem a segunda metade, é só um relatório que ninguém lê.

**Mostre:** peça a tabela a ele antes. A referência roda todo dia às 5h, sobre os últimos 3 dias, para um dia de falha não abrir buraco. Conte os dias pela data em que o dinheiro **entrou**, e não pela da compra: o boleto criado na segunda pode ser pago na sexta. E pergunte também por todo pedido que ainda está "aguardando", de qualquer data.

| O provedor diz | O livro diz | Ação |
|---|---|---|
| paga | sem lançamento | cria o mesmo trabalho do aviso; anota |
| reembolsada | sem lançamento de volta | lança a devolução; se o saldo não cobre, vai para uma pessoa |
| não existe | há lançamento | **pessoa olha hoje**: crédito sem dinheiro |
| paga, pacote de 100 | 500 créditos | pessoa olha; nunca corrigir valor sozinho |

A primeira linha se conserta sem ninguém, porque a chave impede dobrar. As outras chamam alguém. E uma segunda conferência, interna, em que o resultado certo é nenhuma linha:

```sql
select s.conta, s.saldo, coalesce(sum(p.valor), 0) as do_livro
  from saldos s left join partidas p using (conta)
 group by s.conta, s.saldo
having s.saldo <> coalesce(sum(p.valor), 0);
```

Feche com os três ADRs. Para cada um, peça o que piora:

| Decisão | Recusado | O que piora |
|---|---|---|
| ledger, com o saldo como cópia | coluna `saldo` só | mais linhas, e uma conferência a manter |
| o provedor é a verdade do pagamento; o aviso só acorda | confiar no conteúdo do aviso | uma chamada a mais por compra; depende de o provedor responder |
| reconciliação diária | confiar nas novas tentativas | uma compra pode esperar até um dia; quem reclama é atendido na hora pelo mesmo trabalho |

**Onde confunde:** "se eu tenho reconciliação, não preciso de idempotência". Ao contrário: a reconciliação refaz trabalhos, e só pode fazer isso porque refazer é seguro.

**Se ele travar:** o fechamento do caixa. A loja confia no operador, e conta o dinheiro toda noite assim mesmo.

**Para ir mais fundo:** a lista de avisos não entregues do Stripe só alcança 30 dias. Compare pagamentos, e não avisos. Boleto tem outra surpresa: o Stripe não faz reembolso dele (12/2026). A devolução sai por transferência, e uma pessoa registra o lançamento, porque o provedor nunca dirá "reembolsada". E existe um terceiro par a comparar, o que o provedor diz que pagou contra o que caiu no banco; esse é do financeiro, mas o livro ajuda.

### Agora, depois, exagero

| Agora, de 1 a 5 pessoas | Quando crescer | Exagero |
|---|---|---|
| página do provedor, três tabelas, uma fila no Postgres, conferência diária | contas por lote de crédito com validade; conferência por hora; painel de divergências | serviço de pagamentos próprio, mensageria dedicada e vários provedores com 100 pagamentos por dia |

**Sinal para mudar:** a mesma divergência aparece toda semana; o financeiro mantém uma planilha paralela; um segundo provedor é exigência, e não curiosidade.

## Marcos

`node .claude/scripts/trilha.js milestone 8.2 <id>`:

- `requisitos-e-estimativas`: ele separa pagar de confirmar, tem o estado do meio e mostra que o caso é de correção, e não de volume. Caça quem abre acesso na página de "obrigado" e quem lê "ativa" como "paga".
- `ledger`: ele escreve compra, uso e estorno como lançamentos que somam zero e diz o que cada trava impede. *Aplicação:* a Lúcia quer dar 50 créditos de presente a um cliente chateado; que lançamento é esse, com que contas e com que chave? (Uma conta própria, como `agende:cortesias`, e uma chave que impeça dar duas vezes.) Caça quem faz `update` no saldo "só desta vez".
- `webhook-para-acesso`: ele usa o aviso como campainha, pergunta ao provedor e põe a chave na compra. *Conceito:* se o id de cada aviso já é único na tabela, por que o lançamento ainda precisa da própria chave? Caça quem deduplica só pelo id do aviso.
- `reconciliacao`: ele diz frequência, janela e ação para cada diferença. *Previsão, antes da tabela:* a rota de avisos ficou quebrada por cinco dias e ninguém viu; quem pagou nesses dias tem acesso hoje? E quando a rota voltar? Caça conferência sem ação.

## Caso real

São os dois erros que este desenho tem de tornar impossíveis.

**Twilio, julho de 2013** (5.2). O saldo dos clientes, guardado num Redis, ficou zerado e sem aceitar gravação depois de uma falha. O sistema via saldo zero, cobrava a recarga no cartão, não conseguia gravar o crédito, via saldo zero e cobrava de novo. Atingiu 1,4% dos clientes. O que salvou foi um registro de partida dobrada num banco relacional separado: os saldos foram refeitos a partir dele. Pergunte: em qual das nossas travas esse ciclo para? Na chave da recarga e na regra que eles próprios adotaram: se o saldo falta ou não dá para gravar, não cobra.

**Starbucks, divulgado em maio de 2015** (4.2). Um pesquisador pediu, em duas sessões ao mesmo tempo, a transferência de US$ 5 de um cartão-presente que tinha US$ 5. Na sexta tentativa, as duas passaram. Aqui a soma acontece dentro do `update`, o saldo não pode ficar negativo, e a segunda transferência falha inteira.

## Fluência

Em `caderno/casos/pagamento.md`, a partir do que foi desenhado em sala. 30 minutos, para o Agendê ou para um sistema dele que cobra.

1. O diagrama de contêineres, com 5 ou 6 caixas.
2. As contas do ledger e os lançamentos de compra, uso, estorno e reembolso.
3. A sequência do aviso, do botão ao acesso.
4. Uma tabela de falhas: aviso duplicado, fora de ordem, perdido; timeout no provedor; dois usos com crédito para um. Para cada uma, o mecanismo.
5. Três ADRs, cada um com o que piora.
6. As respostas às três perguntas: "paguei e não liberou: em quanto tempo resolve, e quem?"; "vi que dá para clicar vinte vezes seguidas; o que acontece?"; "comprei 500, usei 400 e quero o dinheiro de volta: e agora?".

**Passa se:** cada falha da lista aponta para um mecanismo concreto (uma chave, uma trava, uma pergunta ao provedor), e a reconciliação tem frequência e ação.

A terceira pergunta não tem resposta técnica. Se ele responder "o sistema não deixa", pergunte quem decidiu isso, e onde está escrito.

## Para fixar

No fim, ele deveria conseguir dizer, sem olhar:

- Pagar e confirmar são dois momentos, e existe um estado no meio.
- Crédito nunca é editado: é lançado, com dois lados e uma chave.
- O aviso é a campainha; a verdade eu pergunto ao provedor.
- A chave é da compra, e não do aviso.
- Todo dia eu comparo, e cada diferença tem uma ação e uma pessoa.

Próxima: 8.3, Caso: assistente com RAG para empresas (SaaS multi-cliente com IA). Gancho: aqui, o erro caro era um crédito a mais. No próximo caso, é um funcionário perguntar "quanto ganha o meu chefe?" e o assistente responder, com citação e tudo.
