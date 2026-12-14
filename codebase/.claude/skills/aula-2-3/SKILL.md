---
name: aula-2-3
description: Aula 2.3, Um repositório ou vários. O aluno separa três decisões que parecem uma (onde o código mora, o que é publicado junto, quem grava no banco), responde a três perguntas na ordem certa, mede no histórico do Git o que muda junto sem cair nas contas que enganam, tira a parte pública por uma lista do que pode sair e registra a decisão com a opção recusada defendida. Carregue apenas quando o estado indicar esta aula.
user-invocable: false
---

# Aula 2.3: Um repositório ou vários

**Goal:** o aluno decide quantos repositórios o projeto dele tem, e por quê, sem confundir isso com publicação nem com banco; sustenta a decisão com uma medição do histórico em que ele sabe apontar o que o número não vê; e monta a parte pública por uma lista do que pode sair.

Contexto para discorrer, do seu jeito: a Ana quer juntar tudo num repositório porque "é um produto só". O Téo quer separar tudo porque "assim ninguém trava ninguém". Os dois já decidiram, e nenhum dos dois olhou o histórico. Conte a cena e pergunte com quem ele concorda. Guarde a resposta: é ela que ele vai ter de defender ou largar no fim.

A discussão costuma virar torcida porque junta três assuntos num nome só e porque as pessoas medem com a primeira conta que aparece. A aula desfaz as duas coisas. Primeiro separa as decisões, depois põe as perguntas em ordem, depois ensina a medir, porque a primeira conta que vem à cabeça responde errado com toda a clareza. Por último, o que precisa ser público. Fica para depois quem recebe qual acesso (2.4) e como várias pessoas mexem no mesmo repositório (2.5).

## Antes de começar

- **Repositório:** uma pasta com um histórico só. O que está dentro pode mudar num commit único; o que está fora, não.
- **Contrato e dono do dado** (2.2): cada ligação entre sistemas tem um formato combinado, e cada dado tem um sistema que grava. Nada disso some quando o código se junta.
- **Publicar** (2.1): pôr uma versão no ar. A Vercel publica a partir de uma pasta do repositório; o motor vira um instalador que o aluno baixa.

## Como explicar

### tres-decisoes

**Comece por:** "se site e painel forem para o mesmo repositório, o que passa a acontecer junto?". Deixe ele falar. A maioria responde que passam a ser publicados juntos e a compartilhar o banco. Nenhuma das duas coisas é consequência.

**A ideia:** são três decisões, cada uma com a pergunta dela.

| Decisão | Pergunta | O que ela muda |
|---|---|---|
| onde o código mora | quem precisa mudar estes arquivos **no mesmo PR**? | revisão, histórico, quem enxerga |
| o que é publicado junto | o que precisa ir ao ar, ou voltar atrás, **de uma vez**? | risco de cada publicação |
| quem grava no banco | quem é **dono** de cada tabela? | quem quebra quando uma coluna muda |

As respostas podem ser diferentes para o mesmo sistema. A confusão custa caro nos dois sentidos: gente que separa repositórios e continua com três programas gravando na mesma tabela, e gente que não junta por medo de publicar tudo a cada commit.

**Mostre:** a mesma Farol, com uma resposta diferente em cada coluna.

```
plataforma/                     um repositório
  site/       → projeto "site" na Vercel        grava entregas e notas
  painel/     → projeto "painel" na Vercel      grava turmas; lê notas do site
  motor/      → instalador que o aluno baixa    não grava: envia evento
  contratos/  → ninguém publica                 os três importam
```

Um repositório, três publicações, dois donos no banco. Pergunte o que acontece num PR que muda `contratos/` e os três que o usam. A mudança entra inteira, revisada de uma vez. E depois? O site vai ao ar às 10h02, o painel às 10h04, e o motor quando cada aluno atualizar.

**Onde confunde:** "com um repositório só, não preciso mais de versão no evento". Juntar o código resolve o que acontece **antes** do merge. Depois dele, os sistemas continuam trocando em horas diferentes, o motor velho continua instalado e o banco não volta junto com o código.

**Se ele travar:** uma cozinha com um livro de receitas só e três restaurantes. Corrigir a receita é um ato; cada restaurante passa a servir o prato novo no dia dele.

