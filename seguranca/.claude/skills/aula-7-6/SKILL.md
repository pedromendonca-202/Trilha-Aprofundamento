---
name: aula-7-6
description: Aula 7.6, lógica de negócio e pagamentos, do fluxo como máquina de estados e dos números que o cliente manda aos limites do negócio escritos e impostos no banco, ao checkout hospedado e à confirmação de transação. Carregue apenas quando o estado indicar esta aula.
user-invocable: false
---

# Aula 7.6: Lógica de negócio e pagamentos

**Goal:** o aluno acha falhas de lógica que nenhum scanner acha (etapa pulada, número negativo, arredondamento, limite só na tela, plano trocado sem pagar), escreve os limites do negócio por usuário e no total e impõe cada um no servidor ou no banco, nunca toca em dado de cartão porque usa checkout hospedado com o webhook como fonte da verdade, e reconfirma ação de alto risco mostrando o que muda e quanto.

Contexto para discorrer, do seu jeito: abra por um carrinho. Um teclado de R$ 1.290,00, quantidade 1. Uma caneta de R$ 5,00, quantidade **menos duzentas**. Total: R$ 290,00. O site cobra, aprova e entrega o teclado. Nenhum código malicioso, nenhuma senha roubada, nenhum erro no log. O programa multiplicou e somou certo.

É isso que separa esta aula das outras. Numa injeção, o código faz algo que ninguém escreveu. Numa **falha de lógica**, ele faz exatamente o que foi escrito, e a regra é que deixou uma brecha. Por isso nenhum scanner acha: para a máquina, "-200" é um número como outro. Só quem sabe o que a loja *quis dizer* percebe que aquilo não faz sentido. É a parte da segurança em que conhecer o negócio vale mais que conhecer ataque, e em que o agente que escreve código mais precisa do aluno.

O atacante trabalha com uma pergunta só: *o que o dev supôs que eu nunca faria?* Cada marco é uma suposição que cai: que ninguém pula uma tela; que ninguém digita número estranho; que o limite da tela é o limite; que quem chegou na página de sucesso pagou; e que o que foi confirmado é o que vai ser executado. Fica para depois: fazer duas coisas ao mesmo tempo para furar o limite (7.7) e revisar código atrás disso (8.5). Fila e confiabilidade do webhook são da Arquitetura 3.3.

## Antes de começar

- **O corpo é do cliente** (2.1): tudo que o navegador manda pode ser trocado. Lá, o checkout do Balcão aceitou o preço que veio no pedido.
- **Schema estrito** (7.1): escrever quais campos entram, de que tipo e em que faixa.
- **Webhook verificado** (7.4): o aviso do provedor, com assinatura conferida, e o valor reconsultado na API dele.
- **PostgREST** (5.2): no Supabase, o cliente pode falar direto com o banco usando o próprio login, sem passar pela sua tela nem pela sua rota.

## Como explicar

### maquina-de-estados

**Comece por:** a pergunta de previsão do marco, a do `/sucesso?pedido=42`.

**A ideia:** um pedido vive em etapas: rascunho, aguardando pagamento, pago, enviado. O dev desenha as telas nessa ordem e, sem perceber, supõe que o usuário anda por elas na ordem. Só que tela é sugestão. Cada etapa é uma URL, e qualquer um chama qualquer URL, na ordem que quiser, quantas vezes quiser.

A saída é tirar a ordem da tela e pôr no servidor. Escreva os **estados** possíveis e as **passagens** permitidas entre eles, cada uma com quem pode fazê-la. O nome é máquina de estados. A rota não pergunta "o que você quer?"; pergunta "de onde você está vindo?".

**Mostre:** o desenho, depois o código errado e o certo.

```
rascunho ──cliente fecha──► aguardando_pagamento ──PROVEDOR avisa──► pago ──loja envia──► enviado
                                     │
                                     └──prazo acaba──► cancelado
Toda seta que não está aqui é proibida. Repare em quem manda na seta do meio.
```

```ts
// errado: chegar na página virou prova de pagamento
export default async function Sucesso({ searchParams }) {
  const { pedido } = await searchParams
  await db.query("update pedidos set status = 'pago' where id = $1", [pedido])
}
```

