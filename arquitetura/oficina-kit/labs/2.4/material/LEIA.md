# Laboratório 2.4: o mesmo pedido, em uma peça e em cinco

De 25 a 35 minutos. É opcional. O Claude da oficina pode explicar os arquivos e rodar com você; a previsão e a decisão são suas.

Marcar uma consulta no Agendê passa por cinco módulos: `agenda`, `cobranca` (o plano está em dia?), `prontuario` (abre a ficha), `ia` (resumo para a recepção) e `aviso` (WhatsApp). Aqui o mesmo código roda de dois jeitos: num programa só, ou em cinco programas que se chamam pela rede. São processos de verdade, na sua máquina, nas portas 4240 a 4244.

| Arquivo | O que é |
|---|---|
| `divisao.mjs` | **é este que você muda**: quem mora com quem, e o que roda depois da resposta |
| `decisao.md` | onde você escreve |
| `medir.mjs` | não mexa: sobe os programas, marca 1.000 consultas em 10 segundos e conta |
| `programa.mjs` | não mexa: cada programa falha em 1% dos pedidos e engasga 150 ms em 3% |

Os comandos rodam de dentro desta pasta.

## 1. Preveja (5 min)

Em `decisao.md`, parte **Previsão**: cada programa acerta 99 de cada 100 pedidos. Com cinco em série, um esperando o outro, quantas de 1.000 consultas são marcadas? E o que acontece com o p95, o tempo que 95 de cada 100 pedidos não passam? Faça a conta no papel antes de rodar.

## 2. Meça (5 min)

```
node medir.mjs uma-peca
node medir.mjs cinco-servicos
```

Esperado:

| | uma peça | cinco serviços |
|---|---|---|
| saltos antes da resposta | 0 | uns 3,9 |
| pedidos que deram certo | uns 99% | uns 95 a 96% |
| p95 | uns 20 ms | mais de 150 ms |

São 3,9 saltos, e não 4, porque alguns pedidos morrem no caminho e nem chegam aos últimos. O código é o mesmo nos dois.

Os acertos e os saltos saem iguais em qualquer máquina, porque o sorteio tem semente. O p95 depende da máquina: se os dois saírem altos, ela está ocupada com outra coisa; feche o que puder e meça de novo.

Se aparecer `a porta 4240 já está em uso`, uma medição anterior ficou aberta: feche o terminal dela e rode de novo.

## 3. Derrube um (5 min)

```
node medir.mjs uma-peca --fora ia
```

Esperado: 0,0% de sucesso. Numa peça só, sem nenhum salto, a IA fora do ar impede de marcar consulta. Então juntar não resolve tudo. O que está errado aqui não é a divisão; é a recepção **esperar** pela IA.

## 4. Desenhe a sua (10 min)

Mude a `minha`, em `divisao.mjs`, até atender aos quatro pedidos de Rafa e Lúcia:

1. A `ia` fica num programa só dela. Há um motivo de verdade: ela precisa de muito mais memória que o resto e é publicada várias vezes por dia.
2. Nenhum outro módulo tem motivo assim.
3. Se a IA ou o WhatsApp caírem, a consulta continua sendo marcada.
4. Não se marca consulta sem conferir o plano e abrir a ficha: `cobranca` e `prontuario` rodam antes da resposta.

```
node medir.mjs minha
node medir.mjs minha --fora ia
node medir.mjs minha --fora aviso
```

Esperado: nenhum salto antes da resposta, e uns 99% de sucesso nos três. Com a IA fora do ar, veja a última linha: quase 1.000 resumos ficaram **anotados para refazer**. Aqui é um contador que some quando o programa fecha. Num sistema de verdade é uma fila gravada, com um programa que tenta de novo.

## 5. Decida (5 min)

Preencha a parte **Decisão** de `decisao.md`.

Na pasta da oficina: `node ../arquitetura/oficina-kit/kit.mjs conferir 2.4`. Leva uns 20 segundos.
