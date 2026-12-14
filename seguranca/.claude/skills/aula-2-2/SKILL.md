---
name: aula-2-2
description: Aula 2.2, Cookies, sessão no navegador e onde mora o token. O aluno configura cookies com os atributos certos, distingue origem de site e decide por escrito se o token de sessão do stack dele fica num cookie que o JavaScript lê ou só no servidor (BFF). Carregue apenas quando o estado indicar esta aula.
user-invocable: false
---

# Aula 2.2: Cookies, sessão no navegador e onde mora o token

**Goal:** o aluno declara `Secure`, `HttpOnly`, `SameSite`, `Path` e prefixo em todo cookie sem depender do padrão do navegador, separa origem de site, sabe o que um XSS faz com cada forma de guardar a sessão e registra, com argumento, se o sistema dele fica no caminho A (cookie que o JavaScript lê) ou no B (sessão só no servidor).

Contexto para discorrer, do seu jeito: abra pela pergunta que quase ninguém que constrói com IA já se fez. Você entra no seu app, fecha a aba, volta amanhã e continua logado. Quem lembrou? O HTTP não lembra de nada: cada requisição chega ao servidor como se fosse a primeira. Alguma coisa no navegador está se apresentando por você a cada clique, e quem tiver uma cópia dela é você, sem senha e sem segundo fator.

Essa coisa mora em algum lugar, e o lugar foi escolhido pela biblioteca, não por ele. A aula percorre o caminho: o que é o cookie e quais travas ele tem, por que confiar no padrão do navegador é um erro, quem conta como "de fora", e então a decisão que fecha a aula, onde a sessão do sistema dele vai morar. Fica para depois: forjar requisição e CORS (2.3), XSS por dentro (2.4), CSP (2.5), a sessão do Supabase por dentro (4.2) e BFF com OAuth (4.4).

## Antes de começar

- **Requisição e cabeçalho** (2.1): tudo que o navegador manda é texto, e o cookie é uma linha desse texto. Se ele fez a 2.1, viu o `Cookie:` no History do Burp.
- **Token de sessão:** um valor que prova "sou o usuário que já fez login". Quem apresenta o valor é atendido como o dono; o servidor não sabe quem está do outro lado.
- **XSS, em uma frase:** o atacante consegue rodar JavaScript dele dentro da sua página. O como é a 2.4; hoje basta o que esse script alcança.

## Como explicar

### atributos

**Comece por:** a resposta de um login, como texto. Peça que ele aponte onde o servidor "lembra" do usuário.

**A ideia:** o servidor responde com `Set-Cookie`, o navegador guarda e, dali em diante, devolve sozinho em toda requisição que casa com aquele cookie. A palavra importante é *sozinho*: ninguém no código do app pediu. É cômodo, e é a raiz de metade dos ataques deste módulo. Os atributos são as condições que o servidor impõe, e cada um responde a uma pergunta diferente. Apresente assim, um por vez, e não como lista para decorar:

| Pergunta | Atributo | O que garante |
|---|---|---|
| Pode viajar sem criptografia? | `Secure` | só vai por HTTPS (`localhost` é exceção, menos no Safari) |
| O JavaScript da página pode ler? | `HttpOnly` | não lê; o navegador continua enviando |
| Vai junto quando o pedido nasce em outro site? | `SameSite` | `Strict` nunca; `Lax` só em navegação por `GET`, como clicar num link; `None` sempre, e exige `Secure` |
| Quais endereços recebem? | `Domain` | sem ele, só o host que gravou; com ele, todos os subdomínios também |
| Quais caminhos recebem? | `Path` | organiza; não isola nada de segurança |

**Mostre:**

```http
HTTP/1.1 200 OK
Set-Cookie: sessao=abc123                                        ← tudo no padrão do navegador

HTTP/1.1 200 OK
Set-Cookie: __Host-sessao=abc123; Path=/; Secure; HttpOnly; SameSite=Lax   ← declarado
```

