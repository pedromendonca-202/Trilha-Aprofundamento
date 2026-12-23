---
name: aula-2-4
description: Aula 2.4, Distribuir quando se paga, microsserviços e eventos. O aluno diz qual força justifica separar um pedaço do sistema e quanto isso custa em falha e em tempo, sabe extrair aos poucos, distingue os quatro sentidos de "evento" e decide quem coordena um fluxo que atravessa partes. Carregue apenas quando o estado indicar esta aula.
user-invocable: false
---

# Aula 2.4: Distribuir quando se paga: microsserviços e eventos

**Goal:** o aluno decide se um pedaço do sistema dele deve virar serviço separado, citando a força que pede isso e o custo que vem junto. E, quando alguém disser "vamos usar eventos", ele pergunta "em qual sentido?" e sabe o que cada resposta traz.

Contexto para discorrer, do seu jeito: a rede Bem Viver manda um questionário técnico, e a pergunta 14 é: "a solução usa arquitetura de microsserviços orientada a eventos?". Rafa quer responder que sim, e passa o fim de semana desenhando cinco serviços. Lúcia faz uma pergunta só: "que problema nosso isso resolve?". Ele não acha nenhum. Mas acha que pega mal responder que não.

A aula é para ele poder responder que não, com motivo, e também para reconhecer o dia em que a resposta passa a ser sim. As duas ideias do título são boas e têm preço, e quase sempre são compradas pelo nome. O fio é uma conta: o que esta separação me dá, e o que ela me cobra em toda requisição, para sempre?

Na 2.3, o Agendê ficou num programa só, dividido por dentro. Fica para depois: a técnica de não duplicar e não perder mensagem (5.2 e 5.3), o contrato do evento (3.2), tentar de novo e desistir na hora certa (5.1).

## Antes de começar

- **Quantum** (2.1): o pedaço que se publica e funciona sozinho. Se dois programas dividem o banco ou um espera o outro, são um só.
- **Monólito distribuído** (2.1): serviços separados que só mudam e só funcionam juntos.
- **Bounded context** (2.2): a fronteira onde um modelo vale. É candidata a serviço, e não é um serviço.
- **p95:** o tempo que 95 de cada 100 pedidos não passam. Mede a experiência ruim que ainda é comum.

## Como explicar

### imposto-dos-microsservicos

**Comece por:** a pergunta de previsão do marco. É conta de cabeça, e o resultado surpreende.

**A ideia:** **microsserviço** é um serviço pequeno, dono dos próprios dados, que um time publica sozinho, sem combinar com ninguém. Leia de novo a última parte: é nela que está o maior ganho. Antes de tudo, microsserviço resolve um problema de **organização**: muita gente se atrapalhando no mesmo código.

São quatro as forças que justificam separar:

1. **Time.** Grupos diferentes precisam publicar em ritmos diferentes, e um espera o outro.
2. **Escala.** Um pedaço precisa de muito mais máquina, ou de máquina diferente.
3. **Isolamento de falha.** Um pedaço instável não pode derrubar os outros.
4. **Exigência própria.** Outra linguagem, ou dados que por lei ou contrato ficam à parte.

O preço se chama **imposto** porque é cobrado de tudo, inclusive do que não ganhou nada. A chamada de função vira viagem: demora, falha, e pode falhar depois de ter funcionado. A transação que cobria dois módulos acaba. Um erro passa a ter a pista espalhada em cinco registros. E cada mudança de contrato precisa conviver com a versão velha do outro lado.

**Mostre:** marcar uma consulta passa por cinco módulos. O mesmo código, em um programa e em cinco que se chamam pela rede. Cada programa falha em 1 de cada 100 pedidos e engasga 150 ms em 3 de cada 100. Medido no laboratório desta aula:

| 1.000 consultas pedidas | Um programa | Cinco serviços |
|---|---|---|
| saltos de rede por pedido | 0 | 3,9 |
| pedidos que deram certo | 99,3% | 95,6% |
| p50 (o pedido típico) | 7 ms | 9 ms |
| p95 | 15 ms | 166 ms |

A conta do sucesso: para o pedido dar certo, os cinco têm de acertar. 0,99 × 0,99 × 0,99 × 0,99 × 0,99 = 0,951. De cada programa, só 1% de falha; do conjunto, quase 5%. O p50 engana: o pedido típico continua ótimo. O engasgo raro é que ficou comum, porque agora há cinco chances de topar com ele.

**Onde confunde:** "separei, então a falha ficou isolada". Só se quem chama conseguir **seguir sem a resposta**. Cinco serviços em série, um esperando o outro, falham mais do que um só. O que isola é não esperar, e isso se consegue também dentro de um programa: o resumo da IA pode ir para a fila sem sair do monólito.

