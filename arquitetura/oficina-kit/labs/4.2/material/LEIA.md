# Laboratório 4.2: corrida de crédito e de agenda

De 35 a 45 minutos. O Claude da oficina pode escrever código com você; as previsões e as decisões são suas.

O Agendê vende créditos de IA para as clínicas e marca horários. As duas rotinas estão aqui, reduzidas ao essencial, e as duas erram quando dois pedidos chegam juntos. Você vai ver o erro com número, corrigir de jeitos diferentes e medir quanto cada jeito custa.

| Arquivo | O que é |
|---|---|
| `gastar.mjs` | gasta 1 crédito. **É este que você muda** (passo 3) |
| `agendar.mjs` e `esquema.sql` | marca um horário, e as tabelas. **São estes que você muda** (passo 4) |
| `duas-sessoes.mjs` | duas sessões do banco, um passo de cada vez. Não mexa |
| `corrida.mjs` | dispara os pedidos simultâneos e conta. Não mexa |
| `banco.mjs` | sobe um Postgres de verdade na porta 4429, só na sua máquina. Não mexa |

Todo comando roda de dentro desta pasta. O banco nasce vazio a cada execução: nada do que você fizer estraga a próxima.

## 1. Preveja (3 min)

Leia `gastar.mjs`, só a função `ingenua`. Cinquenta pedidos chegam juntos e a clínica tem 10 créditos. Anote dois números antes de rodar: quantos pedidos vão gastar, e com que saldo a conta termina.

```
node corrida.mjs creditos
```

Esperado na linha `ingenua`: `50` gastos e saldo final `9`. As outras três dizem `ainda não escrita`. Compare com a sua previsão e responda: olhando só o saldo no painel da clínica, alguém perceberia?

Se aparecerem menos de 50 gastos, a sua máquina abriu algumas conexões devagar. Qualquer número acima de 10 mostra o defeito.

## 2. Duas sessões, passo a passo (7 min)

Agora a agenda, em câmera lenta. Antes de cada comando, diga quantos agendamentos ficam gravados.

```
node duas-sessoes.mjs
node duas-sessoes.mjs "repeatable read"
node duas-sessoes.mjs serializable
```

Esperado: 2 agendamentos nos dois primeiros níveis e 1 no terceiro, em que a sessão B recebe `ERRO 40001` no `commit`. Explique para você mesmo por que o segundo nível, em que cada sessão vê uma foto parada do banco, não ajudou.

## 3. Três consertos para o crédito (15 min)

Escreva as três funções de `gastar.mjs`. As três devolvem `'gasto'` ou `'sem saldo'`.

- `condicional`: um `UPDATE` só, com a condição dentro. Quem diz se gastou é a contagem de linhas mudadas (`rowCount`).
- `trava`: `begin`, leitura com `for update`, decisão, gravação, `commit`. Tudo na **mesma conexão**: pegue uma com `const c = await pool.connect()` e devolva com `c.release()`. `pool.query('begin')` abre a transação numa conexão qualquer, e a consulta seguinte pode sair por outra.
- `serializavel`: `begin isolation level serializable`, leitura comum, decisão, gravação, `commit`. Se vier erro com `code === '40001'`, desfaça com `rollback`, espere um tempinho sorteado e repita **desde a leitura**.

```
node corrida.mjs creditos
```

Esperado: `10` gastos e saldo `0` nas três. A última coluna é a vazão com todos na mesma linha. Numa máquina comum saiu isto; os seus números serão outros, e a ordem tende a ser a mesma:

```
condicional    10   0    10952 pedidos/s
trava          10   0     1645
serializavel   10   0      201
```

Se um comando parar por alguns segundos e terminar com erro de tempo, alguma transação ficou aberta: procure um caminho que sai da função sem `commit` nem `rollback`.

## 4. A agenda, no banco (10 min)

```
node corrida.mjs agenda
```

Esperado agora: `os dois entraram` em 20 de 20.

Um `UNIQUE (profissional_id, inicio)` resolveria? Pense em 10:00 a 10:30 contra 10:15 a 10:45 antes de responder.

Escreva a restrição em `esquema.sql` (a extensão `btree_gist` já está ligada) e ensine `agendar.mjs` a responder quando o banco recusa. Três cuidados:

1. O erro da restrição tem código `23P01`, e para quem chama ele quer dizer `'ocupado'`.
2. Dois pedidos no mesmo instante podem ficar um esperando o outro. O banco percebe, derruba um e devolve `40P01`. Esse ainda não sabe a resposta: repita.
3. Horário cancelado não ocupa a cadeira.

Rode de novo. Esperado: `só um entrou` em 20 de 20 e `deu erro` em zero. Rode também `node duas-sessoes.mjs`: a sessão B agora espera, e perde.

Quem preferir pode resolver com Serializable e repetição, sem a restrição. Nesse caso responda: o que acontece quando outro programa, como uma importação de planilha, inserir direto na tabela?

## 5. Confira e leve para o caderno (5 min)

Na pasta da oficina:

```
node ../arquitetura/oficina-kit/kit.mjs conferir 4.2
```

Em `caderno/05-dados.md`, crie a parte `## Corridas` com a sua tabela de vazão, a técnica que você usaria para crédito e a que usaria para agenda, com uma frase de motivo cada, e uma regra do seu sistema que hoje é "ler e depois gravar".
