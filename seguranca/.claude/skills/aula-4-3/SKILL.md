---
name: aula-4-3
description: Aula 4.3, OAuth e OIDC pacote a pacote; o fluxo authorization code com PKCE, o que state, nonce, redirect_uri exato e iss impedem, ID token contra access token, o servidor de recurso que só aceita o que é dele e a configuração do servidor de autorização. Carregue apenas quando o estado indicar esta aula.
user-invocable: false
---

# Aula 4.3: OAuth e OIDC pacote a pacote

**Goal:** o aluno segue o authorization code com PKCE pacote por pacote, diz o que cada parâmetro impede e o que acontece sem ele, valida um ID token e um access token do jeito certo, identifica o usuário por `sub` e emissor, e configura um servidor de autorização sem curinga no `redirect_uri`, sem grants mortos e com código de uso único.

Contexto para discorrer, do seu jeito: ele já clicou mil vezes em "Entrar com o Google". A tela vai para o Google, volta, e o app sabe quem ele é, sem nunca ter visto a senha. Como? E por que aquela URL é tão grande e cheia de parâmetros esquisitos? Peça que ele olhe a barra de endereço da próxima vez: tudo que esta aula ensina passa por ali, à vista.

O assunto tem fama de difícil porque costuma ser ensinado como uma lista de parâmetros para decorar. Aqui é o contrário: cada parâmetro é a resposta a um ataque, e entender o ataque dispensa decorar. O fio: primeiro a viagem inteira, uma vez, sem maldade. Depois o que dá errado se tirar cada peça. Depois o caso de haver mais de um provedor. E então os dois papéis que voltam dessa viagem: o que diz **quem é** a pessoa e o que diz **o que o app pode fazer**.

A aula é densa. Se o tempo apertar, dê cinco minutos a `iss-e-mixup` para quem só usa um provedor (a ideia e a linha do `iss`), e use a tabela de configuração do último marco como conferência, não como explicação.

Fica para depois: juntar o login social com a conta que já existe, e onde guardar os tokens (4.4); OAuth em servidores MCP (9.7).

## Antes de começar

Pergunte quais logins sociais os sistemas dele oferecem; use esse provedor nos exemplos. Retome em um minuto o que ele não lembrar:

- **Redirecionamento:** o servidor responde "vá para este endereço", e o navegador vai sozinho. Tudo que está no endereço passa pelo navegador, pelo histórico e por quem estiver olhando.
- **Hash** (3.1): dá para ir do valor ao hash e não dá para voltar.
- **JWT** (3.4): dados à vista mais assinatura. `iss` é quem emitiu, `aud` é para quem foi emitido, `sub` é sobre quem, `exp` é até quando.
- **CSRF** (2.3): outro site faz o navegador da vítima mandar um pedido que ela não quis.

## Como explicar

### fluxo-pkce

**Comece por:** o jeito antigo. Antes do OAuth, um app que queria ler os seus contatos pedia a **senha do seu email**. Pergunte o que há de errado nisso, e colha: ele pode tudo, para sempre, e você só tira trocando a senha.

**A ideia:** o **OAuth** troca a senha por uma autorização com limite. É a chave de manobrista: liga o carro, não abre o porta-malas, e o dono a recolhe quando quiser. São quatro personagens:

- o **dono do recurso**: a pessoa, a Ana;
- o **cliente**: o app que quer o acesso, o dele;
- o **servidor de autorização**: quem conhece a senha da Ana e emite as chaves (Google, Keycloak, o Supabase Auth);
- o **servidor de recurso**: a API onde estão os dados.

O cliente pode ser de dois tipos. O **público** roda na mão do usuário (navegador, celular) e não consegue guardar segredo: quem abrir o app acha. O **confidencial** tem servidor e se identifica com uma senha própria, o *client secret*, na hora de buscar os tokens.

O OAuth responde "este app pode fazer isto em nome dela". O **OIDC** é uma camada fina por cima que responde também "e ela é a Ana".

A viagem tem duas metades. Pelo navegador, que é um caminho exposto, volta só um **código** de vida curta, que sozinho não abre nada. Depois o app troca o código pelos tokens falando direto com o servidor de autorização.

