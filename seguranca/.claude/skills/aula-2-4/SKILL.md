---
name: aula-2-4
description: Aula 2.4, XSS. O aluno explora XSS refletido, armazenado e de DOM, sabe onde o React escapa e onde não (dangerouslySetInnerHTML, URLs, Markdown de usuário ou de LLM) e corrige com escape por contexto e sanitização. Carregue apenas quando o estado indicar esta aula.
user-invocable: false
---

# Aula 2.4: XSS

**Goal:** o aluno sabe o que um script do atacante faz dentro da origem dele (com ou sem token legível), executa uma vez cada um dos três tipos de XSS, escolhe o escape pelo contexto de saída, lista as saídas em que o React não protege, trata texto de usuário e de modelo como HTML hostil e corrige com Markdown sem HTML cru e DOMPurify, antes de pôr a CSP por cima na 2.5.

Contexto para discorrer, do seu jeito: XSS é o navegador da vítima executando script do atacante **na sua origem**. Tudo que a 2.3 construiu pergunta "de onde veio?", e aqui a resposta é "daqui": o script lê o token anti-CSRF da página, manda requisição com `Origin` certo e cookie `SameSite=Strict`, e a SOP o trata como seu. O que ele ganha depende da 2.2. No caminho A, `document.cookie` entrega o `sb-…-auth-token` com o refresh token, e a sessão vai para a máquina do atacante. No caminho B, `HttpOnly` impede isso, mas o script continua agindo como a vítima enquanto a aba está aberta: chama a API, cria convite de atendente, troca o email da conta, desenha um formulário de login falso no seu domínio. `HttpOnly` limita o estrago, não fecha o buraco.

Três tipos. Refletido: a entrada da requisição volta na resposta (busca, mensagem de erro); precisa que a vítima abra um link. Armazenado: gravado uma vez, dispara para todo visitante; o pior lugar é o painel admin, onde o nome que um cliente digitou renderiza na sessão mais poderosa do sistema. DOM: fonte e sink no próprio JavaScript, sem o servidor ver: fonte é `location.hash`, `location.search`, `postMessage`, `localStorage`; sink é `innerHTML`, `outerHTML`, `insertAdjacentHTML`, `document.write`, `eval`, `setTimeout` com string, `href` dinâmico. Detalhe que derruba filtro ingênuo: `<script>` inserido por `innerHTML` não executa, então o payload real é `<img src=x onerror=…>` ou `<svg onload=…>`, e procurar a palavra "script" não pega nada.

Contexto de saída decide o escape, e um escape não serve para outro. Corpo HTML: `<`, `>`, `&`. Atributo: aspas sempre e aspas escapadas; sem aspas, um espaço já abre outro atributo. URL: só `http:` e `https:` numa lista de permitidos, parâmetro codificado (ASVS 1.2.2); `javascript:` e `data:` fora. Dentro de `<script>`: JSON serializado com `<` escapado, porque um `</script>` no dado fecha o bloco. CSS: não ponha dado de usuário. E a ordem (1.1.1 e 1.1.2): decodificar uma vez, no começo, e escapar por último, na saída; decodificar duas vezes é o bypass clássico de filtro, e escapar cedo demais estraga o dado e não protege o que vem depois.

React escapa todo `{texto}` em JSX, inclusive em atributo, e por isso o agente acha que XSS acabou. As saídas que escapam do escape: `dangerouslySetInnerHTML`; `ref.current.innerHTML`; props espalhadas de objeto que o usuário controla; `href` e `src` com URL de usuário (o React 19 troca `javascript:` em atributo renderizado por uma URL que só lança erro, o 18 só avisava; `data:`, `window.location = url`, `window.open` e `router.push` ficam por sua conta); route handler que devolve HTML montado em string; JSON de usuário dentro de `<script>` no layout. Texto que é texto vai por `textContent` (3.2.2). Trusted Types é a ideia de o navegador recusar string crua nos sinks; vale conhecer, o suporte varia.

Markdown é HTML com outro nome: a especificação aceita HTML cru. O `react-markdown` escapa ou ignora HTML por padrão e só deixa links `http`, `https`, `mailto` e poucos outros; ligar `rehype-raw` liga o HTML e pede `rehype-sanitize`. `marked` mais `dangerouslySetInnerHTML` não sanitiza nada: precisa de DOMPurify na saída, perto do sink. DOMPurify tira script e handler, mas mantém `<img src="https://fora/…">`: não executa nada e ainda assim manda dado para fora numa URL, a exfiltração da 9.2, que só a CSP da 2.5 corta. Mantenha a biblioteca atualizada (mutation XSS existe) e nunca mexa no HTML depois de sanitizar.

