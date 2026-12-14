---
name: aula-2-3
description: Aula 2.3, Same-origin, CSRF, CORS e WebSocket. O aluno sabe o que a same-origin policy bloqueia e o que deixa passar, defende mutações contra CSRF, configura CORS sem abrir a API e protege o handshake de WebSocket. Carregue apenas quando o estado indicar esta aula.
user-invocable: false
---

# Aula 2.3: Same-origin, CSRF, CORS e WebSocket

**Goal:** o aluno explica que o navegador deixa mandar requisição para outra origem e só não deixa ler a resposta, mostra por que CSRF ainda passa por `SameSite=Lax`, trata CORS como relaxamento, nunca controle de acesso, confere `Origin` no handshake de WebSocket e em toda mutação, e checa a origem de cada `postMessage`.

Contexto para discorrer, do seu jeito: abra por uma cena comum. A dona de uma loja está logada no painel numa aba. Na outra, ela abre um link que chegou por mensagem. As duas páginas rodam no mesmo navegador, e é esse navegador que guarda o cookie do painel. O que a segunda página consegue fazer com a primeira?

A resposta é menos óbvia do que parece, e quase todo mundo que constrói erra metade. A metade fácil: a página estranha não lê o painel. A difícil: ela consegue *mandar* coisas para o painel, e às vezes isso basta. Os cinco marcos saem daí: a regra do navegador, o ataque que vive no que ela permite, o mecanismo que a afrouxa de propósito e as duas portas em que ela não vale (WebSocket e conversa entre janelas).

Fica para depois: XSS, que derruba todas as defesas de origem (2.4), clickjacking (2.5), Realtime por canal (5.3).

## Antes de começar

- **O cookie vai sozinho** (2.2): o navegador o anexa a cada requisição que casa com ele, sem perguntar quem a disparou.
- **Origem e site** (2.2): origem é esquema, host e porta; site é o domínio registrado, sem ligar para subdomínio nem porta. `app.loja.com.br` e `promo.loja.com.br` são o mesmo site e origens diferentes. Retome com calma: a aula inteira depende disso.
- **`SameSite=Lax`** (2.2): vindo de outro site, o cookie só acompanha navegação por `GET`, como clicar num link.
- **`Origin`** (2.1): cabeçalho em que o navegador diz de qual página a requisição partiu. Script de página não consegue mentir nele; `curl` consegue.

Para o laboratório, confira se a correção da 2.2 está no Balcão; se ele pulou, `./balcao aplicar 2.2` na oficina.

## Como explicar

São cinco marcos densos. Se o tempo apertar, `postmessage` cabe em cinco minutos, e os "Para ir mais fundo" só entram se ele perguntar.

### sop

**Comece por:** a pergunta de previsão do marco. Peça duas respostas separadas: a requisição chega ao servidor? O atacante lê o que voltou?

**A ideia:** o navegador mantém páginas de donos diferentes lado a lado, então precisa de uma regra de convivência. É a **same-origin policy** (SOP): um script só lê respostas e páginas da própria origem. Guarde o verbo, *ler*. A regra quase nunca impede **enviar**. A web nasceu com páginas apontando umas para as outras: formulário envia para qualquer endereço, `<img>` carrega imagem de qualquer lugar, `<script>` e `<iframe>` também. Proibir o envio quebraria tudo isso.

**Mostre:** a página em `https://premio.example` roda isto, e a API não fala nada de CORS. Aqui é só leitura; ele roda o mesmo contra o Balcão no laboratório.

```js
const r = await fetch('https://app.loja.com.br/api/pedidos', { credentials: 'include' })
console.log(await r.text())
```

```
No servidor da loja:      GET /api/pedidos   Origin: https://premio.example   → respondeu 200
No console da página:     Access to fetch at 'https://app.loja.com.br/api/pedidos' from origin
                          'https://premio.example' has been blocked by CORS policy: No
                          'Access-Control-Allow-Origin' header is present on the requested resource.
```

