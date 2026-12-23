# Laboratório 5.6: plano free, plano pro e o vizinho barulhento

De 35 a 45 minutos. O Claude da oficina pode escrever código com você; a previsão e a explicação são suas. Os comandos rodam de dentro desta pasta.

O Agendê faz resumos de conversa com IA. A rede Bem Viver (plano pro, 100 por minuto) importou a base inteira e está pedindo centenas. O Salão da Praça (plano free, 10 por minuto) pede cinco, no mesmo minuto.

Rodam **quatro programas**: dois servidores iguais da api e dois workers iguais. É o que a Vercel faz sob carga: várias cópias, cada uma com a própria memória.

| Arquivo | O que é |
|---|---|
| `limitador.mjs` | decide se o pedido passa. **É este que você muda** |
| `fila.mjs` | como o pedido entra na fila e como os workers a dividem. **É este que você muda** |
| `medir.mjs` | sobe tudo e faz a rajada. Não mexa |
| `nao-mexa/` | a api, o worker e o banco |

## 1. Preveja (5 min)

Leia o `limitador.mjs`. A Bem Viver pede 300 em 3 segundos, metade em cada servidor. Quantos passam? E os cinco do Salão, que chegam no fim? Escreva em `previsao.md`.

## 2. Meça (5 min)

```
node medir.mjs
```

Esperado: perto de 200 aceitos da Bem Viver, o dobro do plano, e os cinco do Salão recusados sem ele ter feito nada. Se passarem quase 300 da Bem Viver e o Salão também, a medida atravessou a virada do minuto e a janela zerou no meio: rode de novo, e guarde esse resultado, porque ele é outro defeito do mesmo desenho.

## 3. Um balde por clínica (15 min)

Reescreva `deixarPassar` como **balde de fichas**, um por clínica, guardado na tabela `baldes`: nasce cheio, enche aos poucos até a capacidade, e cada pedido gasta uma ficha. Três exigências:

- os dois servidores usam a mesma conta: nada de variável na memória;
- encher, conferir e gastar num **comando SQL só**. Ler o saldo, decidir no código e gravar depois é a corrida da 4.2;
- `esperar` diz em quantos segundos inteiros entra a próxima ficha.

Uma pista: `insert ... on conflict (clinica) do update set ... where ... returning`. Se não voltou linha, não havia ficha.

Esperado: pouco mais de 100 aceitos da Bem Viver, e os cinco do Salão passam. Olhe a terceira linha: o Salão ainda espera, porque a fila é uma só.

## 4. Ninguém ocupa todos os workers (10 min)

Em `fila.mjs`, dê um grupo a cada pedido (`{ group: { id: clinica } }`, o terceiro argumento de `boss.send`) e limite a 2 resumos por clínica ao mesmo tempo, nos workers. O pg-boss tem duas opções parecidas: `localGroupConcurrency`, que conta dentro de um processo, e `groupConcurrency`, que conta no banco. Qual serve aqui?

Esperado: no pico, 2 da Bem Viver, e o último resumo do Salão pronto em 1 ou 2 segundos.

## 5. Pense (5 min)

1. Com o limite de 2 por clínica, quando só a Bem Viver tem trabalho sobram workers parados. Quando isso vale a pena, e o que você olharia para mudar o número?
2. O limitador depende do banco. Se o banco estiver fora, o pedido passa ou é recusado?

Na pasta da oficina: `node ../arquitetura/oficina-kit/kit.mjs conferir 5.6`. Leva menos de um minuto.
