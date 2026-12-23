---
name: aula-5-3
description: Aula 5.3, Consistência entre serviços, outbox, sagas e execução durável. O aluno reconhece a gravação em dois sistemas que pode parar no meio, junta o dado e o aviso numa transação só, escreve o desfazer de um processo de vários passos e escolhe entre cron, fila e workflow durável. Carregue apenas quando o estado indicar esta aula.
user-invocable: false
---

# Aula 5.3: Consistência entre serviços: outbox, sagas e execução durável

**Goal:** o aluno pega um processo que mexe em mais de um sistema, aponta em que linhas ele pode parar pela metade, diz o que sobra em cada caso e escolhe o mecanismo mais simples que o faz terminar ou desfazer sozinho.

Contexto para discorrer, do seu jeito: uma clínica nova assina o Agendê. O código que o agente escreveu tem cinco linhas, uma por passo: cria a clínica no banco, cria o cliente no provedor de pagamento, reserva um número de WhatsApp, ativa a conta, manda o e-mail de boas-vindas. No teste, funciona sempre.

Na terça, o Rafa publica uma versão nova às 10h02 e o servidor reinicia. Havia uma clínica entre a segunda e a terceira linha. Ela não tem número, não está ativa e não recebeu e-mail. Mas tem cliente no pagamento, e vai ser cobrada todo mês por um sistema em que nunca conseguiu entrar. Nenhum erro foi registrado: o programa que registraria foi o que morreu.

A 5.2 tornou seguro **repetir um passo**. Hoje a pergunta é maior: quem se lembra de que ainda faltavam passos? O mesmo cadastro percorre a aula. Primeiro com dois sistemas, onde existe uma solução barata e quase perfeita. Depois com cinco passos, onde não existe, e é preciso saber desfazer. Por fim, a ferramenta que cuida disso, e quando ela é demais. Agente de IA que trabalha por horas usa a mesma ideia, e fica para a 7.5.

## Antes de começar

- **Transação** (4.2): escritas que entram todas juntas ou nenhuma, dentro de **um** banco.
- **Idempotência e chave** (5.2): repetir a chamada com a mesma chave não faz o efeito de novo. Sem isso, nada do que vem hoje funciona.
- **Fila** (5.2): entrega pelo menos uma vez; quem consome reconhece a repetida.
- **Processo morre a qualquer hora:** publicação de versão nova, falta de memória, função que passou do limite de tempo. Não é azar, é rotina. Desenhe supondo que vai acontecer entre quaisquer duas linhas.

## Como explicar

### dual-write

**Comece por:** a pergunta de previsão do marco, com só duas linhas de código na tela.

**A ideia:** quando a clínica é criada, outras partes do sistema precisam saber: a cobrança, o e-mail, a IA que prepara a agenda. Então o código grava no banco e, na linha seguinte, avisa por uma fila. São duas escritas em dois lugares, e não há nada segurando as duas juntas. É o **dual-write**, a escrita dupla. O processo pode morrer entre elas.

**Mostre:** o laboratório mata o processo depois de cada ida ao banco e anota o que sobrou.

```
grava, depois avisa                   clínica no banco   aviso na fila
  morre depois de gravar              sim                não    ← existe, e ninguém sabe
avisa, depois grava
  morre depois de avisar              não                sim    ← avisaram de algo que não existe
```

Trocar a ordem não conserta: escolhe qual das duas metades fica. E um `try/catch` também não. Ele trata um erro, e não um processo que deixou de existir, porque o `catch` morre junto.

Existe um jeito clássico de fazer dois sistemas confirmarem juntos, a **confirmação em duas fases** (2PC): um coordenador pergunta a todos "podem confirmar?", espera todos, e então manda. Entre um banco e uma API de pagamento, não serve. O provedor não oferece isso, e, se oferecesse, um participante lento deixaria todos os outros parados, segurando o que travaram.

**Onde confunde:** "isso é raro demais". Uma janela de 20 milissegundos parece nada. Agora some: todo deploy, toda função que passa do tempo, toda falha do segundo sistema, vezes todos os cadastros do ano. E quando acontece não aparece erro em lugar nenhum, só um cliente reclamando semanas depois.

**Se ele travar:** você avisa o porteiro que vai chegar uma visita e depois convida a visita. Se o telefone acaba entre as duas ligações, ou o porteiro espera ninguém, ou a visita fica na calçada. Não há ordem boa. O que resolve é um recado só, que os dois leem.

