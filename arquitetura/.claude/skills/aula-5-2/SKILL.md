---
name: aula-5-2
description: Aula 5.2, Idempotência, entrega e ordem. O aluno torna seguro repetir um pedido, da tela ao provedor de pagamento e à fila, com chave de idempotência e consumidor que reconhece repetição, e faz as mensagens de uma conversa serem atendidas em ordem sem parar as outras. Carregue apenas quando o estado indicar esta aula.
user-invocable: false
---

# Aula 5.2: Idempotência, entrega e ordem

**Goal:** o aluno explica por que ninguém consegue garantir que um pedido "aconteceu exatamente uma vez", desenha a proteção que torna a repetição inofensiva nos três lugares onde ela aparece (na API, na chamada ao terceiro e na fila) e garante a ordem das mensagens de uma conversa sem fazer as outras esperarem.

Contexto para discorrer, do seu jeito: o dono do Salão da Praça clica em "Comprar 100 créditos", R$ 49. A tela gira e dá erro. Ele clica de novo. Agora funciona. No dia seguinte há duas cobranças no cartão, 200 créditos na conta e uma mensagem irritada para a Lúcia.

Ninguém errou. O primeiro clique funcionou: cobrou, creditou, e só a resposta se perdeu na volta. Para o dono do salão, "funcionou e não soube" e "não funcionou" têm a mesma cara. E a aula 5.1 acabou de ensinar o Agendê a tentar de novo sozinho, o que torna isso mais frequente.

Uma compra só percorre a aula inteira. Primeiro, por que essa dúvida não tem cura. Depois, como fazer com que repetir não doa: na porta de entrada, na conversa com o provedor de pagamento e na fila que soma os créditos. No fim, outra pergunta da mesma família: quando três mensagens chegam juntas no WhatsApp, em que ordem a IA responde? Como coordenar vários passos que podem parar no meio é a 5.3.

## Antes de começar

- **Timeout quer dizer "não sei"** (5.1): o limite de tempo estourou; o pedido pode ter sido feito ou não.
- **Transação** (4.2): várias escritas no banco que entram todas juntas, ou nenhuma. Vale para o que está **naquele banco**, e para mais nada.
- **Restrição de unicidade** (4.2): o banco recusa a segunda linha com o mesmo valor, mesmo que as duas cheguem no mesmo instante.
- **Fila:** uma lista de trabalhos. Um programa põe, outro (o *worker*, ou consumidor) pega, faz e avisa que terminou.

## Como explicar

### nao-sei-se-executou

**Comece por:** a tela do dono do salão. "Deu erro. Ele foi cobrado?" Espere a resposta. Se ele disser "é só conferir", pergunte: "e se a conferência também der erro?".

**A ideia:** todo pedido pela rede tem ida e volta, e as duas podem se perder. Quem está do lado de cá só vê o silêncio, e o silêncio é igual nos dois casos.

**Mostre:**

```
A. a ida se perdeu        salão ——✗              cobrança         não cobrou
B. a volta se perdeu      salão ——————————————► cobrança  ✗——     COBROU
C. só está demorando      salão ——————————————► cobrança ...      vai cobrar daqui a pouco

O que o salão vê em A, em B e em C:   nada. Igual.
```

Dá para resolver mandando uma confirmação? A confirmação também é uma mensagem, e também se perde. Aí seria preciso confirmar a confirmação. Isso não termina nunca, e há prova de que não termina: é o **problema dos dois generais**. Dois generais só vencem se atacarem juntos, e só se falam por mensageiros que podem ser capturados. Nenhuma quantidade de mensageiros dá certeza aos dois.

Então sobra escolher de que lado errar:

- **No máximo uma vez** (*at-most-once*): mandou, não repete. Pode ser que não aconteça. Serve para o que pode se perder, como contar um clique.
- **Pelo menos uma vez** (*at-least-once*): repete até ter resposta. Pode acontecer duas vezes. É o que quase toda fila e todo webhook fazem.

"Exatamente uma vez" não está no cardápio da rede. O que existe, e resolve, é outra coisa: **entregar pelo menos uma vez e fazer com que a segunda não mude nada**. Uma operação assim, em que repetir tem o mesmo efeito que fazer uma vez, chama-se **idempotente**. O resto da aula é como transformar "cobrar" numa delas.

**Onde confunde:** a propaganda. A página do Supabase Queues diz que a mensagem é entregue *exactly once*, e continua: "dentro de uma janela de visibilidade". Traduzindo: durante alguns segundos só um worker a vê. Se ele morrer antes de avisar que terminou, a janela acaba e outro recebe a mesma mensagem. O certo é ler "exatamente uma vez" e procurar a condição, que está sempre no resto da frase.

