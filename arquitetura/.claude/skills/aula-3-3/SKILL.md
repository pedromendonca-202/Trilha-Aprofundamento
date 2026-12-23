---
name: aula-3-3
description: Aula 3.3, Webhooks nos dois sentidos. O aluno recebe webhook conferindo assinatura e hora, anota o id e a tarefa na mesma transação, responde rápido e pergunta o estado ao provedor; e envia webhook com id estável, repetição que cresce, hora de parar, saída que não alcança a rede interna e um cliente lento que não atrasa os outros. Carregue apenas quando o estado indicar esta aula.
user-invocable: false
---

# Aula 3.3: Webhooks nos dois sentidos

**Goal:** o aluno desenha o recebimento de um webhook que aguenta aviso falso, repetido, atrasado e perdido, com o próprio sistema caindo no meio; e desenha o envio de um que o cliente consegue conferir, que insiste sem martelar e que não vira porta para dentro.

Contexto para discorrer, do seu jeito: abra com a sexta-feira do Agendê. As clínicas compram créditos de IA, e o provedor de pagamento avisa por webhook quando o dinheiro cai. O agente escreveu a rota em dez linhas: chegou o aviso, pergunta ao provedor quanto foi, credita, responde 200. Funciona há meses. Na sexta, o provedor está lento. Algumas consultas passam do tempo que ele próprio espera pela resposta, ele conclui que o aviso não chegou, e manda de novo. O Agendê credita de novo. No meio disso, uma publicação com defeito deixa o Agendê fora do ar por uma hora, e este provedor tenta três vezes seguidas e desiste. No sábado há clínica com o dobro dos créditos e clínica que pagou e não tem nenhum.

Repare que ninguém atacou, e que todas as peças fizeram o combinado. **Webhook** é um `POST` que o sistema de alguém faz no seu quando algo acontece, e o combinado dele é "vou entregar pelo menos uma vez": pode repetir, pode atrasar, pode trocar a ordem. O código foi escrito como se fosse "exatamente uma vez, na hora".

A segunda metade inverte os papéis: a Bem Viver quer ser avisada, e o Agendê passa a ser o provedor. Quem sofreu recebendo sabe o que deve a quem recebe. Fica para depois: repetir com segurança em qualquer lugar (5.2), garantir que o evento saia do seu banco (5.3) e o caso do pagamento inteiro (8.2).

## Antes de começar

- **Falha parcial** (1.1): sem resposta, o provedor não sabe se você recebeu. Ele resolve a dúvida repetindo.
- **Fila e worker** (1.1): um anota e responde, outro faz com calma.
- **Transação:** um grupo de comandos no banco que valem todos juntos, ou nenhum.
- **Evento e envelope** (3.2): quem é, de onde veio, que tipo, quando.

## Como explicar

### receber-com-seguranca

Este marco é revisão, em cinco minutos. A aula dona é a Segurança 7.4. Quem fez responde à pergunta do marco e segue.

**Comece por:** "o endereço `agende.test/webhooks/pagamento` é público, porque o provedor precisa alcançá-lo. O que impede qualquer pessoa de mandar para ele um 'pagamento confirmado'?"

**A ideia:** nada, a não ser a **assinatura**. Você e o provedor têm um segredo em comum. Ele faz uma conta com o segredo e o conteúdo, chamada **HMAC**, e manda o resultado num cabeçalho. Você refaz a conta e compara. Sem o segredo não se chega ao mesmo resultado, e mudar uma letra do conteúdo muda tudo.

**Mostre:** a conferência no formato do **Standard Webhooks**, um padrão aberto que vários provedores seguem. Outros têm o seu; a ideia é a mesma.

```js
import { createHmac, timingSafeEqual } from 'node:crypto'

export function vale({ id, quando, assinaturas, corpoCru, segredo }) {
  if (!id || !(Math.abs(Date.now() / 1000 - Number(quando)) <= 300)) return false   // 1. a hora
  const chave = Buffer.from(segredo.replace('whsec_', ''), 'base64')
  const certa = createHmac('sha256', chave).update(`${id}.${quando}.${corpoCru}`).digest()   // 2. a conta
  return (assinaturas ?? '').split(' ').some((a) => {                               // 3. pode vir mais de uma
    const veio = Buffer.from(a.replace(/^v1,/, ''), 'base64')
    return a.startsWith('v1,') && veio.length === certa.length && timingSafeEqual(veio, certa)
  })
}
```

Três detalhes carregam o peso:

- **Corpo cru.** A conta é sobre os bytes que chegaram. `{"valor": 10.00}` lido como JSON e escrito de novo vira `{"valor":10}`: mesmo sentido, outra assinatura. No Next.js, leia `await req.text()`, confira, e só depois `JSON.parse`.
- **A hora entra na conta.** Quem guardou um aviso verdadeiro pode mandá-lo de novo daqui a um mês; isso é **replay**. A janela de cinco minutos recusa o velho, e ninguém troca a hora sem estragar a assinatura.
- **Mais de uma assinatura.** Para trocar o segredo sem parar, por um tempo valem o velho e o novo.

