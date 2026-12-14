---
name: aula-2-1
description: Aula 2.1, HTTP cru e o proxy de interceptação. O aluno lê o tráfego do próprio app como texto, reescreve qualquer parte de uma requisição no Burp e entende por que o que o frontend esconde não é controle. Carregue apenas quando o estado indicar esta aula.
user-invocable: false
---

# Aula 2.1: HTTP cru e o proxy de interceptação

**Goal:** o aluno enxerga cada requisição do próprio app como texto que o atacante escreve por inteiro, põe o Burp no meio com o navegador de laboratório, sabe o que significa confiar numa CA raiz, reescreve preço, quantidade e ID no Repeater e sai com a regra de que tudo que importa é decidido ou conferido no servidor.

Contexto para discorrer, do seu jeito: abra por uma tela que ele já fez. O botão "Finalizar" só acende quando o formulário está certo, o preço vem preenchido, o cliente não consegue mexer. Parece controlado. Agora pergunte: quando o cliente clica, o que exatamente chega ao servidor? Não chega o botão, nem a tela, nem o React. Chega um bloco de texto, e qualquer pessoa consegue escrever um bloco de texto.

Essa é a aula inteira, e é a base do resto da trilha: todo ataque daqui para a frente é alguém mandando um texto que a tela dele nunca mandaria. O caminho tem cinco paradas: ver o texto; pôr uma ferramenta no meio para alterá-lo; entender o poder que essa ferramenta pede para ler HTTPS; usá-la contra o que o frontend "protege"; e ler o texto que as bibliotecas mandam por ele. A frase para voltar sempre: **tudo que chega ao servidor foi escrito por quem manda**.

Fica para depois: cookies e sessão (2.2), origem e CSRF (2.3), JWT por dentro (3.4), RLS (M5), campos extras no corpo (7.1), guarda de chaves (8.1).

## Antes de começar

- **Superfície de ataque** (1.1): todo lugar em que o sistema aceita algo de fora. Hoje ele vê como esse "algo" é por dentro.
- **Cliente e servidor:** o navegador roda na máquina do usuário; o servidor roda na sua. O código que está do lado de lá pertence, na prática, a quem está do lado de lá.
- **A oficina e o navegador do Burp** (0.2): a caixa sem credenciais e o navegador de laboratório. Confira no estado se a 0.2 passou; sem ela, a sala funciona igual e o laboratório espera.

Se ele fez a Infraestrutura 2.4, as versões do HTTP já são conhecidas: não as reabra.

## Como explicar

### http-texto

**Comece por:** peça que ele imagine o servidor como alguém que só recebe cartas. A carta diz "sou o app da loja, o cliente quer 2 cafés". O que, na carta, prova que foi o app que escreveu?

**A ideia:** quando a página precisa de algo, o navegador escreve uma mensagem de texto e manda: é a **requisição**. O servidor lê, decide e manda outro texto de volta: a **resposta**. As duas têm a mesma forma: uma primeira linha, alguns cabeçalhos (pares `nome: valor`), uma linha vazia e o corpo.

**Mostre:** um pedido de verdade, cru. Leia de cima para baixo.

```http
POST /api/pedidos?origem=site HTTP/1.1        ← método, caminho e query
Host: app.loja.com.br                         ← para qual site é a mensagem
Origin: https://app.loja.com.br               ← de qual página ela partiu
User-Agent: Mozilla/5.0 (Windows NT 10.0)     ← que programa diz ser
Cookie: sessao=abc123                         ← quem diz ser
Content-Type: application/json
                                              ← linha vazia: acabou o cabeçalho
{"produto":"cafe","quantidade":2}             ← corpo

HTTP/1.1 201 Created                          ← status: deu certo, criei
Content-Type: application/json

{"pedido":881,"total":"36.00"}
```

