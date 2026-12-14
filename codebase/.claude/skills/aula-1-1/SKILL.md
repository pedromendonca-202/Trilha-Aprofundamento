---
name: aula-1-1
description: Aula 1.1, Anatomia de um repositório profissional. O aluno entende por que organizar é baratear a próxima mudança, o que faz parte de uma codebase além da pasta, lê um projeto por fora com cinco perguntas e uma ferramenta de raio-x, separa o que vale copiar de um projeto grande e dá uma nota ao próprio projeto, com a primeira lacuna a fechar. Carregue apenas quando o estado indicar esta aula.
user-invocable: false
---

# Aula 1.1: Anatomia de um repositório profissional

**Goal:** o aluno explica organização pelo custo da próxima mudança, lista o que compõe a codebase dele além do código, lê um repositório desconhecido em dez minutos com cinco perguntas e prova para cada resposta, recusa com argumento o que não deve copiar de um projeto maior, e sai com a nota do próprio projeto e a primeira lacuna escolhida.

Contexto para discorrer, do seu jeito: abra com uma mudança que parece ridícula. Na Farol, a nota mínima para aprovar um aluno é 7, e a diretora pede 6. É um caractere. Quanto tempo leva até a mudança estar no ar, com certeza de que nada quebrou? Deixe ele chutar e depois conte a história do marco 1: a resposta é uma tarde, e nenhuma parte da tarde é digitar.

É essa tarde que a trilha inteira encurta. Quem constrói com agentes de IA já não paga pela digitação; paga por tudo em volta dela. A aula percorre quatro passos: o que "profissional" quer dizer, o que faz parte da codebase, como ler um projeto de fora e o que não copiar dos grandes. A decisão do fim é a nota do projeto dele e o que arrumar primeiro. Fica para depois como arrumar: pastas (1.2), nomes (1.3), conferência automática (1.4), documentos (1.5), contas e donos (2.1 e 2.4).

## Antes de começar

- **Commit e histórico:** cada commit guarda quem, quando, a mensagem e o que mudou. Hoje o histórico vira fonte de informação, e não só cópia de segurança.
- **CI:** uma máquina que roda as conferências do projeto a cada PR. Basta lembrar que existe; montar é a 1.4.
- **As duas peças** (0.1): `modelo/` é o que se copia, `guia/` é o que se combina. As duas ganham o primeiro pedaço hoje.

## Como explicar

### baratear-a-mudanca

**Comece por:** a mudança do 7 para o 6, e o palpite dele de quanto tempo leva.

**A ideia:** escrever código é uma parte pequena de mudar um sistema. Mudar tem cinco partes: achar o lugar, entender por que está assim, escrever, ter certeza de que não quebrou nada e publicar. Num projeto de um fim de semana as cinco cabem na cabeça de quem fez. Com mais gente e mais meses, quatro delas passam a depender do que está organizado e escrito.

Por isso há uma frase conhecida no Google: engenharia de software é programação integrada no tempo. O código que funciona hoje é programação. Um sistema que outra pessoa consegue mudar daqui a um ano é engenharia. O curso de construção de software do MIT diz o mesmo com três propriedades, e elas viram a régua desta trilha:

- **sem defeito:** certo hoje, e difícil de quebrar sem querer amanhã;
- **fácil de entender:** por quem não estava na conversa;
- **pronto para mudar:** a mudança que vem cabe sem reescrever.

Organizar é mexer nessas três. Pasta bonita que não melhora nenhuma é enfeite.

**Mostre:** a tarde da Farol, parte por parte.

| Parte | O que acontece na Farol hoje | Quanto custa |
|---|---|---|
| Achar | a regra está no meio de `src/utils.js`, entre uma função de data e uma de menu | 15 min |
| Entender | o commit que pôs o 7 diz "media agora eh 7"; não diz quem pediu nem se vale para as turmas antigas | 40 min, perguntando |
| Escrever | `m >= 7` vira `m >= 6` | 10 segundos |
| Ter certeza | não há teste; alguém abre as cinco páginas e olha | 30 min, e sobra dúvida |
| Publicar | só o Caio publica, do computador dele, e ele está em aula | o resto da tarde |

