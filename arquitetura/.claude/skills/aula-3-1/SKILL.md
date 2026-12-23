---
name: aula-3-1
description: Aula 3.1, Síncrono, assíncrono e estilos de API. O aluno decide quem espera quem em cada interação, responde Accepted com endereço de status no que demora, usa métodos, códigos e ETag com o sentido certo, escolhe entre REST, RPC, GraphQL e gRPC por quem consome, e escolhe entre polling, SSE e WebSocket sabendo o que cada um cobra. Carregue apenas quando o estado indicar esta aula.
user-invocable: false
---

# Aula 3.1: Síncrono, assíncrono e estilos de API

**Goal:** para cada conversa entre duas partes do sistema dele, o aluno diz quem espera quem e o que acontece se o outro lado estiver fora do ar; escolhe o estilo de API por quem vai consumir; e escolhe como a novidade chega à tela sem segurar conexão à toa.

Contexto para discorrer, do seu jeito: abra com o relatório da rede Bem Viver. A diretora clica em "gerar relatório do mês". Nos testes de Rafa, com uma clínica, levava quatro segundos. Com quarenta, leva quatro minutos. A roda gira, ela recarrega a página, e agora há dois relatórios sendo gerados, um atrapalhando o outro. Aos cinco minutos a Vercel encerra a função. Ela liga: "o relatório não funciona".

O cálculo está certo. O erro está na conversa: ela exige que as duas pontas fiquem na linha até o fim. Toda vez que uma parte fala com outra, alguém decide se quem pediu espera, em que formato os dois se entendem e como se fica sabendo da novidade. O agente de código decide isso sozinho, quase sempre do mesmo jeito: espera, em JSON, com um `fetch`.

Fica para depois: mudar o formato sem quebrar quem usa (3.2), avisar sistemas de fora (3.3), o que fazer quando a chamada falha (5.1) e como repetir com segurança (5.2).

## Antes de começar

- **Falha parcial** (1.1): sem resposta não quer dizer que não aconteceu. Hoje isso decide que métodos podem ser repetidos.
- **Fila e worker** (1.1): um anota o pedido e responde; outro faz o trabalho depois.
- **Fronteira de confiança** (1.1): o ponto a partir do qual o dado que chega precisa ser conferido.
- **Evento** (2.4): o anúncio de algo que já aconteceu, para quem quiser ouvir.

## Como explicar

### acoplamento-temporal

**Comece por:** a previsão do marco. Depois da resposta dele, faça a conta.

**A ideia:** quando A chama B e espera, A só funciona se B estiver de pé **naquele instante**. Isso é **acoplamento temporal**: os dois precisam estar disponíveis ao mesmo tempo. Cada espera em fila soma o tempo do outro ao seu e multiplica o risco do outro pelo seu.

**Mostre:** a confirmação de uma consulta, do jeito que o agente escreveu.

```
paciente toca em "confirmar"
  grava na agenda            30 ms     99,9% no ar
  avisa pelo WhatsApp       800 ms     99,5%
  emite a nota              2 s        99,5%
  atualiza o calendário     600 ms     99,5%
"confirmado!"               3,4 s      0,999 × 0,995 × 0,995 × 0,995 = 98,4%
```

De cada mil confirmações, umas dezesseis falham, quase todas porque um serviço que o paciente nem conhece estava fora. E falham depois de a agenda já estar gravada. A pergunta que resolve: **quem pediu precisa desta resposta para dar o próximo passo?** O paciente precisa saber que o horário é dele. A nota pode sair em um minuto. Então grava-se a agenda e, junto, um recado para o resto: 30 ms, 99,9%.

Há três formas de conversa:

| Forma | Quem fala | Serve para | O que cobra |
|---|---|---|---|
| Pedir e esperar (*request-reply*) | um com um | saber se o horário está livre; login | os dois no ar ao mesmo tempo |
| Mandar e seguir (*fire-and-forget*) | um com um | "emita esta nota" | alguém tem de guardar o recado, repetir e vigiar |
| Anunciar (*pub/sub*) | um com quem quiser ouvir | "consulta confirmada" | ninguém sabe, lendo um lado só, tudo o que acontece |

E quando quem pediu quer o resultado, mas ele demora? É o caso do relatório. Responde-se já, com um endereço para acompanhar:

```
POST /relatorios  {"mes":"2026-11"}
  → HTTP 202 Accepted
    Location: /relatorios/pedidos/r_81
    Retry-After: 5                         "volte em 5 segundos"

GET /relatorios/pedidos/r_81
  → HTTP 200   {"situacao":"processando","feitas":12,"total":40}

GET /relatorios/pedidos/r_81               (4 minutos depois)
  → HTTP 303   Location: /relatorios/2026-11
```

`Accepted` quer dizer "recebi e vou tentar"; não promete que vai dar certo. Por isso o endereço de status também precisa saber dizer "falhou, por isto". O que dá para conferir na hora (mês que não existe, falta de permissão) se recusa na hora, antes de aceitar.

**Onde confunde:** tirar o `await` não é tornar assíncrono. `emitirNota(id)` sem `await` some se a função for encerrada, e ninguém fica sabendo. O `after()` do Next.js melhora um pouco: a plataforma mantém a função viva até ele acabar. Mas a própria documentação avisa que ele roda uma vez, no mesmo processo, sem repetir se falhar, e para no tempo máximo da função. Serve para registro e métrica. Recado que não pode se perder vai para um lugar que sobrevive: uma linha no banco, uma fila.

**Se ele travar:** telefonema e bilhete. No telefone, os dois têm de estar livres agora, e você sai com a resposta. O bilhete espera o outro chegar, e você não sabe quando ele leu.

**Para ir mais fundo:**

- Assíncrono não é grátis. Aparecem três perguntas novas: o recado chegou duas vezes? Chegaram fora de ordem? Quem percebe que a fila parou? As respostas estão na 5.2 e na 5.3. Se a operação é curta, o outro lado é confiável e o usuário precisa do resultado, espere mesmo.
- **Sinal para mudar:** o p95 da operação passa de uns poucos segundos, ou ela falha por causa de quem não era essencial.

### rest-de-verdade

**Comece por:** o Agendê manda no lembrete o link `agende.test/api/cancelar?id=ag_81`. Tocar cancela. Funciona, e começam a aparecer consultas que ninguém cancelou. "Quem abriu o link?" Um programa: o antivírus do e-mail, o que monta a prévia do link, o que varre páginas. Eles abrem endereços com `GET`, e `GET` promete que olhar não muda nada.

**A ideia:** REST, no uso de todo dia, é aproveitar o sentido que o HTTP já tem. O endereço nomeia uma **coisa** (o agendamento 81), o método diz o que se faz com ela, e o código diz o que aconteceu. A vantagem é que programas que você não escreveu (navegador, cache, proxy, biblioteca de retry, agente) já entendem essas palavras e agem por elas. Quando você usa a palavra errada, eles agem errado.

**Mostre:** primeiro, os métodos, pela pergunta que importa quando a rede falha.

| Método | Para quê | Mudo algo? | Sem resposta, posso repetir? |
|---|---|---|---|
| `GET` | olhar | não | sim |
| `PUT` | deixar **assim** | sim | sim: deixar assim duas vezes dá no mesmo |
| `DELETE` | tirar | sim | sim: tirado continua tirado, mesmo que a segunda responda 404 |
| `POST` | criar, processar | sim | **não**, a não ser que a API ofereça proteção |
| `PATCH` | mudar um pedaço | sim | depende do que ele diz: "situação = confirmada" sim, "some 1" não |

Operação que pode ser repetida com o mesmo efeito chama-se **idempotente**. É a resposta do HTTP para a falha parcial, e a 5.2 mostra como dar a mesma proteção ao `POST`.

Depois, os códigos, por **quem tem de agir**:

| Código | Quem age |
|---|---|
| 400, 422 | quem chamou: o pedido está errado, e repetir igual não adianta |
| 401 / 403 | 401: não sei quem você é. 403: sei, e você não pode |
| 409 | conflito com o estado atual: o horário já foi ocupado |
| 429, 503 | espere e repita; o `Retry-After` pode dizer quanto |
| 500, 502, 504 | o problema é do servidor ou do caminho; e talvez tenha executado |

Por fim, duas recepcionistas com a mesma ficha aberta. Ana muda o telefone, Bia muda o endereço com a ficha antiga na tela, e o telefone de Ana some. O remédio do HTTP é o **ETag**, um carimbo da versão que você leu:

```
GET /pacientes/7            → HTTP 200   ETag: "v12"
PUT /pacientes/7            If-Match: "v12"      (Ana)  → HTTP 200   ETag: "v13"
PUT /pacientes/7            If-Match: "v12"      (Bia)  → HTTP 412   "mudou desde que você leu"
```

No banco, a mesma ideia é uma linha: `update pacientes set ..., versao = versao + 1 where id = 7 and versao = 12`. Zero linhas alteradas quer dizer que alguém chegou antes.

**Onde confunde:** responder `200` com `{"erro": "..."}` no corpo. A tela pode até tratar, mas o monitor de erros vê 100% de sucesso, o cache pode guardar o erro e a biblioteca de retry não repete.

**Se ele travar:** a etiqueta da caixa. O entregador não abre a caixa para saber se é frágil: lê o que está escrito fora. Método e código são o que está escrito fora.

**Para ir mais fundo:**

- Quem criou o termo, Roy Fielding, exige mais: a resposta traz os links do que se pode fazer em seguida, e o cliente navega por eles. Quase nenhuma API chamada de REST faz isso, e ele reclama por escrito.
- **Quando não vale forçar:** nem tudo é coisa. "Cancelar", com motivo e multa, pode ser `POST /agendamentos/81/cancelamento`, um registro que se cria. Uma busca com muitos filtros pode ser um `POST` que só lê. O que não pode é um `GET` que muda.

### rpc-graphql-pelo-consumidor

**Comece por:** Rafa leu que "GraphQL é mais moderno" e quer trocar a API. A pergunta que quase ninguém faz primeiro: **quem consome?**

**A ideia:** há duas famílias. Na de recursos, você publica coisas, e quem está de fora combina. Na de chamada (**RPC**, *remote procedure call*), você publica funções: `cancelarAgendamento(id, motivo)`. RPC é mais direto quando os dois lados são seus e mudam juntos; recurso com HTTP comum é melhor quando o outro lado é um desconhecido com uma linguagem qualquer.

**Mostre:**

| Quem consome | Escolha usual | Por quê | O que cobra |
|---|---|---|---|
| A sua própria tela, no mesmo projeto | Server Action (função do servidor que a tela chama) ou tRPC (biblioteca com a mesma ideia) | o tipo atravessa sozinho; mudou, o editor acusa | só serve a TypeScript, publicado junto |
| Um parceiro ou o público | REST com contrato escrito | qualquer linguagem consome; todo mundo conhece | contrato para manter anos (3.2) |
| Muitas telas diferentes, de vários times | GraphQL | cada tela pede só os campos que usa | limite de custo por consulta, permissão por campo, cache mais difícil |
| Serviços seus conversando, muito volume | gRPC | contrato obrigatório, formato binário compacto | navegador não fala direto; precisa de um proxy |

Para o Agendê: Server Action nas telas, REST para a Bem Viver, e só. Agora o erro que mais aparece com agente:

```ts
'use server'

export async function cancelarSemConferir(id: string) {   // como o agente escreveu: qualquer um chama
  await db.agendamentos.cancelar(id)
}

export async function cancelar(entrada: unknown) {
  const { id, motivo } = Cancelamento.parse(entrada)       // 1. o formato confere?
  const usuario = await exigirUsuario()                    // 2. quem é?
  await agenda.cancelar({ id, motivo, clinicaId: usuario.clinicaId })   // 3. é da clínica dele?
}
```

Server Action parece função local. É um endereço que aceita `POST` de qualquer lugar, mesmo que nenhum botão a use. E conferir o login na página não protege a ação que a página chama; a documentação do Next.js diz isso com todas as letras.

**Onde confunde:** "tem tipo, então está validado". O tipo do TypeScript some quando o programa roda.

**Se ele travar:** cardápio e cozinha. REST é o cardápio impresso: todos leem, os pratos são fixos. GraphQL é montar o prato pelos ingredientes: ótimo para o cliente, e a cozinha precisa de limite. RPC é gritar o pedido para quem trabalha com você.

**Para ir mais fundo:**

