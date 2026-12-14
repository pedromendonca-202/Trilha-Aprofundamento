---
name: aula-7-4
description: Aula 7.4, Webhooks. Receber webhook verificando HMAC sobre o corpo cru, em tempo constante, com janela de timestamp e idempotência por ID, reconsultar o valor que importa, e enviar webhook sem abrir SSRF. Carregue apenas quando o estado indicar esta aula.
user-invocable: false
---

# Aula 7.4: Webhooks

**Goal:** o aluno sabe por que uma URL de webhook sem verificação é um botão público de "pagamento aprovado", verifica a assinatura HMAC sobre os bytes exatos que chegaram, compara em tempo constante, recusa evento velho e não processa o mesmo evento duas vezes, reconsulta no provedor o valor que importa, e, quando é ele quem envia webhook para a URL do cliente, assina, limita e não deixa a URL alcançar a rede interna.

Contexto para discorrer, do seu jeito: abra pelo momento mais feliz de quem vende pela internet. O cliente paga, e em segundos o sistema libera o acesso sozinho. Quem avisou o sistema? Não foi o navegador do cliente. Foi o provedor de pagamento, que chamou uma rota do servidor dele e disse "o pedido 42 foi pago". Agora a pergunta da aula: como o servidor sabe que era mesmo o provedor?

Na maioria dos projetos feitos às pressas, ele não sabe. A rota recebe um JSON e acredita. O fio dos marcos é uma conversa com desconfiança crescente: qualquer um pode chamar; então exija uma assinatura; confira a assinatura sem dar pistas; mesmo assinado, o aviso pode ser velho, repetido ou incompleto; e, no fim, inverta os papéis, com o sistema dele mandando avisos para o endereço que um cliente digitou. Fica para depois: o webhook do n8n (7.5), o pagamento como regra de negócio (7.6) e o que acontece quando dois avisos chegam no mesmo instante (7.7). Fila, nova tentativa e ordem são da Arquitetura 3.3 e 5.2; se ele fez, fique na verificação.

## Antes de começar

- **Webhook:** o contrário de uma consulta. Em vez de o seu servidor perguntar toda hora "já pagou?", o provedor chama uma URL sua quando acontece. Você recebe um `POST` comum, com um JSON no corpo.
- **HMAC** (3.1): um código calculado com a mensagem e uma chave secreta. Só quem tem a chave produz o código certo, e mudar uma letra da mensagem muda o código inteiro.
- **SSRF** (6.3): fazer o servidor da vítima buscar um endereço escolhido pelo atacante, inclusive um que só existe na rede interna.
- **Falhar fechado** (6.7): se a checagem não deu certo, a resposta é "não".

## Como explicar

### url-publica

**Comece por:** peça que ele imagine a rota de webhook do sistema dele. "Quem, no mundo, consegue chamar essa URL?" A resposta instintiva é "o provedor".

**A ideia:** a URL precisa ser pública, porque o provedor está na internet e tem de alcançá-la. E, se ele alcança, todo mundo alcança. Também não é segredo: está no código, no log, no painel, e `/api/webhooks/pagamento` qualquer um adivinha. O que separa um aviso verdadeiro de um falso não é o endereço. É uma prova que venha junto com a mensagem.

**Mostre:** o atacante fez um pedido de verdade, recebeu o número 42, não pagou, e digitou isto:

```bash
curl -X POST https://app.exemplo.test/api/webhooks/pagamento \
  -H 'Content-Type: application/json' \
  -d '{"pedido": 42, "status": "aprovado"}'

# HTTP/1.1 200 OK          ← pedido liberado
```

Nenhuma senha, nenhuma ferramenta. A rota é um botão público de "pagamento aprovado". A própria Stripe avisa na documentação: sem verificação, um atacante manda eventos falsos para liberar pedidos e acesso.

Agora pergunte que prova ele exigiria, e ponha as respostas nesta tabela:

| Prova | O que garante | Onde fura |
|---|---|---|
| segredo na URL (`?chave=...`) | quem chama conhece a URL | URL aparece em log, print e histórico |
| token fixo num cabeçalho | quem chama conhece o token | quem o vê uma vez escreve a mensagem que quiser |
| **HMAC** | quem escreveu tem a chave, *e esta mensagem é dele* | a chave existe nos dois lados; se vazar de um, acabou |
| assinatura com chave privada | só o provedor consegue assinar | um pouco mais de trabalho; nem todo provedor oferece |

