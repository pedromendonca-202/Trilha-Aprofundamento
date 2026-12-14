# 3.1 Arrumar um sistema bagunçado sem quebrar

A Farol tem um programa pequeno que gera o boletim da turma em CSV. A secretaria importa esse arquivo em um sistema dela. Ninguém escreveu teste, quatro pessoas já mexeram nele, e chegou um pedido novo. Reserve uma hora.

Abra o terminal em `labs/3.1/legado` e o Claude da oficina na mesma pasta. Ele pode escrever código e testes. O que fotografar, o que manter e onde parar é você quem decide. Se o PowerShell recusar o `npm`, escreva `npm.cmd`.

**O pedido:** a turma de férias aprova com média 6. O programa deve aceitar `emitirBoletim(turma, { mediaMinima: 6 })`, e isso vale para a situação, o certificado, a contagem de aprovados e quem entra em recuperação (que continua começando na nota 5). Sem a opção, nada muda.

**As regras:** `src/boletim.ts` continua exportando `emitirBoletim`; por dentro, e em outros arquivos, você faz o que quiser. Só conta o que está em commit.

## 1. Olhar antes de mexer (10 min)

Preveja: qual arquivo você arrumaria primeiro? Depois rode:

```
node ferramentas/mexidas.mjs
node src/exemplo.ts
git log --oneline -- src/boletim.ts
```

Abra `src/boletim.ts` e `src/feriados.ts`. Qual é o mais feio? Qual custa mais ao time? Anote a diferença.

Agora procure quem depende do boletim: quem lê o que ele produz, e o que esse programa exige? Leia também o corpo dos commits, que conta mais que o título:

```
git log --format="%h %an%n%B" -- src/boletim.ts
```

Anote pelo menos um comportamento estranho de que alguém depende.

## 2. Fotografar (20 min)

Crie `testes/foto.test.ts` com a receita da aula: monte uma turma, espere `'x'`, rode `npm test`, leia o que saiu de verdade e cole como esperado. Um aluno para cada regra que você achar no código.

```ts
import assert from 'node:assert/strict'
import { test } from 'node:test'
import { emitirBoletim } from '../src/boletim.ts'

const turma = {
  nome: 'Manhã',
  aulas: 40,
  alunos: [{ nome: 'Dora Lima', notas: [7, 7], faltas: 0 }],
}

test('x', () => {
  assert.equal(emitirBoletim(turma), 'x')
})
```

Quando estiver verde, desconfie. Troque um `>=` por `>` em `src/boletim.ts`, rode `npm test` e veja se fica vermelho. Se continuar verde, falta um aluno na turma. Desfaça com `git restore src/boletim.ts` e repita com outra regra.

Faça o commit **só dos testes**, com o código ainda intacto. Antes de seguir, peça à conferência que estrague o código por você:

```
node ../../../../codebase/oficina-kit/kit.mjs conferir 3.1
```

As duas primeiras linhas têm de estar com `ok`. Se faltar caso, acrescente e faça outro commit de testes.

## 3. Arrumar (15 min)

Um passo por vez: mude, rode `npm test`, faça o commit. O resultado não muda em nenhum deles. Pare quando o pedido da turma de férias couber em um lugar só; é para isso que você está arrumando.

Se a foto ficar vermelha, quem está errado é o código novo. Não atualize a foto: desfaça o passo e faça um menor.

Achou algo que parece defeito? Anote para a página do guia. Consertar agora misturaria duas coisas.

## 4. Atender ao pedido (5 min)

Em um commit só dele, com um teste novo para a média 6. Ele deveria ser pequeno. Compare os tamanhos:

```
git log --stat --oneline inicio..HEAD
```

## 5. Escrever (10 min)

Crie `guia/arrumar.md`, na oficina, pensando primeiro neste laboratório e depois no seu sistema. Troque cada texto entre `<` e `>`:

```markdown
# Arrumar sem quebrar

## Por onde começamos

<o critério, e o que ele escolheu no seu sistema>

## A foto

<como capturar o comportamento de hoje, e como saber que a foto enxerga>

## O que mantivemos e por quê

<o comportamento estranho, quem depende dele e como você descobriu>

## O que fica como está

<o que é feio e não vai ser arrumado agora, com o motivo>

## Com o time trabalhando

<como avisar, quanto tempo uma arrumação pode ficar sem entrar na main>

## Quando reescrever

<o que teria de ser verdade para jogar fora e começar de novo>
```

## Conferir

O mesmo comando do passo 2. Se uma linha disser que uma turma saiu diferente, ela mostra a linha do original e a sua. Esse caso não estava na sua foto: decida se ele entra nela.

Se precisar refazer a ordem dos commits, parta da foto sem perder nada: `git switch -c de-novo <commit da foto>`.