O servidor trabalhou e respondeu. O navegador recebeu a resposta e se recusou a entregá-la ao script. Se o cookie foi junto é outra conta, a do `SameSite`: com `Lax` ele não vai nesse `fetch` vindo de outro site; com `None`, vai. Nos dois casos a página não lê.

| De outra origem | Sai? | O script de lá lê? |
|---|---|---|
| `fetch` simples | sim | não, a menos que o servidor libere |
| formulário | sim, e a aba muda de página | não |
| `<img>` | sim | vê que carregou, não lê os pixels |
| `<script>` | sim, e **executa** | não lê o texto, mas usa o que ele definir |
| `<iframe>` | sim, e aparece na tela | não lê o conteúdo |

**Onde confunde:** a mensagem vermelha "blocked by CORS policy" parece dizer que a requisição foi barrada. O que foi barrado foi a leitura. Se aquele `fetch` criasse um pedido, o pedido estaria criado.

**Se ele travar:** uma caixa de correio. Qualquer um põe carta na sua; só você abre e lê. A SOP cuida da chave da caixa, não de quem deposita. O próximo marco é sobre uma carta bem escrita.

**Para ir mais fundo:** como `<script>` executa código de qualquer origem, antes do CORS havia quem devolvesse dados dentro de um script para outro site ler: o JSONP. Ainda aparece em sistema antigo e entrega dado a qualquer página que o inclua. A regra também separa o armazenamento: cada origem tem o próprio `localStorage`. Cookie é exceção: segue o host, e não a origem. Duas portas do mesmo host dividem os cookies, e um subdomínio irmão não lê o que é só do host.

### csrf

**Comece por:** "se o atacante não lê nada, que mal ele faz?". Deixe ele pensar em ações que valem sem resposta: transferir, trocar o e-mail, apagar.

**A ideia:** junte duas coisas que ele já sabe. Outra página pode enviar requisição. O navegador anexa o cookie sozinho. Resultado: uma página estranha faz o navegador da vítima mandar uma ordem já autenticada, e o servidor vê um pedido normal, da pessoa certa. Isso é **CSRF** (*cross-site request forgery*). O atacante não roubou a sessão; usou o navegador que a tem.

**Mostre:** a página do atacante inteira.

```html
<form action="https://app.loja.com.br/api/conta/email" method="POST">
  <input type="hidden" name="email" value="atacante@exemplo.com" />
</form>
<script>document.forms[0].submit()</script>   <!-- basta abrir a página -->
```

Com `SameSite=Lax` declarado, esse `POST` vindo de `premio.example` chega **sem** o cookie e falha. É boa defesa, e muita gente para aqui. Mas há quatro jeitos de passar por ela:

| O furo | Por que o `Lax` deixa |
|---|---|
| Uma rota muda algo por `GET` | abrir um link é navegação, e navegação leva o cookie `Lax` |
| O framework aceita `?_method=POST` num `GET` | o navegador vê `GET`, o servidor executa como `POST` |
| O cookie não declarou `SameSite` | o `Lax` implícito do Chrome deixa `POST` por dois minutos; Firefox e Safari deixam sempre (2.2) |
| A página está num subdomínio irmão | `promo.loja.com.br` é o mesmo site: o cookie vai em qualquer método |

Então a defesa é uma pergunta feita no servidor: *esta ordem partiu da minha página?* O navegador já manda a resposta, no `Origin`.

```ts
// route handler: a conferência vem antes de ler a sessão
const MINHAS_ORIGENS = new Set(['https://app.loja.com.br'])

export async function POST(req: Request) {
  if (!MINHAS_ORIGENS.has(req.headers.get('origin') ?? '')) {
    return Response.json({ erro: 'origem recusada' }, { status: 403 })
  }
  // daqui para baixo: sessão, autorização e a mudança
}
```

Mais a regra que fecha o primeiro furo: mutação nunca por `GET`.

No stack dele, a pergunta prática é **de onde o servidor lê a sessão**. Se lê do cookie, há CSRF a tratar: é o caso de toda route handler e Server Action com `@supabase/ssr`. Se lê de um cabeçalho que só o JavaScript da página põe, não há: o supabase-js falando direto com o banco manda o JWT em `Authorization`, e nenhum formulário de fora consegue escrever isso.

