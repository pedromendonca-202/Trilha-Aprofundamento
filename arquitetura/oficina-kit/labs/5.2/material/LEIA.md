# Laboratório 5.2: cobrar uma vez e responder em ordem

De 40 a 45 minutos, em duas partes que se podem fazer em dias diferentes. O Claude da oficina pode escrever código com você; a previsão e a explicação são suas.

| Arquivo | O que é |
|---|---|
| `comprar.mjs` e `creditar.mjs` | **são estes que você muda** na parte A |
| `atender.mjs` | **é este que você muda** na parte B |
| `tabelas.sql` | as tabelas, já criadas para você. Não mexa |
| `agende.mjs`, `pagamento.mjs`, `medir.mjs` | a porta de entrada (4520), o provedor de pagamento de mentira (4521) e a medida. Não mexa |

O banco é um Postgres de verdade (porta 4529), que sobe e para sozinho a cada medida. Os comandos rodam de dentro desta pasta.

## Parte A: a compra de créditos que cobra duas vezes

O dono da clínica compra 100 créditos por R$ 49. A rede perde respostas em dois lugares: entre o Agendê e o provedor de pagamento, e entre o navegador e o Agendê. Quem fica sem resposta tenta de novo. E a fila que avisa "some os créditos" às vezes entrega o mesmo aviso duas vezes.

### 1. Preveja (3 min)

Leia `comprar.mjs` e `creditar.mjs`. Serão 100 compras de 100 créditos. Escreva em `previsao.txt`: quantas cobranças vão sair no cartão, e quantos créditos vão entrar?

### 2. Meça (2 min)

```
node medir.mjs compras
```

Esperado: perto de 150 cobranças e perto de 14000 créditos, no lugar de 100 e 10000. "Mesma chave, outro valor" responde 201. Os números mudam um pouco a cada vez. Se aparecer erro de porta em uso, feche o terminal onde uma medida anterior ficou aberta.

### 3. A chave (15 min)

Mude `comprar.mjs`. Antes de escrever, diga em voz alta o que cada linha de `compras` significa em três momentos: reservada, abandonada e pronta. Depois, nesta ordem:

1. **Reserve antes de cobrar.** Grave a chave com `trabalhando_ate` uns 10 segundos à frente. Uma instrução só decide quem fica com a compra: `insert ... on conflict (chave) do update ... where ... returning`. Voltou uma linha, é sua. Não voltou, leia a que está lá.
2. **Se não é sua:** pedido diferente, 422. Já tem resposta, devolva a mesma. Ainda sem resposta, 409.
3. **Cobre passando a `chave`.** Se a cobrança der erro, você não sabe se aconteceu: encerre a reserva (`trabalhando_ate = now()`) e deixe o erro subir. O navegador volta com a mesma chave, e o provedor reconhece.
4. **Grave a resposta e avise a fila na mesma transação.**

Não segure uma transação aberta enquanto espera o provedor: são conexões do banco paradas esperando a internet.

Esperado: 100 cobranças; 422 para outro valor; mesma resposta na repetição; `201 e 409` nos pedidos simultâneos, com 1 cobrança; e 201 na compra abandonada. Os créditos ainda passam de 10000.

### 4. O aviso repetido (5 min)

Em `creditar.mjs`, anote a compra em `creditos_lancados` antes de somar, na mesma `tx`. Se ela já estava lá, não some.

Esperado: 10000 créditos, mesmo com a fila entregando mais de 100 avisos.

## Parte B: três mensagens seguidas no WhatsApp

O paciente escreve "oi", "quero remarcar", "pode ser quinta?". Cinco trabalhadores atendem a fila, e a IA demora mais na primeira.

### 5. Preveja e meça (5 min)

Em que ordem saem as três respostas? Escreva e rode:

```
node medir.mjs conversas
```

Esperado: `conversa-1` responde 3, 2, 1, e até 3 mensagens da mesma conversa são atendidas ao mesmo tempo. Algumas conversas podem sair em ordem por sorte.

### 6. Uma fila por conversa (10 min)

Em `atender.mjs`, use a política `key_strict_fifo` nas opções da fila e `singletonKey` com a conversa nas opções do trabalho. Meça.

Esperado: 20 de 20 em ordem, com até 5 conversas ao mesmo tempo. E uma novidade: `com-veneno` aparece em "conversas travadas" e não recebe resposta nenhuma, embora a mensagem ruim já esteja na fila de mortas.

Pense antes de seguir: por que mandar para a fila de mortas não destravou? O que o paciente dessa conversa está vendo? Resolva em `quandoDesistir`, com `boss.deleteJob(fila, id)`, e decida a ordem: anotar primeiro ou apagar primeiro?

Esperado: `com-veneno` responde 2, 3; nenhuma conversa travada; a mensagem 1 em "para alguém olhar".

## Confira

Na pasta da oficina:

```
node ../arquitetura/oficina-kit/kit.mjs conferir 5.2
```

Leva uns 40 segundos. Em produção, a fila é esta mesma (`pg-boss`, no seu Postgres) e o provedor de pagamento de verdade também aceita o cabeçalho `Idempotency-Key`.
