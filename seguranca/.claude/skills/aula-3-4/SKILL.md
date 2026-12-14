---
name: aula-3-4
description: Aula 3.4, JWT e tokens autocontidos: a carga é pública, as armadilhas em que o atacante escolhe o algoritmo ou a chave, segredo HMAC fraco, por que JWT não se revoga e não é sessão, e como validar com jose e com o Supabase. Carregue apenas quando o estado indicar esta aula.
user-invocable: false
---

# Aula 3.4: JWT e tokens autocontidos

**Goal:** o aluno valida JWT do jeito certo (algoritmo fixo, `iss`, `aud`, `exp`, tipo, chave de fonte fixa), reconhece e explora em laboratório as armadilhas clássicas, e sabe por que um JWT não se desfaz antes de expirar e por que não é sessão.

Contexto para discorrer, do seu jeito: abra com o crachá de visitante. A recepção confere o documento uma vez e entrega um crachá; dali em diante, cada porta olha só o crachá. Um JWT é isso: depois do login, o servidor entrega um texto assinado que diz quem é a pessoa, e cada rota confere o texto sem perguntar de novo à recepção. É prático, e traz três perguntas que organizam a aula. O que está escrito no crachá, e quem consegue ler? Como a porta sabe que ele não foi feito em casa? E o que acontece quando a pessoa é desligada ao meio-dia, com o crachá no bolso?

A frase que costura tudo: **o token chega da mão do usuário, então é entrada, como qualquer campo de formulário**. Inclusive a parte dele que diz como deve ser conferido. Quase toda falha de JWT é o servidor acreditando num pedaço do token antes de ter conferido a assinatura, ou conferindo a assinatura e esquecendo do resto.

Fica para depois: sessões do Supabase e `getSession` no servidor (4.2), ID token e access token no OAuth (4.3), chave de assinatura vazada e rotação (8.2). A 1.1 contou o caso da Microsoft pela cascata de falhas; aqui ele volta pela validação. A aula é em sala e na oficina. Se o tempo apertar, deixe de fora os "Para ir mais fundo", nunca o `validar-certo`.

## Antes de começar

- **MAC** (3.1): um código calculado com uma chave que os dois lados têm. Quem confere também pode emitir. No JWT, aparece com o nome **HS256**, que é o HMAC-SHA256 da 3.1.
- **Assinatura** (3.1): a chave privada assina, a pública confere. Quem confere não pode emitir. No JWT, são o **RS256** (RSA) e o **ES256** (curva P-256). Cuidado com a palavra: no JWT, a última parte se chama "assinatura" sempre, mesmo quando é um MAC.
- **Aleatoriedade** (3.1): todo segredo sai de `randomBytes`, nunca da cabeça de alguém.
- **Base64:** um jeito de escrever bytes usando letras e números. Não tem chave: qualquer um desfaz. O **base64url** é a versão que pode ir numa URL.

## Como explicar

### estrutura

**Comece por:** a pergunta de previsão do marco, a do CPF na Clínica Veterinária Patas. Peça sim ou não antes de mostrar qualquer token.

**A ideia:** um JWT são três textos separados por ponto:

```
eyJhbGciOiJIUzI1NiJ9 . eyJwbGFubyI6Im91cm8i… . 3kQ…
└ cabeçalho            └ carga                  └ assinatura
  como foi assinado      o que ele afirma         prova que os dois não mudaram
```

O cabeçalho e a carga são JSON escrito em base64url. Não estão escondidos. Quem tiver o token na mão lê os dois: o próprio usuário, uma extensão do navegador, o log que gravou a requisição. A assinatura impede de **alterar**; não impede de **ler**.

Cada campo da carga se chama **claim**, uma afirmação. Sete têm nome combinado. Por ora bastam quatro, `iss`, `sub`, `aud` e `exp`; os outros ficam para consulta:

| Claim | Pergunta que responde |
|---|---|
| `iss` | quem emitiu? |
| `sub` | sobre quem é? |
| `aud` | para qual sistema foi feito? |
| `exp` | até quando vale? |
| `nbf` | a partir de quando vale? |
| `iat` | quando foi emitido? |
| `jti` | qual é o número deste token? |

**Mostre:** um token bem feito, e a leitura dele sem chave nenhuma. A `jose` é a biblioteca de JWT que a aula usa.

```js
import { SignJWT } from 'jose'
import { randomBytes } from 'node:crypto'
const segredo = randomBytes(32)

const token = await new SignJWT({ plano: 'ouro' })      // só o que pode ser lido
  .setProtectedHeader({ alg: 'HS256' })
  .setSubject('tutor_42')                               // um id, não o CPF
  .setIssuer('https://patas.exemplo.com')
  .setAudience('app-patas')
  .setIssuedAt()
  .setExpirationTime('10m')
  .sign(segredo)

const carga = token.split('.')[1]
console.log(Buffer.from(carga, 'base64url').toString())  // {"plano":"ouro","sub":"tutor_42",…}
```

A última linha não usou `segredo`. Se o CPF estivesse na carga, estaria na tela. O certo é pôr um id no token e buscar o CPF no banco, quando a tela precisar.

**Onde confunde:** duas coisas. "Está assinado, então está protegido": protegido contra alteração, não contra leitura. E **decodificar não é verificar**: a função `decodeJwt` lê qualquer texto com esse formato, inclusive um que alguém escreveu à mão. Ela serve para depurar, nunca para decidir quem é o usuário.

**Se ele travar:** um cheque assinado. Qualquer um lê o valor, e ninguém muda sem estragar a assinatura. Peça que ele abra um token de teste e leia a carga em voz alta.

**Para ir mais fundo:** o JWT assinado se chama **JWS**, e é o que se vê quase sempre. Existe o cifrado, o **JWE**, que esconde a carga, mas é raro. Para dado sensível, a saída mais simples continua sendo não pôr no token.

### alg-none-e-confusao

**Comece por:** olhe de novo o cabeçalho: `{"alg":"HS256"}`. É o token dizendo com qual algoritmo deve ser conferido. Pergunte: "quem escreveu essa linha?". Se o token veio de fora, pode ter sido qualquer um.

**A ideia:** é como a porta perguntar ao visitante qual é o procedimento de segurança. A RFC 8725, o documento de boas práticas de JWT, parte daí: quem confere decide o algoritmo e a chave **antes** de olhar o token. Quando o servidor deixa o cabeçalho decidir, nascem duas falhas antigas:

1. **`alg: none`.** O padrão previa tokens sem assinatura. Bibliotecas antigas liam "nenhuma" no cabeçalho e davam o token por válido. Em 2015 uma divulgação mostrou várias delas com o problema.
2. **Confusão de algoritmo.** O servidor foi feito para RS256: a chave privada assina, e ele confere com a pública. A falha acontece em quatro passos:
   - o atacante pega a chave pública, que é pública mesmo;
   - escreve a carga que quiser, põe `HS256` no cabeçalho e calcula o MAC usando o texto da chave pública como se fosse o segredo;
   - o servidor lê `HS256` no cabeçalho e faz a conta do HS256 com a chave que tem, a mesma pública;
   - as duas contas dão igual, e o token forjado passa. Ninguém precisou da chave privada.

Repare que, nos dois casos, a matemática funcionou. Errada foi a pergunta de quem conferia. A defesa é uma linha de configuração: a lista de algoritmos aceitos, com um item só.

O mesmo vale para os campos do cabeçalho que dizem **onde achar a chave**:

- `kid` é o nome da chave. Use-o só para escolher dentro de uma lista que já é sua. Se ele virar caminho de arquivo ou pedaço de consulta SQL, quem escreveu o token passa a escolher o que o seu servidor lê: é injeção.
- `jku` e `x5u` são endereços de onde baixar a chave. Segui-los é deixar o token trazer a própria chave. Ignore-os; o endereço fica na sua configuração.

