---
name: aula-2-2
description: Aula 2.2, DDD essencial, domínio, contextos e fronteiras. O aluno usa no código as palavras do negócio, separa o que diferencia o sistema do que se compra pronto com porta de saída escrita, acha a palavra que quer dizer duas coisas, traduz o modelo de terceiros numa camada própria e decide o que muda numa transação só. Carregue apenas quando o estado indicar esta aula.
user-invocable: false
---

# Aula 2.2: DDD essencial: domínio, contextos e fronteiras

**Goal:** o aluno recorta o negócio de um sistema em pedaços que fazem sentido para quem trabalha nele, e sai com quatro decisões: o que construir, o que comprar (e como sair depois), onde cada palavra vale e onde traduzir a língua de um terceiro para a sua.

Contexto para discorrer, do seu jeito: Lúcia pede ao agente: "quando o cliente cancelar, para de mandar lembrete". O agente faz, os testes passam, e no dia seguinte quarenta pacientes da Clínica Aurora ficam sem lembrete. O que ela quis dizer era: quando a **paciente** cancelar a consulta. O que o agente entendeu foi: quando o **cliente** do Agendê, a clínica, cancelar o plano. A Aurora tinha pedido a troca de plano na véspera, o que no sistema era cancelar um e abrir outro. Ninguém digitou nada errado. A palavra "cliente" tinha dois donos.

Existe um conjunto de ideias para isso, reunido por Eric Evans em 2003 com o nome de *Domain-Driven Design*, DDD: desenho guiado pelo domínio. **Domínio** é o assunto do sistema, aquilo que existiria sem computador: marcar consulta, faltar, cobrar. O DDD tem fama de pesado, e parte dele é, para um time pequeno. A aula fica com o que se paga desde o primeiro cliente, e diz o que deixar para depois.

Na 2.1 ele aprendeu a medir um corte. Aqui aprende onde o negócio já vem cortado. Fica para depois: a ferramenta que vigia o corte (2.3), quando um contexto vira serviço (2.4), a transação por dentro (4.2) e o provedor de LLM em detalhe (7.6).

## Antes de começar

- **Módulo e interface** (2.1): um pedaço com um assunto, e o que os outros precisam saber para usá-lo.
- **Acoplamento de modelo** (2.1): duas partes que usam a mesma representação das coisas mudam juntas.
- **Transação:** um grupo de mudanças no banco que acontece inteiro ou não acontece.
- **Terceiro:** um serviço de outra empresa que o sistema usa, como pagamento, WhatsApp ou LLM.

## Como explicar

### linguagem-ubiqua

**Comece por:** peça que ele descreva, como se falasse com quem usa, uma coisa que o sistema dele faz. Depois pergunte como cada substantivo da frase se chama no código.

**A ideia:** **linguagem ubíqua** é uma língua só, a do negócio, usada igual na conversa, na tela, no código e no pedido ao agente. Ubíqua quer dizer que está em toda parte. Se a recepção diz "encaixe", existe um `encaixe` no código, e não um `slot_extra`.

O motivo é o custo da tradução. Quando a recepção fala uma língua e o código fala outra, cada pedido passa por alguém que traduz de cabeça, e tradução de cabeça erra em silêncio. Com agente isso piora: ele não estava na conversa. O que ele tem são as palavras do pedido e as do código, e, quando não casam, ele escolhe.

**Mostre:** uma frase da recepção da Aurora, e o que havia no código.

> "A paciente do **retorno** **faltou**; põe um **encaixe** no lugar."

| Palavra | O que o negócio quer dizer | No código, antes | Depois |
|---|---|---|---|
| retorno | consulta sem custo, até 30 dias depois da primeira | `type = 2` | `tipo: 'retorno'` |
| faltou | não veio e não avisou; conta para a multa | `status = 'cancelled'` | `situacao: 'falta'` |
| encaixe | consulta fora da grade, que a médica aceita na hora | `slot_extra`, `overbooking`, `forced` | `tipo: 'encaixe'` |

A segunda linha é um defeito, e não questão de gosto: falta e cancelamento eram a mesma coisa no banco, e por isso o Agendê nunca conseguiu cobrar multa só de quem falta. A palavra que faltava no código era uma regra que faltava no sistema. A terceira mostra o rastro do agente: três sessões, três traduções.

**Onde confunde:** achar que é questão de escrever em português. Pode ser em inglês; importa que cada coisa tenha um nome só, e que seja o nome que o negócio reconhece.

**Se ele travar:** leia em voz alta uma função dele para alguém que usa o sistema. Onde a pessoa perguntar "o que é isso?", há uma tradução.

