---
name: aula-2-5
description: Aula 2.5, Várias pessoas mexendo na mesma coisa. Dividir sem disputar arquivo, branch curta, conflito de texto e conflito de sentido, migrations paralelas com a mesma versão, trocar uma coluna em três publicações, revisão quando a IA escreveu e o acordo do time. Carregue apenas quando o estado indicar esta aula.
user-invocable: false
---

# Aula 2.5: Várias pessoas mexendo na mesma coisa

**Goal:** o aluno divide uma tarefa entre duas pessoas sem criar fila nem disputa, prevê os conflitos que o Git não mostra, troca uma coluna em uso sem derrubar ninguém e escreve o acordo do time, com uma prática recusada de propósito.

Contexto para discorrer, do seu jeito: ele já resolveu conflito de merge sozinho e acha que conflito é aquilo, os marcadores no meio do arquivo. Comece pelo contrário: a tarde em que a Ana e a Bia terminaram, as duas com tudo verde, o Git juntou sem reclamar e a plataforma quebrou. Ninguém errou sozinho. O erro nasceu na junção, e nenhuma das duas telas mostrava.

Com agentes, isso piora por um motivo simples: escrever ficou rápido, e juntar continua do mesmo tamanho. Cinco pessoas com três agentes cada são quinze trabalhos simultâneos no mesmo código. O fio da aula é um só: **todo combinado que não vira checagem é descoberto por alguém em produção.** Regras de branch e CODEOWNERS ficaram na 2.4; o contrato entre sistemas, na 2.2. Aqui eles são usados.

## Antes de começar

- **Contrato** (2.2): tudo de que o outro lado já depende. Hoje o outro lado é um colega, e às vezes é a versão de ontem do seu próprio código.
- **Migration:** um arquivo SQL com a próxima mudança do banco, aplicado uma vez em cada banco. O banco guarda uma tabela com as que já recebeu.
- **Worktree:** outra pasta de trabalho do mesmo repositório, em outro ramo. No laboratório, duas fazem o papel de duas pessoas.
- **CI na `main`** (1.4): a máquina roda a checagem antes do merge. Importa o que ela testou: só a sua branch, ou o resultado da junção.

## Como explicar

### dividir-a-tarefa

**Comece por:** a Farol vai enviar o certificado por e-mail quando o aluno conclui a turma. Bia e Téo têm dois dias. Pergunte como ele dividiria. Quase todo mundo responde "um faz o banco, o outro faz a tela".

**A ideia:** essa divisão por camada cria fila. A tela espera o banco, e ninguém consegue mostrar nada até as duas metades se encontrarem, no último dia. Divida pelo que se entrega: cada pessoa leva um pedaço que funciona de ponta a ponta, mesmo pequeno.

Os dois pedaços se encostam em algum lugar, e esse lugar se combina **antes**, por escrito e em código. É um commit pequeno, que entra na `main` primeiro. Dali em diante cada um trabalha contra o combinado, e não contra a promessa do colega.

Depois, junte logo. Trabalho que só existe na sua branch é um risco que os outros não veem. E atualizar a sua branch com a `main` é só meia junção: você vê o trabalho deles, e eles continuam sem ver o seu. Regra de partida: uma branch tem um dono (com os agentes dele) e vive até dois dias. O que não ficou pronto pode entrar escondido: a tela se liga por último.

**Mostre:**

```ts
// src/contratos/certificado.ts: o primeiro commit, feito a dois, antes de dividir
export type CertificadoEmitido = { matriculaId: number; aluno: string; emitidoEm: string }
```

| | Bia | Téo |
|---|---|---|
| Entrega | quem conclui recebe o certificado na tela | um certificado emitido chega por e-mail |
| Usa para não esperar | nada | um `CertificadoEmitido` de mentira no teste |
| Arquivos | `src/certificado/` | `src/aviso/` |

Pergunte: se o Téo ficar doente amanhã, o que a Farol tem? Na divisão por camada, nada. Nesta, o certificado na tela.