**Para ir mais fundo:** o caso mais escondido é o que não parece escrita dupla: gravar no banco e apagar o cache, gravar e chamar um webhook, gravar e atualizar a busca. Sempre que houver "e depois" entre dois sistemas, pergunte o que sobra se parar no "e".

### outbox

**Comece por:** "que lugar os dois escrevem juntos, com garantia?". A resposta já está na mão dele: o próprio banco.

**A ideia:** se a fila não entra na transação do banco, ponha o aviso **no** banco. Na mesma transação que grava a clínica, grave uma linha numa tabela de avisos a enviar, a **caixa de saída** (*outbox*). Ou entram as duas, ou nenhuma. Depois, com calma, outro programa lê a caixa, entrega cada aviso e o marca como enviado. Se esse programa morrer, a linha continua lá e a próxima rodada a pega.

Ele pode morrer depois de entregar e antes de marcar. Aí entrega de novo. Por isso a caixa de saída garante **pelo menos uma vez**, e do outro lado tem de haver o caderno de entrada da 5.2. As duas peças formam um par.

Agora o atalho que serve para quase todo sistema do tamanho do dele: **se a fila mora no mesmo Postgres, a tabela da fila já é a caixa de saída.** Não é preciso escrever o programa que entrega.

**Mostre:**

```js
await tx.query('begin')
await tx.query("insert into clinicas (id, estado) values ($1, 'criando')", [clinica])
await boss.send('clinica-criada', { clinica },
  { db: { executeSql: (texto, valores) => tx.query(texto, valores) } })   // o envio usa a MINHA transação
await tx.query('commit')
```

```
morre depois de...      clínica no banco   aviso na fila
o insert                não                não
o envio                 não                não
o commit                sim                sim       em nenhuma linha um lado sabe e o outro não
```

**Onde confunde:** esquecer a opção `db`. Sem ela, o envio usa outra conexão e confirma sozinho, embora a linha esteja, no texto, entre o `begin` e o `commit`. O código parece protegido e não está. Outra armadilha é o `supabase-js`: cada chamada dele é uma transação separada, então dois `await` seguidos são escrita dupla **dentro do mesmo banco**. Para juntar, use uma função no Postgres, chamada por `rpc`, ou uma conexão direta.

**Se ele travar:** em vez de escrever no diário e depois mandar a carta, você cola a carta na página do diário. Quem passa todo dia recolhe as cartas coladas. Não existe página sem carta, nem carta sem página.

**Para ir mais fundo:** quando a fila é outro produto (SQS, Kafka), a tabela e o entregador são de verdade. Vários entregadores dividem o trabalho com `for update skip locked`: cada um pega linhas que ninguém está segurando. Outra forma é ler o diário interno do banco, o log de replicação, e publicar o que mudou: chama-se **CDC**, captura de mudanças, e o Debezium é o mais conhecido. É poderoso, e é mais um sistema para cuidar. Só pense nele quando a consulta à tabela pesar ou quando muitos sistemas precisarem de todas as mudanças. No Supabase, a extensão `pgmq` é uma fila dentro do banco, e entra na transação da função que a chama.

### saga-e-compensacao

**Comece por:** o terceiro passo do cadastro. "Não há número de WhatsApp nesta região." Não é falha passageira; é não. A clínica já existe e já tem cliente no pagamento. E agora?

**A ideia:** a caixa de saída junta o dado e o aviso. Ela não junta o seu banco, o pagamento e o WhatsApp, porque não há transação que abrace os três. O que dá para fazer é uma sequência de passos, cada um completo no seu sistema, e, para cada um, um passo contrário. Se o terceiro não dá, você executa os contrários do segundo e do primeiro. Essa sequência chama-se **saga**, e o passo contrário, **compensação**.

Compensar não é voltar no tempo. O `rollback` faz de conta que nada houve; a compensação é um fato novo. Cobrança não se apaga, se estorna, e o extrato mostra as duas linhas. E há o que não tem contrário: ninguém desmanda um e-mail.

Isso dá a ordem dos passos. Primeiro os que têm volta. Depois o **pivô**, o passo que decide: passou dele, não se desfaz mais. Por último os que só andam para a frente, repetidos até dar certo.

**Mostre:**

| Passo | Se precisar desfazer | |
|---|---|---|
| criar clínica, estado `criando` | marcar `cancelada` | tem volta |
| criar cliente no pagamento | apagar o cliente | tem volta |
| reservar número | devolver o número | tem volta, e pode ser recusado |
| **ativar a clínica** | | **pivô** |
| e-mail de boas-vindas | não existe | só insiste |

Se o e-mail fosse o segundo passo, a clínica recusada receberia "bem-vinda" e, um minuto depois, "desculpe".

