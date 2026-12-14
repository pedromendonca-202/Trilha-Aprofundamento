---
name: aula-4-2
description: Aula 4.2, Sessões no seu stack; sessão opaca contra autocontida, o ciclo de vida inteiro (criar, rotacionar, expirar, logout de verdade, revogar), a conta desativada que continua agindo e o Supabase Auth usado no servidor com getClaims e getUser. Carregue apenas quando o estado indicar esta aula.
user-invocable: false
---

# Aula 4.2: Sessões no seu stack

**Goal:** o aluno sabe que depois do login quem prova a identidade é a sessão, domina o ciclo de vida dela (nasce, gira, expira, morre no servidor e no navegador), sabe por que conta desativada continua agindo até o JWT expirar e como encurtar isso, e no servidor tira a identidade de `getClaims` ou `getUser`, nunca de `getSession`.

Contexto para discorrer, do seu jeito: são 14h, e a dona de uma clínica demitiu a atendente. Ela abre o painel, clica em "desativar conta", vê "desativada" e fica tranquila. Às 14h20 a atendente, em casa, com a aba ainda aberta, baixa a lista de pacientes. Ninguém invadiu nada; o botão fez o que dizia no banco, e o sistema continuou aceitando quem já tinha entrado. Por quê?

A resposta está no que acontece depois do login. Senha e segundo fator aparecem uma vez; nas mil requisições seguintes, quem diz "sou eu" é a sessão. Roubar a sessão é pular o login inteiro. E encerrar uma sessão é mais difícil do que parece, dependendo de como ela foi feita. O fio de hoje: as duas formas de fazer sessão, a vida dela do nascimento à morte, o que "sair" deveria fazer, a atendente das 14h, e o erro de servidor que deixa qualquer um escolher quem é.

Fica para depois: login de terceiros (4.3 e 4.4), exigir segundo fator (4.5), as regras de banco por dentro (5.2).

## Antes de começar

Pergunte onde os sistemas dele descobrem, no servidor, quem é o usuário (página, rota de API, Server Action) e com que função. Não peça o código: a resposta dele vira o exemplo do último marco. Retome em um minuto o que ele não lembrar:

- **Cookie de sessão** (2.2): o navegador guarda e envia sozinho em todo pedido; quem tem uma cópia é atendido como o dono.
- **JWT** (3.4): um crachá com os dados escritos à vista e uma assinatura. Qualquer um lê; só quem tem a chave consegue assinar; vale até a hora escrita nele, o `exp`.
- **RLS** (1.1): regras dentro do banco que dizem quais linhas cada usuário vê. A chave secreta do Supabase passa por cima delas.

## Como explicar

### opaco-x-autocontido

**Comece por:** "um atendente foi demitido agora. O que, exatamente, você apaga para ele parar de entrar?".

**A ideia:** há dois jeitos de o servidor lembrar quem você é, e a diferença está em **onde fica a informação**.

Na sessão **opaca**, o navegador leva só um número sorteado, que não diz nada. A ficha está no servidor: este número é do Bruno, entrou às 9h. A cada pedido o servidor procura a ficha. É o guarda-volumes: a etiqueta tem um número, a mala está com eles. Para tirar o Bruno, rasga-se a ficha.

Na sessão **autocontida**, o navegador leva a ficha inteira, assinada: é o JWT. O servidor confere a assinatura e a hora, e não consulta ninguém. É rápido e aguenta muitos servidores. O preço é que não há ficha para rasgar: o papel está na mão do Bruno e vale até a hora impressa.

**Mostre:**

```
OPACA
navegador:  k7m2 . 9fQx…            (um identificador e um segredo sorteado)
servidor:   id k7m2 | usuário bruno | SHA-256 do segredo | criada 09:00 | usada 13:58
demitir:    DELETE FROM sessoes WHERE usuario = 'bruno'    → no próximo clique, fora

AUTOCONTIDA
navegador:  {"sub":"bruno","papel":"atendente","exp":"14:50"} + assinatura
servidor:   nada guardado; só confere assinatura e hora
demitir:    apagar o quê?                                  → vale até 14:50
```

O Supabase usa as duas juntas: um JWT curto para os pedidos (o *access token*) e, guardado em tabela, um *refresh token* que só serve para pegar o próximo JWT. Dá para rasgar a segunda parte; a primeira tem de vencer sozinha.

