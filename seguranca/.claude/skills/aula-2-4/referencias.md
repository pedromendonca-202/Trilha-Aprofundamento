# Referências, aula 2.4

Formato dos itens: bullet de três linhas, título, link, por que vale. É esse formato que o `REFERENCIAS.md` da raiz lê. A prosa fora dos bullets é instrução para você, o tutor, e não chega ao aluno.

Tudo em inglês; URLs abertas em 14/12/2026. O comportamento do React com `javascript:` foi conferido no código-fonte (tags v18.3.1, v19.0.0 e v19.3.1, a do Balcão); o repositório do React passou a responder em `github.com/react/react`, e o link abaixo já é o endereço final. A lista de protocolos permitidos do `react-markdown` e o aviso do `marked` mudam por versão: confira no README antes de citar número de versão. A tabela dos três renderizadores da aula foi executada com marked 18.4.1, DOMPurify 3.5.1, react-markdown 10.1.0 e React 19.3.1; a recusa de `javascript:` no `router.push`, com Next.js 16.5.1.

## Citadas

Link solto no parágrafo em que o assunto aparece. Sem convite, sem parar a aula.

**marco `o-que-xss-da`**

- **Berkeley CS161, *Cross-Site Scripting (XSS)*** — textbook.cs161.org, CC BY-SA 4.0 · ~10 min
  https://textbook.cs161.org/web/xss.html
  O capítulo de um curso de graduação: o que o script ganha por rodar na origem da vítima, com refletido e armazenado lado a lado.

- **IETF, RFC 10017, seção 5.1.4 "Proxying Requests via the User's Browser"** — rfc-editor.org, ago/2026 · ~3 min a seção
  https://www.rfc-editor.org/rfc/rfc10017.html#name-proxying-requests-via-the-u
  O nome formal do "age como a vítima": mesmo sem token para roubar, o código malicioso manda requisições pelo navegador do usuário.

- **cr0hn, *vulnerable-node*, Lab 05 "Stored XSS + API token theft"** — GitHub, 2026 · ~5 min
  https://github.com/cr0hn/vulnerable-node/blob/master/docs/labs/05-xss-token-theft.md
  O primeiro passo do laboratório: avaliação com `<img onerror>`, token do `localStorage` no coletor e a correção em duas camadas.

**marco `tres-tipos`**

- **PortSwigger Web Security Academy, *Cross-site scripting*** — portswigger.net · ~15 min
  https://portswigger.net/web-security/cross-site-scripting
  Os três tipos com exemplos e labs gratuitos de cada um; é a lista de treino para quem quiser repetir.

- **PortSwigger Web Security Academy, lab "Reflected XSS into HTML context with nothing encoded"** — portswigger.net · ~5 min
  https://portswigger.net/web-security/cross-site-scripting/reflected/lab-html-context-nothing-encoded
  O refletido do passo 4: a busca devolve o que você digitou, sem escape nenhum.

- **PortSwigger Web Security Academy, lab "DOM XSS in innerHTML sink using source location.search"** — portswigger.net · ~5 min
  https://portswigger.net/web-security/cross-site-scripting/dom-based/lab-innerhtml-sink
  O de DOM do passo 4: a fonte é a query, o sink é `innerHTML`, e `<script>` ali não executa.

- **PortSwigger Web Security Academy, *DOM-based XSS*, seção "Testing HTML sinks"** — portswigger.net · ~10 min
  https://portswigger.net/web-security/cross-site-scripting/dom-based#testing-html-sinks
  Fontes e sinks nomeados, e como seguir o dado da `location` até o `innerHTML` no próprio navegador.

- **Stanford CS253 Web Security, Lecture 06 "Cross-Site Scripting (XSS)"** — Feross Aboukhadijeh, YouTube, out/2019 · 1h19
  https://www.youtube.com/watch?v=XTcqlOFhpPI&hl=en&persist_hl=1
  A aula inteira sobre XSS, com demonstrações ao vivo de cada tipo e dos filtros que falham.

- **Samy Kamkar, *MySpace Worm Explanation*** — sa.my, 2005 · ~10 min
  https://sa.my/myspace/tech.html
  A fonte do caso real, pelo autor: cada filtro do MySpace e como foi contornado, e o passo em que o script lê a página para pegar o token do formulário.

- **Samy Kamkar, *The MySpace Worm*** — sa.my, out/2005 · ~8 min
  https://sa.my/myspace/
  A história contada hora a hora, com os números do caso real: de 73 amigos a mais de um milhão de pedidos em menos de 20 horas.