- O custo clássico do GraphQL é o **N+1**. A consulta pede 20 agendamentos e o nome do paciente de cada um; o servidor faz 1 busca pela lista e mais 20, uma por paciente. Junta-se tudo em 2 com um agrupador, como o DataLoader. O mesmo defeito aparece em qualquer laço com `await` dentro.
- **BFF** (*backend for frontend*) é um servidor feito para uma tela: junta três chamadas numa e devolve só o que ela usa. Em Next.js, o próprio servidor da aplicação já faz esse papel.
- **API gateway** é a porta comum na frente de vários serviços: rota, login, limite de uso. O sinal para ter um é repetir a mesma conferência em quatro serviços.
- API **interna** muda quando você quer; de **parceiro**, com aviso e prazo; **pública**, quase nunca. Escreva qual é qual antes de alguém depender.

### tempo-real

**Comece por:** a recepção da Bem Viver quer ver a mensagem do paciente chegar sem recarregar. O agente propõe perguntar ao servidor de 5 em 5 segundos. São 40 clínicas com 5 telas abertas cada. Peça a conta antes: 200 telas, uma pergunta a cada 5 segundos, são 40 por segundo, ou 1.440.000 num expediente de dez horas. Quase todas ouvem "nada de novo".

**A ideia:** o navegador sempre começa a conversa. Para a novidade chegar, ou ele pergunta muitas vezes, ou pergunta uma vez e a linha fica aberta. Perguntar gasta pedidos; linha aberta gasta conexão e memória, e cai.

**Mostre:**

| Jeito | Como é | Escolha quando | O que cobra |
|---|---|---|---|
| *Polling* | pergunta de tempos em tempos | segundos de atraso não doem; status de relatório | pedidos à toa |
| *Long polling* | pergunta, e o servidor segura até ter novidade | o resto não passa na rede do cliente | uma conexão por tela, reaberta sempre |
| **SSE** (*server-sent events*) | uma resposta HTTP que não termina, só do servidor para a tela | texto do LLM, avisos, progresso | uma conexão por tela |
| WebSocket | linha aberta nos dois sentidos | edição a várias mãos, digitação ao vivo, jogo | reconectar e recuperar o perdido são com você |
| Supabase Realtime | WebSocket pronto, com canais | a novidade já nasce no banco e a tela é sua | limite de conexões por plano (200 no gratuito, em 12/2026) |

O caso mais comum hoje é a resposta do LLM. Se ela leva 12 segundos inteira e o primeiro pedaço sai em 1, mostrar os pedaços não a termina antes; muda o que a pessoa sente, e deixa ela interromper o que começou mal. Isto roda, com `node sse.mjs`:

```js
import http from 'node:http'
const palavras = ['A Dra. Lia ', 'tem horário ', 'quinta às 15h.']

http.createServer(async (req, res) => {
  res.writeHead(200, { 'content-type': 'text/event-stream', 'cache-control': 'no-cache' })
  for (const [i, texto] of palavras.entries()) {
    await new Promise((ok) => setTimeout(ok, 1000))          // o modelo pensando
    res.write(`id: ${i + 1}\nevent: pedaco\ndata: ${JSON.stringify({ texto })}\n\n`)
  }
  res.end('event: fim\ndata: {}\n\n')
}).listen(4310, '127.0.0.1')
```

O que chega, medido do outro lado:

```
1.1 s   id: 1 / event: pedaco / data: {"texto":"A Dra. Lia "}
2.2 s   id: 2 / event: pedaco / data: {"texto":"tem horário "}
3.2 s   id: 3 / event: pedaco / data: {"texto":"quinta às 15h."}   +   event: fim / data: {}
```

Os dois últimos eventos vieram **no mesmo pacote**. O que separa um evento do outro é a linha em branco, e não a chegada. Código que supõe "um pacote, um evento" passa no teste e quebra em produção.

**Onde confunde:** o `200` já foi enviado quando o modelo falha na metade. O erro tem de vir como evento, e a tela precisa de três finais: terminou, falhou no meio, a conexão caiu. É para isso que existe o evento `fim`: sem ele, resposta cortada parece resposta curta.

**Se ele travar:** ligar para a padaria a cada cinco minutos ("já saiu o pão?") ou deixar a ligação aberta até alguém dizer "saiu".

**Para ir mais fundo:**

