# Laboratório 9.1: guardiões no CI

De 35 a 45 minutos. O Claude da oficina pode escrever código com você. A previsão, a tabela e a decisão do prompt são suas.

**A situação.** O Agendê cresceu, e boa parte do código é escrita por agente. Rafa e Lúcia combinaram quatro regras e escreveram um guardião para cada uma: um programa que roda em todo PR e reprova quem quebra a regra. Está tudo verde há três meses. Você foi chamado para responder a uma pergunta: verde porque ninguém errou, ou verde porque ninguém está olhando?

| Pasta ou arquivo | O que é |
|---|---|
| `guardioes/regras-de-estrutura.cjs`, `rls.mjs`, `contrato.mjs`, `evals.mjs` | **são estes que você muda** |
| `evals/limites.json`, `.github/workflows/guardioes.yml`, `guardioes.md` | também são seus |
| `guardioes/rodar.mjs`, `comum.mjs`, `estrutura.mjs`, `plantar.mjs`, `violacoes/` | não mexa |
| `src/`, `banco/migracoes/`, `contrato/`, `evals/` | o Agendê em miniatura: quatro módulos, quatro migrações, a API publicada, dez mensagens de paciente com a resposta certa |

Os comandos rodam de dentro desta pasta. O banco sobe e desce sozinho.

## 1. Veja o verde (3 min)

```
npm run guardioes
```

Esperado: quatro `ok` e `Pode entrar.` Se aparecer `BARROU`, algum arquivo já mudou: recomece com `preparar 9.1 --recomecar`.

## 2. Preveja, e então plante (7 min)

Abra `violacoes/lista.mjs`, que tem cinco mudanças ruins e uma boa. Leia também os quatro guardiões: são curtos. Em `guardioes.md`, na parte **Previsão**, escreva quantas das cinco eles pegam hoje, quais e por quê. Só depois rode:

```
npm run plantar
```

Ele copia o projeto, planta uma mudança por vez e mostra quem reclamou. Leva de meio a um minuto. Esperado: `Os guardiões pegaram 0 de 5 violações.` Quantas você tinha previsto?

Para ver o que cada guardião disse numa delas: `npm run plantar -- 1`. Na primeira, o de estrutura **vê** o problema e escreve o aviso. Por que, mesmo assim, o PR passa?

## 3. Conserte um por vez (20 min)

Depois de cada um, rode `npm run plantar -- <número>`. A mudança 6, que é boa, tem de continuar passando.

**Estrutura** (mudanças 1 e 2), em `regras-de-estrutura.cjs`. A regra da cobrança existe e não impede. E falta uma: nada de fora de um módulo importa o `interno/` dele. No `dependency-cruiser`, um grupo entre parênteses no `path` do `from` pode ser usado como `$1` no `to`.

**RLS** (mudança 3), em `rls.mjs`. O guardião confere uma lista de tabelas escrita à mão. Troque por uma pergunta ao banco, depois de aplicar as migrações: `comBanco`, de `comum.mjs`, faz isso e entrega a conexão.

```js
const tabelas = await comBanco(async (banco) => (await banco.query('select ...')).rows)
```

O Postgres guarda as tabelas em `pg_class`: `relname` é o nome, `relrowsecurity` diz se o RLS está ligado, `relkind` é `'r'` para tabela comum e `'p'` para particionada, e `relnamespace = 'public'::regnamespace` fica só com o schema que a API publica.

**Contrato** (mudança 4), em `contrato.mjs`. Ele só vê endereço que some. Tem de ver quatro coisas: operação (`get`, `post`, `delete`) que some; campo da resposta que some, inclusive dentro de listas; campo da resposta que muda de tipo; e pedido que passa a exigir campo novo. Campo opcional a mais e endereço novo continuam passando.

**Evals** (mudança 5), em `evals.mjs`. O custo por mensagem aparece na tela e ninguém o compara com nada. O combinado é no máximo **US$ 0,002 por mensagem**: ponha o teto em `evals/limites.json` e faça o guardião cobrar. Os preços do arquivo são de exemplo.

Esperado no fim: `Os guardiões pegaram 5 de 5 violações.` e a mudança 6 com `passou, como devia`. Se a 6 foi barrada, o seu guardião reclama de coisa boa, e isso é defeito tanto quanto não ver.

## 4. Decida (5 min)

O prompt caprichado acerta 10 de 10; o de hoje, 9 de 10. O guardião barrou o melhor. Está certo? Rode `npm run plantar -- 5`, olhe os dois números e escreva em `guardioes.md` a sua decisão: entra ou não, quem decide e com que número. Preencha também a tabela, e a linha `// Protege:` dos quatro arquivos que você mudou.

## 5. O CI (5 min)

Abra `.github/workflows/guardioes.yml`. O último passo roda um guardião só, e termina com `|| true`. O que esse pedaço faz com o código de saída? Troque o passo para rodar os quatro.

**Opcional: no GitHub.** Crie um repositório vazio seu e, daqui, `git init -b main`, `git add -A`, `git commit -m "guardiões"` e o `git push` que o GitHub mostrar. Abra um PR com uma das violações e veja o vermelho. Para o vermelho impedir o merge, falta a regra na `main` que exige esse check.

## Conferir

Na pasta da oficina: `node ../arquitetura/oficina-kit/kit.mjs conferir 9.1`

Ele usa violações parecidas com as de `violacoes/`, e não as mesmas: um guardião que decorou a lista não passa.

## Se sair diferente

- `o Postgres não subiu na porta 4919`: outro terminal ficou com este laboratório aberto. Feche e rode de novo.
- `a migração ... não aplicou`: há um erro de SQL no arquivo citado.
- O guardião de estrutura diz `no dependency violations found` com a violação plantada: confira se o `path` começa com `^src/`.
