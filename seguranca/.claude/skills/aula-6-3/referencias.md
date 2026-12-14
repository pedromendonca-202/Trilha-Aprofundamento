# Referências, aula 6.3

Formato dos itens: bullet de três linhas, título, link, por que vale. É esse formato que o `REFERENCIAS.md` da raiz lê. A prosa fora dos bullets é instrução para você, o tutor, e não chega ao aluno.

Tudo em inglês. SSRF só se testa contra a oficina ou contra os labs da PortSwigger; testar "o preview de link de um site qualquer" é atacar terceiro, e o tutor recusa.

## Citadas

Link solto no parágrafo em que o assunto aparece. Sem convite, sem cerimônia, sem parar a aula.

**marco `servidor-proxy`**

- **PortSwigger Web Security Academy, *Server-side request forgery (SSRF)*** — PortSwigger · ~20 min de leitura
  https://portswigger.net/web-security/ssrf
  SSRF contra o próprio servidor e contra outros sistemas da rede interna, os desvios de filtro e o SSRF cego, com labs gratuitos.

**marco `onde-mora`**

- **Assetnote, *Digging for SSRF in NextJS apps*** — Assetnote Research (hoje Searchlight Cyber), 09/05/2024 · ~15 min de leitura
  https://www.assetnote.io/resources/research/digging-for-ssrf-in-nextjs-apps
  Os dois SSRF do stack do aluno: o `/_next/image` com `remotePatterns` amplo e o `Host` forjado em Server Actions, que virou o CVE-2024-34351.

- **Vercel, *Server-Side Request Forgery in Server Actions* (GHSA-fr5h-rqp8-mj6g)** — GitHub Security Advisory, vercel/next.js · ~3 min
  https://github.com/vercel/next.js/security/advisories/GHSA-fr5h-rqp8-mj6g
  As três condições exatas (auto-hospedado, usa Server Actions, a action redireciona para caminho relativo) e a versão corrigida, 14.1.1.

Use os dois do Next.js para mostrar que SSRF não mora só no código que o aluno escreveu: às vezes está no framework, e a correção é atualizar (ponte para a 8.3). Quem hospeda na Vercel não estava nas condições do CVE; não transforme em alarme.

**marco `metadados`**

- **AWS, *Use the Instance Metadata Service to access instance metadata*** — Amazon EC2 User Guide · ~10 min de leitura
  https://docs.aws.amazon.com/AWSEC2/latest/UserGuide/configuring-instance-metadata-service.html
  O IMDSv1 e o IMDSv2 lado a lado: o `PUT` que gera o token, o cabeçalho, a recusa do `PUT` com `X-Forwarded-For` e o limite de saltos da resposta.

- **Colm MacCárthaigh, *Add defense in depth against open firewalls, reverse proxies, and SSRF vulnerabilities with enhancements to the EC2 Instance Metadata Service*** — AWS Security Blog, 19/11/2019 · ~12 min de leitura
  https://aws.amazon.com/blogs/security/defense-in-depth-open-firewalls-reverse-proxies-ssrf-vulnerabilities-ec2-instance-metadata-service/
  O anúncio do IMDSv2, com o raciocínio de cada proteção contra WAF aberto, proxy reverso e SSRF; saiu quatro meses depois do caso da Capital One.

**marco `filtro-falha`**

- **Orange Tsai, *A New Era of SSRF - Exploiting URL Parser in Trending Programming Languages!*** — Black Hat USA 2017, YouTube · 47:18
  https://www.youtube.com/watch?v=voTHFdL9S2k&hl=en&persist_hl=1
  O clássico sobre divergência entre parsers de URL: o validador e o cliente HTTP leem hosts diferentes na mesma string. Avançado; referência para quem quiser ir fundo depois da aula.

- **Shubham Shah, *Novel SSRF Technique Involving HTTP Redirect Loops*** — Searchlight Cyber, 23/06/2025 · ~8 min de leitura
  https://slcyber.io/research-center/novel-ssrf-technique-involving-http-redirect-loops/
  O SSRF cego que deixou de ser cego: uma sequência de redirecionamentos com códigos 3xx diferentes levou a aplicação a um estado de erro que devolvia a resposta inteira, credenciais da AWS incluídas.

- **PortSwigger Research, *Top 10 web hacking techniques of 2025*** — James Kettle, 05/02/2026 · ~10 min de leitura
  https://portswigger.net/research/top-10-web-hacking-techniques-of-2025
  O laço de redirecionamentos em 3º lugar e "Parser Differentials" em 10º: as duas ideias do marco reconhecidas como técnicas do ano.

**marco `ip-resolvido`**

- **OWASP, *Server Side Request Forgery Prevention Cheat Sheet*** — OWASP Cheat Sheet Series · ~20 min de leitura
  https://cheatsheetseries.owasp.org/cheatsheets/Server_Side_Request_Forgery_Prevention_Cheat_Sheet.html
  Os dois casos da aula separados: destinos conhecidos (allowlist) e destino livre (validar IP e nome, desligar redirecionamento, cuidar do DNS rebinding), mais a camada de rede.

**Caso real**

- **Capital One, *2019 Capital One Cyber Incident — What Happened*** — capitalone.com · ~5 min de leitura
  https://www.capitalone.com/digital/facts2019/
  A fonte oficial dos números: incidente determinado em 19/07/2019, cerca de 100 milhões de pessoas nos EUA e 6 milhões no Canadá.

- **Brian Krebs, *What We Can Learn from the Capital One Hack*** — KrebsOnSecurity, ago/2019 · ~8 min de leitura
  https://krebsonsecurity.com/2019/08/what-we-can-learn-from-the-capital-one-hack/
  A causa técnica: WAF de código aberto mal configurado, SSRF até o serviço de metadados e um papel com permissão de listar e ler os buckets.

A página da Capital One não descreve a técnica; a do Krebs descreve a partir de fonte da investigação. Diga isso ao citar.

**Laboratório**

- **cr0hn/vulnerable-node, *Lab 02: SSRF to IMDS and the secrets vault*** — GitHub, documentação do lab · ~5 min de leitura
  https://github.com/cr0hn/vulnerable-node/blob/master/docs/labs/02-ssrf-imds.md
  O buscador de URL do alvo, o IMDS e o cofre simulados na rede interna do compose, e a correção de referência.

## Sugeridas

Regra do relógio: o curto (até uns cinco minutos ou um trecho recortado) pode pausar a aula colado ao marco; o longo, um só, no fechamento.

**fechamento**

- **Rana Khalil, *Server-Side Request Forgery (SSRF) | Complete Guide*** — YouTube · 47:03
  https://www.youtube.com/watch?v=ih5R_c16bKc&hl=en&persist_hl=1
  Teoria e os labs de SSRF da PortSwigger resolvidos em sequência, incluindo os desvios de filtro da aula.

Sugira para depois do laboratório. O vídeo do Orange Tsai, nas citadas, não é para esta semana: é a leitura de quem já entendeu o marco e quer ver o problema por dentro.
