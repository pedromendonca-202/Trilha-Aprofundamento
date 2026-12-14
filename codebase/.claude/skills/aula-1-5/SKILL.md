---
name: aula-1-5
description: Aula 1.5, Documentação que as pessoas usam. O aluno liga cada documento a uma pessoa e a uma pergunta, entende por que documento que mente é pior que nenhum e o que a máquina confere, escreve um registro de decisão, corta o CLAUDE.md do time até sobrar regra e decide o que o projeto dele não vai documentar. Carregue apenas quando o estado indicar esta aula.
user-invocable: false
---

# Aula 1.5: Documentação que as pessoas usam

**Goal:** para cada documento do projeto, o aluno diz quem lê, em que momento e que pergunta ele responde; separa o que a máquina confere, o que a revisão pega e o que só o leitor acha; escreve uma decisão com a opção que perdeu e o sinal para rever; e sai com a lista curta do que o time documenta, do que não documenta e o limite do CLAUDE.md.

Contexto para discorrer, do seu jeito: abra com a Bia, da Farol, no segundo dia de uma colega nova. O README do painel tem quarenta linhas, um foguete e a frase "é só instalar e rodar". A colega instala, roda e recebe `Missing script: "dev"`. Pergunta no chat. Alguém responde na hora, com boa vontade, e ninguém mexe no README. No mês seguinte, outra pessoa, a mesma pergunta.

O problema ali não é falta de documento, é documento que ninguém usa, e por isso ninguém nota que está errado. Com agentes a conta piorou: pedir "documente o projeto" rende dez páginas em um minuto, e cada página é mais uma coisa que pode mentir. A aula vai na direção contrária: poucos documentos, cada um com um leitor, conferidos por máquina onde der. Fica para depois: o contrato entre sistemas (2.2), o mapa de contas e serviços (2.1) e publicar e voltar atrás a fundo (2.5).

## Antes de começar

- **As cinco perguntas da 1.1:** duas delas, "como rodo?" e "por que é assim?", quase sempre ficaram com "falta". Hoje elas ganham resposta.
- **Pedir e impedir** (1.4): texto pede, máquina impede. Regra que a máquina cobra não precisa de parágrafo.
- **CLAUDE.md:** o arquivo que o Claude Code lê no começo de toda sessão. Ele já escreveu um, sozinho. O novo é ser de várias pessoas.

## Como explicar

### um-leitor-uma-pergunta

**Comece por:** "quem foi a última pessoa que leu um documento do seu projeto, e o que ela queria saber?". Se ele não lembrar de ninguém, a aula começou bem.

**A ideia:** documento é resposta. Ele funciona quando alguém, num momento certo, tem uma pergunta e acha a resposta em um minuto. Então não se começa pelo documento ("precisamos de um README"), e sim pela pessoa. Num time pequeno, cinco pares cobrem quase tudo:

| Quem, e quando | Pergunta | Documento |
|---|---|---|
| quem chegou hoje de manhã | Como começo? | `README.md` |
| quem vai mudar algo e não sabe onde | O que fala com o quê, e onde mora X? | `docs/arquitetura.md` |
| quem discorda do que encontrou | Por que é assim? | `docs/decisoes/` |
| quem está sozinho às onze da noite | Parou, e agora? | `docs/operacao.md` |
| o agente, em toda sessão | O que aqui foge do comum? | `CLAUDE.md` |

**Mostre:** um parágrafo de verdade da Farol, que tenta servir a todos:

```
O painel lê dados/eventos.jsonl porque em março a soma dava errado. Para rodar,
npm start. Se aparecer PAINEL-2 é porque falta o arquivo, aí tem que chamar o Caio.
Não escreva em dados/.
```

Peça que ele separe frase por frase e diga o destino. "Porque em março" é decisão. "npm start" é README. "PAINEL-2" é operação, e "chamar o Caio" vira o papel, com um primeiro passo que não dependa dele. "Não escreva em dados/" é CLAUDE.md. Quatro leitores, e nenhum acharia a sua frase num parágrafo só.

