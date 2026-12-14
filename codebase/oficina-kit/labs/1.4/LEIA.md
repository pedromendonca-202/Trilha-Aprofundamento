# Laboratório 1.4: ligar as travas no painel da Farol

O `painel` roda, tem teste, tem até uma CI. Nenhuma dessas coisas impede um erro de entrar. Você vai mudar isso, sem um PR gigante, e depois testar a trava com cinco PRs dos colegas. Uns 45 minutos, com o Claude daqui digitando e você decidindo.

O que há nesta pasta:

- `projeto/`: o painel, um repositório Git com a `main` e cinco ramos `pr/...` esperando.
- `portao.mjs`: faz aqui o que a CI faz no GitHub. Junta cada PR na `main` num clone limpo e roda `npm run verificar`.
- `previsao.md` e `molde-padroes.md`: os dois textos que você escreve.

Os comandos abaixo valem no PowerShell e no bash. Abra o terminal em `labs/1.4/projeto`. Se o PowerShell recusar o `npm` por causa da política de execução de scripts, escreva `npm.cmd` no lugar de `npm` e `npx.cmd` no lugar de `npx`.

## 1. Veja o que passa hoje (5 min)

```
npm start -- turma-a
npm start -- turma-b
npm test
```

Compare com as regras do `README.md`. *Esperado:* a Aluna 1 aparece com 3 aulas e "em recuperação", e os dados dela dizem outra coisa; a turma-b quebra no Aluno 4; um teste está vermelho. Nada disso impediu ninguém.

Leia `.github/workflows/qualidade.yml`, `package.json` e `.gitignore`. Responda, antes de seguir: **o que essa CI impede?** Ache três motivos para a resposta ser "nada".

## 2. Versões que não mudam sozinhas (7 min)

Tire `package-lock.json` do `.gitignore`. Depois:

```
npm install --save-dev --save-exact "@biomejs/biome@2.6.11" "typescript@7.0.2" "@types/node@24.19.5"
node -v
```

Escreva a versão principal do seu Node em três lugares. Com Node 24, fica assim (troque o 24 pelo seu, se for outro):

- um arquivo `.nvmrc` só com `24` (crie pelo editor: o `>` do PowerShell pode gravar numa codificação que a CI não lê)
- no `package.json`: `"engines": { "node": "24.x" }`
- no `package.json`: `"devEngines": { "runtime": { "name": "node", "version": "24.x", "onFail": "error" } }`

**Preveja:** o que acontece com o `npm test` se o `devEngines` pedir um Node que não é o seu? Troque para `20.x`, rode, veja, e volte. *Esperado:* `EBADDEVENGINES`, e nada roda.

Faça um commit desta parte. *Se sair diferente:* se `git status` não mostra o `package-lock.json`, ele ainda está no `.gitignore`.

## 3. Formatar num commit só disso (8 min)

```
npx biome init
```

Ele cria o `biome.json`. Pode ficar no padrão: discutir aspas é justamente o que você quer parar de fazer. Crie também o `.gitattributes`, com uma linha:

```
* text=auto eol=lf
```

Sem ela, o Git do Windows troca o fim de linha de todos os arquivos, e o formatador do colega reclama de um projeto que aí está certo. Faça um commit com essas duas configurações. Agora, e só agora:

```
npx biome format --write .
git diff --stat
npm test
```

*Esperado:* vários arquivos mudam e o resultado dos testes é o mesmo de antes: dois passam e um falha. O formatador não muda o que o programa faz. Faça um commit **só com isso**. Pegue o hash completo dele com `git log -1 --format=%H`, cole numa linha de um arquivo novo, `.git-blame-ignore-revs`, e faça um commit desse arquivo. (Pelo editor também, pelo mesmo motivo do `.nvmrc`.) Veja a diferença:

```
git blame src/progresso/contar.ts
git blame --ignore-revs-file .git-blame-ignore-revs src/progresso/contar.ts
```

*Esperado:* no primeiro, quase toda linha é "sua"; no segundo, volta a ser da Ana, que escreveu.

## 4. Um comando que só confere (12 min)

Crie o `tsconfig.json`:

```json
{
  "compilerOptions": {
    "target": "es2024",
    "module": "nodenext",
    "types": ["node"],
    "strict": true,
    "noUncheckedIndexedAccess": true,
    "allowImportingTsExtensions": true,
    "erasableSyntaxOnly": true,
    "verbatimModuleSyntax": true,
    "noEmit": true
  },
  "include": ["src"]
}
```

