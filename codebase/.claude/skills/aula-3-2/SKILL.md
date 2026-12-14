---
name: aula-3-2
description: Aula 3.2, Seu padrão da casa, a última da trilha. O aluno corta do guia o que ninguém vai seguir, separa o que se copia do que se consulta, decide como o time adota, como o padrão muda e quando se sai dele, e faz o teste final, em que alguém que nunca viu o repositório-modelo abre um PR pequeno nele sem ajuda. Carregue apenas quando o estado indicar esta aula.
user-invocable: false
---

# Aula 3.2: Seu padrão da casa

**Goal:** o aluno fecha o `modelo/` e o `guia/` a partir de um clone limpo, corta com argumento o que não tem problema nem cobrador, escreve e defende como o time adota, muda e abandona o padrão, e prova que funciona pela estreia: outra pessoa, ou um chat sem contexto, vai do clone ao PR sem perguntar nada a ele.

Contexto para discorrer, do seu jeito: abra com a Farol um mês depois. O guia ficou pronto, com 23 regras em onze páginas, e o Caio mandou o link no grupo. Três corações. Na semana seguinte o Téo criou o repositório do sistema de certificados e copiou tudo, menos do modelo: copiou do `painel`, porque era o que estava aberto. Ninguém desobedeceu. O guia só não estava no caminho de ninguém.

Padrão não é o documento. É o que uma pessoa faz quando está com pressa e você não está por perto. Esta aula transforma onze laboratórios nisso, em quatro passos: cortar, pôr no caminho, combinar como muda, e testar com alguém que não sabe nada. Nada de assunto novo: as regras de cada tema ficaram nas aulas delas. Se faltarem peças, não pare a conversa; o laboratório lista o que falta e de qual aula é.

## Antes de começar

- **Pedir, avisar, impedir** (1.4): as três forças de uma regra. Hoje ele passa o guia inteiro por essa pergunta.
- **O teste do novato** (1.5): um chat novo pôs um projeto para rodar só lendo. Hoje a estreia vai até o PR, e no modelo dele.
- **Registro de decisão** (1.5): contexto, opção que perdeu, quando rever. É o formato da exceção.
- **As duas peças** (0.1): o `modelo/` é o que se copia; o `guia/` é o que se combina.

## Como explicar

### cortar

**Comece por:** peça que ele diga, sem abrir o guia, cinco regras dele. Quantas saíram? As que ele mesmo esqueceu já não existem para o resto do time.

**A ideia:** cada regra cobra aluguel. Quem chega precisa ler, quem trabalha precisa lembrar, quem revisa precisa cobrar. Uma regra ignorada custa mais: ensina que ali dá para ignorar, e as boas pagam junto. Por isso um guia melhora quando encolhe.

Uma regra fica se responde a duas perguntas:

1. **Que problema nosso ela evita?** Um que aconteceu, ou um provável com consequência cara.
2. **Quem cobra, e quando?** Uma máquina, com o comando, ou uma pessoa num momento certo, como a revisão. "Todo mundo" não cobra nada.

Se a máquina cobra, o texto encolhe para uma linha: o comando já explica o resto.

**Mostre:** quatro regras do rascunho da Farol.

| Regra | Que problema evita | Quem cobra | Destino |
|---|---|---|---|
| aspas duplas e recuo com tabulação | discussão em revisão | o formatador | sai do texto; já está no `biome.json` |
| a regra não importa a tela | mudar uma cor quebra a nota | pessoa, na revisão | fica, com um exemplo |
| todo arquivo tem no máximo 200 linhas | nenhum que alguém lembre | ninguém | corta |
| toda função tem comentário | "código difícil de ler" | ninguém; os agentes obedecem e enchem de ruído | corta; a 1.3 já diz quando comentar |

De 23 regras ficaram 11. Na revisão seguinte, o Téo citou uma delas de cabeça pela primeira vez.

