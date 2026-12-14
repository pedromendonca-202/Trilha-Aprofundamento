---
name: aula-2-1
description: Aula 2.1, Vercel, Supabase e Railway. O aluno escolhe onde cada trabalho roda pela ficha da carga, calcula o preço da distância até o banco, descobre de quem é cada conta e fecha um caminho só até a produção. Carregue apenas quando o estado indicar esta aula.
user-invocable: false
---

# Aula 2.1: Vercel, Supabase e Railway

**Goal:** o aluno decide onde um trabalho roda fazendo quatro perguntas sobre ele, e não pela marca do serviço; explica por que a função fica perto do banco e não da pessoa; diz, de cada conta, quem é o dono e quem mais entra; e reconhece tudo o que chega à produção por fora da `main`.

Contexto para discorrer, do seu jeito: abra com a cena da Farol. Oito da manhã. Os certificados do curso não saíram de madrugada. Téo pergunta no grupo quem entra no Railway. Ana não entra. Caio não entra. Bia entra, e está num avião. Quando ela pousa, três horas e meia depois, descobre que o cartão dela venceu e o serviço parou. Não havia defeito no código, e nenhum teste acusaria aquilo.

O módulo 1 arrumou um repositório por dentro. Um sistema no ar também é feito de contas, regiões, cartões e caminhos de publicação, e quase nada disso aparece na pasta. A aula responde a quatro perguntas, nesta ordem: onde isto roda, a que distância do banco, de quem é a conta e por onde se publica. Ficam para depois: como um sistema fala com o outro (2.2), os acessos do GitHub e a saída de uma pessoa (2.4), migrations em time e o plano para voltar atrás (2.5).

## Antes de começar

- **Preview e produção:** cada branch ganha um endereço próprio de teste; a `main` vai para o endereço de verdade. Ele já usou isso na Vercel.
- **CI que barra o merge** (1.4): a máquina roda `npm run verificar` e não deixa juntar se falhar. Hoje a CI vira parte do caminho até a produção.
- **Guia de operação** (1.5): o documento de "parou, e agora?". Ele pergunta quem faz o quê; o mapa de hoje diz quem *consegue* fazer.

## Como explicar

### onde-roda

**Comece por:** "por que a Farol paga três serviços em vez de um?". Deixe ele tentar. A resposta costuma ser "porque o tutorial usava".

**A ideia:** os três vendem formas diferentes de deixar um programa no ar.

- Na **Vercel**, o seu código vira **função**: dorme, acorda com um pedido, responde e some. Se vierem mil pedidos, acordam várias cópias. Em troca, há um tempo máximo por execução, e nada que ela grave no disco fica.
- No **Railway**, o seu código vira **processo**: liga e fica ligado até alguém desligar, ou roda numa hora marcada até terminar. Pode demorar o quanto precisar. Em troca, você paga enquanto ele está ligado, mesmo parado, e cuida de quando ele cai.
- O **Supabase** não é lugar de rodar o programa. É um **Postgres** com login, arquivos e uma API na frente. É onde os dados moram.

Então não se escolhe pela marca: escreve-se a **ficha da carga** (carga é um trabalho que o computador faz), com quatro perguntas:

| Pergunta | O que ela decide |
|---|---|
| Responde e termina, ou fica ligado? | quem fica ligado não cabe numa função |
| Quanto dura, no pior caso? | se passar do máximo da função, ou divide ou muda de lugar |
| Grava arquivo que precisa existir amanhã? | vai para o armazenamento de arquivos, nunca para a pasta do programa |
| Alguém espera na frente da tela? Então, a que distância está o banco? | é o próximo marco |

**Mostre:** a ficha preenchida de um trabalho da Farol, e onde ela aponta.

```
Carga: certificados em lote
  responde e termina, ou fica ligado?  termina, mas demora
  quanto dura no pior caso?            40 minutos (400 PDFs, um depois do outro)
  grava arquivo que precisa ficar?     sim, 400 PDFs
  alguém espera?                       ninguém, roda de madrugada
→ não cabe numa função do jeito que está. Dois caminhos:
   a) um processo com hora marcada, que faz tudo de uma vez
   b) 400 trabalhos de poucos segundos, um por aluno, cada um numa função
→ em qualquer dos dois, o PDF vai para o armazenamento de arquivos
```