**Para ir mais fundo:** na Vercel, cada projeto aponta para uma pasta (*Root Directory*), e ela pula sozinha os projetos que o commit não tocou se o repositório estiver no GitHub e usar *workspaces*, o recurso do npm que trata várias pastas como pacotes ligados entre si, com as dependências declaradas. Mudança fora dos workspaces publica todos. O Railway tem a mesma ideia de pasta por serviço. Também ganham os PRs empilhados do GitHub (banco, depois API, depois tela): só funcionam com todas as branches no mesmo repositório.

### tres-perguntas

**Comece por:** "a Bia vai contratar três pessoas para escrever aulas. Elas precisam ver o código do painel?".

**A ideia:** três perguntas, nesta ordem. As duas primeiras **separam**, e a terceira só conta se as duas passarem.

1. **É do mesmo dono?** Se o código é de um cliente, de um parceiro, ou vai ser entregue a alguém um dia, ele sai inteiro com o histórico dele. Repositório próprio.
2. **As mesmas pessoas podem ver tudo?** No GitHub o acesso é dado por repositório. Não existe esconder uma pasta: quem lê um arquivo lê todos, e lê o passado de todos.
3. **Muda junto?** Se a mesma mudança vive pedindo dois PRs em dois repositórios, e alguém precisa lembrar a ordem, juntar compensa.

Passou nas três, o mesmo repositório é o ponto de partida. Começar junto é também o erro mais barato de desfazer: tirar uma pasta que ninguém mais usa dá menos trabalho do que juntar dois projetos que cresceram com hábitos diferentes.

**Mostre:** a tabela da Farol. Ele preenche as duas primeiras colunas; a terceira fica em branco de propósito, porque é o que o laboratório mede.

| | Mesmo dono? | Mesmas pessoas podem ver? | Muda junto com quem? |
|---|---|---|---|
| site, painel | sim | sim, a equipe toda | a medir |
| motor | sim | sim; e o instalador é público, o código não | a medir |
| conteudo | sim | **não**: quem escreve aula de fora não vê o painel, e nem todos veem o gabarito | já não importa |

A última linha é a lição. O `conteudo` sai na segunda pergunta, e nenhum número da terceira o traz de volta.

**Onde confunde:** "separo para ficar organizado". Organização é trabalho de pasta, com a regra de quem importa quem (1.2). Repositório separado é parede: custa um PR a mais por mudança e uma versão a combinar. Só se levanta parede quando existe alguém do outro lado.

**Se ele travar:** troque a pergunta para "quem eu **não** quero que abra este arquivo?". Se não há ninguém, a segunda pergunta passou.

**Para ir mais fundo:** o livro de engenharia do Google, empresa conhecida por pôr quase tudo num repositório só, não recomenda isso a todo mundo. Diz que serve bem quando todos os projetos têm as mesmas exigências de sigilo, jurídico, privacidade e segurança. O que o livro defende com mais força é outra coisa: que ninguém precise escolher **qual versão** de um código interno usar.

### medir-o-historico

**Comece por:** entregue este histórico e peça duas contas no papel: quantas vezes site e conteúdo mudaram juntos? E site e painel?

**A ideia:** quase todo mundo conta por dia, porque a data está ali. Mas data diz **quando**, e a pergunta é **por quê**. Duas mudanças são a mesma se têm a mesma causa, e a causa está no número da tarefa, ou no que o diff fez.

**Mostre:**

```
qui 02/07  site      aceita cupom na matrícula (T-41)
sex 03/07  site      aumenta a letra do título (T-42)
sex 03/07  conteudo  aula sobre proporção (T-43)
ter 07/07  painel    mostra quem usou cupom (T-41)
qua 08/07  site      matrícula em grupo (T-44)
sex 10/07  conteudo  leituras da semana (T-45)
sex 10/07  site      ícone novo (T-46)
seg 13/07  painel    lista as matrículas em grupo (T-44)
```

| Par | Por dia | Por tarefa |
|---|---|---|
| site + conteudo | 2 | 0 |
| site + painel | 0 | 2 |

As duas contas dizem o contrário uma da outra, com o mesmo histórico. Por dia, ele juntaria o site com o conteúdo, que só têm em comum a sexta-feira, e separaria dois sistemas que não vivem um sem o outro. Agora os enganos, um por vez. Peça que ele ache os dois primeiros na lista:

1. **Mesma data, causas diferentes.** A sexta é hábito do time, não ligação entre os sistemas.
2. **Mesma causa, datas diferentes.** O painel acompanha o site cinco dias depois. A conta por dia não enxerga, e é justamente a ligação que mais dói: durante cinco dias, um estava à espera do outro.
3. **Mudança mecânica.** Trocar o formatador em todos os repositórios aparece como "mudou junto" em todos os pares. Isso mostra que existem quatro repositórios, e não que um dependa do outro. Sai da conta, e entra na lista do que custa ter quatro.
4. **Commit sem rastro.** "Ajuste pequeno", sem número. A conta não vê, e não avisa. Só lendo o diff: que nome ele mexeu, e quem mais usa esse nome?

**Onde confunde:** a porcentagem. Se dois sistemas mudaram juntos 4 vezes, isso pode ser 4 das 5 mudanças de um e 4 das 20 do outro. As duas frações estão certas: o primeiro quase não muda sem o segundo, e o segundo muda muito sozinho. Diga sempre "de quem".

**Se ele travar:** duas pessoas saem do prédio às 18h todos os dias. Isso não faz delas colegas. Para saber, pergunte aonde vão.

**Para ir mais fundo:** isso tem nome, acoplamento de mudança (*change coupling*), e há ferramentas para ele. O Code Maat tem uma opção que trata todos os commits do mesmo dia como um só, útil dentro de um time e perigosa aqui; o CodeScene também liga commits pelo número da tarefa. E um número alto não manda juntar. Às vezes os dois mudam juntos porque a mesma regra está escrita nos dois, e o remédio é o da 2.2: tire a duplicata e meça de novo. Juntar barateia a mudança dupla; um dono só a elimina.

### parte-publica

**Comece por:** "vamos abrir as aulas para todo mundo. É só tornar o repositório público?". Deixe ele procurar o problema.

**A ideia:** são dois problemas. O primeiro é o **histórico**: repositório público mostra todos os commits. O gabarito que a Bia apagou em março continua lá, a um clique. Reescrever o histórico depois não alcança as cópias que outras pessoas já fizeram. Por isso a parte pública é uma **exportação**: um repositório novo, com uma foto do que pode sair, e nada do passado.

O segundo é o **lado da lista**. Pode-se listar o que não sai, ou listar o que sai. Hoje as duas dão o mesmo resultado; a diferença aparece amanhã, com o arquivo que ninguém previu.

**Mostre:** na terça, alguém cria `aulas/02-media/respostas-comentadas.md`.

```
Lista do que NÃO pode          Lista do que PODE
  gabarito.md                    aulas/01-medir/aula.md
  .env                           aulas/02-media/aula.md

  respostas-comentadas.md        respostas-comentadas.md
  não está na lista → SAI        não está na lista → NÃO SAI
  quem descobre: um aluno        quem descobre: você, porque faltou um arquivo
```

Os dois métodos erram. O que muda é o que acontece quando erram: um vaza calado, o outro faz falta e alguém reclama. Escolha sempre o erro que aparece e que tem volta.

Falta o que está **dentro** de um arquivo liberado: uma linha "Gabarito:" no fim da aula, uma chave colada num exemplo. Por isso, antes de copiar o primeiro arquivo, o script lê todos. Achou algo, não publica nada e termina com erro. Metade publicada já é publicada.

**Onde confunde:** escrever `aulas/**` e chamar de lista do que pode. Com asterisco duplo, todo arquivo novo da pasta entra sozinho; voltou a ser a lista do que não pode. `aulas/*/aula.md` ainda é lista: só deixa passar o que tem esse nome.

**Se ele travar:** a lista de convidados. "Não deixe entrar o Jorge" só funciona se você souber o nome de todo mundo que não quer ver na festa.

**Para ir mais fundo:** se vazou uma chave, troque a chave primeiro; com a velha sem valor, em geral nem é preciso mexer no histórico. A busca por palavra também erra para o outro lado e barra uma linha inocente como "Gabarito sai na sexta". É um bom preço: alguém olha, muda a frase e segue. E uma correção feita por alguém de fora, na parte aberta, precisa voltar para o repositório de dentro, ou a próxima exportação a apaga.

### decisao-de-repositorios

**Comece por:** volte à cena da Ana e do Téo, e à resposta que ele deu no começo. Ele mantém?

**A ideia:** é o registro da 1.5, com títulos próprios para este assunto. São cinco partes: o que se sabia (dono, quem vê, o que a medição disse), o que se decidiu em cada uma das três decisões, o que ela **não** resolve, a opção recusada e o sinal para rever. As duas últimas é que dão valor ao papel. Sem a opção recusada, daqui a seis meses alguém a propõe de novo como novidade. Sem o sinal, "quando crescer" nunca chega.

