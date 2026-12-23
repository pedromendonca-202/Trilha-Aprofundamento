# Laboratório 7.5: o reembolso que esperava na memória

De 35 a 45 minutos. O Claude da oficina pode escrever código com você; a previsão e as decisões são suas.

Um agente atende pedidos de reembolso da Clínica Aurora. Ele consulta o agendamento, propõe um valor e **espera uma pessoa aprovar**. Só depois o dinheiro sai. No papel está certo. O defeito está em onde a espera mora.

| Arquivo | O que é |
|---|---|
| `agente.mjs` | **é este que você muda**: o laço do agente e o que acontece no clique |
| `pecas.mjs` | não mexa: as idas ao modelo, à agenda, ao pagamento e à auditoria |
| `servidor.mjs` | não mexa: as rotas, na porta 4750 |
| `mundo.mjs` | não mexa: banco (4759), modelo de mentira (4751), agenda e pagamento (4752) |
| `ver.mjs` | não mexa: conta a história e mostra o que aconteceu |

O modelo é de mentira, com um detalhe verdadeiro: se ouvir a mesma conversa duas vezes, pode responder diferente. O banco é um Postgres de verdade. Os comandos rodam de dentro desta pasta.

## 1. Preveja (5 min)

Leia `agente.mjs` sem rodar. Escreva em `previsao.md`, uma linha para cada:

1. O servidor cai enquanto a proposta espera. O que a Lúcia encontra quando ele volta?
2. A Lúcia clica duas vezes em aprovar. Quantos reembolsos saem?
3. O servidor cai depois de o dinheiro sair e antes de a resposta chegar. O que o sistema sabe quando volta?

## 2. Veja (5 min)

```
node ver.mjs
```

Leva uns 20 segundos. Esperado: na parte 2, `não conheço esse pedido`; na parte 3, `R$ 180 + R$ 180`; na parte 4, um reembolso feito de um pedido que o sistema não conhece mais; no fim, as duas auditorias vazias. Compare com a previsão.

Se aparecer `EADDRINUSE`, algum programa ficou aberto de uma tentativa anterior: feche o terminal dele e rode de novo.

## 3. O fluxo vira durável (15 min)

O DBOS é uma biblioteca que grava no Postgres cada passo de uma função. Se o processo morre, ela chama a função de novo, do começo, e entrega pronto o resultado dos passos que já terminaram. São estas as peças:

```js
import { DBOS } from '@dbos-inc/dbos-sdk'

const fluxo = DBOS.registerWorkflow(minhaFuncao, { name: 'atender' }) // no topo do arquivo, antes do launch
DBOS.setConfig({ name: 'agende', systemDatabaseUrl: BANCO, logLevel: 'error' })
await DBOS.launch()                                        // retoma sozinho o que ficou pelo meio
await DBOS.startWorkflow(fluxo, { workflowID: id })(dados) // o mesmo id de novo não começa outro fluxo
const r = await DBOS.runStep(() => irAoModelo(), { name: 'modelo' })   // um passo gravado
await DBOS.setEvent('situacao', valor)                     // dentro do fluxo: publica algo para fora
await DBOS.getEvent(id, 'situacao', 0)                     // de fora: lê o que foi publicado, ou null
```

Mude `iniciar`, `receber` e `situacao`, e ponha dentro de um passo cada ida ao modelo e à agenda. O `Map` some do arquivo.

## 4. A espera e o clique (10 min)

```js
const decisao = await DBOS.recv('decisao', { timeoutSeconds: PRAZO_S }) // no fluxo: espera, e aguenta queda
await DBOS.send(id, { decisao, por }, 'decisao')                        // no clique: só avisa
```

`decidir` deixa de mexer em dinheiro: ele avisa, e quem reembolsa é o fluxo, uma vez, num passo. Se `recv` devolver `null`, o prazo venceu: a situação vira `expirado` e nada sai. Se for recusa, vira `recusado`. Se ninguém está esperando decisão, `decidir` devolve `{ ok: false, motivo }`.

Falta a pergunta 3 da previsão. O passo do reembolso pode ser interrompido no meio e **vai rodar de novo**. Dê a `reembolsar` uma `chave` que seja a mesma nas duas vezes.

## 5. Quem aprovou o quê (5 min)

Use `auditar(pedido, evento, por, dados)` três vezes, cada uma num passo: a `proposta` (por `agente`), a `decisao` (por quem clicou) e o `resultado` (por `sistema`).

```
node ver.mjs
```

Esperado agora: na parte 2, `aguardando` e a mesma proposta de R$ 180; na parte 3, um `R$ 180`; na parte 4, `concluido` com um `R$ 180`; no fim, 6 perguntas ao modelo, **0 repetidas**, e as duas auditorias com proposta, decisão e resultado.

- Proposta de R$ 90 depois da queda: a pergunta ao modelo ficou fora de um passo e foi feita de novo.
- `R$ 180 + R$ 180` na parte 4: a chave muda a cada tentativa, ou não existe.
- O fluxo não volta depois da queda: `registerWorkflow` tem de rodar antes de `launch`.

## 6. Decida (5 min)

Escreva em `decisao.md`, meia página:

- três ações do seu sistema que um agente poderia fazer, e o nível de cada uma: sozinho, sozinho avisando, ou só com aprovação;
- para a que precisa de aprovação: o que a pessoa vê na tela, qual é o prazo e o que acontece quando ele vence.

Na pasta da oficina: `node ../arquitetura/oficina-kit/kit.mjs conferir 7.5` (até um minuto).

Uma coisa que este laboratório não mostra: se você publicar uma mudança no código do fluxo com um pedido esperando, o DBOS não o retoma, porque ele começou em outra versão. A aula conta o que fazer com isso.