O caminho (b) também é bom. Dividido, se o 317º falhar, refaz-se um; inteiro, refaz-se tudo. Em compensação, alguém precisa guardar a lista do que falta.

**Onde confunde:** "funcionou aqui, gravei na pasta e li de volta". No computador dele a pasta é a mesma ontem e hoje. Numa função, cada cópia tem o seu disco temporário; num processo, o disco nasce de novo a cada publicação. Foi assim que a Farol perdeu os certificados de novembro: ninguém apagou nada, alguém publicou uma versão nova.

**Se ele travar:** a função é um motorista de aplicativo, e o processo é um motorista contratado. Um aparece quando chamam e vai embora; o outro espera na garagem, e você paga a espera. A analogia quebra no limite: o motorista de aplicativo não some no meio da viagem, e a função some.

**Para ir mais fundo:** os números que decidem, lidos em 14/12/2026. Abra a página e confira com ele antes de usar em projeto de verdade.

| | Vercel (função) | Railway (processo) |
|---|---|---|
| Tempo por execução | 300 s no Hobby; até 800 s no Pro; 1.800 s em teste | sem máximo para o processo; um pedido HTTP, até 15 min, ou 5 min se parar de mandar dados |
| Disco | só leitura, mais 500 MB em `/tmp`, que somem com a função | some a cada publicação, salvo o que está num *volume* (um disco que fica) |
| São Paulo | sim (`gru1`) | não; a região mais próxima da lista é a Virgínia |

Volume parece resolver os arquivos, e cobra caro: um por serviço, não convive com duas cópias do processo, e cada publicação causa uma parada curta.

### distancia

**Comece por:** a tela da turma da Farol. A pessoa está em São Paulo, o banco está em São Paulo, e a tela leva três segundos para 12 alunos. Alguém propõe um banco maior. Pergunte o que ele mediria antes.

**A ideia:** ninguém na Farol escolheu onde a função roda. Na Vercel, projeto novo nasce em Washington. Então o pedido sai de São Paulo, vai a Washington, e de lá a função pergunta ao banco, em São Paulo. Cada pergunta e resposta entre as duas cidades leva uns 118 milissegundos, e não há banco mais potente que encurte o caminho: o tempo é da viagem, não do trabalho.

Uma viagem dessas ninguém percebe. O problema é quantas são, e aqui entra a conta da aula:

> espera = viagens em fila × distância

"Em fila" quer dizer que uma só começa depois que a anterior voltou. É o `await` dentro do `for`. Daí saem as duas alavancas, e só duas: encurtar a distância (a região) e diminuir a fila (o código).

A conta também responde à pergunta que quase todo mundo erra: a função fica perto de quem? A pessoa faz **uma** viagem até a função. A função faz **muitas** até o banco. Fica perto quem conversa mais, portanto a função vai para perto do banco, mesmo que isso a afaste da pessoa.

**Mostre:** o código e a medida. Ele prevê cada linha da tabela antes de ver o número.

```ts
for (const matricula of matriculas) {                                             // 12 alunos
  const [aluno] = await banco.consultar('alunos', { id: matricula.aluno })           // espera voltar
  const progresso = await banco.consultar('progresso', { aluno: matricula.aluno })   // espera de novo
}
```

São 3 consultas antes do laço e 2 por aluno: 27 viagens em fila.

| Função | Banco | A tela esperou, mais ou menos |
|---|---|---|
| Washington | São Paulo | 3.300 ms |
| São Paulo | Washington | 3.200 ms |
| Washington | Washington | 170 ms |
| São Paulo | São Paulo | 65 ms |

Pare na terceira linha. A função e o banco estão a milhares de quilômetros da pessoa, e a tela é quase vinte vezes mais rápida que na segunda, em que a função está na cidade dela. Agora a outra alavanca: pedir tudo de uma vez.

```ts
const ids = matriculas.map((m) => m.aluno)
const [alunos, progresso] = await Promise.all([
  banco.consultar('alunos', { id: ids }),
  banco.consultar('progresso', { aluno: ids }),
])
```

