---
name: aula-2-3
description: Aula 2.3, Same-origin, CSRF, CORS e WebSocket. O aluno sabe o que a same-origin policy bloqueia e o que deixa passar, defende mutações contra CSRF, configura CORS sem abrir a API e protege o handshake de WebSocket. Carregue apenas quando o estado indicar esta aula.
user-invocable: false
---

# Aula 2.3: Same-origin, CSRF, CORS e WebSocket

**Goal:** o aluno explica que o navegador deixa mandar requisição para outra origem e só não deixa ler a resposta, mostra por que CSRF ainda passa por `SameSite=Lax`, trata CORS como relaxamento, nunca controle de acesso, confere `Origin` no handshake de WebSocket e em toda mutação, e checa a origem de cada `postMessage`.

Contexto para discorrer, do seu jeito: a same-origin policy é uma regra de **leitura**. Uma página em `atacante.com` pode mandar requisição para `app.loja.com.br` (formulário, imagem, `fetch`), e o navegador anexa os cookies que couberem; o que ele bloqueia é o script de lá ler a resposta. O desenho é antigo: formulário envia POST para qualquer lugar; `<img>`, `<script>` e `<iframe>` carregam de qualquer lugar (o `<script>` executa: é a raiz do JSONP).

CSRF é o resultado: o atacante não lê nada, só faz o navegador da vítima mandar uma mutação que o cookie autentica. No stack dele, a pergunta é onde a sessão é lida do cookie. O supabase-js direto ao PostgREST leva o JWT num cabeçalho que só o JavaScript da página põe: ali não há CSRF. Com `@supabase/ssr`, toda route handler e toda Server Action lê a sessão do cookie, e é ali que o CSRF mora. O `SameSite=Lax` da 2.2 barra muito, não tudo: GET com efeito colateral passa (a navegação de topo leva o cookie Lax), `_method=POST` em framework que aceita troca de método passa, o Lax implícito deixa POST nos dois primeiros minutos, e **mesmo site não é mesma origem**: de um subdomínio irmão com XSS (ou, na oficina, de outra porta) o cookie vai em qualquer método. Defesas, em camadas: mutação nunca por GET (ASVS 3.5.3); conferir no servidor que a requisição veio da própria origem, pelo `Origin` ou pelo `Sec-Fetch-Site: same-origin` (Fetch Metadata, que separa `same-site` de `same-origin` e pega o irmão); token anti-CSRF (sincronizado ou double-submit assinado) para navegador antigo; `SameSite` declarado, mais uma camada. As Server Actions já aceitam só POST e comparam `Origin` com `Host` (ou `X-Forwarded-Host`); route handler, nada disso.

CORS é o servidor **relaxando** a regra de leitura: "esta outra origem pode ler minha resposta". Requisição simples (GET, HEAD ou POST com `Content-Type` de formulário ou `text/plain` e sem cabeçalho fora da lista segura) vai sem preflight: chega ao servidor e executa, e o CORS só decide se o script lê o resultado. Por isso CORS não protege mutação, e uma API JSON que aceita `text/plain` é alvo de CSRF (3.5.2 manda conferir o `Content-Type`). As demais disparam o preflight `OPTIONS`. Os erros que viram vazamento: refletir o `Origin` recebido junto com `Access-Control-Allow-Credentials: true` (lê as respostas da vítima qualquer site, se o cookie for `None`, e qualquer irmão, se for Lax), aceitar a origem `null` (que vem de iframe com sandbox e de redirecionamento), comparar origem com `endsWith('loja.com.br')` (casa com `atacanteloja.com.br`). `*` com credenciais o navegador recusa; sem credenciais, numa API que confia em IP interno, vaza igual. E CORS não protege a rota de quem usa `curl`. Regra (3.4.2): lista fixa.

WebSocket não tem SOP nem CORS. O handshake é um GET com `Upgrade` que leva o `Origin` e os cookies que couberem, e o navegador o abre de qualquer página; o resto é com o servidor. Abrir socket não é navegação: de **outro site** o cookie só vai se for `SameSite=None`; com Lax ou Strict, só de **mesmo site** (subdomínio irmão, outra porta do mesmo host). Quando ele vai e o servidor não confere o `Origin`, a página do atacante abre o socket como a vítima, manda e **lê** mensagens: cross-site WebSocket hijacking, um CSRF que também lê. Lax encolhe o ataque, não dispensa a conferência. Defesa: só `wss://` (4.4.1), `Origin` conferido contra lista no handshake, sempre (4.4.2), token do canal emitido pela sessão HTTPS (4.4.3 e 4.4.4). O Supabase Realtime autentica pelo JWT que o cliente manda, não por cookie: ali não há CSWSH (quem lê qual canal é a 5.3). Streaming de LLM por SSE ou `fetch` segue CORS.

