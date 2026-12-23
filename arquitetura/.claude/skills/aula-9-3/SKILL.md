---
name: aula-9-3
description: Aula 9.3, Estratégia de testes. O aluno decide que confiança precisa comprar e em que camada cada regra se prova (estático, unidade, integração, contrato, ponta a ponta, eval), o que nunca se finge, de onde vêm os dados de teste e o que roda no PR, antes e depois do deploy. Carregue apenas quando o estado indicar esta aula.
user-invocable: false
---

# Aula 9.3: Estratégia de testes: o que provar, em que camada

**Goal:** o aluno pega uma regra do sistema dele e diz em que camada ela se prova, o que ali é de verdade e o que é fingido, e em que momento roda; e justifica por que as outras camadas não provariam, ou custariam mais.

Contexto para discorrer, do seu jeito: Lúcia pede ao agente "escreva testes para o débito de créditos". Ele devolve quarenta, todos verdes, 94% de cobertura. Na terça, o Salão da Praça, com um crédito, clica duas vezes num botão lento e o saldo fica negativo. Os quarenta testes continuam verdes. Nenhum mentiu de propósito: todos rodaram contra um banco de mentira, que atende um pedido por vez e nunca erra.

A pergunta da aula não é "quantos testes?", é "do que eu preciso ter certeza, e onde dá para ter essa certeza pelo menor preço?". O caminho: para que serve um teste, as duas figuras famosas e o que elas esquecem, uma camada por regra, de onde vêm os dados, e quando cada coisa roda. A aula 9.1 vigiou o desenho; esta prova o comportamento. É a última aula da trilha: o que vem depois é o projeto.

## Antes de começar

- **Teste automático:** código que chama o seu código, compara o resultado com o esperado e termina em zero ou não. Só isso.
- **RLS e papel** (6.2): o Postgres decide que linhas mostrar conforme o usuário que pergunta.
- **Eval** (7.2): casos fixos com critério de acerto, para medir uma resposta de IA que nunca sai igual duas vezes.
- **CI:** a máquina que roda as conferências em cada PR.

## Como explicar

### para-que-serve-teste

**Comece por:** "você tem uma tarde para escrever cinco testes no seu sistema, e só cinco. Quais?". A resposta dele já é uma estratégia. Guarde e volte a ela no fim.

**A ideia:** teste compra confiança para mudar. Cada um custa três vezes: para escrever, para esperar em todo PR e para consertar quando o código muda sem estar errado. Só vale o que custaria caro descobrir pelo cliente: dinheiro, dado de um aparecendo para outro, agendamento perdido.

Um bom teste também é uma especificação. "Com um crédito e dez pedidos juntos, um passa e nove são recusados" diz a regra melhor que um parágrafo, e a máquina confere.

Cobertura responde a outra pergunta. Ela conta que linhas foram executadas, não se alguém conferiu o resultado. Serve para achar o que ninguém exercita. Quando vira meta, aparece teste que executa a linha e não verifica nada.

**Mostre:** dois testes da mesma função. Os dois cobrem as mesmas linhas.

```js
test('debita', async () => { await debitar(db, 'aurora') })            // passa sempre

test('um crédito e dez pedidos juntos: só um passa', async () => {
  await comSaldo('aurora', 1)
  const respostas = await Promise.all(dez(() => debitar(db, 'aurora')))
  assert.equal(respostas.filter(Boolean).length, 1)
  assert.equal(await saldo('aurora'), 0)
})
```

Pergunte: quebro a função de propósito, trocando o menos por mais. Qual fica vermelho? Esse é o exame de qualquer teste, o mesmo dos guardiões da 9.1.

**Quando não vale:** tela que muda toda semana e protótipo não pagam teste. Bug que já aconteceu paga quase sempre: o teste nasce vermelho, com o bug, e o conserto o deixa verde.

**Onde confunde:** o agente escreve teste em segundos, então parece de graça. Ele tende a escrever teste que confirma o que o código faz, inclusive o erro. Peça a regra primeiro, nas suas palavras; o teste sai dela, e não do código.

