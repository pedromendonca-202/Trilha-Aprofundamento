# Referências, aula 2.1

Formato dos itens: bullet de três linhas, título, link, por que vale. É esse formato que o `REFERENCIAS.md` da raiz lê. A prosa fora dos bullets é instrução para você, o tutor, e não chega ao aluno.

Tudo aqui é em inglês. As URLs foram abertas em 11/12/2026; as de API de LLM, a do mitmproxy, a da CISA e os guias do MDN, em 13/12/2026. A página das chaves do Supabase muda com frequência (as chaves `anon` e `service_role` estão sendo descontinuadas): antes de citar o comportamento do 401 por `User-Agent`, confira se a frase continua lá.

## Citadas

Link solto no parágrafo em que o assunto aparece. Sem convite, sem parar a aula.

**marco `http-texto`**

- **MDN, *HTTP messages*** — developer.mozilla.org · ~10 min
  https://developer.mozilla.org/en-US/docs/Web/HTTP/Guides/Messages
  A anatomia de requisição e resposta com exemplos anotados: primeira linha, cabeçalhos, linha vazia e corpo, na ordem em que a aula os mostra.

- **IETF, RFC 9110, *HTTP Semantics*, seção 9.2 "Common Method Properties"** — rfc-editor.org, jun/2022 · ~5 min a seção
  https://www.rfc-editor.org/rfc/rfc9110.html#name-safe-methods
  A definição de método seguro e, logo abaixo, de idempotente; e a prova de que a semântica do HTTP é definida separada da versão.

- **Supabase Docs, *Understanding API keys*, seção "Secret keys and elevated access"** — supabase.com, sem data · ~4 min a seção
  https://supabase.com/docs/guides/getting-started/api-keys#secret-keys-and-elevated-access
  A chave secreta é recusada com 401 quando o `User-Agent` parece de navegador, e a própria doc avisa que o atacante continua usando a chave por outras ferramentas: trava contra engano, não controle.

O exemplo do `User-Agent` é o que fecha a pergunta do marco: um cabeçalho que o navegador escreve não diz nada sobre quem tem `curl`. Não deixe virar aula de chaves do Supabase; isso é da 8.1.

**marco `proxy`**

- **PortSwigger, *Burp Proxy*** — documentação do Burp Suite · ~5 min
  https://portswigger.net/burp/documentation/desktop/tools/proxy
  O que o Proxy faz e onde ficam HTTP history, Intercept e WebSockets history, que volta na 2.3.

- **PortSwigger, *Burp Repeater*** — documentação do Burp Suite · ~5 min
  https://portswigger.net/burp/documentation/desktop/tools/repeater
  A ferramenta do laboratório: editar e reenviar uma mensagem HTTP ou WebSocket quantas vezes quiser, uma aba por mensagem.

**marco `ca-raiz`**

- **PortSwigger, *Installing Burp's CA certificate*** — documentação do Burp Suite · ~3 min
  https://portswigger.net/burp/documentation/desktop/external-browser-config/certificate
  Por que o Burp cria uma CA própria e o aviso que sustenta o marco: quem tiver a chave privada de uma raiz instalada pode ficar no meio das suas conexões, mesmo sem proxy em uso.

- **CISA, alerta TA15-051A, *Lenovo Superfish Adware Vulnerable to HTTPS Spoofing*** — cisa.gov, 20/02/2015 · ~3 min
  https://www.cisa.gov/news-events/alerts/2015/02/20/lenovo-superfish-adware-vulnerable-https-spoofing
  A fonte do caso real: a CA igual em todas as máquinas, a chave privada recuperável do programa e o certificado que ficava depois de desinstalar.

- **PortSwigger, *Burp's browser*** — documentação do Burp Suite · ~3 min
  https://portswigger.net/burp/documentation/desktop/tools/burps-browser
  O navegador embutido vem pré-configurado para o proxy e para HTTPS, sem configuração adicional: é por isso que a trilha não instala a CA do Burp no sistema.

**marco `front-nao-protege`**

- **OWASP ASVS 5.0.0, capítulo V2, requisito 2.2.2** — GitHub do OWASP, mai/2025 · ~2 min o requisito
  https://github.com/OWASP/ASVS/blob/v5.0.0/5.0/en/0x11-V2-Validation-and-Business-Logic.md
  Validação no cliente melhora a usabilidade e deve ser incentivada, mas não pode ser tratada como controle de segurança.