**Se ele travar:** você pede para a vizinha regar as plantas, por mensagem, e o telefone dela descarrega. Regou ou não? Se você mandar de novo e ela regar duas vezes, a planta aguenta. Se o pedido fosse "pague a minha conta", não. O problema não está na mensagem repetida; está no pedido que não aguenta repetição.

**Para ir mais fundo:** sistemas que anunciam "exactly-once" de verdade, como o Kafka com transações, garantem isso para o que fica **dentro** deles. Na hora em que o efeito sai (um cartão, um e-mail, um WhatsApp), volta a valer o que está nesta página.

### idempotency-key

**Comece por:** dois pedidos de compra chegam ao servidor, iguais, com dois segundos de diferença. "É a mesma compra repetida ou são duas compras?" Olhando só o conteúdo, não há como saber. Quem sabe é quem clicou.

**A ideia:** se só o cliente sabe, o cliente tem de dizer. No momento em que a pessoa decide comprar, a tela inventa um código único, a **chave de idempotência**, e a manda no cabeçalho `Idempotency-Key`. Se precisar repetir, manda a **mesma** chave. Uma compra nova, decidida de novo, ganha chave nova. A chave identifica a intenção, e não o pedido HTTP.

Do outro lado, o servidor tem uma tabela de compras com a chave como identificador. Cada pedido cai em um de quatro casos:

| A chave... | Quer dizer | O servidor |
|---|---|---|
| nunca apareceu | compra nova | anota a chave e trabalha |
| está pronta | a resposta tinha se perdido | devolve **a mesma resposta**, sem fazer nada |
| está em andamento | o cliente se adiantou | `409`: ainda não terminei, volte logo |
| está lá, com outro valor | erro de quem chama | `422`: esta chave é de outra compra |

**Mostre:** o jeito que parece certo e fura, e o que não fura.

```js
// ERRADO: entre a pergunta e a gravação, o outro pedido também pergunta, e os dois ouvem "não existe"
const existe = await db.query('select 1 from compras where chave = $1', [chave])
if (!existe.rowCount) { await cobrar(); await db.query('insert into compras ...') }
```

```sql
-- CERTO: uma instrução só. O banco deixa um ganhar.
insert into compras (chave, clinica, creditos, trabalhando_ate)
values ($1, $2, $3, now() + interval '10 seconds')
on conflict (chave) do update set trabalhando_ate = excluded.trabalhando_ate
  where compras.resposta is null and compras.trabalhando_ate < now()
    and compras.clinica = excluded.clinica and compras.creditos = excluded.creditos
returning chave
```

Leia com ele, uma linha por vez. Voltou uma linha: a compra é minha, posso trabalhar. Não voltou nada: alguém já a tem, e eu leio a linha para saber em qual dos outros três casos estou. O `trabalhando_ate` cuida do pior dia: se o processo que pegou a compra morrer, a reserva vence em 10 segundos e a próxima tentativa assume. Sem isso, aquela chave responderia 409 para sempre. O prazo da reserva tem de ser maior que o limite de tempo da cobrança: se for menor, outro assume com o primeiro ainda trabalhando.

**Onde confunde:** gerar a chave no lugar errado. Se o código cria uma chave nova dentro da função que faz o `fetch`, cada repetição ganha a sua, e a proteção não existe, embora o cabeçalho esteja lá. Ela nasce uma vez, fora do laço de tentativas, junto da decisão da pessoa.

**Se ele travar:** a senha da padaria. Você pega a 47, faz o pedido e se distrai. Volta ao balcão com a 47: "o seu já está pronto, é este". Se pegar outra senha, vai receber outro pão. A senha não descreve o pão; ela diz **qual pedido é o seu**.

**Para ir mais fundo:** o cabeçalho ainda é um rascunho do IETF (versão 09, de novembro de 2026), e é dele que vêm o 409 e o 422. A Stripe o usa há anos: na API v1, guarda a primeira resposta, até a de erro 500, e pode apagar a chave depois de 24 horas; na v2, a repetição tenta de novo o que falhou. Publique por quanto tempo você guarda a sua: uma repetição que chega depois disso é compra nova. Use um UUID, e nunca um dado pessoal como o e-mail. Fazer um resumo do conteúdo no lugar da chave parece esperto, mas proíbe a pessoa de comprar duas vezes a mesma coisa de propósito.

### efeito-externo

**Comece por:** "a tabela está protegida pela transação. Põe a cobrança do cartão dentro da transação também?". É a pergunta que separa quem entendeu.