**Se ele travar:** o cinto de segurança não se avalia por estar bonito no banco. Alguém precisa puxar com força.

### piramide-e-trofeu

**Comece por:** duas pessoas boas discordam. Uma diz "faça muitos testes de unidade". A outra, "faça poucos; a maioria de integração". Quem está errado?

**A ideia:** primeiro os nomes, pelo que está ligado durante o teste.

- **Unidade:** uma regra sozinha, sem banco nem rede. Milissegundos.
- **Integração:** o seu código com uma peça de verdade ao lado, quase sempre o banco. Dezenas ou centenas de milissegundos.
- **Ponta a ponta:** um navegador clicando no sistema inteiro. Segundos, e quebra por qualquer motivo.

A **pirâmide** diz: muitos na base, poucos no topo, porque embaixo é rápido e aponta o lugar do erro. O **troféu** põe uma camada estática embaixo (tipos e linter) e engorda o meio, porque teste parecido com o uso real dá mais confiança.

As duas são respostas a sistemas diferentes. Onde a regra mora em contas complicadas, a pirâmide faz sentido. No Agendê, e em quase todo SaaS pequeno sobre Postgres, a regra mora **entre** o código e o banco: a transação, a RLS, a chave única. Testar o código sozinho testa a metade que raramente falha. Por isso o formato dele tende ao troféu.

**Mostre:** o débito de crédito, visto por cada camada. Foi rodado num Postgres de verdade.

```js
async function debitar(db, clinica) {
  const { rows } = await db.query('select saldo from creditos where clinica_id = $1', [clinica])
  if (rows[0].saldo < 1) return false
  await db.query('update creditos set saldo = saldo - 1 where clinica_id = $1', [clinica])
  return true
}
```

```
banco fingido, um pedido depois do outro    aceitou 1 de 2,  saldo 0      verde
Postgres, dez pedidos juntos                aceitou 10 de 10, saldo -9    vermelho
Postgres, dez juntos, com o conserto        aceitou 1 de 10, saldo 0      verde
```

O conserto tem duas partes: o `update` ganha `and saldo >= 1`, e a função responde pelo que ele mudou, com `return rowCount === 1` (quantas linhas o `update` alterou) no lugar de `return true`. Só com a primeira, o saldo para em 0, mas a função ainda diz "sim" a quem não pagou (numa rodada, a 8 de 10). Por isso o teste confere as duas coisas, quantos passaram e o saldo.

O teste do banco fingido não está mal escrito. Está na camada errada: a regra é sobre simultaneidade, e o fingido não tem simultaneidade. Na segunda linha o número varia a cada rodada (já saiu 4 e saldo -3), e isso também ensina: corrida se prova pelo limite que nunca pode ser passado.

**O que se ganha e se perde:** integração custa subir um Postgres no teste, e segundos a mais. Em troca, pega a classe de erro que mais dói.

**Onde confunde:** discutir proporção ("temos 70% de unidade?"). Ninguém quebra por proporção errada. Quebra por regra provada onde não dá para prová-la.

**Se ele travar:** provar a massa, provar o recheio e provar a torta. Massa e recheio bons não garantem a torta; e, se a torta saiu ruim, prová-la não diz de quem é a culpa.

**Para ir mais fundo:** no Google o corte é outro: pequeno roda num processo só, médio numa máquina, grande em várias. A proporção sugerida é perto de 80, 15 e 5. Esse critério é mais honesto que o nome, porque diz o que o teste pode tocar, e portanto quanto demora e quanto falha à toa.

### cada-camada-prova

**Comece por:** a previsão do marco, sobre o teste de permissão com banco fingido.

**A ideia:** cada regra tem uma camada em que se prova pelo menor preço. Escolha essa, e não repita nas outras. A pergunta que acha a camada: **o que precisa ser de verdade para este erro poder acontecer?**

**Mostre:**