```sql
-- certo: a passagem só acontece se o estado anterior for o esperado
update pedidos set status = 'pago'
 where id = $1 and status = 'aguardando_pagamento'
returning id;
-- 1 linha: aconteceu agora.   0 linhas: não estava nesse estado. Não mude nada.
```

Rode mentalmente duas vezes seguidas com ele: a segunda devolve zero linhas. A mesma condição que impede pular etapa impede repetir.

Zero linhas pede uma pergunta: em que estado ele está?

- Já `pago`: é aviso repetido. Responda 2xx e siga (7.4).
- `cancelado`: é dinheiro que entrou para um pedido morto, como um boleto pago depois do prazo. Registre, avise uma pessoa e responda 2xx também; insistir não muda o estado.
- Quem pediu foi o usuário, pulando uma etapa: recuse.

A classe é grande. O onboarding que libera o painel porque o cliente "já passou" pela verificação de email. O login que pede a senha numa tela e o segundo fator na seguinte, e que deixa a pessoa abrir a terceira sem o segundo. Num laboratório da PortSwigger, basta repetir o pedido da página de confirmação: a compra se conclui sem cobrar nada.

**Onde confunde:** "ninguém conhece essa URL". Quem fez uma compra de verdade conhece: ela apareceu no navegador dele. Depois é só trocar o número.

**Se ele travar:** o brinquedo do parque com altura mínima. Medir na entrada da fila só funciona se houver uma fila só. Quem confere é o operador, na porta do brinquedo, toda vez.

**Para ir mais fundo:** a data entra na máquina também (cancelar só até 24 horas antes). Guarde quem fez cada passagem e quando: é a trilha que resolve a disputa depois. No ASVS 5.0, 2.3.1 pede que o fluxo só ande na ordem esperada e sem pular passo.

### numeros

**Comece por:** volte ao carrinho da caneta e pergunte onde ele poria a checagem. Muita gente responde "total maior que zero". Faça a conta junto: 1.290 menos 1.000 dá 290. Passa.

**A ideia:** quando o dev escreve `quantidade`, ele imagina 1, 2, 3. O tipo do dado aceita muito mais: zero, negativo, meio, um número gigante, "nada". Cada um desses faz o código correto dar um resultado absurdo. A defesa é dizer a faixa **de cada número**, na entrada, antes de qualquer conta. O total não serve de rede: nele, um absurdo esconde o outro.

**Mostre:** a bateria de valores estranhos e o que cada um provoca.

| Valor | O que acontece sem checagem |
|---|---|
| `-200` | vira desconto |
| `0` | cria pedido vazio, ou zera uma divisão |
| `1.5` | meio item, num produto que se vende inteiro |
| `999999999999` | em linguagens com inteiro de tamanho fixo, estoura e vira negativo; no Postgres, dá erro; no JavaScript, a conta com ele passa do ponto em que os inteiros são exatos |

```ts
quantidade: z.number().int().positive().max(99)       // recusa todos os da tabela
```

```sql
alter table itens_pedido add constraint quantidade_faz_sentido check (quantidade between 1 and 99);
```

As duas, porque a rota não é a única porta: pelo PostgREST se chega ao banco sem passar por ela.

Agora o dinheiro. Peça que ele adivinhe antes de abrir o console do navegador:

```js
0.1 + 0.2                  // 0.30000000000000004
19.99 * 100                // 1998.9999999999998
Math.trunc(19.99 * 100)    // 1998       ← um centavo sumiu
```

O computador guarda `0.1` em binário, e em binário ele não tem fim, como 1/3 em decimal. Por isso dinheiro se guarda em **centavos inteiros**, ou em `numeric` no banco, e nunca em `float`.

E arredondar é decisão de negócio, não detalhe. Cem adesivos de cinco centavos, com 10% de desconto: arredondando cada um, 4,5 vira 5 e o desconto some (R$ 5,00); arredondando no fim, sai por R$ 4,50. Quem escolhe errado dá, ou perde, dinheiro em todo pedido. Escolha, escreva e teste.