**Onde confunde:** achar que mais completo é melhor. Um README de seiscentas linhas responde a tudo e não é lido por ninguém. Quando ele cresce, o que saiu do "como começo?" muda para `docs/`, com um link.

**Se ele travar:** inverta. Pegue as três últimas perguntas que fizeram a ele no chat. Cada uma é um documento que falta, ou que existe e ninguém achou.

**Para ir mais fundo:** o guia de tecnologia do governo britânico resume o README em quatro ajudas: entender o que é, ver se serve para mim, aprender a usar, saber como contribuir. E pede para evitar "é só" e "basta": quem trava numa frase dessas acha que o problema é ele. Para o desenho do sistema, um autor de ferramentas abertas, matklad, estima que quem não conhece o projeto leva o dobro do tempo para escrever uma mudança e dez vezes mais para descobrir onde ela vai. É estimativa dele, não medição; a direção convence.

### documento-que-mente

**Comece por:** a previsão do marco. Mostre o README do painel e pergunte qual frase vai ficar errada primeiro.

**A ideia:** quando falta documento, a pessoa vai ao código e perde dez minutos. Quando o documento está errado, ela acredita, segue o caminho errado e, depois de descobrir, para de confiar também nos documentos certos. O agente é pior: segue a instrução errada com toda a calma.

Por que documento apodrece? Porque é cópia. O comando mora no `package.json` e, copiado, no README. Quando o original muda, nada avisa a cópia. Daí saem quatro hábitos, do mais forte para o mais fraco:

1. **Copiar menos.** Aponte para o original: "copie o `.env.example`" envelhece melhor que a lista das variáveis.
2. **Deixar a máquina conferir** o que dá.
3. **Mudar o documento no mesmo PR** que mudou o código, com o arquivo perto dele, no mesmo repositório. Documento em outro lugar ninguém vê na revisão.
4. **Apagar o morto.** Comece pelo que com certeza está errado.

**Mostre:** as frases do README do painel e quem pegaria cada mentira.

| O README diz | A verdade | Quem pega |
|---|---|---|
| `npm run dev` | o script é `start` | máquina: o nome está no `package.json` |
| veja `docs/deploy.md` | nunca existiu | máquina: o arquivo está lá ou não está |
| Node 18 | o projeto pede 22.18 | máquina: o número está em `engines` |
| porta 3000 | vem do `.env` | máquina, se alguém seguir os passos de verdade |
| "o motor atualiza as notas toda noite" | o painel conta dos eventos, na hora | só gente: na revisão do PR que mudou isso |
| (nada) | falta criar os dados antes | só quem chega de fora |

A última linha é a mais traiçoeira: quem escreveu já tem a pasta `dados/` na máquina, e no computador dele o README funciona. Nenhuma ferramenta que lê texto acha um passo que falta. Daí os dois testes do laboratório: um programa que confere o que está citado, e um novato, num clone limpo, que segue o que está escrito.

O programa é pequeno. O coração dele:

```js
for (const [, nome] of texto.matchAll(/npm run ([\w:-]+)/g)) {
  if (!scripts[nome]) erros.push(`${doc}: o script "${nome}" não existe`)
}
```

**Onde confunde:** "então vou pôr a data da última revisão em cada página". Data diz quando alguém olhou, e não se está certo. Sem dono e sem aviso, ela só conta há quanto tempo ninguém cuida.

**Se ele travar:** a placa de trânsito. Rua sem placa, você dirige devagar e olha. Placa apontando para o lado errado, você entra com confiança.

**Para ir mais fundo:** acontece com projeto cuidado. O documento de arquitetura do Documenso, um produto aberto de assinatura digital, dizia React 18 em dezembro de 2026, com o `package.json` pedindo o 19. E o Google já teve uma wiki interna sem donos: chegou a ter de sete a dez documentos sobre configurar o mesmo sistema. Quem achava o erro era o novato, que não podia consertar; quem podia, já não lia. Melhorou quando os documentos foram para junto do código, com dono e revisão.

