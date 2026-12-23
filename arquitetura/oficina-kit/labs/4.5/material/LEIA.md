# Laboratório 4.5: o cache caiu numa segunda de manhã

De 35 a 45 minutos. O Claude da oficina pode escrever código com você; as previsões e as decisões são suas.

O painel de cada clínica soma meses de agenda. A consulta é pesada, então alguém pôs um cache na frente, e desde aquele dia o banco vive folgado. Aqui você derruba o cache no meio da manhã, vê o que mais cai junto e conserta sem comprar banco maior.

| Arquivo | O que é |
|---|---|
| `painel.mjs` | lê o painel: cache, depois banco. **É este que você muda**, e só ele |
| `provar.mjs` | a mesma manhã três vezes: com cache, sem cache, e app recém-ligado sem cache. Não mexa |
| `medir.mjs` | os pedidos e a contagem. Não mexa |
| `servidor.mjs` | o app, na porta 4450: ver painel e marcar horário. Não mexa |
| `cache.mjs` | o cache, um programa à parte na porta 4451. Em produção seria Redis ou Valkey. Não mexa |
| `banco.mjs` | um Postgres na 4459, com 20 conexões para o app inteiro. Não mexa |

Todo comando roda de dentro desta pasta e desliga tudo no fim.

## 1. Faça a conta antes (5 min)

A manhã tem 120 pedidos de painel por segundo e 10 marcações de horário por segundo. A consulta do painel leva 0,3 segundo e ocupa uma conexão. O app tem 20 conexões.

1. Sem cache, quantos painéis por segundo o banco consegue fazer com as 20 conexões?
2. Chegam 120. O que acontece com a diferença?
3. Marcar horário é um `insert` rápido, que não usa cache nenhum. Ele sofre?

Escreva as três respostas.

## 2. Derrube (5 min)

```
node provar.mjs
```

Leva uns 35 segundos. Numa máquina comum saiu isto (tempos em milissegundos; os seus serão outros):

```
                      do cache  do banco  painel p95  marcar p95  consultas pesadas juntas
com o cache                720         0          33          16                         0
o cache caiu                 0       721        2916        2652                        20
app novo, sem cache          0       721        2911        2722                        20
```

`p95` é o tempo dentro do qual 95 em cada 100 pedidos terminaram. Compare a coluna `marcar p95` com a sua terceira resposta. Quem marcou horário não pediu painel nenhum, e esperou na mesma fila de conexões.

Se a sua primeira linha já vier lenta, a máquina está ocupada com outra coisa: feche programas pesados e rode de novo. A última coluna conta consultas, não tempo, e por isso é a que menos muda de uma máquina para outra.

## 3. Ponha um limite (10 min)

Em `painel.mjs`, use `limite`: no máximo 8 consultas pesadas ao mesmo tempo. Quem chegar com as 8 vagas ocupadas recebe `throw new Error('ocupado')`, na hora, sem fila. O servidor transforma isso em HTTP 503 com `Retry-After`. O mapa `emVoo` já sabe quantas consultas estão em andamento.

```
node provar.mjs
```

Esperado sem cache: `8` consultas juntas, `marcar p95` de volta perto da primeira linha (aqui, 19), e muitos `recusados` (aqui, 564 de 721). A agenda está salva, e o painel quase sumiu.

## 4. Mostre o velho, com prazo (12 min)

Guarde no próprio app o último painel que cada clínica recebeu. Quando o cache não responder:

- se há um painel guardado e ele tem no máximo `prazoVelhoMs`, devolva com `de: 'velho'`. Conte a idade desde `dados.lidoEm`;
- mesmo servindo o velho, deixe uma consulta buscar o novo, se houver vaga;
- sem painel guardado, vale o passo 3: consulta se há vaga, `ocupado` se não há;
- consulta que dá erro devolve a vaga também. O banco vai falhar algum dia.

```
node provar.mjs
```

Esperado: com o cache caído, quase tudo em `velhos` e nenhum recusado. Na terceira linha ainda há recusados: o app acabou de ligar e não tem nada guardado. O que faria essa linha melhorar? (Há duas respostas, e o começo do `provar.mjs` já faz uma delas.)

## 5. Confira e decida (8 min)

Na pasta da oficina:

```
node ../arquitetura/oficina-kit/kit.mjs conferir 4.5
```

Em `caderno/05-dados.md`, crie a parte `## Cache` com uma linha por fluxo do seu sistema que usa, ou usaria, cache:

1. Quanto dado velho ele tolera, e quem decidiu isso.
2. Como o valor sai do cache quando o dado muda.
3. O que aparece na tela quando o cache está fora do ar.
4. A conta do passo 1 com os seus números: o banco aguenta sem o cache?