**Para ir mais fundo:** o lugar barato para a língua morar é uma lista de dez a vinte termos num arquivo que o `CLAUDE.md` manda ler, com o significado e o que o termo **não** é ("falta: não veio e não avisou. Não é cancelamento"). Para descobrir as palavras num negócio que você não conhece, há o **EventStorming**, uma oficina criada por Alberto Brandolini: quem conhece o negócio e quem programa colam na parede, em ordem, tudo o que acontece ("consulta marcada", "lembrete enviado", "paciente faltou") e discutem onde não concordam. Com um cliente pequeno, uma hora de conversa com a recepcionista e uma folha de papel fazem o mesmo papel.

### subdominios

**Comece por:** "por que alguém troca o concorrente pelo Agendê?". Ninguém responde "pelo login".

**A ideia:** o negócio se divide em assuntos, os **subdomínios**, e eles não merecem o mesmo cuidado. São três tipos:

- **Núcleo:** o que faz o cliente escolher você. Construa, com o melhor do seu tempo.
- **Suporte:** necessário, próprio do seu negócio, e ninguém escolhe você por ele. Construa simples.
- **Genérico:** todo sistema precisa, e alguém já resolveu melhor do que você resolveria. Compre, ou use pronto.

O erro caro tem duas direções. Uma é construir o genérico: três semanas num login próprio. A outra é comprar o núcleo: se o atendimento por IA do Agendê fosse um produto de prateleira configurado, qualquer concorrente configuraria o mesmo na semana seguinte.

Comprar cria uma dependência. O nome disso é **lock-in**: quanto custaria sair. Lock-in não é defeito, é um preço, e quase sempre vale pagá-lo. O que não vale é não saber quanto é. Por isso, para cada coisa alugada, escreva a **porta de saída**: o que eu levaria, o que eu teria de refazer, e o sinal que me faria sair.

**Mostre:** o mapa do Agendê, e as três portas de saída que mais pesam (documentações lidas em 22/12/2026).

| Subdomínio | Tipo | Decisão |
|---|---|---|
| conversa que marca e remarca pelo WhatsApp | núcleo | construir |
| regra de agenda (retorno, encaixe, falta) | núcleo | construir |
| cadastro da clínica, relatório do mês | suporte | construir simples |
| login, cobrança no cartão, e-mail, envio de WhatsApp | genérico | comprar |

| Alugado | Sai fácil | Gruda | Porta de saída |
|---|---|---|---|
| **Supabase** | os dados: é Postgres, e a CLI exporta papéis, esquema e linhas | arquivos do Storage (não vão no backup do banco); login; Realtime; regras de RLS que usam `auth.uid()` | outro Postgres, ou o próprio Supabase, que é de código aberto e pode ser hospedado por você, com menos recursos e com a operação na sua mão |
| **Vercel** | o app: o Next.js roda com todos os recursos num servidor Node ou em Docker | filas, agendamentos, preview por branch, regras da borda | `next start` em outro lugar, e um substituto para cada item da coluna anterior |
| **LLM** | a chamada: poucas linhas | o texto da instrução, ajustado a um modelo; o formato das ferramentas; o hábito de confiar naquela resposta | a camada que traduz (no marco `context-map-e-acl`, adiante) e um conjunto de casos para comparar modelos (7.2) |

**Onde confunde:** "vou evitar lock-in escrevendo tudo genérico". Uma camada que permite trocar de banco qualquer dia custa todo dia, para uma troca que talvez nunca venha, e ainda impede de usar o que o banco tem de bom. O barato é outra coisa: concentrar o que gruda em poucos arquivos, e escrever a saída.

**Se ele travar:** um restaurante. O prato da casa é núcleo; a escala dos garçons é suporte; a maquininha de cartão é genérica. Ninguém fabrica maquininha, e ninguém compra o prato da casa congelado.

**Para ir mais fundo:** a classificação muda com o tempo. Cobrança é genérica até o Agendê resolver dividir o pagamento entre a clínica e cada profissional, com regra própria; aí uma parte dela virou suporte, ou núcleo. O genérico também pode deixar de caber por preço, por lei ou por um limite do fornecedor. Sinal para reabrir a decisão: você escreve cada vez mais código para contornar o que comprou. Quem comprou o genérico e quer construir registra o motivo num ADR (1.4).

### bounded-context

**Comece por:** volte à cena. "Quem é o cliente do Agendê?" Peça uma resposta para cada pessoa: quem cobra, quem atende o WhatsApp, quem vende.