Dentro do `Promise.all`, as duas saem juntas e contam como uma viagem. Caiu de 27 para 4, e com 40 alunos continua 4.

**Onde confunde:** "com a região certa já ficou em 65 ms, deixo o laço". Fica, com 12 alunos. A fila cresce com a turma, e a tela que hoje é rápida volta a ser lenta no dia em que entrar a turma grande. O sinal a procurar não é a demora de hoje: é consulta dentro de laço.

**Se ele travar:** ir ao mercado com uma lista de 27 itens e voltar para casa depois de cada um. Morar perto ajuda. Levar a lista inteira ajuda mais.

**Para ir mais fundo:** os 118 ms são a mediana que a Microsoft publica entre as regiões dela em São Paulo e na Virgínia (dados até 30/07/2026); o provedor dele dá outro número, da mesma ordem. Os 10 ms e 2 ms dentro da mesma cidade são valores de exemplo. No Supabase, a região **não muda depois**: trocar é criar outro projeto e migrar. Na Vercel ela é uma linha do `vercel.json`. Por isso se escolhe primeiro a cidade do banco, e a função vai atrás. Como o Railway não tem São Paulo, uma tela que conversa muito com um banco daqui não deveria morar lá; já um trabalho de madrugada pode, porque ninguém espera.

### conta-e-dono

**Comece por:** volte à cena da Bia no avião. Faça uma pergunta por vez sobre o sistema **dele**: se a conta da Vercel for bloqueada hoje, quem consegue abrir um chamado? E a do domínio?

**A ideia:** cada serviço tem uma conta, e a conta tem um dono que pode pagar, convidar e apagar. Num projeto que cresceu sozinho, o dono é quem criou primeiro, com o e-mail que estava aberto. Isso fica invisível enquanto tudo funciona, e o time só descobre no dia ruim. A regra tem três partes:

1. A conta é da empresa: organização, e-mail e cartão da empresa.
2. Cada pessoa entra com o login dela. Senha dividida não tem dono, e não dá para tirar uma pessoa só.
3. Pelo menos duas pessoas conseguem mandar. Não porque alguém vá sair, mas porque alguém viaja.

Isso vira um documento de uma página no repositório, `docs/servicos.md`: para cada serviço, para que serve, de quem é a conta, quem mais entra, quem publica, quanto custa, o que para se cair e o que seria preciso para sair. Entra o **nome** das variáveis, nunca o valor.

**Mostre:** uma seção preenchida com a verdade de hoje. O campo mais útil é o último.

```markdown
## Railway

- Para que serve: gera os certificados de madrugada e escuta os motores
- Conta em nome de: Bia, com o e-mail e o cartão dela
- Segunda pessoa que entra: ninguém
- Custo por mês: US$ 5 (lido em 14/12/2026)
- Se cair ou a conta for bloqueada, para: certificados e avisos. O site continua
- Variáveis (só nomes): DATABASE_URL
- Falta arrumar: passar para uma conta da Farol, com Ana também no comando, até 20/01
```

**Onde confunde:** escrever o mapa como deveria ser. "Conta da empresa" num documento, quando a conta é da Bia, é o documento que mente da 1.5, agora sobre quem tem a chave de casa. Escreve-se o que é, e embaixo o que falta.

**Se ele travar:** peça só uma coisa: abrir o painel de um serviço dele, na tela de membros, e ler os nomes em voz alta.

**Para ir mais fundo:** lidos em 14/12/2026.

| | Onde começa a cobrar | O que pega de surpresa |
|---|---|---|
| Vercel | Pro: US$ 20 por mês, com uma pessoa que publica; cada outra, mais US$ 20; quem só olha é grátis | o plano grátis é só para uso pessoal ou não comercial, e não publica repositório privado de organização. No Pro, com a aprovação automática ligada, quem der push num repositório privado e tiver conta na Vercel vira uma vaga paga, sem confirmação |
| Supabase | Pro: US$ 25 por mês por organização; cada projeto a mais soma o custo da máquina dele | o grátis pausa com uma semana de pouco uso e não tem cópia automática; no Pro a cópia é diária, guardada por 7 dias, e **não inclui os arquivos** |
| Railway | US$ 5 ou US$ 20 por mês, que já valem como uso; sem custo por pessoa | o plano é pequeno, e a conta cresce com o que fica ligado |

