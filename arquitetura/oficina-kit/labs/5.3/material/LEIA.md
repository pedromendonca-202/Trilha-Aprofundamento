# Laboratório 5.3: o cadastro que para no meio

De 40 a 45 minutos, em duas partes que se podem fazer em dias diferentes. O Claude da oficina pode escrever código com você; a previsão e a explicação são suas.

| Arquivo | O que é |
|---|---|
| `registrar.mjs` | **é este que você muda** na parte A |
| `cadastro.mjs` | **é este que você muda** na parte B |
| `servicos.mjs` | o banco, o pagamento e o WhatsApp. Não mexa, mas **leia**: diz como cada passo se repete e se desfaz |
| `medir.mjs`, `morrer.mjs`, `trabalhador.mjs`, `mundo.mjs` | quem liga, mata e conta. Não mexa |

O banco é um Postgres de verdade (porta 4539), os serviços de fora são de mentira (4531 e 4532) e continuam de pé quando o Agendê morre. Os comandos rodam de dentro desta pasta. Só morrem processos que o próprio laboratório abriu.

## Parte A: a clínica que ninguém ficou sabendo

### 1. Preveja (3 min)

Leia `registrar.mjs`: duas linhas, uma grava a clínica e a outra manda o aviso. Escreva em `previsao.txt`: se o processo morrer entre as duas, o que fica? E se você trocar a ordem delas?

### 2. Meça (2 min)

```
node medir.mjs aviso
```

O programa chama o seu `registrar()` várias vezes e derruba o processo depois da primeira ida ao banco, depois da segunda, e assim por diante. Esperado:

```
o processo morre logo depois de    clínica no banco   aviso na fila
o insert da clínica                sim                não     <-- um lado sabe, o outro não
o envio para a fila                sim                sim
(não morre)                        sim                sim
```

Troque a ordem das duas linhas e meça de novo. A seta continua lá, com o defeito do outro lado.

### 3. Uma transação só (10 min)

Abra uma transação, grave a clínica, mande o aviso **com a opção `db`** apontando para ela e confirme. O comentário no alto do arquivo mostra a forma.

Esperado: aparecem mais linhas (`begin`, `commit`), e em todas os dois lados dizem a mesma coisa: antes do `commit`, nenhum; depois, os dois.

## Parte B: o cadastro em cinco passos

Criar a clínica no banco, criar o cliente no pagamento, reservar o número de WhatsApp, ativar e mandar as boas-vindas. A partir do segundo passo a clínica é cobrada todo mês. O terceiro pode ser recusado de vez.

### 4. Preveja e meça (5 min)

Serão 30 cadastros. Um a cada cinco não consegue número; na `clinica-7`, o pagamento cria o cliente e nunca responde; um pedido em cada onze recebe um 503 passageiro; e o processo é morto no meio. Escreva: quantas clínicas ficam paradas, e quantas são cobradas sem poder usar o sistema?

```
node medir.mjs cadastro
```

Esperado: entre 10 e 15 clínicas paradas em "criando" e perto de 10 clientes cobrados sem ter clínica ativa. Os números mudam um pouco a cada vez, e o processo morre duas vezes. As mensagens de erro que aparecem no caminho são do seu código falando.

### 5. Um caderno de progresso (10 min)

Transforme `cadastrar` num workflow durável do DBOS. As peças:

```js
import { DBOS } from '@dbos-inc/dbos-sdk'

const passo = (name, fazer) => DBOS.runStep(fazer, {
  name, retriesAllowed: true, maxAttempts: 3, intervalSeconds: 0.2,
  shouldRetry: (e) => !(e instanceof Recusado),
})
const duravel = DBOS.registerWorkflow(cadastrar, { name: 'cadastrar' })
// em iniciar():  await DBOS.startWorkflow(duravel, { workflowID: clinica })(clinica)
```

Cada chamada a `servicos.mjs` vira um `await passo('nome', () => ...)`. O `maxAttempts` do DBOS conta a primeira tentativa.

Esperado: 23 ativas, embora o processo tenha morrido e ninguém tenha repetido os pedidos. Continuam erradas as 7 que não tinham como dar certo, paradas em "criando", e umas poucas clínicas com cliente, número ou e-mail repetido. Por que repetido, se o workflow lembra dos passos?

### 6. A chave de cada passo (3 min)

O DBOS lembra dos passos que **terminaram**. O que foi interrompido roda de novo desde o começo. Passe uma chave que não muda, feita do nome do passo e da clínica, para `criarCliente`, `reservarNumero` e `mandarBoasVindas`.

Esperado: zero em "repetido" e em "e-mail mais de uma vez".

### 7. O desfazer (10 min)

Quando um passo falha de vez, desfaça os anteriores, do último para o primeiro, cada desfazer também dentro de um `passo`, com mais tentativas. Duas perguntas para decidir antes de escrever:

- no caso da `clinica-7`, `criarCliente` termina em erro. O cliente existe? Então em que momento o desfazer dele tem de entrar na lista?
- a partir de qual passo não se desfaz mais, só se insiste?

Esperado: 23 ativas, 7 canceladas, zero em todas as outras linhas, e agora o processo morre três vezes, uma delas no meio de um desfazer.

## Confira

Na pasta da oficina:

```
node ../arquitetura/oficina-kit/kit.mjs conferir 5.3
```

Leva uns 40 segundos. Em produção as ferramentas são estas mesmas, com o DBOS apontado para o seu Postgres. O que muda é ter mais de um processo de pé: aí alguém precisa decidir quem retoma o trabalho de quem morreu.