**Onde confunde:** a janela não substitui a deduplicação. Dentro dos cinco minutos, o mesmo aviso passa quantas vezes vier. E repetição legítima chega com o mesmo id e hora nova: passa também, e tem de passar.

**Se ele travar:** o lacre do envelope. Quem abriu não consegue refazer. O lacre não diz se você já recebeu outra carta igual.

**Para ir mais fundo:** use a biblioteca do provedor quando houver; o código acima é para entender. Não passou, responda 401, não explique o motivo a quem mandou, e registre o id sem o corpo.

### receber-com-confiabilidade

**Comece por:** a previsão do marco, com a rota de dez linhas.

**A ideia:** quem recebe tem um trabalho só: **guardar o aviso num lugar que sobrevive, e dizer que guardou**. O resto acontece depois. O provedor tem pressa e você tem trabalho, então separe os dois.

**Mostre:** a pressa de cada um, lida nas documentações em dezembro de 2026:

| Quem avisa | Espera por você | Se você não responder |
|---|---|---|
| GitHub | 10 segundos | **não** repete sozinho; você pede de novo |
| Mercado Pago | 22 segundos | repete a cada 15 minutos, e espaça depois da terceira |
| Stripe | pede 2xx antes de qualquer lógica demorada | repete por até 3 dias, cada vez mais espaçado |
| WhatsApp (Meta) | pede 200 | repete por até 7 dias, cada vez menos |

Agora o desenho, em dois pedaços:

```js
// na requisição: rápido, e tudo numa transação
if (!vale(...)) return 401
await emTransacao(async (db) => {
  const novo = await db.query('insert into avisos_recebidos (id) values ($1) on conflict do nothing', [avisoId])
  if (novo.rowCount === 1) await enfileirar(db, { avisoId, pagamentoId })
})
return 200

// no trabalhador: sem pressa
const pagamento = await provedor.consultar(pagamentoId)          // o aviso avisa, a API confirma
await emTransacao(async (db) => {
  const vez = await db.query(
    'update avisos_recebidos set processado_em = now() where id = $1 and processado_em is null', [avisoId])
  if (vez.rowCount === 1 && pagamento.situacao === 'pago') await creditar(db, pagamento)
})
```

São quatro decisões, e cada uma tem um desastre do lado:

1. **Anotar o id.** A chave primária é quem impede o segundo, mesmo com dois chegando no mesmo instante. Um `select` antes do `insert` não impede: os dois olham, não acham nada, e os dois seguem.
2. **Anotar e enfileirar na mesma transação.** Separados, cabe uma queda no meio: o id ficou anotado, a tarefa não existe, e quando o provedor repete você responde "já vi". O aviso está perdido, e todos os registros dizem que deu certo.
3. **Marcar e creditar na mesma transação.** Fila também repete: o trabalhador credita, cai antes de avisar que terminou, e a tarefa volta.
4. **Perguntar ao provedor.** Avisos chegam fora de ordem: o "estornado" pode vir antes do "pago". Se você grava o que o aviso diz, vale o último a chegar. Se pergunta o estado de agora, tanto faz a ordem.

**Onde confunde:** "respondo 200 e continuo o trabalho depois, com `after()`". É rápido, e perde tudo o que estava no meio quando a função cai. O provedor já ouviu "recebi" e não repete. **2xx é uma promessa:** só a faça depois de gravar.

E o id reconhece o **aviso** repetido, não o **pagamento** repetido. O provedor pode mandar dois avisos diferentes sobre o mesmo pagamento, cada um com o seu id (a Stripe diz isso na documentação), e os dois consultam e leem "pago". Por isso o crédito tem a própria trava: `pagamento_id` único na tabela de créditos, com `on conflict do nothing`.

**Se ele travar:** a portaria do prédio. O porteiro assina o recebimento, anota no livro e guarda a encomenda. Não abre a caixa nem monta o móvel com o entregador esperando. Se a mesma encomenda vier duas vezes, o livro mostra.

**Para ir mais fundo:**

- **Aviso que nunca chega** existe: o seu sistema passou dias fora, ou o provedor não repete. Uma tarefa diária pergunta à API dele o que mudou desde ontem e compara. É a rede de baixo.
- Guarde os ids por mais tempo que o maior prazo de repetição do provedor.
- Se a fila mora fora do seu banco, não há transação comum. Enfileire primeiro, responda depois, e deixe a deduplicação inteira para o trabalhador.
- **Quando é exagero:** se repetir não muda nada ("a clínica mudou de nome, busque de novo") e a conta leva 50 ms, faça ali mesmo, sem fila.

