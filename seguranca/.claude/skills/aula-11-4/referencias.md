# Referências, aula 11.4

Formato dos itens: bullet de três linhas, título, link, por que vale. É esse formato
que o `REFERENCIAS.md` da raiz lê. A prosa fora dos bullets é instrução para você,
o tutor, e não chega ao aluno.

Todas as URLs foram conferidas em 14/12/2026. As páginas de `portswigger.net/research` respondem 404 ao pedido `HEAD` (o `curl -I`) e 200 ao `GET`: abrem normalmente no navegador.

Os resultados por nível que a aula conta foram medidos em 13 e 14/12/2026 com o CRS 4.31.0 (`owasp/modsecurity-crs`, nginx) na frente do Juice Shop 20.5.0, com nome no `Host`. Quem barra o acento no nível 3 é a regra 920272, que só aceita os caracteres imprimíveis do ASCII; o apóstrofo sozinho ("copo d'agua", sem acento) não é barrado ali. Outra versão pode mudar um ou outro; o que não muda é a cesta alheia passar em todos. A ida e volta do cache (MISS, HIT com o dado da Ana, e o `private, no-store` desligando isso) e a lista do `X-Forwarded-For` foram reproduzidas no mesmo dia com um nginx na frente de um app Node.

## Citadas

Link solto no parágrafo em que o assunto aparece. Sem convite, sem cerimônia, sem parar a aula.

**marco `ddos-camadas`**

- **Vercel, *Vercel Firewall*** — Vercel Docs · ~5 min de leitura
  https://vercel.com/docs/vercel-firewall
  As camadas na ordem em que rodam, da mitigação automática (em todo plano) até as regras do projeto e os conjuntos gerenciados.

- **Vercel, *DDoS Mitigation*** — Vercel Docs · ~4 min de leitura
  https://vercel.com/docs/vercel-firewall/ddos-mitigation
  O que a mitigação automática pega em todo plano (L3, L4 e L7) e como ela decide: pelo padrão do tráfego, não pelo custo da sua rota.

- **Vercel, *Shared Responsibility Model*** — Vercel Docs · ~4 min de leitura; já usada na 11.1
  https://vercel.com/docs/security/shared-responsibility
  Procure "Handling Malicious Traffic": o custo do tráfego malicioso é do cliente.

- **UC Berkeley, *Denial-of-Service (DoS)*, CS161 Textbook** — livro do curso · ~6 min de leitura
  https://textbook.cs161.org/network/dos.html
  A diferença entre esgotar a rede e esgotar a aplicação, com a palavra que organiza a defesa: assimetria.

- **Vercel, *BotID*** — Vercel Docs · ~5 min de leitura
  https://vercel.com/docs/botid
  O desafio roda no navegador e a decisão sai no servidor, com `checkBotId()`. Quem só instala o lado do cliente não protegeu nada.

**marco `waf-e-camada`**

- **OWASP CRS, *Paranoia Levels*** — coreruleset.org · ~8 min de leitura
  https://coreruleset.org/docs/2-how-crs-works/2-2-paranoia_levels/
  O que cada nível troca por quê, escrito por quem faz as regras, e o jeito certo de subir: detectar no nível de cima enquanto bloqueia no de baixo.

- **coreruleset/coreruleset** — GitHub, licença Apache-2.0 · ~3 min no README
  https://github.com/coreruleset/coreruleset
  O conjunto de regras aberto por trás de muito WAF, inclusive de provedor. As regras são legíveis: abra a que barrou um pedido seu.

- **coreruleset/modsecurity-crs-docker** — GitHub, licença Apache-2.0 · ~5 min no README
  https://github.com/coreruleset/modsecurity-crs-docker
  A imagem do laboratório, com `BACKEND`, `BLOCKING_PARANOIA`, `DETECTION_PARANOIA` e o aviso de não usar tag rolante em produção.

- **Vercel, *WAF Managed Rulesets*** — Vercel Docs · ~5 min de leitura
  https://vercel.com/docs/vercel-firewall/vercel-waf/managed-rulesets
  Quais conjuntos existem em qual plano (o da OWASP pede Enterprise, ou Pro com projeto Priority), e a instrução da própria Vercel: comece em Log, olhe o tráfego, depois bloqueie.

- **Vercel, *WAF Rate Limiting*** — Vercel Docs · ~5 min de leitura
  https://vercel.com/docs/vercel-firewall/vercel-waf/rate-limiting
  O limite na borda, com o detalhe que engana: o contador é por região, então o total pode passar do número que você escreveu.