**Onde confunde:** "eu apago a sessão no banco e o JWT morre". Não morre: quem confere o JWT não pergunta ao banco, e é essa a vantagem dele. Você só impede o próximo.

**Se ele travar:** pulseira de festa contra lista na porta. Com a lista, o porteiro risca o nome e a pessoa não entra mais. Com a pulseira que diz "válida até as 23h", quem já está de pulseira passa em todas as portas até as 23h, e riscar a lista não muda nada.

**Para ir mais fundo:** a versão opaca cabe num arquivo, o `auth_session.ts` do Lucia. Ele guarda só o SHA-256 do segredo: vazou a tabela, não vazaram as sessões. E por que um hash rápido serve aqui, se para senha a 3.3 proibiu? Porque o segredo são 32 bytes sorteados, que ninguém adivinha; a senha é escolhida por gente. A comparação é em tempo constante, para a demora não contar quantos caracteres bateram. Quanto sorteio basta: a OWASP pede 64 bits, o Copenhagen Book, 112; 128 ou mais resolve sem pensar.

### ciclo-de-vida

**Comece por:** "a sua sessão de hoje morre quando?". A maioria dos sistemas feitos com IA responde "nunca", e no Supabase é esse o padrão: sem configurar, a sessão dura indefinidamente.

**A ideia:** uma sessão tem quatro momentos, e em cada um há uma decisão.

1. **Nasce no login, sempre nova.** A loja que guarda carrinho de visitante já deu um identificador à pessoa antes do login. Se o login só marcar aquele mesmo identificador como "entrou", quem o conhecia antes entra junto: é a **fixação** da 2.2. Regra: depois de autenticar, identificador novo.
2. **Gira quando o poder muda.** Virou admin, trocou a senha, passou pelo segundo fator: identificador novo de novo, pelo mesmo motivo.
3. **Expira por dois relógios.** O de **ociosidade** conta o tempo sem uso e protege o computador largado na recepção. O **absoluto** conta desde o login e não para.
4. **Pede a prova de novo na hora sensível.** Trocar o email, apagar a conta, ver uma chave de API: senha ou passkey (a digital ou o rosto no lugar da senha, 4.5) outra vez, porque quem roubou a sessão não sabe a senha. Chama-se **reautenticação**.

**Mostre:** por que os dois relógios.

```
Só ociosidade (30 min):
  10:00 a Ana entra; minutos depois, a sessão é roubada
  10:20 o script do atacante faz um pedido    → zera o relógio
  10:40 outro pedido                          → zera de novo
  ... um mês depois ele ainda está dentro

Com absoluto de 12 h:  às 22:00 acabou, por mais que ele peça.
```

A régua da NIST, por quanto vale o que está protegido (AAL é o nível de garantia do login):

| Nível | Exemplo | Absoluto | Ocioso |
|---|---|---|---|
| AAL1, um fator | loja, blog | 30 dias | não exige |
| AAL2, dois fatores | painel com dado de cliente | 24 horas | 1 hora |
| AAL3, chave física | administração crítica | 12 horas | 15 minutos |

**Onde confunde:** "sessão que se renova a cada uso é mais segura, porque expira". Ela expira para quem parou de usar, e o ladrão não para. Renovar a cada uso é conforto; o que limita o roubo é o relógio absoluto.

**Se ele travar:** pergunte o que ele faria com a chave reserva de casa que sumiu há um ano. Esperar a pessoa parar de usar, ou trocar a fechadura numa data marcada?

**Para ir mais fundo:** mostre ao usuário as sessões abertas, com botão para derrubar cada uma, e decida quantas em paralelo fazem sentido. No Supabase, os dois limites existem (*time-box* e *inactivity timeout*, do plano Pro em diante) e são conferidos só na renovação: a duração real é o limite mais a vida do JWT. Trocar a senha por ele já derruba as outras sessões. Para exigir prova nova na troca de senha, há `secure_password_change` (sessão com mais de 24 horas precisa de um código) e `require_current_password`; as duas vêm desligadas. O Copenhagen Book chama a reautenticação de *sudo mode*.

### logout-de-verdade

**Comece por:** "o que o seu botão Sair faz?". Se a resposta é "apaga o cookie e volta para o login", faça a próxima pergunta: e se alguém copiou aquele cookie ontem?