Os tempos são da história. Peça que ele troque pelos do projeto dele, com a última mudança pequena que fez.

E o agente de IA? Ele derruba a linha "escrever" para perto de zero e não toca nas outras. Pior: ele produz mais mudanças, e cada uma passa pelas quatro linhas caras. O relatório de 2025 do DORA, o grupo de pesquisa do Google Cloud sobre times de software, resume assim: a IA amplifica o que a organização já tem, o forte e o fraco.

**Quando não vale:** para coisa de vida curta. Uma página de evento que morre em duas semanas, um teste de ideia, um script de uma vez só: ali a próxima mudança não existe, e organizar é desperdício. O sinal de que virou outra coisa é simples: uma segunda pessoa precisa mexer, ou você mesmo, depois de um mês.

**Onde confunde:** "profissional é o que tem muitos arquivos de configuração". A frase que desfaz: um repositório é profissional quando alguém que não o fez consegue mudá-lo com segurança.

**Se ele travar:** a cozinha. Na sua, você acha tudo no escuro. Num restaurante, cinco pessoas cozinham ao mesmo tempo, então cada coisa tem lugar e etiqueta. Ninguém etiquetou por gosto. A analogia quebra num ponto: na cozinha o cardápio muda pouco, e o software muda toda semana.

**Para ir mais fundo:** o livro do Google chama de sustentável o código em que o time é *capaz* de mudar o que precisar, mesmo que escolha não mudar. Martin Fowler defende que a qualidade interna não se troca por velocidade, porque a bagunça começa a atrasar o próprio time em semanas. É argumento de experiência: ele mesmo lembra que a nossa área não sabe medir produtividade.

### alem-da-pasta

**Comece por:** a previsão do marco. Se ele entregar a alguém só um zip da pasta do projeto, o que essa pessoa ainda não tem para pôr no ar amanhã?

**A ideia:** costuma-se chamar de codebase a pasta com o código. Para quem vai cuidar do sistema, ela é tudo de que a próxima mudança depende. São sete partes, e só a primeira está inteira no zip.

**Mostre:** a Farol, e ao lado uma coluna em branco para o projeto dele.

| Parte | Na Farol | Se sumir amanhã |
|---|---|---|
| Código | `farol-site/` | o Git devolve |
| Histórico | 34 commits, com mensagens como "ajustes" | o código fica, o porquê vai embora |
| Configuração | três variáveis de ambiente que nenhum documento explica | o site sobe e o certificado sai com o código errado |
| Dados | alunos, notas, certificados já emitidos | não se refaz; é a única parte insubstituível |
| Publicação | um arquivo `misc/subir.txt`: "quem sobe eh o caio, do computador dele" | ninguém publica uma correção |
| Contas | hospedagem, banco, domínio, cada um no email de alguém | o time perde o endereço |
| O que só está na cabeça | a pasta do certificado tem 5 commits, todos da mesma pessoa | a regra vira lenda |

O teste de uma codebase é o zip ao contrário: com acesso ao repositório e às contas, e sem falar com ninguém, uma pessoa nova põe uma correção no ar? Cada lugar em que ela precisaria perguntar é uma parte que ainda não está na codebase.

**Onde confunde:** achar que isso é documentar tudo. Não é. A maior parte some melhor de outro jeito: a publicação vira automática, a conta vira da empresa, a variável ganha uma linha num exemplo. Texto é o último recurso.

**Se ele travar:** peça a lista de tudo em que ele precisou entrar, de navegador aberto, na última vez que pôs algo no ar.

**Para ir mais fundo:** existe nome para a última linha, o *bus factor*: quantas pessoas precisariam sumir para o projeto parar. O raio-x aponta as pastas em que esse número é 1. Num projeto de uma pessoa só ele é 1 em tudo, e tudo bem, desde que a pessoa saiba.

