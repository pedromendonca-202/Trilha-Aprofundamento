---
name: aula-2-2
description: Aula 2.2, Cookies, sessão no navegador e onde mora o token. O aluno configura cookies com os atributos certos, distingue origem de site e decide por escrito se o token de sessão do stack dele fica num cookie que o JavaScript lê ou só no servidor (BFF). Carregue apenas quando o estado indicar esta aula.
user-invocable: false
---

# Aula 2.2: Cookies, sessão no navegador e onde mora o token

**Goal:** o aluno declara todos os atributos e o prefixo do cookie sem depender do padrão do navegador, separa origem de site, sabe o que um XSS faz com cada forma de guardar a sessão e registra, com argumento e requisito do ASVS, se o sistema dele fica no caminho A (cookie legível do `@supabase/ssr`) ou no B (BFF com cookie `HttpOnly`).

Contexto para discorrer, do seu jeito: o servidor grava o cookie com `Set-Cookie` e o navegador o devolve sozinho em toda requisição que casa com ele; esse "sozinho" sustenta o M2 inteiro. Os atributos: `Secure` (só vai por HTTPS; `localhost` é exceção, menos no Safari), `HttpOnly` (o JavaScript não lê, mas o navegador continua enviando), `SameSite` (Strict, Lax, None; None exige Secure), `Domain` (omitido, o cookie é só do host; declarado, vale para todos os subdomínios: alarga, não restringe) e `Path`, que organiza e não isola. Os prefixos: `__Secure-` exige Secure; `__Host-` exige Secure, `Path=/` e nenhum `Domain`, e com isso um subdomínio irmão ou uma página HTTP não consegue gravar por cima. O novo `__Host-Http-` exige também `HttpOnly` (a RFC 10017 o recomenda para BFF; confira o suporte no MDN). A especificação ainda é o rascunho rfc6265bis.

O "Lax por padrão" engana duas vezes. Primeiro, só os navegadores Chromium (Chrome, Edge, Opera) aplicam Lax quando o atributo falta; Firefox e Safari tratam a falta como None. Segundo, o Lax implícito é mais frouxo que o declarado: o cookie vai também em `POST` entre sites se foi gravado há menos de dois minutos. É a janela logo após o login. Declare sempre.

Cookie de terceiros é o de um site embutido na página de outro (widget, iframe, pixel), e só viaja com `SameSite=None; Secure`. O Safari bloqueia todos por padrão, o Firefox os isola por site visitado e o Chrome só bloqueia na janela anônima; widget legítimo declara também `Partitioned` (CHIPS): um cookie separado por site que o embute.

Origem é esquema + host + porta; site é esquema + domínio registrável (eTLD+1, pela Public Suffix List). `app.loja.com.br` e `preview.loja.com.br` são origens diferentes e o mesmo site: para o `SameSite`, o subdomínio esquecido está "dentro". Já `vercel.app`, `supabase.co`, `netlify.app` e `up.railway.app` estão na lista: `meuapp.vercel.app` e `atacante.vercel.app` são sites diferentes. Porta não entra no site: outra porta do mesmo host é mesmo site, e isso volta na 2.3. Daí o ASVS 3.5.4: apps diferentes em hostnames diferentes.

XSS lê `localStorage` e todo cookie sem `HttpOnly` e leva a sessão para a máquina do atacante, onde ela vale até expirar (roubo de token). Com `HttpOnly`, não leva nada, mas age como a vítima enquanto a aba estiver aberta (sequestro do cliente, na RFC 10017). Limita, não resolve.

A decisão no stack dele. O `@supabase/ssr` 0.12 grava access e refresh token em `sb-<ref>-auth-token` (`.0`, `.1` quando grande) com `Path=/`, `SameSite=Lax`, sem `HttpOnly`, sem `Secure` e Max-Age de 400 dias. A FAQ diz que `HttpOnly` "não é necessário": o navegador precisa do refresh token, que não expira e é de uso único com detecção de reuso; quem o rouba fica dentro até alguém usá-lo de novo e derrubar a sessão. No ASVS, o 3.3.1 (L1) pede `Secure` e prefixo, que o caminho A atende com `cookieOptions`; o 3.3.4 (L2) pede `HttpOnly` no token de sessão, que o A não atende. **Caminho A** (L1): aceitar por escrito que XSS leva a sessão e compensar com CSP estrita (2.5), access token curto (padrão 1 h), rotação do refresh e reautenticação para ação sensível (4.2). **Caminho B** (L2): BFF, o navegador só tem um cookie `__Host-` `HttpOnly` e o servidor fala com o Supabase; custo: some o cliente Supabase do navegador e o Realtime passa pelo servidor. `httpOnly: true` no `cookieOptions` não é o B: o cliente do navegador só perde a sessão. Dado de cliente sensível pede o B. O 14.3.3 (L2): no armazenamento do navegador, só o token de sessão.