Para quatro pessoas que publicam, os planos pagos de entrada dão uns US$ 110 por mês (80 + 25 + 5), antes do uso extra. E há duas contas que todo mapa esquece: o registro do domínio e o e-mail para onde vão os avisos de cobrança.

### uma-linha

**Comece por:** a lista do que foi ao ar na Farol em duas semanas. Caio publicou o site do notebook, com arquivos que ainda não tinham commit. Bia subiu um ramo sem merge. Bia criou uma coluna pelo painel do banco. Pergunte: qual é o código que está no ar agora?

**A ideia:** ninguém sabe responder. Se tudo chega à produção pela `main`, "o que está no ar?" tem uma resposta: o último commit dela. Basta um atalho para essa frase deixar de ser verdade, e daí em diante toda investigação começa pela dúvida. O atalho ainda tem uma segunda vítima, o próximo colega. O conserto que só existe no notebook do Caio é **desfeito pelo próximo merge de outra pessoa**, sem erro nenhum.

Então há uma linha só: branch, PR com preview, verificação verde, merge, produção. O banco anda na mesma linha, com a mudança escrita num arquivo do repositório (*migration*). O que fica proibido é publicar do notebook e mudar a estrutura do banco pelo painel.

**Mostre:**

```
branch ──► PR + preview ──► verificar (CI) ──► merge na main ──► produção
                                                    ▲
      vercel --prod no notebook ──────── não ───────┤   some no próximo merge
      ramo publicado sem merge ───────── não ───────┤   ninguém revisou
      coluna criada no painel do banco ─ não ───────┘   a migration do colega quebra
      voltar versão pelo botão da Vercel: permitido, e avise; é outro commit da própria main
```

Como isso se sustenta: a regra escrita é um pedido. Quem impede é tirar o botão. Com a `main` protegida (2.4), proteger o GitHub **é** proteger a produção, porque o merge publica.

**Onde confunde:** "é só desta vez, está pegando fogo". Na emergência, o caminho curto é voltar a versão anterior, que leva segundos e já passou pela linha. O conserto vem depois, sem pressa. E voltar a versão devolve o código: o dado que entrou nesse meio tempo não volta. Esse pedaço é a 2.5.

**Se ele travar:** "se o notebook do Caio cair no mar, o site do ar continua existindo em algum lugar que o time alcança?".

**Para ir mais fundo:** depois de voltar versão na Vercel, os merges seguintes **param de ir ao ar** até alguém promover uma versão, e as variáveis continuam as daquele build. Quem não sabe disso passa uma tarde achando que a publicação quebrou. No Supabase, a documentação manda nunca mudar o banco remoto direto: o histórico de migrations deixa de bater e a próxima publicação falha. E um bom hábito barato: mostrar o commit numa tela "sobre" ou num endereço de saúde, para saber o que está no ar sem perguntar.

### decisao-de-servicos

**Comece por:** o caso. A Farol quer um resumo semanal: toda sexta às 18h, para cada uma das 30 turmas, ler o progresso, pedir um texto a um modelo de IA e mandar por e-mail à equipe. No teste levou 6 minutos. O banco está em São Paulo.

**A ideia:** nesse caso, três respostas cabem, e por isso a decisão precisa ser escrita. Ele faz a ficha, escolhe, e responde a duas perguntas: o que eu perco com essa escolha, e **que sinal me faria mudar**. Serviço se troca por sinal, e não por novidade: um limite em que você já bateu, uma conta que cresceu mais que o uso, uma exigência de onde o dado mora.

**Mostre:** depois que ele decidir, e não antes, as três lado a lado.

| Opção | A favor | Contra |
|---|---|---|
| função com hora marcada, tudo junto | nenhum serviço novo; 6 minutos cabem no plano pago | o dobro de turmas chega perto do limite, e uma falha no meio refaz tudo |
| função, uma execução por turma | cada uma dura segundos; falhou uma, refaz uma | é preciso guardar quais já foram |
| tarefa com hora marcada no Railway | duração deixa de ser assunto | mais uma conta no mapa, se for a única coisa lá |