**Onde confunde:** "cada um na sua branch, então não precisamos conversar". Branch e worktree separam arquivos. Não separam ideias: os dois podem mudar a mesma regra em arquivos diferentes.

**Se ele travar:** peça a lista de arquivos que cada um vai tocar. Um nome nas duas listas é a conversa que falta. Se o mesmo arquivo aparece em toda tarefa, o problema é o arquivo, e a resposta está na 1.2.

**Para ir mais fundo:** quando a tarefa é descobrir, e não construir, dividir é pior: façam juntos. E quatro worktrees abertos por uma pessoa só são quatro branches envelhecendo em paralelo. Junte uma, atualize as outras, apague as que não deram certo. O limite de um dia por integração, da integração contínua, é ponto de partida: Marco Tulio Valente (Engenharia de Software Moderna, cap. 10) mostra quando ele não serve.

### tres-conflitos

**Comece por:** as duas mudanças abaixo, uma por vez, e a pergunta: o Git vai acusar conflito? Faça ele se comprometer antes de mostrar o resultado.

**A ideia:** há três conflitos, e só um aparece na tela.

| Conflito | O que aconteceu | Quem percebe |
|---|---|---|
| de texto | os dois mexeram nas mesmas linhas | o Git, na hora |
| de sentido | um mudou o que a coisa significa; o outro usou o significado antigo | um teste rodado **depois** da junção, ou um cliente |
| de ordem | as duas mudanças só funcionam em uma sequência | o banco, e às vezes ninguém |

O de texto é o mais barato dos três. Ele interrompe, mas avisa.

**Mostre:**

```ts
// main: src/frequencia.ts
export function frequencia(presencas: number, aulas: number) {
  return presencas / aulas            // de 0 a 1
}

// branch da Ana: o painel mostra porcentagem, então ela muda a função e o painel
  return (presencas / aulas) * 100

// branch da Bia: arquivo novo, src/certificado.ts
export const mereceCertificado = (p: number, a: number) => frequencia(p, a) >= 0.75
```

O Git junta sem conflito: são arquivos diferentes. Os tipos passam: número continua número. Na `main`, quem foi a 1 aula de 40 tem frequência 2,5, que é maior que 0,75, e recebe o certificado. O teste da Bia ("metade das aulas não basta") estava verde na branch dela e fica vermelho depois da junção. Se ninguém rodar de novo, o primeiro aviso é um certificado indevido na mão de um aluno.

Daí saem duas regras. A checagem tem de rodar sobre o **resultado da junção**: é para isso que serve exigir a branch atualizada antes do merge (2.4). E **mudou o sentido, mude o nome**: se a Ana cria `frequenciaEmPorcento` e apaga `frequencia`, o código da Bia nem compila. O conflito invisível vira um erro que a máquina vê.

**Onde confunde:** "deu merge limpo, está certo". Merge limpo quer dizer que ninguém mexeu nas mesmas linhas, e mais nada.

**Se ele travar:** duas pessoas editam a lista de compras. Uma troca "2" por "2 kg" no cabeçalho da coluna; a outra acrescenta "ovos: 12". Ninguém mexeu na mesma linha.

**Para ir mais fundo:** `git config rerere.enabled true` faz o Git lembrar como você resolveu um conflito de texto repetido. Fila de merge automatiza a regra da junção: testa cada PR já somado aos da frente. Em repositório privado, ela pede o plano Enterprise Cloud (dezembro de 2026).

### migrations-paralelas

**Comece por:** a pasta da Farol depois de um merge limpo. Pergunte quantas mudanças o banco recebe.

```
migrations/
  0001_alunos.sql
  0002_matriculas_e_notas.sql
  0003_matricula_concluida.sql     ← Ana, terça de manhã
  0003_nota_peso.sql               ← Bia, terça à tarde
```