O salto está na terceira linha. As duas primeiras conferem *quem chama*. O HMAC confere *o que foi dito*.

**Onde confunde:** "eu só aceito os IPs do provedor, então estou protegido". Isso é uma boa segunda camada, e não substitui a assinatura: a lista muda, e IP é de rede, não de mensagem. A Stripe recomenda as duas juntas.

**Se ele travar:** alguém liga para a portaria do prédio e diz "aqui é da administração, pode liberar a chave do 42". O telefone da portaria é público. O porteiro não precisa de um número secreto; precisa de um jeito de conferir quem está falando.

**Para ir mais fundo:** use um segredo por endpoint e por ambiente. Com o mesmo segredo em teste e produção, um evento de teste, que o atacante gera de graça, passa como verdadeiro em produção. O Standard Webhooks, o formato que aparece no próximo marco, prefere a assinatura com chave privada (a assimétrica), porque nela vazar o que está no seu servidor não permite forjar nada. E a rota de webhook costuma precisar ficar fora da proteção contra CSRF (2.3), já que o provedor não tem token; a assinatura é o que entra no lugar.

### hmac-corpo-cru

**Comece por:** a pergunta de previsão do marco. Deixe ele se comprometer antes de ver qualquer código.

**A ideia:** o provedor calcula o HMAC da mensagem e manda o resultado num cabeçalho. Você refaz a conta, com a mesma chave, e compara. Se bate, a mensagem veio de quem tem a chave e ninguém mexeu nela.

A conta não é feita sobre "o conteúdo". É feita sobre **bytes**: cada espaço, cada vírgula. O JSON permite escrever o mesmo conteúdo de várias formas, e para o HMAC cada uma é outra mensagem. Então a regra é: guarde o texto exatamente como chegou, o **corpo cru**; confira a assinatura sobre ele; só depois transforme em objeto.

**Mostre:** um arquivo que roda em qualquer máquina com Node.

```js
// bytes.mjs
import { createHmac } from 'node:crypto'
const assina = (texto) => createHmac('sha256', 'segredo-de-teste').update(texto).digest('hex').slice(0, 16)

const chegou  = '{"pedido": 42, "valor": 50.00, "loja": "S\\u00e3o Jo\\u00e3o"}'
const refeito = JSON.stringify(JSON.parse(chegou))     // o que sobra depois do req.json()

console.log(chegou,  assina(chegou))
console.log(refeito, assina(refeito))
```

```
{"pedido": 42, "valor": 50.00, "loja": "S\u00e3o Jo\u00e3o"} 62a3b091fd789697
{"pedido":42,"valor":50,"loja":"São João"} e9f3c7b2b731560f
```

Peça que ele ache as três diferenças: os espaços, o `50.00` que virou `50`, o `\u00e3` que virou `ã`. O conteúdo é igual e a assinatura é outra. Volte à previsão: o evento legítimo é recusado, o dev conclui que "a verificação está com problema" e a desliga. É assim que muita rota acaba aberta.

Agora um aviso legítimo, inteiro. O formato é o do Standard Webhooks, uma especificação aberta que vários provedores seguem:

```
POST /api/webhooks/pagamento
webhook-id: msg_01                  ← o número deste evento
webhook-timestamp: 1797235200       ← a hora do envio, em segundos
webhook-signature: v1,BciKkWdZMD5ctfTWDVt453E1Llj6InPedEBs3mtSrf0=

{"pedido": 42, "valor": 50.00}
```

O que se assina não é só o corpo. É `id.hora.corpo`, com um ponto entre as partes: `msg_01.1797235200.{"pedido": 42, "valor": 50.00}`. Na assinatura, `v1` é a versão do formato, e o que vem depois da vírgula é o HMAC em **base64**, um jeito de escrever bytes como texto. Esta é de verdade: quem tem o segredo fictício `whsec_Y2hhdmUtZmljdGljaWEtZGUtdGVzdGU=` refaz a conta e chega nela.

O servidor que recebe esse aviso, num Route Handler:

```ts
import { createHmac, timingSafeEqual } from 'node:crypto'

const chave = Buffer.from(process.env.WEBHOOK_SEGREDO!.replace('whsec_', ''), 'base64')

function assinaturaVale(h: Headers, cru: string) {
  const id = h.get('webhook-id'), quando = h.get('webhook-timestamp')
  if (!id || !quando || !(Math.abs(Date.now() / 1000 - Number(quando)) <= 300)) return false
  const certa = createHmac('sha256', chave).update(`${id}.${quando}.${cru}`).digest()
  return (h.get('webhook-signature') ?? '').split(' ').some((item) => {
    const [versao, valor] = item.split(',')
    const veio = Buffer.from(valor ?? '', 'base64')
    return versao === 'v1' && veio.length === certa.length && timingSafeEqual(veio, certa)
  })
}

export async function POST(req: Request) {
  const cru = await req.text()                          // 1. o texto, antes de tudo
  if (!assinaturaVale(req.headers, cru)) return new Response(null, { status: 401 })
  const evento = JSON.parse(cru)                        // 2. só agora vira objeto
  // ... 3. o resto desta aula
}
```

Leia com ele só três linhas agora: a que pega o texto, a que monta `id.quando.cru`, a que recusa. As outras duas peças, os 300 segundos e o `timingSafeEqual`, são os próximos marcos.

**Onde confunde:** "a assinatura passou, então confio no corpo". Depende do que foi assinado, e isso muda de provedor para provedor:

| Provedor | O que entra na conta |
|---|---|
| Standard Webhooks | `id.timestamp.corpo` |
| Stripe | `timestamp.corpo`. Os dois valores vêm num cabeçalho só: `Stripe-Signature: t=...,v1=...` |
| GitHub | só o corpo, sem horário |
| Mercado Pago | o `data.id`, o `x-request-id` e o horário. **O corpo fica de fora** |

Na última linha, a assinatura prova que houve um aviso sobre aquele ID. Todo o resto do JSON é conversa. O valor se busca na API.

**Se ele travar:** um lacre de cera numa carta. Você confere o lacre na carta como ela chegou. Se abrir, passar a limpo com a sua letra e fechar de novo, o texto é o mesmo e o lacre não vale mais.

**Para ir mais fundo:** o segredo `whsec_...` é texto em base64: a chave do HMAC são os bytes decodificados, e usar o texto inteiro recusa todo evento legítimo. Fora do App Router, o corpo cru exige configurar: `bodyParser: false` no Pages Router, `express.raw` só nessa rota no Express. Não invente `sha256(segredo + corpo)`: é a extensão de comprimento da 3.1. O cabeçalho do Standard Webhooks é uma lista separada por espaços para permitir trocar a chave sem parar: durante a troca vêm duas assinaturas, e basta uma bater. Na Stripe, o segredo antigo pode valer por até 7 dias; se ele *vazou*, expire na hora. Na vida real, prefira a biblioteca do provedor; escreva uma vez à mão para saber o que ela faz.

### tempo-constante

**Comece por:** um jogo. Ele pensa numa palavra de seis letras e você chuta. Se ele só diz "errado", são milhões de chutes. Se, sem querer, ele demora mais para responder quando a primeira letra está certa, quantos chutes você precisa?

**A ideia:** uma comparação comum anda da esquerda para a direita e pode parar na primeira diferença. Quanto mais do começo está certo, mais ela demora. A diferença é minúscula, e quem mede muitas vezes tira a média. O atacante acerta o primeiro byte, depois o segundo, e assim por diante, sem nunca ter visto a chave.

Veja o que ele ganha no fim: a assinatura certa para um corpo *que ele escolheu*. O seu servidor virou uma máquina de assinar mensagens dele. O Standard Webhooks chama isso de oráculo de assinatura.

A defesa é uma função que olha todos os bytes, sempre, e só responde no fim: a comparação em **tempo constante**.

**Mostre:** o desenho do vazamento (é o princípio, não uma medição):

```
assinatura certa    9f 3a c1 ...
chute 00 ...        para no 1º byte      ▏
chute 9f 00 ...     para no 2º byte      ▏▏        ← demorou mais: 9f está certo
chute 9f 3a 00 ...  para no 3º byte      ▏▏▏

um byte por vez     256 chutes por posição, em vez de 256 × 256 × 256 × ...
```

E a armadilha de quem troca `===` pela função certa com pressa:

```js
timingSafeEqual(Buffer.from('abc'), Buffer.alloc(32))
// RangeError: Input buffers must have the same byte length
```

Ela exige tamanhos iguais e lança erro quando não são. Por isso o código da aula confere o tamanho antes; tamanho de assinatura não é segredo. Sem essa linha, uma assinatura curta derruba a rota com erro 500, e, se houver um `catch` que segue adiante, é a 6.7 de novo.

