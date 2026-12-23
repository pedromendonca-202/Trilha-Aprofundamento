---
name: aula-2-1
description: Aula 2.1, Complexidade, acoplamento e coesão. O aluno reconhece os sintomas de um sistema difícil de mudar, classifica o acoplamento entre duas partes por força, distância e volatilidade, desenha módulos de interface pequena e diz quais partes do sistema dele caem e sobem juntas. Carregue apenas quando o estado indicar esta aula.
user-invocable: false
---

# Aula 2.1: Complexidade, acoplamento e coesão

**Goal:** o aluno olha para duas partes do sistema dele e diz o que uma sabe da outra, a que distância estão e quanto isso muda; com isso decide se junta, se separa ou se deixa como está. Sai sabendo desenhar um módulo de interface pequena e apontar o que, no sistema dele, só funciona junto.

Contexto para discorrer, do seu jeito: Rafa recebe um pedido de uma linha. O cancelamento grátis, que ia até 24 horas antes da consulta, passa a ir até 12. Ele acha o número no código, troca, publica, e em dez minutos está pronto. Na quinta, a Clínica Aurora reclama: a tela deixa cancelar, o assistente do WhatsApp diz à paciente que não pode mais, e a cobrança manda a multa mesmo assim. O pedido era de uma linha. O sistema é que não era.

Ninguém errou uma conta. O número 24 estava em cinco lugares, e só um deles tinha cara de regra. Esta aula dá nome ao que aconteceu e uma régua para decidir. O fio é uma pergunta só, feita de cinco jeitos: **se isto mudar, o que mais tem de mudar junto?** Ela serve para uma função, para uma pasta, para dois serviços e para um provedor. Quem constrói com agente precisa dela em dobro: o agente escreve rápido, copia a regra com a mesma facilidade com que a escreve, e quem paga a cópia é a próxima mudança.

Fica para depois: onde cortar o negócio em pedaços (2.2), como uma ferramenta vigia o corte (2.3), quando o pedaço vira serviço (2.4).

## Antes de começar

- **Módulo:** um pedaço do código com um assunto e uma parte pública. No Agendê, `agenda`, `cobranca`, `atendimento` e `ia`. Se ele fez a Codebase 1.2, já viu pastas por assunto e a ideia de módulo fundo; aqui a mesma ideia vira critério de decisão, e vale também entre programas.
- **Interface:** tudo o que alguém precisa saber para usar uma parte sem olhar dentro dela.
- **Salto de rede** (1.1): a chamada que sai de um programa e entra em outro. Demora, e pode falhar.
- **Migration:** o arquivo que muda a forma de uma tabela do banco.

## Como explicar

### complexidade

**Comece por:** a cena do cancelamento. Pergunte em quantos lugares ele acha que o "24 horas" estava. Depois mostre a lista.

**A ideia:** John Ousterhout, professor de Stanford, define complexidade pelo efeito: é o que torna um sistema difícil de entender e de mudar. Não é tamanho. Um sistema grande pode ser fácil de mudar, e um de quinhentas linhas pode ser um horror. O efeito aparece em três sintomas:

1. **Amplificação da mudança.** Um pedido simples obriga a mexer em muitos lugares.
2. **Carga cognitiva.** Para mexer num lugar é preciso ter muita coisa na cabeça ao mesmo tempo.
3. **O que você não sabe que não sabe.** Não dá para descobrir, olhando o código, quais lugares precisam mudar.

O terceiro é o pior. Nos dois primeiros o trabalho é chato, e você sabe que ele existe. No terceiro você termina, os testes passam, e quem descobre é o cliente.

As causas são duas. **Dependência:** um pedaço não pode ser mudado sem o outro. **Obscuridade:** a dependência existe, e nada no código conta isso.

**Mostre:** onde o 24 morava.

