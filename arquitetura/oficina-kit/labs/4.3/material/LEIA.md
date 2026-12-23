# Laboratório 4.3: salvei e não apareceu

De 30 a 40 minutos. O Claude da oficina pode escrever código com você; as previsões e a decisão são suas.

A agenda do Agendê ficou lenta de manhã, e alguém ligou uma réplica de leitura: o primário grava, a réplica copia e atende as listas. No mesmo dia a recepção da Clínica Aurora reclamou: "marquei a Dora, a tela recarregou e ela não está lá. Marquei de novo." Agora há duas.

Aqui sobem dois Postgres de verdade, na sua máquina, e o segundo é réplica do primeiro. Ele fica 2 segundos atrás de propósito, para o defeito aparecer sempre. Em produção o atraso costuma ser bem menor, e cresce sem avisar.

| Arquivo | O que é |
|---|---|
| `leitura.mjs` | decide de qual banco cada pessoa lê. **É este que você muda**, e só ele |
| `provar.mjs` | grava, lê e conta. Não mexa |
| `servidor.mjs` | a API da agenda, na porta 4430. Não mexa |
| `bancos.mjs` | o primário (4439) e a réplica (4438). Não mexa |

Todo comando roda de dentro desta pasta, sobe os dois bancos, faz o seu trabalho e desliga. Os primeiros segundos são os bancos subindo.

## 1. Veja a réplica alcançar (5 min)

```
node provar.mjs --lsn
```

Esperado: o primário grava a Dora e mostra a posição do log dele, algo como `0/3007540`. Na réplica, a coluna "recebeu" já chega nessa posição na primeira linha, e "aplicou" fica atrás. Uns 2 segundos depois as duas se igualam, e a linha aparece.

Responda antes de seguir: de que valor a réplica precisa, e com o que ele se compara, para alguém saber se ela já serve para quem gravou a Dora?

## 2. Preveja e meça (5 min)

Dez pessoas marcam um horário e recarregam a lista na hora. Quantas veem o que marcaram? E das dez que só abriram a lista, sem gravar, quantas leem da réplica?

```
node provar.mjs
```

Esperado:

```
Quem acabou de gravar viu o que gravou:          0 de 10
Quem não gravou nada leu da réplica:             10 de 10
Um segundo antes de a réplica alcançar, viu:     NÃO
Depois que ela alcançou, voltou a ler da réplica: sim
```

## 3. O primeiro conserto (8 min)

Faça a versão simples em `leitura.mjs`: ao gravar, o recado é a hora; ao ler, quem gravou nos últimos 3 segundos lê do primário. `Date.now()` basta.

Por que o recado vai num cookie, e não numa variável do servidor? Na Vercel, a leitura pode cair em outra instância, que não viu a gravação.

```
node provar.mjs
node provar.mjs --atraso 6
```

Esperado: no primeiro comando, tudo certo. No segundo, a réplica está num dia ruim, e a terceira linha volta a dizer `NÃO`. O prazo de 3 segundos era um palpite sobre o atraso, e o atraso mudou.

## 4. O conserto que não adivinha (10 min)

Troque o recado. Ao gravar, pergunte ao primário em que posição do log ele está:

```sql
select pg_current_wal_insert_lsn()::text as lsn
```

Ao ler, pergunte à réplica se ela já passou dessa posição:

```sql
select pg_last_wal_replay_lsn() >= $1::pg_lsn as alcancou
```

`primario` e `replica` chegam às suas funções prontos para usar: `await primario.query('...')`.

```
node provar.mjs --atraso 6
```

Esperado: `10 de 10`, `10 de 10`, `sim`, `sim`.

Se a terceira linha disser `NÃO`, confira se você comparou com o que a réplica **aplicou** (`replay`), e não com o que ela recebeu (`receive`). E compare dentro do banco, como acima, e não em JavaScript: como texto, `0/9FFFFFF` parece maior que `0/10000000`.

## 5. Confira e decida (7 min)

Na pasta da oficina (leva até um minuto):

```
node ../arquitetura/oficina-kit/kit.mjs conferir 4.3
```

Em `caderno/05-dados.md`, crie a parte `## Leitura atrasada` e escreva:

1. Três telas do seu sistema. Para cada uma: tolera ler atrasado? Quanto? Para quem?
2. A secretária marca, e o profissional olha a agenda no celular dele. O seu conserto cobre? O que cobriria?
3. Você ligaria uma réplica hoje? Qual número faria você mudar de ideia?