**A ideia:** as duas olharam a pasta, viram que a última era a 0002 e usaram a próxima. Cada uma fez certo. Para o Git são dois arquivos de nomes diferentes, então não há o que acusar. Para o migrador a história é outra, porque ele não reconhece a migration pelo nome nem pelo conteúdo. Ele reconhece pela **versão**, o número do começo.

**Mostre:** o coração do migrador do laboratório.

```js
const versao = arquivo.split('_')[0]
if (aplicadas.has(versao)) continue      // já passou por este banco: pula
banco.exec(sql)
banco.prepare('INSERT INTO historico (versao) VALUES (?)').run(versao)
```

A primeira 0003 entra e registra a versão. A segunda chega, a versão já consta, e o programa segue em frente: "banco em dia". Nenhum erro, e uma coluna que nunca existiu. Aqui pare. Que coluna falta em qual banco, e quem deve mudar de nome, é a descoberta do laboratório; não adiante.

Cada ferramenta trata o cruzamento de um jeito, e vale saber o da sua:

| Ferramenta | Versão | Quando a sua ficou para trás |
|---|---|---|
| Supabase CLI | data e hora no nome | para e avisa que o arquivo entraria antes do último já aplicado |
| Flyway | número | para na validação, que vem ligada; com ela desligada, **ignora** a mais antiga |
| Rails | data e hora | tem erro próprio para versão repetida |

Regras que servem a qualquer uma: a versão é gerada pela ferramenta (`supabase migration new`), nunca digitada, nem por agente; a sua, ainda não publicada, é que muda de nome; a que já foi aplicada em banco compartilhado não muda nunca mais; e a checagem recusa versão repetida antes de existir banco no meio.

**Onde confunde:** "com data e hora não colide". Fica raro, não impossível, e o problema da ordem continua: a migration criada na segunda pode entrar na `main` depois da criada na quarta.

**Se ele travar:** a lista de convidados na porta. O porteiro risca pelo número da senha, e não pelo nome. Duas pessoas com a senha 3: a segunda é barrada como se já tivesse entrado. A analogia quebra num ponto: a pessoa reclamaria.

**Para ir mais fundo:** a ideia do django-linear-migrations serve a qualquer ferramenta: um arquivo de uma linha com o nome da última migration. Duas branches mudam a mesma linha, e o Git é obrigado a brigar. Um conflito silencioso vira conflito de texto, o mais barato da tabela anterior. Sobre a CLI do Supabase com duas versões **iguais**: a documentação manda usar versões únicas e não descreve o que acontece; não prometa um comportamento.

### tres-publicacoes

**Comece por:** a Farol guarda a duração da aula em texto (`"50 min"`) e quer um número. É só trocar a coluna. Pergunte: o banco muda às 14h00 e o código novo sobe às 14h03. O que acontece com quem está assistindo aula às 14h01?

**A ideia:** banco e código nunca entram no ar no mesmo instante. Sempre há um intervalo em que um é novo e o outro é velho, e ele se repete ao contrário quando você precisa voltar. A saída é nunca depender do instante: cada publicação funciona com a versão anterior do outro lado. Isso transforma uma troca em três passos: **expandir, migrar, contrair.**

**Mostre:**

| Publicação | O banco muda primeiro | O código sobe depois |
|---|---|---|
| **expandir** | cria `duracao_min`, que aceita vazio, e copia o que há | grava nas duas colunas; lê a nova e, se estiver vazia, a velha |
| **migrar** | copia de novo o que ficou vazio | grava e lê só a nova |
| **contrair** | apaga a velha | nada |

Faça ele defender três células. Por que copiar duas vezes? Entre a primeira cópia e o código novo, o código velho continuou gravando só na coluna velha. Por que ler com reserva? Pela mesma razão: sem ela, o código novo não dá erro, só mostra vazio, e funcionar sem erro não é estar certo. Por que apagar em outra publicação? Porque, no instante em que a coluna some, o código no ar ainda é o anterior.

O mesmo quadro responde "dá para voltar?". Leia de baixo para cima: depois de migrar, o código do passo anterior enxerga tudo, porque lê as duas. Depois de contrair, voltar dois passos quebra. O código volta em segundos; **o dado não volta com ele.** Por isso contrair é o passo que espera alguns dias.