**Mostre:** o jeito certo. **PEM** é a chave em texto, aquele bloco que começa com `-----BEGIN PUBLIC KEY-----`, e `importSPKI` lê esse texto.

```js
import { importSPKI, jwtVerify } from 'jose'

// a chave vira um objeto que já nasce preso ao RS256
const chavePublica = await importSPKI(process.env.CHAVE_PUBLICA_PEM, 'RS256')

const { payload } = await jwtVerify(token, chavePublica, {
  algorithms: ['RS256'],      // decidido aqui, não no cabeçalho
})
```

Um token com `none` ou `HS256` no cabeçalho dá erro nesta chamada. Ela cuida só do algoritmo e da chave; `iss`, `aud` e `exp` entram no último marco.

**Onde confunde:** "uso uma biblioteca boa, então estou coberto". A `jose` recusa `none` e, com a chave importada como acima, recusa a confusão. Mas há um jeito de abrir o furo de volta, copiando o exemplo de HS256:

```js
// ERRADO: o texto da chave pública vira um segredo, e falta algorithms
await jwtVerify(token, new TextEncoder().encode(process.env.CHAVE_PUBLICA_PEM))
```

Para a biblioteca, bytes soltos são um segredo de HMAC. O sintoma é curioso: o token legítimo, em RS256, dá erro de tipo de chave, enquanto um forjado em HS256 passaria. Se aparecer esse erro, conserte a importação da chave; não mexa no token. A biblioteca boa não salva a chamada errada.

**Se ele travar:** faça duas colunas, "decidido por mim" e "escrito no token", e peça que ele ponha em cada uma: algoritmo, chave, endereço da chave, id do usuário. Os três primeiros têm de ficar na coluna da esquerda.

**Para ir mais fundo:** a RFC diz também que cada chave serve a um algoritmo só (seção 3.1), e é isso que o segundo argumento de `importSPKI` garante. Sobre `kid`, `jku` e `x5u`, veja a seção 3.10: além da chave trocada, seguir um endereço vindo do token faz o seu servidor buscar uma URL escolhida por outra pessoa.

### segredo-fraco

**Comece por:** peça que ele olhe, agora, como o segredo de JWT de algum projeto dele foi criado. Saiu de um gerador, ou é algo como `minha-loja-secreta-2026`?

**A ideia:** em HS256, o mesmo segredo assina e confere. Quem o descobre emite tokens para qualquer usuário, com qualquer papel. E descobrir não exige tocar no servidor. Todo usuário tem um token válido, e o token traz o texto e a assinatura juntos. Basta testar palpites em casa: "com este segredo, sai esta assinatura?". É o ataque offline da 3.3, sem limite de tentativas e sem alerta.

Há uma diferença importante em relação à 3.3. Senha é escolhida por gente, e por isso precisou de uma função lenta. O segredo do JWT quem escolhe é você, então dá para fazer melhor: sortear um que ninguém alcança por tentativa. São **256 bits de `randomBytes`**, nunca uma frase.

**Mostre:** gerar uma vez, e recusar subir sem ele.

```bash
node -e "console.log(require('node:crypto').randomBytes(32).toString('base64url'))"
```

```js
const segredo = Buffer.from(process.env.JWT_SEGREDO ?? '', 'base64url')
if (segredo.length < 32) throw new Error('JWT_SEGREDO ausente ou curto: gere 32 bytes aleatórios')
```

O `if` faz o servidor parar na partida se a variável faltar, em vez de assinar tokens com um segredo vazio. Cada ambiente tem o seu: com o mesmo segredo em teste e produção, um token emitido no ambiente de teste abre a produção.

**Onde confunde:** "o meu é comprido, então é forte". Comprimento não é acaso. `minha-loja-secreta-super-segura-de-verdade-2026` é longo e feito de palavras, e é por palavras que se começa a tentar. O `if` acima também só mede tamanho; quem garante o sorteio é o comando que gerou o valor.

**Se ele travar:** pergunte "se eu conhecesse você e o seu projeto, eu chegaria nesse segredo?". Com uma frase, talvez. Com 32 bytes sorteados, nunca.