- **Cloudflare, *Rate limiting rules*** — Cloudflare Docs · ~6 min de leitura
  https://developers.cloudflare.com/waf/rate-limiting-rules/
  O equivalente do outro lado, com o aviso de que o limite não é exato e algum excesso chega à origem antes do bloqueio.

**marco `cache`**

- **PortSwigger Web Security Academy, *Web cache deception*** — PortSwigger · ~20 min de leitura; ~5 min até "Detecting cached responses" e a seção final de prevenção
  https://portswigger.net/web-security/web-cache-deception
  O ataque passo a passo e as quatro medidas de prevenção. Tem laboratórios gratuitos, para quem quiser fazer o ataque com as próprias mãos.

- **PortSwigger Web Security Academy, *Web cache poisoning*** — PortSwigger · ~10 min de leitura
  https://portswigger.net/web-security/web-cache-poisoning
  A outra metade: entrada que muda a resposta e não entra na chave.

- **Vercel, *CDN Cache*, seção "Cacheable response criteria"** — Vercel Docs · ~2 min (a seção)
  https://vercel.com/docs/caching/cdn-cache
  A lista exata que responde à pergunta de previsão: procure "cookie" nela e veja que só aparecem `set-cookie` na resposta e `Vary: Cookie`.

- **Next.js, *Self-Hosting*, parte sobre cache e CDN** — Next.js Docs · ~3 min (a parte)
  https://nextjs.org/docs/app/guides/self-hosting
  O `Cache-Control` que o framework já manda em página montada a cada pedido: `private, no-cache, no-store`.

- **Cloudflare, *Default cache behavior*** — Cloudflare Docs · ~4 min de leitura
  https://developers.cloudflare.com/cache/concepts/default-cache-behavior/
  A lista de extensões que o Cloudflare guarda sozinho, e os cabeçalhos que o fazem não guardar. É o "termina em `.css`" da aula, na fonte.

- **Cloudflare, *Cache Deception Armor*** — Cloudflare Docs · ~3 min de leitura
  https://developers.cloudflare.com/cache/cache-security/cache-deception-armor/
  A defesa na CDN: só guarda se a extensão da URL combinar com o `Content-Type` da resposta.

- **Vercel, *Next.js Cache Poisoning*, GHSA-gp8f-8m3g-qvj9 (CVE-2024-46982)** — GitHub Advisory Database, set/2024 · ~2 min
  https://github.com/advisories/GHSA-gp8f-8m3g-qvj9
  As condições exatas: pages router, rotas SSR sem parâmetro dinâmico, versões afetadas, e os deploys na Vercel fora da lista.

- **Rachid Allam (zhero), *Next.js, cache, and chains: the stale elixir*** — blog do pesquisador, jan/2025 · ~15 min de leitura
  https://zhero-web-sec.github.io/research-and-things/nextjs-cache-and-chains-the-stale-elixir
  A pesquisa por trás do CVE, sétima no top 10 de técnicas de 2025 da PortSwigger: um cabeçalho interno aceito de fora e o cache do próprio framework contra ele.

**marco `camadas-discordam`**

- **MDN, *X-Forwarded-For header*, seções "Security and privacy concerns" e "Selecting an IP address"** — MDN Web Docs · ~4 min (as duas seções)
  https://developer.mozilla.org/en-US/docs/Web/HTTP/Reference/Headers/X-Forwarded-For
  A explicação mais clara de qual pedaço da lista vale: só o que um proxy seu escreveu, contando da direita. Boa para quem está vendo o cabeçalho pela primeira vez.

- **nginx, *Module ngx_http_realip_module*** — nginx.org · ~3 min de leitura
  https://nginx.org/en/docs/http/ngx_http_realip_module.html
  `set_real_ip_from` diz em quais proxies confiar, e o nginx entrega o IP certo já pronto para o limite e para o log.

- **James Kettle, *HTTP/1.1 must die: the desync endgame*** — PortSwigger Research, 06/08/2025 · ~5 min no começo; 40 min o texto inteiro
  https://portswigger.net/research/http1-must-die
  O argumento de que o problema é do protocolo, não de cada implementação, com CDNs grandes entre os exemplos. Para esta aula bastam a introdução e a defesa.

- **PortSwigger Research, *Top 10 web hacking techniques of 2025*** — James Kettle, 05/02/2026 · ~10 min de leitura
  https://portswigger.net/research/top-10-web-hacking-techniques-of-2025
  O décimo lugar (parser differentials) e o sétimo (o cache do Next.js) são esta aula: duas camadas lendo a mesma coisa de jeitos diferentes.