**Quando não vale:** a regra que evita um desastre raro fica, mesmo sem nunca ter sido usada: duas pessoas com acesso de dono, não apagar coluna no mesmo deploy. Ali a primeira pergunta se responde pelo tamanho da perda.

**Onde confunde:** "cortar é baixar o nível". O nível é o que se cumpre, e não o que está escrito.

**Se ele travar:** pegue uma página qualquer e pergunte o que aconteceu da última vez que alguém a descumpriu. Se a resposta é "nada, e ninguém notou", achou a primeira.

**Para ir mais fundo:** o livro de engenharia do Google abre as regras dele do mesmo jeito: cada uma precisa valer o próprio peso, e o óbvio fica de fora. No capítulo 1, "porque eu mandei" é citado como o lugar onde decisão ruim se esconde. Toda regra do guia deve sobreviver a um "por quê?".

### no-caminho

**Comece por:** "O Téo vai criar um repositório novo agora, com pressa. O que ele faz, na prática, nos primeiros dois minutos?". É ali que o padrão precisa estar.

**A ideia:** ninguém consulta um guia antes de agir. As pessoas, e os agentes, copiam o que está perto. Então o padrão tem de ser o caminho mais fácil, e não o mais correto. São dois lugares, com papéis diferentes:

- **O modelo se copia.** Nele mora o que já nasce pronto: configuração, CI, a estrutura de pastas, um exemplo de cada coisa com teste. Copiar leva um minuto, e a pessoa já está dentro.
- **O guia se consulta.** Nele mora o que exige julgamento: quando dividir, quando juntar repositórios, o que esperar numa revisão.

A mesma regra não mora nos dois. Se o comando está no `package.json` do modelo, o guia o cita; não repete o que ele faz.

Copiar tem um preço que se descobre tarde: **a cópia não recebe as melhorias do original**. Se a CI do modelo melhora em março, os três projetos que nasceram em janeiro continuam com a antiga.

**Mostre:** o que acontece com cada coisa quando um projeto nasce do modelo.

```
modelo/                        certificados/ (nasceu do modelo em janeiro)
  ci.yml   ── copiado ──►        ci.yml          fica como em janeiro
  biome.json ─ copiado ──►       biome.json      fica como em janeiro
  docs/servicos.md ─ copiado ►   docs/servicos.md   as contas de outro projeto: trocar
  regra da main no GitHub ✗      não vem         refazer à mão
  segredos, times          ✗      não vem         refazer à mão

guia/trabalho-em-time.md ◄── link ── CLAUDE.md   sempre a versão de hoje
```

No GitHub isso se chama **repositório-modelo** (*template repository*), uma caixa marcada nas configurações. O novo nasce com as pastas e os arquivos, num commit só, sem o histórico do original. O que se configura na tela do GitHub não é arquivo, e não vem. O que vem também engana: o mapa de serviços, a decisão sobre repositórios e o código de exemplo falam de outro projeto. As duas coisas viram uma lista curta no README do modelo, `## Projeto novo`: o que trocar no primeiro dia e o que ligar à mão.

Com três ou quatro projetos, a cópia que envelhece tem um remédio barato: quando o modelo muda, abra o mesmo PR nos outros, e se não valer a pena abrir, a mudança não era importante.

**Quando não vale:** um script de uma tarde não nasce do modelo. E um tipo de sistema muito diferente, como o programa que roda no computador do aluno, precisa de um modelo próprio ou de nenhum. Um modelo que serve para tudo vem cheio de coisas para apagar.

**Onde confunde:** achar que o modelo é um exemplo bonito parado. Se ninguém roda a CI dele, em seis meses ele ensina coisa errada com ar de oficial. O modelo é um projeto de verdade, com CI verde e dependência atualizada.

**Se ele travar:** a planta da casa e a casa. Mudar a planta não reforma as casas já prontas.

