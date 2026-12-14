---
name: aula-4-3
description: Aula 4.3, OAuth e OIDC pacote a pacote; o fluxo authorization code com PKCE, o que state, nonce, redirect_uri exato e iss impedem, ID token contra access token, o servidor de recurso que só aceita o que é dele e a configuração do servidor de autorização. Carregue apenas quando o estado indicar esta aula.
user-invocable: false
---

# Aula 4.3: OAuth e OIDC pacote a pacote

**Goal:** o aluno segue o authorization code com PKCE pacote por pacote, diz o que cada parâmetro impede e o que acontece sem ele, valida um ID token e um access token do jeito certo, identifica o usuário por `sub` e emissor, e configura um servidor de autorização sem curinga no `redirect_uri`, sem grants mortos e com código de uso único.

Contexto para discorrer, do seu jeito: OAuth é delegação. Quatro papéis: o dono do recurso (o usuário), o cliente (o app dele), o servidor de autorização (Google, Keycloak, o Supabase Auth) e o servidor de recurso (a API). OAuth responde "este app pode chamar esta API em nome desta pessoa"; o OIDC acrescenta a identidade, num ID token. O fluxo padrão para tudo é o authorization code com PKCE. O cliente sorteia um `code_verifier`, manda na ida, pelo navegador, só o `code_challenge` (o SHA-256 dele, método `S256`), e o servidor devolve um `code` ao `redirect_uri`. O cliente troca `code` mais `verifier` no endpoint de token, por canal direto. Quem roubar o `code` no caminho não tem o `verifier`. A RFC 9700 (janeiro de 2025, a BCP de segurança do OAuth 2.0) manda: cliente público usa PKCE, cliente confidencial deveria usar; implicit não se usa, porque o token volta na URL e vaza por histórico e `Referer`; password grant é proibido, porque entrega a senha ao cliente e pula o MFA. O OAuth 2.1, que consolida isso, ainda é rascunho.

O que cada parâmetro impede. `state` amarra a volta à ida da mesma pessoa: sem ele, o atacante faz a vítima completar o fluxo com o código **dele**, e a vítima acaba logada na conta do atacante ou com a conta social do atacante vinculada à dela. `nonce` amarra o ID token à sessão que o pediu, contra replay. `redirect_uri` é comparado por string exata, diz a RFC 9700; curinga e prefixo deixam o código cair num redirecionamento aberto, numa página com conteúdo de usuário ou num subdomínio esquecido. E aqui mora a armadilha que mais pega: PKCE **não** salva um `redirect_uri` frouxo quando é o atacante quem monta o link. Ele gera o próprio `verifier`, manda à vítima o link de login, a vítima (que já tem sessão no provedor) volta sem clicar em nada, o código cai no servidor dele, e ele troca com o `verifier` que é dele. O código é de uso único e de vida curta, e escopo é o mínimo.

Mix-up é o ataque do cliente que fala com mais de um servidor de autorização: o atacante faz o seu app mandar o código emitido pelo servidor honesto para o endpoint de token de um servidor que ele controla. A defesa é a RFC 9207 (março de 2022): o servidor manda `iss` na resposta de autorização, e o cliente compara com o emissor que guardou ao iniciar; se difere, aborta. A especificação de autorização do MCP cita a RFC 9207 (a 9.7 volta aqui).

ID token não é access token. O ID token é para o cliente: quem é o usuário, quando e como autenticou. Valida-se a assinatura pelas chaves publicadas do emissor, `iss`, `aud` igual ao seu `client_id`, `exp` e `nonce`. O usuário é `sub` mais emissor, nunca o email: email muda, nem sempre é verificado e dois provedores podem afirmar o mesmo (é a 4.4). O access token é para a API; o cliente que o usa como prova de identidade aceita um token emitido para outro app, com outro `aud`.

O servidor de recurso aceita só token emitido para ele (`aud`), decide pelo escopo e pelo `sub`, e quando a ação pede, confere a força e a idade da autenticação (`acr`, `amr`, `auth_time`). E o servidor de autorização se configura assim: URIs de redirecionamento pré-registradas e exatas; só os grants que o cliente usa (implicit e password desligados); refresh token com expiração absoluta, revogável e, em cliente público, rotacionado; cliente confidencial autenticado. A doc do Keycloak, alvo do laboratório, aceita curinga no fim da URI e até `*` sozinho, "não use em produção". No stack dele, o login do Supabase com SSR usa o fluxo PKCE, e o código que volta vale 5 minutos e troca uma vez só.

Sala e oficina. A 3.4 (JWT e validação) e a 2.3 (CSRF, origem) já foram dadas: referencie. Fica para depois: login social, vinculação e BFF (4.4), OAuth em MCP (9.7), escopo de token de agente (9.4).

## Antes de começar

Se ele nunca viu um fluxo OAuth por dentro, desenhe a ida e a volta em texto antes do primeiro parâmetro. Pergunte quais logins sociais os sistemas dele oferecem: o exemplo sai disso.

## Marcos

`node .claude/scripts/trilha.js milestone 4.3 <id>`:

- `fluxo-pkce`: ele narra o fluxo pacote por pacote e o que o PKCE prova. *Previsão, antes:* um app malicioso no celular intercepta o `code` na volta para o seu app; o que ele consegue fazer com o `code`? Caça quem acha que o `code` sozinho já vale um token.
- `state-nonce-redirect`: ele sabe o que `state`, `nonce` e `redirect_uri` exato impedem. *Conceito:* o cliente usa PKCE e o `redirect_uri` aceita curinga; o atacante manda à vítima um link de login montado por ele. O PKCE salva? Caça quem acha que PKCE substitui o `redirect_uri` exato.
- `iss-e-mixup`: ele explica o mix-up e o que o `iss` na resposta impede.
- `id-x-access`: ele valida o ID token e identifica por `sub` mais emissor. *Aplicação:* sua API recebe um access token com assinatura válida, emitido pelo Keycloak da empresa, com email verificado; o que mais ela confere antes de aceitar? Caça quem esquece o `aud`.
- `servidor-de-recurso`: ele sabe o que a API aceita e decide, e como configurar o servidor de autorização.

## Laboratório

Na oficina, com o Keycloak do kit (imagem fixada, administrador inicial de laboratório), o servidor de escuta (`./balcao escuta`) e o navegador de laboratório no Burp.
1. Crie o realm `lab`, a usuária `ana` e o cliente público `balcao-lab` com PKCE `S256` e `redirect_uri` exato `http://localhost:3000/callback`.
2. Gere `verifier` e `challenge`, monte a URL de autorização com `state` e `nonce`, faça o login e ache no Burp a volta com `code` e `state`. Veja se veio `iss`.
3. Troque o código com `curl`, mandando o `verifier`. Troque de novo o mesmo código; troque outro código com `verifier` errado. Anote as recusas.
4. Afrouxe o `redirect_uri` para `*`. Como atacante, com o seu próprio `verifier`, monte um link que devolve ao servidor de escuta, abra como `ana` e troque o código que chegou lá. Volte para o exato e repita.
5. Depois, na PortSwigger: "OAuth account hijacking via redirect_uri" e "Forced OAuth profile linking".

Passa se ele mostra o código chegando à escuta com a configuração frouxa e a recusa com a exata, mostra a segunda troca recusada, e explica com as palavras dele o que o `iss` na resposta impede.

Próxima: 4.4, Login social, vinculação de contas, BFF e SSO corporativo. Gancho: o fluxo ficou certo; agora o Google diz que o email é da Ana, e o seu banco já tem uma Ana com esse email.