- **Cloudflare, *Cloudflare HTTP headers*, seção "CF-Connecting-IP"** — Cloudflare Docs · ~3 min (a seção)
  https://developers.cloudflare.com/fundamentals/reference/http-headers/
  O cabeçalho com o IP do visitante e o aviso que importa: antes de usá-lo em limite por IP, garanta que a origem só aceita o que veio da sua zona.

- **Vercel, *Request headers*, seção `x-forwarded-for`** — Vercel Docs · ~2 min (a seção)
  https://vercel.com/docs/headers/request-headers
  A fonte de "na Vercel o valor vale": ela sobrescreve o cabeçalho justamente para impedir IP forjado.

**marco `origem`**

- **Cloudflare, *Protect your origin server*** — Cloudflare Fundamentals · ~6 min de leitura
  https://developers.cloudflare.com/fundamentals/security/protect-your-origin-server/
  A lista de vazamentos do IP da origem e a de defesas, com a frase que falta em todo tutorial: as faixas de IP são compartilhadas entre clientes, e não provam que as suas regras rodaram.

- **Cloudflare, *Authenticated Origin Pulls (mTLS)*** — Cloudflare Docs · ~4 min de leitura
  https://developers.cloudflare.com/ssl/origin-configuration/authenticated-origin-pull/
  O certificado de cliente que prova que o pedido veio da sua zona, e por que o modo global, dividido entre contas, não prova.

- **Vercel, *Reverse Proxy Servers and Vercel*** — Vercel Docs · ~4 min de leitura
  https://vercel.com/docs/security/reverse-proxy
  Por que ela desaconselha pôr outra borda na frente: o firewall passa a ver o proxy, não o visitante.

**Caso real**

- **Vercel, *Our $1 million hacker challenge for React2Shell*** — Vercel Blog, dez/2025 · ~8 min de leitura
  https://vercel.com/blog/our-million-dollar-hacker-challenge-for-react2shell
  O provedor contando quantas vezes o próprio WAF foi contornado, e por que pôs uma segunda defesa dentro do runtime.

- **Vercel, *React2Shell Security Bulletin*** — Vercel Knowledge Base, dez/2025 · ~6 min de leitura
  https://vercel.com/kb/bulletin/react2shell
  A frase para mostrar ao cliente: atualizar é a única correção completa, e regra de WAF não garante proteção contra toda variante.

- **Cloudflare, *Cloudflare outage on December 5, 2025*** — Cloudflare Blog, 05/12/2025 · ~8 min de leitura
  https://blog.cloudflare.com/5-december-2025-outage/
  O preço da pressa: o aumento do pedaço do corpo examinado (de 128 KB para 1 MB) e a queda que veio da mudança feita junto.

**Laboratório**

- **PortSwigger, *DNS settings*, seção "Hostname resolution overrides"** — Burp Suite Documentation · ~1 min (a seção)
  https://portswigger.net/burp/documentation/desktop/settings/network/dns
  Como dar um nome ao IP da VM só dentro do Burp, sem mexer no arquivo `hosts` do computador.

## Sugeridas

Regra do relógio: curto (até uns cinco minutos) pode pausar a aula colado ao marco; longo, um só, no fechamento.

**marco `cache`**

- **Omer Gil, *Web Cache Deception Attack*, Black Hat USA 2017** — YouTube, canal Black Hat, 11/02/2018 · trecho de 3 min 38 s, de 5:54 a 9:32
  https://www.youtube.com/watch?v=mroq9eHFOIU&t=354&hl=en&persist_hl=1
  Quem deu nome ao ataque explica a ideia com um desenho de quem pede, quem guarda e quem lê. Corte em 9:32, antes das demonstrações.

**marco `camadas-discordam`**

- **NahamSec com James Kettle, *HTTP Request Smuggling Explained*** — YouTube, canal NahamSec, 04/08/2025 · trecho de 4 min 52 s, de 6:35 a 11:27
  https://www.youtube.com/watch?v=QjPFjd8GJWY&t=395&hl=en&persist_hl=1
  Smuggling explicado do zero pelo autor da pesquisa. Ofereça se a explicação em uma frase não bastou; a demonstração depois de 11:27 é para quem gostou.

**fechamento**

- **James Kettle, *HTTP/1.1 Must Die! The Desync Endgame*, DEF CON 33** — YouTube, canal DEFCONConference, 10/10/2025 · 36 min 31 s
  https://www.youtube.com/watch?v=PUCyExOr3sE&hl=en&persist_hl=1
  A pesquisa inteira, com CDNs conhecidas caindo no palco. Não é preciso acompanhar cada variante; repare em quantas vezes o defeito é duas camadas discordando.