**Para ir mais fundo:** a regra está na RFC 8725, seção 3.5: senha que gente memoriza não pode ser chave de HS256. Trocar um segredo fraco invalida todos os tokens emitidos com ele, e isso é desejável: todos entram de novo. E, se mais de um sistema precisa conferir, a resposta já veio na 3.1: assinatura assimétrica, para que conferir não dê o poder de emitir.

### revogacao

**Comece por:** a situação do marco, da atendente desligada às 10h. Antes da conta, pergunte: "desativar a conta dela no banco faz o quê com o token que já está no navegador?".

**A ideia:** quem confere um JWT olha a assinatura e a data, e não pergunta nada ao banco. É a vantagem dele, e é também o preço: nada do que muda no banco chega ao token. Ele é uma **foto** dos dados no momento da emissão. Logout, troca de senha, conta desativada, papel removido: a foto continua a mesma até o `exp`.

Por isso JWT não é sessão. **Sessão** é um registro no servidor: apagou, acabou. O JWT circula por conta própria.

Há três medidas, e elas se somam:

1. **Token de acesso curto**, de 5 a 15 minutos. É o JWT que vai em cada requisição (em inglês, *access token*). Não impede o uso depois do desligamento; limita quanto tempo ele dura.
2. **Refresh token com rotação.** É um segundo token, que só serve para pedir um novo token de acesso, e o servidor guarda registro dele. A cada uso ele é trocado. Se um refresh velho aparece de novo, há duas cópias em circulação, sinal de roubo, e o servidor derruba a família inteira, isto é, todos os que nasceram daquele login.
3. **Consulta ao servidor só onde dói.** Nas ações sensíveis, verificar se a sessão, ou aquele `jti`, foi revogada. Custa uma ida ao banco, e por isso não vai em toda rota.

**Mostre:** primeiro a linha do tempo, com o desligamento às 10h.

```
token de 60 min, emitido às 9h55   vale até 10h55   → 55 minutos de acesso depois do desligamento
token de 10 min, emitido às 9h55   vale até 10h05   → 5 minutos, se o refresh também foi revogado
rota que consulta a sessão                          → recusa já às 10h
```

Depois, a rota sensível. `identidade` é a função do próximo marco, que devolve a carga já verificada; `sid` é o id da sessão, posto no token na emissão.

```js
const carga = await identidade(token)
const { rows } = await db.query(
  'select 1 from sessoes where id = $1 and revogada_em is null', [carga.sid])
if (rows.length === 0) return new Response('sessão encerrada', { status: 401 })
```

Desligar a atendente passa a ser marcar `revogada_em` nas sessões dela: o refresh para de funcionar, e esta rota recusa na hora.

**Onde confunde:** "desativei a conta, ela está fora". Está fora do próximo login. O token emitido antes continua abrindo toda rota que só confere assinatura e data. Vale também para o papel: rebaixada de gerente a atendente, ela segue gerente até o próximo refresh.

**Se ele travar:** o crachá impresso com validade de um dia. Demitir a pessoa no sistema não apaga o crachá do bolso dela. Ou o crachá vence logo, ou a porta do cofre telefona para a recepção antes de abrir.

**Para ir mais fundo:** a lista de revogação pode ser pequena. Cada item só precisa ficar nela até o `exp` daquele token; depois, o token já não vale. E encurtar a validade tem um limite prático: cada renovação é uma ida ao servidor de autenticação.

### validar-certo

**Comece por:** "a assinatura conferiu. O que ainda pode estar errado?". Dê tempo. O token pode ser de outro sistema, estar vencido, ou ser de outro tipo.

**A ideia:** conferir a assinatura prova só que o dono da chave escreveu aquilo. Falta saber se foi escrito para você, se ainda vale e para que serve.