### registrar-a-decisao

**Comece por:** "tem alguma coisa no seu projeto que parece estranha, que você já quis mudar e lembrou que tinha um motivo?". Agora imagine a pessoa que não lembra.

**A ideia:** o código mostra o que foi feito, e o histórico, quem e quando. Nenhum dos dois mostra o que foi **recusado**. Sem isso, quem chega tem duas saídas ruins: aceitar às cegas, e carregar uma decisão que já perdeu o sentido, ou mudar às cegas, e descobrir o motivo em produção. O registro de decisão (*ADR*, de *architecture decision record*) é uma página para isso, com cinco partes: contexto, opções, decisão, consequências e o que faria rever.

As duas partes que todo mundo pula são as que valem: a opção que perdeu, e por quê; e o sinal para rever, que transforma "sempre foi assim" em "é assim até acontecer tal coisa".

**Mostre:** uma decisão da Farol, sobre outro assunto que não o do laboratório.

```markdown
# 0002. As aulas ficam em arquivos, e não no banco

Aceita em 20 de abril de 2026.

## Contexto
Duas pessoas escrevem aulas toda semana e querem ver o que a outra mudou.
O site lê as aulas; ninguém as edita pelo site.

## Opções
- Tabela no banco, com tela de edição: mais confortável, e custa construir a tela
  e guardar versões.
- Arquivos Markdown no repositório conteudo: revisão e histórico já vêm prontos,
  e quem escreve precisa saber abrir um PR.

## Decisão
Arquivos no repositório conteudo.

## Consequências
Toda mudança de aula passa por revisão. Corrigir uma vírgula exige publicar.
Quem não usa Git depende de alguém.

## Rever se
Uma terceira pessoa que não usa Git começar a escrever aulas, ou se corrigir
um erro no ar levar mais de um dia.
```

Repare nas consequências: duas são ruins. ADR sem consequência ruim é propaganda.

Não se edita uma decisão aceita. Quando muda, escreve-se outra, e a antiga ganha uma linha: "substituída pela 0007". É o único documento que pode falar do passado.

**Quando não vale:** para o que se desfaz em uma hora (o nome de uma função, a cor de um botão), para o que a ferramenta já impõe e para mutirão de decisão antiga, quando ninguém mais lembra do motivo. Regra prática: escreva quando alguém vai perguntar o porquê **e** voltar atrás custa mais de um dia. E no dia em que foi decidido, no mesmo PR.

**Onde confunde:** ADR não é proposta nem manual. O debate acontece no PR; o arquivo guarda o resultado.

**Se ele travar:** peça que conte em voz alta, em um minuto, como foi a última escolha difícil: "a gente ia fazer A, mas B, então C, e se D a gente volta". São as cinco partes, na ordem.

**Para ir mais fundo:** a ideia é de um texto de Michael Nygard, de 2011, e os modelos prontos (o MADR é o mais usado) só mudam os títulos. Estar na `main` já quer dizer aceita: não precisa de reunião nem de campo de situação, se o time é pequeno.

### claude-md-do-time

**Comece por:** "seu CLAUDE.md é seu. O que muda quando ele é lido pelo agente de cinco pessoas?".

**A ideia:** o CLAUDE.md do time é configuração compartilhada: uma linha muda o comportamento do agente de todo mundo, hoje à tarde, sem ninguém perceber. Então ele segue as regras do código: muda por PR, alguém revisa, e cada linha tem motivo. Como é lido inteiro em toda sessão, linha inútil custa sempre e ainda disputa atenção com a útil.

O teste é linha por linha: **se eu apagar esta, o agente erra?** Se não erra, apague. Se erra, e a máquina consegue cobrar, vire regra de linter ou de teste, e apague também. Só fica o que foge do comum e nenhuma ferramenta conta.

**Mostre:** seis linhas do CLAUDE.md do `site` da Farol. Ele decide o destino antes de você abrir a coluna.