Agora a pergunta que importa: quais dessas linhas o usuário pode mudar? Todas. Caminho, query, corpo, campo oculto, `Cookie`, `Host`, `Origin`, `User-Agent`, `X-Forwarded-For`. O navegador preenche por costume, mas não é o único programa capaz de escrever texto. O `curl`, um comando de terminal, manda o que você pedir. Aqui, para um app rodando na própria máquina:

```bash
curl -X POST http://localhost:3000/api/pedidos \
  -H "User-Agent: Mozilla/5.0" -H "Content-Type: application/json" \
  -d '{"produto":"cafe","quantidade":-50}'
```

Se ele for colar, é no terminal da oficina: a barra no fim da linha e as aspas são de bash, e o PowerShell as lê de outro jeito.

Depois que isso assentar, apresente os **métodos**, o verbo da primeira linha. Cada um carrega uma promessa. `GET`, `HEAD` e `OPTIONS` são *seguros*: prometem só consultar, sem mudar nada. `PUT` e `DELETE` são *idempotentes*: repetir deixa o servidor no mesmo estado que fazer uma vez (apagar duas vezes o pedido 881 termina igual a apagar uma). `POST` não promete nada: repetir pode criar dois pedidos. É promessa, não trava; se o código dele apaga algo num `GET`, o HTTP não impede.

Quebrar a promessa custa caro porque o resto do mundo acredita nela: navegadores e frameworks pré-carregam links, robôs de busca os seguem, caches guardam respostas de `GET`. Um `GET /apagar?id=3` pode ser disparado sem ninguém clicar, e abre o ataque da 2.3.

**Onde confunde:** faça antes a pergunta do marco, e só depois desfaça o engano. O navegador de fato proíbe que um *script* escolha `Origin`, `Host` ou `Cookie`. Essa regra existe para proteger o usuário de **outro site** aberto no navegador dele, e a 2.3 se apoia nela. Ela não protege o seu servidor do próprio usuário, que larga o navegador e usa `curl`. O mesmo cabeçalho serve para uma defesa e não serve para a outra.

**Se ele travar:** abra o DevTools numa página qualquer, aba de rede, clique numa linha e mostre os cabeçalhos. Depois use a opção de copiar a requisição como `curl` e pergunte: "se eu colar isto no terminal e trocar um número, o servidor tem como saber?".

**Para ir mais fundo:**
- O Supabase recusa a chave secreta com 401 quando o `User-Agent` parece de navegador, e a própria documentação avisa que o atacante continua usando a chave por outras ferramentas. É trava contra engano, não controle: bom exemplo de cabeçalho usado do jeito certo.
- O status também fala. Responder 403 para um pedido que existe e 404 para um que não existe conta ao curioso quais existem.
- HTTP/2 e HTTP/3 mudam a embalagem (binária, várias mensagens juntas, HTTP/3 sobre QUIC), não o significado. A RFC 9110 define método, cabeçalho e status separados da versão, e é o significado que o atacante edita.
- Idempotência volta no webhook de pagamento (7.4).

### proxy

**Comece por:** "o DevTools mostra a carta. E se você quisesse abrir o envelope, riscar uma palavra e mandar seguir?". Para isso é preciso estar no caminho.

**A ideia:** um **proxy de interceptação** é um programa que fica entre o navegador e o servidor. O navegador entrega a mensagem a ele, ele mostra a você e depois repassa. Como passa por ele, ele também pode alterar. O da trilha é o Burp Suite Community.

Três partes bastam:

| Parte | Para quê | Quando usar |
|---|---|---|
| **HTTP history** | lista tudo que já passou | primeiro: use o app normalmente e depois leia aqui |
| **Repeater** | guarda uma requisição para editar e reenviar quantas vezes quiser | quase sempre: é onde se testa uma ideia |
| **Intercept** | segura cada mensagem até você liberar | raramente: quando precisa mudar algo antes de chegar |

**Mostre:**