**Para ir mais fundo:** quando a mesma configuração estiver em muitos repositórios, deixa de valer copiar, e ela vira um pacote ou um fluxo de CI compartilhado, com versão. O sinal é o mesmo PR aberto pela terceira vez em cinco lugares.

### adotar

**Comece por:** o `painel` da Farol tem dois anos e nada disto. A Ana propõe parar duas semanas e deixá-lo igual ao modelo. O que ele responde?

**A ideia:** esta é a decisão da aula. Projeto novo é fácil: nasce do modelo, sempre. O que já existe não se converte; se aproxima, nesta ordem:

1. **O que protege os outros passos:** o comando único e a CI que impede (1.4).
2. **O que destrava outra pessoa:** README que roda e duas pessoas com acesso.
3. **O que se combina:** modelo de PR e quem revisa o quê.
4. **O resto, quando alguém já estiver mexendo ali.** Pasta e nome se arrumam junto com uma mudança de verdade, em PR separado (3.1).

E o time? Padrão imposto por uma pessoa vira o gosto dela. Três coisas ajudam: cada um defende uma página na conversa em que o guia é aceito; o que não tiver defensor sai; e o time combina uma data para rever, em vez de discutir até a perfeição.

**Mostre:** a resposta da Farol, escrita no guia.

```markdown
## Como o time adota

- Projeto novo nasce do modelo. Sem exceção nas peças de CI, dono e segredo.
- site e painel: comando único e CI até 30/01. README e acessos em fevereiro.
- Pastas e nomes do painel: só onde já houver mudança. Ninguém abre PR só para isso.
- motor: fica fora. Roda no computador do aluno e tem outro ciclo. Revemos em junho.
```

Quatro linhas, e a última é a que mais ajuda: diz o que **não** vai ser feito, e até quando.

**Quando não vale:** um sistema que será desligado neste ano não adota nada além do que o mantém seguro até o fim.

**Onde confunde:** "agora que temos o padrão, tudo que está fora dele é dívida". Dívida é o que atrapalha a próxima mudança. Um projeto que ninguém toca pode ficar feio em paz.

**Se ele travar:** pergunte qual dos projetos dele vai mudar mais no próximo mês, e qual peça do modelo teria evitado o último problema ali. É o primeiro PR.

**Para ir mais fundo:** quanto mais se diz "é só um detalhe", mais tarde aquilo é decidido, por quem estiver com pressa. Escreva também o que cada projeto **recusou**, com o motivo, para ninguém propor de novo em março.

### mudar-e-sair

**Comece por:** daqui a três meses alguém vai discordar de uma regra. Qual é o caminho? Se a resposta for "fala comigo", o padrão é ele.

**A ideia:** um padrão que não muda é abandonado; um que muda por conversa, ninguém sabe qual é. O caminho é o mesmo do código, e há dois.

**Mudar para todos:** um PR no guia ou no modelo. Ele traz o problema que motivou, o que passa a valer e o que acontece com os projetos que já existem. Outra pessoa aprova. Se a regra virou conferência, o texto sai no mesmo PR.

**Sair num projeto só:** um registro de decisão dentro daquele projeto, com o motivo e **a data em que a exceção vence**. Exceção sem data é mudança escondida. E se três projetos abriram a mesma exceção, o errado é o padrão.

**Mostre:** a exceção do motor.

```markdown
# 0004. O motor não usa o Node do modelo

## Contexto
O motor roda na máquina do aluno, e 1 em cada 5 ainda tem Node 22.
## Decisão
Aceitar do 22 em diante, e testar a CI nas três versões.
## Opção recusada
Exigir o 26, como o resto da casa: parte da turma pararia no meio do curso.
## Vence em
30/04/2027, quando o 22 deixa de receber correções.
```

**Quando não vale:** há regras sem porta de saída. Segredo fora do Git e nada de dado de aluno em exemplo não aceitam registro com data. Diga quais são, e sejam duas ou três.