**Onde confunde:** "vou deixar tudo num lugar só, é mais simples". Pode ser uma ótima decisão, desde que a ficha passe nas quatro perguntas. Menos contas é uma vantagem de verdade para cinco pessoas; só não vale mais que um trabalho que morre no meio.

**Se ele travar:** tire a IA e o e-mail. Sobra um trabalho que termina, dura 6 minutos, não grava arquivo e ninguém espera. Onde isso cabe?

**Para ir mais fundo:** sair de um serviço é um projeto, e se prepara antes: exportação do banco feita e **restaurada** uma vez, configuração em arquivo do repositório, domínio numa conta sua. Dos três, o Supabase é o que segura mais, porque além do Postgres (que se leva) ficam o login e os arquivos.

### Agora, depois, exagero

| Agora, com cinco pessoas | Quando crescer | Exagero |
|---|---|---|
| contas da empresa, com duas pessoas que mandam em cada uma | login único da empresa em todos os serviços | um time só para cuidar de plataforma |
| função na mesma cidade do banco, nenhuma consulta dentro de laço | cópias de leitura do banco perto de outros públicos | banco em vários continentes por causa de usuários só no Brasil |
| um caminho até a produção, pela `main` | ambiente de homologação com dados próprios | aprovação de três pessoas para publicar |
| `docs/servicos.md`, uma página, revisto a cada três meses | alerta de gasto e de queda por serviço | um catálogo de serviços instalado num servidor |

## Marcos

`node .claude/scripts/trilha.js milestone 2.1 <id>`:

- `onde-roda`: ele escolhe o lugar pela ficha. *Aplicação:* um trabalho fica lendo uma fila o dia inteiro, e cada item leva um segundo; função ou processo? Processo, porque nunca termina; ou função, se a fila puder *chamá-la* a cada item. Caça quem olha só a duração de cada item.
- `distancia`: ele prevê a espera multiplicando viagens em fila por distância. *Previsão, antes da tabela:* a pessoa está em São Paulo e o banco em Washington; onde fica a função? Em Washington. Caça quem a põe perto da pessoa.
- `conta-e-dono`: ele diz, de cada serviço dele, o dono, a segunda pessoa e o que para. *Aplicação:* um sócio propõe um e-mail só, `contato@`, com a senha no cofre, para ninguém ficar de fora. O que melhora e o que piora? Melhora o acesso no dia ruim; piora saber quem fez o quê e tirar uma pessoa. Caça quem acha que login dividido é conta da empresa.
- `uma-linha`: ele sabe que atalho é desfeito pelo próximo merge, e que voltar versão não é atalho. *Previsão:* Caio publicou do notebook na sexta; na segunda, Ana junta um PR que não tem nada a ver. O que acontece com o conserto do Caio? Some.
- `decisao-de-servicos`: ele decidiu o caso do resumo semanal, com a ficha, o que perde e o sinal que o faria mudar. *Para ele defender:* ataque a opção que ele escolheu com a linha "Contra" da tabela. Passa se a defesa usa a ficha. Caça quem justifica por costume ("já uso") sem dizer o que o faria sair.

## Caso real

Railway, 19 de maio de 2026. O Google Cloud suspendeu a conta de produção da própria Railway, numa ação automática e, segundo ela, por engano. Foram cerca de 8 horas de falha. O que estava em máquinas da Railway e na AWS continuou rodando, e mesmo assim saiu do ar: o mapa que dizia onde cada serviço estava dependia de uma peça no Google, e quando a cópia guardada venceu, todas as regiões passaram a responder 404. Conte depois de `conta-e-dono`: o acesso à conta voltou em minutos, e o serviço levou horas. As perguntas para ele: se uma das suas contas for bloqueada hoje, o que para? Há uma cópia do banco fora dela?

## Laboratório

Na oficina, de 30 a 40 minutos. O objetivo é medir a distância, preencher a ficha de três trabalhos e escrever o mapa de contas da Farol. Nenhuma conta de verdade é tocada. Da pasta `oficina-codebase`:

```
node ../codebase/oficina-kit/kit.mjs preparar 2.1
```

O `LEIA.md` da pasta `labs/2.1` tem cada passo. Peça a ele:

1. **Prever e medir.** Ler `src/painel-da-turma.ts`, contar as viagens, escrever a previsão e só então rodar `node labs/2.1/medir.mjs`. *Esperado:* 27 consultas em 27 viagens em fila, e cerca de 3.300 ms. *Se ele previu 3 viagens*, contou consultas no código e não as voltas do laço. Com `--alunos 40` são 83 viagens e perto de 10 segundos.
2. **As duas alavancas.** A região no `vercel.json` e o laço no código. *Esperado:* com as duas, a fila para de crescer com a turma e a espera fica em dezenas de milissegundos. *Se a conferência disser que a tela mudou*, o agrupamento perdeu alguém: quem ainda não concluiu nada, ou quem também faz outro curso. *Se ele pôs um `Promise.all` com duas consultas por aluno*, passa: a fila ficou em 4. Mostre a outra coluna do `medir.mjs`: com 40 alunos são 83 consultas chegando juntas ao banco, e o número de conexões dele tem limite. Pedir a lista numa consulta só resolve as duas coisas.
3. **A ficha.** Preencher `decisoes.json`. O limite de espera é ele quem escolhe. *Se os certificados não passarem*, ele tentou 2.400 segundos numa função ou deixou os PDFs no disco; as duas saídas do primeiro marco valem.
4. **O mapa.** Ler os `achados/`, marcar as publicações fora da linha e preencher os dois documentos. *Se `p-35` aparecer na lista dele*, volte ao marco `uma-linha`: voltar versão não é atalho.

O Claude da oficina pode reescrever a consulta e montar as tabelas. O limite, o lugar de cada carga e o "mudaria se" são decisão dele.

**Conferido se:** `node ../codebase/oficina-kit/kit.mjs conferir 2.1` termina assim:

```
ok     decisoes.json pode ser lido
ok     a tela mostra a mesma coisa que mostrava antes
ok     as viagens não crescem junto com a turma
ok     o limite de espera é seu, e a tela cabe nele com 40 alunos
ok     os certificados cabem onde você os pôs
ok     a escuta dos motores fica num lugar que não a desliga
ok     cada escolha tem o porquê e o que faria mudar
ok     você achou o que foi ao ar fora da linha única
ok     modelo/docs/servicos.md tem os três serviços, sem campo em branco
ok     o dono de cada conta é o que os achados mostram
ok     guia/servicos.md está escrito com as suas palavras
ok     nenhum valor de chave ou senha nos dois documentos

2.1: passa (12 de 12)
```

A conferência vê se cabe e se está preenchido; se é bom, é você quem vê. Pergunte: por que este limite e não o dobro? No "Falta arrumar" do Railway, quem faz e até quando? No `guia/servicos.md`, a última seção fala mesmo do projeto dele?

**O que entra no modelo e no guia:** `modelo/docs/servicos.md`, o mapa da Farol, num commit do `modelo`; e `guia/servicos.md`, com a ficha, a regra das contas, o caminho único e os sinais para trocar, mais uma linha por serviço do projeto dele, por papel e sem nome de pessoa.

**Em dupla:** um sorteia a falha (cartão vencido no Railway, conta da Vercel bloqueada, coluna criada pelo painel) e o outro tem dois minutos, só com o `docs/servicos.md` aberto, para dizer quem age e o que para. O que não estava na página vira uma linha nova.

## Para fixar

No fim, ele deveria conseguir dizer, sem olhar:

- Eu escolho onde roda respondendo a quatro perguntas sobre o trabalho, e o arquivo que precisa existir amanhã nunca fica na pasta do programa.
- A espera é viagens em fila vezes distância; por isso a função mora perto do banco, e consulta dentro de laço é defeito mesmo quando está rápido.
- Cada conta do meu projeto tem dono da empresa e uma segunda pessoa que manda. A que falta arrumar é ___.
- O que está no ar é o último commit da `main`, porque não existe outro caminho.
- Eu trocaria de serviço se ___.

Próxima: 2.2, Como os sistemas conversam. Gancho: ele acabou de ver o site, os certificados e a escuta, cada um num lugar, todos mexendo no mesmo banco. Quando a regra da nota mudar, em quantos deles ela está escrita?