Ataques de sessão: roubo (XSS, infostealer), cópia (HAR, o caso real) e fixação, em que nada é lido e `HttpOnly` não ajuda: (1) o atacante obtém um identificador de sessão; (2) planta-o na vítima, de um subdomínio irmão que grava com `Domain=loja.com.br` (cookie tossing) ou, em framework antigo, por um link com ele na URL; (3) a vítima entra e o servidor marca aquela sessão como logada; (4) ele usa o valor que já conhecia. `__Host-` fecha o 2 pelo subdomínio; sessão nova no login quebra o 3: o valor plantado segue anônimo.

Sala e oficina. Referencie a 2.1 (o `Cookie` no History). Fica para depois: CSRF e CORS (2.3), XSS (2.4), CSP (2.5), `getSession` (4.2), BFF com OAuth (4.4).

## Marcos

`node .claude/scripts/trilha.js milestone 2.2 <id>`:

- `atributos`: ele sabe o que `Secure`, `HttpOnly`, `SameSite`, `Domain`, `Path` e os prefixos garantem, e que `Domain` alarga.
- `lax-implicito`: ele sabe que o Lax implícito é só dos navegadores Chromium e deixa passar POST nos dois primeiros minutos. *Previsão, antes:* o cookie de sessão foi gravado sem `SameSite`; trinta segundos depois do login, outro site envia um formulário POST para o app; o cookie vai junto? Caça quem acha que todo navegador aplica Lax e que ele barra todo POST.
- `origem-e-site`: ele distingue origem de site pela lista de sufixos públicos. *Conceito:* `meuapp.vercel.app` e `outroapp.vercel.app` são o mesmo site? E `app.loja.com.br` e `preview.loja.com.br`? Caça quem decide pelo "domínio-pai" a olho.
- `decisao-de-sessao`: ele sabe o que o XSS faz em cada caminho, que A atende L1 e B, L2, e o custo do B. *Aplicação:* uma clínica pede ASVS L2 para um app com `@supabase/ssr`, cliente no navegador e Realtime; alguém propõe só pôr `httpOnly: true` no `cookieOptions`. O que acontece, e o que de fato muda? Caça quem acha que `HttpOnly` é uma opção a ligar, e não uma arquitetura.
- `ataques-de-sessao`: ele reconhece roubo e cópia por HAR, conta a fixação passo a passo (quem planta, por onde) e diz qual passo `__Host-` e sessão nova no login quebram.

## Caso real

Okta, setembro e outubro de 2023. Uma credencial de serviço, salva no perfil pessoal do Google de um funcionário no Chrome do notebook corporativo, abriu o sistema de suporte. Lá estavam arquivos HAR anexados por clientes, com tokens de sessão dentro: 134 clientes tiveram arquivos acessados e 5, sessões sequestradas. A Okta revogou os tokens e passou a amarrar a sessão de administrador à rede. A lição: HAR, cookie copiado e print do DevTools são credenciais; nunca vão para ticket, chat, issue nem agente.

## Laboratório

Na oficina, no navegador do Burp, com o Balcão. Curto.

1. Faça login na loja e no painel admin. No DevTools (Application, Cookies), anote nome e atributos do cookie da loja (`@supabase/ssr`, caminho A) e do painel (BFF, caminho B).
2. No console, `document.cookie`: aparecem o token da loja e a sessão admin.
3. Corrija o cookie do painel no código do BFF: `__Host-admin`, `HttpOnly; Secure; SameSite=Lax; Path=/`. Novo login e novo `document.cookie`: a sessão admin some e o painel funciona. Se o login falhar, veja o endereço: fora de HTTPS ou `localhost`, o navegador recusa `__Host-`.
4. Escreva em cinco linhas qual caminho o sistema dele usa, por quê, o que compensa e o que muda com dado sensível.

Ele traz: os atributos do cookie do painel e o `document.cookie`, antes e depois, e as cinco linhas. Passa se o antes e depois estão mostrados e a decisão cita o 3.3.4. `./balcao conferir 2.2` confirma de fora.

Próxima: 2.3, Same-origin, CSRF, CORS e WebSocket. Gancho: hoje o cookie ficou escondido do script; amanhã ele continua indo junto quando outra página manda a requisição, e resta saber o que ela consegue ler.