No `package.json`, troque o script `lint` por dois com papéis diferentes:

- `arrumar`: conserta o que dá para consertar sozinho (`biome check --write .`).
- `verificar`: **você monta**. Ele confere formato, lint, tipos e testes, reprova se qualquer um falhar e não altera nenhum arquivo. Dica: `&&` entre os passos.

**Preveja** quantos problemas ele acha. Rode `npm run arrumar` e depois `npm run verificar`, e conserte o que aparecer, um por vez. *Esperado na primeira vez:* o linter para em `Found 1 error` e `Found 12 warnings`; o erro é o último bloco da lista, e os avisos são da planilha antiga. Cada conserto revela o próximo problema, porque `&&` para no primeiro passo que falha.

- Um caso do `switch` escorrega para o seguinte. Isso explica a aula a mais.
- Um valor pode não existir. Siga a regra do README para quem não tem nota.
- Um teste e o código discordam sobre o 7. O README diz quem tem razão.

Sobra `src/legado/planilha.ts`, com doze `any`. **Decisão do time:** `any` não entra em arquivo novo, e a planilha não vai ser reescrita hoje. Repare que o Biome dá só um aviso para `any`: com aviso, o comando termina em sucesso. Faça a regra reprovar e abra a exceção só para a pasta antiga (no `biome.json`, o campo se chama `overrides`).

*Esperado no fim:* `npm run verificar` termina sem erro, `npm start -- turma-a` mostra 2 aulas e aprovada para a Aluna 1, a turma-b mostra o Aluno 4 como `sem nota`. Faça um commit.

## 5. A CI (5 min)

Troque o conteúdo de `.github/workflows/`: apague o `qualidade.yml` e crie o `ci.yml`.

```yaml
name: CI
on:
  pull_request:
  push:
    branches: [main]

permissions:
  contents: read

jobs:
  verificar:
    runs-on: ubuntu-latest
    timeout-minutes: 10
    steps:
      - uses: actions/checkout@v7
        with:
          persist-credentials: false
      - uses: actions/setup-node@v7
        with:
          node-version-file: .nvmrc
          cache: npm
      - run: npm ci
      - run: npm run verificar
```

Commit. Compare com o que você apagou: o que cada diferença impede?

## 6. O portão (5 min)

Leia os cinco PRs (`git show pr/teo-busca`, e assim por diante), preencha `previsao.md` e só então, em `labs/1.4`:

```
node portao.mjs
```

*Esperado:* quatro bloqueados, cada um por um motivo diferente, e um liberado. *Se a main aparecer vermelha:* o portão clona, então só enxerga o que está no commit. *Se um PR bloqueado aparecer liberado:* falta uma ferramenta no seu `verificar`.

**O liberado está certo?** Leia o PR e as regras do README de novo. Guarde a resposta: ela vai para o guia.

## 7. No modelo e no guia (5 min)

1. Leve para `modelo/`: `biome.json`, `tsconfig.json`, `.nvmrc`, `.gitattributes`, o `ci.yml`, os scripts `test`, `arrumar` e `verificar`, `engines` e `devEngines`. O `overrides` da planilha não vai: o modelo nasce sem legado. O Biome formata também os `.md`, então, daqui em diante, toda vez que você mexer no modelo, mesmo só num documento, feche assim: `npm run arrumar`, `npm run verificar` e commit. Rode lá o mesmo `npm install` do passo 2, `npm run arrumar`, `npm run verificar`, e faça um commit. O modelo precisa ter pelo menos um teste, ou o `verificar` não confere nada do comportamento.
2. Copie `molde-padroes.md` para `guia/padroes.md` e responda a cada pergunta, abaixo dela.

Confira, na pasta da oficina:

```
node ../codebase/oficina-kit/kit.mjs conferir 1.4
```

Leva uns trinta segundos: ele repete o portão no projeto e no modelo, em clones limpos. A última linha tem de ser `1.4: passa (17 de 17)`.

## Em dupla

Troquem de projeto. Cada um abre no do outro um PR com um erro de propósito e tenta passar pelo `verificar`. O que passou vira regra nova ou risco aceito por escrito no guia.

Num repositório público de treino, no GitHub, dá para ver a trava de verdade (opcional): em Settings, Rules, crie uma regra para a `main` que exija PR e o check `verificar`, sem ninguém na lista de exceções, e abra um PR com um teste quebrado.