**Onde confunde:** medir o padrão pelo número de exceções. Nenhuma exceção em um ano costuma querer dizer que as pessoas saem sem avisar.

**Se ele travar:** "o que você faria se o melhor programador do time detestasse uma regra?". Nem ceder nem mandar: pedir o PR.

**Para ir mais fundo:** o livro do Google conta que o guia de Python deles pedia recuo de dois espaços, para combinar com o código em C++. Anos depois viram que quem escrevia Python convivia com o Python do resto do mundo, e uma linguagem nova, da mesma família, já nasceu com quatro. Ninguém tinha errado; o motivo é que deixou de valer. Só dá para perceber isso quando o motivo está escrito.

### estreia

**Comece por:** "Se eu clonasse o seu modelo agora, em que minuto eu faria a primeira pergunta, e qual?". Anote a resposta para comparar.

**A ideia:** você não consegue testar o próprio padrão, porque preenche as falhas sem perceber. Quem consegue é quem não sabe nada. O teste final da trilha é uma estreia: a pessoa recebe o endereço e uma tarefa pequena, e vai do clone ao PR. Você assiste calado.

O silêncio é a parte difícil e a que importa. Cada resposta que você dá esconde um defeito do repositório: conserta uma pessoa, uma vez. A mesma resposta escrita no lugar certo conserta todas. Por isso a saída da estreia não é uma nota, é uma lista de correções.

**Mostre:** a estreia na Farol, com uma amiga da Bia que programa e nunca viu o projeto.

| Minuto | O que aconteceu | O defeito | A correção |
|---|---|---|---|
| 2 | `npm ci` recusou o Node dela | nenhum: a trava funcionou e a mensagem dizia a versão | nada |
| 9 | "onde eu ponho isto, em `aulas` ou crio uma pasta?" | o guia dizia, mas o README não apontava para ele | um link na seção Documentos |
| 14 | escreveu `lesson` no nome do arquivo | o glossário existe e ninguém o cita no modelo | uma linha no `CLAUDE.md` e no README |
| 21 | não sabia se podia enviar o ramo | nada escrito | "Como mandar uma mudança", três linhas |
| 26 | PR aberto, quatro respostas, CI verde | | |

Duas das três perguntas já tinham resposta em algum lugar. O conserto foi pôr a resposta **no caminho**, e não escrever mais.

**Com uma pessoa ou com um chat:** a pessoa é melhor. Um agente adivinha onde uma pessoa travaria, e o que ele adivinhou fica invisível se você não mandar anotar. Com chat, o projeto precisa estar clonado fora da pasta da trilha, porque o Claude Code lê o `CLAUDE.md` das pastas de cima. E as suas instruções pessoais, em `~/.claude/CLAUDE.md`, entram em todo projeto: ele já chega sabendo como você gosta.

**Quando não vale:** repetir a cada mudança. Refaça quando entrar alguém no time, que aí o teste é de graça: peça que a primeira contribuição dessa pessoa seja consertar o que a confundiu.

**Onde confunde:** "foi bem, só fez duas perguntas". Duas perguntas com cinco pessoas são dez, e mais duas a cada chat novo.

**Se ele travar:** lembre a 1.5 e o que o novato achou. É igual, com um passo a mais no fim.

**Para ir mais fundo:** a Watershed conta que uma engenheira publicou a primeira mudança uma hora e meia depois de abrir o computador. Era um formato de data, pequena de propósito. O que permitiu: dados locais com um clique, CI de uns cinco minutos e alguém ao lado. É relato da própria empresa, e serve como lista do que preparar, não como meta.

### Agora, depois, exagero

| Agora, com cinco pessoas | Quando crescer | Exagero |
|---|---|---|
| um modelo, um guia de onze páginas curtas | um modelo por tipo de sistema, quando houver três do mesmo tipo | portal interno para criar projeto |
| mudança no padrão por PR, aprovada por outra pessoa | dono por página, com revisão marcada | comitê de arquitetura |
| exceção com motivo e data | lista das exceções vencidas, conferida por máquina | nota de conformidade por projeto |
| estreia quando entra alguém | roteiro de primeira semana por função | certificação interna no guia |