```
navegador do Burp ──► Burp ──► servidor
                       │
                       ├─ History:   GET /api/pedidos/881   → 200, o meu pedido
                       └─ Repeater:  GET /api/pedidos/882   → 200, o pedido de outra pessoa (!)
```

A segunda linha é o teste mais produtivo que existe: pegar uma requisição que funciona, mudar **uma** coisa e comparar as respostas. O jeito de pensar, campo por campo: e se este valor fosse outro, faltasse, viesse duas vezes, fosse negativo, fosse de outra loja?

**Onde confunde:** o Repeater não passa pela tela. Ele reenvia o texto direto ao servidor, então nenhum JavaScript do app roda e a página aberta não muda sozinha; recarregue para ver o efeito. E, se o navegador parecer travado, quase sempre é o Intercept ligado segurando a mensagem.

**Se ele travar:** o Burp é o carteiro que lê, e às vezes corrige, a carta. Quebra aqui: numa invasão, o carteiro espiona os outros; no laboratório, quem manda a carta é você mesmo.

**Para ir mais fundo:** nada disso exige o Burp. "Copiar como cURL" no DevTools, mais um editor, faz o papel do Repeater. O Burp também registra WebSocket, que volta na 2.3.

### ca-raiz

**Comece por:** "o HTTPS existe para que ninguém no meio do caminho leia a conversa. O Burp está no meio e lê. O HTTPS falhou?". Deixe ele arriscar.

**A ideia:** em passos. Primeiro: no HTTPS, o servidor se apresenta com um **certificado**, um documento que diz "eu sou `app.loja.com.br`". Segundo: qualquer um escreve um documento desses, então ele precisa da assinatura de uma **autoridade certificadora** (CA). Terceiro: a sua máquina traz uma lista de CAs em que confia sem perguntar, as **CAs raiz**. Se a assinatura é de uma delas, aparece o cadeado.

O Burp usa essa regra a favor dele. Ele cria uma CA própria, e para cada site que você visita fabrica na hora um certificado assinado por ela. O navegador do Burp aceita porque já vem confiando nessa CA. O HTTPS não falhou: ele fez o que mandaram, que é confiar em quem está na lista.

**Mostre:** a mesma visita, nos dois navegadores.

```
Navegador do dia a dia
  app.loja.com.br  ◄── assinado por uma CA pública, que está na lista          cadeado ok

Navegador do Burp
  navegador ◄──HTTPS 1──► Burp ◄──HTTPS 2──► app.loja.com.br
       "app.loja.com.br", assinado pela CA do Burp, que só este navegador aceita   cadeado ok
```

São duas conversas cifradas, e no meio o Burp lê em claro. Daí a conclusão: instalar uma CA raiz no *sistema* é dizer à máquina inteira "aceite qualquer site que esta chave assinar". Quem tiver a chave privada dessa CA e conseguir ficar no caminho do seu tráfego lê e altera o banco, o GitHub e o Supabase, com cadeado e sem aviso. Por isso a trilha usa o navegador embutido do Burp e não instala nada no sistema (0.2).

**Onde confunde:** "tem cadeado, então falo com o site verdadeiro". O cadeado diz que alguém *em quem a sua máquina confia* garantiu o nome. A segurança é a da lista.

**Se ele travar:** a CA é o cartório, e o certificado é a assinatura reconhecida. Instalar uma CA raiz é aceitar tudo que um cartório novo carimbar, inclusive um documento dizendo que outra pessoa é você.

**Para ir mais fundo:** empresas fazem isso de propósito nas máquinas dos funcionários, para inspecionar o tráfego (inspeção TLS). O Burp gera uma CA diferente em cada instalação, e a documentação dele avisa: quem obtiver a chave privada pode ficar no meio das suas conexões, mesmo com o Burp desligado. O mecanismo completo do TLS é da Infraestrutura 2.5, revisto na 3.2.

### front-nao-protege

**Comece por:** a pergunta de previsão do marco, antes de explicar. Peça uma resposta concreta: que números chegam ao handler?

