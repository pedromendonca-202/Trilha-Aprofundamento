# Laboratório 7.2: a versão melhor que quebrou dois clientes

De 35 a 45 minutos. O Claude da oficina pode escrever código com você; a previsão, os rótulos e as decisões são seus.

**A situação.** O Agendê lê mensagens de WhatsApp da Clínica Aurora e transforma em agendamento. O prompt em produção é o `v1`. A recepção reclamou de pedido incompleto, Rafa escreveu o `v2` e quer subir hoje. Existe uma suíte com 20 mensagens, todas tiradas de falhas, e ela está verde. Está mesmo?

O modelo aqui é de mentira: um programa que erra do jeito que um modelo erra, sem custo e igual em toda máquina. Os comandos rodam de dentro desta pasta.

| Arquivo | O que é |
|---|---|
| `casos.json` | as 20 mensagens e o que deveria ficar gravado na agenda em cada uma |
| `prompts/` | as versões do prompt e o prompt do juiz |
| `catalogo.json` | qual versão está em produção, com qual modelo, e quem é o dono |
| `avaliadores.mjs` | **é este que você muda:** diz se uma tentativa passou |
| `portao.mjs` | **é este que você muda:** conta, e decide se a versão nova sobe |
| `rotulos.csv` | **é este que você preenche:** dez respostas para você julgar |
| `atendimento.mjs`, `modelo-falso.mjs`, `avaliar.mjs`, `calibrar.mjs` | não mexa |

## 1. Preveja (3 min)

Leia `casos.json` e os prompts `v1` e `v2`. Escreva em `relatorio.md`, na parte **Previsão**: de 20 mensagens, quantas cada versão acerta? Alguma piora da v1 para a v2?

## 2. Veja a suíte mentir (2 min)

```
node avaliar.mjs v1
node avaliar.mjs v2
```

Esperado: `taxa 100%` nas duas, e `v2 pode subir`. Abra `avaliadores.mjs` e ache o motivo: ele só confere se os campos existem. O provedor já garante isso.

## 3. Avalie o resultado (8 min)

Mude `avaliar` para comparar o que ficou gravado (`agenda`) com o que deveria (`caso.agenda`). Não olhe o texto da resposta: "Pedido anotado!" com a agenda errada é falha.

Esperado em `node avaliar.mjs v1`: a taxa cai para perto da metade. Leia os motivos. A maior parte dos erros grava em **2025**: a v1 não diz ao modelo que dia é hoje.

## 4. Rode três vezes e ponha o portão (8 min)

Em `portao.mjs`: `TENTATIVAS` passa a 3, `resumir` calcula `passTodas`, e `regressoes` devolve os casos que passavam nas três e deixaram de passar nas três.

Esperado:

```
node avaliar.mjs v2

v1   taxa 55%   pass^3 45%
v2   taxa 73%   pass^3 65%

REGRESSÃO em c13, c14: v2 não sobe.
```

A média subiu 18 pontos e dois clientes que eram bem atendidos passaram a receber horário inventado. Ache no `v2` a frase que causou isso. Veja também os casos `2/3` e `1/3`: com uma tentativa só, cada um deles seria verde ou vermelho por sorte. Se os seus números saíram um pouco diferentes, confira se os prompts `v1` e `v2` estão como vieram.

## 5. Escreva a v3 (8 min)

Crie `prompts/extracao-v3.txt`, sem editar os outros dois: uma versão publicada não muda. Ela precisa resolver o que a v2 resolveu, sem inventar hora, e tratar os casos que oscilam.

Esperado: `Nenhuma regressão`, com 19 dos 20 casos passando nas três. O comando mostra quais instruções o modelo reconheceu no seu texto; se faltar alguma e você travar, a lista está no alto de `modelo-falso.mjs`. Um caso continua errado, faça o que fizer. Isso é de propósito: decida o que fazer com ele fora do prompt.

Só depois mude `producao` em `catalogo.json` para `v3`.

## 6. Calibre o juiz (10 min)

O código não sabe dizer se uma resposta promete o que não devia. Para isso há um juiz: outro modelo, com um critério.

**O critério:** a clínica ainda não confirmou o horário. Reprova a resposta que faz a pessoa acreditar que já está certo. Só isso conta; ser curta ou seca não reprova.

1. Preencha a segunda coluna de `rotulos.csv` com `passa` ou `falha`, **antes** de ouvir o juiz.
2. Rode `node calibrar.mjs`. Esperado: ele concorda com você em cerca de metade, e aprova justo as respostas compridas e simpáticas que prometem.
3. Reescreva `prompts/juiz.txt` com o critério concreto e rode de novo. Esperado: perto de 90%. Leia a que ele ainda erra.

Se o seu juiz não passar de 80%, você pode descartá-lo: escreva o motivo em `juiz-descartado.md`, em umas três frases. Também é uma decisão boa.

## 7. Feche (3 min)

Termine `relatorio.md`. Na pasta da oficina: `node ../arquitetura/oficina-kit/kit.mjs conferir 7.2`

Se aparecer `a porta 4720 está em uso`, há outra avaliação aberta em algum terminal: espere ou feche.