Sinal de que passou para a segunda coluna: alguém que não conhece quem escreveu o guia precisa decidir com base nele.

## Marcos

`node .claude/scripts/trilha.js milestone 3.2 <id>`:

- `cortar`: ele corta pelo menos uma regra do próprio guia e sabe por quê. *Aplicação:* "todo PR tem no máximo 200 linhas": que problema evita, quem cobra, fica ou sai? Aceite as duas respostas, se vierem com as duas perguntas respondidas. Caça quem guarda tudo "por via das dúvidas".
- `no-caminho`: ele separa o que se copia do que se consulta e sabe que a cópia envelhece. *Previsão, antes:* você corrige a CI do modelo hoje; o que acontece com os três projetos que nasceram dele? E com a regra da `main`, quando o projeto novo nasceu? Caça quem acha que o projeto continua ligado ao modelo.
- `adotar`: a **decisão**. Ele escreve o que projeto novo copia, por onde começa um que já existe e o que fica de fora, com data. *Defesa:* "A pessoa mais nova do time pergunta por que o painel não segue o guia; o que você responde?". Caça quem quer converter tudo de uma vez, e quem diz "aos poucos" sem dizer qual é o primeiro PR.
- `mudar-e-sair`: ele diz como uma regra muda para todos e como um projeto sai dela. *Conceito:* três projetos abriram a mesma exceção; o que isso quer dizer? Caça quem é o único caminho para mudar o próprio padrão.
- `estreia`: ele prevê onde a pessoa vai parar, aguenta calado e transforma cada pergunta em correção. Se a estreia ainda não aconteceu, marque depois do laboratório, com a lista na mão. Caça quem respondeu no chat e chamou de resolvido.

## Caso real

Spotify, num texto de agosto de 2020. A empresa cresceu com cada time escolhendo as próprias ferramentas, e só se descobria como fazer algo perguntando ao colega ao lado. Deram um nome a isso: desenvolvimento guiado por boato. A saída foi o **golden path**, um caminho "opinativo e apoiado" para cada tipo de coisa que se constrói, com um tutorial do começo ao fim, que quem chega é incentivado a fazer nas duas primeiras semanas. Duas lições para cinco pessoas. Quando reclamavam que o tutorial era comprido, a resposta era que ele mostra o caminho real: para encurtar o texto, encurte o caminho. E um redator por tutorial não deu conta; quando o texto passou a ter donos espalhados por muitos times, começou a faltar quem olhasse o conjunto. Com cinco pessoas, diga quem olha o guia inteiro. Conte depois de `no-caminho`.

## Laboratório

Na oficina, uns 60 minutos, mais o que faltar das aulas anteriores. Precisa de internet para o `npm ci`. Não há projeto da Farol: o material é o `modelo/` e o `guia/` dele.

`node ../codebase/oficina-kit/kit.mjs preparar 3.2` cria `labs/3.2` com a tarefa da estreia, o texto para quem estreia, o molde do índice e as folhas de PR e de perguntas. O `LEIA.md` traz cada comando.