Pergunte o que muda de um para o outro e leia atributo por atributo. Depois o prefixo: `__Host-` faz parte do nome, e o navegador só aceita gravar um cookie com esse nome se ele tiver `Secure`, `Path=/` e nenhum `Domain`. O servidor só vê nome e valor quando o cookie volta, nunca os atributos; por isso o nome é o único lugar onde cabe uma garantia que ele consegue conferir. Na prática, um subdomínio esquecido não consegue gravar um cookie falso por cima do seu.

**Onde confunde:** `Domain=loja.com.br` parece restringir e faz o contrário: abre para todo subdomínio. E `HttpOnly` não é "o cookie fica escondido": ele continua indo em toda requisição; quem não enxerga é o script.

**Se ele travar:** a pulseira de um evento. A portaria põe no pulso e você a mostra em toda entrada sem pensar. `HttpOnly` é a pulseira que ninguém consegue tirar para copiar. A analogia quebra num ponto que importa: a pulseira só funciona no seu pulso, e o valor do cookie funciona em qualquer máquina.

**Para ir mais fundo:** `__Secure-` exige só `Secure`. O `__Host-Http-`, mais novo, exige também `HttpOnly`, e a RFC 10017 o recomenda para BFF; em dezembro de 2026, Chrome, Edge e Firefox o aplicam, e o Safari ainda não. `Path` não isola porque uma página em `/a` consegue abrir `/b` num iframe da mesma origem e ler o que há lá. A especificação em uso ainda é o rascunho rfc6265bis.

### lax-implicito

**Comece por:** a pergunta de previsão do marco, antes de explicar. Deixe ele se comprometer com uma resposta.

**A ideia:** `SameSite=Lax` impede que o cookie acompanhe um formulário `POST` enviado por outro site. Muita gente leu que "agora o navegador já faz isso por padrão" e parou de declarar. Esse padrão engana duas vezes. Primeira: só os navegadores da família Chromium (Chrome, Edge, Opera) aplicam `Lax` quando o atributo falta; Firefox e Safari tratam a falta como `None`, ou seja, o cookie vai. Segunda: mesmo no Chrome, o `Lax` que o navegador supõe é mais frouxo que o `Lax` que você escreve. Nos dois primeiros minutos depois de gravado, ele deixa o cookie ir também em `POST` vindo de fora.

**Mostre:** a linha do tempo.

```
00:00  login em app.com.br          → Set-Cookie: sessao=abc123      (sem SameSite)
00:30  a vítima abre premio.example → a página envia sozinha um POST para app.com.br/transferir
       Chrome, Edge, sem SameSite → cookie VAI (menos de 2 minutos)
       Firefox, Safari            → cookie VAI (a falta vale None)
       qualquer um, SameSite=Lax  → cookie NÃO vai
```

**Onde confunde:** "o padrão é Lax" e "eu declarei Lax" parecem a mesma coisa e se comportam diferente justo no pior momento, logo após o login. A regra prática é uma só: declare sempre.

**Se ele travar:** volte à tabela acima e pergunte só a última linha: o que mudou entre ela e a primeira? Uma palavra escrita no código dele.

**Para ir mais fundo:** a janela de dois minutos existe para não quebrar logins antigos que voltam de outro site por `POST`. E há o caso em que o cookie *precisa* atravessar sites: o **cookie de terceiros**, de um serviço embutido na página de outro (um chat, um vídeo, um pixel de anúncio). Ele só viaja com `SameSite=None; Secure`, e nem sempre: o Safari bloqueia por padrão, o Firefox guarda um pote separado para cada site visitado, e o Chrome só bloqueia na janela anônima ou se o usuário pedir. Um widget legítimo declara também `Partitioned` (CHIPS): um cookie por site que o embute, que não serve para seguir a pessoa de um site a outro.

### origem-e-site

**Comece por:** "quem é de fora?". O `SameSite` trata pedidos de outro *site* de um jeito diferente; então é preciso saber o que o navegador chama de site.