| Lugar | Como estava escrito | Rafa achou? |
|---|---|---|
| tela da agenda | `if (horasAte < 24) esconderBotao()` | sim, buscou por "24" |
| rota de cancelar | `if (horasAte < 24) return erro(...)` | sim |
| cobrança da multa, à noite | `const LIMITE_MIN = 1440` | não: está em minutos |
| instrução do assistente de IA | "o cancelamento é grátis até um dia antes" | não: é texto |
| modelo de mensagem do lembrete | "cancele até a véspera" | não: mora no painel do provedor |

Cinco lugares para mudar é o primeiro sintoma. Os três que a busca não acha são o terceiro. O conserto não é buscar melhor, é a regra ter um dono: uma função `podeCancelarSemMulta(consulta)` no módulo `agenda`, que a tela, a rota e a multa chamam; a instrução da IA recebe o prazo como dado, em vez de repetir a frase; e o lembrete diz "veja o prazo no link".

**Onde confunde:** achar que complexidade é código feio ou arquivo grande. Os cinco trechos são limpos. O problema está *entre* eles, e nenhuma leitura de um arquivo só o mostra.

**Se ele travar:** peça a última mudança "de cinco minutos" que levou uma tarde. O que ocupou a tarde: mexer em muitos lugares, entender o que havia ali, ou descobrir um lugar esquecido? Cada resposta é um sintoma.

**Para ir mais fundo:** a complexidade é incremental. Nenhuma cópia isolada estraga o sistema; ela entra em cem decisões razoáveis, e por isso não há um dia em que se possa dizer "foi aqui". Com agente, vale pedir, antes de cada mudança de regra: "liste todos os lugares que assumem esta regra, inclusive em texto, em outra unidade e fora do repositório". A lista é o tamanho verdadeiro da tarefa.

### modulo-profundo

**Comece por:** "para mandar um lembrete de consulta, o que o módulo `agenda` precisa saber sobre WhatsApp?". A resposta ideal é: nada.

**A ideia:** todo módulo cobra um preço e entrega um benefício. O preço é a **interface**: o que se tem de aprender para usar. O benefício é o trabalho que ele faz sem que ninguém precise saber como. **Módulo profundo** é o que entrega muito por uma interface pequena. **Módulo raso** é o que tem quase tanta interface quanto trabalho: quem usa aprende tudo, e não economiza nada.

A interface é maior do que a assinatura da função. Entra nela tudo o que quem chama precisa saber para não errar: a ordem das chamadas, a unidade do número, o que acontece se falhar, o que não pode ser feito duas vezes. Essa parte não aparece no tipo, e é a que mais machuca.

**Mostre:** o WhatsApp tem uma regra chata. Depois que a pessoa escreve, a empresa tem 24 horas para responder com texto livre; fora dessa janela, só pode mandar um modelo de mensagem aprovado antes. Alguém precisa saber disso. Quem?

```ts
// Raso: cada lugar que avisa alguém conhece a janela, o token, o modelo e a ordem.
const token = await tokenDoProvedor()
if (await janelaAberta(pessoa.telefone)) {
  await enviarTexto(token, pessoa.telefone, `Oi, ${pessoa.nome}! Sua consulta é às ${hora}.`)
} else {
  await enviarModelo(token, pessoa.telefone, 'lembrete_v3', [pessoa.nome, hora])
}
await registrarEnvio(pessoa.telefone, 'lembrete')

// Profundo: a mesma coisa, para quem chama.
await avisar(consulta.id, 'lembrete')
```

Conte com ele: no raso são cinco funções, uma regra e uma ordem para aprender, em cada um dos lugares que avisam. No profundo, uma função. A regra das 24 horas não sumiu; ela foi morar num lugar só. Trocar de provedor passa a ser mudar o interior de `avisar`.

**Coesão** é o outro lado: quanto as partes de dentro pertencem juntas. Token, janela, modelo e registro mudam pelos mesmos motivos, e por isso ficam bem na mesma casa. Uma pasta `utils` tem coesão baixa: o que há lá dentro só tem em comum não ter achado lugar.

**Onde confunde:** "função pequena é sempre melhor". Cortar em pedacinhos pode piorar: dez funções de três linhas, que só fazem sentido chamadas em ordem, são dez interfaces para aprender. Corte quando o pedaço puder ser entendido sozinho.