**A ideia:** sair são duas tarefas, em dois lugares. **No servidor**, a sessão tem de deixar de valer, para que uma cópia não sirva mais. **No navegador**, o que ficou guardado tem de sumir, porque o próximo a sentar naquele computador pode ser outra pessoa. Apagar só o cookie é rasgar a sua etiqueta do guarda-volumes: quem tem a fotocópia ainda retira a mala.

**Mostre:**

```http
POST /api/sair HTTP/1.1
Cookie: sessao=k7m2.9fQx…

HTTP/1.1 200 OK
Clear-Site-Data: "cookies", "storage"

No servidor, antes de responder:  a sessão k7m2 foi apagada da tabela
Prova:  repita um pedido antigo com o cookie copiado  → 401
```

`Clear-Site-Data` é um cabeçalho que manda o navegador jogar fora o que o site guardou: cookies, `localStorage`, banco local. Só funciona em contexto seguro, ou seja, HTTPS ou `localhost`.

No Supabase, `signOut()` apaga a sessão na tabela e limpa o navegador. Na biblioteca JavaScript o padrão derruba **todos** os aparelhos da pessoa; para sair só deste, é `signOut({ scope: 'local' })`, e para os outros, `'others'`. Os botões "sair de todos os dispositivos" e "encerrar as outras sessões" já existem prontos.

**Onde confunde:** "fiz `signOut`, então acabou". Para o refresh token, sim. O JWT que já estava emitido continua aceito até o `exp`; a documentação diz isso com todas as letras. É a mesma história da atendente, e o próximo marco.

**Se ele travar:** peça que ele prove o logout. Copie o cookie, saia, mande um pedido com a cópia. O que voltou diz se foi logout ou só uma tela nova.

**Para ir mais fundo:** o botão aparece em toda página com login. `"cookies"` no `Clear-Site-Data` alcança o domínio registrado inteiro, subdomínios incluídos: sair do app pode deslogar do painel. O suporte varia por diretiva; a tabela do MDN mostra. Por isso ele reforça o apagamento no servidor e nunca o substitui.

### conta-desativada

**Comece por:** volte às 14h. A dona clicou, o banco diz `ativo = false`. Pergunte: em que momento alguém lê essa coluna?

**A ideia:** só age quem pergunta. A atendente tem na mão um JWT emitido às 13h50 que vale 60 minutos, e cada peça do sistema confere uma coisa diferente:

- **A API do banco** confere a assinatura e a hora do JWT. Estão certas. Não pergunta se a conta foi desativada.
- **A sua rota com `getClaims`** faz a mesma conta, sozinha. Também passa.
- **O chat em tempo real** conferiu a permissão quando a conexão abriu e guarda o resultado até o JWT vencer ou chegar um novo.

Ninguém mentiu e ninguém falhou. Ninguém foi encarregado de perguntar.

**Mostre:**

```
13:50  login; JWT válido até 14:50
14:00  a dona desativa: ativo = false, refresh token revogado
14:20  GET /rest/v1/pacientes           → 200   assinatura e hora certas
14:30  mensagem nova no chat            → chega a ela
14:49  tenta renovar a sessão           → recusado: a renovação, sim, pergunta
14:50  o JWT vence                      → agora ela está fora

A janela foi de 50 minutos. Sem revogar o refresh token, ela renovaria às 14:49 e continuaria.
```

Três medidas fecham a janela, e uma completa a outra:

1. **JWT curto.** O padrão local é 3.600 segundos (`auth.jwt_expiry`). Com 300, o pior caso cai de uma hora para cinco minutos.
2. **Perguntar se a conta está ativa,** no servidor e na regra do banco. É o que corta na hora, porque vale também para quem já tem JWT.
3. **Revogar as sessões,** banindo o usuário no Auth, para ele não conseguir um JWT novo.

Para a ação mais sensível, `getUser` pergunta ao servidor de Auth a cada chamada, e ele recusa quem foi banido, apagado ou teve a sessão encerrada. Custa uma ida à rede; use onde vale.

**Onde confunde:** achar que `getUser` sabe da sua coluna `ativo`. Não sabe: ela é sua, numa tabela sua. Ele conhece o banimento do Auth. Marcar `ativo = false` e não banir deixa o `getUser` respondendo que está tudo bem.

**Se ele travar:** o cartão de crédito cancelado. O banco cancelou às 14h, mas a maquininha sem conexão aceita até voltar a falar com o banco. A pergunta certa não é "cancelei?", é "quem confere, e de quanto em quanto tempo?".