**Onde confunde:** "isso é teórico, a rede tem ruído". O ruído atrapalha bastante, e o ataque pela internet é difícil. A resposta honesta é outra: a defesa custa uma linha, e a discussão sobre se ela é necessária custa mais.

**Se ele travar:** um cadeado de quatro números que faz um clique quando o primeiro está certo. Ninguém testa dez mil combinações: testa dez, ouve o clique, e vai para o próximo.

**Para ir mais fundo:** compare os bytes decodificados, e não os textos: o mesmo valor em hexadecimal pode vir em maiúsculas ou minúsculas. A documentação do Node avisa que a função só cuida dela mesma; o código em volta ainda pode vazar tempo. Responda 401 sem dizer qual checagem falhou. Vale para todo segredo que se compara, como chave de API e token de cron.

### replay-e-idempotencia

**Comece por:** "a assinatura confere. Posso liberar o pedido?". Deixe ele dizer que sim, e mostre três jeitos de se dar mal com uma assinatura perfeita.

**A ideia:** a assinatura diz quem escreveu e que ninguém mexeu. Não diz *quando*, nem *quantas vezes*, nem se *ainda é verdade*. Cada lacuna tem a sua peça:

1. **Quando.** Um evento verdadeiro capturado num log continua com assinatura válida para sempre. Reenviá-lo é o ataque de **replay**. Por isso o horário entra na conta assinada, e você recusa o que passou de cinco minutos. O atacante não consegue atualizar o horário: mudaria a mensagem.
2. **Quantas vezes.** Dentro dos cinco minutos, o mesmo evento pode chegar dez vezes. Nem precisa de atacante: se a sua resposta se perde, o provedor manda de novo, e ele está certo em fazer isso. Então cada evento tem um **ID**, você anota os que já tratou e ignora os repetidos. O nome disso é **idempotência**: fazer duas vezes dá no mesmo que fazer uma.
3. **Se ainda é verdade.** Quando o assunto é dinheiro, o aviso serve para saber *que algo aconteceu*. O que aconteceu, e quanto, você pergunta à API do provedor, com a sua chave, e confere com o que o *seu* banco esperava: se está mesmo paga, o valor, a moeda e a qual pedido pertence.

**Mostre:** primeiro, quem pega o quê. Tape a tabela e pergunte linha por linha.

| O que chega | assinatura | horário | ID | reconsulta |
|---|---|---|---|---|
| `curl` inventado | **recusa** | | | |
| evento real, capturado ontem | passa | **recusa** | | |
| o mesmo evento, 30 segundos depois | passa | passa | **ignora** | |
| evento real de R$ 1,00, para um pedido de R$ 500,00 | passa | passa | passa | **recusa** |

Depois, as duas últimas colunas no banco, numa operação só:

```sql
create function creditar(p_evento text, p_cobranca text, p_valor int) returns text
language plpgsql as $$
begin
  insert into eventos_vistos (id) values (p_evento) on conflict do nothing;
  if not found then return 'repetido'; end if;          -- já tratado: não credita

  update cobrancas set paga = true
   where id = p_cobranca and valor_centavos = p_valor and not paga;
  if not found then
    if exists (select 1 from cobrancas
                where id = p_cobranca and valor_centavos = p_valor and paga) then
      return 'já paga';                                  -- outro aviso, mesma cobrança
    end if;
    raise exception 'cobrança não confere';              -- desfaz tudo
  end if;

  update lojas l set creditos = l.creditos + c.creditos
    from cobrancas c where c.id = p_cobranca and l.id = c.loja_id;
  return 'creditado';
end $$;

revoke execute on function creditar from public, anon, authenticated;
```

Chamada duas vezes com o mesmo evento, ela responde `creditado` e depois `repetido`, e o saldo sobe uma vez só. Se vier outro evento, com outro ID, sobre a mesma cobrança, ela responde `já paga`, e o saldo também não muda. O `p_valor` é o que a API do provedor respondeu, não o que veio no JSON. A anotação do ID e o crédito estão na mesma transação: se uma falha, as duas somem, e a próxima tentativa do provedor encontra tudo limpo. E a última linha importa: no Supabase, função em `public` pode ser chamada pelo navegador. Sem o `revoke`, o botão público volta por outra porta.

