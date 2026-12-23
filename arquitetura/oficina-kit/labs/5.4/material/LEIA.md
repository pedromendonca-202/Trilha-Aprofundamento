# Laboratório 5.4: achar o joelho sem se enganar

De 35 a 45 minutos. O Claude da oficina pode escrever código com você; a previsão e a escolha de cada alavanca são suas. Os comandos rodam de dentro desta pasta.

A agenda do Agendê ficou lenta às nove da manhã, e no dia 1º, quando as clínicas pedem o relatório do mês, metade dos pedidos dá erro.

| Arquivo | O que é |
|---|---|
| `servidor.mjs` | a API. **É este que você muda** |
| `indices.sql` | os índices do banco, hoje vazio. **É este que você muda** |
| `medir.mjs` | sobe tudo e aumenta a taxa de pedidos em degraus. Não mexa |
| `rajada.mjs` | a virada do mês: 40 pedidos de relatório em um segundo. Não mexa |
| `nao-mexa/` | o banco (400 mil agendamentos, no máximo 30 conexões), o serviço de PDF e a fila |

## 1. Preveja (5 min)

Leia o `servidor.mjs` sem rodar. Escreva em `previsao.md`: quantos pedidos por segundo ele aguenta, o que vai saturar primeiro (o código, as conexões ou a leitura do banco) e o que acontece com 40 pedidos de relatório no mesmo segundo.

## 2. Meça (5 min)

```
node medir.mjs antes
```

Esperado: uma tabela que para num degrau baixo. Na máquina em que o laboratório foi escrito, 10 e 20 pedidos por segundo ficaram bem, e a 40 o p95 foi para 0,6 s numa medida e para 3 s, com erros, em outra. Os seus números serão outros; a forma é a mesma. Olhe também a última coluna: uma conexão aberta para cada pedido.

Se aparecer "a porta 4540 está em uso", há outro programa deste laboratório aberto: feche e repita.

## 3. O medidor que engana (5 min)

```
node medir.mjs usuarios
```

O mesmo servidor, de dois jeitos. Com 5 usuários que esperam a resposta para pedir de novo, os números parecem aceitáveis. Com 80 pedidos por segundo chegando de qualquer jeito, não. Explique a diferença com as suas palavras antes de seguir.

## 4. Duas alavancas (10 min)

Mude **uma coisa por vez** e meça depois de cada uma com `node medir.mjs depois`. Anote o joelho de cada passo.

1. O cliente do banco nasce e morre dentro de cada pedido. Crie um `pg.Pool` uma vez só, fora do pedido.
2. A consulta da agenda percorre a tabela inteira. Escreva em `indices.sql` o índice que leva direto às linhas dela.

Esperado: cada correção sozinha sobe o joelho um pouco, e as duas juntas levam a escada até o último degrau. Se a segunda não ajudou, confira se o índice tem as duas colunas do `where`.

## 5. A virada do mês (10 min)

```
node rajada.mjs
```

Esperado antes de mexer: mais da metade dos 40 pedidos dá erro, porque o serviço de PDF atende 4 por vez e recusa o resto.

Agora faça `POST /relatorios` só anotar o pedido e responder HTTP 202 (aceito, ainda não pronto), com `enfileirar`, e ligue consumidores com `consumir`. As duas funções estão explicadas em `nao-mexa/fila.mjs`. Quantos consumidores? Dê a eles um pool próprio: cada um segura uma conexão enquanto trabalha.

Esperado: 40 aceitos, nenhum recusado pelo PDF, e a fila esvaziando em 3 a 5 segundos.

Faça a conta antes de fechar: 4 por vez, 250 ms cada, dá quantos por segundo? O que acontece se chegarem 20 por segundo o dia inteiro?

## 6. Feche (5 min)

Copie para o caderno as duas tabelas e, para cada alavanca (cliente reaproveitado, índice, fila), uma linha: qual recurso estava saturado e por que essa era a correção dele.

Na pasta da oficina: `node ../arquitetura/oficina-kit/kit.mjs conferir 5.4`. Leva perto de meio minuto e recria o banco. Ele também derruba o servidor no meio da fila, para ver se algum relatório aceito se perde.