**A ideia:** a tentação é achar a definição certa de "cliente" e usá-la no sistema todo. Não existe. Para a cobrança, cliente é a clínica que paga. Para o atendimento, é a paciente que escreve. Os dois usos estão corretos, cada um no seu lugar. **Bounded context**, ou contexto delimitado, é esse lugar: a fronteira dentro da qual uma palavra tem um significado só, e um modelo vale.

A consequência é libertadora: não é preciso uma tabela única que sirva a todos. Cada contexto tem o seu modelo, com os campos de que precisa, e eles se ligam por um identificador.

**Mostre:** a mesma pessoa e a mesma consulta, em três contextos.

```ts
// agenda: uma consulta ocupa um horário de alguém
type Consulta = { id: string; profissionalId: string; pacienteId: string; inicio: Date; fim: Date; tipo: 'primeira' | 'retorno' | 'encaixe' }

// cobranca: a mesma consulta é uma linha de fatura. Horário não interessa; valor, sim.
type ItemCobrado = { consultaId: string; assinanteId: string; valorEmCentavos: number }

// atendimento: a paciente é alguém com um telefone e uma conversa em andamento
type Conversa = { telefone: string; pacienteId: string | null; ultimaMensagemEm: Date }
```

Repare no `pacienteId: string | null`: no atendimento, alguém pode escrever antes de ser paciente. Num modelo único, essa verdade obrigaria todo o sistema a lidar com paciente sem cadastro. E repare que "cliente" sumiu: a cobrança diz `assinante`, a agenda diz `paciente`. Quando dá, dar dois nomes às duas coisas é o melhor conserto.

**Onde confunde:** "contexto = microsserviço". O contexto é a fronteira de um **modelo**, e não de um programa. No Agendê, cada contexto é um módulo do mesmo app, com as próprias tabelas. Um dia um deles pode virar serviço, e aí a fronteira já estará pronta.

**Se ele travar:** "manga" na feira e na costureira. Ninguém se confunde, porque o lugar resolve. O programa não sabe em que lugar está, a menos que você diga.

**Para ir mais fundo:** o sinal de que falta uma fronteira é a tabela com colunas que só valem para uns: `clientes` com `cnpj` nulo nas pacientes e `data_nascimento` nula nas clínicas. Fowler conta o caso de uma companhia de energia em que "medidor" queria dizer coisas diferentes para cada departamento. Há ainda a **lei de Conway**, de 1968: o desenho de um sistema copia o jeito como as pessoas que o fazem se comunicam. Se dois times dividem um contexto, a fronteira vai rachar no meio. Para duas pessoas, o efeito é o contrário: elas conversam tanto que as fronteiras somem do código, e por isso precisam de ferramenta (2.3).

### context-map-e-acl

**Comece por:** "se o provedor de pagamento mudar o nome de um estado, de `paid` para `settled`, em quantos arquivos do seu sistema você mexe?".

**A ideia:** contextos conversam, e em toda conversa alguém dita a língua. Quem dita está **acima** (*upstream*): o que ele muda respinga em quem está **abaixo** (*downstream*). O **mapa de contextos** é o desenho de quem está acima de quem, e de como o de baixo se protege. Os padrões têm nomes; mostre-os como respostas à pergunta "de quem é o modelo que atravessa a fronteira?".

| Padrão | De quem é o modelo | No Agendê |
|---|---|---|
| **Conformista** (*conformist*) | do de cima; o de baixo aceita como vem | o relatório interno usa os nomes da agenda, e tudo bem |
| **Camada anticorrupção** (*anti-corruption layer*, ACL) | cada um tem o seu, e o de baixo traduz | pagamento, WhatsApp, LLM |
| **Cliente e fornecedor** (*customer/supplier*) | do de cima, que ouve o pedido do de baixo | a cobrança pede à agenda um total, e a agenda faz |
| **Serviço aberto** (*open host service*) com **linguagem publicada** (*published language*) | do de cima, desenhado para muitos lerem | a API que a rede Bem Viver usa |
| **Núcleo compartilhado** (*shared kernel*) | dos dois, em comum acordo | o tipo `Dinheiro`; pequeno, e só muda com os dois lados olhando |

O padrão que mais importa para quem integra com terceiros é a ACL: um arquivo, ou uma pasta, onde a língua de fora entra e só a sua sai. Não é uma camada que repassa. É uma que **traduz**: nomes, estados, unidades, erros.

**Mostre:** duas ACL do Agendê.