### ler-por-fora

**Comece por:** "te deram acesso a um repositório às nove, e às nove e dez você precisa dizer se dá para confiar nele". O que ele abriria primeiro?

**A ideia:** ninguém entende um sistema lendo arquivo por arquivo, e nem precisa. Cinco perguntas bastam para um retrato, e cada uma tem um lugar onde olhar. A regra que faz funcionar: resposta sem prova não conta, e a prova é um caminho de arquivo. Não achar também é resposta, e se escreve "falta".

| Pergunta | Onde olhar | O que a ausência diz |
|---|---|---|
| 1. O que é isto e para quem? | primeiro parágrafo do README | quem fez não esperava visita |
| 2. Como rodo e como sei que não quebrei nada? | README e `scripts` do `package.json` | cada pessoa confere do seu jeito |
| 3. Onde eu mudaria a regra X? | nomes das pastas, sem abrir nada | a regra está espalhada |
| 4. O que a máquina confere sozinha? | `.github/workflows` | quem confere é a boa vontade |
| 5. Por que é assim? | decisões escritas, depois o histórico | quem chega aceita às cegas ou muda às cegas |

Depois, o que só o histórico conta: **onde o projeto muda mais**. Um arquivo que quase todo commit toca é onde as pessoas se esbarram e onde os defeitos aparecem.

**Mostre:** o trecho do raio-x da Farol. Dê as duas listas e pergunte qual arquivo ele arrumaria primeiro.

```
Maiores arquivos
  linhas
     397  src/dados/cidades.js
      94  src/utils.js

O que mais muda: 34 commits de 4 pessoas, nos 12 meses até 2026-06-19
  commits    dos   pessoas  linhas
       21    62%         3      94  src/utils.js
        2     6%         2      19  src/dados/exemplo.js
```

`cidades.js` é quatro vezes maior e entrou num commit só: é uma lista, ninguém briga com ela. `utils.js` passa por seis de cada dez commits, de três pessoas, por motivos que não têm nada a ver entre si: nota, menu, data, envio de evento. Um arquivo assim se chama **ponto quente**, e é ali que dói.

**Onde confunde:** tamanho não é defeito, e mudança sozinha também não (um arquivo de preços pequeno pode mudar toda semana sem problema). O sinal é o cruzamento: muda muito, é grande, e por motivos diferentes.

**Se ele travar:** esqueça o código. Pegue só os nomes das pastas e peça que ele adivinhe o que o sistema faz. Se der para adivinhar, a pergunta 3 já está meio respondida.

**Para ir mais fundo:** o retrato tem pontos cegos, e o próprio raio-x os lista na última linha: ele não sabe se o README diz a verdade nem se os testes testam alguma coisa. Na Farol existe um script `test`, só que é o texto padrão que o npm escreve, e termina em erro. Presença de arquivo é pista, não prova de qualidade.

### o-que-nao-copiar

**Comece por:** ele acabou de ver um projeto admirado com decisões numeradas, cinco conferências na CI e documentação de tudo. A vontade é pedir ao agente: "deixa o meu igual". O que dá errado?

**A ideia:** cada peça de organização é resposta a um problema que aquele time teve. Copiada sem o problema, sobra o custo: alguém mantém, alguém aprende, o agente lê tudo toda vez. Três perguntas filtram:

1. Que problema isto resolve, e nós já o tivemos (ou é certo que vamos ter)?
2. Qual das três propriedades melhora?
3. Quem cuida disso no mês que vem: uma máquina ou uma pessoa? Se for pessoa, quem?

Sem resposta para a primeira, fica de fora.

**Mostre:** o openstatus, um produto aberto tocado quase por uma dupla: as duas pessoas que mais contribuíram têm mais de mil commits cada, e a terceira, 34 (em dezembro de 2026).