### enviar-webhook

**Comece por:** a Bem Viver quer saber de cada consulta confirmada. Antes de codar, peça que ele liste o que gostaria de ter recebido do provedor de pagamento. A lista é a especificação.

**A ideia:** quem envia deve quatro coisas: dá para **conferir**, dá para **reconhecer a repetição**, **insiste** o bastante, e **sabe parar**. Seguir o Standard Webhooks dá as quatro, e o cliente já acha biblioteca pronta.

**Mostre:** o que sai, e quando.

```
POST https://sistema.bemviver.test/avisos
webhook-id: msg_2Lh9          o mesmo em todas as tentativas
webhook-timestamp: 1798034591       a hora DESTA tentativa
webhook-signature: v1,K5oZfz...     segredo só deste endereço
{ "type": "consulta.confirmada", "timestamp": "...", "data": { "consultaId": "ag_81" } }

tentativa    1    2     3       4        5     6     7      8      9      10
espera       0    5 s   5 min   30 min   2 h   5 h   10 h   14 h   20 h   24 h     (três dias, ao todo)
```

As primeiras são rápidas, porque quase toda falha é um soluço. As últimas são longas, porque quem está fora há horas não volta por insistência. E cada espera leva um pouco de sorteio (*jitter*): sem ele, os mil avisos que falharam juntos voltam juntos, em cima de um servidor que acabou de se levantar.

| O cliente respondeu | Você faz |
|---|---|
| 2xx | acabou |
| 410 | "não me mande mais": desliga o endereço e avisa o cliente |
| 429, 503 | espera, e respeita o `Retry-After` se vier |
| 3xx | conta como falha; não siga o desvio |
| outro erro, ou silêncio | tenta na próxima da tabela |
| nada, por dias | desliga o endereço, avisa por outro canal, e guarda o que não foi |

**Onde confunde:** mandar o registro inteiro parece gentileza. O corpo **fino**, só com identificadores, obriga o cliente a buscar o resto, e com isso o dado chega atual, a permissão é conferida na hora, e dado de saúde não fica guardado no registro de um sistema que você não conhece. O preço é uma chamada a mais por aviso. O corpo cheio se justifica quando o dado não é sensível e o volume é alto.

**Se ele travar:** o carteiro que deixa aviso, volta amanhã, volta depois, e por fim devolve ao remetente com um bilhete.

**Para ir mais fundo:**

- Dê ao cliente uma tela com os últimos envios, a resposta de cada um e um botão de reenviar. É o que mais corta chamado no suporte.
- HMAC exige que os dois guardem o mesmo segredo. A especificação também aceita chave pública (ed25519, marcada como `v2a`; a `v1a` está obsoleta): o cliente confere com uma chave que não serve para assinar.
- Webhook é o primeiro a ser segurado num aperto. Em março de 2022, com o banco principal sobrecarregado, o GitHub reduziu o tráfego de webhooks para aliviar a carga. Se o seu cliente depende do aviso em segundos, o contrato precisa dizer quanto pode atrasar.

### borda-de-saida

**Comece por:** o cliente digita a URL onde quer ser avisado, e o **seu** servidor faz a chamada. "O que o seu servidor alcança, que o cliente, da casa dele, não alcança?"

**A ideia:** são dois riscos numa borda só. O primeiro é de segurança: um endereço interno digitado ali faz o seu servidor bater em portas que só existem na sua rede, como o banco, um painel sem senha ou o serviço da nuvem que entrega credenciais. Isso é **SSRF**. O segundo é de vizinhança: um cliente com o servidor travado prende os seus trabalhadores, e os outros clientes param de ser avisados.

**Mostre:** primeiro, onde fica a barreira.

```
trabalhador de avisos ──► proxy de saída ──► internet
        │                    recusa endereço interno, no momento de conectar
        └──✗ rede interna    IP fixo, que o cliente pode liberar no firewall dele
```

Conferir o texto da URL no cadastro ajuda e não basta: o nome pode apontar para um lugar hoje e para outro na hora do envio, e uma resposta de desvio pode mandar para dentro. Por isso a decisão fica com quem **abre a conexão**, que é o único que sabe o IP de verdade. O Smokescreen, da Stripe, é um proxy desses, de código aberto. O detalhe da defesa está na Segurança 6.3 e 7.4.

Agora a vizinhança. Dez trabalhadores, prazo de 15 segundos por chamada. Um cliente com o servidor morto tem 40 avisos na frente; atrás, 60 avisos de 12 clientes saudáveis, que levam 0,2 s cada:

| | Os saudáveis terminam em | O morto termina a primeira rodada em |
|---|---|---|
| fila única, sem limite | **61 s** | 60 s |
| no máximo 2 ao mesmo tempo por destino | **1,6 s** | 300 s |