```ts
// cobranca/interno/provedor.ts: o único arquivo que conhece a língua do provedor de pagamento
export function traduzir(evento: { type: string; data: { ref: string; amount: number } }): FatoDeCobranca | null {
  switch (evento.type) {
    case 'charge.settled':  return { fato: 'pago', faturaId: evento.data.ref, centavos: evento.data.amount }
    case 'charge.declined': return { fato: 'recusado', faturaId: evento.data.ref }
    default:                return null   // o que não interessa morre aqui
  }
}

// ia/index.ts: o resto do Agendê pede o que quer na língua da agenda, e não sabe que existe um modelo
export type Pedido =
  | { quer: 'marcar' | 'remarcar'; dia: string; periodo: 'manha' | 'tarde' | null }
  | { quer: 'falar-com-gente' }
export async function entenderPedido(mensagem: string): Promise<Pedido> { /* instrução, chamada, conferência da resposta */ }
```

A segunda é a menos óbvia. O provedor de LLM também tem um modelo próprio: mensagens, papéis, tokens, motivos de parada, resposta em texto solto. Se isso se espalha, trocar de modelo é mexer no sistema inteiro. E a tradução faz mais um serviço: confere. O que a IA devolver e não couber em `Pedido` para na fronteira, em vez de virar uma consulta em 31 de fevereiro.

**Onde confunde:** chamar de ACL uma camada com os mesmos nomes do provedor. Se o seu código fora dela ainda diz `charge` e `declined`, nada foi traduzido.

**Se ele travar:** o intérprete numa reunião. Quem está na sala ouve só a própria língua. Se cada um tivesse um dicionário e fizesse a sua tradução, haveria tantas versões do contrato quantas pessoas.

**Para ir mais fundo:** a ACL custa: mais código, mais um lugar para olhar, e às vezes esconde um recurso novo do fornecedor. Não vale quando o de cima é estável e a língua dele serve (uma data em ISO 8601 não precisa de tradução), nem num protótipo que pode morrer em um mês. O sinal de que está faltando é o nome de um fornecedor aparecer em módulo que não é o dele: procure por ele no código e conte.

### agregado

**Comece por:** o Salão da Praça vende pacote de dez sessões. A pessoa usa uma: sai uma do saldo, e entra uma na lista de usadas. "O que acontece se só metade disso for gravada?"

**A ideia:** algumas coisas só estão certas juntas. No pacote, saldo mais sessões usadas têm de dar dez, sempre. Uma regra assim, que não pode ser quebrada nem por um instante, se chama **invariante**. **Agregado** é o grupo de dados que uma invariante amarra: muda numa transação só, e se entra nele por uma porta só, a **raiz**. Ninguém de fora mexe direto na lista de sessões; pede ao pacote.

O agregado responde a uma pergunta prática: o que vai dentro da mesma transação, e o que pode ficar para daqui a pouco? Dentro, só o que a invariante exige. O resto fica fora e fica sabendo por um **evento de domínio**: o registro de um fato do negócio que já aconteceu, com o verbo no passado, como `SessaoUsada`.

**Mostre:**

```ts
// O agregado Pacote: saldo e sessões mudam juntos, ou nada muda.
await sql.begin(async (tx) => {
  const [pacote] = await tx`
    update pacotes set restantes = restantes - 1
    where id = ${pacoteId} and restantes > 0
    returning restantes`
  if (!pacote) throw new PacoteEsgotado()
  await tx`insert into sessoes_usadas (pacote_id, consulta_id) values (${pacoteId}, ${consultaId})`
})
// Fora da transação: agradecer pelo WhatsApp, atualizar o relatório, oferecer pacote novo.
```

| | Mesma transação? | Por quê |
|---|---|---|
| saldo e sessão usada | sim | errado por um segundo já é errado: alguém usa a décima primeira |
| sessão usada e mensagem de "obrigado" | não | atrasar um minuto não quebra nada; e o WhatsApp fora do ar não pode impedir o uso |
| sessão usada e total do relatório | não | o relatório pode estar um minuto velho |

**Onde confunde:** fazer o agregado do tamanho da tela. A página da paciente mostra dados, consultas, pacotes e conversa, e isso não faz deles um agregado. Se fizesse, duas recepcionistas mexendo em coisas diferentes da mesma paciente esperariam uma pela outra.

**Se ele travar:** "se o computador desligar exatamente no meio, qual metade eu não aceito encontrar?". O que ele não aceita é o agregado.

**Para ir mais fundo:** um agregado cita o outro pelo identificador (`pacienteId`), e não carregando o objeto inteiro, e a regra geral é uma transação por agregado. A técnica da transação, com duas sessões ao mesmo tempo, é a 4.2; garantir que o evento saia mesmo se o programa cair logo depois é a 5.3. Entidades, repositórios, objetos de valor e o resto do DDD tático valem onde há muita regra. O projeto domain-driven-hexagon, um dos exemplos mais completos, avisa no próprio README que parte das práticas não é recomendada para aplicação pequena ou média sem muita regra de negócio. No cadastro da clínica, uma tabela e um formulário bastam.

