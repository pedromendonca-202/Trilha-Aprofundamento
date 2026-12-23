# Laboratório 7.6: a porta única para o modelo

De 35 a 45 minutos. O Claude da oficina pode escrever código com você; a previsão e as decisões são suas.

Todo pedido de IA do Agendê passa por um gateway, um programa pequeno que guarda a chave do provedor, conta o gasto de cada cliente e escolhe quem atende. O que você recebe já tem as chaves virtuais e a conta. Falta tudo o que faz um gateway merecer o lugar que ocupa.

| Arquivo | O que é |
|---|---|
| `gateway.mjs` | **é este que você muda** (passos 3 a 5) |
| `atendimento.mjs` | **é este que você muda** (passo 6): o produto, que responde ao paciente |
| `pecas.mjs` | não mexa: chaves virtuais, provedores, preços e a caixa de pendentes |
| `mundo.mjs` | não mexa: os dois provedores de mentira (4761 e 4762) e a porta do gateway (4760) |
| `ver.mjs` | não mexa: seis situações |

Os preços são inventados e contados em microdólares: 1.000.000 µ$ é US$ 1. Os comandos rodam de dentro desta pasta.

## 1. Preveja (5 min)

Leia `gateway.mjs` e escreva em `previsao.md`:

1. O provedor principal aceita o pedido e nunca responde. Quanto tempo o paciente espera?
2. A Aurora e o Salão fazem a mesma pergunta: "Qual é o horário de vocês?". O que cada um recebe?
3. O teto da Aurora é 5.000 µ$ e cada resposta custa por volta de 300. Um robô dispara 30 pedidos ao mesmo tempo. Quanto ela gasta?

## 2. Veja (5 min)

```
node ver.mjs
```

Esperado: `5 x status erro` com o principal caído; `sem resposta, em 6.0 s` com ele mudo (o `ver` desistiu aos 6 segundos; o gateway continuaria esperando); o Salão recebendo o horário da Aurora; perto de 10.000 µ$ gastos com teto de 5.000 (os 30 da rajada, mais quatro mensagens de antes); e, com tudo fora, um paciente sem resposta nenhuma.

## 3. Fallback (10 min)

Percorra `PROVEDORES` na ordem. Passe ao próximo quando a chamada **lançar erro**, passar de `LIMITE_MS` ou voltar com 429 ou 5xx. Nos outros casos, devolva a resposta e pare: um 400 diz que o pedido está errado, e estará errado também no próximo. Se ninguém atendeu, devolva status 503. O campo `por` leva o nome de quem atendeu.

Esperado em `node ver.mjs`: `5 x atendido por secundario`, e o principal mudo resolvido em cerca de 1,7 s.

## 4. O teto que segura rajada (10 min)

O código compara o gasto com o teto, e mesmo assim passa. Os 30 pedidos leram o gasto antes de qualquer resposta chegar, e todos viram zero.

A saída é **reservar**: antes de chamar o provedor, separe `custoMaximo(pedido)`. Se gasto mais reservas mais este pedido passar do teto, responda 402. Quando a resposta chegar, some o custo de verdade e devolva a reserva, também quando der erro.

Esperado: `2 x atendido por principal, 28 x status 402`, com o gasto abaixo do teto e o Salão atendido. Repare no preço da escolha: cabiam mais pedidos do que dois, porque a reserva supõe a resposta mais longa. `max_tokens` folgado demais agora custa vaga.

## 5. O cache que conhece o dono (5 min)

A resposta guardada pertence a um cliente e às instruções dele. Conserte a chave do cache. Desligar o cache não vale.

Esperado: cada estabelecimento com o seu horário.

## 6. Sem IA, ainda com atendimento (10 min)

Em `atendimento.mjs`: se o gateway não responder, ou responder algo diferente de sucesso, guarde a mensagem com `guardarPendente({ paciente, mensagem })` e devolva `{ texto, por: 'sem-ia' }`. O texto é a sua decisão de produto: diga o que acontece agora, sem prometer hora que ninguém garantiu e sem fingir que é a IA.

Esperado: o paciente recebe a frase, e a mensagem aparece em `esperando uma pessoa`.

## 7. Decida (5 min)

Em `decisao.md`, responda sobre o seu sistema: qual é o modo sem IA de cada recurso que usa modelo; quem pode ligar o provedor secundário para todo mundo, e o que essa pessoa precisa ter visto antes (um eval, com qual resultado); e o que continua parado se o próprio gateway cair.

Na pasta da oficina: `node ../arquitetura/oficina-kit/kit.mjs conferir 7.6`

Um limite honesto deste laboratório: gasto, reserva e cache vivem na memória de um processo. Em produção eles vão para um lugar comum a todas as cópias do gateway, um banco ou um Redis. Senão cada cópia tem o seu teto.