A capacidade é a mesma. O limite por destino faz o atraso ficar com quem o causou.

**Onde confunde:** "vou pôr mais trabalhadores". Com 20, os saudáveis esperam 30 segundos, e o próximo cliente morto prende os 20.

**Se ele travar:** o caixa do mercado com um cliente que esqueceu a carteira no carro. Abrir mais caixas ajuda até haver mais esquecidos. Pedir que ele espere de lado resolve.

**Para ir mais fundo:** um cliente que gera cem vezes mais eventos que os outros é o mesmo problema com outra cara, e volta na 5.6.

### Agora, depois, exagero

**Agora (1 a 5 pessoas):** receber com assinatura, tabela de ids, fila no próprio Postgres e a comparação diária. Para enviar a um ou dois parceiros conhecidos, ponha na configuração os endereços combinados, em vez de um campo livre. **Quando crescer:** campo livre pede proxy de saída, limite por destino e tela de envios; um serviço pronto de webhooks costuma sair mais barato que construir. **Exagero, por enquanto:** montar a sua plataforma de eventos para três clientes.

## Marcos

`node .claude/scripts/trilha.js milestone 3.3 <id>`:

- `receber-com-seguranca`: ele diz o que a assinatura prova, por que o corpo é cru e o que a hora evita. *Conceito:* a assinatura confere, a hora é de dois minutos atrás, e é a terceira vez que esse aviso chega. É ataque? O que o sistema deve responder? Caça quem responde com erro, e faz o provedor insistir.
- `receber-com-confiabilidade`: ele descreve anotar, enfileirar, responder e reconsultar, com o motivo de cada um. *Previsão, antes:* a rota de dez linhas da abertura, num dia em que uma em cada quatro consultas ao provedor passa do prazo que ele espera. O que acontece com esses pagamentos? *Aplicação:* no sistema dele, entre gravar e responder, onde cabe uma queda? Caça quem deduplica com `select` antes, e quem responde 2xx antes de gravar.
- `enviar-webhook`: ele descreve um envio que o outro lado consegue conferir, reconhecer e encerrar. *Conceito:* na segunda tentativa, o que muda e o que não muda nos três cabeçalhos, e o que quebraria no cliente se o id mudasse? Caça quem gera id novo a cada tentativa.
- `borda-de-saida`: ele diz por que conferir a URL no cadastro não basta e o que um limite por destino protege. *Aplicação:* no sistema dele, existe algum lugar em que o servidor abre um endereço escrito por usuário (foto por link, importar de URL, ferramenta do agente)? O que esse servidor alcança? Caça quem só pensa em webhook.

## Laboratório

O laboratório 3.3 leva de 35 a 45 minutos, no computador. É opcional para concluir a aula, e é nele que a ideia assenta. Na pasta `oficina-arquitetura`:

```
node ../arquitetura/oficina-kit/kit.mjs preparar 3.3
```

Ele abre `labs/3.3/LEIA.md` e segue os passos com o Claude da oficina. É a sexta-feira da abertura: 60 pagamentos, o Agendê caindo no meio, avisos repetidos, um falso e um velho. Antes de rodar, ele escreve a previsão. O código de partida deixa perto de 27 pagamentos sem crédito e 22 créditos a mais.

Primeiro ele arruma só quem envia, e o resultado parece piorar: ninguém fica sem crédito, e os créditos a mais passam de 60. Pare aí com ele: insistir sem que o outro lado reconheça a repetição troca um erro por outro. Depois ele arruma quem recebe, até sobrar zero dos dois. Então:

```
node ../arquitetura/oficina-kit/kit.mjs conferir 3.3
```

A conferência roda o dia inteiro de novo, com o código dele, e leva perto de um minuto. Quando voltar, pergunte: das três peças (id anotado, fila, espera crescente), qual ele teria esquecido, e quem perceberia primeiro? Em produção, a fila pode ser esta mesma (`pg-boss`), a do Supabase ou a da Vercel, e quem envia em volume usa um serviço de webhooks. Pelo celular, faça a conversa em cima das quatro decisões do marco `receber-com-confiabilidade`, e o laboratório fica para depois.

## Para fixar

No fim, ele deveria conseguir dizer, sem olhar:

- Webhook chega pelo menos uma vez, em qualquer ordem. Repetido é normal, e a resposta certa é 200 sem efeito.
- 2xx é promessa: só depois de anotar o id e a tarefa, juntos, no banco.
- O aviso avisa, a API confirma.
- Quem envia mantém o id, renova a hora, espaça com sorteio e para no 410.
- Quem abre endereço escrito por outro precisa de uma saída que não alcance a própria casa.
- No meu sistema, o webhook que hoje faz o trabalho dentro da requisição é ___.

Próxima: Q3, Quiz do módulo 3.
