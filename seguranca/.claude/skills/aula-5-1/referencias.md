# Referências, aula 5.1

Formato dos itens: bullet de três linhas, título, link, por que vale. É esse formato
que o `REFERENCIAS.md` da raiz lê. A prosa fora dos bullets é instrução para você,
o tutor, e não chega ao aluno.

Quase tudo aqui é em inglês. As folhas da OWASP abrem no topo; diga qual seção ele procura. A documentação do Next.js muda de nome de arquivo entre versões (o `middleware` virou `proxy` no 16): cite pelo conceito, e se o projeto do aluno estiver numa versão antiga, o nome é outro e a regra é a mesma. Todas as URLs foram conferidas em 14/12/2026.

## Citadas

Link solto no parágrafo em que o assunto aparece. Sem convite, sem cerimônia, sem parar a aula.

**marco `tres-niveis`**

- **OWASP, *API1:2023 Broken Object Level Authorization*** — OWASP API Security Top 10, edição 2023 · ~5 min de leitura
  https://owasp.org/API-Security/editions/2023/en/0xa1-broken-object-level-authorization/
  A definição de BOLA com os cenários de ataque: o ID trocado na URL ou no corpo e o servidor que confere a sessão, mas não o dono do objeto.

- **OWASP, *API5:2023 Broken Function Level Authorization*** — OWASP API Security Top 10, edição 2023 · ~5 min de leitura
  https://owasp.org/API-Security/editions/2023/en/0xa5-broken-function-level-authorization/
  O nível de função: a rota administrativa que existe para todos e só some da tela; a seção "How To Prevent" pede negar por padrão e conferir o papel em cada função.

- **OWASP, *API3:2023 Broken Object Property Level Authorization*** — OWASP API Security Top 10, edição 2023 · ~5 min de leitura
  https://owasp.org/API-Security/editions/2023/en/0xa3-broken-object-property-level-authorization/
  O terceiro nível, que junta exposição excessiva de dados e mass assignment; na 5.1 basta o conceito, a 7.1 volta aqui.

- **OWASP, *Insecure Direct Object Reference Prevention Cheat Sheet*** — OWASP Cheat Sheet Series · ~8 min de leitura
  https://cheatsheetseries.owasp.org/cheatsheets/Insecure_Direct_Object_Reference_Prevention_Cheat_Sheet.html
  Por que ID aleatório ajuda e não resolve, e a correção de verdade: checar o acesso ao objeto em toda requisição, de preferência buscando-o já filtrado pelo usuário.

- **OWASP, *A01:2025 Broken Access Control*** — OWASP Top 10:2025 · ~6 min de leitura
  https://owasp.org/Top10/2025/A01_2025-Broken_Access_Control/
  A categoria número 1, com o dado da seção "Background": alguma forma de controle de acesso quebrado em 100% das aplicações testadas.

**marco `matriz`**

- **OWASP, *Authorization Testing Automation Cheat Sheet* — seção "Proposition"** — OWASP Cheat Sheet Series · ~10 min de leitura
  https://cheatsheetseries.owasp.org/cheatsheets/Authorization_Testing_Automation_Cheat_Sheet.html
  É o laboratório desta aula descrito pela OWASP: a matriz de autorização num arquivo que um programa lê, e testes de integração que usam esse arquivo como fonte, de modo que mudar a matriz muda os testes.

- **OWASP, *ASVS 5.0, capítulo V8 Authorization*** — repositório oficial do ASVS no GitHub · ~6 min de leitura
  https://github.com/OWASP/ASVS/blob/master/5.0/en/0x17-V8-Authorization.md
  Os requisitos da aula com o nível de cada um: 8.1.1 (regras escritas por função e por dado, nível 1), 8.1.2 (por campo, nível 2), 8.2.1 a 8.2.3 (função, dado e campo) e 8.3.1 (a decisão numa camada confiável).

O ASVS é a régua que a 15.2 transforma no checklist dele; aqui, mostre só que a matriz não é invenção da trilha: é o primeiro requisito do capítulo.

**marco `modelos`**

- **OWASP, *Authorization Cheat Sheet* — seção "Prefer Attribute and Relationship Based Access Control over RBAC"** — OWASP Cheat Sheet Series · ~4 min de leitura (a seção)
  https://cheatsheetseries.owasp.org/cheatsheets/Authorization_Cheat_Sheet.html
  O argumento de por que papel sozinho não aguenta regra por atributo e por relação; as seções "Deny by Default" e "Validate the Permissions on Every Request" da mesma página são o marco `onde-decidir`.