**Onde confunde:** dois enganos. "Tenho `Lax`, acabou": releia a tabela. E "o Next.js já protege": as Server Actions só aceitam `POST` e comparam `Origin` com `Host`; a route handler, o `route.ts` que o agente cria com tanta facilidade, não tem nada disso.

**Se ele travar:** um cheque já assinado em cima da mesa. O ladrão não falsifica a assinatura; preenche o valor. O cookie é a assinatura, e o navegador assina tudo que sai para aquele banco.

**Para ir mais fundo:**
- `Sec-Fetch-Site` é outro cabeçalho do navegador, e vale `same-origin`, `same-site`, `cross-site` ou `none`. Aceitar só `same-origin` em mutação pega também o subdomínio irmão. Os navegadores grandes o mandam desde março de 2023; para os antigos, caia na conferência de `Origin`.
- A defesa clássica é o **token anti-CSRF**: o servidor põe um valor imprevisível no formulário e exige de volta. A página de fora não consegue lê-lo, por causa da SOP. Variantes: sincronizado (guardado na sessão) e *double-submit* assinado (em cookie e em campo, com assinatura).
- A comparação das Server Actions aceita também `X-Forwarded-Host`; atrás de proxy com outro domínio existe a opção `allowedOrigins`.
- No ASVS: 3.5.1 (a requisição sensível veio do próprio app) e 3.5.3 (nada sensível em `GET`), ambos nível 1.

### cors-nao-e-acl

**Comece por:** o dia em que o CORS deu erro e a busca, ou o agente, sugeriu `Access-Control-Allow-Origin: *`. "O que exatamente você liberou, e para quem?"

**A ideia:** às vezes você *quer* que outra origem leia a resposta: o site em `loja.com.br` consultando `api.loja.com.br`. **CORS** é o servidor abrindo uma exceção na regra de leitura: "a origem tal pode ler isto". Ele só afrouxa. Sem CORS nenhum, o navegador está no modo mais fechado.

Então CORS responde a "qual *página* pode ler, dentro do navegador de alguém". Não responde a "quem pode chamar a rota".

**Mostre:** os dois tipos de requisição.

```
Simples: GET, HEAD ou POST de formulário ou text/plain, sem cabeçalho especial
  navegador ── POST ──► servidor executa ──► resposta ──► o CORS decide se o script lê

Com preflight: JSON, PUT, DELETE ou cabeçalho próprio
  navegador ── OPTIONS "posso?" ──► servidor
            ◄── sem autorização ──   e o pedido de verdade nem sai
```

O primeiro desenho é a surpresa: a requisição simples **executa** antes de qualquer decisão. Ela existe desde os formulários, e por isso o navegador não pede licença. A consequência é prática: uma API que lê JSON sem conferir o `Content-Type` aceita o mesmo corpo enviado como `text/plain`, sem preflight, e vira alvo de CSRF.

Depois, o erro que vira vazamento:

```ts
// errado: devolve a origem que recebeu, seja qual for
headers.set('Access-Control-Allow-Origin', req.headers.get('origin') ?? '')
headers.set('Access-Control-Allow-Credentials', 'true')     // e deixa ir com cookie

// certo: lista fixa, comparação por igualdade
const PERMITIDAS = new Set(['https://loja.com.br'])
const origem = req.headers.get('origin') ?? ''
if (PERMITIDAS.has(origem)) {
  headers.set('Access-Control-Allow-Origin', origem)
  headers.set('Access-Control-Allow-Credentials', 'true')
}
headers.set('Vary', 'Origin')                                // o cache separa por origem
```

Na versão errada, uma página estranha lê o relatório da vítima logada. Quem consegue depende do cookie: com `None`, uma página de qualquer site; com `Lax`, só de um subdomínio irmão. Dois parentes do mesmo erro: aceitar a origem `null`, que o atacante produz com um iframe em sandbox, e comparar pelo fim do texto (`endsWith('loja.com.br')` aceita `atacanteloja.com.br`).