**Onde confunde:** achar que o ritual vale para tudo. Criar tabela ou coluna nova que ninguém usa ainda é um passo só. Sistema sem usuário, ou que pode parar cinco minutos no domingo, também. O ritual paga quando há gente usando e você muda ou tira algo de que o código depende.

**Se ele travar:** trocar a fechadura de uma casa com cinco moradores. Primeiro a porta aceita as duas chaves; depois todos recebem a nova; só então a velha para de abrir.

**Para ir mais fundo:** o quadro supõe que o código velho só cria linhas. Se ele também **edita**, a linha já copiada fica desatualizada sem ficar vazia, e "copiar o que ficou vazio" não a alcança. Aí a segunda cópia pega toda linha em que as duas colunas diferem, lê-se da velha até essa cópia, e grava-se nas duas enquanto ainda se quiser poder voltar; são os passos a mais do texto da PlanetScale. O risco real é nunca contrair, e conviver com duas colunas para sempre. A tarefa de apagar nasce junto com a de criar, com dono e data. Num incidente, a ordem é parar o dano (voltar a versão na plataforma), desfazer o merge no repositório e só depois investigar. Na Vercel, depois de uma volta, publicações novas na `main` param de ir ao ar sozinhas até alguém desfazer isso.

### acordo-do-time

**Comece por:** sexta, 17h. O agente do Caio abriu um PR de 900 linhas, tudo verde. O Téo olha, entende metade e aprova. Na segunda quebra. Quem respondia por aquele código?

**A ideia:** o ganho principal da revisão não é caçar erro. É ter duas pessoas que entendem aquilo. Quando a IA escreve, sobra código e falta exatamente isso. Então a regra muda de lugar: **quem abre o PR explica qualquer linha sem perguntar ao agente.** Se não explica, o PR não está pronto.

Um agente em sessão nova, que não viu a escrita, é um bom primeiro filtro. O que escreveu é coautor, e coautor revisando o próprio trabalho não é revisão. Nenhum dos dois substitui a segunda pessoa no que é caro de desfazer: banco, login, permissão, dinheiro, dado pessoal, contrato. É a lista do *ask* da 2.4: no guia, ela mora numa página só, e a outra aponta.

Para o revisor, três hábitos: responder em até um dia útil; aprovar quando a mudança **melhora** o código, mesmo sem ficar perfeita; e olhar primeiro o que agente faz mal, como teste apagado em vez de consertado e pacote que não existe. Cem linhas é um PR confortável; mil quase sempre é grande demais.

**Mostre:** o acordo da Farol, com cinco linhas que o time consegue cumprir.

```
1. Tarefa cabe em dois dias. Se não cabe, divide antes de começar.
2. Branch atualizada com a main e checagem verde antes do merge.
3. Migration: versão pela ferramenta, avisa no canal, só a CI publica.
4. Outra pessoa lê: banco, login, permissão, dinheiro, contrato. O resto entra com a checagem verde.
5. A main quebrou: desfaz primeiro, investiga depois.
Recusamos: um ramo "develop". Adia a junção, que é onde o erro mora. Voltamos a falar se publicar
todo dia deixar de ser possível.
```

**A decisão:** ele escreve o acordo do time dele, no laboratório. Aqui, peça as duas partes difíceis, em voz alta: uma regra que ele **recusa** e por quê, e o sinal que faria mudar de ideia. Regra que ninguém consegue checar vira checagem ou sai do papel.

**Onde confunde:** acordo comprido. Time de cinco pessoas cumpre cinco linhas. Na décima quinta, ninguém lembra de nenhuma.

**Se ele travar:** pergunte qual foi o último "eu não sabia que você estava mexendo nisso". A primeira regra sai daí.

