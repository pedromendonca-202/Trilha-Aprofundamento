---
name: aula-1-3
description: Aula 1.3, Nomes e código que se explica. O aluno escolhe um nome para cada coisa, do banco à tela, e escreve um glossário; separa a repetição que é defeito da que é coincidência; apaga código morto com prova; deixa no comentário só o porquê; e decide o que renomear agora e o que esperar. Carregue apenas quando o estado indicar esta aula.
user-invocable: false
---

# Aula 1.3: Nomes e código que se explica

**Goal:** o aluno encontra no próprio projeto uma coisa com vários nomes e um nome com vários sentidos, escolhe o termo e escreve o que deixa de ser usado; diante de dois trechos iguais, decide juntar ou deixar por uma pergunta só, e a defende; apaga o que ninguém usa sabendo provar que ninguém usa; e diz qual nome ruim vai continuar ruim por enquanto, e até quando.

Contexto para discorrer, do seu jeito: abra com uma reunião da Farol. A Ana diz que a plataforma tem 412 alunos ativos. O Téo olha o painel e diz 380. Os dois estão certos. No `site`, "ativo" é quem tem matrícula; no `painel`, é quem viu alguma aula nos últimos trinta dias. A reunião de quinze minutos vira uma tarde, e no fim ninguém confia em nenhum dos números.

Nome parece detalhe porque o computador não liga para ele. Quem liga é quem lê, e hoje quem mais lê o código é o agente: ele não pergunta "o que vocês chamam de ativo?", ele encontra uma das duas versões e copia. A aula segue o rastro: um nome por coisa, uma regra por lugar, nada que não se usa, e o porquê escrito onde o código não consegue dizer. A decisão do fim é o que trocar agora, porque trocar nome custa, e o custo sobe quando ele sai do código. Fica para depois a mesma regra em dois **sistemas** (2.2), renomear coluna de banco sem parar nada (2.5) e o `CLAUDE.md` do time (1.5).

## Antes de começar

- **Módulo e interface** (1.2): a peça que esconde uma decisão, e o que os outros precisam saber para usá-la. Nome bom é metade da interface.
- **A seta da dependência** (1.2): a tela importa a regra, e nunca o contrário. Uma regra num lugar só depende disso.
- **Teste que olha de fora:** ele já fez. Hoje serve para provar que uma troca de nome trocou só o nome.

## Como explicar

### um-nome-por-coisa

**Comece por:** os 412 e os 380. Pergunte quem errou, e deixe ele chegar em "a palavra".

**A ideia:** há dois jeitos de um nome falhar, e o segundo é o mais caro.

- **Uma coisa, vários nomes.** `matricula` numa tabela, `inscricao` na tela, `enrollment` na rota. Quem procura por um não acha os outros, conserta um terço e acha que terminou.
- **Um nome, várias coisas.** "Ativo" com dois sentidos. Aqui a busca acha tudo, e o que ela acha está errado. Ninguém percebe, porque todos concordam com a palavra.

A saída é velha e simples: o time escolhe **as palavras que já usa falando** e leva as mesmas para a tabela, a função, a rota e a tela. Quem trabalha com Domain-Driven Design chama isso de *linguagem ubíqua*, onipresente: uma língua só, da conversa ao código. O teste é prático. Procure a palavra no repositório: se a lista que volta é tudo sobre aquele assunto, e só sobre ele, o nome está bom.

**Mostre:** um glossário. Uma tabela pequena, no próprio repositório, e a coluna que faz diferença é a última.

| Termo | O que é, em uma frase | No código | Não usar |
|---|---|---|---|
| Matrícula | o vínculo de um aluno com uma turma, do pagamento ao cancelamento | `matricula` | inscrição, cadastro |
| Aluno ativo | quem viu alguma aula nos últimos 30 dias | `alunoAtivo` | usuário ativo, engajado |
| Progresso | quanto de cada aula o aluno viu, de 0 a 100 | `progresso` | avanço, status |

Pergunte qual das três linhas teria evitado a reunião. E faça ele reparar que a definição tem um número: "ativo" sem "30 dias" continua valendo duas coisas.

