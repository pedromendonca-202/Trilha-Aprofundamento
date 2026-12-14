---
name: aula-2-1
description: Aula 2.1, HTTP cru e o proxy de interceptação. O aluno lê o tráfego do próprio app como texto, reescreve qualquer parte de uma requisição no Burp e entende por que o que o frontend esconde não é controle. Carregue apenas quando o estado indicar esta aula.
user-invocable: false
---

# Aula 2.1: HTTP cru e o proxy de interceptação

**Goal:** o aluno enxerga cada requisição do próprio app como texto que o atacante escreve por inteiro, põe o Burp no meio com o navegador de laboratório, sabe o que significa confiar numa CA raiz, reescreve preço, quantidade e ID no Repeater e sai com a regra de que tudo que importa é decidido ou conferido no servidor.

Contexto para discorrer, do seu jeito: a 1.1 disse que superfície é tudo que recebe entrada; hoje ele vê a entrada crua. Uma requisição é uma linha (método, caminho com a query, versão), cabeçalhos, uma linha vazia e o corpo; a resposta é status, cabeçalhos e corpo. HTTP/2 e HTTP/3 mudam o enquadramento (binário, multiplexado, sobre QUIC) e são da Infraestrutura 2.4; a semântica é a mesma (a RFC 9110 a define separada da versão), e é a semântica que o atacante edita. A frase da aula: **tudo que chega ao servidor foi escrito por quem manda**. Método, caminho, query, corpo, campo oculto, `Cookie`, `Host`, `Origin`, `User-Agent`, `X-Forwarded-For`. A confusão que mais custa depois: o navegador proíbe um script de definir `Origin`, `Host` ou `Cookie`, e muita gente lê isso como garantia. A regra protege o usuário de *outro site* agindo pelo navegador dele (é a base da 2.3), não o servidor do próprio usuário, que com `curl` ou Burp manda o cabeçalho que quiser. Exemplo: o Supabase recusa a chave secreta com 401 quando o `User-Agent` parece de navegador, e a própria doc avisa que o atacante a usa por outras ferramentas. É trava contra engano, não controle. Métodos têm promessa: GET, HEAD e OPTIONS são "seguros" (não mudam estado) e PUT e DELETE são idempotentes (repetir dá o mesmo resultado); a RFC promete, ninguém obriga. GET que muda estado quebra cache, prefetch e robô, e abre o CSRF da 2.3; idempotência volta no webhook (7.4). Status vaza: 403 contra 404 diz se o recurso existe.

O proxy de interceptação fica entre navegador e servidor. Para ler HTTPS ele precisa fingir ser o servidor: gera na hora um certificado para cada site, assinado pela CA dele, e o navegador só aceita porque confia nessa CA. Instalar uma CA raiz no sistema é dizer à máquina "aceite qualquer site que esta chave assinar": quem tiver a chave privada dela lê e altera seu banco, seu GitHub e seu Supabase sem aviso. É o mecanismo da inspeção TLS corporativa. Por isso a CA do Burp fica só no navegador do Burp, que já vem configurado (0.2). O fluxo é HTTP history (tudo que passou), Repeater (editar e reenviar) e, só para pausar, Intercept, que ligado o tempo todo trava o navegador.

O frontend esconde, não protege. Botão desabilitado, `readonly`, `<input type="hidden">`, preço no JSON do carrinho, papel no estado do React ou no `localStorage`, schema zod no formulário: tudo isso roda na máquina do atacante e é UX, não controle (ASVS 2.2.2: validação no cliente nunca é controle de segurança). O servidor recalcula o que importa: preço vem do banco, dono vem da sessão, papel vem do banco, quantidade é inteiro positivo com teto (negativa é o desafio "Payback Time" do Juice Shop: a loja passa a dever ao cliente). Server Action não é exceção: a doc do Next.js manda tratá-la como alcançável por POST direto e checar autenticação e autorização dentro de cada uma.

Ler o que o SDK manda fecha o ciclo: todo SDK é um cliente HTTP. O supabase-js vira `GET /rest/v1/pedidos?select=*&loja_id=eq.…` com `apikey: sb_publishable_…` e `Authorization: Bearer <JWT do usuário>`. A chave publicável é pública por desenho; o filtro `loja_id=eq.` foi escolhido pelo cliente, e o atacante apaga ou troca. Quem decide o que volta é o RLS (M5), nunca a query. O SDK de LLM também é um POST: caminho (`/v1/messages` na Anthropic, `/v1/chat/completions` na OpenAI), chave em `Authorization: Bearer` (a Anthropic ainda aceita o antigo `x-api-key`) e corpo JSON com `model` e `messages`. Essa chave é secreta e gasta o dinheiro do dono: chamada do navegador, fica à vista no DevTools de qualquer visitante, e por isso os dois SDKs recusam rodar ali sem `dangerouslyAllowBrowser`. O certo é o navegador chamar uma rota do app, e o servidor pôr a chave (8.1). O jeito de pensar: "e se este valor fosse outro, faltasse, viesse duas vezes, negativo, de outra loja?".