**A ideia:** são duas réguas. **Origem** é a estrita: esquema, host e porta, e mudou qualquer um, mudou a origem. **Site** é a larga: esquema mais o domínio que alguém registrou, e ignora subdomínio e porta. O `SameSite` usa a larga. A consequência é prática: para o seu cookie, um subdomínio seu é gente de casa, mesmo aquele preview esquecido no ar.

Como o navegador sabe qual pedaço foi registrado? Não é contar pontos: `loja.com.br` é um registro, `com.br` não é. Existe uma lista pública, a Public Suffix List, com os finais em que qualquer pessoa registra nomes. Plataformas como `vercel.app`, `netlify.app`, `supabase.co` e `up.railway.app` pediram para entrar nela, e por isso dois projetos na Vercel são sites diferentes.

**Mostre:** faça ele preencher a última coluna antes de revelar.

| A | B | Mesma origem? | Mesmo site? |
|---|---|---|---|
| `https://app.loja.com.br` | `https://preview.loja.com.br` | não | **sim** |
| `https://meuapp.vercel.app` | `https://atacante.vercel.app` | não | **não** (`vercel.app` está na lista) |
| `http://localhost:3000` | `http://localhost:4000` | não (porta) | **sim** (porta não conta) |

**Onde confunde:** decidir a olho pelo "domínio-pai". As duas primeiras linhas têm a mesma cara e respostas opostas; o que decide é a lista.

**Se ele travar:** use os endereços dele. Peça a URL de produção e a de preview de um projeto e classifiquem juntos.

**Para ir mais fundo:** o nome técnico do pedaço registrado é *domínio registrável*, ou eTLD+1. A terceira linha da tabela importa na 2.3: na oficina, a página de ataque roda em outra porta e é mesmo site, então o `SameSite` não a barra. É também o motivo de o ASVS 3.5.4 pedir hostnames diferentes para aplicações diferentes.

### decisao-de-sessao

**Comece por:** abra (ou descreva) o console de um app com Supabase e digite `document.cookie`. Aparece algo como `sb-<ref>-auth-token=base64-eyJ…`: é o token de sessão. Base64 é só outra forma de escrever, não é cifra; qualquer um desfaz. Pergunte: se um script de terceiro estivesse nesta página, o que ele acabou de ganhar?

**A ideia:** imagine que o atacante conseguiu rodar um script na página. O que ele leva depende de onde a sessão mora, e há dois mundos:

- **O script consegue ler o token** (`localStorage` ou cookie sem `HttpOnly`). Ele copia e manda para fora. O ataque sai do navegador: o atacante usa a sessão da máquina dele, de madrugada, com a aba da vítima fechada.
- **O script não consegue ler** (`HttpOnly`). Não há o que copiar. Mas ele ainda está dentro da página, e o navegador envia o cookie em todo pedido; então ele age como a vítima enquanto a aba estiver aberta.

O segundo é ruim; o primeiro é muito pior. `HttpOnly` reduz o estrago, não impede o ataque. Feche essa ideia antes de falar de Supabase.

Agora o stack dele. A sessão do Supabase são dois valores. O **access token** é o que se apresenta em cada pedido, e vence logo: em 1 hora, por padrão. O **refresh token** não vence, mas só serve para buscar um access token novo, e é trocado a cada uso; essa troca é a **rotação**. A diferença aparece no roubo. A cópia do access token morre sozinha em pouco tempo. A do refresh token rende sessão nova ao ladrão, até alguém usar um que já foi trocado: aí o Supabase percebe a cópia e derruba a sessão inteira.

O `@supabase/ssr` guarda os dois num cookie que o JavaScript lê, de propósito: o cliente do Supabase no navegador precisa do token para falar direto com o banco. É o **caminho A**. No **caminho B**, chamado BFF (*backend for frontend*), o navegador só recebe um cookie `HttpOnly` que não diz nada, e quem fala com o Supabase é o servidor.

**Mostre:**

```
Caminho A   navegador [token legível] ─────────────► Supabase
            simples, Realtime direto · um XSS leva a sessão embora

Caminho B   navegador [__Host-, HttpOnly] ──► seu servidor [token] ──► Supabase
            um XSS não leva a sessão · toda chamada passa pelo servidor
```