E o texto do modelo. Resposta de chatbot é texto de terceiro: quem escreve no documento do RAG, na pergunta do cliente ou na descrição do produto escreve na sua página, e uma injeção de prompt faz o modelo emitir exatamente o HTML que quiser. Saída de LLM entra pelo mesmo cano que entrada de usuário (LLM05:2025, LLM10:2026).

Sala e oficina. Referencie a 2.2 (caminhos A e B) e a 2.3 (defesas de origem). Fica para depois: CSP como segunda camada (2.5), SVG enviado como logo (6.4), exfiltração por imagem e injeção indireta (9.1 a 9.3).

## Marcos

`node .claude/scripts/trilha.js milestone 2.4 <id>`:

- `o-que-xss-da`: ele sabe o que o script faz em cada caminho da 2.2 e por que as defesas de origem não o veem. *Conceito:* o painel admin já usa cookie `__Host-` `HttpOnly` com `SameSite=Strict` e confere `Origin` em toda mutação; um XSS armazenado no painel ainda consegue o quê? Caça quem acha que `HttpOnly` e defesa de CSRF neutralizam XSS.
- `tres-tipos`: ele distingue refletido, armazenado e DOM, sabe que `innerHTML` não executa `<script>` mas executa `onerror`, e executou cada tipo uma vez em alvo autorizado (armazenado nos passos 1 e 2 do laboratório, refletido e DOM no 4), apontando fonte e sink. Registre só quando os três tiverem rodado.
- `contexto`: ele escolhe o escape pelo lugar onde o dado cai. *Previsão, antes:* o nome da loja aparece num `<p>`, no `href` do link "visitar site" e num JSON dentro de `<script>`; o mesmo escape de HTML protege os três? Caça quem acha que um escape vale para todo lugar.
- `react-nao-cobre`: ele lista as saídas que ignoram o escape do React, sabe o que o React 19 faz com `javascript:` e o que não cobre.
- `markdown-de-llm`: ele trata Markdown e resposta de modelo como HTML hostil e sabe o que o DOMPurify deixa passar. *Aplicação:* o chatbot da loja lê as perguntas dos clientes e os documentos da loja e responde em Markdown renderizado com `marked` e `dangerouslySetInnerHTML`; quem consegue escrever nessa página, e o que você muda? Caça quem acha que texto do modelo é texto do sistema.

## Laboratório

Na oficina, no navegador do Burp. É ★. O servidor de escuta é do kit (`./balcao escuta`).

1. vulnerable-node, lab 05: como um usuário, poste a avaliação com o payload; como outro, abra o produto; o token chega ao coletor e autentica na API. Leia a correção no documento do lab.
2. Balcão: ache onde texto de usuário vira HTML e onde a resposta do chatbot vira HTML (o kit roda o chatbot com o LLM falso, que repete o trecho do documento, sem chave). Plante, como lojista de teste, um payload armazenado que lê o token legível da loja e o manda ao servidor de escuta. Abra a página como a vítima.
3. Corrija: Markdown renderizado sem HTML cru, DOMPurify onde HTML for inevitável, link só `http(s):`. Repita o ataque.
4. Opcional para o `conferir`, mas é o que fecha o marco `tres-tipos`: dois labs gratuitos da PortSwigger Academy, feitos para serem atacados (links no `referencias.md`). Refletido: "Reflected XSS into HTML context with nothing encoded". DOM: "DOM XSS in `innerHTML` sink using source `location.search`"; tente primeiro `<script>alert(1)</script>`, veja que não roda e troque por um `<img>` com `onerror`. O payload de um lab fica naquele lab.

Ele traz: o token recebido na escuta antes, o payload renderizado como texto (ou removido) depois, o contexto de saída de cada sink achado e, se fez o passo 4, os dois labs resolvidos. Passa se o roubo acontece antes, é neutralizado depois, e cada sink tem o contexto nomeado. `./balcao conferir 2.4` confirma de fora.

Próxima: 2.5, CSP, cabeçalhos e o código de terceiros na página. Gancho: a correção de hoje depende de nenhum dev esquecer o DOMPurify num sink novo; amanhã o navegador passa a recusar o script mesmo quando alguém esquecer.