- **Ruoming Pang et al. (Google), *Zanzibar: Google's Consistent, Global Authorization System*** — USENIX ATC '19, 2019 · ~2 min o resumo
  https://www.usenix.org/conference/atc19/presentation/pang
  O artigo do ReBAC: o resumo diz que o sistema atende Drive, YouTube, Calendar e outros, com trilhões de listas de acesso e milhões de checagens por segundo. Basta o resumo.

- **OpenFGA, *Concepts*** — documentação do OpenFGA · ~10 min de leitura
  https://openfga.dev/docs/concepts
  O vocabulário do ReBAC aplicado (tipo, relação, tupla) num motor aberto inspirado no Zanzibar; é a ponte para a Arquitetura 6.2, que monta o laboratório com ele.

**marco `onde-decidir`**

- **Next.js, *How to think about data security*** — documentação do Next.js · ~15 min de leitura
  https://nextjs.org/docs/app/guides/data-security
  A fonte primária das duas frases da aula: Server Action exportada é alcançável por POST direto, e a checagem da página não se estende às actions; e o desenho do Data Access Layer, com `server-only` e retorno só dos campos necessários. A seção "Built-in Server Actions Security features" diz também que action sem uso é removida no build.

- **Next.js, *Authentication*, seção "Layouts and auth checks"** — documentação do Next.js · ~2 min de leitura (a seção)
  https://nextjs.org/docs/app/guides/authentication#layouts-and-auth-checks
  Por que a checagem no layout não basta: ele não roda de novo a cada navegação e não impede o resto da rota de rodar; a doc manda checar perto do dado.

- **Next.js, *proxy.js* (antigo middleware)** — documentação do Next.js · ~3 min o trecho
  https://nextjs.org/docs/app/api-reference/file-conventions/proxy
  A própria documentação avisa que mudar o matcher ou mover uma função tira a cobertura sem aviso, e manda verificar autenticação e autorização dentro de cada função.

- **Ty Sbano (Vercel), *Postmortem on Next.js Middleware bypass*** — blog do Next.js, 25/03/2025 · ~5 min de leitura
  https://nextjs.org/blog/cve-2025-29927
  O CVE-2025-29927 contado por quem corrigiu: um cabeçalho interno que fazia o middleware ser pulado em quem hospeda por conta própria, e as versões com a correção (14.2.25 e 15.2.3); ilustra por que a checagem não pode morar só ali.

**marco `plataforma`**

- **Gal Nagli (Wiz Research), *Critical Vulnerability in AI Vibe Coding platform Base44*** — Wiz Blog, 29/07/2025 · ~8 min de leitura
  https://www.wiz.io/blog/critical-vulnerability-base44
  O caso do marco: Swagger público, endpoints de cadastro que aceitavam só o `app_id`, conta verificada em app privado com SSO, correção em menos de 24 h.

**Caso real**

- **Brian Krebs, *First American Financial Corp. Leaked Hundreds of Millions of Title Insurance Records*** — KrebsOnSecurity, 24/05/2019 · ~6 min de leitura
  https://krebsonsecurity.com/2019/05/first-american-financial-corp-leaked-hundreds-of-millions-of-title-insurance-records/
  O IDOR clássico: número do documento na URL, trocado para cima e para baixo, cerca de 885 milhões de arquivos sem login.

## Sugeridas

Regra do relógio: curto (até uns cinco minutos) pode pausar a aula colado ao marco; longo, um só, no fechamento.

**marco `modelos`**

- **AuthZed, *Google Zanzibar EXPLAINED in 5 Minutes*** — YouTube, canal oficial da AuthZed, mar/2025 · 5 min 24 s
  https://www.youtube.com/watch?v=NucGnIL-lD4&hl=en&persist_hl=1
  Relação, tupla e checagem explicadas por quem vende um motor ReBAC; serve para ver o modelo, não para escolher fornecedor.

Ofereça depois da pergunta de conceito do marco, nunca antes. Diga que é de um fornecedor.

**fechamento**

- **NahamSec, *Insecure Direct Object Reference / IDOR Explained // How to Bug Bounty*** — YouTube, fev/2024 · 13 min 27 s
  https://www.youtube.com/watch?v=bCUqio4gNu4&hl=en&persist_hl=1
  O IDOR do ponto de vista de quem caça: onde procurar o identificador, como testar com duas contas, o que conta como achado. É o laboratório desta aula do lado de fora.

O vídeo fala de programas de bug bounty, que são alvo autorizado por escrito; lembre a regra da 1.4 se ele quiser sair testando sites.

**laboratório (extra, fora do relógio da aula)**

- **PortSwigger Web Security Academy, *Access control vulnerabilities and privilege escalation*** — PortSwigger, sem data · ~15 min o texto, labs à parte
  https://portswigger.net/web-security/access-control
  Teoria e laboratórios online autorizados de escalada vertical, horizontal e IDOR, para quem quiser repetir o ataque fora do Balcão.