O A não é proibido; é uma troca, e precisa ser feita de olhos abertos. Quem fica nele aceita por escrito que um XSS leva a sessão, e compensa de quatro jeitos:

- CSP estrita: uma lista que diz ao navegador quais scripts podem rodar, para o do atacante não rodar (2.5).
- Access token curto, para a cópia valer por pouco tempo.
- Rotação do refresh token, para a cópia ser percebida.
- Senha de novo antes de ação sensível, para a sessão roubada não bastar (4.2).

Quem guarda dado sensível de cliente vai para o B e paga o preço: o cliente do Supabase sai do navegador e o Realtime passa pelo servidor.

Há uma régua pública para essa escolha. O ASVS, a lista de requisitos da OWASP apresentada na 0.1, tem níveis: o 1 é o mínimo; o 2 é a meta da maioria dos aplicativos, e a de quem guarda dado que importa. O requisito 3.3.4, do nível 2, pede `HttpOnly` no token de sessão. O A não atende; o B atende. Por isso o A para no nível 1.

**Onde confunde:** "então é só ligar `httpOnly: true` no `cookieOptions`". Isso não é o caminho B, é o A quebrado: o cliente no navegador continua existindo, só que agora sem conseguir ler a própria sessão. `HttpOnly` aqui não é uma opção; é consequência de uma arquitetura em que o navegador não precisa do token.

**Se ele travar:** esqueça o Supabase por um minuto. Pergunte: "quem precisa ler este segredo para o app funcionar?". Se a resposta inclui o JavaScript da página, o script do atacante também lê.

**Para ir mais fundo:** na versão 0.12, o cookie se chama `sb-<ref>-auth-token` (dividido em `.0`, `.1` quando é grande) e vem com `Path=/`, `SameSite=Lax`, sem `HttpOnly`, sem `Secure` e com Max-Age de 400 dias. A FAQ do Supabase diz que `HttpOnly` "não é necessário" porque o navegador precisa do refresh token. A detecção de reuso do refresh token tem uma folga de 10 segundos, porque o servidor e o navegador às vezes usam o mesmo token quase juntos. No ASVS, o nível 1 também cobra algo do A: o 3.3.1 pede `Secure` e prefixo no nome, que não vêm ligados e se configuram em `cookieOptions`. O 14.3.3 (nível 2) proíbe dado sensível no armazenamento do navegador, com exceção do token de sessão; preferência de tema pode ficar. A RFC 10017 dá nome aos dois mundos: roubo de token e sequestro do cliente.

### ataques-de-sessao

**Comece por:** "de quantos jeitos alguém fica com a sua sessão sem saber a sua senha?". Deixe ele listar.

**A ideia:** três famílias. **Roubo:** o valor é lido por um script (XSS) ou por um programa malicioso na máquina que esvazia o navegador (*infostealer*). **Cópia:** a própria vítima entrega, sem perceber, num arquivo HAR (uma gravação do tráfego do navegador), num print do DevTools ou num "copiar como cURL" colado num chat. **Fixação:** a ordem se inverte. O atacante não descobre a sua sessão, ele planta uma que já conhece antes de você entrar; se o servidor mantiver o mesmo identificador depois do login, a sessão dele acabou de virar a sua.

**Mostre:** a fixação, que é a menos intuitiva.

```
1. O atacante abre o site e recebe uma sessão anônima:    sessao=X
2. Ele planta esse valor no navegador da vítima:          sessao=X; Domain=loja.com.br
   (a partir de um subdomínio que ele controla)
3. A vítima faz login. O servidor marca a sessão X como "logada".
4. O atacante, que sempre soube o X, usa sessao=X e entra.

Defesas: __Host- impede o passo 2; sessão nova no login quebra o passo 3,
porque o X plantado continua anônimo.
```

**Onde confunde:** achar que todo ataque de sessão é roubo. Na fixação nada é lido; por isso `HttpOnly` não ajuda, e o que ajuda é gerar sessão nova no login.