**Se ele travar:** uma corrente de cinco elos. Trocar um cabo por uma corrente não a deixa mais forte porque cada elo é separado.

**Para ir mais fundo:** existe um meio do caminho mais comum do que se conta: poucos serviços, grandes, às vezes ainda com o mesmo banco. O nome é *service-based*. Para um time que cresceu e ainda conversa numa sala, costuma bastar. A regra do Fowler é seca: nem pense em microsserviços, a não ser que o sistema seja complexo demais para se cuidar como monólito.

### decomposicao-incremental

**Comece por:** "decidiram separar o módulo de IA. O que você faz na segunda-feira?". A resposta errada mais comum é "crio o repositório novo e reescrevo".

**A ideia:** troca-se uma peça de cada vez, com o sistema no ar. O nome é **strangler fig**, a figueira que cresce em volta de uma árvore até tomar o lugar dela. Uma fachada recebe todos os pedidos e decide, rota por rota, quem atende: o antigo ou o novo. A cada passo dá para parar, e dá para voltar.

Quando o que se troca está no meio do código, e não numa rota, usa-se a prima dela, *branch by abstraction*: cria-se uma interface em volta da peça antiga, faz-se todos usarem a interface, escreve-se a nova por trás dela, e um interruptor escolhe.

**Mostre:** tirar a `ia` do Agendê.

```
0. A fronteira existe no monólito: todos chamam ia/index.ts, e ninguém lê as tabelas dela.   (2.3)
1. A espera acaba antes da mudança: "resumir" vai para a fila, ainda no mesmo programa.
2. O serviço novo sobe e recebe uma cópia dos pedidos. A resposta dele é comparada, e não usada.
3. ia/index.ts manda 5% dos pedidos para o novo. Depois 50%, depois todos. O interruptor volta em segundos.
4. As tabelas da ia mudam para o banco dela.
5. O código antigo é apagado. Só aqui acabou.
```

Conte com ele quantos passos acontecem **antes** de existir um serviço novo: os dois primeiros. E são eles que resolvem a maior parte do problema. É comum chegar ao fim do 1, ver que a dor passou e parar.

**Onde confunde:** a parte difícil não é o código, é o **banco**. Serviço separado lendo a tabela do antigo é o pior dos mundos: paga a rede e continua preso à migration do outro. Se o passo 4 não vai acontecer, é melhor não começar o 2.

**Se ele travar:** reformar a casa morando nela: um cômodo por vez, com a cozinha funcionando.

**Para ir mais fundo:** no passo 4 some o que o banco fazia de graça: a consulta que juntava as duas tabelas e a transação que cobria as duas. Escreva antes o que vai ficar no lugar de cada uma. No passo 2, cuidado com o que tem efeito: comparar respostas é seguro, e mandar duas mensagens à paciente, não. Fachada esquecida vira peça permanente e um ponto único de falha.

### significados-de-evento

**Comece por:** Rafa diz "vamos usar eventos". Lúcia entende uma coisa, o agente faz outra. Peça que ele diga o que entendeu.

**A ideia:** primeiro, três palavras que se misturam. **Mensagem** é o envelope, qualquer coisa que uma parte manda para outra. **Comando** é um pedido, com destinatário: `EnviarLembrete`. **Evento** é um fato que já aconteceu, sem destinatário: `ConsultaMarcada`. Quem publica não sabe quem ouve.

Mesmo só com eventos, Martin Fowler separou quatro coisas diferentes que as pessoas chamam pelo mesmo nome. A primeira parte da resposta a "vamos usar eventos" é dizer qual.

**Mostre:**

| Sentido | O que se manda, ou se guarda | O que dá | O que cobra |
|---|---|---|---|
| **1. Notificação** | `{ tipo: 'ConsultaMarcada', id: 'c1' }` | quem publica não conhece quem ouve | quem ouve pergunta de volta, e o fluxo inteiro não está escrito em lugar nenhum |
| **2. Evento que leva os dados** (*event-carried state transfer*) | `{ tipo: 'ConsultaMarcada', id: 'c1', inicio: '...', valor: 18000 }` | quem ouve não pergunta: funciona com o outro fora do ar | cópias dos dados, atrasadas por um tempo |
| **3. Event sourcing** | não se guarda o saldo, guarda-se cada fato: `+10, -1, -1` | história completa, e refazer o estado de qualquer dia | mudar a forma de um evento antigo é difícil; tudo fica mais trabalhoso |
| **4. CQRS** | um modelo para gravar e outro para ler | leitura feita sob medida | dois modelos em dia, para sempre |