`postMessage` conversa entre janelas de origens diferentes (widget, iframe de pagamento, popup). Quem recebe confere `event.origin` por igualdade contra uma lista e valida o formato (3.5.5); quem envia usa o `targetOrigin` exato, nunca `"*"` com dado sensível.

Sala e oficina. Referencie a 2.1 (cabeçalho escrito por quem manda) e a 2.2 (SameSite, origem e site). Fica para depois: XSS, que derruba todas as defesas de origem (2.4), clickjacking (2.5), Realtime por canal (5.3).

## Antes de começar

Confira se a correção da 2.2 está no Balcão; se ele pulou o laboratório, `./balcao aplicar 2.2` na oficina.

## Marcos

`node .claude/scripts/trilha.js milestone 2.3 <id>`:

- `sop`: ele sabe que a SOP bloqueia ler, não enviar. *Previsão, antes:* uma página de outro site faz `fetch` com `credentials: 'include'` para a API de pedidos do app, que não manda cabeçalho CORS nenhum; a requisição chega ao servidor? O atacante lê os pedidos? Caça quem acha que a SOP impede a requisição de sair.
- `csrf`: ele sabe onde a sessão vem do cookie no stack dele e os quatro jeitos de o CSRF passar pelo Lax. *Aplicação:* o app usa `SameSite=Lax`, Server Actions para os formulários e uma route handler que muda o tema da loja por GET; o que um site de fora consegue disparar com a sessão da vítima, e o que um subdomínio irmão consegue? Caça quem acha que Lax encerra o assunto e que a proteção da Server Action cobre a route handler.
- `cors-nao-e-acl`: ele sabe que CORS só decide quem lê, que requisição simples executa sem preflight, e os três erros de configuração. *Conceito:* o dev restringiu o CORS da API a `https://app.loja.com.br` e diz que agora só o app chama a API; está certo? Caça quem acha que CORS bloqueia `curl` ou impede a requisição de chegar.
- `websocket`: ele sabe que o handshake não passa por SOP nem CORS, de onde o cookie vai junto (outro site, só com `SameSite=None`; mesmo site, também com Lax) e como fechar (wss, `Origin` sempre, token do canal).
- `postmessage`: ele confere `event.origin` por igualdade e usa `targetOrigin` exato.

## Laboratório

Na oficina, no navegador do Burp. É ★. A vítima é a dona da loja de teste, logada numa aba; a página de ataque é dele, em outra porta (`./balcao atacante` serve a pasta `atacante/`). Os quatro ataques, escritos por ele:

1. (a) `fetch` da página de ataque lendo uma página autenticada do Balcão: o console mostra o bloqueio da SOP.
2. (b) Uma mutação da loja disparada da página de ataque, por formulário POST ou por link: ache uma que passa e uma que muda estado por GET.
3. (c) Ache a API de relatórios que responde a qualquer origem com credenciais e leia o relatório da vítima com `fetch(..., {credentials: 'include'})`.
4. (d) Abra dali o WebSocket do chat da loja e mostre as mensagens da vítima. Funciona porque outra porta é outra origem e o mesmo site: o cookie Lax vai no handshake, como iria de um subdomínio invadido; de um domínio alheio, não iria.
5. Corrija: mutação só por POST com `Origin` conferido, CORS com lista fixa, `Origin` no handshake. Rode os quatro de novo.
6. Faça o lab "Cross-site WebSocket hijacking" da PortSwigger (na Community, o log do exploit server substitui o Collaborator).

Ele traz: a evidência de cada ataque antes (console, resposta lida, mensagem) e depois (recusa), e o lab da PortSwigger resolvido. Passa se os quatro funcionam antes e falham depois, e ele explica por que o cookie Lax foi em (b), (c) e (d): a outra porta é o mesmo site. `./balcao conferir 2.3` confirma de fora.

Próxima: 2.4, XSS. Gancho: todas as defesas de hoje perguntam "de que origem veio?"; amanhã o script do atacante roda na origem certa, e nenhuma vê diferença.