| Linha | Destino |
|---|---|
| "Escreva código limpo e use boas práticas" | lixo: não muda nada, e ninguém sabe conferir |
| "`src/paginas/` tem as páginas" | lixo: o agente vê sozinho |
| "Use aspas simples" | formatador (1.4) |
| "12/03: tiramos o `progresso.json`" | histórico do Git; o porquê, em `docs/decisoes/` |
| "Para publicar o certificado: 1... 2... 3... (14 passos)" | uma skill, carregada só quando precisa |
| "A nota mínima é de cada turma: use `turma.notaMinima`, nunca o número 7" | **fica**: foge do comum, e o erro é caro |

Quando acrescentar? Quando o agente errou a mesma coisa pela segunda vez, ou quando a revisão pegou algo que ele deveria saber. Nunca por precaução.

**Onde confunde:** pôr o histórico ali "para o agente ter contexto". Contexto velho é instrução: o agente lê "o progresso fica em `progresso.json`" e obedece.

**Se ele travar:** imagine que cada linha é dita em voz alta a um colega experiente, todo dia, antes de ele sentar. Quais fariam ele revirar os olhos?

**Para ir mais fundo:**

- A documentação do Claude Code mira em menos de 200 linhas por arquivo e avisa que, se duas instruções se contradizem, o agente pode escolher qualquer uma. O comando `/doctor prompt-audit` (a partir da versão 2.1.283) procura contradição e referência a arquivo que não existe.
- Os estudos não concordam em tudo. Um, de 2026, com vários agentes, não achou ganho geral de acerto com esses arquivos e mediu custo mais de 20% maior; as instruções eram seguidas, e a visão geral do repositório não ajudava. Outro, com 124 PRs de 10 repositórios, mediu tempo mediano 28,64% menor. O que combina com os dois: convenção e comando, sim; descrição das pastas, não.
- Preferência pessoal não vai no arquivo do time: vai em `CLAUDE.local.md`, fora do Git, ou no da sua pasta pessoal.
- Se alguém do time usa outro agente, `AGENTS.md` é o nome comum. O Claude Code lê o `AGENTS.md` sozinho (desde a 2.1.277), mas só quando não há `CLAUDE.md` nem `CLAUDE.local.md` ali ou acima. Para ter os dois, deixe no `CLAUDE.md` a linha `@AGENTS.md`.

### o-que-fica-de-fora

**Comece por:** "vou te dar quatro documentos e um orçamento: quinze minutos por semana, do time inteiro, para manter tudo. Quais ficam?".

**A ideia:** todo documento tem um custo que ninguém escreve na capa, que é continuar verdadeiro. Por isso a decisão importante não é o que escrever, é o que **não** escrever. Três perguntas para cada candidato: quem lê, e quando? O que acontece se estiver errado? Quem percebe, uma máquina ou uma pessoa? Documento sem leitor não entra. Documento perigoso quando erra, e que ninguém percebe, precisa de dono ou de outro jeito de existir.

**Mostre:** a decisão da Farol para o painel.

```
Temos       README, desenho, operação, decisões, CLAUDE.md (limite: 30 linhas)
Não temos   descrição de cada função   o código diz, e muda toda semana
            lista de variáveis         está no .env.example, e só lá
            atas de reunião no repo    o que decidiu vira decisão; o resto se perde bem
            manual do usuário          a tela é pequena; se perguntarem 3 vezes, entra
Revisão     quem muda comando, porta ou erro muda o documento no mesmo PR
            npm run docs roda junto com as outras conferências
```

**Onde confunde:** tratar a lista do que não temos como preguiça. Com o motivo e o sinal para mudar de ideia, ela é a decisão.

**Se ele travar:** comece pelos que ele já tem. Para cada um, a data da última leitura por outra pessoa. Sem data, é candidato a sair.

### Agora, depois, exagero