E se alguém pegar o código no caminho? É aí que entra o **PKCE** (pronuncia-se "píxi"). Antes de sair, o app sorteia um segredo e manda só o **hash** dele. Na hora da troca, mostra o segredo. O servidor refaz a conta e só entrega os tokens a quem começou a viagem.

**Mostre:** primeiro desenhe sem os parâmetros; depois com eles.

```
1. app → navegador        vá para https://id.exemplo/auth?response_type=code&client_id=balcao-lab
                            &redirect_uri=http://localhost:3000/callback&scope=openid
                            &state=Xk2…&nonce=7pQ…
                            &code_challenge=E9Melhoa2Owv…&code_challenge_method=S256   ← o hash
2. Ana ↔ id.exemplo       digita a senha lá; o app nunca a vê
3. id.exemplo → navegador 302 para http://localhost:3000/callback?code=924f…&state=Xk2…&iss=https://id.exemplo
4. app → id.exemplo       POST /token   code=924f…  code_verifier=dBjftJeZ4CVP…        ← o segredo
5. id.exemplo → app       { "id_token": "…", "access_token": "…", "refresh_token": "…" }
```

O ladrão do passo 3 tem o código e o hash. Para o passo 4 precisa do segredo, e de hash não se volta. O Keycloak responde assim a quem tenta:

```
{"error":"invalid_grant","error_description":"PKCE verification failed: Code mismatch"}
```

Cada jeito de pedir o token chama-se ***grant***, e dois antigos morreram. O ***implicit*** devolvia o token direto na URL do passo 3, onde ele vaza por histórico e por página de terceiro. O ***password grant*** pedia a senha no próprio app, que é o problema que o OAuth veio resolver, e ainda pulava o segundo fator.

**Onde confunde:** o código não é o token. Ele é um comprovante de retirada: vale por pouco tempo, uma vez só, e para quem provar que fez o pedido.

**Se ele travar:** a lavanderia. Você deixa a roupa e rasga uma nota ao meio; eles guardam metade. Quem achar o comprovante no chão não retira nada, porque falta a outra metade da nota. O `code` é o comprovante; o `verifier`, a sua metade. A analogia quebra num ponto: aqui a metade que viaja não ajuda a fabricar a outra.

**Para ir mais fundo:** a RFC 9700 (janeiro de 2025) é a regra atual: para cliente público, PKCE é obrigatório; para confidencial, recomendado; sempre com `S256`, porque o método `plain` manda o próprio segredo na ida. Ela proíbe o password grant e recomenda não usar o implicit. O OAuth 2.1, que junta tudo isso, ainda é rascunho em dezembro de 2026. No Supabase, o login com SSR já usa PKCE: o código vale 5 minutos e troca uma vez.

### state-nonce-redirect

**Comece por:** "quem garante que a volta é a volta da **minha** ida?". O endereço `/callback` do app é público. Qualquer página pode mandar o navegador da vítima para lá com um `code` qualquer.

**A ideia:** três parâmetros, três perguntas diferentes. Dê um ataque para cada um.

**`state`: fui eu que comecei?** O app sorteia um valor, guarda na sessão da pessoa e manda na ida. Na volta, confere. Num app sem PKCE e sem `state`, o atacante começa o login com a conta **dele**, para no passo 3 e faz a vítima abrir aquela volta. A vítima termina logada na conta do atacante e digita ali o cartão dela. Ou pior: se a tela era "conectar minha conta do Google", o Google do atacante fica ligado à conta dela, e ele entra quando quiser. O PKCE também barra este, porque o código do atacante está preso ao segredo dele, que o navegador da vítima não tem. Mande os dois: o `state` continua valendo se o servidor não exigir PKCE.

**`nonce`: este ID token é desta vez?** Outro valor sorteado na ida, que o servidor copia para dentro do ID token. Se o token que chegou traz outro `nonce`, ele foi reaproveitado de outro login.

**`redirect_uri`: para onde vai o código?** O servidor só devolve a endereços cadastrados, e a comparação tem de ser **exata, letra por letra**. Com curinga, o código vai para qualquer página que case com o padrão: um redirecionamento esquecido, uma página onde usuário publica conteúdo, um subdomínio abandonado.

**Mostre:** a armadilha que mais pega gente boa. O app é um cliente público, usa PKCE, e o `redirect_uri` está com curinga. O atacante escreve o link:

```
https://id.exemplo/auth?client_id=balcao-lab&response_type=code&scope=openid
   &redirect_uri=https://atacante.exemplo/pega       ← o curinga deixa
   &code_challenge=HASH-DO-SEGREDO-DO-ATACANTE       ← o PKCE também é dele

1. a Ana abre o link; já tinha sessão no provedor e volta sem clicar em nada
2. o código cai em atacante.exemplo
3. ele troca com o segredo dele                       → recebe os tokens da Ana
```

O PKCE provou o que prometia: quem troca é quem começou. Só que quem começou foi o atacante. O que barra é a comparação exata, que no Keycloak aparece como `Invalid parameter: redirect_uri`, antes de qualquer login.

**Onde confunde:** "tenho PKCE, então o resto é enfeite". Cada peça protege um pedaço: o PKCE, o código roubado de uma viagem **sua**; o `redirect_uri` exato, a viagem que o **atacante** montou.

**Se ele travar:** volte ao comprovante da lavanderia. O `redirect_uri` é o endereço de entrega. Não adianta comprovante, nota rasgada nem nada se a loja aceita entregar em qualquer endereço que o cliente escrever.

**Para ir mais fundo:** a RFC 9700 aceita o PKCE no lugar do `state`, desde que o cliente confirme que o servidor o suporta; no OIDC, o `nonce` conferido também cumpre esse papel. Com cliente confidencial, o ataque do link não termina no passo 3: falta ao atacante a senha do app, e ele tenta fazer o próprio app trocar o código por ele, como no caso da Booking. A comparação exata tem uma exceção na RFC: a porta, quando um app nativo volta para `localhost`. Peça o mínimo de **escopo** (a lista do que o app poderá fazer): token que não pode apagar não apaga quando vaza.

### iss-e-mixup

**Comece por:** "o seu app aceita login do Google e do provedor de cada cliente empresa. Todos voltam para o mesmo `/callback`. Chegou um código: de quem ele é?".

**A ideia:** o app manda o código ao endereço de troca de quem ele **acha** que o emitiu. Se um dos provedores for do atacante, dá para fazer o app se enganar: a pessoa começa pelo provedor ruim, o provedor ruim a empurra para o bom, o bom emite um código de verdade, e o app entrega esse código ao ruim. É o ***mix-up***, a troca de balcão.

A defesa é uma linha de identidade na volta: o servidor diz quem ele é, no parâmetro **`iss`**, e o app compara com quem ele escolheu na ida. Diferente, aborta.

**Mostre:**

```
1. a Ana escolhe "Entrar com ACME"; o app anota: fui para ACME     (ACME é do atacante)
2. ACME redireciona o navegador para o Google, com o client_id do app no Google
3. a Ana entra no Google; o Google volta: /callback?code=G123
4. o app lê a anotação, "fui para ACME", e manda G123 para ACME    ← o atacante tem o código

com iss:
3. o Google volta: /callback?code=G123&iss=https://accounts.google.com
4. anotado: https://acme.exemplo   recebido: https://accounts.google.com   → aborta
```

**Onde confunde:** `iss` contra `state`. No mix-up o `state` está certo: foi mesmo esta pessoa que começou. O que está errado é o **interlocutor**. Um confere a pessoa, o outro confere o servidor.

**Se ele travar:** duas agências de banco usam o mesmo malote. Chega um cheque sem o nome do banco, e o funcionário deposita no banco que ele lembra de ter chamado. O nome impresso no cheque resolve.

**Para ir mais fundo:** o parâmetro é da RFC 9207 (março de 2022), e o Keycloak já o manda sem configuração. Se um servidor que costuma mandar `iss` responde sem ele, o cliente também recusa. A RFC 9700 exige uma defesa quando o cliente fala com mais de um servidor; com um só, não há o que confundir. O PKCE não ajuda aqui: o app, enganado, manda o código **e** o segredo ao atacante. Guardar só o endereço de autorização não basta, porque o atacante pode declarar como "dele" o endereço de um servidor honesto, com um endereço de troca próprio; o que se guarda é o emissor. Importa em sistema com login corporativo por cliente (4.4) e em clientes MCP, que falam com servidores que o usuário escolhe (9.7).

### id-x-access

**Comece por:** os dois tokens que chegaram no passo 5. "Um diz quem é a pessoa, o outro deixa o app agir. Se eu usar um no lugar do outro, o que quebra?"

