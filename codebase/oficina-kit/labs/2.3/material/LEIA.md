# Laboratório 2.3: medir, decidir e exportar

De 30 a 40 minutos. O Claude da oficina pode rodar e escrever código com você; a leitura dos commits e as decisões são suas.

| Arquivo | O que é |
|---|---|
| `historico/` | quatro repositórios da Farol, com Git de verdade: `motor`, `site`, `painel` e `conteudo`. Só leia |
| `medir.mjs` | conta o que muda junto. Não altera nada |
| `leitura.json` | onde você diz o que cada commit sem tarefa era |
| `medicao.md` | a sua previsão e os números |
| `conteudo/` e `exportar.mjs` | as aulas como estão hoje e o script que monta a parte aberta |
| `molde-0002.md` | o molde do registro da decisão |

Na Farol, quem lembra escreve o número da tarefa no fim da mensagem do commit: `(T-12)`. O número é do quadro do time e vale para todos os repositórios.

Os comandos rodam de dentro desta pasta.

## 1. Preveja (3 min)

Escreva em `medicao.md`, na parte **Previsão**, o par de sistemas que muda mais vezes junto e por quê. Só depois rode.

## 2. Conte por dia, e desconfie (7 min)

```
node medir.mjs dia
```

Esperado: um par bem na frente, com 8, e todos os outros com 1. Escolha três das datas desse par e leia o que aconteceu nelas:

```
git -C historico/site log --format="%as %an: %s" --since=2026-03-01
git -C historico/conteudo log --format="%as %an: %s" --since=2026-03-01
```

Escreva o que você decidiria se parasse aqui e por que a conta enganou.

## 3. Conte por tarefa, e complete (12 min)

```
node medir.mjs tarefa
```

Esperado: a ordem dos pares muda, e um aviso diz que 5 commits ficaram de fora. Abra o que cada um mudou e responda em `leitura.json`, com o número da tarefa ou com `sozinho`:

```
git -C historico/painel show <hash>
```

Para saber de qual tarefa é, procure nos outros repositórios quem mexeu no mesmo nome que aparece no diff:

```
git -C historico/site log --oneline -S "<nome>"
```

A mensagem e a data ajudam pouco: um dos commits diz só "ajuste pequeno".

Falta tirar o que não conta: uma tarefa tocou os quatro repositórios sem que um dependa do outro. Ponha o número dela em `nao_conta`, assim: `["T-99"]`. Rode `node medir.mjs tarefa` de novo, sem o aviso, e copie os quatro números para a tabela de `medicao.md`.

## 4. A parte pública sai por lista (10 min)

As aulas vão para um repositório aberto. Rode o script de hoje e olhe o que saiu:

```
node exportar.mjs conteudo publico
```

Esperado: 7 arquivos. Ache os três que não deveriam ter saído e a aula, entre as que podem sair, que leva o gabarito no meio do texto. Depois conserte o script:

1. Só sai o que está numa lista do que **pode**: os três `aula.md` e o `LEIA-ME.md`. Aula nova entra quando alguém a puser na lista.
2. Antes de copiar o primeiro arquivo, ele lê todos os liberados. Se achar uma linha que começa com `Gabarito` (com ou sem `#` na frente) ou uma chave `farol_sk_`, diz em qual arquivo, não copia nada e termina com erro (`process.exit(1)`).

A segunda regra vai barrar uma aula de hoje. Conserte a aula, e não a regra.

Por que não simplesmente abrir o repositório `conteudo`? Veja o que o histórico guarda:

```
git -C historico/conteudo log --oneline --name-status -- aulas/02-media/gabarito.md
```

## 5. Decida (8 min)

1. Copie `molde-0002.md` para `docs/decisoes/` do seu `modelo/`, com o nome `0002-quantos-repositorios.md`, e preencha para o **seu** projeto. Se ele ainda não tem histórico que conte alguma coisa, decida para a Farol. Feche, dentro de `modelo`, com `npm run arrumar`, `npm run verificar` e commit.
2. Se o projeto já tem histórico, meça: `node medir.mjs tarefa --pasta <a pasta que contém os repositórios> --tarefa "#\d+"`. O `#123` de um repositório não é o `#123` do outro: só vale se o número vier de um quadro comum.
3. Escreva `guia/repositorios.md`, uma página, com as partes `## Quando juntar`, `## Quando separar`, `## Como medir` e `## O que é público`.

Na pasta da oficina: `node ../codebase/oficina-kit/kit.mjs conferir 2.3`