**Se ele travar:** a tomada da parede. Dois furos, e atrás deles uma usina. Ninguém precisa saber de turbina para ligar o abajur. A analogia quebra num ponto: a tomada quase nunca muda, e a sua interface vai mudar; por isso convém que ela seja pequena.

**Para ir mais fundo:** agente de código tende ao raso: cria um arquivo que só repassa a chamada para outro, com mais um nome no meio. O teste é apagar a camada na imaginação. Se quem chama ficaria igual, ela não escondia nada. E o módulo profundo tem um limite: esconder demais também estraga. Se `avisar` falha e quem chamou precisa decidir alguma coisa (avisar por e-mail, por exemplo), a falha faz parte da interface e tem de aparecer.

### tipos-de-acoplamento

**Comece por:** duas perguntas sobre qualquer par de partes. "O que uma precisa saber da outra?" e "se a outra sumir agora, esta continua?". São dois eixos diferentes, e misturá-los é o engano mais comum.

**A ideia:** **acoplamento** é o quanto uma parte depende da outra. Sem nenhum acoplamento não há sistema, há programas soltos; a pergunta útil é de que tipo ele é. O primeiro eixo é o do **conhecimento**. Vlad Khononov o divide em quatro degraus, do mais frouxo ao mais forte:

- **De contrato:** uma sabe só o que a outra prometeu para fora. O dono pode refazer tudo por dentro.
- **De modelo:** as duas usam a mesma representação das coisas, por exemplo a mesma forma de `Consulta`, com os mesmos campos. Mudou o modelo, mudam as duas.
- **Funcional:** as duas implementam pedaços da mesma regra. É o 24 da cena: ninguém importa ninguém, e mesmo assim têm de mudar juntas.
- **Intrusivo**, ou de implementação: uma mexe no que é interno da outra. O caso clássico é o **banco compartilhado**, quando um módulo lê ou escreve direto a tabela de outro.

O segundo eixo é o do **tempo**. Há **acoplamento temporal** quando uma parte só funciona se a outra responder agora. Uma API muito bem desenhada, com contrato limpo, ainda pode ter acoplamento temporal total: se ela cai, você cai.

**Mostre:** o módulo `cobranca` precisa saber quantas consultas a Clínica Aurora fez no mês. Quatro jeitos.

```ts
// 1. Intrusivo: lê a tabela da agenda. Sabe o nome da coluna e o código do estado.
await sql`select count(*) from consultas where clinica_id = ${id} and inicio >= ${mes} and situacao = 3`

// 2. Funcional: recebe as consultas do mês e repete a regra do que conta como "realizada".
consultas.filter((c) => c.fim < agora && !c.cancelada && !c.faltou).length

// 3. De contrato: pergunta, e a agenda decide o que é "realizada".
await agenda.totalRealizadas(id, mes)

// 4. De contrato, sem acoplamento temporal: a agenda avisou a cada consulta, e a cobrança já guarda o total.
await cobranca.totalRecebidoDaAgenda(id, mes)
```

Pergunte o que quebra em cada um quando a agenda cria o estado "remarcada". No 2, a consulta remarcada passa a contar como realizada, em silêncio. O 1 escapa dessa por sorte, e cai na próxima: basta a agenda trocar o código `3` por um nome, ou dividir a tabela. No 3 e no 4, quem muda é só a agenda. Do 3 para o 4 não mudou o conhecimento, mudou o tempo: se a agenda estiver fora do ar na hora de fechar a fatura, o 3 para e o 4 segue. O preço do 4 é que o total pode estar alguns segundos atrasado, e alguém tem de garantir que nenhum aviso se perca (5.2 e 5.3).

**Onde confunde:** "não há `import`, então não há acoplamento". O banco compartilhado e a regra copiada não têm `import` nenhum, e são os mais fortes da lista. A ferramenta que desenha setas de `import` não os vê.

