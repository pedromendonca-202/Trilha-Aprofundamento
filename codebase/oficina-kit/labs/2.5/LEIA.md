# 2.5 Várias pessoas mexendo na mesma coisa

Hoje você é o time inteiro da Farol. Abra o terminal nesta pasta (`labs/2.5`) e o Claude da oficina na pasta `farol`. O Claude pode escrever SQL, código e commits; as previsões e as decisões são suas. Reserve uma hora.

| Pasta | O que é |
|---|---|
| `farol` | o repositório, no ramo `main` |
| `ana` | um worktree com o trabalho da Ana: certificado só para matrícula concluída |
| `bia` | um worktree com o trabalho da Bia: nota com peso |
| `no-ar` | o código que está em produção agora |
| `producao.db` | o banco de produção, com quatro alunos |

Publicar, aqui, são dois comandos, nesta ordem: o banco primeiro, o código depois.

```
node ferramentas/migrar.mjs ../producao.db
git -C ../no-ar checkout -q --detach main
```

Os testes usam um banco vazio criado na hora. `producao.db` é outra história: ele lembra do que já passou por ele.

Se aparecer uma linha `ExperimentalWarning: SQLite`, ignore: é o Node avisando que o módulo ainda não é definitivo.

## Parte 1. Duas migrations (20 min)

Entre na pasta do repositório e fique nela até o fim do laboratório:

```
cd farol
node ferramentas/ver.mjs ../producao.db
```

1. Confira que cada uma terminou o trabalho dela sem erro:

   ```
   npm --prefix ../ana run verificar
   npm --prefix ../bia run verificar
   ```

2. O trabalho da Bia entra primeiro e vai para o ar:

   ```
   git merge --no-ff --no-edit bia-peso
   node ferramentas/migrar.mjs ../producao.db
   cp ../producao.db ../producao-copia.db
   ```

   A cópia é a sua rede: se estragar o banco, `cp ../producao-copia.db ../producao.db`. Refaça a cópia depois de cada publicação que der certo. Uma migration que para com erro não estraga nada: o migrador desfaz o que ela começou.

3. Agora é a vez da Ana. **Antes de rodar**, escreva quatro previsões: o Git vai acusar conflito? O migrador vai dar erro? Os testes vão passar? Se faltar alguma coluna, qual falta em `producao.db` e qual falta no banco vazio dos testes?

   ```
   git merge --no-edit ana-conclusao
   node ferramentas/migrar.mjs ../producao.db
   node ferramentas/ver.mjs ../producao.db
   npm run verificar
   ```

   Compare com o que você previu. Abra `ferramentas/migrar.mjs` e ache a linha que explica as duas faltas, e por que elas são diferentes.

4. **Decida:** qual das duas migrations muda de nome, e por quê? O teste vermelho aponta uma. Lembre-se do que a produção já registrou. Renomeie com `git mv`, faça o commit, publique o banco e confira com `ver.mjs` e com os testes.

5. **Decida a defesa.** Da próxima vez, `npm run verificar` tem de ficar vermelho e dizer qual versão se repetiu, antes de qualquer banco. Escolha onde isso mora (um teste, o migrador, um programa à parte ligado no `verificar`) e corrija a instrução do `README.md` que criou o problema. Teste a defesa: crie uma migration com versão repetida, veja o vermelho e apague. Faça o commit.

6. Publique também o código: `git -C ../no-ar checkout -q --detach main`.

## Parte 2. Trocar uma coluna com gente usando (25 min)

A coluna `alunos.nome` precisa virar `alunos.nome_completo`, que é como o resto da Farol já chama esse dado. Os nomes das funções em `src/alunos.ts` não mudam.

1. Faça o caminho direto, num banco de ensaio, e veja quem cai. Crie uma migration temporária com esta linha:

   ```sql
   ALTER TABLE alunos RENAME COLUMN nome TO nome_completo;
   ```

   Preveja o que acontece com o programa que está no ar. Depois rode e apague a migration:

   ```
   cp ../producao.db ../ensaio.db
   node ferramentas/migrar.mjs ../ensaio.db
   node ../no-ar/src/farol.ts ../ensaio.db alunos
   ```

2. Agora em três publicações. Para cada uma: faça a migration e o código, rode `npm run verificar`, faça o commit, crie a tag, publique o banco, **use o programa velho que ainda está no ar** e só então publique o código.

   ```
   git tag expandir
   node ferramentas/migrar.mjs ../producao.db
   node ../no-ar/src/farol.ts ../producao.db cadastrar "Nina Teles" nina@exemplo.test
   node ../no-ar/src/farol.ts ../producao.db alunos
   git -C ../no-ar checkout -q --detach main
   node ../no-ar/src/farol.ts ../producao.db alunos
   ```

   | Tag | Antes de escrever, responda |
   |---|---|
   | `expandir` | A Nina se cadastrou pelo código velho, depois que o banco mudou. O código novo vai enxergar o nome dela? |
   | `migrar` | Como garantir que todo mundo está na coluna nova? Se o código novo der problema e você voltar para o anterior, ele enxerga quem se cadastrou hoje? |
   | `contrair` | Quem, no ar, ainda lê ou grava na coluna velha? |

   Nas outras duas vezes, troque a tag, o nome e o e-mail do cadastro.

3. Volte atrás uma vez. Depois de `contrair`, ponha no ar o código da primeira publicação e liste os alunos:

   ```
   git -C ../no-ar checkout -q --detach expandir
   node ../no-ar/src/farol.ts ../producao.db alunos
   git -C ../no-ar checkout -q --detach main
   ```

   O que voltou e o que não voltou? Essa é a frase mais importante da sua página de operação.

Se errar uma tag, refaça com `git tag -f expandir`.

## Parte 3. O acordo (15 min)

Escreva `guia/trabalho-em-time.md`, na oficina. Uma página. Troque cada texto entre `<` e `>`:

```markdown
# Trabalho em time

## Quem faz o quê

<como a tarefa é dividida, e o que se combina antes de duas pessoas começarem>

## Branch e merge

<quanto dura uma branch, quem junta, o que precisa estar verde e com qual main>

## Migrations

<como nasce a versão, quem publica, o que fazer quando a sua ficou para trás>

## Revisão

<o que outra pessoa sempre lê, o que não precisa, e o que muda quando a IA escreveu>

## O que recusamos

<uma prática que parecia boa, e por que não serve para este time hoje>

## O que faria mudar

<o sinal concreto que faria vocês trocarem uma das regras acima>
```

No `modelo/`:

- `migrations/README.md` (ou `supabase/migrations/README.md`): a sua regra de versão, em poucas linhas.
- `docs/operacao.md`, seção `## Como publicar e voltar`: a ordem, como o código volta e o que não volta. Se a página já tem um "Como voltar atrás" da 1.5, junte os dois nesta seção.

Feche, dentro de `modelo`, com `npm run arrumar`, `npm run verificar` e commit.

## Conferir

Da pasta da oficina:

```
node ../codebase/oficina-kit/kit.mjs conferir 2.5
```

Só conta o que está em commit na `main`. Depois, volte à sala com a saída, a sua resposta do passo 4 e a página do acordo.