- **Next.js Docs, *How to think about data security*, seção "Built-in Server Actions Security features"** — nextjs.org · ~4 min a seção
  https://nextjs.org/docs/app/guides/data-security#built-in-server-actions-security-features
  A doc manda tratar toda Server Action como alcançável por POST direto e conferir autenticação e autorização dentro de cada uma.

- **cr0hn, *vulnerable-node*, Lab 06 "Price tampering at checkout"** — GitHub, 2026 · ~5 min
  https://github.com/cr0hn/vulnerable-node/blob/master/docs/labs/06-price-tamper-checkout.md
  A falha do laboratório em Express, com a correção (recalcular do catálogo) e a frase que importa: esconder o campo ou deixá-lo `readonly` não ajuda.

**marco `ler-o-sdk`**

- **Supabase Docs, *REST API*** — supabase.com · ~5 min
  https://supabase.com/docs/guides/api
  O que o supabase-js vira por baixo: chamadas ao PostgREST em `/rest/v1/`, que qualquer cliente HTTP repete com outros filtros.

- **Anthropic, *API overview*, seção "Authentication"** — platform.claude.com · ~3 min a seção
  https://platform.claude.com/docs/en/api/overview#authentication
  Os cabeçalhos que o SDK escreve por você: a chave em `Authorization: Bearer` (o `x-api-key` ficou como alternativa antiga), a versão da API e o tipo do corpo.

- **OpenAI, *openai-node*, README** — GitHub · ~2 min o trecho sobre navegador
  https://github.com/openai/openai-node
  O SDK vem desligado no navegador para não expor a chave; ligar exige escrever `dangerouslyAllowBrowser`, e o nome já é o aviso. O SDK da Anthropic faz igual.

O valor de `anthropic-version` e o formato da chave mudam: confira a tabela da seção antes da aula. O que precisa ficar é a forma (caminho, chave num cabeçalho, corpo JSON), não a data.

## Sugeridas

**marco `http-texto`**

- **MDN, *Overview of HTTP*** — developer.mozilla.org · ~10 min
  https://developer.mozilla.org/en-US/docs/Web/HTTP/Guides/Overview
  Quem fala com quem (cliente, proxies, servidor) e o fluxo de uma requisição, escrito para quem nunca parou para olhar.

Ofereça no começo, se ele nunca viu uma requisição crua; para quem já usa o DevTools, pule.

**marco `proxy`**

- **CS50 Cybersecurity, Lecture 2 "Securing Systems", trecho sobre HTTP e quem fica no meio** — Harvard, YouTube, out/2023 · 1h17 no total, trecho de 5 min, de 2:50 a 8:00
  https://www.youtube.com/watch?v=9phdZjF8qOk&t=170s&hl=en&persist_hl=1
  David Malan explica, devagar, que HTTP é texto aberto e que uma máquina no caminho pode ler e até reescrever a página: é o que o Burp faz, de propósito, no laboratório.

Corte em 8:00, quando começa a captura de pacotes (trecho conferido pela legenda em 13/12/2026). Serve também de ponte para o `ca-raiz`: ele fala de HTTP sem criptografia, e a pergunta seguinte é como o Burp consegue o mesmo com HTTPS.

**marco `ca-raiz`**

- **mitmproxy, *How mitmproxy works*** — docs.mitmproxy.org · ~8 min
  https://docs.mitmproxy.org/stable/concepts/how-mitmproxy-works/
  Outro proxy, o mesmo truque, explicado passo a passo: fingir ser o servidor para o cliente e o cliente para o servidor, com certificado fabricado na hora.

Basta até a seção "The MITM in mitmproxy"; as "complicações" depois dela são para quem quiser o detalhe de TLS.

**fechamento**

- **Stanford CS253 Web Security, Lecture 02 "HTTP, Cookies, Sessions"** — Feross Aboukhadijeh, YouTube, out/2019 · 1h17
  https://www.youtube.com/watch?v=zhnQFQ2qFtA&hl=en&persist_hl=1
  A aula de HTTP de um curso de segurança web de Stanford; a segunda metade já prepara cookies e sessão, que é a 2.2.

- **PortSwigger Web Security Academy, *Learning paths*** — portswigger.net · contínuo
  https://portswigger.net/web-security/learning-paths
  O caminho de estudo com labs gratuitos que a trilha usa a partir daqui; ele cria a conta agora para ter na 2.3.

A aula de Stanford é de 2019: o que ela diz de HTTP vale, mas o que diz de cookies é anterior ao Lax por padrão do Chrome. Se ele vir agora, avise que a 2.2 atualiza essa parte.