| Agora, com cinco pessoas | Quando crescer | Exagero |
|---|---|---|
| README, um desenho, operação de uma página | guia de operação por sistema, com plantão | portal de documentação com busca |
| uma decisão por escolha cara de desfazer, no dia | índice das decisões, por assunto | ADR para cada biblioteca instalada |
| CLAUDE.md curto, mudado por PR | um por pasta, quando as áreas têm regras diferentes | medir em laboratório o efeito de cada linha |
| `npm run docs` junto com as outras conferências | seguir o README num clone limpo, na CI | documentação gerada por IA a cada commit |

Sinal de que passou para a segunda coluna: a mesma pergunta chega três vezes no chat, e o documento que responde existe.

## Marcos

`node .claude/scripts/trilha.js milestone 1.5 <id>`:

- `um-leitor-uma-pergunta`: ele liga cada documento a uma pessoa, um momento e uma pergunta, e separa um parágrafo misturado. Caça quem responde "é para todo mundo".
- `documento-que-mente`: ele explica por que errado é pior que ausente e o que cada um pega (máquina, revisão, leitor novo). *Previsão, antes:* qual frase do README do painel fica errada primeiro, e por quê? Caça quem acha que passo que falta se descobre com ferramenta, e quem confia na data de revisão.
- `registrar-a-decisao`: ele escreve ou dita uma decisão com a opção que perdeu e o sinal para rever, e sabe quando não escrever. *Aplicação:* o time trocou a biblioteca de datas numa tarde, e na mesma semana decidiu que cada cliente terá o próprio banco. Qual vira registro? Caça quem responde "as duas, por garantia".
- `claude-md-do-time`: ele corta linha por linha e diz para onde vai o que saiu. *Conceito:* um colega acrescentou "não use a função X, está quebrada". Três semanas depois a função foi consertada. O que o agente faz, e quem deveria ter percebido? Caça quem trata o arquivo como anotação, e não como configuração de todos.
- `o-que-fica-de-fora`: a **decisão**. Ele diz quais documentos o projeto dele terá, quem mantém cada um (o papel), o limite do CLAUDE.md e pelo menos duas coisas que não vai documentar, com o motivo e o sinal de mudança. Pergunte o que acontece se o documento mais importante estiver errado amanhã e quem percebe. Caça lista copiada da tabela, sem leitor de verdade em cada linha.

## Caso real

O openstatus, um produto aberto tocado quase por uma dupla, contou a história nos próprios PRs de 2026. Em maio, adotaram registros de decisão, e seis dos nove nasceram no mesmo dia, olhando para trás. Em agosto, congelaram o conjunto: tinham escrito só três novos em 265 commits, o índice já estava incompleto, e parte descrevia uma mudança, e não como as coisas são. No mesmo PR entrou um programa que falha quando um documento é citado e não existe. Na primeira execução achou quatro arquivos apontando para um texto que nunca existiu no histórico.

Em dezembro foram às instruções para agentes: de 72 KB para 16,9 KB. O que uma ferramenta podia cobrar virou conferência; o resto foi testado com e sem o texto. Numa das rodadas, tirar o guia visual de 16,5 KB e uma skill não mudou a nota mediana (19,5 de 20 nos dois casos), e o custo por execução caiu de uns US$ 2,15 para US$ 1,23.

Conte depois do marco `claude-md-do-time`. O cuidado honesto é deles: foram três execuções por condição e dois tipos de tarefa, e o resultado só vale para os arquivos que testaram. A lição não é que registrar decisão não presta: é que decisão se escreve no dia, o estado atual mora em outro lugar, e o que a máquina confere, ela confere.

## Laboratório

**Objetivo:** consertar os documentos de um projeto cujo código funciona, ensinar a máquina a pegar a próxima mentira e passar no teste do novato. **Tempo:** 40 minutos, e mais uns 10 para levar a estrutura ao modelo. Tudo a partir da pasta da oficina.

```
node ../codebase/oficina-kit/kit.mjs preparar 1.5
```

Isso cria `labs/1.5/` com `LEIA.md`, o `painel/` (com Git), a `conversa.md`, em que o time decidiu como guardar o progresso, e o `novato.md`. Os passos, com detalhe no LEIA:

1. **Ser o novato.** Prever em que linha do README vai parar e segui-lo ao pé da letra. *Esperado:* `npm error Missing script: "dev"`, e mais de cinco mentiras anotadas.
2. **Consertar o README**, com os comandos num bloco de código. *Esperado:* apagando `.env` e `dados/` e seguindo só o texto, `http://localhost:4615/turmas/t7` mostra o Aluno 1 com 9 de 12. Se aparecer `PAINEL-1`, falta configuração; `PAINEL-2`, faltam os dados.
3. **Ensinar o `npm run docs`** a conferir arquivos e pastas citados, e não só scripts. *Esperado:* ele acusa sozinho uma pasta que o desenho do sistema descreve e não existe. Se acusar `dados/` ou `.env`, é alarme falso: eles só nascem depois.
4. **A decisão, a operação e o CLAUDE.md.** A conversa vira `docs/decisoes/0001-progresso-contado.md`. Os erros, provocados de propósito, viram `docs/operacao.md`. O CLAUDE.md perde o diário, a contradição e o comando que não existe, até caber no limite que ele escolheu.
5. **O teste do novato.** Um chat novo do Claude, num clone fora da pasta da trilha, só com os documentos. *Esperado:* ele chega à página. Cada ponto em que travar, e cada pergunta que fizer, vira correção no texto. Se não travou em nada, confira se ele não leu `src/`; se não leu, os documentos estão bons.
6. **O modelo**, abaixo.

A decisão escrita é dele: leia e pergunte pela opção que perdeu. O Caio, na conversa, continua achando o banco mais profissional; um bom registro trata o argumento dele com justiça.

Ele confere com `node ../codebase/oficina-kit/kit.mjs conferir 1.5`, com o painel parado e tudo commitado. A conferência clona o projeto e executa os comandos do README, um por um.

**Conferido se:** a saída é esta.

```
ok     README: um clone limpo chega à página só com o que está escrito
ok     nenhum documento cita o que não existe
ok     npm run docs acha a mentira sozinho
ok     desenho do sistema: as pastas que existem
ok     operação: cada erro que o painel imprime tem um primeiro passo
ok     decisão registrada: por que o progresso é contado, e não guardado
ok     CLAUDE.md do painel: só regra, dentro do limite que você escolheu
ok     o teste do novato, com um chat de verdade
ok     guia: documentacao.md
ok     modelo: os documentos de um projeto novo, commitados

1.5: passa (10 de 10)
```

**O que entra no modelo e no guia.** Em `modelo/`: `README.md` completo, `docs/arquitetura.md`, `docs/operacao.md`, `docs/decisoes/0001-...md` com uma decisão que ele já tomou na trilha (pastas por assunto, da 1.2, é boa candidata) e um `CLAUDE.md` curto. Em `guia/documentacao.md`: a tabela documento, pergunta e quem mantém; o limite do CLAUDE.md; e o que não escrevemos, com o motivo.

**Em dupla:** o novato é a outra pessoa, e não um chat. Quem escreveu fica calado, olha e cronometra do clone até a página. É mais duro que com o agente, que adivinha onde uma pessoa travaria. Depois trocam.

## Para fixar

No fim, ele deveria conseguir dizer, sem olhar:

- Cada documento responde a uma pergunta de uma pessoa; se não sei quem lê, não escrevo.
- Documento errado é pior que ausente, porque as pessoas e os agentes acreditam nele.
- Documento é cópia: copio menos, mudo no mesmo PR e deixo a máquina conferir o que dá.
- Uma decisão registrada diz o que perdeu e o que nos faria voltar atrás.
- No meu projeto, o CLAUDE.md para em ___ linhas, e não documentamos ___ porque ___.

Próxima: 2.1, Vercel, Supabase e Railway. Gancho: o guia de operação diz o que fazer quando o painel para; e quando quem para é a conta em que ele está, no email de quem ela foi criada?