1. **Onde ele está.** Prevê o que falta e roda `conferir 3.2`. *Esperado:* as três linhas da estreia, as do índice do guia e mais algumas, cada uma com a aula de origem. *Se o `verificar` falhar no clone,* o comum é documento sem formatar: `npm run arrumar` e commit. *Se faltar muita coisa:* 1.4, 1.5 e 2.4 primeiro; sem elas a estreia trava no começo.
2. **Cortar,** e escrever o índice em `guia/README.md`: cada página com a regra que mais importa e quem cobra. No README do modelo, a seção `## Projeto novo`.
3. **Pôr o guia no Git,** com repositório próprio. Sem isso, não existe PR para mudar o padrão.
4. **Preparar a estreia:** clones limpos, fora da pasta da trilha.
5. **A estreia.** Uma pessoa, ou um chat novo, implementa `duracaoEmTexto`: 90 vira `1 h 30 min`. A tarefa não diz em que pasta nem como enviar, de propósito. *Se travar mais de dez minutos no mesmo ponto:* parar, consertar o repositório e recomeçar com outra pessoa ou outro chat.
6. **Revisar e juntar,** como em qualquer PR. *Esperado:* dois arquivos novos, na pasta e com os nomes que o guia manda. Se não, a falha é do guia.
7. **Pergunta vira correção,** em commit, com o arquivo anotado em `perguntas.md`.

O que cortar, o plano de adoção e o conserto de cada pergunta são dele. O Claude da oficina pode digitar, e não pode estrear: ele já conhece o projeto.

**Conferido se:** a saída de `conferir 3.2` é esta.

```
ok     modelo: tudo em commit, na main
ok     modelo: versões fixas, uma versão do Node e a CI que confere
ok     modelo: um clone limpo instala e passa no npm run verificar
ok     modelo: um erro de formato, de lint, de tipos e de teste não passam
ok     modelo: as peças de cada aula estão lá
ok     modelo: o código usa os nomes do guia, e nenhum import dá a volta
ok     modelo: as decisões têm número próprio e contexto
ok     modelo: a pasta de migrations diz a regra, e nenhuma versão se repete
ok     modelo: cada linha do CODEOWNERS ainda vale para algum arquivo
ok     modelo: os documentos não mentem: todo link e todo comando existem
ok     guia: todas as páginas existem, sem molde por preencher
ok     guia: o README é o índice: a regra de cada página e quem a cobra
ok     guia: o README diz o que saiu, como se adota, como muda e quando não vale
ok     guia: tem Git próprio, tudo em commit, e os links funcionam
ok     nenhuma chave nem arquivo .env, no modelo e no guia
ok     estreia: o PR foi juntado, e a função faz o que a tarefa pede
ok     estreia: pr.md responde ao modelo de PR do projeto
ok     estreia: cada pergunta virou correção em commit

3.2: passa (18 de 18)
```

A máquina vê que a correção veio depois da estreia, e não se ela responde à pergunta. Peça para ler duas linhas de `perguntas.md` e o conserto de cada uma. Uma estreia com zero perguntas de um agente merece desconfiança: pergunte o que ele adivinhou.

**O que entra no modelo e no guia.** Em `modelo/`: a seção `## Projeto novo`, o que a conferência acusou e o que a estreia ensinou. Em `guia/`: o `README.md` vira o índice, com a tabela de quem cobra, o que foi cortado, como se adota, como muda e quando se sai.

**Em dupla:** é o formato certo desta aula. Cada um estreia no modelo do outro, ao mesmo tempo e em silêncio. Depois escolhem um dos dois, juntam o melhor do outro por PR e passam a ter um padrão da casa, e não dois. Opcional, com conta no GitHub: o modelo vira *template repository* e a estreia é um PR de verdade.

## Para fixar

No fim, ele deveria conseguir dizer, sem olhar:

- Regra sem problema e sem cobrador sai; a que a máquina cobra vira uma linha.
- O modelo se copia e envelhece na cópia; o guia se consulta e vale o de hoje.
- O padrão muda por PR, e se sai dele por escrito, com data.
- Cada pergunta de quem chega é um defeito do repositório, e se conserta lá.
- No meu time, o primeiro projeto a adotar é ___, pelo PR de ___, e o que fica de fora é ___.

Feche a trilha com ele: releia a nota que ele deu ao próprio projeto na 1.1 e a primeira lacuna que escolheu. O que mudou, e qual é a próxima?

Próxima: não há; esta é a última. Gancho: o guia está pronto quando outra pessoa do time abrir o primeiro PR que o muda.