**A ideia:** a transação vale para o seu banco. O cartão está no banco de outra empresa: se você desfizer a transação, a cobrança continua lá. Então a pergunta vira: em que **ordem** fazer as coisas, para que parar em qualquer ponto tenha conserto?

1. **Anote a intenção** no seu banco: "vou cobrar a compra 47".
2. **Chame o terceiro com uma chave**, sempre a mesma para essa compra. O provedor de pagamento também tem o problema da vizinha, e muitos aceitam `Idempotency-Key`.
3. **Anote o resultado**, e na mesma transação ponha na fila o aviso "some os créditos".

**Mostre:** percorra a tabela com o dedo e pergunte, em cada linha, o que a próxima tentativa encontra.

| Morreu logo depois de... | O que ficou | A próxima tentativa |
|---|---|---|
| anotar a intenção | reserva sem cobrança | a reserva vence; cobra pela primeira vez |
| cobrar, sem ouvir a resposta | cobrança feita, e você não sabe | cobra com a **mesma chave**; o provedor devolve a que já fez |
| anotar o resultado | tudo pronto | devolve a resposta guardada |

Agora inverta: cobrar primeiro e anotar depois. Morrendo no meio, existe uma cobrança no cartão e nenhuma linha no Agendê. Quem descobre é o cliente, na fatura. A regra: **nunca um efeito lá fora antes de um registro aqui dentro.**

**Onde confunde:** duas chaves diferentes. A primeira vai do navegador até você; a segunda, de você até o provedor. A segunda pode ser derivada da primeira, mas não pode ser sorteada na hora da chamada, ou a repetição cobra outra vez.

E não deixe a transação aberta enquanto espera o provedor. São conexões do banco paradas por causa da internet dos outros, e é assim que um pagamento lento derruba a agenda. Uma transação curta antes, a chamada, uma transação curta depois.

**Se ele travar:** o caixa que anota "vou dar R$ 50 de troco ao cliente da mesa 3" antes de abrir a gaveta. Se for interrompido, o papel mostra onde parou. Quem só anota depois, no susto, não sabe se já deu.

**Para ir mais fundo:** e se o terceiro não aceita chave? Procure um campo seu que ele guarde (uma referência externa) e **pergunte antes de repetir**: "existe cobrança com a referência 47?". Se nem isso houver, escolha de propósito de que lado errar. Um lembrete de consulta repetido é chato, e um perdido faz o paciente faltar: repita. Uma cobrança repetida é pior do que uma atrasada: não repita, e deixe para uma pessoa. Em qualquer caso, uma vez por dia, compare a sua lista com a do provedor. Essa **conciliação** pega o que todo o resto deixou passar.

### consumidor-idempotente

**Comece por:** a cobrança está certa, uma só. O aviso "some 100 créditos à compra 47" está na fila. O worker soma e, antes de dizer à fila que terminou, o servidor reinicia. O que a fila faz?

**A ideia:** ela entrega de novo, e está certa: do lado dela, é o caso B lá do começo. Quem consome tem de reconhecer o que já fez. Dois jeitos:

- **Operação que já nasce segura.** "O plano da clínica é *pro*" pode ser gravado dez vezes. "Some 100" não pode. Sempre que der, mande o valor final, e não a diferença.
- **Caderno de entrada** (*inbox*). Uma tabela com o id de cada aviso já tratado. Antes de fazer, tente anotar o id. Se já estava lá, não faça nada e diga que terminou.

**Mostre:** as duas linhas na **mesma transação**.

```js
const { rowCount } = await tx.query('insert into creditos_lancados (compra) values ($1) on conflict do nothing', [compra])
if (rowCount === 0) return                     // já somei esta; a fila pode dar por encerrado
await tx.query('update clinicas set creditos = creditos + $2 where id = $1', [clinica, creditos])
```

Se a anotação e a soma fossem separadas, uma queda entre as duas deixaria ou soma sem anotação (soma de novo), ou anotação sem soma (crédito perdido). Medido no laboratório, com 100 compras de 100 créditos e uma fila que às vezes repete: sem o caderno entraram 14.400 créditos; com ele, 10.000.

Falta o aviso que **nunca** dá certo: um áudio corrompido, um campo que o código não esperava. A fila entrega, falha, entrega, falha. É a **mensagem veneno**. Por isso toda fila tem um limite de tentativas, e o que passa do limite vai para outra fila, a **DLQ** (*dead letter queue*, a fila das mortas). Lá ela espera uma pessoa.

**Onde confunde:** achar que a DLQ resolve. Ela só guarda. Uma DLQ que ninguém olha é um lugar educado de perder dado. Ela precisa de um alerta quando deixa de estar vazia, e de um jeito de devolver a mensagem à fila depois do conserto.