**Se ele travar:** a fixação é alguém trocar a fechadura da sua casa nova por uma cuja chave ele já tem, antes de você se mudar.

**Para ir mais fundo:** plantar cookie a partir de um subdomínio irmão se chama *cookie tossing*. Em framework antigo, a sessão também podia ser plantada por um link com o identificador na URL. O prefixo só cobre a primeira porta; a sessão nova no login cobre as duas, e por isso é a defesa obrigatória.

## Marcos

`node .claude/scripts/trilha.js milestone 2.2 <id>`:

- `atributos`: ele sabe o que `Secure`, `HttpOnly`, `SameSite`, `Domain`, `Path` e os prefixos garantem, e que `Domain` alarga.
- `lax-implicito`: ele sabe que o Lax implícito é só dos navegadores Chromium e deixa passar POST nos dois primeiros minutos. *Previsão, antes:* o cookie de sessão foi gravado sem `SameSite`; trinta segundos depois do login, um site qualquer envia um formulário POST para o app; o cookie vai junto? Caça quem acha que todo navegador aplica Lax e que Lax barra todo POST.
- `origem-e-site`: ele distingue origem de site pela lista de sufixos públicos. *Conceito:* `meuapp.netlify.app` e `outroapp.netlify.app` são o mesmo site? E `painel.clinica.com.br` e `site.clinica.com.br`? Caça quem decide pelo "domínio-pai" a olho.
- `decisao-de-sessao`: ele sabe o que o XSS faz em cada caminho, que o A atende o nível 1 do ASVS e o B o nível 2, e o custo do B. *Aplicação:* uma clínica pede que nenhum script da página consiga ler a sessão, num app com `@supabase/ssr`, cliente no navegador e Realtime; alguém propõe só pôr `httpOnly: true` no `cookieOptions`. O que acontece, e o que de fato muda? Caça quem acha que `HttpOnly` é uma opção a ligar, e não uma arquitetura.
- `ataques-de-sessao`: ele reconhece roubo e cópia por HAR, conta a fixação passo a passo (quem planta, por onde) e diz qual passo `__Host-` e sessão nova no login quebram.

## Caso real

Okta, setembro e outubro de 2023. Uma credencial de conta de serviço, salva no perfil pessoal do Google de um funcionário no Chrome do notebook corporativo, deu ao atacante acesso ao sistema de suporte. Lá estavam arquivos HAR que clientes anexavam aos chamados para mostrar um erro, com os tokens de sessão dentro. Foram 134 clientes com arquivos acessados e 5 com sessões sequestradas. A Okta revogou os tokens e passou a amarrar a sessão de administrador à rede. Conte depois do marco `ataques-de-sessao`: é a família "cópia", sem uma linha de código explorada. A lição para ele: HAR, cookie copiado e print do DevTools são credenciais; nunca vão para ticket, chat, issue nem para o agente.

## Laboratório

**O que dá para fazer hoje.** A parte do Balcão ainda não foi publicada, então a correção do passo 3 fica para depois, sem prejuízo da aula. Os passos 1 e 2 ele faz no vulnerable-node do kit, que mistura os dois caminhos: na caixa, `cd ~/oficina/kit && ./oficina subir vulnerable-node` (`http://127.0.0.1:8888` no Docker Desktop). Entre como `alice` / `alice123` e, em Account, clique em "Generate API token". No DevTools, anote os atributos do cookie `nodebazaar.sid` e, antes de rodar, preveja o que o console mostra em `document.cookie` e em `localStorage.nodebazaar_token`. *Esperado:* o cookie tem `HttpOnly`, então o `document.cookie` vem vazio; e o token aparece inteiro no `localStorage`, ao alcance de qualquer script. Anote também o que falta no cookie: `Secure`, `SameSite` e o prefixo `__Host-`. O passo 4 vale como está.

**Corrigir o que atacou.** No mesmo vulnerable-node, ele fecha duas coisas no código, em `~/alvos/vulnerable-node`.