**A ideia:** o **ID token** é um crachá escrito **para o seu app**: esta é a Ana, entrou às 14h, com senha. O app lê, confere e guarda quem ela é. O **access token** é a chave de manobrista **para a API**: quem o apresentar pode ler os pedidos. O app só o carrega; nem precisa abrir.

A diferença está no destinatário, o campo `aud`.

**Mostre:**

```
ID token      { "iss":"https://id.exemplo", "sub":"a07693d4…", "aud":"balcao-lab",     ← o seu app
                "nonce":"7pQ…", "auth_time":…, "exp":…, "email":"ana@exemplo.test" }
access token  { "iss":"https://id.exemplo", "sub":"a07693d4…", "aud":"api-pedidos",    ← a API
                "scope":"pedidos:ler", "exp":… }
```

Agora o ataque de quem confunde. O seu app aceita um access token como prova de login: "o provedor confirmou que é da Ana, então é a Ana".

```
1. o atacante publica um app de horóscopo com "Entrar com o provedor X"
2. a Ana entra nele: o atacante recebe um token legítimo, dela, emitido para o HORÓSCOPO
3. ele manda esse token ao login do SEU app
4. o seu app pergunta ao provedor: "de quem é?"   → "da Ana"        → ele entrou como Ana
```

O token era verdadeiro e a resposta também. Faltou perguntar **para quem** ele foi emitido.

Para o ID token, confira cinco coisas: assinatura com as chaves publicadas do emissor, `iss` igual ao esperado, `aud` igual ao seu `client_id`, `exp` no futuro e `nonce` igual ao que você mandou. Na prática, a biblioteca faz; a ele cabe configurar os valores.

E guarde a pessoa por **`sub` mais `iss`**, nunca pelo email. Email muda, pode voltar a circular com outro dono, nem sempre foi confirmado, e dois provedores podem afirmar o mesmo. O `sub` é fixo dentro daquele emissor.

**Onde confunde:** "a assinatura é válida, então pode entrar". A assinatura prova quem **emitiu**. Um crachá verdadeiro da empresa ao lado continua não sendo da sua.

**Se ele travar:** dois ingressos da mesma bilheteria, autênticos. Um é do show de hoje, outro é do teatro de amanhã. O porteiro que só confere se o ingresso é verdadeiro deixa entrar os dois.

**Para ir mais fundo:** o access token nem precisa ser JWT; pode ser um texto opaco que só o servidor de autorização entende. É mais um motivo para o app não tirar identidade dele.

### servidor-de-recurso

**Comece por:** vire a mesa. "Agora você é a API. Chegou um pedido com um token. Que perguntas você faz antes de responder?" Deixe ele montar a lista.

**A ideia:** quatro perguntas, nesta ordem.

1. **É de quem eu confio?** Assinatura, `iss` e `exp`.
2. **É para mim?** `aud` é esta API. Um token da API vizinha, do mesmo emissor, é recusado.
3. **Permite esta ação?** O `scope` cobre o que está sendo pedido.
4. **Esta pessoa pode isto, aqui?** O `sub` é dono deste pedido. Escopo `pedidos:ler` não quer dizer "os pedidos de todo mundo"; a decisão por objeto é da API (5.1).

**Mostre:**

```ts
const { payload } = await jwtVerify(token, JWKS, {   // jose, com o JWKS de URL fixa (3.4)
  algorithms: ['RS256'],
  issuer: 'https://id.exemplo',                      // 1. de quem confio
  audience: 'api-pedidos',                           // 2. para mim
})
if (!String(payload.scope).split(' ').includes('pedidos:ler')) return negar(403)        // 3.
const pedido = await buscarPedido(id, { dono: payload.sub })                            // 4.
```

Do outro lado, quem configura o servidor de autorização (Keycloak, Auth0, o OAuth do Supabase) fecha as portas dos marcos anteriores:

| Configuração | Como deixar | O que ela impede |
|---|---|---|
| endereços de volta | cadastrados, exatos, sem curinga | código entregue ao atacante |
| fluxos do cliente | só authorization code; implicit e password desligados | token na URL, senha no app |
| PKCE | exigido, `S256` | uso de código roubado |
| refresh token | com data final, revogável e, em cliente público, trocado a cada uso | acesso eterno com um token copiado |
| cliente confidencial | identificado com a senha dele (*client secret*) | outro se passar por ele |

