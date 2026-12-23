# Laboratório 5.5: o que aconteceu com a mensagem X?

De 35 a 45 minutos. O Claude da oficina pode escrever código com você; a investigação e a previsão são suas. Os comandos rodam de dentro desta pasta.

O caminho de uma mensagem no Agendê, em dois processos:

```
paciente -> api.mjs -> fila (pg-boss) -> worker.mjs -> LLM -> WhatsApp
               ^                                                 |
               +-------- webhook: entregue ou falhou ------------+
```

| Arquivo | O que é |
|---|---|
| `api.mjs`, `worker.mjs`, `fila.mjs` | **é nestes que você mexe** |
| `rodar.mjs` | sobe tudo, manda cinco mensagens e tenta responder à reclamação. Não mexa |
| `nao-mexa/` | o OpenTelemetry já ligado, a máquina de estados, o contador, o LLM e o WhatsApp de mentira |
| `api.log`, `worker.log`, `telemetria/spans.jsonl` | aparecem depois de rodar: tudo o que o sistema contou |

## 1. A reclamação (10 min)

```
node rodar.mjs
```

"A Clínica Aurora diz que a paciente da msg-3 não recebeu resposta. O que aconteceu?" Esperado: linha do tempo vazia, nenhum trace ligado à mensagem.

Tente responder só com o que existe: os dois logs e o arquivo de spans. Dê a si mesmo cinco minutos. Escreva em `investigacao.md` o que você consegue provar e o que é palpite. Repare em duas coisas no caminho: o que há no log que não deveria estar lá, e quantas linhas a métrica tem.

## 2. Preveja (3 min)

Quais mudanças de estado a mensagem tem, em que arquivo cada uma acontece, e qual id do provedor precisa ser guardado para o aviso de entrega encontrar a mensagem?

## 3. Os estados no banco (15 min)

Use `gravarEstado` (leia `nao-mexa/estados.mjs`) nos lugares em que cada coisa acontece:

- `recebida`, na api, **dentro** do span e antes de pôr na fila;
- `respondida` e `enviada`, no worker; a segunda com `{ idProvedor }`, o `id` que o WhatsApp devolve;
- `entregue` ou `nao_entregue`, no aviso do provedor, com o motivo em `detalhe`. O aviso só traz o id **dele**: `mensagemDoProvedor` faz a tradução. Se ela não achar, responda 404: o provedor repete.

Esperado em `node rodar.mjs`: quatro linhas para a msg-3, a última `nao_entregue`, com `número sem WhatsApp`. A resposta à clínica está pronta.

Se aparecer `não se vai de nada para respondida` no `worker.log`, falta gravar o `recebida` na api, ou ele está depois do envio para a fila.

## 4. Um trace só (5 min)

O trace da api termina na fila e o do worker começa do zero. Em `fila.mjs`, ligue `openTelemetry: { propagateContext: true }` nas opções do `PgBoss`.

Esperado: uma cascata com linhas da `api` e do `worker`. Olhe o espaço vazio entre as duas partes: é o tempo que a mensagem esperou na fila. Rode `node rodar.mjs msg-1` e compare.

## 5. O que não deve estar lá (5 min)

- O telefone do paciente está em dois spans e num log. Tire dos três. No span de envio ponha `mensagem.id`; no log também basta o id da mensagem.
- `mensagens_recebidas_total` tem uma série por clínica. Tire o rótulo: a clínica já está no span, em `clinica.id`.

## 6. Leve para casa

No caderno: um fluxo crítico do seu sistema, a pergunta que o suporte vai fazer sobre ele, e onde está hoje a evidência que responde.

Na pasta da oficina: `node ../arquitetura/oficina-kit/kit.mjs conferir 5.5`