**Para ir mais fundo:** PR obrigatório não é lei. Martin Fowler lembra que ele veio do código aberto, onde desconhecidos enviam mudança, e que esperar revisão atrasa a junção. Um time fixo pode programar em par e juntar direto. Com agentes escrevendo, a leitura por outra pessoa volta a valer o preço.

### Agora, depois, exagero

| Agora, com cinco pessoas | Quando crescer | Exagero |
|---|---|---|
| contrato combinado em um commit antes de dividir | fila de merge | ramo `develop` e ramo de release |
| branch de até dois dias, com um dono | banco de teste por PR | matriz de aprovação com três assinaturas |
| checagem no resultado da junção; versão repetida recusada | liberar para parte dos usuários antes de todos | plataforma de flags paga para duas telas |
| expandir, migrar, contrair só no que está em uso | monitorar e desfazer sozinho | o ritual completo para coluna que ninguém usa |

## Marcos

`node .claude/scripts/trilha.js milestone 2.5 <id>`:

- `dividir-a-tarefa`: ele divide por entrega e combina o contrato antes. *Aplicação:* duas pessoas, dois dias, "o aluno vê suas notas e recebe aviso quando sai uma nova". Como divide, e qual é o primeiro commit? Caça quem divide em front e back.
- `tres-conflitos`: ele distingue texto, sentido e ordem e sabe quem percebe cada um. *Previsão, antes:* a Ana muda `frequencia` para porcentagem, a Bia usa `frequencia` em um arquivo novo; o Git acusa? O TypeScript acusa? Caça quem confia no merge limpo.
- `migrations-paralelas`: ele explica, pela identidade da migration, por que a segunda some sem erro, e diz qual pode mudar de nome. *Conceito:* trocar número por data e hora resolve o quê, e deixa o quê? Caça quem acha que o Git protege a pasta.
- `tres-publicacoes`: ele defende cada célula do quadro. *Aplicação:* um colega quer apagar a coluna no mesmo PR em que o código para de usá-la. O que acontece entre o banco e o código? Caça quem acha que voltar o código traz o dado.
- `acordo-do-time`: ele decide o acordo, com uma recusa e um sinal de mudança, e diz como cada regra é checada. Caça a regra "ter mais cuidado".

## Caso real

**Tuist**, uma ferramenta de código aberto para equipes de apps. O guia da pasta do banco, escrito para pessoas e agentes, registra várias migrations que colidiram com versões já usadas na `main`, entre setembro e outubro de 2026. Eram horários redondos, como `20261009120000`. O conserto foi renomear a que estava chegando. O detalhe que vale a aula: para quem já tinha rodado o protótipo, a instrução é conferir as **colunas** que existem no banco, em vez de supor qual das duas migrations aquela versão representa. A versão diz que algo passou; não diz o quê.

**GoCardless**, de pagamentos, conta o lado do tempo: uma mudança de banco derrubou a API por cerca de 15 segundos. Repetida numa cópia do banco, levava alguns décimos. A diferença é que, em produção, ela esperou uma leitura longa terminar, e todo o resto esperou por ela. Conte o primeiro depois de `migrations-paralelas`, e o segundo só se sobrar tempo.

## Laboratório

**Objetivo:** ver uma migration sumir sem erro, consertar sem quebrar a produção, impedir que se repita e trocar uma coluna com gente usando. **Tempo:** 60 minutos. O `LEIA.md` tem todos os comandos, e tudo roda no computador dele.

Na pasta da oficina:

```
node ../codebase/oficina-kit/kit.mjs preparar 2.5
```