Conte o caso depois deste marco. O texto do autor é de 2005 e tem piadas de gosto duvidoso; avise em uma linha ao oferecer o link. Os contornos dele não funcionam nos navegadores de hoje: o que ensina é o padrão, filtro que procura palavra contra navegador que aceita variação.

**marco `contexto`**

- **OWASP, *Cross Site Scripting Prevention Cheat Sheet*, seção "Output Encoding Rules Summary"** — cheatsheetseries.owasp.org · ~20 min a folha
  https://cheatsheetseries.owasp.org/cheatsheets/Cross_Site_Scripting_Prevention_Cheat_Sheet.html#output-encoding-rules-summary
  A tabela de escape por contexto (HTML, atributo, JavaScript, CSS, URL) e, na mesma folha, a seção "Framework Security" sobre as saídas que o framework não cobre.

- **OWASP ASVS 5.0.0, capítulo V1 Encoding and Sanitization** — GitHub do OWASP, mai/2025 · ~10 min
  https://github.com/OWASP/ASVS/blob/v5.0.0/5.0/en/0x10-V1-Encoding-and-Sanitization.md
  Os requisitos da aula: decodificar uma vez (1.1.1), escapar por último (1.1.2), escape por contexto (1.2.1 a 1.2.3), sanitização com biblioteca (1.3.1) e Markdown (1.3.5).

**marco `react-nao-cobre`**

- **React Docs, *Common components*, seção "Dangerously setting the inner HTML"** — react.dev · ~3 min a seção
  https://react.dev/reference/react-dom/components/common#dangerously-setting-the-inner-html
  A própria doc: a menos que o HTML venha de fonte totalmente confiável, é trivial introduzir XSS ali; e, com Trusted Types, a política ainda precisa garantir entrada confiável e sanitizada.

- **React, `sanitizeURL.js` na versão 19.3.1** — código-fonte, GitHub · ~2 min
  https://github.com/react/react/blob/v19.3.1/packages/react-dom-bindings/src/shared/sanitizeURL.js
  A prova do que o React 19 faz: troca qualquer URL `javascript:` em atributo por uma que só lança "React has blocked a javascript: URL as a security precaution". Nada sobre `data:` nem sobre navegação feita por código.

- **MDN, *Trusted Types API*** — developer.mozilla.org · ~10 min
  https://developer.mozilla.org/en-US/docs/Web/API/Trusted_Types_API
  O navegador recusando string crua nos sinks perigosos, com a lista dos sinks. A página marca o recurso como disponível em todos os navegadores grandes desde fevereiro de 2026; na aula, só como conceito.

O arquivo do React é para você ter a certeza antes de afirmar; para o aluno, basta a frase da aula. Se ele perguntar "e no React 18?", a resposta é que o 18 só avisava no console.

**marco `markdown-de-llm`**

- **remarkjs, *react-markdown*, seções "Security" e "Appendix A: HTML in markdown"** — GitHub · ~5 min as duas
  https://github.com/remarkjs/react-markdown#security
  Seguro por padrão (HTML escapado ou ignorado, `defaultUrlTransform` com lista de protocolos), e o aviso de que `rehype-raw` e plugins podem abrir XSS, com `rehype-sanitize` como saída.

- **markedjs, *marked*, aviso do README** — GitHub · ~1 min
  https://github.com/markedjs/marked
  "Marked does not sanitize the output HTML": a biblioteca manda usar DOMPurify no HTML de saída.

- **cure53, *DOMPurify*** — GitHub · ~10 min o README
  https://github.com/cure53/DOMPurify
  O sanitizador da aula, com dois avisos que importam: sanitizar e depois modificar o HTML anula a sanitização, e no servidor ele depende de um `jsdom` atualizado.

- **OWASP GenAI, *LLM05:2025 Improper Output Handling*** — genai.owasp.org, edição 2025 · ~8 min
  https://genai.owasp.org/llmrisk/llm052025-improper-output-handling/
  Saída de modelo passada adiante sem validação: JavaScript ou Markdown gerado pelo modelo e interpretado pelo navegador vira XSS, e a página recomenda codificar a saída e usar CSP estrita. Na edição 2026, o mesmo risco é o LLM10.

## Sugeridas

**fechamento**

- **PwnFunction, *Cross-Site Scripting (XSS) Explained*** — YouTube, mar/2020 · 11 min
  https://www.youtube.com/watch?v=EoaDgUgS6QA&hl=en&persist_hl=1
  XSS animado, da same-origin policy aos tipos e à prevenção: a aula de hoje em onze minutos, para rever antes do laboratório.

Ofereça no fim, depois do marco `markdown-de-llm`. O vídeo não fala de React nem de Markdown; a parte da aula que é do stack dele não está lá, e é por isso que ele vem depois.