| O que há lá | Que problema responde | Para cinco pessoas, hoje |
|---|---|---|
| um comando só, `pnpm verify`, igual ao da CI | "na minha máquina passa" | **copie** (1.4) |
| `AGENTS.md` de 2 KB, só com o que nenhuma conferência conta | o agente repetir erro de convenção | **copie a ideia** (1.5) |
| 27 pacotes no mesmo repositório | muitos aplicativos usando as mesmas peças | **não**: vocês têm um ou dois |
| uma bancada que mede se cada instrução ao agente ajuda | dezenas de KB de instrução sem ninguém saber o que servia | **não**: corte e pronto |
| não há `CODEOWNERS` nem modelo de PR | nenhum: são dois, e sabem quem revisa | a ausência também é uma decisão |

O inverso também acontece. O projeto inicial oficial de SaaS em Next.js, o `saas-starter`, tem pastas que se leem em um minuto e não tem teste, linter nem CI. Não é descuido: é um ponto de partida, e quem parte dele precisa saber o que falta para um time.

**Onde confunde:** "se eles fazem, é boa prática". Boa prática é uma resposta; falta conferir se a pergunta é a sua.

**Se ele travar:** peça a peça que ele mais quer copiar e a última vez em que a falta dela causou estrago. Sem um caso, ela vai para a coluna "depois".

**Para ir mais fundo:** o GitHub reconhece alguns arquivos pelo lugar e pelo nome, como `SECURITY.md`, `CONTRIBUTING.md` e os modelos de PR e de issue, em `.github/`, na raiz ou em `docs/`. Isso ajuda a achar, e não obriga a ter: a maioria é pensada para projeto aberto, que recebe desconhecidos.

### nota-e-lacuna

**Comece por:** "de 0 a 5, quanto vale o seu projeto em cada uma das três propriedades?". Depois de cada número, a pergunta é sempre a mesma: o que você viu que sustenta essa nota?

**A ideia:** a nota não é para saber se ele é bom; serve para ordenar o trabalho e para comparar com ela mesma daqui a três meses. Sem prova, o número é humor. Uma âncora ajuda: **0**, só quem fez consegue; **3**, uma pessoa do time consegue, perguntando; **5**, um estranho consegue, sem perguntar.

Depois vem a decisão de verdade: **o que arrumar primeiro**. Não é o que incomoda o olho. Ordene pelo estrago e pela frequência:

1. O que **para o time** se uma pessoa sumir amanhã (publicar, conta, dado).
2. O que atrapalha **toda semana** (o arquivo em que todos se esbarram, a conferência feita à mão).
3. O resto, que pode esperar e talvez nunca precise.

**Mostre:** a nota da Farol.

```
Sem defeito: 1         não há teste; o script "test" é enfeite
Fácil de entender: 2   as páginas se leem bem; as regras estão todas em utils.js
Pronto para mudar: 1   só uma pessoa publica; dois lockfiles, ninguém sabe qual vale

1ª lacuna   escrever e testar como se publica      (para o time se o Caio faltar)
2ª          um comando que confere                 (toda mudança passa por isso)
3ª          tirar a regra de nota do utils.js      (3 pessoas no mesmo arquivo)
fica        a lista de 397 linhas; a pasta misc/   (ninguém tropeça nelas)
```

A terceira lacuna é a mais visível e a mais gostosa de arrumar. É por isso que quase todo mundo começa por ela.

**Onde confunde:** tratar a lista como dívida a pagar inteira. O que ficou de fora, com motivo escrito, é decisão tomada.

**Se ele travar:** uma pergunta só: "se você viajar amanhã por três semanas, qual é a primeira coisa que alguém vai te perguntar?". A resposta é a primeira lacuna.

### Agora, depois, exagero