Os dois primeiros são jeitos de **conversar** entre partes. O terceiro é um jeito de **guardar**. O quarto nem precisa de evento. Dá para ter qualquer um sem os outros.

Para um time pequeno, a escolha comum é entre o 1 e o 2: o evento leva só o identificador, ou leva o que quem ouve precisa? Se quem ouve sempre pergunta de volta, leve os dados. Se os dados são sensíveis ou mudam muito, leve só o identificador: cada cópia de dado de saúde é mais um lugar para proteger e para apagar.

**Onde confunde:** o comando disfarçado de evento. `LembretePrecisaSerEnviado` sai como aviso, sem destinatário, e é uma ordem: quem publicou espera que alguém faça, e, se ninguém fizer, há um defeito. Se você espera um resultado, mande um comando, com dono.

**Se ele travar:** "fulano se mudou" é um evento. "Mude o endereço do fulano no cadastro" é um comando. O cartão de mudança que já traz o endereço novo é o segundo sentido.

**Para ir mais fundo:** o CQRS e o event sourcing quase nunca se pagam num sistema deste tamanho; Fowler escreve que, para a maioria dos sistemas, o CQRS soma uma complexidade arriscada. O pedaço útil sai barato: uma tabela `resumo_do_mes`, atualizada de noite, já é um modelo de leitura separado, sem o nome. E um registro de auditoria (quem mudou o quê, e quando) dá boa parte do que se espera do event sourcing. Quando eventos passam entre empresas, há um envelope padrão, o **CloudEvents**, com quatro campos obrigatórios: `id`, `source`, `specversion` e `type`. O par `source` e `id` repetido quer dizer que é o mesmo evento de novo.

### coreografia-x-orquestracao

**Comece por:** "uma consulta foi marcada; daí cobra o sinal, manda a confirmação, avisa a profissional. Onde, no código, está escrito que essas três coisas acontecem?".

**A ideia:** quando um fluxo passa por várias partes, alguém tem de saber a ordem. Há dois jeitos.

- **Orquestração:** uma parte conhece o fluxo e manda em cada passo. Lê-se o fluxo num arquivo. O preço é que ela conhece todo mundo, e se ela para, o fluxo para.
- **Coreografia:** ninguém manda. Cada parte ouve um evento, faz o seu e publica outro. Acrescentar um ouvinte não mexe em ninguém. O preço é que o fluxo não está escrito em lugar nenhum.

**Mostre:**

```
Orquestração                               Coreografia

marcarConsulta()                           agenda       publica ConsultaMarcada
  1. cobranca.cobrarSinal()                cobranca     ouve ConsultaMarcada → publica SinalPago
  2. atendimento.confirmar()               atendimento  ouve SinalPago       → manda a confirmação
  3. agenda.avisarProfissional()           agenda       ouve SinalPago       → avisa a profissional

O sinal foi recusado. E agora?
  um `if` no passo 1: libera o horário     quem ouve SinalRecusado? Alguém lembrou de escrever isso?
```

A última linha decide a maioria dos casos. Se o fluxo tem **ordem, prazo ou desfazer**, orquestre: a pessoa que investigar o problema às onze da noite precisa de um lugar para ler. Se são **reações independentes**, que podem falhar sem mudar o resultado (atualizar o relatório, avisar o marketing), coreografe.

Os dois convivem: marcar, cobrar e confirmar, orquestrado; no fim, um `ConsultaConfirmada` para quem quiser ouvir.

**Onde confunde:** achar que coreografia é "mais desacoplada", portanto melhor. O conhecimento do fluxo não sumiu, ele se espalhou. É acoplamento funcional sem `import` (2.1).

**Se ele travar:** a orquestra tem maestro; no balé, cada um sabe a própria entrada pela deixa do outro. Pergunte o que acontece no balé quando alguém falta.

**Para ir mais fundo:** em qualquer dos dois, a mesma mensagem pode chegar duas vezes e fora de ordem, e o sistema passa um tempo com partes que discordam, a **consistência eventual**. A tela precisa saber dizer "confirmando". Se escolher coreografia, escreva a tabela "evento, quem publica, quem ouve, o que faz se falhar": é o único lugar em que o fluxo existe. Fluxo orquestrado que dura dias, com espera no meio, pede execução durável (5.3).

### tabela-de-estilos

**Comece por:** volte à pergunta 14 do questionário. "O que a Bem Viver quer saber de verdade?" Quer saber se o sistema aguenta 40 clínicas e se um problema de uma derruba as outras.