**Onde confunde:** validar cada campo e esquecer a *combinação*. Entrega antes do pedido. Cupom de primeira compra no décimo. A promoção "10% acima de R$ 1.000": a pessoa enche o carrinho, aplica o cupom e tira os itens. O desconto fica. Toda regra que depende do carrinho se recalcula no fechamento.

**Se ele travar:** um caixa que recebe menos duzentas canetas. O humano ri. O programa não tem onde rir, a não ser que alguém escreva.

**Para ir mais fundo:** preço, desconto e moeda nunca vêm do cliente; ele manda o ID e a quantidade. Se o produto vende em mais de uma moeda, 100 é cem centavos de quê? Guarde a moeda junto. O ASVS 2.1.2 pede documentar as combinações que precisam fazer sentido, e o 2.2.3, que o servidor as confira.

### limites-escritos

**Comece por:** "quantas lojas o seu plano grátis permite?". Ele responde na hora. "E quem recusa a quarta?". O silêncio é a aula.

**A ideia:** todo negócio tem limites: quantas lojas, quantos convites, quantos créditos por mês. Eles costumam morar na cabeça de alguém, na página de preços e no botão que some. Nenhum desses três recusa nada. Um limite só existe se algum código diz não, num lugar por onde todo mundo passa.

Então são dois trabalhos. Primeiro, **escrever** os limites, por usuário *e no total*, porque quem cria cem contas respeita o limite de cada uma (7.3). Depois, para cada linha, apontar **quem impõe** e ter um teste que tenta furar sem usar a tela.

**Mostre:** o documento, com a coluna que dói.

| Limite do plano grátis | Por quê | Quem impõe |
|---|---|---|
| 3 lojas por conta | é o que separa do plano pago | *só o botão que some* |
| 100 créditos de IA por mês | cada um custa dinheiro | função no banco |
| 5 convites pendentes | convite vira spam | rota |
| **no total:** 1.000 contas grátis por dia | fraude em massa | *ninguém* |

Cada itálico é uma falha aberta. Para a primeira linha, a pessoa não precisa do botão:

```bash
curl -X POST "$SUPABASE_URL/rest/v1/lojas" \
  -H "apikey: $CHAVE_PUBLICA" -H "Authorization: Bearer $MEU_LOGIN" \
  -H 'Content-Type: application/json' \
  -d '{"dono_id": "<meu id>", "nome": "quarta loja"}'
# 201 Created
```

Não há nada forjado aí: é o login dela, criando uma loja dela. O RLS confere de *quem* é a loja, e está tudo certo. Ele não conta.

Quem conta é um gatilho (*trigger*), um pedaço de código que o banco roda antes de cada gravação, venha de onde vier:

```sql
create function limitar_lojas() returns trigger
language plpgsql security definer set search_path = '' as $$
begin
  if tg_op = 'UPDATE' and new.dono_id = old.dono_id then return new; end if;   -- não mudou de dono
  if (select plano from public.perfis where id = new.dono_id) = 'gratis'
     and (select count(*) from public.lojas where dono_id = new.dono_id) >= 3 then
    raise exception 'O plano grátis permite até 3 lojas.';
  end if;
  return new;
end $$;

create trigger limitar_lojas
  before insert or update of dono_id on lojas
  for each row execute function limitar_lojas();
```

A primeira linha deixa quem já tem três lojas editar o nome de uma delas. E o `security definer` faz a função rodar com o poder de quem a criou, para contar todas as lojas mesmo que o RLS esconda alguma (5.3).

**Onde confunde:** "eu já valido na Server Action". Ela protege a porta dela. O PostgREST é outra porta, e a API antiga, outra. O banco é o corredor por onde todas passam.

**Se ele travar:** a placa "lotação máxima: 40 pessoas". A placa não conta ninguém. Quem limita é a catraca.