**Para ir mais fundo:** o banimento sai do servidor, com a chave secreta: `supabase.auth.admin.updateUserById(id, { ban_duration: '876000h' })`, e `'none'` desfaz. Banir não apaga as sessões, só as deixa sem uso: desfeito o banimento, uma sessão antiga pode voltar a servir. A documentação não recomenda JWT abaixo de 5 minutos: os relógios dos aparelhos variam, e o Auth passa a ser chamado o tempo todo. Uma terceira via, para poucas ações: conferir se o `session_id` do JWT ainda tem linha em `auth.sessions`. Pega quem saiu; não pega a sessão vencida por tempo, cuja linha pode continuar lá.

### supabase-servidor

**Comece por:** a pergunta de previsão do marco. A rota identifica o usuário com `getSession`, a função que lê a sessão guardada no cookie; o cookie é `HttpOnly`. O que impede alguém de trocar quem ele é?

**A ideia:** o cookie mora no computador do usuário. `HttpOnly` impede que um *script da página* o leia; não impede o dono da máquina de abrir o DevTools, ou um `curl`, e mandar o que quiser. Para o servidor, cookie é entrada do usuário, igual a um campo de formulário.

O cookie do Supabase traz a sessão em JSON: o JWT, o refresh token e uma cópia dos dados do usuário. O JWT tem assinatura. **A cópia dos dados não tem.** E `getSession` abre o cookie e devolve o que está lá, sem conferir. No navegador, tudo bem: a pessoa só engana a si mesma. No servidor, é deixar o visitante preencher o próprio crachá.

**Mostre:** o ataque inteiro são quatro linhas de Node.

```js
// cookie = o valor de "sb-...-auth-token", copiado do seu próprio navegador
const sessao = JSON.parse(Buffer.from(cookie.slice('base64-'.length), 'base64url'))
sessao.user.id = 'id-do-dono-da-outra-loja'
const forjado = 'base64-' + Buffer.from(JSON.stringify(sessao)).toString('base64url')
// mande "forjado" no lugar do cookie:  getSession() devolve o id do outro dono
```

A rota que cai, e a que não cai:

```ts
// ERRADO: duas falhas somadas
const { data: { session } } = await supabase.auth.getSession()
const loja = await clienteSecreto.from('lojas').select().eq('dono_id', session!.user.id)

// CERTO
const { data } = await supabase.auth.getClaims()
if (!data) return new Response('Entre de novo', { status: 401 })
const loja = await supabase.from('lojas').select().eq('dono_id', data.claims.sub)
```

Nomeie as duas. Primeira: a identidade saiu de um dado que ninguém conferiu. Segunda: a consulta usou a chave secreta, que passa por cima do RLS, então nem o banco teve a chance de barrar. Com o cliente do usuário, o banco recebe o JWT dele, confere a assinatura e mostra só o que é dele.

| Função | O que faz | Use |
|---|---|---|
| `getSession` | lê o cookie e acredita | no navegador, ou para pegar o token cru; nunca para decidir quem é |
| `getClaims` | confere assinatura e validade do JWT | em toda página e rota do servidor |
| `getUser` | pergunta ao servidor de Auth | quando precisa saber se a conta e a sessão ainda existem |

**Onde confunde:** "meu cookie é `HttpOnly`, então ninguém mexe". `HttpOnly` protege o usuário de um script alheio, não protege você do usuário. Contra quem edita o próprio cookie, só a assinatura.

**Se ele travar:** troque cookie por formulário. "Se a tela tivesse um campo escondido `usuario_id` e o servidor acreditasse nele, você aceitaria?". É a mesma coisa, só que o campo viaja num lugar menos visível.

**Para ir mais fundo:** `getClaims` confere localmente quando o projeto usa chave assimétrica, o padrão dos projetos novos; com a chave simétrica antiga, ele chama o servidor de Auth. No Next.js 16, quem renova a sessão é o `proxy.ts` (antes, `middleware.ts`). Cada refresh token vale uma vez: reapresentar um já usado, fora de uma tolerância de 10 segundos e de uma exceção para resposta perdida na rede, derruba a sessão inteira. É detecção de roubo, e é por isso que duas partes do código renovando por conta própria deslogam o usuário "do nada". O JWT traz `aal`, que diz se a sessão passou por segundo fator (4.5).

## Marcos

`node .claude/scripts/trilha.js milestone 4.2 <id>`:

- `opaco-x-autocontido`: ele compara as duas formas pelo que custa revogar. *Conceito:* um atendente foi demitido agora; na sessão opaca, como você o tira, e na de JWT, o que precisa existir para tirar? Caça quem acha que JWT se revoga apagando alguma coisa no banco.
- `ciclo-de-vida`: ele sabe quando o identificador nasce e gira, a fixação, as expirações ociosa e absoluta da NIST e quando pedir a senha de novo.
- `logout-de-verdade`: ele sabe que logout invalida no servidor e limpa o navegador, e onde entra `Clear-Site-Data`.
- `conta-desativada`: ele sabe por que a conta desativada ainda age e as três coisas que fecham a janela. *Aplicação:* a dona desativa a atendente às 14h; o JWT dela foi emitido às 13h50 e vale 60 minutos; o que a atendente ainda faz, por onde, e até quando? Se a pergunta já foi respondida na explicação, mude a conta: JWT de 5 minutos, emitido às 13h58, e o refresh token **não** foi revogado (resposta: renova e continua sem fim). Caça quem acha que revogar o refresh token encerra tudo.
- `supabase-servidor`: ele sabe por que `getSession` não serve no servidor e quando usar `getClaims` e `getUser`. *Previsão, antes:* a rota de servidor pega o usuário com `getSession`; mesmo que o cookie fosse `HttpOnly`, o que impede alguém de trocar quem ele é? Caça quem acha que `HttpOnly` protege o cookie do próprio dono.

## Caso real

CircleCI, dezembro de 2022 (relatório de 12/01/2023). Conte depois do marco `ciclo-de-vida` ou no fim. A CircleCI automatiza testes e publicação de código, e para isso guarda segredos de muitas empresas. Em 16 de dezembro, um programa malicioso entrou no notebook de um engenheiro, e o antivírus não viu. Ele não roubou a senha: roubou o **cookie de uma sessão já aberta**, de um login único que tinha passado pelo segundo fator.

Com a cópia do cookie, o atacante se passou pelo engenheiro em outro lugar, sem senha e sem código. O engenheiro podia gerar tokens de produção, e por aí saíram variáveis de ambiente, tokens e chaves de clientes, no dia 22. Quem deu o alarme foi um cliente, no dia 29; em janeiro, a empresa pediu que todos trocassem todos os segredos guardados lá.

Ligue de volta: a sessão valia a senha e o segundo fator juntos. O que teria diminuído o estrago está nesta aula: relógio absoluto curto, pedir a prova de novo antes de gerar um token de produção, e conseguir derrubar sessões na hora.

## Laboratório