**Onde confunde:** "restringi o CORS ao meu domínio, agora só o meu app chama a API". Faça a pergunta do marco antes de responder. Quem obedece ao CORS é o navegador, e `curl` não é navegador. Quem protege a rota é autenticação e autorização.

**Se ele travar:** CORS é um bilhete que o servidor escreve para o *navegador*: "pode mostrar a resposta para a página tal". Quem chega sem navegador nunca lê o bilhete.

**Para ir mais fundo:** com credenciais, o navegador recusa o `*`. Sem credenciais o `*` serve para dado público, mas vaza numa API interna que confia só no endereço de rede: o navegador do funcionário vira a ponte entre a página estranha e a intranet. Desde a versão 142, o Chrome pede permissão ao usuário antes de um site público alcançar a rede local; não conte só com isso. Safari e Firefox também bloqueiam ou isolam cookie entre sites (2.2), o que reduz o caso `None`, mas também não é defesa sua. ASVS 3.4.2 (lista fixa) e 3.5.2 (não depender do preflight sem conferir `Content-Type` ou `Origin`), ambos nível 1. Streaming de LLM por SSE ou `fetch` é HTTP comum e segue estas mesmas regras.

### websocket

**Comece por:** "o chat da loja abre uma conexão que fica ligada. A regra de leitura vale para ela?". Não vale, e é isso que surpreende.

**A ideia:** um WebSocket começa como uma requisição HTTP, o **handshake**: um `GET` que pede "vamos mudar para conversa contínua". O navegador deixa qualquer página abrir um para qualquer endereço, sem SOP, sem preflight, sem CORS. Ele manda o `Origin` e os cookies que couberem, e deixa a decisão com o servidor. Se o servidor olha só o cookie, a página do atacante abre o chat *como a vítima*. E aqui ela também **lê**, porque a conversa é de mão dupla. O nome é *cross-site WebSocket hijacking* (CSWSH): um CSRF que enxerga.

**Mostre:** o handshake, sem as linhas `Sec-WebSocket-*` que o navegador põe sozinho.

```http
GET /chat HTTP/1.1
Host: app.loja.com.br
Upgrade: websocket
Connection: Upgrade
Origin: https://promo.loja.com.br         ← não é o app; alguém precisa olhar esta linha
Cookie: sessao=abc123                     ← mesmo site, então o cookie Lax foi
```

```js
// servidor Node com a biblioteca ws, criada com { noServer: true }
const PERMITIDAS = new Set(['https://app.loja.com.br'])
servidor.on('upgrade', (req, socket, head) => {
  if (!PERMITIDAS.has(req.headers.origin)) {
    socket.end('HTTP/1.1 403 Forbidden\r\nConnection: close\r\n\r\n')
    return
  }
  wss.handleUpgrade(req, socket, head, (ws) => wss.emit('connection', ws, req))
})
```

Fechar tem três partes:

- **`wss://`**, que é o WebSocket dentro do TLS, como o `https://`. Só em `localhost` o `ws://` serve.
- **`Origin` conferido, sempre**, como no código acima.
- **Um token só do canal**, quando ele não puder usar a sessão normal: o app pede o token antes, por uma rota já autenticada, e o apresenta ao abrir a conversa.

De onde o cookie vai junto? Abrir socket não é navegação, então:

| A página do atacante está em | Cookie `Lax` ou `Strict` | Cookie `None` |
|---|---|---|
| outro site (`premio.example`) | não vai | vai, mas o Safari bloqueia e o Firefox isola (2.2) |
| mesmo site (subdomínio irmão, outra porta) | **vai** | vai |

**Onde confunde:** "meu cookie é `Lax`, então estou livre". Está livre de `premio.example`, não de um subdomínio seu que alguém invadiu ou que hospeda conteúdo de usuários. A conferência de `Origin` é obrigatória de qualquer jeito.

**Se ele travar:** volte ao CSRF. É a mesma carta com a assinatura da vítima, só que a carta virou um telefonema: quem ligou fica na linha e escuta.