**Onde confunde:** o passo que deu **timeout**. O provedor criou o cliente, e a resposta não chegou. O código conclui "falhou, então não há o que desfazer" e deixa um cliente cobrado para sempre. Pela 5.2, timeout é "não sei". Então a compensação entra na lista **antes** de o passo rodar, e tem de aceitar, sem reclamar, desfazer algo que talvez não exista. No laboratório há uma clínica que é exatamente isso, e quase todo mundo a esquece.

**Se ele travar:** você marca uma viagem: passagem, hotel, carro. O hotel lotou. Você cancela a passagem, paga a multa, e não finge que não comprou. E só publica a foto do "estou indo" depois que tudo está confirmado.

**Para ir mais fundo:** a compensação também falha, e também pode ser interrompida: precisa de repetição, de chave e, se nada der certo, de uma pessoa avisada. Antes de compensar, insista; desfazer por causa de um soluço de rede é caro. E o pedido que deu timeout pode chegar **depois** do desfazer, e criar o cliente de novo: é a conciliação diária (5.2) que acha esse. Uma saga também não esconde o meio do caminho: outras telas veem a clínica `criando`, e o código delas tem de saber o que isso quer dizer. Há dois estilos. Na **orquestração**, um lugar só conhece a sequência e manda cada um fazer a sua parte. Na **coreografia**, cada serviço reage ao evento do anterior e ninguém conhece o todo. Para time pequeno, orquestração: dá para ler o processo inteiro num arquivo, e perguntar a uma tabela onde ele parou.

### execucao-duravel

**Comece por:** "o código da saga está perfeito, com todos os desfazeres. O processo morre no meio dele. Quem continua?". O silêncio que vem depois é a razão deste marco.

**A ideia:** a lista do que já foi feito está numa variável, na memória, e morreu junto. O remédio é anotar o progresso fora: "cadastro 12, passo 2 terminou, resultado tal". Dá para fazer à mão, com uma coluna de estado e um cron. A **execução durável** é isso já pronto: você escreve uma função comum, embrulha cada passo, e a ferramenta grava num banco o resultado de cada um. Quando o processo volta, ela roda a função **do começo**, mas, para os passos já gravados, devolve o resultado guardado em vez de executar. A função chega sozinha ao ponto em que parou.

**Mostre:** com DBOS, uma biblioteca que usa o seu Postgres para anotar.

```js
const passo = (name, fazer, maxAttempts = 3) => DBOS.runStep(fazer, { name, retriesAllowed: true, maxAttempts,
  shouldRetry: (e) => !(e instanceof Recusado) })          // insiste no soluço, não no "não"

async function cadastrar(clinica) {
  const desfazer = []
  try {
    desfazer.push(['cancelar clínica', () => cancelarClinica(clinica)])
    await passo('criar clínica', () => criarClinica(clinica))
    desfazer.push(['apagar cliente', () => apagarCliente(clinica)])
    await passo('criar cliente', () => criarCliente(clinica, `cliente-${clinica}`))   // com chave
    // ... reservar número, do mesmo jeito
  } catch (e) {
    for (const [nome, f] of desfazer.reverse()) await passo(nome, f, 10)          // desfazer insiste mais
    return 'cancelada'
  }
  await passo('ativar', () => ativarClinica(clinica), 10)      // o pivô: daqui em diante só se insiste
  await passo('boas-vindas', () => mandarBoasVindas(clinica, `boas-vindas-${clinica}`), 10)
}
const duravel = DBOS.registerWorkflow(cadastrar, { name: 'cadastrar' })          // sem isto, é uma função comum
await DBOS.startWorkflow(duravel, { workflowID: 'clinica-12' })('clinica-12')    // o mesmo id não começa duas vezes
```

```
primeira vida    criar clínica ✓   criar cliente ✓   reservar núm...  ✗ morreu
segunda vida     (guardado)        (guardado)        reservar número ✓   ativar ✓   boas-vindas ✓
                                                     └ este rodou DUAS vezes
```

O detalhe que decide tudo está na última linha. O passo que **terminou** não se repete. O passo **interrompido** roda de novo desde o começo, porque a ferramenta não tem como saber até onde ele foi. É o "não sei" da 5.2 outra vez, e a chave em cada passo é o que o resolve. Medido no laboratório, 30 cadastros com o processo morto no meio: sem nada, 13 clínicas paradas e 11 clientes cobrados à toa. Com o workflow sem chaves, de 3 a 6 clínicas com algo criado em dobro. Com chaves e desfazer, 23 ativas, 7 canceladas e nada sobrando.