**Na escrita do dia a dia**, quatro hábitos resolvem quase tudo: função com verbo (`calcularMedia`), dado com substantivo (`media`); a unidade no nome quando há dúvida (`prazoEmDias`); nada de abreviação que só quem escreveu entende; e nada de `data`, `temp`, `info`, que servem para tudo e por isso não dizem nada. Português ou inglês? Escolham um para as palavras do negócio. O que a ferramenta exige fica como ela exige: `page.tsx` é `page.tsx`.

**Onde confunde:** achar que nome claro é nome comprido. `listaDeAlunosQueEstaoAtivosNaTurma` é pior que `alunosAtivos` dentro de `turma/`. O lugar também diz parte do nome.

**Se ele travar:** peça que explique o projeto em voz alta por um minuto, como para alguém novo. Cada palavra que ele disser e que não existir no código é candidata a termo.

**Para ir mais fundo:** o nome de fora para na porta. Se outro sistema manda `user_id`, um arquivo só lê esse formato e devolve `aluno`; do lado de dentro ninguém conhece o nome dele. O glossário também engorda: em novembro de 2026, o formbricks, um projeto aberto de formulários, podou o seu, porque misturava termo do negócio com caminho de arquivo e definia o mesmo termo duas vezes, com conselhos opostos. Dez linhas bastam para começar.

### repeticao

**Comece por:** mostre as duas funções e pergunte: junta?

```ts
function nomeDeAlunoValido(texto: string) { return texto.length >= 3 && texto.length <= 80 }
function tituloDeCursoValido(texto: string) { return texto.length >= 3 && texto.length <= 80 }
```

Quase todo mundo junta, e o agente também. Guarde a resposta dele.

**A ideia:** repetir código não é o defeito. O defeito é repetir uma **decisão**. A pergunta que separa os dois é uma só: *se a regra mudar, estes dois mudam pelo mesmo motivo, no mesmo dia?*

- **Sim:** é uma decisão escrita duas vezes. Junte já, porque um dia alguém muda uma e esquece a outra. Desse dia em diante o sistema discorda dele mesmo, e nenhum dos dois lados parece errado.
- **Não:** são duas decisões que hoje têm a mesma cara. Deixe, e escreva por quê, senão o próximo junta.

**Mostre:** primeiro, o "sim". A Farol tem um limite de alunos por turma.

```
site/matricula.ts      if (alunos.length >= 40) return 'Turma cheia'
painel/matricular.ts   if (alunos.length >= 45) return 'Turma cheia'    ← a Bia combinou 45, e mudou aqui
```

Uma turma com 43 está cheia para o aluno e tem vaga para a equipe. Procurar `45` não acha o outro lado; procurar `turmaCheia`, se a função existisse, acharia.

Agora o "não": as duas funções do começo, três pedidos depois de alguém ter juntado.

```ts
// O nome do aluno tem de caber no certificado; o título pode ficar vazio no rascunho.
function textoValido(texto: string, ehAluno: boolean, ehRascunho: boolean) {
  if (ehRascunho && !ehAluno && texto === '') return true
  return texto.length >= 3 && texto.length <= (ehAluno ? 60 : 80)
}
```

Pergunte o que cada chamada precisa saber agora. Um booleano que escolhe o comportamento é a assinatura de duas funções morando numa. Sandi Metz resume: duplicação sai muito mais barata que a abstração errada. E o conserto, quando já aconteceu, é voltar: copie de volta para cada lado, apague o que aquele lado não usa e olhe de novo.

**Onde confunde:** o sentido oposto também existe. Código diferente pode ser a mesma decisão: um `>= 75` aqui e um `< 0.75` ali. A busca por texto igual não acha esses. Procure pela regra, perguntando ao time onde ela é decidida.

**Se ele travar:** duas pessoas fazem aniversário no mesmo dia. Você não marca um bolo só para sempre: se uma mudar de cidade, a festa da outra não muda.

**Para ir mais fundo:** na dúvida entre as duas respostas, espere a terceira cópia; com três casos dá para ver o que é comum de verdade. Em teste, repetir um pouco é bem-vindo: o leitor precisa entender o caso sem abrir outro arquivo, e o livro do Google recomenda isso. E quando a cópia é inevitável, porque são duas linguagens, dá para vigiar: o openstatus guarda num arquivo os casos que as duas versões da mesma regra têm de acertar.

### morto-e-porque

**Comece por:** três comentários da Farol. Pergunte qual ele manteria.