| Camada | Prova | De verdade | Fingido |
|---|---|---|---|
| estática | a forma: tipos, fronteira entre módulos | o código, que só é lido | nada: o programa nem roda |
| unidade | conta e decisão: horários livres, preço de um plano | a função | nada, ou o relógio |
| integração | o que o banco garante: transação, permissão, chave única | código e Postgres | provedor de fora |
| contrato | o combinado entre dois lados (3.2) | os dois formatos | o outro lado |
| ponta a ponta | que as peças estão ligadas | tudo o que é seu | pagamento e WhatsApp, no modo de teste |
| eval | que a resposta da IA serve | o modelo e o prompt | os dados do cliente |

Uma linha merece ser dita devagar. **Autorização nunca se prova com banco fingido.** O teste fingido diz "quando o banco devolver vazio, mostro vazio". A pergunta era se o banco devolve vazio. O teste que serve tem dois clientes, usa o papel comum e tenta passar para o outro lado:

```
Aurora lê paciente da Praça        []                          sem erro
Aurora altera paciente da Praça    0 linhas                    sem erro
Aurora cria paciente na Praça      42501, viola a policy       erro
```

Leitura e alteração barradas não dão erro: voltam vazias. Teste que só confere "não deu erro" passa com ou sem proteção. Confira a contagem, e que a linha do outro continua igual. E confira o contrário também: que a Aurora vê os próprios pacientes, porque uma policy que barra todo mundo passaria.

O outro engano comum é provar a resposta do assistente pela tela, procurando uma frase exata. Ela muda a cada chamada, e o teste falha à toa. A tela prova que uma resposta chegou; se é boa, quem diz é o eval.

**Quando a regra não vale:** dinheiro pode merecer duas camadas, a integração que prova a regra e uma jornada que prova que a tela a chama. A segunda verifica a ligação, e não a conta de novo.

**Onde confunde:** achar que fingir é errado. Finge-se o que é dos outros, é caro ou é lento: o provedor de pagamento, o LLM. Não se finge a peça onde o erro mora.

**Se ele travar:** o simulador de voo ensina procedimento, e ninguém o usa para saber se a asa aguenta.

**Para ir mais fundo:** o fingido envelhece. O provedor muda um campo, o seu fingido não, e tudo segue verde. O remédio é um teste pequeno, uma vez por dia, contra o ambiente de teste do provedor, que confere só o formato. No Supabase, há dois caminhos para a RLS: `supabase test db`, com testes em SQL que se desfazem no fim, e testes pelo cliente, com dois usuários entrando de verdade; o segundo passa também pelo login e pela API. Os dois pedem o Supabase local, que usa contêineres; um Postgres comum com as mesmas migrações prova as policies, desde que você recrie os papéis e as funções de `auth` que elas usam.

### dados-de-teste

**Comece por:** "o jeito mais rápido de ter dado realista é copiar produção. O que tem de errado nisso, num sistema com dado de saúde?".

**A ideia:** cópia de produção leva o paciente para o notebook, para o CI e para o log do CI, e cada um vira um lugar onde o dado vaza. Trocar o nome não basta: data de nascimento, bairro e procedimento apontam a pessoa. O dado de teste se fabrica. O **seed sintético** é um programa que cria clínicas, pacientes e agendamentos inventados, sempre os mesmos, porque parte de um número fixo.

Falta uma coisa que se esquece: **tamanho**. Consulta ruim é rápida em tabela vazia. O seed precisa de dois modos: pequeno, para os testes de regra, e grande, com volume parecido ao real, para as consultas que mais rodam.

Cada teste começa do zero. Se o segundo depende do que o primeiro deixou, um dia a ordem muda e ninguém entende a falha.

| Jeito | Bom para | Cuidado |
|---|---|---|
| abrir transação e desfazer no fim | quase tudo; rápido | não serve para provar concorrência, que precisa de várias conexões e de commit |
| recriar o banco do zero | concorrência, migrações | mais lento: uma vez por rodada |
| cada teste cria a sua clínica, com id novo | testes em paralelo | não conferir totais da tabela inteira |

**Mostre:** três coisas que se fingem para o teste não depender do dia.

```js
const agora = () => new Date('2027-03-01T12:00:00Z')        // relógio: "venceu ontem" vale todo dia
const fila  = { itens: [], enviar(t) { this.itens.push(t) } } // confere o que foi pedido, sem worker
const llm   = async () => ({ intencao: 'marcar', hora: '14:00' }) // resposta fixa: testa o seu código
```