**A ideia:** tudo que roda no navegador roda na máquina de quem ataca. Botão desabilitado, campo `readonly`, `<input type="hidden">`, preço no JSON do carrinho, papel no estado do React ou no `localStorage`, schema zod no formulário: cada um ajuda o usuário honesto a não errar, e nenhum segura quem escreve a requisição à mão. Validar na tela é cortesia; validar no servidor é controle. Faça os dois, sabendo qual é qual.

**Mostre:** a tela, o que chegou e o conserto.

```tsx
// na tela: botão travado acima de 10 unidades, preço escondido
<input type="hidden" name="preco" value="18.00" />
<button disabled={quantidade > 10}>Finalizar</button>
```

```http
POST /api/pedidos HTTP/1.1          ← pelo Repeater, sem tela nenhuma

{"produto_id":"7c9e6679-7425-40de-944b-e07fc1f90ae7","quantidade":500,"preco":0.01}
```

```ts
// errado: acredita no que veio
const { quantidade, preco } = await req.json()
const total = quantidade * preco                       // 5,00 em vez de 9.000,00

// certo: do corpo só sai o que o cliente pode escolher
const Pedido = z.object({
  produto_id: z.uuid(),
  quantidade: z.number().int().min(1).max(10),         // a regra roda aqui, no servidor
})
const lido = Pedido.safeParse(await req.json())
if (!lido.success) return Response.json({ erro: 'pedido inválido' }, { status: 400 })
const { data: produto } = await supabase
  .from('produtos').select('preco_centavos').eq('id', lido.data.produto_id).single()
if (!produto) return Response.json({ erro: 'produto não existe' }, { status: 404 })
const total = lido.data.quantidade * produto.preco_centavos
```

O `preco` enviado some: não está no schema, e ninguém o usa. Generalize em quatro linhas, que ele pode levar para qualquer sistema:

| O valor | De onde o servidor tira |
|---|---|
| preço | do banco |
| quem é o dono | da sessão |
| papel (admin, cliente) | do banco, pelo usuário da sessão |
| quantidade, data, texto | do cliente, conferido contra uma regra no servidor |

**Onde confunde:** "mas eu uso o mesmo schema zod nos dois lados". O arquivo pode ser o mesmo; só protege se o *servidor* o executar. E Server Action parece função interna, mas é um endereço que recebe POST: a documentação do Next.js manda tratá-la como alcançável direto e conferir autenticação e autorização dentro de cada uma.

**Se ele travar:** um restaurante em que o cliente escreve o próprio preço na comanda e o caixa cobra o que está escrito. Ninguém diria "mas o cardápio mostra o preço certo".

**Para ir mais fundo:** quantidade negativa é o teste favorito porque inverte a conta: a loja passa a dever ao cliente (o desafio "Payback Time" do Juice Shop). No ASVS, o 2.2.2 (nível 1) diz que validação no cliente melhora a usabilidade e não pode ser tratada como controle de segurança, e o 2.2.1 pede a regra positiva: aceitar só o que se espera, em vez de listar o que se proíbe.

### ler-o-sdk

**Comece por:** uma linha que ele já escreveu cem vezes: `supabase.from('pedidos').select(...)`. "O que sai do navegador quando isto roda?"

**A ideia:** um SDK não tem canal secreto com o serviço. Ele é um escritor de requisições: transforma a sua linha em texto e manda. Quando você lê esse texto, duas coisas aparecem: o que o cliente *escolheu* (e portanto pode trocar) e qual *chave* viajou (e portanto está à vista).

**Mostre:** primeiro o Supabase, com projeto fictício.

```ts
supabase.from('pedidos').select('id,total_centavos').eq('status', 'pago')
```

```http
GET /rest/v1/pedidos?select=id%2Ctotal_centavos&status=eq.pago HTTP/1.1
Host: projeto-ficticio.supabase.co
apikey: sb_publishable_EXEMPLO                 ← pública por desenho: diz qual projeto
Authorization: Bearer <JWT do usuário>         ← quem está logado: um crachá assinado no login (3.4)
```