- **Em função serverless**, linha aberta tem prazo. Na Vercel, em dezembro de 2026, a função dura até 300 segundos por padrão, e até 800 nos planos pagos, com 1.800 em beta. Isso vale também para o WebSocket, que a Vercel passou a aceitar. Esperar o LLM não conta como processador ativo, mas a memória é cobrada até o último pedido em andamento acabar. Conexão que dura o expediente inteiro pede um serviço feito para isso.
- O `EventSource` do navegador reconecta sozinho, inclusive quando a resposta acabou de verdade: ao receber `fim`, a tela fecha a conexão, ou tudo recomeça. E ele só faz `GET`. Chat com IA costuma mandar `POST` e ler a resposta com `fetch`: aí, reconectar é com você, ou com a biblioteca.
- Quando a pessoa fecha a aba, o modelo continua gerando, e você paga, a menos que o cancelamento chegue até a chamada dele. Na Vercel isso precisa ser ligado.

### Agora, depois, exagero

**Agora (1 a 5 pessoas):** Server Action com as três conferências; `Accepted` e status no que passa de alguns segundos; SSE na resposta do LLM; polling de 10 em 10 segundos no resto. **Quando crescer:** REST com contrato para o primeiro parceiro; Realtime quando o polling pesar na conta. **Exagero, por enquanto:** gRPC, GraphQL com um time só, API gateway na frente de um sistema só.

## Marcos

`node .claude/scripts/trilha.js milestone 3.1 <id>`:

- `acoplamento-temporal`: ele separa, numa operação real, o que precisa de resposta agora do que pode virar recado, e descreve o par `Accepted` e status. *Previsão, antes:* confirmar consulta chama, em sequência e esperando, a agenda (99,9% no ar) e três serviços de fora (99,5% cada). Com que frequência a confirmação funciona, e o que sobra gravado quando não funciona? Caça quem responde 99,5%, e quem acha que tirar o `await` resolve.
- `rest-de-verdade`: ele diz quais métodos pode repetir sem resposta, e por quê, e lê um código pelo "quem age". *Conceito:* o agente trocou `PUT /agendamentos/81 {"inicio":"15h"}` por `POST /agendamentos/81/adiar {"minutos":30}`, "para ficar mais claro". O que mudou no dia em que a resposta se perde? Caça quem responde só com estilo.
- `rpc-graphql-pelo-consumidor`: ele escolhe o estilo dizendo quem consome e o que a escolha cobra. *Aplicação:* no sistema dele, ele acha uma Server Action (ou rota) que o agente escreveu, e diz onde estão as três conferências. Caça quem aponta a proteção da página.
- `tempo-real`: ele escolhe entre perguntar e deixar a linha aberta, com uma conta, e sabe os três finais de um streaming. *Aplicação:* a tela de espera do Salão da Praça mostra quem é o próximo, e muda umas 30 vezes por dia, numa única televisão. O que ele usaria, e o que mudaria com 2.000 televisões? Caça quem escolhe WebSocket por reflexo.

## Fluência

No caderno, em `caderno/04-comunicacao.md`, de 20 a 30 minutos: quatro interações do sistema-âncora. Pelo menos uma demora, uma traz resposta de LLM (se não houver, a que ele colocaria) e uma é Server Action ou RPC.

| Interação | Quem consome | Espera ou recado, e por quê | Estilo | Se o outro lado cair agora | O que mudaria a escolha |
|---|---|---|---|---|---|

Embaixo, para a que demora, o roteiro de pedidos e respostas, como o do relatório, incluindo a resposta de quando **falha**.

**Passa se:** (1) ao menos uma operação longa responde `Accepted` com endereço de status, ou avisa quem pediu quando termina (e-mail, mensagem, um `POST` no sistema dele), e o aviso ou o status sabe dizer "falhou"; (2) a resposta do LLM usa streaming, com o motivo e com o que a tela faz se cortar no meio; (3) toda Server Action ou RPC da tabela tem dito onde confere formato, identidade e permissão; (4) a coluna "se o outro lado cair" descreve o que o usuário vê, e não "dá erro".

Registre com `fluencia 3.1 passou|nao-passou <tentativas>` e o motivo.

## Para fixar

No fim, ele deveria conseguir dizer, sem olhar:

- Cada vez que espero alguém, o tempo e a queda dele viram meus. Só espero quando quem pediu precisa da resposta.
- O que demora responde `Accepted` e um endereço de status; o status também sabe dizer que falhou.
- `GET` não muda nada. Sem resposta, repito `PUT` e `DELETE`; `POST`, só com proteção.
- Estilo de API se escolhe por quem consome. Server Action é API pública com cara de função.
- No meu sistema, a operação que hoje segura a conexão e não devia é ___.

Próxima: 3.2, Contratos e versionamento.