**Mostre:** defesa fraca e defesa forte da mesma opção recusada.

```
Fraca   Recusamos quatro repositórios porque dá muito trabalho.

Forte   Recusamos quatro repositórios. O melhor argumento a favor: cada sistema teria a CI dele,
        rápida, e quem mexe no painel nunca seria barrado por um teste quebrado do motor.
        Perdeu porque, de cada dez mudanças do motor, __ pediram o site junto, e hoje somos quatro.
        Muda se a CI passar de dez minutos, ou se entrar alguém que não pode ver o painel.
```

O espaço em branco é para o número que ele vai medir no laboratório; sem medida, a frase é opinião. Na forte, quem gosta da opção se reconhece no argumento. É o teste: o Téo assinaria aquela frase?

**Onde confunde:** achar que a decisão é para sempre. Ela vale enquanto os fatos que a sustentam valerem, e por isso eles estão escritos ao lado.

**Se ele travar:** peça que ele comece pela opção de que gosta menos. Se não consegue dizer nada de bom sobre ela, ainda não a entendeu.

**Para ir mais fundo:** a decisão certa pode parar no meio. Veja o caso real: o projeto foi desenhado para valer a pena mesmo que só uma parte fosse feita.

### Agora, depois, exagero

| Agora, com cinco pessoas | Quando crescer | Exagero |
|---|---|---|
| um repositório para o que muda junto e todos podem ver | repositório próprio quando aparecer outro dono ou alguém que não pode ver | um repositório por sistema "para ficar limpo" |
| pastas e a regra de quem importa quem | workspaces, quando houver o segundo app com código em comum | ferramenta de monorepo antes de a CI ficar lenta |
| número da tarefa em todo commit | medir de novo a cada seis meses, com a mesma conta | painel de métricas de acoplamento |
| exportação por lista, rodada à mão e conferida por alguém | a mesma exportação na CI, com a conferência | manter à mão duas versões vivas do mesmo código, a aberta e a fechada |

## Marcos

`node .claude/scripts/trilha.js milestone 2.3 <id>`:

- `tres-decisoes`: ele separa onde o código mora, o que é publicado junto e quem grava no banco, e diz o que juntar não resolve. *Previsão:* site e painel foram para o mesmo repositório, e um PR muda o contrato dos dois. No segundo depois do merge, os dois estão na versão nova? Caça quem acha que um commit é uma publicação.
- `tres-perguntas`: ele faz as perguntas na ordem, e sabe que dono e sigilo decidem antes da frequência. *Aplicação:* o código do site e o de um cliente mudam juntos toda semana; um repositório ou dois? Dois: é de outro dono, e a mudança dupla se resolve com contrato. Caça quem decide pelo número.
- `medir-o-historico`: ele conta por causa, e não por data, e nomeia os quatro enganos. *Aplicação:* dois repositórios têm doze dias em comum em três meses. O que ele pergunta antes de concluir? As causas, o hábito de publicar, as mudanças mecânicas e os commits sem número. Caça quem responde com a porcentagem sem dizer de quem.
- `parte-publica`: ele exporta por lista do que pode, confere tudo antes de copiar, e sabe que o histórico também é público. *Conceito:* `aulas/**` é lista do que pode? Caça quem acha que apagar o arquivo resolve.
- `decisao-de-repositorios`: ele registrou a decisão nas três colunas, com a opção recusada defendida e um sinal que dá para observar. *Para ele defender:* seja o Téo, ou a Ana, o que ele recusou, e insista por um minuto. Passa se ele usa a medição e admite o que perdeu.

## Caso real

**GOV.UK, de oito para menos.** O site do governo britânico era montado por oito aplicações, e quatro delas faziam quase a mesma coisa. O time escreveu o que doía: a mesma atualização de biblioteca aprovada quatro vezes, publicações que precisavam sair combinadas, testes de um jeito em cada uma, a mesma palavra traduzida de formas diferentes, e nenhuma prévia que mostrasse um caminho inteiro do usuário. A primeira proposta queria juntar tudo e **foi recusada**. A segunda, de 2024, pegou só as quatro parecidas, rota por rota, e disse que valeria a pena mesmo se conseguisse juntar uma só. Em março de 2026 uma das quatro foi arquivada, com um aviso apontando para a que a absorveu. Em dezembro de 2026, outras duas seguiam ativas.