**Para ir mais fundo:**
- Por que não uma policy com `with check` que conta as lojas? Porque ela fura com um pedido só. A API aceita uma *lista* de linhas num `POST`, vira um único `INSERT`, e a contagem dentro da policy não enxerga as linhas do próprio comando: num teste com Postgres 17, cinco lojas entraram de uma vez. O gatilho por linha enxerga as anteriores e barrou a quarta.
- Repare no `update of dono_id`: sem ele, a pessoa cria a loja em outra conta e transfere.
- De nada serve o gatilho se a pessoa consegue escrever `plano: 'pro'` no próprio perfil (7.1).
- Avise: contar e gravar são dois passos, e dois pedidos no mesmo instante podem ler "2 lojas" os dois. A trava é a 7.7.
- Rebaixar de plano é um limite esquecido: quem tinha 10 lojas no pago e voltou ao grátis fica com quantas?
- O ASVS 5.0 pede os dois trabalhos no nível 2: documentar os limites por usuário e no total (2.1.3) e implementá-los como documentados (2.3.2).

### checkout-hospedado

**Comece por:** "o número do cartão do seu cliente passa pelo seu servidor?". Se ele não sabe, descubram juntos: em qual endereço está a página onde se digita o cartão?

**A ideia:** são duas decisões, e as duas tiram peso das suas costas.

A primeira: **não toque no cartão**. No checkout hospedado (Stripe Checkout, Mercado Pago, Asaas e outros), o cliente digita o número numa página do provedor. Você nunca vê, então não pode vazar. Quem recebe cartão segue um padrão de segurança chamado PCI DSS; lidando com o número diretamente, a conta pode passar de 300 controles. Com a página do provedor, a sua parte encolhe muito. Não zera: você ainda declara conformidade todo ano.

A segunda: **não acredite no navegador sobre o pagamento**. São dois caminhos de volta, e só um é prova. O navegador do cliente volta para a sua página de sucesso: isso é cortesia. O webhook verificado, com o valor reconsultado, é o fato.

**Mostre:** quem carrega o quê.

```
navegador                    seu servidor                       provedor
   │── "quero o pacote 3" ──────►│                                  │
   │                             │  preço: do SEU banco             │
   │                             │  pedido 42: aguardando_pagamento │
   │                             │── cobre R$ 490,00, ref. 42 ─────►│
   │◄── vá para esta página ─────│                                  │
   │── cartão ─────────────────────────────────────────────────────►│
   │                             │◄──── webhook assinado: ref. 42 ──│  ← libera AQUI
   │◄── volta para /sucesso ────────────────────────────────────────│  ← só mostra o estado
```

Aponte as duas mentiras que esse desenho impede. O navegador só disse *o que* quer, nunca *quanto custa*. E `/sucesso` confere que o pedido é de quem está logado (5.1) e lê o estado, sem escrever: se o aviso ainda não chegou, a página diz "estamos confirmando".

E o erro no sentido oposto também acontece: a pessoa paga, a internet cai, e ela nunca chega em `/sucesso`. Quem libera ali deixa um cliente honesto sem o produto.

**Onde confunde:** "uso Stripe, então o pagamento está seguro". O provedor cobra certinho o valor que você mandar. Se o valor veio do navegador, ele cobra certinho um centavo. Conte o caso real aqui.

**Se ele travar:** o restaurante em que a maquininha é do banco. O garçom não anota o número do cartão num papel. E quem diz que pagou é a maquininha, não o cliente se levantando da mesa.

**Para ir mais fundo:**
- A Stripe avisa que a função que entrega o pedido pode ser chamada várias vezes, *inclusive ao mesmo tempo*, para a mesma compra. A entrega precisa ser idempotente (7.4), e o "ao mesmo tempo" é a 7.7. Alguns meios de pagamento, como boleto, só confirmam dias depois.
- **Chargeback:** o dono do cartão contesta a compra no banco dele. O valor volta para ele, sai do seu saldo, e em geral há uma tarifa. Segundo a Stripe, a contestação costuma caber em até 120 dias. Por isso a compra com cartão roubado aparece bem depois da entrega. Para você é um estado a mais na máquina: o que acontece com o acesso quando o pagamento é contestado?
- **Teste grátis abusado:** a mesma pessoa com emails novos. Pedir um meio de pagamento encarece a repetição, e o provedor devolve uma "impressão digital" do cartão que permite contar testes por cartão sem guardar o número.
- Trocar de plano é checkout também: o recurso do plano maior só liga quando o pagamento dele confirma, e desliga quando a assinatura acaba.