O terceiro é honesto só para o seu lado: "se o modelo disser 14:00, o horário certo é reservado". Se o modelo entende o cliente, isso é eval. E não esqueça a resposta ruim: o fingido também precisa devolver lixo, demorar e falhar.

**Onde confunde:** a fila fingida prova que o trabalho foi pedido, e não que ele sobrevive a uma queda nem que roda uma vez só. Isso precisa da fila de verdade (5.2).

**Se ele travar:** a cozinha de teste do restaurante usa ingrediente comum, e não a comida da mesa do cliente.

**Para ir mais fundo:** quando só o dado real reproduz o defeito, investigue no ambiente onde ele já está, com acesso registrado, e leve para o teste apenas a forma do problema: "paciente com dois convênios e nome vazio".

### o-que-roda-onde

**Comece por:** o CI do Agendê leva 25 minutos. O que as pessoas começam a fazer? (Juntam cinco mudanças num PR, abrem outra coisa enquanto esperam, pedem para pular "só hoje".)

**A ideia:** lento demais, o teste muda o comportamento do time, e para pior. Por isso o tempo é parte do desenho. Rápido e certeiro roda sempre; lento roda menos vezes; e há coisa que só se sabe em produção.

**Mostre:**

| Quando | O que roda | Teto | Se falhar |
|---|---|---|---|
| em todo PR | estático, unidade, integração, contrato | 10 min | não entra |
| no PR que toca prompt ou modelo | também o eval (7.2) | alguns minutos e centavos | não entra |
| antes de liberar | de três a cinco jornadas de ponta a ponta | 15 min | não libera |
| depois de liberar | uma jornada sintética, de tempos em tempos | contínuo | avisa alguém, ou volta |

A **verificação sintética** é um cliente falso, numa clínica falsa em produção, que marca um horário a cada tantos minutos. Pega o que nenhum teste pega: certificado vencido, variável esquecida, provedor fora. Precisa ficar fora dos relatórios, não cobrar ninguém e não mandar mensagem a pessoa real.

As jornadas de ponta a ponta são as que param o negócio se quebrarem: entrar, agendar, pagar. Cinco, não cinquenta.

Uma conta para ele fazer, com os números do sistema dele:

```
estático               1 min
unidade     300 testes, 5 s
integração  120 testes a 0,2 s, mais 40 s para subir o banco    cerca de 1 min
instalar e preparar    2 min                                    total: perto de 4 min
```

**O teste instável:** passa e falha sem o código mudar. Com um deles, o time aprende a clicar em "rodar de novo", e aí o vermelho verdadeiro também ganha um clique. Trate como dívida (9.1): sai do caminho do PR no mesmo dia, com dono e prazo curto; vencido o prazo, conserta ou apaga. Causa comum é esperar um tempo fixo em vez de esperar o acontecimento.

**Onde confunde:** repetir automaticamente o que falhou deixa tudo verde e esconde. Se repetir, conte quantas vezes, e olhe a conta.

**Se ele travar:** o aeroporto. Todos passam no raio X, alguns na revista, e a torre acompanha o voo depois que ele saiu.

**Para ir mais fundo:** o livro do Google dá a escala: com 0,1% de falha à toa e dez mil testes por dia, são umas dez investigações diárias por nada; perto de 1%, o time para de acreditar. Os números são grandes, a proporção vale para qualquer tamanho.

### Agora, depois, exagero

| Agora, de 1 a 5 pessoas | Quando crescer | Exagero |
|---|---|---|
| integração em dinheiro, permissão e isolamento; três jornadas | contrato entre times, seed grande toda noite | meta de cobertura no CI |
| seed pequeno, inventado | ambiente por PR, com dados inventados | cópia de produção "anonimizada" para todo mundo |
| uma verificação sintética | uma por jornada crítica | cem testes de ponta a ponta |

## Marcos

`node .claude/scripts/trilha.js milestone 9.3 <id>`:

- `para-que-serve-teste`: ele diz que confiança cada teste compra e a que preço, e sabe que linha coberta não é linha conferida. *Conceito:* 94% de cobertura e o saldo ficou negativo; como os dois convivem? Caça quem usa cobertura como meta, e quem deixa o agente tirar o teste do próprio código.
- `piramide-e-trofeu`: ele distingue as camadas pelo que está ligado e escolhe o formato pelo lugar onde a regra mora. Peça onde mora a regra mais cara do sistema dele. Caça quem decora a proporção.
- `cada-camada-prova`: ele acha a camada perguntando o que precisa ser de verdade para o erro acontecer. *Previsão, antes:* apago a policy de `pacientes`; o teste de permissão, com banco fingido, fica vermelho? *Aplicação:* que três coisas o teste da RLS confere, se leitura barrada não dá erro? Caça mock em autorização e frase exata do assistente na tela.
- `dados-de-teste`: ele fabrica dado sem copiar produção, isola um teste do outro e diz o que relógio, fila e LLM fingidos deixam de provar. *Aplicação:* todos os testes passam e a consulta nova trava produção; o que faltava no banco de teste? Caça "a gente anonimiza".
- `o-que-roda-onde`: ele distribui o que roda no PR, antes e depois, com teto de tempo, e trata instável como dívida. Volte aos cinco testes do começo: ele ainda escolheria os mesmos? Caça quem põe tudo no PR.

## Caso real

A Photoroom, que faz edição de fotos com IA, contou em outubro de 2026 um incidente num banco de cerca de 10 TB. Uma mudança reescreveu a consulta que confere a assinatura do usuário. Era pequena, e os testes passaram. Em produção, o Postgres passou a varrer milhões de linhas: 1,3 segundo de processador por consulta, umas vinte por segundo. São 26 segundos de trabalho pedidos a cada segundo, e o processador do banco foi a 100%. Voltar a versão resolveu.

Eles escrevem o motivo com todas as letras: os testes rodavam contra um banco quase vazio. A regra estava provada; o custo, não. Conte depois de `dados-de-teste` e pergunte qual camada pegaria. É a integração, com seed grande, e uma pergunta a mais: o plano da consulta (`EXPLAIN`) usa índice? Vale contar também o que fizeram com lições assim: transformaram em verificação automática, porque lá se publica centenas de vezes por semana, muitas vezes com código de agente. É a 9.1.

## Fluência

Em texto, no caderno: `caderno/12-testes.md`. De 20 a 30 minutos, depois da aula. Você escolhe seis itens, adaptados ao sistema dele, um de cada tipo:

1. o débito de crédito, ou outra regra de dinheiro;
2. uma policy de RLS, ou outra regra de quem vê o quê;
3. o aviso de pagamento que chega duas vezes;
4. a jornada principal, como agendar;
5. a resposta do assistente (sem IA no sistema, use a do Agendê);
6. uma regra de arquitetura, como "a cobrança não importa a IA".

Para cada um, uma linha: a camada que prova e por quê, o que ali é de verdade, o que é fingido, e quando roda. No fim, a conta do tempo do PR, com os números que ele estima.

**Passa se:** cada item tem uma camada só, com o motivo; nenhum teste de permissão usa banco fingido; a resposta do assistente é provada por eval, e não pela tela; e a conta do PR fica abaixo de 10 minutos.

Ao corrigir, escolha um item e pergunte: "que erro passaria por esse teste sem ser visto?". Todo teste tem um. Se ele não acha nenhum, ainda não entendeu o que a camada finge.

## Para fixar

No fim, ele deveria conseguir dizer, sem olhar:

- Teste compra confiança para mudar; eu compro onde o erro custa caro.
- A camada certa é a mais barata em que o erro ainda consegue acontecer.
- Permissão, dinheiro e isolamento se provam contra um Postgres de verdade; resposta de IA, com eval.
- Dado de teste se fabrica, em dois tamanhos; o vazio esconde a consulta ruim.
- No meu sistema, o próximo teste que vou escrever é ___, na camada ___, porque ___.

Próxima: P9, Projeto final. Gancho: ele tem as peças todas no caderno; falta um documento que outra pessoa consiga ler, questionar e usar sem ele do lado.