Quem recebe é o **PostgREST**, o programa do Supabase que transforma o banco em API. O `%2C` é só a vírgula, escrita do jeito que a URL pede; é assim que ela aparece no Burp.

O `.eq()` virou um pedaço da URL. No Repeater, apague `&status=eq.pago` e voltam todos os status; troque o valor de `select=` por `*` e voltam todas as colunas. O filtro é um *pedido* do cliente. Quem decide quais linhas ele pode ver é o banco, com as regras de RLS (M5).

Agora o LLM. O SDK também é um POST, com outra espécie de chave:

```http
POST /v1/messages HTTP/1.1
Host: api.anthropic.com
Authorization: Bearer <chave secreta, só no servidor>
anthropic-version: 2026-10-21
Content-Type: application/json

{"model":"…","max_tokens":512,"messages":[{"role":"user","content":"…"}]}
```

Essa chave gasta o dinheiro do dono, e não há RLS atrás dela. Se a chamada sair do navegador, qualquer visitante a lê no DevTools. Então ela só pode existir num trecho do caminho:

```
navegador ──── pergunta, cookie ────► seu servidor ──── pergunta + CHAVE ────► provedor do LLM
           aqui a chave nunca aparece               só aqui
```

**Onde confunde:** tratar as duas chaves do mesmo jeito. A publicável do Supabase pode ser vista, porque a proteção está na regra do banco. A do LLM não pode, porque a proteção é ela mesma.

**Se ele travar:** peça que ele aponte, nas duas requisições, só a linha da chave, e responda: "se eu copiar isto, o que ganho?". Na primeira, o que o RLS permitir. Na segunda, a conta dele.

**Para ir mais fundo:** na OpenAI o caminho é `/v1/chat/completions` (ou `/v1/responses`), também com `Authorization: Bearer`. A Anthropic ainda aceita a chave no cabeçalho antigo, `x-api-key`. Os dois SDKs recusam rodar no navegador a menos que você escreva `dangerouslyAllowBrowser`; o nome é o aviso. O certo é uma rota sua, com login e limite de uso (8.1).

## Marcos

`node .claude/scripts/trilha.js milestone 2.1 <id>`:

- `http-texto`: ele lê requisição e resposta cruas, sabe que todo campo, cabeçalho incluído, é escrito por quem manda, e o que é método seguro e idempotente. *Conceito:* o `fetch` não deixa um script definir o cabeçalho `Origin`; então o servidor pode usar o `Origin` para saber que foi mesmo o app dele que chamou? Caça quem confunde regra do navegador, que protege a vítima de outro site, com garantia do servidor contra quem tem `curl`.
- `proxy`: ele sabe onde o Burp fica e quando usar History, Repeater e Intercept.
- `ca-raiz`: ele sabe por que o Burp precisa do certificado dele para ver HTTPS, que quem tem a chave de uma CA raiz instalada pode ler e alterar o HTTPS da máquina, e por isso a do Burp fica só no navegador do Burp.
- `front-nao-protege`: ele sabe que botão desabilitado, campo oculto e validação no cliente são UX. *Previsão, antes:* o botão de finalizar fica desabilitado acima de 10 unidades e o zod do formulário confere o preço; alguém manda quantidade 500 e preço 0,01 pelo Repeater; o que chega ao handler? Caça quem acha que o schema do formulário também roda no servidor.
- `ler-o-sdk`: ele lê as duas chamadas, a do supabase-js ao PostgREST (chave, JWT, filtro) e a do LLM (caminho, cabeçalhos, corpo); sabe que o filtro é pedido do cliente e que a chave do LLM só pode existir no trecho entre o servidor e o provedor. *Aplicação:* a tela de pedidos chama `.eq('loja_id', minhaLoja)`; quem decide que o atendente da loja A não lê os pedidos da B? Caça quem trata o filtro da consulta como controle de acesso.