**Para ir mais fundo:** no ASVS, as três partes são a seção 4.4: `wss://` é o 4.4.1 (nível 1), `Origin` é o 4.4.2, e o token do canal, com o jeito de emiti-lo, é o 4.4.3 e o 4.4.4, todos de nível 2. O Supabase Realtime autentica pelo JWT que o cliente manda, não por cookie, então ali não há CSWSH; quem lê qual canal é a 5.3.

### postmessage

**Comece por:** "seu site abre o pagamento num iframe de outra empresa. Quando o cliente paga, como a sua página fica sabendo, se uma não lê a outra?"

**A ideia:** existe um canal oficial entre janelas de origens diferentes: `postMessage`. Uma janela chama, a outra escuta o evento `message`. O detalhe: **qualquer** janela que tenha uma referência à sua pode chamar, inclusive a página estranha que abriu o seu site num popup ou num iframe. O navegador entrega a mensagem e anota em `event.origin` de quem veio. Conferir é com você.

**Mostre:**

```js
// errado: acredita em quem falar primeiro
window.addEventListener('message', (e) => {
  if (e.data.status === 'pago') liberarPedido()
})

// certo: origem por igualdade, depois o formato
window.addEventListener('message', (e) => {
  if (e.origin !== 'https://pagamento.exemplo.com') return
  if (e.data?.tipo !== 'pagamento' || typeof e.data.id !== 'string') return
  mostrarConfirmacao(e.data.id)          // e quem confirma o pagamento é o servidor
})

// ao enviar: destino exato, nunca "*"
iframe.contentWindow.postMessage({ tipo: 'tema', cor: 'azul' }, 'https://pagamento.exemplo.com')
```

São dois lados: quem recebe confere a origem; quem envia diz o destino. Com `"*"`, se a janela de lá tiver sido trocada por outra página, é ela que recebe o dado.

**Onde confunde:** `e.origin.includes('exemplo.com')` parece conferência, e aceita `exemplo.com.atacante.net`. Igualdade, sempre. E a origem certa não dispensa a lição da 2.1: mensagem recebida no navegador atualiza a tela; não libera pedido.

**Se ele travar:** alguém bate à porta e diz "sou da empresa de gás". `event.origin` é o crachá, que o navegador não deixa falsificar; mas só adianta se você olhar.

**Para ir mais fundo:** iframe de outra origem não lê a sua página, e a sua não lê a dele. Iframe da **mesma** origem lê tudo dos dois lados, e por isso conteúdo de usuário não deve ser servido na origem do app. ASVS 3.5.5 (nível 2): descartar mensagem de origem não confiável ou de formato inválido. Alguém embutir a *sua* página num iframe é a 2.5.

## Marcos

`node .claude/scripts/trilha.js milestone 2.3 <id>`:

- `sop`: ele sabe que a SOP bloqueia ler, não enviar. *Previsão, antes:* uma página de outro site faz `fetch` com `credentials: 'include'` para a API de pedidos do app, que não manda cabeçalho CORS nenhum; a requisição chega ao servidor? O atacante lê os pedidos? Caça quem acha que a SOP impede a requisição de sair.
- `csrf`: ele sabe onde a sessão vem do cookie no stack dele e os quatro jeitos de o CSRF passar pelo Lax. *Aplicação:* o app usa `SameSite=Lax`, Server Actions para os formulários e uma route handler que cancela a assinatura por GET; o que um site de fora consegue disparar com a sessão da vítima, e o que um subdomínio irmão consegue? Caça quem acha que Lax encerra o assunto e que a proteção da Server Action cobre a route handler.
- `cors-nao-e-acl`: ele sabe que CORS só decide quem lê, que requisição simples executa sem preflight, e os três erros de configuração (refletir a origem, aceitar `null`, comparar por pedaço). *Conceito:* o dev restringiu o CORS da API a `https://app.loja.com.br` e diz que agora só o app chama a API; está certo? Caça quem acha que CORS bloqueia `curl` ou impede a requisição de chegar.
- `websocket`: ele sabe que o handshake não passa por SOP nem CORS, de onde o cookie vai junto (outro site, só com `SameSite=None`; mesmo site, também com Lax) e como fechar (wss, `Origin` sempre, token do canal).
- `postmessage`: ele confere `event.origin` por igualdade e usa `targetOrigin` exato.