1. **O cookie declarado.** Em `server.js`, na linha que começa com `cookie: { secure: false`, acrescente `sameSite: "lax"` e troque a validade de um ano por oito horas: `maxAge: 8 * 60 * 60 * 1000`. O `secure` fica em `false` só aqui: este alvo responde em HTTP, e com `true` o servidor deixaria de mandar o cookie. Em produção, é `true`.
2. **Sessão nova no login.** Em `routes/auth.js`, na rota `/login/auth`, logo antes de `req.session.logged = true`:

   ```js
   await new Promise((ok, erro) => req.session.regenerate((e) => (e ? erro(e) : ok())));
   ```

   O NodeGoat, um app de treino da OWASP, tem a mesma falha e deixa a correção explicada em comentário, ao lado do código: [session.js, linhas 104 a 117](https://github.com/OWASP/NodeGoat/blob/c5cb68a7084e4ae7dcc60e6a98768720a81841e8/app/routes/session.js#L104-L117). Leia com ele antes de escrever.

Na pasta do kit, `./oficina refazer vulnerable-node`, e ele entra de novo. *Esperado:* no DevTools, o `nodebazaar.sid` mostra `SameSite` como `Lax` e vence em horas. Agora ele anota o valor do cookie, abre `/login` e entra outra vez, sem sair. Antes da correção o valor continuava o mesmo; agora muda.

**Entendeu se** ele diz qual passo da fixação a sessão nova quebra (o 3: o valor plantado continua anônimo) e por que nenhuma das duas mudanças protege o token que ficou no `localStorage`.

Na oficina, no navegador do Burp, com o Balcão. Uns 20 minutos.

1. Faça login na loja e no painel admin, que fica em `/admin`; as contas dos dois saem em `./balcao contas`. No DevTools, em Application, Cookies, veja os cookies de cada um e anote nome e atributos. *Esperado:* o da loja começa com `sb-` (caminho A); o do painel é do BFF do Balcão (caminho B).
2. Antes de rodar, preveja: o que `document.cookie` mostra em cada um? Rode no console dos dois. *Esperado:* os dois aparecem. No da loja é de propósito, e o `base64-…` é o token em claro, só escrito de outro jeito; no do painel é o defeito.
3. Corrija o cookie do painel no código do BFF: `__Host-admin`, com `HttpOnly; Secure; SameSite=Lax; Path=/`. Saia, entre e repita o `document.cookie`. *Esperado:* a sessão admin some e o painel continua funcionando. Se o login parar de funcionar, veja no DevTools se o navegador recusou o cookie: `__Host-` com `Domain`, sem `Secure` ou com outro `Path` é descartado, e fora de HTTPS ou `localhost` também.
4. Escreva em cinco linhas qual caminho o sistema dele usa, por quê, o que compensa e o que muda para um cliente com dado sensível.

Ele traz: os atributos do cookie do painel antes e depois, as duas saídas do `document.cookie` e as cinco linhas. Passa se o antes e depois estão mostrados e a decisão diz quem consegue ler o token e se isso atende o 3.3.4 do ASVS (`HttpOnly` no token de sessão). `./balcao conferir 2.2` confirma de fora.

Sem o Balcão à mão, os passos 1, 2 e 4 valem com um app dele rodando em `localhost`.

## Para fixar

No fim, ele deveria conseguir dizer, sem olhar:

- O navegador manda o cookie sozinho; os atributos são as condições que eu imponho, e eu declaro todas.
- Subdomínio meu conta como gente de casa para o `SameSite`; outro projeto na Vercel, não.
- Se o JavaScript da página lê o token, um XSS leva a sessão embora; se não lê, o XSS só age enquanto a aba está aberta.
- No meu sistema a sessão mora em ___, e eu aceitei isso porque ___.

Próxima: 2.3, Same-origin, CSRF, CORS e WebSocket. Gancho: hoje o cookie ficou escondido do script; amanhã ele descobre que o cookie continua indo junto quando outra página manda a requisição, e o que o navegador deixa essa página ler.