Sala e oficina. Referencie a 0.2 (oficina e navegador do Burp) e a 1.1 (superfície). Se ele fez a Infraestrutura 2.4, pule as versões do HTTP. Fica para depois: cookies e sessão (2.2), origem e CSRF (2.3), JWT por dentro (3.4), RLS (M5), campos extras no corpo (7.1).

## Antes de começar

Confira no estado se a 0.2 passou (oficina sem credenciais, Burp no host, Juice Shop no navegador do Burp). O Balcão sobe na oficina pelo kit (`./balcao subir`, `./balcao url`), antes do laboratório.

## Marcos

`node .claude/scripts/trilha.js milestone 2.1 <id>`:

- `http-texto`: ele lê requisição e resposta cruas, sabe que todo campo, cabeçalho incluído, é escrito por quem manda, e o que é método seguro e idempotente. *Conceito:* o `fetch` não deixa um script definir o cabeçalho `Origin`; então o servidor pode usar o `Origin` para saber que foi mesmo o app dele que chamou? Caça quem confunde regra do navegador, que protege a vítima de outro site, com garantia do servidor contra quem tem `curl`.
- `proxy`: ele sabe onde o Burp fica, por que precisa do certificado dele para ver HTTPS e quando usar History, Repeater e Intercept.
- `ca-raiz`: ele sabe que quem tem a chave de uma CA raiz instalada lê e altera qualquer HTTPS da máquina, e por isso a do Burp fica só no navegador do Burp.
- `front-nao-protege`: ele sabe que botão desabilitado, campo oculto e validação no cliente são UX. *Previsão, antes:* o botão de finalizar fica desabilitado acima de 10 unidades e o zod do formulário confere o preço; alguém manda quantidade 500 e preço 0,01 pelo Repeater; o que chega ao handler? Caça quem acha que o schema do formulário também roda no servidor.
- `ler-o-sdk`: ele lê as duas chamadas, a do supabase-js ao PostgREST (chave, JWT, filtro) e a do LLM (caminho, cabeçalhos, corpo); sabe que o filtro é pedido do cliente e que a chave do LLM só pode existir no trecho entre o servidor e o provedor. *Aplicação:* a tela de pedidos chama `.eq('loja_id', minhaLoja)`; quem decide que o atendente da loja A não lê os pedidos da B? Caça quem trata o filtro da consulta como controle de acesso.

## Laboratório

Na oficina, em outra janela, com o navegador do Burp. É ★: ensina o que a sala não ensina.

1. Juice Shop: crie uma conta, ponha um item na cesta e ache no HTTP history a requisição que muda a quantidade e a que lê a cesta. Mande as duas ao Repeater. Troque a quantidade por um número negativo e o ID da cesta por outro. O placar marca "View Basket" (e, se ele for até o pedido, "Payback Time").
2. Balcão, loja de teste do kit: faça um pedido normal e ache, no History, um valor do checkout que o servidor aceita do cliente. Altere no Repeater, reenvie e confira na tela de pedidos que o valor alterado virou verdade no banco.
3. Corrija no código do Balcão: o servidor recalcula a partir do banco e o corpo carrega só o que o cliente pode escolher, validado no servidor. Reenvie a mesma requisição alterada: o pedido sai com o valor do catálogo ou é recusado.
4. Leia dois SDKs no History. (a) Na tela de pedidos, a chamada a `/rest/v1/`: anote a chave, o `Authorization` e o filtro. (b) Numa loja de plano pago, pergunte algo ao chatbot (LLM falso, sem custo) e anote caminho, cabeçalhos e corpo. Não há chave de LLM ali: o navegador fala com o servidor do Balcão. Com um SDK real, é o servidor que mandaria isto, e a chave iria na terceira linha:

```http
POST /v1/messages HTTP/1.1
Host: api.anthropic.com
Authorization: Bearer <chave secreta, só no servidor>
anthropic-version: 2026-10-21
Content-Type: application/json

{"model":"…","max_tokens":512,"messages":[{"role":"user","content":"…"}]}
```

Opcional: o lab 06 do vulnerable-node (preço no checkout), a mesma falha em Express.

Ele traz para a sala: a requisição original e a alterada (texto do Repeater), o pedido gravado com o valor falso, o reenvio depois da correção, as duas chamadas do passo 4 anotadas e, numa frase, a checagem que faltou. Passa se a frase diz o que o servidor devia decidir sozinho e se ele aponta em qual trecho a chave do LLM viajaria. `./balcao conferir 2.1` confirma de fora, sem dizer onde estava a falha.

Próxima: 2.2, Cookies, sessão no navegador e onde mora o token. Gancho: no History de hoje havia um cabeçalho `Cookie` em quase toda requisição; amanhã ele descobre o que decide quando esse cookie vai junto e quem consegue lê-lo.