## Caso real

Gitpod, fevereiro de 2023 (Snyk, CVE-2023-0957). O Gitpod dava a cada usuário um ambiente de desenvolvimento no navegador, e o painel falava com o servidor por um WebSocket autenticado só pelo cookie. Os pesquisadores trocaram o `Origin` do handshake por `evil.com`, e o servidor aceitou. Faltava vencer o `SameSite`: de um site qualquer, o cookie não iria.

Só que cada ambiente vivia num subdomínio de `gitpod.io`, e qualquer pessoa podia criar um. Eles serviram a página de ataque de dentro do próprio ambiente: mesmo site, cookie junto. Bastava a vítima logada abrir o link para a página pedir os tokens dela e cadastrar a chave SSH do atacante na conta. Foi relatado em 13/02, e a correção entrou no ar no dia seguinte.

Conte depois do marco `websocket`: é a tabela dele acontecendo, linha de baixo. Duas lições: conferir `Origin` mesmo com `Lax`, e não hospedar conteúdo de usuário sob o domínio que tem o cookie.

## Laboratório

**O que dá para fazer hoje.** Os passos 1 a 5 usam o Balcão, que ainda não foi publicado. Hoje ele faz os mesmos ataques em três labs gratuitos da PortSwigger, que autoriza o ataque (pede só uma conta), prevendo antes de cada um: chega? Leva o cookie? Dá para ler?