### confirmar-transacao

**Comece por:** uma tela com a frase "Tem certeza?" e o botão "Sim". Pergunte: certeza *de quê*?

**A ideia:** algumas ações são caras e difíceis de desfazer: trocar a conta bancária que recebe as vendas, transferir créditos, apagar a loja. Nelas, estar logado é pouco: pode ser uma sessão roubada (4.2), ou a própria pessoa sendo enganada. Vale pedir uma confirmação nova, com código ou passkey.

Mas o que a torna útil não é o código. É **o que a pessoa vê** e **a que o código está preso**. Duas regras:

1. A tela, ou a mensagem com o código, mostra o que muda e quanto: "Repasses passarão a ir para a conta final 8841, em nome de J. Souza". O princípio se chama *o que você vê é o que você assina*.
2. O código vale para *aqueles* dados, uma vez, por poucos minutos. Quem confirmou "R$ 100 para X" não autorizou "R$ 1.000 para Y".

**Mostre:** o ataque e a defesa.

```
errado   1. pede confirmação: transferir 100 créditos para a loja X        → código 493021
         2. envia: código=493021, valor=1000, destino=Y                    → aceito!
            (o servidor conferiu o código e usou os dados que chegaram depois)

certo    1. o servidor GRAVA {valor: 100, destino: X} e manda o código
         2. envia: código=493021                                           → executa o que está gravado
```

```sql
update confirmacoes set usada_em = now()
 where id = $1 and usuario_id = $2 and codigo_hash = $3
   and usada_em is null and expira_em > now() and tentativas < 5
returning acao, dados;        -- execute ISTO, e nada que veio no pedido
```

Cada condição fecha um abuso. Peça que ele diga qual: outra pessoa usando o código; usar duas vezes; usar amanhã; chutar os seis dígitos (some 1 em `tentativas` a cada erro).

**Onde confunde:** "eu peço a senha de novo, então está confirmado". A senha prova quem é. Não prova o que a pessoa achou que estava fazendo.

**Se ele travar:** assinar um cheque em branco e assinar um cheque preenchido. A assinatura é a mesma; o que ela autoriza, não.

**Para ir mais fundo:** o segundo passo que recebe os dados de novo tem nome: checagem num momento, uso em outro (TOCTOU), e volta na 7.7. Avise pelo canal antigo *depois* de mudar: trocou a conta de repasse, email para o dono, com um jeito de contestar. Uma carência de 24 horas antes do primeiro repasse na conta nova segura o golpe que passou por tudo. E, se um agente de IA executa ações no sistema, é esta tela que ele precisa acionar (9.4).

## Marcos

`node .claude/scripts/trilha.js milestone 7.6 <id>`:

- `maquina-de-estados`: ele desenha o fluxo como estados e transições e faz cada rota conferir o estado anterior no servidor. *Previsão, antes:* depois do pagamento, o provedor manda o cliente para `/sucesso?pedido=42`, e essa página marca o pedido como pago. O que um cliente que nunca pagou faz? Caça quem acha que a página de retorno só é alcançada por quem passou pelo pagamento.
- `numeros`: ele testa negativo, zero, fração, estouro e arredondamento, e guarda dinheiro em centavos inteiros. *Conceito:* o carrinho valida que o total é maior que zero. Isso impede o abuso da quantidade negativa? (Não: basta o item caro sobrar um pouco acima do desconto. A faixa é de cada item.) Caça quem valida o total e esquece cada item. Se a resposta já saiu no "Comece por", pergunte pela combinação: o cupom "10% acima de R$ 1.000" e o que acontece se ele tirar itens depois.
- `limites-escritos`: ele escreve os limites por usuário e no total e impõe cada um no banco ou no servidor, com teste que chama a API sem a tela.
- `checkout-hospedado`: ele não toca no cartão, manda o preço do servidor e trata o webhook verificado como fonte da verdade, com entrega idempotente. *Aplicação:* uma escola de idiomas vende pacotes de 10 aulas; como você monta a compra para que nem o preço nem a liberação das aulas dependam do que o navegador manda? Caça quem libera as aulas na página de retorno ou monta o valor no frontend.
- `confirmar-transacao`: ele reconfirma ação de alto risco mostrando o que muda e quanto, com a confirmação amarrada aos dados, de uso único e com prazo.