## Caso real

Superfish, 2014 e 2015. A partir de setembro de 2014, a Lenovo vendeu alguns modelos de computador com um programa de anúncios pré-instalado. Para pôr anúncio dentro de página HTTPS, ele fez o que o Burp faz: instalou uma CA raiz no sistema e passou a abrir e refazer toda conexão. Só que a CA era a mesma em todas as máquinas, e a chave privada saía do próprio programa. Quem a extraísse podia fabricar um certificado de banco ou de e-mail que aqueles computadores aceitariam sem aviso. O governo dos Estados Unidos publicou um alerta em fevereiro de 2015, com um detalhe que vale contar: desinstalar o programa não removia o certificado.

Conte depois do marco `ca-raiz`. A lição: CA raiz instalada é um poder que fica, mesmo quando você já esqueceu quem a pôs lá.

## Laboratório

**O que dá para fazer hoje.** A parte do Balcão, o app da trilha, ainda não foi publicada: o `./balcao subir` avisa isso. Hoje ele faz o passo 1 inteiro e, no lugar dos passos 2 e 3, o lab 06 do vulnerable-node, que é a mesma falha (o preço que o servidor aceita do cliente) numa loja do kit. Extra, no navegador: [Excessive trust in client-side controls](https://portswigger.net/web-security/logic-flaws/examples/lab-logic-flaws-excessive-trust-in-client-side-controls), gratuito, da PortSwigger. O resto do passo 4 fica para depois, sem prejuízo da aula.

Para o lab 06, na caixa, `cd ~/oficina/kit && ./oficina subir vulnerable-node` (na primeira vez leva alguns minutos). O comando mostra o endereço: `http://127.0.0.1:8888` no Docker Desktop. No Burp, ele compra em Checkout com o cartão de teste `4242 4242 4242 4242`, acha no History o valor que não devia ir do navegador, prevê, altera no Repeater e reenvia. *Esperado:* o pedido confirmado com 0,01 €. A correção é em `~/alvos/vulnerable-node/routes/orders.js`, seguida de `./oficina refazer vulnerable-node`; a mesma requisição passa a cobrar 129,00 €. O roteiro com a resposta está em `~/alvos/vulnerable-node/docs/labs/06-price-tamper-checkout.md`: só depois de tentar.

**Corrigir o que atacou.** O preço ele já corrigiu no código, acima. Falta reconhecer a mesma falha onde não há campo nenhum para alterar: no Juice Shop, nenhuma tela edita produto, e o servidor aceita a edição assim mesmo. É o desafio de código *Product Tampering*.

- **Abra**, com a loja do passo 1 de pé, `http://127.0.0.1:3080/#/coding-challenge/changeProductChallenge` (na VM, `http://<IP-DA-VM>:3000` e o mesmo final). Abre direto, mesmo sem ter feito o ataque. A página é em inglês, e o aviso de cookies cobre o botão Submit: feche-o antes. As correções saem em ordem sorteada; leia o que muda, não o número.
- **Procure** (etapa *Find It*) a linha que deixou a porta aberta. É a do `PUT` em `/api/Products/:id`, que alguém comentou: a rota continua existindo, e ninguém confere nada.
- **Escolha** (etapa *Fix It*) a que nega `POST` e `PUT` no servidor, com `denyAll()`. A que engana só traz de volta o `isAuthorized()`: passa a exigir login, e qualquer cliente logado continua mudando os produtos da loja.
- **Entendeu se** ele explica por que a falta do botão nunca protegeu essa rota, e diz que pedido mandaria no Repeater para provar a correção: um `PUT` com a sessão de um cliente comum, que tem de voltar recusado.

Na oficina, em outra janela, com o navegador do Burp. É ★: ensina o que a sala não ensina. Uns 40 minutos. Os comandos rodam na caixa, em `~/oficina/kit`. O Juice Shop sobe com `./oficina subir`, e abre em `http://127.0.0.1:3080` no Docker Desktop ou em `http://<IP da caixa>:3000` na VM. O Balcão sobe com `./balcao subir`, e o endereço sai em `./balcao url`; quem usa a VM deixa aberto, no computador, `node oficina-kit/tunel.mjs`, porque o Balcão só abre em `localhost`.

1. **Juice Shop.** Crie uma conta, ponha um item na cesta e ache no HTTP history a requisição que muda a quantidade e a que lê a cesta. Mande as duas ao Repeater. Na primeira, troque a quantidade por um número negativo; na segunda, o número da cesta por outro. *Esperado:* a segunda devolve a cesta de outra pessoa, e o placar marca "View Basket". A primeira aceita o negativo; se ele fechar o pedido assim, o placar marca "Payback Time". *Se sair diferente:* um 401 quer dizer que a requisição foi sem o `Authorization`, então mande ao Repeater uma feita já logado; um 304 sem corpo some se você apagar a linha `If-None-Match`.
2. **Balcão, loja de teste.** Faça um pedido normal e ache, no History, um valor do checkout que o servidor não deveria aceitar do cliente. Antes de reenviar, ele prevê o resultado. Altere no Repeater e reenvie. *Esperado:* o pedido é criado, e a tela de pedidos mostra o valor alterado: virou verdade no banco. *Se vier 400:* leia a mensagem; em geral o corpo perdeu uma vírgula ou uma aspa.
3. **Corrija** no código do Balcão: o servidor recalcula a partir do banco, e o corpo carrega só o que o cliente pode escolher, validado no servidor. Reenvie a mesma requisição alterada. *Esperado:* o pedido sai com o valor do catálogo, ou é recusado. Se o valor falso ainda passar, o código continua lendo aquele campo do corpo em algum lugar.
4. **Leia dois SDKs** no History. (a) Na tela de pedidos, a chamada a `/rest/v1/`: anote a chave, o `Authorization` e o filtro. (b) Numa loja de plano pago (no Balcão, a Bicicletaria Boreal; as contas saem em `./balcao contas`), pergunte algo ao chatbot (LLM falso, sem custo) e anote caminho, cabeçalhos e corpo. *Esperado:* em (b) não há chave de LLM; o navegador fala com o servidor do Balcão. Ele compara com a requisição ao provedor mostrada em sala e diz em qual trecho a chave apareceria.

Ele traz para a sala: a requisição original e a alterada (texto do Repeater), o pedido gravado com o valor falso, o reenvio depois da correção, as duas chamadas do passo 4 anotadas e, numa frase, a checagem que faltou. Passa se a frase diz o que o servidor devia decidir sozinho e se ele aponta em qual trecho a chave do LLM viajaria. `./balcao conferir 2.1` confirma de fora, sem dizer onde estava a falha.

Sem o Balcão à mão, o passo 1 vale sozinho, e o 4(a) vale com um app dele rodando na própria máquina.

## Para fixar

No fim, ele deveria conseguir dizer, sem olhar:

- O servidor só recebe texto, e qualquer linha desse texto pode ter sido escrita à mão.
- O que a tela esconde ou trava ajuda o usuário honesto; não segura ninguém.
- Preço vem do banco, dono vem da sessão; do cliente eu só aceito escolha, e confiro no servidor.
- Quem tem a chave de uma CA raiz da minha máquina pode ser qualquer site para mim.
- No meu sistema, um valor que hoje vem do cliente e não deveria é ___.

Onde isso entra: em cada rota e Server Action dele, a primeira leitura do corpo responde à pergunta "o que aqui é escolha do cliente e o que eu devia buscar sozinho?".

Próxima: 2.2, Cookies, sessão no navegador e onde mora o token. Gancho: no History de hoje havia um cabeçalho `Cookie` em quase toda requisição; amanhã ele descobre o que decide quando esse cookie vai junto e quem consegue lê-lo.