**Onde confunde:** duas coisas. "O horário resolve replay": ele só encolhe a janela. E "evento repetido é erro, respondo 400": responda 2xx. Para o provedor, qualquer outra coisa quer dizer "não recebi", e ele vai insistir.

**Se ele travar:** um cheque. A assinatura prova que é do dono. A data diz se ainda vale. O número do cheque impede descontar duas vezes. E o caixa, num valor alto, liga para confirmar.

**Para ir mais fundo:**
- Guarde o ID por mais tempo que a janela. A Stripe tenta entregar por até três dias, com horário e assinatura novos a cada vez e o *mesmo* ID; quem apaga os IDs depois de cinco minutos credita de novo.
- Na Stripe, tolerância `0` desliga a checagem de horário, e no SDK do Mercado Pago ela só existe se você passar o valor. O relógio do servidor precisa estar certo (NTP).
- Responda rápido, e só depois de guardar. Uma transação curta, como a de cima, cabe na resposta; email, nota fiscal e LLM vão para uma fila (Arquitetura 3.3).
- A ordem não é garantida: "cancelado" pode chegar antes de "pago". Mais um motivo para perguntar o estado atual ao provedor.

### saida

**Comece por:** inverta a mesa. Agora é o sistema dele que avisa: o lojista cadastra uma URL e recebe "pedido novo". Pergunte: "que endereço você não gostaria que ele cadastrasse?".

**A ideia:** a URL é entrada do usuário, e quem vai visitá-la é o seu servidor. É a SSRF da 6.3 com convite: o recurso inteiro consiste em buscar o endereço que um estranho digitou. Pior, o cadastro acontece num dia e o envio em outro. O nome `avisos.loja.test` podia apontar para um lugar inocente na hora de cadastrar e apontar para `10.0.0.5`, dentro da sua rede, na hora de enviar. Quem decide para onde o nome aponta é o dono do domínio.

Então a checagem que vale é a do **IP, no momento de conectar**: descobrir o endereço, recusar se for interno e conectar *naquele* endereço, sem perguntar de novo.

**Mostre:** a entrega segura em Node, sem biblioteca de HTTP (só o `ipaddr.js`, que classifica endereços):

```js
import dns from 'node:dns/promises'
import https from 'node:https'
import ipaddr from 'ipaddr.js'

export async function entregar(urlDoCliente, corpo, cabecalhos) {
  const url = new URL(urlDoCliente)
  if (url.protocol !== 'https:') throw new Error('só https')
  const { address } = await dns.lookup(url.hostname.replace(/^\[|\]$/g, ''))    // resolve agora
  if (ipaddr.process(address).range() !== 'unicast') throw new Error('endereço interno: ' + address)

  return new Promise((ok, falhou) => {
    https.request({
      host: address,                     // conecta NO IP conferido
      servername: url.hostname,          // o certificado continua conferido pelo nome
      port: url.port || 443, path: url.pathname + url.search, method: 'POST',
      headers: { host: url.host, 'content-type': 'application/json', ...cabecalhos },
      signal: AbortSignal.timeout(15_000),
    }, (r) => { r.resume(); ok(r.statusCode) })        // não segue redirecionamento
      .on('error', falhou).end(corpo)
  })
}
```

```
https://localhost/                endereço interno: ::1          ← ou 127.0.0.1, conforme a máquina
https://2130706433/               endereço interno: 127.0.0.1
https://10.0.0.5.nip.io/          endereço interno: 10.0.0.5     ← nome público, IP interno
https://169.254.169.254/          endereço interno: 169.254.169.254
```

A terceira linha é a resposta do marco: o texto da URL não tem nada de errado.

**Onde confunde:** "eu valido a URL no cadastro". Vale como gentileza, para avisar quem digitou errado. Não protege: entre o cadastro e o envio, o dono do domínio muda o destino quando quiser. E um 302 leva para outro lugar depois da sua checagem; por isso resposta 3xx é falha, e não caminho.

**Se ele travar:** um serviço de entregas que aceita qualquer endereço. Um cliente escreve "a sala do cofre, no prédio de vocês". O entregador tem crachá e entra. O erro não foi confiar no cliente: foi dar a ele um entregador com crachá.