**A ideia:** estilo se escolhe pelas características que o sistema precisa ter (1.2), e não pelo que está na moda. Nenhum estilo é melhor em tudo. A tabela ajuda a ver o que se está comprando.

**Mostre:** leia por linha. É a nossa avaliação para um sistema como o Agendê, e não uma medida.

| | Monólito modular | Com fila e worker | Poucos serviços | Microsserviços | Eventos no centro |
|---|---|---|---|---|---|
| simplicidade | alta | boa | média | baixa | baixa |
| custo para um time pequeno | baixo | baixo | médio | alto | alto |
| times publicando sozinhos | ruim | ruim | bom | ótimo | bom |
| escalar só um pedaço | ruim | bom para o trabalho longo | bom | ótimo | ótimo |
| uma falha não derrubar o resto | ruim | média | boa, se não esperar | boa, se não esperar | boa |
| entender o que aconteceu às 23h | fácil | bom | médio | difícil | difícil |

O caminho comum anda da esquerda para a direita, **uma coluna por vez, puxado por uma linha que dói**. Quem não sabe dizer qual linha dói não tem motivo para andar.

**Onde confunde:** dois retratos de distribuição sem ganho. Um é o **serviço central** por onde tudo passa: usuários, permissões, configuração. Ele é pequeno e bem-feito, e todos dependem dele em toda requisição; caiu, caiu tudo. O outro é o sistema em pedacinhos demais, vinte funções que se chamam, cada passo com seu armazenamento.

**Se ele travar:** peça as três últimas dores reais do sistema dele. Procure cada uma na tabela. Se nenhuma está lá, a resposta é "não mexer no estilo".

**Para ir mais fundo:** o caso do Prime Video, da 1.2, é este imposto visto por dentro: a conta caiu mais de 90% quando as partes voltaram a morar no mesmo processo, porque o caro era a ligação entre elas. Quando citarem o caso para ele, a ressalva: era uma ferramenta de um time, e não o Prime Video inteiro.

### Agora, depois, exagero

| | |
|---|---|
| **Agora** (1 a 5 pessoas) | um programa, com fila; eventos dentro do mesmo banco, para reações independentes; a resposta "não, e estes são os sinais que mudariam isso" |
| **Depois** | tirar um pedaço, com uma força medida: outro time, outra máquina, outra exigência |
| **Exagero** | um serviço por módulo; event sourcing para um cadastro; um *broker* de mensagens próprio para dez eventos por minuto |

## Marcos

`node .claude/scripts/trilha.js milestone 2.4 <id>`:

- `imposto-dos-microsservicos`: ele cita as quatro forças e o imposto, e faz a conta da falha em série. *Previsão, antes:* um pedido passa por cinco serviços, um esperando o outro, e cada um acerta 99 de cada 100 vezes. De 1.000 pedidos, quantos dão certo? E o p95, muda? Caça quem responde 990, e quem acha que separar já isola.
- `decomposicao-incremental`: ele descreve a extração aos poucos, com volta em cada passo, e sabe que o banco é a parte difícil. Caça quem começa pelo repositório novo.
- `significados-de-evento`: ele separa comando de evento e diz qual dos quatro sentidos está em jogo. *Conceito:* o contador da rede pediu "um sistema com eventos", porque precisa saber quem alterou cada fatura e quando. Qual sentido ele descreveu, e do que ele precisa? Caça quem sai montando event sourcing: a descrição lembra o terceiro sentido, e um registro de auditoria atende.
- `coreografia-x-orquestracao`: ele escolhe pela presença de ordem, prazo ou desfazer. *Aplicação:* uma loja de móveis sob medida: o pedido aprovado gera a cobrança da entrada, a compra da madeira e o agendamento da montagem; se a entrada não for paga em três dias, tudo se desfaz. À parte, o marketing quer saber de cada venda. Quem coordena o quê? Caça quem põe tudo em eventos, e quem põe o marketing dentro do orquestrador.
- `tabela-de-estilos`: ele responde à pergunta 14 com o que o sistema dele precisa, e diz qual linha da tabela dói hoje, se alguma dói.

## Caso real

**Cloudflare, 12/09/2025.** Um defeito no painel web fazia a página repetir, sem necessidade, a mesma chamada a um serviço interno, o Tenant Service. Era um `useEffect` do React com um objeto recriado a cada atualização da tela na lista de dependências: o React achava que algo tinha mudado e chamava de novo. A enxurrada coincidiu com a publicação de uma versão nova do serviço, e ele não aguentou.

