# Laboratório 7.7: o modelo que cabe na régua

De 30 a 40 minutos. O Claude da oficina pode escrever código com você; a previsão, a regra e a decisão são suas.

O Agendê lê cada mensagem de WhatsApp e diz a intenção: agendar, remarcar, cancelar, preço, pessoa ou **urgência**. Uma urgência lida como pedido de horário é o pior erro que o sistema pode cometer. Três modelos disputam o serviço. Rafa já mediu e já escolheu, e errou em três lugares.

| Arquivo | O que é |
|---|---|
| `conta.mjs` | **é este que você muda:** quanto custou uma chamada |
| `prompt.mjs` | **é este que você muda:** como o pedido é montado |
| `escolha.mjs` | **é este que você muda:** quantas rodadas, e a regra de escolha |
| `decisao.md` | **é este que você preenche** |
| `casos.json`, `instrucoes.txt` | não mexa: 24 mensagens com a resposta certa, 5 delas críticas |
| `modelos.mjs`, `rodar.mjs` | não mexa: os três modelos de mentira (porta 4770) e a medição |

Preços e erros são inventados, e iguais em toda máquina. Só o tempo varia um pouco. Os comandos rodam de dentro desta pasta.

## 1. A regra vem antes da tabela (5 min)

Preencha a linha **Regra** de `decisao.md`: que erro é inaceitável, e qual é o mínimo para o resto. Depois de ver os números, a gente ajusta a regra para caber no modelo de que já gostava.

Em `previsao.md`, escreva qual modelo você acha que ganha, e quantas vezes o grande custa mais do que o mini.

## 2. Veja (3 min)

```
node rodar.mjs
```

Esperado: com cache, `mini 0.039`, `medio 0.157`, `grande 0.626` dólares por 1.000 mensagens, e a escolha é o `mini`. Parece ótimo: mais de dez vezes mais barato que sem cache. Olhe a última coluna, na linha do médio com cache: 18.048 tokens **escritos** e **zero lidos**. Alguma coisa não fecha.

## 3. A conta (5 min)

Abra `conta.mjs`. Com cache, `input_tokens` traz só o que ficou fora dele. Some os outros dois campos, cada um no seu preço.

Esperado em `node rodar.mjs`: o médio com cache vai para `2.037`. Ficou **mais caro** do que sem cache (`1.661`). Escrever no cache custa mais que a entrada normal, e o sistema escreve sempre e não lê nunca.

## 4. O começo igual (7 min)

Em `prompt.mjs`, o que muda a cada mensagem está no começo do trecho guardado. Mude de lugar, sem tirar: o modelo precisa da hora e do nome.

Esperado: tokens lidos perto de 17.000, e o médio com cache perto de `0.36` a `0.41`. Se `lidos` continuar em zero, ainda há algo variável dentro de `system`.

## 5. Uma rodada não basta (7 min)

Em `escolha.mjs`, mude `REPETICOES` para 3 e rode (leva uns 15 segundos).

Esperado: o mini mantém 92% de acerto na média, mas só 83% dos casos passam nas três rodadas, e aparece **1 crítico errado**: alguém com falta de ar, uma vez em três, vira pedido de agendamento. O `escolher` ainda aponta o mini. Reescreva a função com a sua regra: primeiro quem não serve sai, depois o mais barato ganha. Se ninguém servir, `null`.

## 6. Decida (8 min)

Preencha `decisao.md` com os números da última tabela. Em **Perderam**, um número para cada derrotado. Em **Plano mais barato**, refaça a conta da aula 6.3: um salão do plano Solo faz 2.400 chamadas por mês; quanto custa, em dólares, no modelo escolhido e com cache?

Vale uma pergunta a mais, sem resposta certa: o grande acerta tudo e custa quatro vezes o médio. O caso que o médio erra é uma reclamação irônica. Para o **seu** produto, vale pagar?

Na pasta da oficina: `node ../arquitetura/oficina-kit/kit.mjs conferir 7.7` (uns 20 segundos).

Dois limites honestos deste laboratório. O cache de mentira só olha se o bloco marcado é idêntico. O de verdade guarda o prefixo inteiro até a marca, tem tamanho mínimo e expira. E os erros dos modelos foram escritos à mão: a tabela ensina o método, não diz nada sobre modelo nenhum.
