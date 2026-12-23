# Laboratório 5.1: a tempestade de novas tentativas

De 30 a 40 minutos. O Claude da oficina pode escrever código com você; a previsão e os números são seus.

A página "Conversas de hoje" do Agendê pergunta ao provedor de WhatsApp se cada mensagem foi entregue. O provedor tem dias ruins. Alguém já se preocupou com isso e escreveu "tenta três vezes". Você vai ver o que isso faz.

| Arquivo | O que é |
|---|---|
| `buscar-status.mjs` | **é este que você muda**: a chamada ao provedor |
| `agende.mjs` | o servidor da página (porta 4510). Não mexa |
| `provedor.mjs` | o provedor de mentira (porta 4512), que anota cada pergunta. Não mexa |
| `medir.mjs` | abre 30 páginas por segundo em quatro fases e conta. Não mexa |

Entre o Agendê e o provedor há uma rede ruim de propósito (porta 4511). Os comandos rodam de dentro desta pasta. Tudo roda só na sua máquina.

## 1. Preveja (5 min)

Leia `buscar-status.mjs`. Na fase "fora do ar", toda resposta do provedor demora uns 2 segundos e é um erro. São 180 páginas em 6 segundos. Escreva em `previsao.txt`, antes de rodar:

- quantas perguntas chegam ao provedor;
- quanto tempo espera quem abriu a página;
- o que a pessoa vê no fim da espera.

## 2. Meça (5 min)

```
node medir.mjs
```

Esperado: na linha "fora do ar", 540 perguntas para 180 páginas (3.00 por página), p50 entre 6 e 7 segundos e 180 em `erro`. As outras linhas têm tudo em `frescas`. Os tempos mudam de máquina para máquina; as contagens, quase nada. Se a máquina engasga, ele repete a fase sozinho; se a última linha disser que nem assim ficou limpo, feche o que estiver pesado e meça de novo.

Se aparecer `EADDRINUSE`, uma medida anterior ficou aberta: feche aquele terminal e rode de novo.

## 3. Um limite de tempo (5 min)

Olhe o p95 da linha "saudável": é o que uma resposta boa pode demorar. Escolha um limite acima dele, com folga: colado no p95, qualquer engasgo corta resposta boa. Com a biblioteca `cockatiel`, que já está instalada:

```js
import { timeout, TimeoutStrategy } from 'cockatiel'
const limite = timeout(/* ms */, TimeoutStrategy.Aggressive)
// limite.execute(({ signal }) => perguntar(pagina, signal))
```

Meça de novo. Esperado: a espera em "fora do ar" cai para três vezes o seu limite, e as perguntas por página continuam 3.00. O limite protege você, não o provedor.

## 4. Menos tentativas, com espera sorteada (5 min)

Troque o laço por `retry(..., { maxAttempts: 1, backoff: new ExponentialBackoff({ initialDelay: 100, maxDelay: 400 }) })`. Na cockatiel, `maxAttempts` conta as tentativas **a mais**: com 1, são duas chamadas ao todo.

Esperado: "com soluço" continua com quase tudo em `frescas`, perto de 1.13 por página. "Fora do ar" cai para 2.00.

## 5. Um disjuntor (10 min)

Some `circuitBreaker(handleAll, { halfOpenAfter, breaker: new ConsecutiveBreaker(5) })` e junte as peças com `wrap(repetir, disjuntor, limite)`. A ordem é de fora para dentro. Três cuidados:

- o disjuntor é criado **uma vez**, fora da função: ele precisa lembrar das falhas das outras páginas;
- com o disjuntor aberto, `execute` lança `BrokenCircuitError`. Não vale a pena tentar de novo;
- `halfOpenAfter` é de quanto em quanto tempo ele testa se o outro lado voltou. Comece com 2000.

Esperado: em "fora do ar", pouco mais de 0.10 pergunta por página.

## 6. O que mostrar enquanto isso (5 min)

Guarde a última resposta boa numa variável do módulo. Quando não der para perguntar, devolva a guardada com `antigo: true`. A tela escreve "atualizado às 10:42".

Esperado: em "fora do ar", 180 em `antigas` e zero em `erro`. Em "voltou", umas 50 `antigas` no começo, até o disjuntor testar, e o resto em `frescas`.

## 7. Confira

Na pasta da oficina:

```
node ../arquitetura/oficina-kit/kit.mjs conferir 5.1
```

Leva de meio minuto a um minuto, porque mede de novo. Depois compare com o seu `previsao.txt`: qual das três respostas você errou, e por quê?

Em produção as peças são as mesmas: `cockatiel` ou as opções do SDK que você já usa. O defeito, em geral, está em ter duas dessas camadas sem saber.