**Onde confunde:** parar na pergunta 1. "Token válido" responde só a ela, e as outras três são onde os vazamentos acontecem.

**Se ele travar:** compare com a portaria da 4.1. O crachá é autêntico; é deste prédio; abre este andar; e a sala é dela?

**Para ir mais fundo:** ação sensível pode exigir prova forte e recente; o token conta com `acr` e `amr` (como a pessoa se autenticou) e `auth_time` (quando). No Keycloak, o access token vem por padrão com `aud` igual a `account`, não com o nome da sua API: é preciso configurar a audiência, e quem desliga a checagem para "fazer funcionar" abre a porta da pergunta 2. A doc dele aceita curinga no fim do endereço e até `*` sozinho, com o aviso de não usar em produção. Pelo ASVS, o código vale no máximo 10 minutos, 1 no nível mais alto; reapresentado, deve ser recusado e os tokens já emitidos com ele, revogados.

## Marcos

`node .claude/scripts/trilha.js milestone 4.3 <id>`:

- `fluxo-pkce`: ele narra o fluxo pacote por pacote e o que o PKCE prova. *Previsão, antes:* um app malicioso no celular intercepta o `code` na volta para o seu app; o que ele consegue fazer com o `code`? Faça depois de desenhar a viagem sem o PKCE e antes de apresentá-lo. Caça quem acha que o `code` sozinho já vale um token.
- `state-nonce-redirect`: ele sabe o que `state`, `nonce` e `redirect_uri` exato impedem. *Conceito:* o cliente usa PKCE e o `redirect_uri` aceita curinga; o atacante manda à vítima um link de login montado por ele. O PKCE salva? Faça antes do "Mostre". Caça quem acha que PKCE substitui o `redirect_uri` exato.
- `iss-e-mixup`: ele explica o mix-up e o que o `iss` na resposta impede.
- `id-x-access`: ele valida o ID token e identifica por `sub` mais emissor. *Aplicação:* sua API recebe um access token com assinatura válida, emitido pelo Keycloak da empresa, com email verificado; o que mais ela confere antes de aceitar? Caça quem esquece o `aud`.
- `servidor-de-recurso`: ele sabe o que a API aceita e decide, e como configurar o servidor de autorização.

## Caso real

Booking.com (Salt Labs, pesquisa de novembro de 2022, publicada em 02/03/2023). Conte depois do marco `state-nonce-redirect`. Pesquisadores montaram um link que, aberto por quem entrava com o Facebook, entregava a conta da pessoa na Booking. Nenhuma das três falhas, sozinha, fazia isso:

1. O cadastro no Facebook aceitava **qualquer caminho** dentro de `account.booking.com`, em vez de um endereço exato.
2. Nesse domínio havia uma página que redirecionava para onde um parâmetro mandasse. Juntando as duas, o código saía para o site do atacante.
3. Na hora da troca, o Facebook compara o endereço usado na ida com o informado na troca, e barrou a primeira tentativa. Mas o aplicativo de celular deixava o cliente escolher esse endereço.

A Booking corrigiu em cerca de um mês e disse que a plataforma não chegou a ser comprometida. É a armadilha da aula, com nome e data: endereço cadastrado "mais ou menos" virou conta tomada. Com o endereço exato, o item 2 não teria aonde chegar.

Em outubro de 2023, o mesmo laboratório mostrou o outro erro, o do marco `id-x-access`: o Vidio e o Bukalapak recebiam um access token do Facebook e logavam a pessoa sem conferir para qual app ele tinha sido emitido. Bastava ela ter entrado uma vez num site do atacante.

## Laboratório

**O que dá para fazer hoje:** tudo. O app Balcão ainda não foi publicado, mas este laboratório usa só o Keycloak e a escuta, que já vêm no kit. A página `localhost:3000`, do passo 2, não abrir é o esperado.

Na oficina, com o Keycloak do kit, o servidor de escuta e o navegador de laboratório no Burp. Uns 45 minutos, fora os labs do passo 5. Na caixa, em `~/oficina/kit`: `./oficina subir keycloak` (baixa uns 270 MB e leva até dois minutos para subir), que mostra o endereço e a senha do painel, e, em outro terminal da caixa, `./balcao escuta`. O Keycloak fica em `http://localhost:8180`, no navegador e no `curl` (a 8080 do computador é do Burp). Quem usa a VM deixa aberto, no computador, `node oficina-kit/tunel.mjs`.