**Para ir mais fundo:**
- A defesa em volta, que segura quando o código falha: o envio sai de um processo numa rede que não alcança os serviços internos, ou passa por um proxy que filtra, como o Smokescreen, da Stripe.
- Os modos do bom remetente, no Standard Webhooks: assinar o que envia; prazo de 15 a 30 segundos; tentar de novo com intervalos crescentes e um pouco de sorteio, para não voltar tudo junto; parar quando o destino responde 410; um segredo por cliente.
- Não mostre ao cliente a resposta inteira do destino na tela de "últimas entregas": é o que transforma uma SSRF cega numa que lê.

## Marcos

`node .claude/scripts/trilha.js milestone 7.4 <id>`:

- `url-publica`: ele sabe que a URL não é segredo e que, sem verificação, o webhook é um botão público.
- `hmac-corpo-cru`: ele verifica sobre os bytes recebidos e sabe o que o provedor dele assina. *Previsão, antes:* o handler faz `const evento = await req.json()` e verifica a assinatura sobre `JSON.stringify(evento)`; o que acontece com o evento legítimo, e o que o dev costuma fazer em seguida? Caça quem acha que JSON é JSON.
- `tempo-constante`: ele sabe por que `===` vaza e como usar `timingSafeEqual` sem que ele lance erro.
- `replay-e-idempotencia`: ele sabe o que o timestamp fecha, o que só o ID fecha e o que só a reconsulta fecha. *Conceito:* com tolerância de 5 minutos, o que alguém que capturou um evento legítimo ainda consegue, e o que impede? (Reenviar quantas vezes quiser dentro da janela; o ID já anotado impede o segundo efeito.) Caça quem acha que timestamp resolve replay.
- `saida`: ele trata a URL cadastrada pelo cliente como SSRF. *Aplicação:* uma plataforma de cardápio digital deixa o restaurante cadastrar a URL de notificação; ele cadastra um domínio próprio que resolve para `10.0.0.5`. Onde você recusa, e por que conferir a string no cadastro não basta? Caça quem valida o texto da URL e não o IP no momento da conexão.

## Laboratório

**O que dá para fazer hoje.** O laboratório usa o Balcão e o provedor de pagamento falso dele, que ainda não foram publicados, e o kit não tem outro alvo para esta aula. Hoje a prática é numa rota de webhook de um projeto dele, em `localhost`, com segredo inventado. Sem projeto, o `bytes.mjs` da aula mostra o principal em qualquer máquina.

- **Conferir:** mande à rota um aviso inventado, sem assinatura. Se ela responder 2xx e mudar algo no banco, está aberta.
- **Corrigir:** use a `assinaturaVale` da aula (corpo cru, HMAC, tempo constante, cinco minutos) e guarde o ID do evento na mesma transação do efeito. Um script pequeno, com o mesmo segredo, assina os avisos de teste.
- **Como saber que ficou certo:** sem assinatura, com horário de dez minutos atrás ou com o corpo mudado, 401; o legítimo vale uma vez; repetido, responde 2xx e nada muda no banco.