**Onde confunde:** pôr coisa fora de passo. Como a função roda do começo na volta, ela tem de tomar as **mesmas decisões**: tem de ser determinística. Um `Date.now()`, um `Math.random()` ou uma leitura do banco soltos no meio dão outro valor na segunda vida, e o caminho muda. Tudo o que vem de fora ou varia vira passo; o que sobra na função é só a ordem.

**Se ele travar:** a receita com um lápis ao lado. Cada etapa pronta ganha um risco. Tocou a campainha e você se perdeu? Volte ao começo da folha, pule o que está riscado e siga. A etapa sem risco você refaz, e é bom que não seja "ponha o sal".

**Para ir mais fundo:** as tentativas de um passo acabam. Se "ativar" falhar as dez vezes, o workflow termina em erro e ninguém o retoma sozinho: isso precisa de alerta e de uma pessoa. Outro caso: o código muda enquanto há cadastros no meio. Rodamos isso com o DBOS 5.9: por padrão, ele calcula a versão a partir do código, e um workflow iniciado na versão antiga **não é retomado** pela nova; fica pendente, sem erro. Fixando a versão à mão e pondo um passo novo no começo, ele acusa que o código não é determinístico e o workflow termina em erro. As saídas: deixar a versão antiga de pé até ela esvaziar, ou fixar a versão e marcar a mudança com `DBOS.patch`. Nos Workflows da Vercel, cada execução continua no deploy em que começou. Outro cuidado: o DBOS retoma sozinho quando há um processo; com vários, alguém precisa dizer quem assume o trabalho do morto (o serviço Conductor deles, ou você). A mesma família sabe **dormir por dias** e esperar uma aprovação sem ocupar servidor, o que serve para o "lembre em 7 dias se não ativou".

### escolher-mecanismo

**Comece por:** três pedidos de verdade do Agendê, e peça uma escolha para cada um antes de mostrar a tabela: mandar o lembrete da véspera; transcrever um áudio que chegou; cadastrar a clínica.

**A ideia:** comece pela mais simples que aguenta e suba só com motivo.

| Mecanismo | Serve quando | Quem lembra do meio do caminho | O que custa |
|---|---|---|---|
| **Tudo na mesma transação** | todos os dados estão num banco só | o banco | nada; tente sempre primeiro |
| **Cron + coluna de estado** | muitos itens iguais, atraso de minutos é aceitável | a coluna | quase nada; você escreve a repetição e o aviso de atraso |
| **Fila + worker** | **um** passo demorado por item | a fila | um worker de pé; idempotência; DLQ |
| **Workflow durável** | três ou mais passos em sistemas diferentes, espera longa, desfazer | a ferramenta | aprender a regra do determinismo e a troca de versão |

Os três pedidos: o lembrete é cron com coluna `lembrete_enviado_em`; o áudio é fila; o cadastro é workflow.

**Mostre:** o mais subestimado, o cron, que resolve metade dos casos e pega até o que os outros deixaram cair.

```sql
-- a cada 5 minutos: cadastros parados há mais de 10
select id from clinicas where estado = 'criando' and criada_em < now() - interval '10 minutes'
```

Essa consulta vale mesmo para quem usa workflow. É a **pergunta de conferência**: se um dia ela voltar com linhas, algo no mecanismo falhou, e você soube antes do cliente. Todo processo de vários passos merece a sua.

**Onde confunde:** usar a ferramenta grande porque é a certa "para quando crescer". Um workflow para mandar um e-mail são três conceitos novos no lugar de uma linha numa fila. E o contrário também acontece: a fila cujo worker chama outra fila, que chama outra, cinco vezes. Isso é uma saga coreografada que ninguém desenhou. O sinal para subir de nível é quando alguém pergunta "em que passo está o cadastro da clínica tal?" e não há onde olhar.

**Se ele travar:** faça duas perguntas. "São quantos sistemas?" Um: transação. "São quantos passos fora do banco?" Um: fila, ou cron se puder atrasar. Três ou mais, ou precisa desfazer: workflow.

**Para ir mais fundo:** o que existe em dezembro de 2026, com a licença, que importa se um cliente quiser hospedar por conta própria. DBOS (MIT) é biblioteca no seu Postgres. Os Workflows da Vercel são o serviço, com o kit de desenvolvimento aberto (Apache 2.0). Temporal (MIT) é um dos mais usados e pede um servidor próprio ou pago. Trigger.dev é Apache 2.0. Inngest e Restate têm código à vista com restrição de uso comercial (SSPL e BSL), que com o tempo vira Apache 2.0. Confira antes de decidir, porque licença muda.