| Agora, com cinco pessoas | Quando crescer | Exagero |
|---|---|---|
| README que diz o que é e como roda | documento de boas-vindas por função | site de documentação interno |
| um lockfile, a versão do Node escrita, um comando que confere | conferências separadas por sistema | ferramenta que dá nota de qualidade ao código |
| duas pessoas capazes de publicar | dono por área, com revisão obrigatória | comitê para aprovar mudança |
| rodar o raio-x ao entrar num projeto e a cada três meses | acompanhar o arquivo que mais muda mês a mês | painel com o raio-x ao vivo |

Sinal de que passou para a segunda coluna: chega alguém que ninguém do time conhecia antes, ou duas pessoas mudam a mesma coisa sem saber uma da outra.

## Marcos

`node .claude/scripts/trilha.js milestone 1.1 <id>`:

- `baratear-a-mudanca`: ele explica organização pelo custo de mudar, com as três propriedades, e sabe quando não vale a pena. *Conceito:* com o agente escrevendo dez vezes mais rápido, o time entrega dez vezes mais? O que segura? Caça quem acha que o gargalo é escrever, e quem acha que organizar é estética.
- `alem-da-pasta`: ele lista as partes da codebase que não estão no código e onde cada uma mora no projeto dele. *Previsão, antes:* a pergunta do zip. Caça quem responde só "o `.env`" e esquece conta, dado e o que uma pessoa sabe de cor.
- `ler-por-fora`: ele usa as cinco perguntas com prova e cruza tamanho com mudança. *Aplicação:* um arquivo de 2.000 linhas com traduções, um commit por mês; outro de 300, tocado em metade dos commits por quatro pessoas. Qual ele olha primeiro, e o que mais precisa saber? Caça quem decide pelo número de linhas.
- `o-que-nao-copiar`: ele recusa pelo menos uma peça de um projeto admirado, com motivo, e diz o sinal que o faria voltar atrás. Caça quem responde "não preciso agora" sem dizer quando precisaria.
- `nota-e-lacuna`: a **decisão**. Ele dá as três notas com prova, escolhe a primeira lacuna e defende a ordem. Pergunte por que não começou pela mais visível, e o que o faria trocar a primeira pela segunda. Caça quem começa pelo que é feio, e não pelo que para o time. Se ainda não rodou o raio-x, a nota sai de memória aqui e é corrigida no laboratório: a diferença entre as duas vale ouro.

## Caso real

OpenSSL, 2014. A biblioteca que protegia boa parte da internet teve em abril daquele ano a falha Heartbleed. Em junho, o projeto publicou um plano com os problemas que admitia ter: falta de revisão de código, estilo inconsistente, documentação ruim, nenhum ciclo regular de versões. Nenhum deles é uma falha de segurança; são quatro itens desta aula. Um estudo publicado em 2020 mediu o depois. O guia de estilo saiu em janeiro de 2015 e o código inteiro foi reformatado em fevereiro: a medida de inconsistência caiu de 57 para 4. O projeto tinha tido 51 autores antes da falha e teve 554 entre ela e o fim de 2019. Das 91 vulnerabilidades encontradas de 2014 a 2016, só cinco estavam em código escrito depois dela.

Conte depois do marco `baratear-a-mudanca` ou no fim. O cuidado honesto: o estudo compara antes e depois, e naquele período também entrou dinheiro: um fundo criado por causa da falha pagou desenvolvedores em tempo integral. Organização não explica tudo. O que o caso mostra é mais simples: a primeira coisa que um projeto em crise escreveu na lista foi revisão, estilo, documentação e ritmo, e não "código melhor".

## Laboratório

**Objetivo:** olhar três projetos com as mesmas cinco perguntas (a Farol, um aberto e o dele) e sair com a nota e a primeira lacuna por escrito. **Tempo:** 35 a 40 minutos. Tudo roda da pasta da oficina.

```
node ../codebase/oficina-kit/kit.mjs preparar 1.1
```

Isso cria `labs/1.1/` com `LEIA.md`, o `raio-x.mjs`, o `farol-site/` e o `relatorio.md`, onde ele escreve. Passos:

1. **Prever.** Duas linhas no `relatorio.md`: o que mais dá trabalho na Farol e o que falta no projeto dele. *Esperado:* escrito antes de rodar qualquer coisa.
2. **A Farol.** `node labs/1.1/raio-x.mjs labs/1.1/farol-site`. *Esperado:* `21 arquivos`, `34 commits de 4 pessoas`, e as duas listas com primeiros lugares diferentes. Se aparecer "não achei a pasta", a janela não está na pasta da oficina.
3. **Um aberto.** `git clone https://github.com/epicweb-dev/epic-stack labs/1.1/aberto` e o mesmo raio-x. *Esperado:* quase tudo com `tem`, 50 arquivos de decisões, e `FALTA` em regras para agentes e donos por pasta. Em dezembro de 2026 eram 377 arquivos; hoje pode ser outro número. É só leitura: nada de `npm install` lá. Se o clone for bloqueado, o zip do site serve, sem a parte do histórico; o `README.md` precisa ficar direto em `labs/1.1/aberto/`.
4. **O dele.** O mesmo comando, com o caminho do projeto entre aspas. Depois a tabela, a nota e a decisão. *Esperado:* pelo menos uma surpresa. Se a pasta não usa Git, o raio-x avisa e mostra o resto. Ele nunca imprime nome de pessoa nem valor de variável.
5. **O modelo e o guia**, abaixo.

O Claude da oficina pode rodar, procurar e juntar as provas. A previsão, as notas e a ordem das lacunas são dele: se vierem com cara de texto de agente, pergunte o que ele viu para dar aquele número.

Ele confere com `node ../codebase/oficina-kit/kit.mjs conferir 1.1`.

**Conferido se:** a saída é esta.

```
ok     previsão escrita antes de rodar
ok     Farol: o que o raio-x mostrou
ok     Farol: cinco respostas com prova
ok     projeto aberto: cinco respostas com prova
ok     meu projeto: cinco respostas com prova
ok     a nota do meu projeto, com motivo
ok     a decisão: o que arrumar, o que não copiar
ok     modelo: repositório próprio, com os três arquivos commitados
ok     guia: checklist.md

1.1: passa (9 de 9)
```

A conferência abre os caminhos que ele deu como prova, vê se existem e, no projeto aberto, pede pelo menos três lugares diferentes. Se a nota é justa, quem julga é você: peça a primeira lacuna, o motivo e o que ele recusou copiar.

**O que entra no modelo e no guia.** Em `modelo/`: um repositório próprio (`git init -b main modelo`), com `README.md` de duas frases, `package.json` com `"private": true`, que impede publicar o pacote por engano, e `.gitignore` que barra `node_modules` e `.env` e deixa passar o `.env.example`. O `git init` é obrigatório: a oficina fica dentro da pasta de outro repositório, e sem um `.git` próprio os comandos dele cairiam no de cima. Em `guia/checklist.md`: as cinco perguntas, cada uma com o lugar onde ele olha.

**Em dupla:** cada um faz o raio-x do projeto do outro, sem perguntar nada por dez minutos, e dá a nota. Depois comparam com a nota do dono. Onde o estranho deu menos, quase sempre há algo que o dono sabe de cor e não está em lugar nenhum: é a lista de lacunas, de graça.

## Para fixar

No fim, ele deveria conseguir dizer, sem olhar:

- Organizar é baratear a próxima mudança; escrever é a parte barata, e o agente a deixou mais barata ainda.
- A codebase é tudo de que a próxima mudança depende, inclusive conta, dado e o que só uma pessoa sabe.
- Eu olho primeiro o que muda muito, é grande e muda por motivos diferentes, e não o que é só comprido.
- De um projeto admirado eu copio a resposta só quando o problema também é meu.
- A primeira lacuna do meu projeto é ___, porque se ___ acontecer, o time para.

Próxima: 1.2, Pastas e arquivos. Gancho: o `utils.js` da Farol recebeu 21 dos 34 commits; agora é a hora de abrir um arquivo desses e decidir onde cortar.
