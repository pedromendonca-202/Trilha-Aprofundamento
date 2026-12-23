# Laboratório 5.7: restaurar um cliente sem tocar nos outros

De 35 a 45 minutos, com **duas janelas** de terminal nesta pasta. O Claude da oficina pode escrever código com você; o instante escolhido e a decisão de gravar são seus.

Três clínicas dividem o mesmo banco. Uma manutenção vai apagar a Clínica Aurora, e as três continuam trabalhando enquanto você conserta.

| Arquivo | O que é |
|---|---|
| `restaurar.mjs` | até quando recuperar e o que devolver. **É este que você muda** |
| `producao.mjs` | o banco de produção, com backup base e WAL arquivado, e as clínicas escrevendo. Não mexa |
| `manutencao.mjs` | o acidente. Não mexa |
| `recuperar.mjs` | sobe a cópia e chama o seu `restaurar.mjs`. Sem `--valendo`, é ensaio. Não mexa |
| `medidas.md` | o que você mede |
| `nao-mexa/cenario.mjs` | os passos de um PITR feito à mão. Vale a leitura |

## 1. Prometa (3 min)

Em `medidas.md`, escreva o que você prometeria hoje a um cliente: quanto dado ele pode perder (RPO) e em quanto tempo volta (RTO).

## 2. A produção e o acidente (5 min)

Na primeira janela, e deixe rodando:

```
node producao.mjs
```

Espere uns 20 segundos. Na segunda:

```
node manutencao.mjs
```

Esperado: a hora em que começou e quantos pacientes foram apagados. Na primeira janela, a contagem da aurora despenca e **volta a crescer**: a clínica continua marcando. O cronômetro do RTO está correndo.

A produção para sozinha depois de 15 minutos, e recomeçar o `producao.mjs` apaga tudo. Se o tempo acabar, repita este passo.

## 3. Leia antes de rodar (5 min)

Abra o `restaurar.mjs`. Ele tem dois defeitos de desenho. Diga em voz alta o que ele faria com a Aurora, com o Salão da Praça e com o que foi marcado depois do acidente. Só então, com a hora que a manutenção imprimiu:

```
node recuperar.mjs 2026-12-22T23:59:00.123+00:00
```

É um ensaio: ele desfaz tudo no fim. Esperado: a cópia tem poucos agendamentos da aurora, porque o WAL foi reaplicado até o fim, com o `delete` junto; e as três clínicas **perdem** linhas.

## 4. Conserte (10 min)

1. `configDaCopia`: o Postgres da cópia precisa saber em que instante parar. A opção é `recovery_target_time`.
2. `devolver`: só a clínica pedida, só acrescentando, e na ordem que a chave estrangeira exige.

Ensaie de novo. Esperado: a cópia tem a aurora inteira; no quadro, só a aurora cresce (as outras podem subir um ou dois: a escrita continua).

Se aparecer `violates foreign key constraint`, a ordem está trocada. Se aparecer `o WAL arquivado acaba antes do instante pedido`, a hora está no futuro ou com o fuso errado: copie a da manutenção inteira, com o `+00:00`.

## 5. Valendo (5 min)

```
node recuperar.mjs <a hora> --valendo
```

Esperado: `gravado`, e o quadro do que ainda falta. Praça e bemviver: 0. Aurora: 0, 1 ou 2, os que ela marcou entre o começo da manutenção e o `delete`. Isso é o RPO com nome e telefone. Que instante você escolheria para perder ainda menos, e qual é o risco de errar para mais?

Anote RPO e RTO em `medidas.md` e responda às duas últimas linhas. Para a última, olhe a hora do arquivo mais novo em `.dados/aula/wal`: o que ainda não saiu do servidor morre com ele.

## 6. Leve para casa

No caderno, um ADR com a estratégia de recuperação do seu sistema: o que você faz hoje, o RPO e o RTO reais ao lado dos que escreveu na 1.3, e a data do próximo ensaio.

Encerre a primeira janela com Ctrl+C. Na pasta da oficina: `node ../arquitetura/oficina-kit/kit.mjs conferir 5.7`
