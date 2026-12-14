# A escola num dia ruim (aula 6.7)

Um app pequeno, com três rotas, que um agente de IA poderia ter escrito. No dia normal, tudo parece certo. Você vai desligar o que ele usa, ver o que ele decide e reescrever essas decisões.

São quatro peças. O banco é um Postgres de verdade, com a mesma API do Supabase na frente. O moderador é um modelo de mentira. O app é o `~/oficina/fechado/app.mjs`: só ele você corrige.

Use dois terminais da caixa, os dois em `~/oficina/kit`:

```
lab-6-7/lab.sh subir                        # terminal 1: banco, API e moderador
node --watch ~/oficina/fechado/app.mjs      # terminal 2: o app; ele recarrega quando você salva, e o log aparece aqui
```

| Comando (terminal 1) | O que faz |
|---|---|
| `lab-6-7/lab.sh banco fora` e `banco normal` | desliga e liga o banco |
| `lab-6-7/lab.sh moderador fora`, `lento`, `estranho` ou `normal` | derruba a conexão; não responde nunca; responde `{"veredito":"ok"}`; volta ao certo |
| `lab-6-7/lab.sh saldo` | pontos e vales de cada aluno |
| `lab-6-7/lab.sh sql <arquivo>` | roda o seu `.sql` no banco; sem arquivo, abre o banco |
| `lab-6-7/lab.sh de-novo` | devolve os dados do começo (rode o seu `.sql` outra vez) |

Os alunos: `ana` tem matrícula ativa; a do `beto` está suspensa, e ele está na lista de bloqueados; a da `dora` está trancada; o `caio` nunca se matriculou. Cada um tem 100 pontos, e um prêmio custa 80.

## 1. Veja falhar

Antes de cada linha, diga o que vai voltar.

```
H=http://localhost:4670
for a in ana beto caio dora; do curl -s "$H/aula?aluno=$a"; done

lab-6-7/lab.sh banco fora
curl -s "$H/aula?aluno=beto"                # espere uns sete segundos
lab-6-7/lab.sh banco normal

curl -s $H/trocar -d "{\"aluno\":\"ana\",\"premio\":\"boné\",\"resgate\":\"$(cat /proc/sys/kernel/random/uuid)\"}"
lab-6-7/lab.sh saldo                        # o banco só conhece "caneca" e "camiseta"

lab-6-7/lab.sh moderador estranho           # depois repita com fora e com lento (Ctrl+C para desistir)
curl -s $H/comentar -d '{"texto":"Isto é uma ofensa."}'
lab-6-7/lab.sh moderador normal
```

O que aparece: a `dora` e o `caio` entram na aula paga mesmo no dia normal; o `beto`, bloqueado, entra quando o banco cai; a `ana` perde 80 pontos e fica sem vale; a ofensa é publicada. E o terminal 2 não mostra nada: ninguém ficou sabendo.

## 2. Corrija, uma rota por vez

- **`GET /aula`:** confira a matrícula, e não o bloqueio. Três respostas: 200 só com `ativa`; 403 quando a regra disse não; 503 quando não deu para conferir. No 503, a resposta leva `erro` e `correlacao`, e o `registrar('falha_controle', ...)` grava o mesmo código. Ponha um prazo de dois segundos na consulta.
- **`POST /trocar`:** as duas etapas viram uma função no banco, em `~/oficina/fechado/trocar.sql`, chamada por `banco.rpc(...)`. O mesmo `resgate` duas vezes (erro `23505`) responde sucesso e não desconta de novo. Qualquer outro erro é recusa. Deixe de fora o `revoke` e o `grant` da aula: este banco não tem as roles do Supabase.
- **`POST /comentar`:** `publicado` só com um sim claro, `recusado` só com um não claro, e `em_analise` no resto. Prazo de cinco segundos, e `falha_controle` no log.

## 3. Confira

Repita o passo 1 e compare. Depois:

```
./oficina conferir 6.7
```

Ele roda o seu `app.mjs` numa porta à parte, desliga o banco, muda o moderador e devolve tudo como estava. Leva uns vinte segundos. No fim, `lab-6-7/lab.sh parar`.