**Se ele travar:** use pessoas. Contrato é ligar para a recepção e perguntar o horário. Intrusivo é entrar na sala e abrir a gaveta. Os dois funcionam hoje; mude o arquivo de gaveta e veja qual para. Temporal é outra coisa: a recepção tem de atender o telefone naquele instante.

**Para ir mais fundo:** há um vocabulário mais fino, a **conascência**: duas partes são conascentes quando mudar uma obriga a mudar a outra para o sistema continuar certo. Ela pode ser de nome, de posição dos argumentos, de significado (o `3` que quer dizer "realizada"), de algoritmo, e, quando só aparece rodando, de ordem ou de tempo. O conselho que vem com ela é prático: transforme a forte em fraca. Trocar o `3` por um nome exportado é passar de significado para nome. Outro par útil: **aferente** é quem depende de mim (se é muita gente, mudo com cuidado), **eferente** é de quem eu dependo (se é muita gente, quebro à toa).

### acoplamento-balanceado

**Comece por:** a pergunta de aplicação do marco pode vir antes da explicação, como desafio. Ou esta: "a função que calcula o horário de fim da consulta sabe tudo sobre a que calcula o de início. Isso é ruim?".

**A ideia:** não. As duas estão no mesmo arquivo, mudam no mesmo commit, e ninguém percebe. Acoplamento forte só dói quando a **distância** é grande. Distância é o que custa mudar as duas juntas: duas funções no mesmo arquivo, dois módulos, dois repositórios, dois serviços, dois times, duas empresas. Cada passo encarece a mudança coordenada.

Falta o terceiro ingrediente, a **volatilidade**: a chance de aquilo mudar. Se nunca muda, a dor nunca chega. A lista de estados do Brasil está copiada em três lugares do Agendê, e não vale uma tarde de ninguém.

Juntando os três:

| Força | Distância | O que é | O que fazer |
|---|---|---|---|
| forte | perto | coesão: um módulo saudável | deixar |
| fraca | longe | baixo acoplamento: boa integração | deixar |
| **forte** | **longe** | cada mudança atravessa fronteira | **aproximar** as partes, ou **enfraquecer** o que uma sabe da outra |
| fraca | perto | coisas sem relação na mesma casa | separar, se incomodar |

E a volatilidade decide se vale agir: as duas últimas linhas só são problema quando aquilo muda. Khononov resume numa conta: há equilíbrio quando força e distância são opostas, **ou** quando a volatilidade é baixa.

Quando a terceira linha acontece entre serviços publicados separadamente, tem nome: **monólito distribuído**. São programas que parecem independentes, só que mudam juntos e caem juntos. Paga-se a rede e não se leva a independência.

**Mostre:** três pares do Agendê, com a conta feita.

```
1. cobranca lê a tabela `consultas` da agenda
   força: intrusiva   distância: outro módulo, mesmo repositório   volatilidade: alta (a agenda muda toda semana)
   → agir. Enfraquecer: agenda.totalRealizadas(). Custa uma tarde.

2. o painel da rede Bem Viver, feito por outra empresa, lê a mesma tabela
   força: intrusiva   distância: outra empresa   volatilidade: alta
   → agir primeiro. Qualquer migration derruba o painel de quem você nem conhece. Dar um contrato: uma API, ou uma view só para isso.

3. a tela e a cobrança copiam a tabela de feriados nacionais
   força: funcional   distância: outro módulo   volatilidade: quase nenhuma
   → deixar. Anotar, e seguir a vida.
```

A ordem não veio de "banco compartilhado é feio". Veio da conta: o 2 ganha do 1 pela distância, e o 3 sai da lista pela volatilidade.

**Onde confunde:** "desacoplar é sempre melhor". Desacoplar custa: mais uma interface, mais um lugar para olhar, às vezes mais um salto. No caso 3, criar um serviço de feriados pioraria o sistema. E a volatilidade não se mede só pelo histórico: uma parte pode ter poucos commits justamente porque todos têm medo de mexer nela. Pergunte o que o negócio vai querer mudar nos próximos seis meses.