- (b) mudar estado pela vítima: [CSRF vulnerability with no defenses](https://portswigger.net/web-security/csrf/lab-no-defenses);
- (c) CORS que reflete qualquer origem: [CORS vulnerability with basic origin reflection](https://portswigger.net/web-security/cors/lab-basic-origin-reflection-attack);
- (d) WebSocket: o do passo 6.

Nos três a página de ataque mora em outro domínio e o ataque passa; peça que ele ache no History o `SameSite` do cookie e explique por quê. O caso do cookie `Lax` com a página em outra porta do mesmo site é o que fica para o Balcão, sem prejuízo da aula.

**Corrigir o que atacou.** O buraco do primeiro lab existe no vulnerable-node, e lá ele pode mexer no código. O roteiro do projeto é `~/alvos/vulnerable-node/docs/labs/06b-csrf.md`. Suba com `./oficina subir vulnerable-node`, na pasta do kit.

1. **Antes.** Ele entra como `alice` e manda a mesma ordem como se viesse de outro site. O `Origin` vai escrito à mão, porque o `curl` não é navegador:

   ```bash
   V=http://$OFICINA_IP:8888; MEU='Origin: http://127.0.0.1:8888'      # na VM, http://<IP-DA-VM>:8888
   entrar() { curl -s -o /dev/null -c /tmp/c -H "$MEU" $V/login/auth -d username=alice -d password=alice123; }
   mudar() { curl -s -o /dev/null -b /tmp/c -w '%{http_code}\n' -H "$1" $V/account -d email=trocado@exemplo.test; }
   entrar; mudar 'Origin: https://premio.example'
   ```

   *Esperado:* `302`. O email mudou.
2. **Corrija** em `server.js`, logo depois do bloco `app.use(session(...))`, com a conferência do marco `csrf` valendo para todas as rotas:

   ```js
   const MINHAS_ORIGENS = new Set(["http://127.0.0.1:8888"]);          // na VM, http://<IP-DA-VM>:8888
   app.use((req, res, next) => {
     if (["GET", "HEAD", "OPTIONS"].includes(req.method)) return next();
     if (MINHAS_ORIGENS.has(req.get("origin") || "")) return next();
     res.status(403).send("origem recusada");
   });
   ```

3. **Depois.** `./oficina refazer vulnerable-node`, `entrar` de novo (a sessão morreu com o reinício) e `mudar` com a origem de fora, com `'Origin: null'` e com `"$MEU"`. *Esperado:* `403`, `403` e `302`, e o site funciona igual no navegador.

É uma lista fixa no servidor, e a mesma resposta serve aos outros dois labs: no CORS, a lista decide quem lê; no WebSocket, a conferência vai no handshake. **Entendeu se** ele diz por que não bastava `SameSite=Lax` (a tabela dos quatro furos) e o que este código ainda deixa aberto: uma rota que muda algo por `GET`. No fim, ele apaga o bloco e refaz o alvo, porque os `curl` das próximas aulas não mandam `Origin`.

Na oficina, no navegador do Burp. É ★. Uns 60 minutos, fora da sala. A vítima é a dona da loja de teste, logada numa aba; a página de ataque é dele, em outra porta (`./balcao atacante` serve a pasta `atacante/`). Outra porta é outra origem e o **mesmo site**: a página faz o papel de um subdomínio invadido, com uma diferença: por dividir o host, ela também lê no `document.cookie` os cookies sem `HttpOnly` da loja. Um subdomínio não leria; não use esse atalho. Antes de cada ataque, ele prevê: chega? Leva o cookie? Dá para ler?

1. (a) Da página de ataque, `fetch` numa página autenticada do Balcão. *Esperado:* a requisição aparece no History com 200, e o console mostra "blocked by CORS policy".
2. (b) Ache no History uma ação da loja que muda estado por `GET` e dispare-a da página de ataque, com um link ou um redirecionamento. *Esperado:* a loja muda sem a dona ter pedido nada na tela dela, e no History a requisição leva o cookie. *Se o cookie não for:* veja se as duas abas usam o mesmo nome de host; `localhost` e `127.0.0.1` são sites diferentes.
3. (c) Ache a API de relatórios que responde a qualquer origem com credenciais e leia o relatório da vítima com `fetch(..., { credentials: 'include' })`. *Esperado:* o relatório aparece no console da página de ataque.
4. (d) Abra dali o WebSocket do chat da loja e mostre as mensagens da vítima. *Esperado:* as mensagens chegam à página de ataque; de um domínio alheio, o mesmo cookie `Lax` não iria. *Se a conexão fechar na hora:* confirme no History se o handshake levou o cookie.
5. Corrija: mutação só por `POST` com `Origin` conferido, CORS com lista fixa, `Origin` no handshake. Rode os quatro de novo. *Esperado:* (b) e (d) são recusados, (c) volta a dar erro de CORS, (a) segue igual, e o app continua funcionando no uso normal.
6. Faça o lab "Cross-site WebSocket hijacking" da PortSwigger (na Community, o log do exploit server substitui o Collaborator).

Ele traz: a evidência de cada ataque antes (console, resposta lida, mensagem) e depois (recusa), e o lab da PortSwigger resolvido. Passa se (b), (c) e (d) funcionam antes e falham depois, se (a) mostra a leitura bloqueada, e se ele explica por que o cookie Lax foi em (b), (c) e (d): a outra porta é o mesmo site. `./balcao conferir 2.3` confirma de fora.

Sem o Balcão à mão, o passo 6 vale sozinho, e o passo 1 se repete com dois servidores locais dele em portas diferentes.

## Para fixar

No fim, ele deveria conseguir dizer, sem olhar:

- Outra página consegue mandar requisição para o meu app; o que ela não consegue é ler a resposta.
- `Lax` ajuda, mas toda mutação minha confere de onde veio, e nenhuma é `GET`.
- CORS diz ao navegador quem pode ler; quem protege a rota é autenticação e autorização.
- No WebSocket ninguém confere a origem por mim.
- No meu sistema, as route handlers que mudam algo lendo a sessão do cookie são ___.

Onde isso entra: ele lista os `route.ts` do projeto dele e marca, em cada um, se muda estado, por qual método e se confere `Origin`.

Próxima: 2.4, XSS. Gancho: todas as defesas de hoje perguntam "de que origem veio?"; amanhã o script do atacante roda na origem certa, e nenhuma vê diferença.