1. Crie o realm `lab`, a usuária `ana` (com senha, email e nome) e o cliente público `balcao-lab` (*Client authentication* desligado), com PKCE `S256` e `redirect_uri` exato `http://localhost:3000/callback`.
2. Gere o par do PKCE, complete a URL de autorização abaixo, abra, faça o login e ache no Burp a volta com `code` e `state`. Veja se veio `iss`. *Esperado:* veio. Se a página `localhost:3000` não abrir, tudo bem: o código está na barra de endereço, no fim.

   ```bash
   node -e "const c=require('crypto');const v=c.randomBytes(32).toString('base64url');console.log('verifier ',v);console.log('challenge',c.createHash('sha256').update(v).digest('base64url'))"
   ```

   ```
   http://localhost:8180/realms/lab/protocol/openid-connect/auth?response_type=code&client_id=balcao-lab&redirect_uri=http://localhost:3000/callback&scope=openid&state=INVENTE_UM&nonce=INVENTE_OUTRO&code_challenge=COLE_O_CHALLENGE&code_challenge_method=S256
   ```

3. Troque o código com `curl`, mandando o `verifier`. Copie só o valor de `code`, inteiro, com os pontos que ele tem no meio; `state`, `session_state` e `iss` não entram. Troque de novo o mesmo código; troque outro código com `verifier` errado. Anote as recusas. *Esperado:* a primeira devolve os tokens; a segunda, `Code not valid`; a terceira, `PKCE verification failed`. Se já a primeira der `Code not valid`, o código venceu: no Keycloak ele dura 1 minuto. Pegue outro.

   ```bash
   curl -s http://localhost:8180/realms/lab/protocol/openid-connect/token \
     -d grant_type=authorization_code -d client_id=balcao-lab \
     -d redirect_uri=http://localhost:3000/callback \
     -d code=COLE_O_CODE -d code_verifier=COLE_O_VERIFIER
   ```

4. Afrouxe o `redirect_uri` para `*`. Como atacante, com o seu próprio `verifier`, monte um link que devolve ao servidor de escuta (`redirect_uri=http://localhost:4000/pegou`), abra no navegador em que a `ana` já entrou e troque o código que chegou lá (o `redirect_uri` da troca é o mesmo do link). Volte para o exato e repita. *Esperado:* com `*`, o código chega à escuta sem nenhum clique e a troca devolve tokens da `ana`; com o exato, a página de erro `Invalid parameter: redirect_uri`.
5. Depois, na PortSwigger, que autoriza o ataque: "OAuth account hijacking via redirect_uri" e "Forced OAuth profile linking".

Passa se ele mostra o código chegando à escuta com a configuração frouxa e a recusa com a exata, mostra a segunda troca recusada, e explica com as palavras dele o que o `iss` na resposta impede. `./oficina conferir 4.3` confere a configuração final do cliente.

Sem a oficina à mão, ele abre o login social de um app dele, para na tela do provedor e lê a URL: identifica cada parâmetro e diz qual ataque cada um barra, e quais faltam. Falta de `state` com `code_challenge` presente ainda não é falha: ele confirma antes se o servidor exige o PKCE.

## Para fixar

No fim, ele deveria conseguir dizer, sem olhar:

- Pelo navegador volta só um código; ele vira token numa conversa direta, e só para quem mostra o segredo da ida.
- PKCE prova que quem troca é quem começou; o `redirect_uri` exato garante que o código não vai para outro endereço. Um não substitui o outro.
- `state` confere a pessoa, `iss` confere o servidor, `nonce` confere a vez.
- ID token diz quem é, para o meu app; access token abre a API. Antes de aceitar qualquer um, pergunto para quem ele foi emitido.
- Eu guardo o usuário por `sub` e emissor, nunca por email.

Onde isso entra: no sistema dele, abrir hoje a lista de URLs de redirecionamento do provedor (no Supabase, *Redirect URLs*) e tirar todo curinga que não seja de desenvolvimento.

Próxima: 4.4, Login social, vinculação de contas, BFF e SSO corporativo. Gancho: o fluxo ficou certo; agora o Google diz que o email é da Ana, e o seu banco já tem uma Ana com esse email.