O Tenant Service participa da **autorização** das APIs. Sem ele, não dava para decidir quem podia o quê, e as outras APIs, que estavam boas, passaram a responder erro. Deram mais recursos, e a API voltou a 98%. Tentaram um conserto rápido, que piorou, e desfizeram. Quando reiniciaram o serviço, todos os painéis abertos tentaram entrar de novo no mesmo instante e o derrubaram outra vez. O tráfego dos sites dos clientes não foi afetado: a falha ficou no plano de controle, que é onde se configura, separado do que entrega as páginas.

Conte depois de `tabela-de-estilos` e faça duas perguntas. Quantos serviços caíram porque um caiu? E por que os sites dos clientes não caíram? A primeira é o serviço central. A segunda é o que separar compra, quando de fato ninguém espera por ninguém. Entre as correções deles: voltar a versão sozinho quando ela dá erro, mais folga para o serviço e um atraso sorteado antes de cada nova tentativa.

## Fluência

No caderno, um ADR em `caderno/adr/`, com o próximo número da sequência (por exemplo, `0003-separar-ou-nao.md`), de 20 a 30 minutos. A decisão: há algum pedaço do sistema-âncora que deveria virar serviço separado? "Não" é uma resposta tão boa quanto "sim". O formato é o da 1.4: contexto, opções consideradas (ao menos "ficar como está" e uma separação concreta), decisão, consequências. O agente pode levantar dados: quais módulos mudam mais, qual consome mais, o que já caiu. A decisão e o sinal são dele.

**Passa se:** o ADR usa ao menos duas das forças (time, escala, isolamento de falha, exigência própria), dizendo se cada uma existe hoje no sistema dele; traz ao menos dois custos concretos ("a transação que hoje cobre consulta e pacote deixa de existir", e não "mais complexidade"); e, se decidir não separar, diz qual sinal observável mudaria a decisão.

## Laboratório

Opcional, na oficina, de 25 a 35 minutos. É a tabela do primeiro marco, medida na máquina dele: o mesmo pedido em um programa e em cinco, com processos e rede de verdade. Da pasta `oficina-arquitetura`:

```
node ../arquitetura/oficina-kit/kit.mjs preparar 2.4
```

O `LEIA.md` da pasta `labs/2.4` tem cada passo:

1. **Prever**, em `decisao.md`, quantas de 1.000 consultas dão certo com cinco programas que falham 1% cada.
2. **Medir** as duas divisões. *Esperado:* 99,3% e 95,6% de sucesso. Acertos e saltos saem iguais em qualquer máquina, porque o sorteio tem semente; o p95 varia.
3. **Derrubar a IA** no programa único: `node medir.mjs uma-peca --fora ia`. *Esperado:* 0,0% de sucesso. Juntar não resolve o problema de esperar por quem caiu.
4. **Desenhar a divisão dele**, em `divisao.mjs`: só a IA tem motivo para sair, e nem ela nem o WhatsApp podem impedir uma consulta de ser marcada. *Esperado:* nenhum salto antes da resposta, uns 99% de sucesso mesmo com a IA fora, e quase 1.000 resumos anotados para refazer.
5. **Decidir**, em `decisao.md`, com a força e o sinal.

No fim, `node ../arquitetura/oficina-kit/kit.mjs conferir 2.4`, e ele cola o resultado aqui. Uma solução pela metade, com a IA separada mas ainda na frente da resposta, aparece assim:

```
ok     A IA mora num programa só dela, e mais ninguém foi separado
FALTA  Ninguém espera pela rede para marcar uma consulta
FALTA  Com a IA fora do ar, a consulta continua sendo marcada
```

Se o p95 sair alto nos dois, a máquina está ocupada: fechar o que puder e medir de novo. Num sistema de verdade, quem conta os saltos é o rastreamento distribuído (OpenTelemetry, com um visualizador como o Jaeger), assunto da 5.5.

## Para fixar

- Separar serve a quatro forças: time, escala, falha isolada e exigência própria. Sem uma delas, só fica o imposto.
- Cinco serviços em série, cada um com 99%, dão 95%. O que isola a falha é não esperar.
- Extraio aos poucos, com volta em cada passo; se não vou separar o banco, não separo o serviço.
- "Evento" pode ser aviso, aviso com dados, jeito de guardar ou modelo de leitura; eu pergunto qual.
- Fluxo com ordem, prazo ou desfazer tem um dono. No meu sistema, o que me faria separar um serviço é ___.

Próxima: 2.5, Ambientes: preview, staging e produção. Gancho: um botão testado no preview cancela 31 consultas de verdade; ele descobre em quem os testes dele podem tocar.