**Se ele travar:** dois amigos que combinam tudo. Se moram na mesma casa, ótimo. Se um mudou para outro país e continuam decidindo juntos o jantar, cansa. Ou voltam a morar perto, ou combinam menos.

**Para ir mais fundo:** para achar pares fortes que ninguém vê, procure arquivos que mudam no mesmo commit sem se importarem. Peça ao agente: "no histórico dos últimos três meses, quais pares de arquivos de módulos diferentes aparecem mais vezes no mesmo commit?". Cada par é um candidato a acoplamento funcional.

### quantum

**Comece por:** "se o banco do Agendê parar agora, o que continua funcionando?". A lista do que cai junto é o assunto deste marco.

**A ideia:** o **quantum arquitetural** é o menor pedaço do sistema que se publica sozinho e funciona sozinho, com tudo de que precisa, inclusive o banco. A palavra vem da física, a menor quantidade que existe por si.

Para contar os seus, comece supondo que cada programa é um, e vá juntando. Dois programas viram um quantum só quando dividem algo sem o qual não funcionam, como o banco ou a tela, ou quando um chama o outro e espera a resposta. O número final costuma ser menor do que o número de programas.

**Mostre:**

```
O que Rafa desenhou: 4 programas

  site de divulgação     app (Next.js) ──► banco ◄── worker de lembretes
  (páginas prontas)            │
                               └── chama e espera ──► serviço de resumo com IA (Railway)

O que existe: 2 quanta

  [ site de divulgação ]     [ app + banco + worker + serviço de resumo ]
```

O worker é publicado à parte, mas sem o banco não faz nada, e uma migration quebra os dois. O serviço de resumo está em outra plataforma, mas o app espera por ele. O site é um quantum de verdade: o banco pode sumir, e ele continua no ar.

Por que contar? Porque disponibilidade, escala e ritmo de publicação se decidem **por quantum**. Se a rede Bem Viver exige que a agenda fique no ar mesmo com a IA fora, isso não se resolve no contrato: é preciso que os dois estejam em quanta diferentes, e hoje não estão. Bastaria o app deixar o pedido de resumo anotado e não esperar.

**Onde confunde:** contar repositórios ou deploys. Publicar separado é uma das condições, e a outra é funcionar separado.

**Se ele travar:** duas lâmpadas no mesmo fio. Cada uma tem o seu interruptor, e parecem independentes até alguém cortar o fio. Pergunte qual é o fio no sistema dele.

**Para ir mais fundo:** ter um quantum só não é defeito. Para um sistema feito por duas pessoas, é o normal, e é mais simples de operar. O sinal de que falta um segundo é alguém pedir características diferentes para partes diferentes: esta não pode cair, aquela precisa de dez vezes mais máquina. Se todo o sistema quer o mesmo, um basta (2.4).

### Agora, depois, exagero

| | |
|---|---|
| **Agora** (1 a 5 pessoas) | uma regra, um dono; ninguém lê a tabela do outro; perguntar "o que mais assume isto?" antes de mudar uma regra |
| **Depois** (outro time, ou cliente grande integrado) | contrato escrito para quem está longe; olhar os pares que mudam juntos; separar em quanta o que tem exigência diferente |
| **Exagero** | medir acoplamento com ferramenta toda semana; criar camada para esconder algo que nunca mudou |

## Marcos

`node .claude/scripts/trilha.js milestone 2.1 <id>`:

- `complexidade`: ele descreve os três sintomas com um caso, sabe que o pior é não saber o que precisa mudar, e que as causas são dependência e obscuridade. Caça quem mede complexidade em linhas.
- `modulo-profundo`: ele explica que a interface inclui o que não está na assinatura, e que o bom módulo esconde muito atrás de pouco. *Conceito:* o agente criou `ServicoDePagamento`, com doze métodos, um para cada chamada do provedor e com os mesmos nomes. O time ganhou o quê? Caça quem responde "organização" ou "dá para trocar de provedor": com os mesmos doze métodos, a forma do provedor vazou inteira, e trocar obriga a mudar todos os que chamam.
- `tipos-de-acoplamento`: ele separa o que uma parte sabe da outra e se uma precisa da outra viva agora, e reconhece banco compartilhado e regra copiada como acoplamento forte sem `import`. Caça quem acha que API entre dois serviços elimina acoplamento.
- `acoplamento-balanceado`: ele decide com os três fatores, e não com "acoplamento é ruim". *Aplicação:* no sistema de uma imobiliária, (a) o cálculo de comissão, que muda a cada campanha, está copiado no app e na planilha automática do contador; (b) o formato do CEP está copiado em quatro arquivos do app. Você tem uma tarde. Em qual mexe, e o que faz? Caça quem escolhe o (b) por ter mais cópias: a distância e a volatilidade estão no (a), e o conserto é um lado só calcular e o outro receber o resultado.
- `quantum`: ele conta os quanta do próprio sistema e percebe que são menos que os programas, porque banco dividido e chamada que espera juntam. Caça quem conta repositório ou deploy.

## Caso real

Segment, 2018. A empresa recebe dados de clientes e os repassa a mais de cem destinos, como ferramentas de análise e de e-mail. No começo havia uma fila só, e um destino lento atrasava todos os outros. A saída foi separar: um serviço e uma fila por destino, e mais tarde um repositório por destino. O problema da fila se resolveu.

O que sobrou foi outro. Os serviços dividiam bibliotecas com a parte comum, e cada um ficou numa versão diferente delas. Mudar a parte comum queria dizer testar e publicar dezenas de serviços, então ninguém mudava. Passaram de 140 serviços, com cerca de três destinos novos por mês, e três engenheiros em tempo integral que gastavam a maior parte do dia mantendo aquilo de pé. A equipe voltou a um serviço e um repositório, com um sistema próprio para as filas. O texto mede o ganho pelas melhorias nas bibliotecas comuns: foram 32 com os serviços separados, e 46 um ano depois.

Use a régua da aula com ele: a parte comum era um acoplamento **forte**, os serviços a puseram **longe**, e ela era **volátil**. Conte também o que a autora admite que piorou com a volta: um defeito num destino pode derrubar todos, e a memória de cada processo rende menos. Não é "microsserviço é ruim"; é uma troca, feita duas vezes com os olhos em coisas diferentes.

## Fluência

No caderno, `caderno/02-acoplamento.md`, de 20 a 30 minutos. Ele escolhe três pares de partes do sistema-âncora: dois módulos, o app e um worker, o sistema e um provedor, a tela e o banco. Para cada par, escreve quatro linhas: o que uma sabe da outra (contrato, modelo, funcional ou intrusivo) e se uma precisa da outra viva agora; a distância; a volatilidade, com o motivo ("a regra de comissão mudou três vezes neste ano"); e se deixaria ou agiria. No fim, uma mudança que reduz o pior dos três, dizendo se ela aproxima as partes ou enfraquece o que uma sabe da outra. O agente pode procurar os pares no código; a escolha do pior e o motivo são dele.

**Passa se:** ao menos um dos três é acoplamento temporal ou por banco compartilhado, e a mudança proposta é justificada pela volatilidade (o que muda, e com que frequência), e não por gosto ("fica mais limpo").

## Para fixar

- Complexidade é o que uma mudança custa; o pior sintoma é não saber o que mais precisava mudar.
- Um bom módulo esconde muito atrás de pouco, e a interface inclui o que não está escrito na assinatura.
- Tabela lida por outro módulo e regra copiada são acoplamento forte, mesmo sem `import`.
- Forte e perto é saudável; forte, longe e volátil é o que eu conserto primeiro. No meu sistema, esse par é ___.
- Se dois programas dividem o banco ou um espera o outro, eles caem juntos, por mais separados que sejam os deploys.

Próxima: 2.2, DDD essencial: domínio, contextos e fronteiras. Gancho: hoje ele aprendeu a medir o corte; na próxima, descobre onde o negócio já vem cortado, e por que a palavra "cliente" quer dizer duas coisas no mesmo sistema.