## Caso real

McDelivery, o sistema de entrega do McDonald's na Índia (oeste e sul), 2024. Conte no marco `checkout-hospedado`. O pesquisador, do site Eaton Works, quis ver se conseguia mudar o preço do pedido. Na hora de pagar, não conseguiu: o servidor montava os dados da cobrança e os assinava com uma chave privada antes de mandar para o provedor de pagamento. Mudou um número, a assinatura quebrou. Ele mesmo elogia o desenho.

Então deu um passo para trás e olhou o carrinho. A rota que atualizava os itens aceitava também o campo do preço. Ele pôs uma rúpia, cerca de um centavo de dólar, fechou a compra de novo, e o servidor assinou o preço falso com a chave verdadeira. O provedor cobrou exatamente o que lhe pediram. Ele cancelou o pedido em seguida, para não causar prejuízo.

Cada peça estava certa, e o número errado entrou antes de todas. É a 7.1 (um campo que o cliente não deveria escrever), a 7.4 (assinatura prova origem, não verdade) e esta aula. O relato foi feito pelo programa de recompensas da empresa em julho de 2024; em setembro estava tudo corrigido, e o texto saiu em dezembro. Faça o contraste em uma linha: ele tinha um programa que autorizava o teste. O aluno testa no que é dele.

## Laboratório