**Corrigir o que atacou.** Antes da rota, ele ensaia a conferência contra um gabarito oficial. A GitHub publica um segredo, um corpo e a assinatura certa, só para teste, em [Validating webhook deliveries](https://docs.github.com/en/webhooks/using-webhooks/validating-webhook-deliveries). Ele escreve a função `confere` sozinho e só depois compara com esta:

```js
// confere.mjs
import { createHmac, timingSafeEqual } from 'node:crypto'

function confere(corpoCru, segredo, recebida) {
  const certa = createHmac('sha256', segredo).update(corpoCru).digest()
  const veio = Buffer.from(recebida.replace(/^sha256=/, ''), 'hex')
  return veio.length === certa.length && timingSafeEqual(veio, certa)
}

const SEGREDO = "It's a Secret to Everybody"
const CERTA = 'sha256=757107ea0eb2509fc211221cce984b8a37570b6d7586c22c46f4379c8b043e17'
console.log('legítimo:        ', confere('Hello, World!', SEGREDO, CERTA))
console.log('corpo mudado:    ', confere('Hello, World', SEGREDO, CERTA))
console.log('assinatura curta:', confere('Hello, World!', SEGREDO, 'sha256=75'))
console.log('sem assinatura:  ', confere('Hello, World!', SEGREDO, ''))
```

- **Esperado:** `true` e três vezes `false`, sem erro nenhum. *Se a terceira lançar `RangeError`:* falta conferir o tamanho antes, que é o marco `tempo-constante`.
- **Procure** o que esse formato não tem. A GitHub assina só o corpo: não há horário nem número do evento dentro da assinatura. **Corrija** na rota o que sobra para você: o efeito acontece uma vez só, mesmo que o aviso repita. Com um provedor que segue o Standard Webhooks, os dois vêm assinados, e a `assinaturaVale` da aula os confere.
- **Entendeu se** ele prevê, antes de rodar contra a própria rota, o resultado de cada teste da parte [Security Testing](https://cheatsheetseries.owasp.org/cheatsheets/Webhook_Security_Cheat_Sheet.html#security-testing) da folha da OWASP sobre webhooks.

Ele traz para a sala: a resposta e o estado do banco em cada um desses cinco envios, e a explicação de uma linha da verificação. O laboratório é opcional e não segura a aula.

★ Recomendado. Na oficina (`../oficina-seguranca`), em outra janela, com o Balcão. Cerca de uma hora.

1. **Forjar.** Com a conta de dono de uma loja (`./balcao contas`), comece a comprar um pacote de créditos e não pague; anote o código da cobrança. Sem ler o código do app, ache a rota que recebe a confirmação de pagamento e o que ela aceita, e mande com `curl` um aviso falso. *Esperado:* resposta 2xx e o crédito na loja, sem pagamento. *Se não achar a rota ou o formato:* todo provedor publica isso na documentação dele. Aqui, a documentação é o programa do provedor falso, `scripts/apoio/pagamentos.mjs`; ler o provedor não é ler o app.
2. **Verificar.** Antes de escrever, ele diz em que ordem vão as checagens. Depois, no Route Handler: corpo cru, HMAC-SHA256 no formato do Standard Webhooks com o segredo da oficina (lembre de decodificar o que vem depois de `whsec_`), tempo constante, cinco minutos de tolerância, tabela de IDs na mesma transação do crédito e reconsulta da cobrança no provedor falso. *Se tudo der 401, inclusive o legítimo:* imprima o texto que entrou na conta. Quase sempre é o corpo já transformado em objeto, ou o segredo usado sem decodificar.
3. **Atacar de novo.** Repita o `curl` do passo 1. Depois comece uma compra nova (a do passo 1 já foi creditada pelo aviso falso) e rode, nesta ordem:

   ```bash
   ./balcao pagamento enviar                      # legítimo: 2xx, credita
   ./balcao pagamento enviar --repetir <evento>   # o mesmo: 2xx, NÃO credita
   ./balcao pagamento enviar --velho              # assinado há 10 minutos: 401
   ./balcao pagamento enviar --adulterar          # corpo mudado depois de assinar: 401
   ```

   Confira a resposta e o saldo de créditos depois de cada linha. Nas duas primeiras, quem prova é o saldo: sobe uma vez e não sobe de novo. Nas duas últimas, quem prova é o 401: essas cobranças já foram pagas, então o saldo ficaria parado mesmo com a rota aberta.

Ele traz: o `curl` do passo 1 com a resposta antes e depois, a saída dos quatro comandos e o saldo ao lado de cada um. Peça que ele explique uma linha da verificação. Passa se: o forjado e o velho recebem 401; o replay responde 2xx sem creditar de novo; o legítimo credita uma vez. `./balcao verificar 7.4` confirma de fora.

Sem o Balcão à mão, o `bytes.mjs` da aula mostra o principal em qualquer máquina, e os passos 2 e 3 valem numa rota de webhook de um app dele em `localhost`, com um segredo inventado e um script pequeno que assina.

## Para fixar

No fim, ele deveria conseguir dizer, sem olhar:

- A URL do webhook é pública; o que prova a origem é a assinatura, não o endereço.
- Eu confiro os bytes que chegaram, e só depois transformo em objeto.
- O horário barra o velho, o ID barra o repetido, e a reconsulta barra o que não é mais verdade.
- Evento repetido recebe 2xx e não faz nada; o ID é anotado na mesma transação do efeito.
- Se um cliente digita a URL, eu confiro o IP na hora de conectar.

Onde isso entra: hoje, ele abre cada rota de webhook do sistema dele e procura duas coisas, `req.text()` e a comparação da assinatura. Rota que começa com `req.json()` e não confere nada está aberta agora.

Próxima: 7.5, Automações no-code: n8n, Make e Zapier como superfície. Gancho: o webhook de hoje está no seu código; na próxima, ele mora numa automação que guarda as chaves do seu cliente, e a URL pública vem sem autenticação de fábrica.
