# Laboratório 1.2: dividir o painel da Farol

`painel/` é um repositório de verdade, com o histórico de cinco meses. O código inteiro mora em `src/painel.ts`. São menos de 300 linhas, e mesmo assim quatro pessoas se esbarram nele. Você vai dividir sem mudar nada do que o painel faz, e depois provar que a divisão serviu para alguma coisa.

Tempo: 40 minutos, e mais uns 10 para o passo 5. O Claude pode mover o código; o mapa e as decisões são seus. Precisa do Git 2.38 ou mais novo (`git --version`).

Os comandos abaixo rodam dentro de `labs/1.2/painel`, iguais no PowerShell e no bash.

## 1. Olhe e preveja (8 min)

```
git log --format="%an: %s" -- src/painel.ts
git shortlog -sn HEAD -- src/painel.ts
node src/painel.ts tela T1
```

Há dois ramos prontos, um pedido de cada pessoa, abertos no mesmo dia: `ana` e `bia`. Veja o que cada um muda (se o texto abrir em página, `q` sai):

```
git diff main ana
git diff main bia
```

**Agora pare e responda** às três perguntas de "Minha previsão", em `labs/1.2/DIVISAO.md`. Só depois rode:

```
git merge-tree --write-tree --name-only ana bia
git switch bia
node src/painel.ts certificado a1 T1
node src/painel.ts csv T1
git switch main
```

Esperado: o primeiro comando simula a junção, sem tocar em nada, e termina com `CONFLICT (content): Merge conflict in src/painel.ts`. No ramo da Bia, a Marina, aprovada com 8,3, fica sem certificado, e a planilha ganha uma coluna a mais. Ache no código as duas linhas que explicam isso antes de seguir.

## 2. Decida o mapa (8 min)

Preencha o "Mapa" em `DIVISAO.md`: que pastas ou arquivos vão existir, o assunto de cada um em uma frase e de onde cada um pode importar. Diga também em que arquivo vai morar a regra da nota e em qual vai morar a tela da turma.

Escreva "O que deixei junto, e por quê". Pelo menos uma coisa deste arquivo é comprida e não merece ser dividida.

## 3. Divida, um assunto por vez (15 min)

Na `main`. A cada assunto que sai de `painel.ts`:

```
node --test testes/painel.test.ts
git add -A
git commit -m "Move a página para o arquivo dela"
```

Os testes já vêm prontos: comparam o que cada comando mostra com o que está em `testes/esperado/`. Eles têm de passar em todo commit, sem você mexer neles. Comece pelo que não depende de ninguém e deixe por último o `painel.ts`, que continua sendo a entrada: `node src/painel.ts tela T1` precisa funcionar igual.

Um dos assuntos não sai só movendo: a nota e a aparência estão na mesma volta do `for`. Ali você separa primeiro e move depois.

Se sair diferente:

- `Cannot find module`: no Node, o import leva a extensão, `from './regra.ts'`.
- `does not provide an export named`: faltou `export` no arquivo de origem; para um tipo, o import é `import type`.
- `Não achei o arquivo de dados`: esse caminho é calculado a partir da pasta do arquivo que o calcula. Rode `node src/painel.ts tela T1` de vez em quando: os testes usam uma cópia dos dados e não veem esse erro.
- Um teste mostra diferença: volte ao último commit bom e mova um pedaço menor.

## 4. Refaça os dois pedidos (8 min)

Um ramo para cada pedido, os dois saindo da `main` já dividida. Faça o commit em cada um e **não junte na `main`**.

**`pedido-ana`.** Quem tem presença de 75% ou mais e nota de 5 até menos de 7 aparece como `Recuperação`. Nota abaixo de 5, ou presença menor que 75%, continua `Em andamento`. A cor de quem está em recuperação é a mesma cinza.

**`pedido-bia`.** Só na tela da turma: quem foi aprovado aparece com a classe `azul`, na cor `#0b5fa5`, no lugar de `verde`; e a nota usa vírgula, `8,3`. A planilha continua com ponto e o certificado não muda.

```
git switch -c pedido-ana main
```

O pedido da Bia faz o teste da tela falhar, e está certo: o esperado mudou. Corrija `testes/esperado/tela.html` à mão, só nos valores que o pedido muda, no mesmo commit. Se outro teste falhar junto, a mudança vazou.

Antes de rodar, preveja de novo:

```
git merge-tree --write-tree --name-only pedido-ana pedido-bia
```

Esperado: uma linha só, o código da árvore que o Git montou, sem `CONFLICT`.

## 5. Escreva o sinal, e leve para casa

Feche o `DIVISAO.md` com o sinal que faria você dividir de novo.

**No modelo** (`oficina-codebase/modelo`): leve a regra da nota e quem a usa para `src/`, uma pasta por assunto, com os arquivos de que ela precisa. Mínimo de duas pastas. Faça o commit.

**No guia** (`oficina-codebase/guia/pastas.md`), com estas três seções, do seu projeto e não da Farol:

- `## Onde mora cada coisa`
- `## Quem importa quem`
- `## Quando dividir` (e quando deixar)

## 6. Confira

Na pasta `oficina-codebase`:

```
node ../codebase/oficina-kit/kit.mjs conferir 1.2
```

Leva uns dez segundos: ela roda o painel várias vezes, com dados que você não viu, e olha só o que está em commit.