**O que dá para fazer hoje.** Os passos 1 e 2 valem como estão: o vulnerable-node já está no kit, e os labs da PortSwigger são gratuitos: [High-level logic vulnerability](https://portswigger.net/web-security/logic-flaws/examples/lab-logic-flaws-high-level) (nível Apprentice, o mais fácil) e [Insufficient workflow validation](https://portswigger.net/web-security/logic-flaws/examples/lab-logic-flaws-insufficient-workflow-validation) (Practitioner, o médio). Os passos 3 e 4 usam o Balcão, que ainda não foi publicado. No lugar deles, a página de preços de um projeto dele, em `localhost`.

- **Conferir:** escreva cada promessa da página numa linha do `limites.md` e diga quem impõe cada uma. Com uma conta de teste, passe do limite chamando a API direto, sem a tela. Entrou?
- **Corrigir:** leve esse limite para um gatilho no banco, como o da aula.
- **Como saber que ficou certo:** a mesma chamada é recusada com a mensagem do gatilho, mandar várias linhas num pedido só também, e quem está dentro do limite continua criando.

**Corrigir o que atacou.** O primeiro lab cai por uma quantidade negativa. A rota do aquecimento, no vulnerable-node, tem as duas falhas: aceita o preço e aceita qualquer quantidade. Se ele corrigiu o preço na 2.1, o passo 1 já cobra 129 euros, e falta a segunda.

1. **Corrija** em `~/alvos/vulnerable-node/routes/orders.js`, no lugar da linha `const amount = ...` (e das linhas da correção da 2.1, se ele a fez), e em `item` use `quantity: quantidade`:

   ```js
   const quantidade = Number(b.quantity);
   if (!Number.isInteger(quantidade) || quantidade < 1 || quantidade > 50) return res.status(400).send("quantidade inválida");
   const { rows: achados } = await db.productById(parseInt(b.product_id, 10));
   if (!achados[0]) return res.status(400).send("produto desconhecido");
   const amount = achados[0].price_cents * quantidade;
   ```

2. **Compare** com a correção do roteiro do lab, que usa `Math.max(1, ...)`. Ela troca `-1` por `1` sem avisar, e não tem teto: com uma quantidade enorme, a conta estoura no banco e a tela mostra erro 500. Recusar deixa claro que ninguém pediu aquilo pela tela.
3. **Confira.** `./oficina refazer vulnerable-node` e o `curl` do passo 1 com `quantity` em 1, 2, 0, -1, 1.5 e 999999999. *Esperado:* 129 e 258 euros nas duas primeiras, mesmo com `amount_cents=1`, e `quantidade inválida` nas outras quatro.

**Entendeu se** ele diz por que "o total tem de ser maior que zero" não fechava o lab (marco `numeros`), e onde poria o limite por cliente: no banco, e não nesta rota.

Ele traz para a sala: o `limites.md`, a chamada aceita antes e recusada depois, e o gatilho. O laboratório é opcional e não segura a aula.

Na oficina, outra janela, alvos locais. Opcional. Cerca de uma hora e meia; os passos 3 e 4 são os que mais valem.

1. **Aquecimento, no vulnerable-node** (`./oficina subir vulnerable-node`, lab 06). Compre um item de 129 euros por um centavo:

   ```bash
   curl -s -X POST http://$OFICINA_IP:8888/checkout \
     -d product_id=1 -d 'product_name=Mechanical Keyboard MK-ULTRA' -d quantity=1 \
     -d amount_cents=1 -d 'address=1 Main Street' \
     -d card_number=4242424242424242 -d cvv=123 | grep charged
   ```

   *Esperado:* a confirmação diz que cobrou 0.01 €. Leia a correção no roteiro do lab e diga qual linha decide o preço.
2. **Duas suposições, na PortSwigger Academy** (plataforma feita para ser atacada, conta gratuita): *High-level logic vulnerability* (quantidade negativa) e *Insufficient workflow validation* (etapa pulada). *Esperado:* o aviso de "solved" em cada um. *Se travar no primeiro:* o total precisa terminar positivo e caber no seu crédito.
3. **Balcão, os limites.** Escreva `limites.md` com o que a tela de planos promete no grátis, e acrescente os limites no total que você acha que faltam. Para cada um, descubra quem impõe, tentando furar pela API com o seu próprio login (a chave pública e o token estão no DevTools, como na 5.2). *Esperado:* um dos limites da tela não é imposto por ninguém; a resposta é 201 e a linha aparece. *Se todos recusarem:* confira se você chamou o banco direto, e não a mesma rota que a tela usa. Leia também a mensagem: recusa de limite fala do limite. No Balcão, o plano fica na tabela `profiles`, e uma loja precisa ainda de um `slug` único, de 3 a 40 letras minúsculas, números ou hífen; sem ele, o banco recusa por outro motivo.
4. **Correção.** Mova esse limite para um gatilho no banco e escreva o teste que chama a API direto. *Esperado:* a mesma chamada agora é recusada com a mensagem do gatilho. Teste também a partir de uma conta nova, mandando num `POST` só, como uma lista JSON, uma linha a mais do que o limite permite (quatro, se o limite é três): tem de ser recusada inteira.

Ele traz: `limites.md`, a violação antes (a requisição e a linha criada), o gatilho e as duas recusas depois. Peça que ele explique por que a checagem não ficou na rota. Passa se a mesma chamada direta à API agora é recusada pelo banco. `./balcao verificar 7.6` confirma de fora.

Sem o Balcão à mão, os passos 3 e 4 valem na página de preços de um app dele: cada promessa dela é uma linha do `limites.md`.

## Para fixar

No fim, ele deveria conseguir dizer, sem olhar:

- Falha de lógica não tem requisição errada: o código obedece a uma regra com brecha. Eu procuro o que supus que ninguém faria.
- Cada passagem de estado confere de onde veio, no banco.
- Cada número tem faixa, um por um; dinheiro é centavo inteiro; preço nunca vem do cliente.
- Limite que só existe na tela não existe.
- Quem diz que foi pago é o provedor, pelo webhook. A página de sucesso só mostra.

Onde isso entra: hoje, ele abre a própria página de preços e, para cada limite prometido, escreve o arquivo e a linha que recusam o excesso. No próximo pedido ao agente, essa tabela vai junto.

Próxima: 7.7, Condições de corrida. Gancho: hoje o banco passou a contar as lojas antes de deixar criar a quarta; na próxima, o atacante cria duas no mesmo instante, e as duas contagens leem o mesmo número.