O "para que serve" existe porque um mesmo emissor faz tokens diferentes. O *access token* abre a API. O **ID token** só conta ao app quem fez login (4.3). Os dois vêm assinados pela mesma casa, e o que os separa é o `typ`, um campo do cabeçalho com o tipo do token. Você não obedece a ele: compara com o tipo que espera.

Cada opção da chamada fecha uma porta:

| O que se fixa | O que passa se faltar |
|---|---|
| `algorithms` | o token escolhe como será conferido |
| chave de um endereço fixo | o token traz a própria chave |
| `issuer` | um token de outro emissor, como o ambiente de teste |
| `audience` | um token legítimo, feito para outro sistema |
| `typ` | um token de outro tipo, como o ID token do login no lugar do access token |
| `requiredClaims: ['exp', 'sub']` | um token sem `exp`, que vale para sempre |

A última linha surpreende. A `jose` confere o `exp` quando ele existe; se o campo não vier, ela não reclama. É preciso dizer que ele é obrigatório.

As chaves públicas do emissor ficam publicadas num endereço, numa lista chamada **JWKS**. Esse endereço sai da sua configuração, nunca de um campo do token.

**Mostre:** a função que toda rota chama.

```js
import { createRemoteJWKSet, jwtVerify } from 'jose'

const EMISSOR = 'https://auth.exemplo.com'
const CHAVES = createRemoteJWKSet(new URL(`${EMISSOR}/.well-known/jwks.json`))

export async function identidade(token) {
  const { payload } = await jwtVerify(token, CHAVES, {
    algorithms: ['ES256'],
    issuer: EMISSOR,
    audience: 'api-da-loja',
    typ: 'at+jwt',
    requiredClaims: ['exp', 'sub'],
  })
  return payload
}
```

Se qualquer item falhar, `jwtVerify` lança erro, e a rota responde 401. O `catch` nunca segue em frente com o usuário "desconhecido".

No Supabase, há duas opções. A mais simples é o `getClaims`:

```js
const { data, error } = await supabase.auth.getClaims()
if (error || !data) return new Response('não autenticado', { status: 401 })
const idDoUsuario = data.claims.sub
```

Com chave assimétrica, ele verifica a assinatura localmente, pelo JWKS do projeto; com HS256, chama o servidor de Auth. Nos dois casos, token vencido é recusado. O que ele **não** faz é comparar `iss` e `aud` por você. O emissor já fica amarrado, porque as chaves vêm do seu projeto; se a sua rota depende de um `aud` ou de um `role`, compare em `data.claims`.

A outra opção, só para projeto com chave assimétrica, é usar a `jose` com os valores dele: o emissor é `https://<projeto>.supabase.co/auth/v1`, o JWKS fica em `/.well-known/jwks.json` a partir dele, e o `aud` do usuário logado é `authenticated`. Nesse caso tire a linha do `typ`: `at+jwt` só vale para emissor que põe esse tipo no cabeçalho.

**Onde confunde:** "o token é válido, então a pessoa pode". A validação diz **quem** é. Se ela pode ver aquele pedido é outra pergunta, a da autorização (módulo 5). Confunde também pôr o `jwtVerify` em algumas rotas e o `decodeJwt` em outras: basta uma rota que só decodifica para o resto não adiantar.

**Se ele travar:** volte à tabela, cubra a coluna da direita e peça que ele invente, para cada linha, um token que entraria sem aquela opção. Uma por vez.

**Para ir mais fundo:**

- O `typ: at+jwt` vem da RFC 9068. A ideia geral é da RFC 8725 (seções 3.11 e 3.12): cada tipo de token tem regras que o outro não consegue satisfazer.
- No Supabase, ES256 é o algoritmo recomendado, e HS256 não é recomendado em produção. A P-256 do ES256 é uma das curvas de 256 bits de que a 3.1 falou no alerta de dezembro. Por isso o algoritmo aceito mora numa linha só, fácil de trocar.

## Marcos

`node .claude/scripts/trilha.js milestone 3.4 <id>`:

- `estrutura`: ele lê um JWT à mão e sabe o que é público nele. *Previsão, antes:* o app da Clínica Veterinária Patas põe no JWT o plano e o CPF do tutor, assinados com HS256; quem consegue ler o CPF? Caça quem acha que token assinado é token cifrado.
- `alg-none-e-confusao`: ele sabe por que o algoritmo e a chave nunca vêm do token. *Conceito:* o servidor verifica RS256 com uma chave que é pública; como alguém sem a chave privada faz um token aceito? Caça quem acha que chave pública não serve de arma.
- `segredo-fraco`: ele sabe que um token basta para atacar o segredo offline e como se gera um segredo de verdade.
- `revogacao`: ele sabe o que vale até `exp` e o que encurta o estrago. *Aplicação:* uma atendente é desligada às 10h, e o token de 60 minutos dela foi emitido às 9h55; o que ela ainda consegue fazer, e o que você muda? Caça quem acha que desativar a conta derruba o token.
- `validar-certo`: ele escreve a chamada `jwtVerify` com tudo fixo e sabe o que o `getClaims` do Supabase confere.

## Caso real

Microsoft, 2023 (relatório do CSRB): um grupo usou uma chave de assinatura de contas pessoais, de 2016, para forjar tokens. A chave devia valer só para contas de consumidor, mas um endpoint OIDC comum listava chaves dos dois sistemas, e os SDKs não separavam uma da outra: tokens assinados com a chave de consumidor entraram em e-mail corporativo, inclusive de órgãos do governo americano. A assinatura era válida; o erro era aceitar uma chave que não pertencia àquele emissor. Lição: validar é amarrar chave, emissor e público, não só conferir a matemática. Fonte no `referencias.md`.

## Laboratório

★ Recomendado. Primeiro, na PortSwigger Academy (plataforma que autoriza o ataque): os labs de JWT "unverified signature", "flawed signature verification" e "weak signing key".

Depois, na oficina (`../oficina-seguranca`): `./kit m3 jwt` sobe o serviço de teste em `http://$OFICINA_IP:4304` (publicado só no IP da VM, como todo alvo), com `POST /login` (usuário `ana`, papel `cliente`), a chave pública em `/chave-publica.pem` e quatro versões da mesma rota, `/v1/admin`, `/v2/admin`, `/v3/admin` e `/certo/admin`, que só respondem 200 para papel `admin`. Cada versão frouxa tem um erro diferente de validação; ele descobre qual é qual lendo as respostas. Com o jwt_tool (fixado pelo kit): `-X a` para `alg: none`, `-X k -pk chave-publica.pem` para a confusão, `-C -d` com a lista de segredos do kit para o segredo fraco, e `-I -pc papel -pv admin` para trocar o papel.

Passa se ele mostra um token forjado recebendo 200 em pelo menos uma versão frouxa, diz qual erro cada versão comete, e mostra `/certo/admin` recusando os três tokens forjados com 401; e escreve a chamada `jwtVerify` que o sistema dele deveria ter.

## Para fixar

No fim, ele deveria conseguir dizer, sem olhar:

- Qualquer um que tenha o token lê a carga. A assinatura impede de alterar, não de ler.
- O token é entrada do usuário: o algoritmo e a chave saem da minha configuração, nunca do cabeçalho.
- Segredo de HS256 é sorteado, com 32 bytes, e cada ambiente tem o seu.
- O JWT é uma foto: vale até o `exp`, mesmo com a conta desativada. Por isso ele é curto, e as rotas sensíveis consultam a sessão.
- Assinatura certa não basta: eu fixo também `iss`, `aud` e, se o emissor usa, o `typ`, e exijo o `exp`.
- No meu sistema, quem confere o token é ___, e o token de acesso dura ___.

Onde isso entra: na próxima rota protegida que o agente escrever, ele procura `decodeJwt`, procura um `jwtVerify` sem opções, e troca os dois pela função `identidade`.

Próxima: Q3, Quiz do Módulo 3. Gancho: com as primitivas, o TLS, a senha e o token no lugar, o quiz mistura os quatro em situações em que a escolha errada parece razoável.