**Se ele travar:** o carteiro traz a mesma conta duas vezes. Você não paga de novo porque olha o número e lembra: "esta já foi". A tabela é essa lembrança, e o número da conta é o id.

**Para ir mais fundo:** o caderno só protege o que está no mesmo banco. Se o worker **manda um WhatsApp**, a mensagem não cabe na transação: volte ao marco anterior e use a chave do provedor. Webhook é a mesma coisa vista da porta: o provedor repete até você responder, e o id do evento é a chave (3.3). E guarde os ids por mais tempo do que a fila consegue repetir, ou o caderno esquece cedo demais.

### ordem-por-chave

**Comece por:** a pergunta de previsão do marco. O paciente da Clínica Aurora escreve três mensagens em dois segundos: "oi", "quero remarcar", "pode ser quinta?".

**A ideia:** uma fila com vários workers entrega em ordem, mas não **termina** em ordem. Três workers pegam as três mensagens quase juntos, cada um chama a IA, e a que for mais rápida responde primeiro. Nenhuma das três respostas sabe das outras.

Um worker só resolveria, e faria as 40 clínicas da Bem Viver esperarem um paciente demorado. O que se quer é ordem **dentro** da conversa e paralelo **entre** conversas. Em filas, isso é ordem por **chave**: cada mensagem leva o id da conversa, e a fila só libera a próxima daquela conversa quando a anterior terminou. O nome de catálogo é *Sequential Convoy*, um comboio por chave.

**Mostre:** o que o laboratório imprime, com cinco workers.

```
fila comum         conversa-1   respostas na ordem: 3, 2, 1
ordem por chave    conversa-1   respostas na ordem: 1, 2, 3      (até 5 conversas ao mesmo tempo)
```

```js
await boss.createQueue('atender-mortas')          // a das mortas tem de existir antes
await boss.createQueue('atender', { policy: 'key_strict_fifo', retryLimit: 1, deadLetter: 'atender-mortas' })
await boss.send('atender', mensagem, { singletonKey: mensagem.conversa })
```

Ganhou-se a ordem e pagou-se um preço: **uma mensagem veneno agora trava a conversa inteira**. A fila não pode pular a primeira sem quebrar a promessa que fez. No `pg-boss` há uma surpresa que vimos rodando: a fila das mortas recebe uma **cópia**, e o original, falho, continua segurando a chave. O paciente fica sem resposta nenhuma, e nenhum erro novo aparece. Quem trata a morta tem de anotar o caso para uma pessoa e só então soltar a conversa, com `boss.deleteJob('atender', morta.sourceId)`. Em outras filas, mandar para as mortas já solta. Descubra como é a sua antes de precisar.

Falta uma melhoria que nem é de fila. Três mensagens em dois segundos são uma pergunta só. Em vez de três respostas, espere a pessoa parar de digitar por uns segundos e responda uma vez. Isso é **debounce**. Na fila vai só "a conversa 12 tem novidade", e cada mensagem empurra o prazo; ao rodar, o worker lê no banco tudo o que ainda não foi respondido.

**Onde confunde:** a chave grossa. Se a chave for a clínica, e não a conversa, a Bem Viver inteira anda em fila indiana. A chave é a menor coisa que precisa de ordem.

**Se ele travar:** o supermercado com cinco caixas. Se a sua família se divide em três caixas, cada um sai numa hora. Se vão todos no mesmo, saem em ordem, e os outros quatro caixas seguem livres. A quebra da analogia ensina: se o cartão de alguém trava, a família inteira para ali.

**Para ir mais fundo:** no `pg-boss` 12, a política `singleton` também segura uma mensagem por chave de cada vez, mas deixa a segunda passar enquanto a primeira espera uma nova tentativa, e a ordem se perde justamente quando algo falha. O `sendDebounced` tem um nome que engana: usa janelas fixas de tempo e pode descartar mensagens; para esperar o silêncio, use `upsert` com `startAfter`. E a ordem estrita custa mais para o banco quanto mais chaves diferentes estão esperando.

## Marcos

`node .claude/scripts/trilha.js milestone 5.2 <id>`:

- `nao-sei-se-executou`: ele explica por que A, B e C são iguais para quem espera, e por que o caminho é tornar a repetição inofensiva. Caça quem propõe "confirmar a confirmação" e quem acredita no *exactly-once* da propaganda.
- `idempotency-key`: ele diz quem gera a chave, quando ela muda e o que o servidor faz nos quatro casos. *Conceito:* o agente dele escreveu `headers: { 'Idempotency-Key': crypto.randomUUID() }` dentro da função que tenta três vezes; o que isso protege? Caça quem procura antes de gravar e quem usa o conteúdo como chave.
- `efeito-externo`: ele põe a intenção antes, a chamada com chave no meio e o resultado depois, e percorre as três mortes. Caça quem põe a cobrança dentro da transação e quem cobra antes de anotar.
- `consumidor-idempotente`: ele escolhe entre valor final e caderno de entrada, com o caderno na mesma transação, e diz quem olha a DLQ. *Aplicação:* no sistema dele, qual worker ou webhook faz algo que dói se rodar duas vezes, e o que acontece hoje se rodar? Caça quem acha que a fila resolve por ele.
- `ordem-por-chave`: ele separa ordem dentro da conversa de paralelo entre conversas, e sabe o preço da mensagem veneno. *Previsão, antes:* três mensagens da mesma pessoa, cinco workers, a primeira pergunta é a mais difícil para a IA; em que ordem saem as respostas? Caça quem responde "na ordem, porque é uma fila" e quem propõe um worker só.

## Caso real

Twilio, 18 de julho de 2013. Uma falha de rede fez as cópias do banco de saldos, um Redis, pedirem ressincronização todas ao mesmo tempo, e o principal ficou sobrecarregado. Ao reiniciá-lo, ele leu a configuração errada: perdeu os saldos e subiu aceitando só leitura.

O sistema de recarga automática seguia uma regra razoável: a cada uso, se o saldo está baixo, cobre o cartão e some o valor. O saldo lido era zero. Cobrava. Tentava gravar o novo saldo, e o banco não aceitava. No uso seguinte, o saldo ainda era zero, e cobrava de novo. Cerca de 1,4% dos clientes foram atingidos, alguns com várias cobranças seguidas e a conta suspensa. A empresa devolveu o dinheiro e deu crédito.

Conte depois do marco `efeito-externo` e pergunte: qual linha da tabela das mortes é esta? A correção deles é a regra da aula: se o saldo não existe, ou não pode ser gravado, não se cobra.

## Laboratório

Opcional para concluir a aula. Na oficina, de 40 a 45 minutos, em duas partes que se podem fazer em dias diferentes.

`node ../arquitetura/oficina-kit/kit.mjs preparar 5.2` cria `labs/5.2`, com os passos no `LEIA.md`. O banco é um Postgres de verdade; o provedor de pagamento é de mentira e, a cada quatro cobranças, faz uma e perde a resposta.

**Parte A, a compra.** `node medir.mjs compras` faz 100 compras de 100 créditos.

1. **Prever** quantas cobranças e quantos créditos. *Esperado ao medir:* perto de 150 cobranças e de 14.000 créditos.
2. **A chave**, em `comprar.mjs`: reservar, cobrar com chave, gravar a resposta junto do aviso. *Esperado:* 100 cobranças, `422` com outro valor, `201 e 409` nos pedidos simultâneos, e a compra abandonada termina. Se as compras não terminam, ele está respondendo 409 a uma reserva que já devia ter vencido.
3. **O caderno**, em `creditar.mjs`. *Esperado:* 10.000 créditos, com a fila entregando mais de 100 avisos.

**Parte B, a conversa.** `node medir.mjs conversas` manda três mensagens em cada uma de 20 conversas.

4. **Prever e medir** a ordem. *Esperado:* `3, 2, 1` na conversa-1.
5. **Ordem por chave**, em `atender.mjs`. *Esperado:* 20 de 20 em ordem, e a conversa `com-veneno` travada, sem nenhuma resposta. Deixe ele explicar o porquê antes de resolver.
6. **Soltar a conversa.** *Esperado:* `com-veneno` responde 2, 3, e a mensagem 1 aparece em "para alguém olhar".

`kit.mjs conferir 5.2` refaz as duas medidas em uns 40 segundos. Em produção a fila pode ser esta mesma, o `pg-boss` no Postgres que ele já tem.

## Para fixar

No fim, ele deveria conseguir dizer, sem olhar:

- A rede não me diz se aconteceu; eu faço com que repetir não mude nada.
- A chave nasce quando a pessoa decide, é a mesma em toda repetição, e o banco escolhe quem ganha numa instrução só.
- Anoto a intenção, chamo com chave, anoto o resultado. Nunca um efeito lá fora sem registro aqui dentro.
- A fila entrega de novo; o meu worker reconhece. E alguém olha a fila das mortas.
- A ordem é por ___ (a menor coisa que precisa dela), e sei como soltar a chave quando uma mensagem trava.

Próxima: 5.3, Consistência entre serviços: outbox, sagas e execução durável.