**O que dá para fazer hoje.** A parte do Balcão ainda não foi publicada. A falha do passo 1, o servidor que lê a identidade do token sem conferir a assinatura, ele explora hoje no lab gratuito [JWT authentication bypass via unverified signature](https://portswigger.net/web-security/jwt/lab-jwt-authentication-bypass-via-unverified-signature), da PortSwigger: troque o `sub` da carga pelo do administrador, sem reassinar. E procura a mesma falha num projeto dele, como diz o fim desta seção. A medição da revogação (passos 3 e 4) fica para depois, sem prejuízo da aula.

**Corrigir o que atacou.** A revogação também se mede hoje, no vulnerable-node, que tem as duas formas de sessão da aula: o cookie `nodebazaar.sid`, opaco, e o token da API, um JWT que vale um ano. Suba com `cd ~/oficina/kit && ./oficina subir vulnerable-node`.

1. **Antes.** Peça a previsão: depois de sair, o que cada um ainda abre?

   ```bash
   V=http://$OFICINA_IP:8888
   medir() {
     curl -s -o /dev/null -c /tmp/c $V/login/auth -d username=alice -d password=alice123
     curl -s -o /dev/null -b /tmp/c -X POST $V/account/token
     T=$(curl -s -b /tmp/c $V/account | grep -oE 'eyJ[A-Za-z0-9_.-]+' | head -n 1)
     curl -s -o /dev/null -b /tmp/c $V/logout
     curl -s -o /dev/null -b /tmp/c -w 'cookie %{http_code}\n' $V/account
     curl -s -o /dev/null -H "Authorization: Bearer $T" -w 'JWT    %{http_code}\n' $V/api/v1/me
   }
   medir
   ```

   *Esperado:* `cookie 302`, mandado para o login, e `JWT 200`. O logout apagou a sessão no servidor; o token ninguém apagou, porque não há o que apagar.
2. **Corrija**, dando ao servidor algo para consultar. O banco já guarda o token da pessoa na coluna `api_token`. Em `middleware/auth.js`, a `requireApiToken` vira `async`, e o miolo do `try` fica assim:

   ```js
   const carga = jwt.verify(token, config.jwtSecret, { algorithms: ["HS256"] });
   const { rows } = await require("../model/db").userById(carga.id);
   if (!rows[0] || rows[0].api_token !== token) return res.status(401).json({ error: "token revogado" });
   req.apiUser = carga;
   next();
   ```

   Em `routes/auth.js`, o `/logout` também vira `async` e, antes de destruir a sessão, apaga o token: `if (req.session.userId) await db.setApiToken(req.session.userId, null);`
3. **Depois.** `./oficina refazer vulnerable-node` e `medir`. *Esperado:* `cookie 302` e `JWT 401`.

**Entendeu se** ele diz o preço: cada pedido da API agora consulta o banco, e era isso que o JWT evitava. E se diz onde entra a conta desativada: na mesma consulta, conferindo também se a pessoa continua ativa. Encurtar o `expiresIn` de um ano para minutos diminui a janela, mas não a fecha.

Na oficina, contra o Balcão. Uns 40 minutos.

1. Ache a rota de servidor que decide quem é o usuário sem validar o token; a funcionalidade é o relatório da loja. Entre como dona da loja Aurora no navegador de laboratório, copie o cookie que começa com `sb-` (se houver `.0` e `.1`, junte os valores), abra o JSON e troque a identidade pela do dono da outra loja, sem reassinar nada. O id dele você lê do mesmo jeito, entrando como ele: o laboratório é seu. Mande o resultado com `curl`, num cookie só, sem o `.0` no nome, e peça a **outra** loja no endereço:

   ```bash
   curl -s 'http://localhost:3000/api/loja/relatorio?loja=boreal' -H 'Cookie: NOME_DO_COOKIE=COLE_O_FORJADO'
   ```

   *Esperado:* com o cookie forjado, o relatório da Boreal aparece. Se a recusa for por loja, veja se o endereço pede a Boreal: a identidade agora é a do dono dela, e a Aurora não é dele. Se voltar 401, confira se você manteve o prefixo `base64-` e se a sessão original não venceu.
2. Corrija: identidade por `getClaims` (ou `getUser`) e consulta com o cliente do usuário, não com a chave secreta. Repita o ataque. *Esperado:* recusa, e a dona de verdade continua vendo o próprio relatório.
3. Como dona, desative uma atendente de teste e meça por quanto tempo a sessão dela ainda age (relatório, chat). *Esperado:* continua. Não precisa esperar uma hora: confirme aos 5 minutos e leia no `exp` do JWT dela a que horas acaba. Anote também se ela consegue renovar depois disso.
4. Encurte: `auth.jwt_expiry` em 300 (exige parar e subir o Balcão), checagem de conta ativa no servidor e na policy, revogação das sessões. Meça de novo. *Esperado:* a rota e o banco recusam na hora; o chat, em até 5 minutos.

Passa se o ataque funciona antes e falha depois, e ele mostra os minutos medidos antes e depois e o que fez cair o número. `./balcao conferir 4.2` confirma de fora.

Sem o Balcão à mão, ele procura `getSession` no código de servidor de um projeto dele, em cópia local, e responde por escrito: quem decide a identidade ali, e o que acontece quando uma conta é desativada.

## Para fixar

No fim, ele deveria conseguir dizer, sem olhar:

- Depois do login, quem prova que sou eu é a sessão; quem a copia entra sem senha e sem segundo fator.
- Sessão opaca se apaga; JWT só vence. Por isso ele é curto.
- Desativar a conta não derruba quem já entrou: é preciso alguém perguntar se a conta está ativa.
- Sair é apagar no servidor **e** limpar o navegador.
- No meu servidor, a identidade vem de `getClaims` ou `getUser`; cookie é entrada do usuário.

Onde isso entra: no sistema dele, duas buscas agora mesmo. Onde aparece `getSession` no servidor? E quando alguém é desligado, o que para de funcionar, e em quantos minutos?

Próxima: 4.3, OAuth e OIDC pacote a pacote. Gancho: até aqui o seu sistema autenticou; quando o login vem do Google, quem autentica é outro, e o seu app recebe um código que precisa saber de onde veio.