```ts
// soma os pontos
total += pontos

// 3 tentativas
const TENTATIVAS = 5

// Número, e não texto: a secretaria soma esta coluna na planilha.
return Math.round(media * 10) / 10
```

**A ideia:** quem lê um projeto supõe que tudo ali está em uso e é verdade. Código que ninguém chama e comentário que ficou velho quebram essa suposição, e cobram de todo leitor o tempo de descobrir.

**Comentário.** O código já diz *o que* faz. Só vale escrever o que ele não consegue dizer: o motivo, a armadilha, de onde veio o número, por que o jeito óbvio não serve. O primeiro dos três repete; o segundo mente, porque alguém mudou o número e não viu a linha de cima; o terceiro impede que alguém "simplifique" e quebre a planilha. Se a vontade é explicar o que um trecho faz, tente antes dar esse nome a uma função.

**Código morto.** O Git guarda tudo, então apagar é barato. O que custa é ter certeza, e "não achei na pasta `src`" não é certeza. Antes de apagar, quatro lugares:

| Onde procurar | O que costuma estar lá |
|---|---|
| o repositório inteiro, pelo nome | `scripts/`, testes, `package.json`, a CI |
| quem chama de fora | tarefa agendada, outro repositório, alguém que abre aquele endereço |
| o histórico do arquivo | o commit que criou e o que tirou o último uso, com o motivo |
| as pessoas | "isto alguém roda à mão?" |

Apague num commit só disso. Se alguém gritar, desfazer é um comando.

**Mostre:** `git grep -n "nomeDaFuncao"` na raiz do projeto dele, com uma função que ele ache que morreu. Um resultado só, a própria definição, é bom sinal. Código usado **só pelo próprio teste** também está morto: o teste o mantém verde e de pé, sem ninguém precisar dele.

**Onde confunde:** deixar em comentário "por garantia". Trecho comentado não roda, não é testado e não acompanha as mudanças em volta. Em um mês já não serviria, e ninguém sabe disso.

**Se ele travar:** "se eu apagar isto agora, quem me liga?". Se ele sabe quem, está vivo. Se não sabe, falta procurar.

**Para ir mais fundo:** quanto comentar é briga antiga. Robert Martin o vê como mal necessário; John Ousterhout escreve muito mais, e diz que a falta custa mais caro que o erro. Os dois concordam em comentar o que não é óbvio. Para projeto grande em TypeScript, o Knip lista arquivo, export e dependência sem uso; ele não sabe o que a Bia roda à mão.

### decisao-de-nomes

**Comece por:** um módulo da Farol onde metade dos arquivos diz `matricula` e metade diz `inscricao`. Um agente recebe: "crie a tela de cancelamento". Que palavra ele usa? Deixe ele responder antes de seguir.

**A ideia:** depende do arquivo que ele abrir primeiro. O agente aprende o jeito da casa lendo a casa. Isso é bom quando ela está arrumada, e é por isso que a documentação do Claude Code ensina a apontar um exemplo: "siga o padrão de tal arquivo". E é ruim pelo mesmo motivo: o padrão velho que está em toda parte é o mais fácil de encontrar. A própria documentação sugere escrever no `CLAUDE.md` duas coisas desta aula: o padrão antigo que código novo não deve copiar, e a pasta que parece sem uso e não é. Cada arquivo novo com o nome velho aumenta a chance do próximo.

Então por que não trocar tudo hoje? Porque nome tem preço, e o preço depende de até onde ele foi:

| Onde o nome está | Trocar custa | Quando |
|---|---|---|
| dentro de uma função | nada | quando passar por ali |
| no código inteiro, num repositório | um PR só de renomeação, com aviso ao time | já, se é palavra do glossário |
| na tela, que o aluno lê | o hábito de quem usa | junto com o código, avisando |
| coluna do banco, endereço, evento enviado | dois nomes convivendo por um tempo | com plano: 2.2 e 2.5 |

**Mostre:** a armadilha do meio da tabela. A Ana troca `media` por `calcularMedia`. No mesmo dia, a Bia cria um arquivo que importa `media`. O Git junta os dois sem reclamar, porque são arquivos diferentes, e o programa morre com `does not provide an export named 'media'`. Renomeação grande se faz rápido, sozinha no PR, com o time avisado.