### Agora, depois, exagero

| | |
|---|---|
| **Agora** (1 a 5 pessoas) | a lista de termos; dois nomes para as duas coisas que se chamavam "cliente"; genérico comprado com a porta de saída em três linhas; ACL para pagamento, WhatsApp e LLM |
| **Depois** (outro time, ou um cliente que integra) | mapa de contextos desenhado; linguagem publicada para quem está de fora; uma oficina de EventStorming num negócio desconhecido |
| **Exagero** | um serviço por contexto; DDD tático completo num cadastro; reunião para batizar tabela |

Quando não usar nada disso: num sistema que só guarda e mostra formulários, sem regra que alguém discuta. Para um projeto grande, a comunidade DDD Crew publica um roteiro de oito passos: entender, descobrir, decompor, estratégia, conectar, organizar, definir e codificar. Repare que código é o oitavo.

## Marcos

`node .claude/scripts/trilha.js milestone 2.2 <id>`:

- `linguagem-ubiqua`: ele explica por que usar a palavra do negócio no código evita tradução de cabeça, e acha no sistema dele um termo com nomes diferentes. Caça quem acha que é regra de estilo.
- `subdominios`: ele classifica as partes do sistema em núcleo, suporte e genérico pela pergunta "alguém me escolhe por isto?" e diz a porta de saída de pelo menos um serviço alugado. *Aplicação:* uma escola de idiomas quer que você faça um sistema de aulas ao vivo; o diferencial dela é o método de revisão, que decide o que cada aluno repete e quando. O sócio quer começar construindo a videochamada "para não depender de ninguém". O que você responde? Caça quem aceita por medo de lock-in, e quem compra pronto justo o método de revisão.
- `bounded-context`: ele dá um exemplo de palavra com dois significados corretos, e sabe que contexto é fronteira de modelo, e não de serviço. Caça quem quer a definição única.
- `context-map-e-acl`: ele diz quem está acima em cada integração do sistema dele e o que a ACL traduz. *Conceito:* um colega mostra a "camada anticorrupção" dele: `gateway.ts`, com `createCharge`, `getCharge` e `refundCharge`, que devolvem o objeto do provedor como veio. O que ela protege? Caça quem se contenta com o nome: ela guarda a chave num lugar só, o que é útil, e o modelo de fora continua entrando inteiro.
- `agregado`: ele diz o que vai na mesma transação e o que espera, a partir de uma regra que não pode ser quebrada. Caça quem faz o agregado do tamanho da tela, e quem põe a chamada a um terceiro dentro da transação.

## Fluência

No caderno, `caderno/03-dominio.md`, de 25 a 30 minutos, sobre o sistema-âncora. Quatro partes:

1. **O mapa:** de 3 a 5 contextos, com uma seta entre os que conversam, dizendo quem está acima. Terceiros entram no mapa.
2. **A classificação** de cada um em núcleo, suporte ou genérico, com meia frase de motivo; para cada genérico, comprar ou construir, e a porta de saída.
3. **Um Bounded Context Canvas curto** do contexto mais importante: nome; propósito, em linguagem de negócio; classificação; o que entra e de quem; o que sai e para quem; as palavras dele, com o significado; as regras que ele decide; o que ainda não se sabe.
4. **Uma palavra com dois significados**, um em cada contexto, explicados.

O agente pode montar o rascunho do mapa lendo o código. A classificação e os significados saem da cabeça dele.

**Passa se:** ao menos um termo aparece em dois contextos com significados diferentes e explicados; a integração com pelo menos um terceiro passa por uma ACL, dizendo o que ela traduz; e cada genérico tem a decisão de comprar ou construir.

## Para fixar

- Cada coisa tem um nome só, e é o nome que o negócio usa; o agente só conhece as palavras que eu escrevi.
- Eu construo o que faz me escolherem e compro o resto, com a porta de saída escrita. No meu sistema, o núcleo é ___.
- A mesma palavra pode ter dois significados corretos; o contexto é a fronteira onde vale um deles.
- A língua do provedor entra num arquivo só, e dele sai a minha.
- Na mesma transação vai só o que não pode ficar errado nem por um segundo.

Próxima: 2.3, O estilo padrão: monólito modular na plataforma serverless. Gancho: as fronteiras estão no papel; na próxima, uma ferramenta passa a recusar quem as atravessa e ele descobre o que a própria plataforma já decidiu por ele.