Conte depois de `decisao-de-repositorios`. Três coisas para ele notar: a dor veio escrita antes da solução; "mudam juntas" apareceu como publicação combinada, e não como opinião; e a proposta aceita foi a que podia parar no meio sem deixar estrago. Aqui as aplicações viraram uma só, o que vai além de dividir um repositório; é a segunda decisão da tabela, e não a primeira.

## Laboratório

Na oficina, de 30 a 40 minutos. O objetivo é medir o que muda junto em quatro repositórios da Farol, decidir, e consertar a exportação das aulas. Da pasta `oficina-codebase`:

```
node ../codebase/oficina-kit/kit.mjs preparar 2.3
```

Leva uns 15 segundos: ele cria quatro históricos de Git de verdade. O `LEIA.md` da pasta `labs/2.3` tem cada passo. O caminho:

1. **Prever.** Qual par muda mais vezes junto, escrito em `medicao.md` antes de rodar.
2. **Contar por dia.** `node medir.mjs dia`. *Esperado:* conteudo e site com 8, todo o resto com 1. Ele abre três dessas datas e descobre que os commits não têm nada a ver um com o outro.
3. **Contar por tarefa.** `node medir.mjs tarefa`. *Esperado:* a ordem muda, e 5 commits ficam de fora. Ele lê os cinco, diz em `leitura.json` de quem é cada um e tira a mudança mecânica. *Se a conferência mandar reler um commit*, peça o nome que o diff mexeu e quem mais usa esse nome. Não diga a tarefa.
4. **Exportar.** O script de hoje leva 7 arquivos; 4 podem sair, e um deles ainda tem o gabarito dentro. *Esperado no fim:* 4 arquivos, e um erro, sem copiar nada, quando há gabarito ou chave num deles. *Se "já tinha copiado"*, ele confere e copia no mesmo laço.
5. **Decidir.** O registro `0002` no modelo, para o projeto dele.

O Claude da oficina pode rodar, explicar um diff e escrever o exportador. Dizer de que tarefa é cada commit e escolher os repositórios é dele.

**Conferido se:** `node ../codebase/oficina-kit/kit.mjs conferir 2.3` termina assim:

```
ok     os commits sem tarefa foram lidos e ligados à mudança certa
ok     a troca mecânica ficou de fora da conta
ok     medicao.md tem a previsão, os números e o motivo do engano
ok     a exportação leva as três aulas e mais nada que não esteja na lista
ok     gabarito ou chave dentro de um arquivo liberado faz a exportação parar
ok     a decisão 0002 está no modelo, com a opção recusada defendida
ok     guia/repositorios.md está escrito

2.3: passa (7 de 7)
```

Os números de `medicao.md` são conferidos com o histórico; as frases, não. Leia com ele: a previsão errou? O que ele achava que sabia? A opção recusada está escrita do jeito que quem gosta dela diria? O sinal para rever é algo que alguém vai perceber, ou é "se crescer"?

**O que entra no modelo e no guia:** `modelo/docs/decisoes/0002-quantos-repositorios.md`; e `guia/repositorios.md`, uma página com `## Quando juntar`, `## Quando separar`, `## Como medir` e `## O que é público`. Se o time ainda não escreve o número da tarefa no commit, a primeira linha de "Como medir" é começar hoje: daqui a três meses há o que medir.

**Em dupla:** cada pessoa defende por cinco minutos a opção de que gosta **menos**, com os números da medição. Depois escrevem o registro juntas. Se as duas leram o mesmo commit sem tarefa de jeitos diferentes, é ele que merece a conversa.

## Para fixar

No fim, ele deveria conseguir dizer, sem olhar:

- Onde o código mora, o que é publicado junto e quem grava no banco são três decisões. Juntar o código não publica ao mesmo tempo nem atualiza o programa do aluno.
- Primeiro o dono e quem pode ver; só depois o que muda junto.
- Conto por causa, e não por data. Antes de acreditar no número, tiro o que é mecânico e leio o que ficou sem rastro.
- O que é público sai por uma lista do que pode, sem o histórico, e o que der errado para antes de copiar.
- No meu projeto são ___ repositórios, porque ___. Eu mudaria se ___.

Próxima: 2.4, GitHub de empresa. Gancho: a segunda pergunta de hoje foi "quem pode ver?". Falta saber quem responde por isso, com que conta, e o que acontece com tudo no dia em que essa pessoa sai.