### Agora, depois, exagero

- **Agora** (1 a 5 pessoas): fila no mesmo Postgres, com o envio dentro da transação; a coluna de estado e a consulta de conferência em todo processo de vários passos.
- **Depois** (o sinal: três sistemas, dinheiro no meio, ou alguém consertando cadastro à mão toda semana): workflow durável, com chave por passo e desfazer escrito.
- **Exagero:** um Kafka com CDC para avisar dois módulos do mesmo monólito.

## Marcos

`node .claude/scripts/trilha.js milestone 5.3 <id>`:

- `dual-write`: ele acha o "e depois" entre dois sistemas e diz o que sobra em cada ordem. *Previsão, antes:* o código grava a clínica e, na linha seguinte, avisa a fila; o processo morre entre as duas; o que sobrou? E se trocar as linhas? Caça quem acha que `try/catch` ou a troca de ordem resolve.
- `outbox`: ele põe o aviso na mesma transação do dado, sabe quando a própria fila é a caixa de saída e por que o consumidor ainda precisa reconhecer repetição. Caça quem abre a transação e envia por fora dela.
- `saga-e-compensacao`: ele escreve o contrário de cada passo, acha o pivô e desfaz também o que deu timeout. *Conceito:* criar o cliente no pagamento deu timeout e o cadastro foi cancelado; o que precisa ser desfeito? Caça quem diz "nada, porque falhou" e quem manda o e-mail cedo.
- `execucao-duravel`: ele explica o que é repetido e o que não é quando o processo volta, por que cada passo tem chave e por que a função não pode sortear nem olhar o relógio. Caça quem acha que a ferramenta garante "uma vez só".
- `escolher-mecanismo`: ele escolhe entre transação, cron, fila e workflow pelo número de sistemas e de passos. *Aplicação:* no sistema dele, qual processo tem mais de dois passos em sistemas diferentes, e que consulta acharia hoje os que pararam no meio? Caça quem começa pela ferramenta maior.

## Laboratório

Opcional para concluir a aula. Na oficina, de 40 a 45 minutos, em duas partes que se podem fazer em dias diferentes.

`node ../arquitetura/oficina-kit/kit.mjs preparar 5.3` cria `labs/5.3`, com os passos no `LEIA.md`. O laboratório mata, de propósito, processos que ele mesmo abriu.

**Parte A, a escrita dupla.** Em `registrar.mjs`, com `node medir.mjs aviso`.

1. **Prever** o que sobra, medir, trocar a ordem das duas linhas e medir de novo. *Esperado:* a seta "um lado sabe, o outro não" muda de lado, e não some.
2. **Uma transação**, com o envio dentro dela. *Esperado:* nenhuma seta. Se ela continuar, falta a opção `db` no `boss.send`.

**Parte B, o cadastro.** Em `cadastro.mjs`, com `node medir.mjs cadastro`: 30 cadastros, serviços que falham, processo morto no meio.

3. **Prever e medir.** *Esperado:* entre 10 e 15 clínicas paradas em "criando" e perto de 10 clientes cobrados sem clínica ativa.
4. **Workflow durável.** *Esperado:* 23 ativas, 7 ainda paradas (as que não tinham como dar certo) e umas poucas com algo repetido.
5. **Chave em cada passo.** *Esperado:* zero repetidos.
6. **O desfazer.** *Esperado:* 23 ativas, 7 canceladas, zero no resto, com três mortes, uma delas no meio de um desfazer. Se sobrar **um** cliente cobrado, é o da `clinica-7`, em que o pagamento criou e nunca respondeu: volte ao "Onde confunde" da saga.

`kit.mjs conferir 5.3` refaz as duas medidas em uns 40 segundos. Em produção são estas mesmas bibliotecas, `pg-boss` e DBOS, no Postgres que ele já tem.

## Para fixar

No fim, ele deveria conseguir dizer, sem olhar:

- "Grava aqui e depois avisa ali" pode parar no "e depois"; trocar a ordem só muda qual metade fica.
- O aviso vai na mesma transação do dado, e com a fila no meu Postgres isso é uma opção no envio.
- Cada passo tem um contrário escrito, inclusive o que deu timeout; o que não tem volta vai por último.
- O workflow durável não repete o que terminou, e repete o que foi interrompido; por isso cada passo tem chave.
- No meu sistema, o processo que pode parar no meio é ___, e a consulta que acha os parados é ___.

Próxima: 5.4, Escalar e medir.