**A decisão dele.** Ele escreve três linhas de glossário do projeto dele, com a coluna "Não usar" preenchida. Para cada uma, diz: troco agora, troco quando passar por ali ou fica assim até ___. Depois defende a que ficou para depois. Cobre: pelo menos uma tem de ficar, senão ele não olhou o preço.

**Onde confunde:** trocar pela metade e dar por feito. Dois nomes já era ruim; dois nomes e um glossário que diz que é um só é pior.

**Se ele travar:** comece pelo contrário. "Que palavra faz vocês pararem para perguntar 'qual deles?'" É a primeira linha.

**Para ir mais fundo:** a CodeRabbit comparou 470 PRs de projetos abertos: nos 320 com sinal de coautoria de IA, inconsistência de nome apareceu quase duas vezes mais. A autoria foi inferida, e a empresa vende revisão automática; leia como pista. Duas ajudas que o TypeScript dá: exportar sempre pelo nome, sem `export default`, obriga todo import a usar a mesma palavra (o Next.js exige `default` nas páginas; ali não há escolha); e renomear pelo editor, com F2, troca os usos que a busca por texto confundiria.

### Agora, depois, exagero

| Agora, com cinco pessoas | Quando crescer | Exagero |
|---|---|---|
| dez termos, com "Não usar", no repositório | um glossário por área, quando a mesma palavra valer coisas diferentes | dicionário de cem termos que ninguém abre |
| cada regra do negócio numa função com nome | casos comuns conferidos nos dois lados, se a regra existir em duas linguagens | proibir qualquer linha repetida |
| apagar o que morreu, num commit só disso | ferramenta que aponta export e arquivo sem uso | guardar o código velho em pasta `antigo/` |
| comentário só com o porquê | revisor que cobra isso com um combinado escrito | comentário em toda função |

## Marcos

`node .claude/scripts/trilha.js milestone 1.3 <id>`:

- `um-nome-por-coisa`: ele reconhece as duas falhas e escreve uma definição que tira a dúvida. *Aplicação:* no projeto dele, uma coisa com mais de um nome e um nome com mais de um sentido, com o arquivo de cada. Caça quem só acha a primeira falha e quem define "aluno ativo: aluno que está ativo".
- `repeticao`: ele decide pela pergunta do motivo. *Previsão, antes:* junta as duas funções de 3 a 80? *Aplicação:* o prazo para pedir reembolso e o prazo do acesso grátis são de 14 dias, em dois arquivos; e o cálculo do preço com desconto está na página e no email de cobrança. O que faz com cada par? Caça quem junta por semelhança e quem, depois disso, não junta mais nada.
- `morto-e-porque`: ele procura em mais de um lugar antes de apagar e escreve um comentário que o código não consegue dizer. *Conceito:* uma função só aparece no próprio arquivo e no teste dela; está viva? Caça quem comenta "por garantia", quem responde "o agente disse que não usa" e quem escreve o que o código já diz.
- `decisao-de-nomes`: a **decisão**. Três linhas de glossário e, em cada uma, agora, quando passar ou depois, defendidas pelo alcance do nome. Pergunte o que acontece com quem tem branch aberta. Caça quem renomeia coluna de banco como se fosse variável, quem quer trocar tudo hoje e quem deixa tudo para depois.

## Caso real

A busca do site do governo britânico se chamava Rummager, de *rummage*, revirar coisas. Em abril de 2017, uma proposta pública do time fixou a regra: o nome diz o que a coisa faz, sem marca e sem trocadilho, e é o mesmo no repositório e no endereço. Entre os exemplos do que evitar estava "rummager, que deveria ser `search-api`". O repositório foi renomeado. Em maio de 2019 entrou um PR descrito como o primeiro passo para "des-rummagerizar" o código. Em 14 de dezembro de 2026, a busca do GitHub ainda acha a palavra em 49 arquivos daquele repositório, entre eles `lib/rummager.rb`.

Conte depois do marco `decisao-de-nomes`, com a conta: trocar no primeiro dia custava uma linha; nove anos depois, ainda não acabou. O time é bom e a regra é boa. O que o caso mostra é que nome é barato só enquanto ninguém depende dele.

## Laboratório

**Objetivo:** limpar o painel da Farol, já dividido por assunto, até cada coisa ter um nome e cada regra um lugar, e provar isso com dois pedidos que custam um arquivo cada. **Tempo:** 40 minutos, e mais uns 10 para levar ao modelo e ao guia. Da pasta da oficina:

```
node ../codebase/oficina-kit/kit.mjs preparar 1.3
```

Isso cria `labs/1.3/` com o `LEIA.md`, o `LIMPEZA.md`, onde ele escreve, e `painel/`, um repositório completo. Não depende do que ele fez na 1.2.

1. **Prever.** O Rui diz que terminou tudo, não recebeu aviso e não consegue o certificado. Ele roda três comandos, vê três partes do painel discordarem e escreve por quê, antes de procurar. *Esperado:* `3 de 4`, `Ninguém para avisar.` e certificado negado.
2. **Decidir no papel.** O glossário, em `painel/docs/glossario.md`, e a tabela de repetições. *Esperado:* três conceitos com mais de um nome, pelo menos um "sim" e um "não". O histórico diz qual número vale: `git log -S "80" --format="%an: %s" -- src`.
3. **Limpar**, nesta ordem, um tipo de mudança por commit: o que morreu, a regra repetida, os nomes, os comentários. *Esperado:* `pass 4` em todos. A ordem poupa trabalho: ninguém renomeia o que vai embora. Se o programa reclamar de `before initialization`, dois nomes diferentes viraram o mesmo.
4. **Provar.** `pedido-concluida` (90%) e `pedido-lembrete` (3 dias), cada um num ramo saindo da `main`. Ele diz antes quantos arquivos vai mexer. *Esperado:* um em cada.
5. **O modelo e o guia.**

Ele confere com `node ../codebase/oficina-kit/kit.mjs conferir 1.3`.

**Conferido se:** a saída é esta.

```
ok     Você previu antes de mexer
ok     Os avisos passaram a concordar com o boletim
ok     Fora isso, o painel faz o que fazia
ok     O glossário está no repositório e preenchido
ok     Cada coisa tem um nome só, do código à tela
ok     Nada morto ficou para trás
ok     Aula concluída com 90%: muda em um arquivo só
ok     Lembrete com 3 dias: muda um arquivo e não mexe no prazo
ok     As decisões estão escritas
ok     O guia tem a página nomes.md
ok     O código do modelo usa os nomes do guia

1.3: passa (11 de 11)
```

A conferência usa dados que ele não viu e cobra o glossário **dele**. O que ela não julga é seu. Pergunte: como teve certeza do que apagou, e o que parecia morto e não estava? Por que um dos pares de sete dias não virou um só? Leia o comentário que ele deixou ali: diz o motivo, ou só repete o número? E veja no histórico se a correção que muda o que o Rui recebe está num commit separado dos nomes.

**O que entra no modelo e no guia.** Em `guia/nomes.md`: o glossário do projeto dele, quando juntar e quando deixar, e o combinado sobre comentário e código morto. Em `modelo/src/`: a regra de aula concluída e quem a usa, com os nomes do guia; o que já estava lá passa a obedecer também. Se `modelo/` não existir, a conferência avisa e o resto vale igual.

**Em dupla:** antes de abrir o código, cada um escreve sozinho, em dois minutos, o que é "aula concluída", "turma" e "aluno ativo". Comparem. Onde as frases diferem está a primeira linha do glossário. Depois, um renomeia enquanto o outro cria um arquivo novo que usa o nome antigo, cada um no seu clone, e os dois juntam: vejam o que o Git diz e o que o programa diz, e decidam o combinado para a próxima renomeação.

## Para fixar

No fim, ele deveria conseguir dizer, sem olhar:

- Uma coisa com vários nomes esconde metade do que eu procuro; um nome com vários sentidos me dá a resposta errada.
- Eu junto o que muda pelo mesmo motivo, e não o que se parece. O que deixo repetido tem o porquê escrito.
- Só apago depois de procurar no repositório inteiro, fora dele e com as pessoas; e apago de verdade, porque o Git guarda.
- O agente copia o que encontra: cada nome velho que fica é um exemplo.
- No nosso glossário, ___ deixa de ser usado agora, e ___ fica como está até ___.

Próxima: 1.4, Padrões automáticos. Gancho: hoje o combinado dos nomes ficou num texto, e texto pede. A próxima aula separa o que se pede do que uma máquina impede, para a revisão de vocês parar de discutir aspas.
