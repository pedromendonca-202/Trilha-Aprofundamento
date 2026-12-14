# Laboratório 1.5: documentos que dizem a verdade

O `painel` é o sistema em que a equipe da Farol acompanha as turmas. O código funciona. Os documentos, não: o README ensina a rodar um projeto que não existe mais. Você conserta os documentos, ensina uma máquina a pegar a próxima mentira e faz o teste que importa: alguém de fora põe o painel para rodar só lendo. De 40 a 50 minutos, com o passo do modelo.

O que tem aqui:

- `painel/`: o projeto, com Git. Não mude nada em `src/`: hoje só se mexe em documento e em `scripts/conferir-docs.mjs`.
- `conversa.md`: a conversa em que o time decidiu como guardar o progresso. É o único registro.
- `novato.md`: onde você anota o teste do fim.

O Claude da oficina pode escrever com você. Três coisas são suas: o que cada documento responde, o limite do CLAUDE.md e o texto da decisão.

## 1. Seja o novato (5 min)

Abra um terminal em `labs/1.5/painel` e faça só o que o README manda, ao pé da letra. Antes, preveja: em que linha você vai parar?

Deve dar errado logo no começo, com `Missing script: "dev"`. Anote cada mentira que achar. São mais de cinco.

## 2. Conserte o README (8 min)

Leia o `package.json`, o `.env.example` e `src/config.mjs`, e reescreva o README em uma tela: o que é e para quem, como rodar, como conferir, onde estão os outros documentos. Regras:

- Os comandos ficam num bloco de código, um por linha, na ordem. A conferência os executa num clone limpo.
- O endereço que se abre no fim aparece inteiro, com porta e caminho.

Deu certo quando você apaga `.env` e `dados/`, segue o README e a página mostra `Aluno 1`, `9 de 12`.

## 3. A máquina que pega mentira (8 min)

No `painel`:

```
npm run docs
```

Hoje ele só confere `npm run ...`. Faça-o conferir também todo arquivo ou pasta citado entre crases e em link, nos `.md` do projeto. Dois cuidados: `dados/` e `.env` não existem num clone limpo e não são mentira; e o que está em `docs/decisoes/` é registro com data, então pode citar arquivo que já saiu.

Ele deve achar sozinho uma pasta que o `docs/arquitetura.md` descreve e que não existe. Conserte o desenho, e inclua a pasta que ficou de fora.

## 4. A decisão, a operação e o CLAUDE.md (12 min)

- **Decisão.** Leia `conversa.md` e escreva `docs/decisoes/0001-progresso-contado.md`, com cinco partes: `## Contexto`, `## Opções` (em lista, com a que perdeu), `## Decisão`, `## Consequências` (as ruins também) e `## Rever se`.
- **Operação.** Preencha as quatro seções de `docs/operacao.md`. Provoque os erros para saber o que escrever: rode sem `.env`, rode sem `dados/`, estrague uma linha de `dados/eventos.jsonl`.
- **CLAUDE.md.** Escolha um limite de linhas e corte. Para cada linha, pergunte: se eu apagar, o agente erra? Duas regras dali se contradizem, e uma cita um comando que não existe.

Crie também `guia/documentacao.md`:

- uma tabela com três colunas: documento, pergunta que responde, quem mantém (o papel, e não o nome);
- uma linha `- Limite do CLAUDE.md: N linhas`;
- uma linha `- O que não escrevemos: ...`, com o motivo.

Guarde tudo: `git add -A` e `git commit -m "Documentos que dizem a verdade"`, dentro de `painel`.

## 5. O teste do novato (8 min)

Da pasta da oficina:

```
git clone labs/1.5/painel ../../painel-novato
```

O clone fica fora da pasta da trilha de propósito: o Claude Code também lê o CLAUDE.md das pastas de cima, e o novato não pode ter essa ajuda. Abra `painel-novato` numa janela nova do Claude Code e cole:

```
Você acabou de entrar neste projeto. Usando só o README.md, o CLAUDE.md e a pasta docs/, ponha o painel para rodar e me diga o que a página da turma mostra. Não leia nada em src/ nem em scripts/. Se faltar informação, não adivinhe: anote a pergunta e diga em que documento você esperava achar a resposta. No fim, liste cada ponto em que travou.
```

Não ajude. Cada pergunta dele vira uma correção no documento, e não uma resposta no chat. Preencha `novato.md`, faça o commit e apague a pasta `painel-novato`.

## 6. O modelo (8 min)

Leve a estrutura para `modelo/`, escrita para ele, e não para o painel: `README.md` completo (com uma seção "Como rodar" e uma "Documentos"), `docs/arquitetura.md`, `docs/operacao.md`, `docs/decisoes/0001-...md` com uma decisão que você já tomou nesta trilha, e `CLAUDE.md`. Feche como na 1.4, dentro de `modelo`: `npm run arrumar`, `npm run verificar` e commit (o formatador também olha os `.md`).

## Conferir

Pare o painel (Ctrl+C) e, da pasta da oficina:

```
node ../codebase/oficina-kit/kit.mjs conferir 1.5
```

A conferência clona o que está commitado e segue o README ao pé da letra.