1. **As duas sozinhas.** *Esperado:* dois testes verdes em cada worktree.
2. **Entra a da Bia e vai para o ar.** *Esperado:* `aplicada 0003_nota_peso.sql`.
3. **Entra a da Ana, com previsão antes.** *Esperado:* merge limpo; o migrador diz só `banco em dia, versão 0003`; em `producao.db` falta `concluida_em`, da Ana; nos testes, o vermelho é `table notas has no column named peso`, da **Bia**. Deixe ele explicar: o banco novo aplica em ordem de nome, e `matricula` vem antes de `nota`; a produção já tinha a da Bia.
4. **Quem muda de nome.** *Esperado:* a da Ana vira `0004`, e os dois bancos recebem tudo. Se ele seguir o teste vermelho e renomear a da Bia, os testes ficam verdes e a produção para com `duplicate column name: peso`. Deixe acontecer; é a melhor parte. O banco não se estragou, porque a migration que falha é desfeita inteira: basta devolver o nome da Bia e renomear a da Ana. *Se ele quiser restaurar um banco de antes da Bia para "passar"*, pergunte se a produção de verdade esqueceria o que já recebeu.
5. **A defesa.** *Esperado:* `npm run verificar` vermelho, dizendo a versão repetida, e o `README.md` sem a instrução "use o próximo número". Se ele só trocar o README, pergunte quem vai ler.
6. **O caminho direto, no ensaio.** *Esperado:* `ERRO no ar: no such column: nome`.
7. **As três publicações**, com as tags `expandir`, `migrar` e `contrair`. *Esperado:* em toda lista, todos os nomes, inclusive o de quem se cadastrou no meio. Se aparecer `null`, falta a leitura com reserva ou a segunda cópia.
8. **Voltar.** *Esperado:* com o código de `expandir` depois de `contrair`, `no such column: nome`. Voltou o código; não voltou a coluna. *Se a lista aparecer*, ele resolveu a convivência com gatilhos no banco, e o código de `expandir` já não cita `nome`: vale, e para ver a queda basta pôr no ar a tag `inicio`.

**Conferido se:** `node ../codebase/oficina-kit/kit.mjs conferir 2.5` termina assim:

```
ok     As mudanças da Ana e da Bia estão juntas na main
ok     Um banco novo recebe as duas mudanças
ok     O banco que já tinha a migration da Bia recebe a da Ana
ok     npm run verificar passa na main
ok     Uma versão repetida não passa mais calada
ok     expandir: o código antigo e o novo funcionam no mesmo banco
ok     migrar: todo nome está na coluna nova, e dá para voltar o código um passo
ok     contrair: a coluna velha saiu e ninguém que estava no ar sentiu
ok     producao.db recebeu tudo, e o código em no-ar lista todo mundo
ok     guia/trabalho-em-time.md com o acordo do time
ok     modelo: a pasta de migrations com a regra de versão
ok     modelo: docs/operacao.md diz como publicar e voltar

2.5: passa (12 de 12)
```

A conferência vê a forma dos textos. Você vê o conteúdo. Pergunte: por que a da Ana, e não a da Bia? Qual linha do acordo você cortaria primeiro? Que regra depende só de memória?

**O que entra no modelo e no guia:** em `modelo/`, a pasta de migrations com a regra de versão e a seção "Como publicar e voltar" em `docs/operacao.md`. Em `guia/`, `trabalho-em-time.md`.

**Em dupla:** cada um com o seu clone e um repositório remoto. Os dois criam uma migration sem avisar o outro e abrem PR. Quem chega em segundo conserta; quem chegou primeiro revisa. O acordo se escreve a quatro mãos, e só entra a regra que os dois assinam.

## Para fixar

No fim, ele deveria conseguir dizer, sem olhar:

- Merge limpo só diz que ninguém mexeu nas mesmas linhas. O que vale é a checagem depois da junção.
- Se mudei o que a coisa significa, mudo o nome dela, para a máquina avisar quem usava.
- O banco reconhece a migration pela versão. A que ainda não foi publicada muda de nome; a publicada, nunca.
- Banco e código não trocam no mesmo instante, então cada publicação funciona com a anterior. O código volta, o dado não.
- No meu time, a regra que recusamos foi ___, e o que nos faria rever é ___.

Próxima: 3.1, Arrumar um sistema bagunçado sem quebrar. Gancho: hoje todo mundo tinha teste. Amanhã ele abre um programa que funciona há meses, sem teste nenhum, e precisa mexer nele sem descobrir pela secretaria o que quebrou.
