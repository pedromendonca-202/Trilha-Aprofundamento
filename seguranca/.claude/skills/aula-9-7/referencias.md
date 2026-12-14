# Referências, aula 9.7

Formato dos itens: bullet de três linhas, título, link, por que vale. É esse formato que o `REFERENCIAS.md` da raiz lê. A prosa fora dos bullets é instrução para você, o tutor, e não chega ao aluno.

Tudo em inglês. A especificação do MCP muda por revisão datada: cite sempre a 2026-07-28 pela URL com a data, e não afirme de memória o que mudou depois. Material anterior a essa revisão (o vídeo do Parecki, os labs) continua valendo para o modelo de ameaça, mas não para o detalhe do protocolo: diga isso quando usar.

## Citadas

Link solto no parágrafo em que o assunto aparece. Sem convite, sem cerimônia, sem parar a aula.

**marco `mcp-e-dependencia`**

- **Model Context Protocol, *Security Best Practices*** — modelcontextprotocol.io · ~25 min de leitura
  https://modelcontextprotocol.io/docs/tutorials/security/security_best_practices
  Os riscos pelo nome oficial: deputado confuso, token passthrough, SSRF na descoberta de OAuth, servidor local comprometido, escopo mínimo. A seção "Local MCP Server Compromise" é a do marco: comando de instalação malicioso e o consentimento que mostra o comando inteiro.

- **OWASP, *MCP Security Cheat Sheet*** — OWASP Cheat Sheet Series · ~15 min de leitura
  https://cheatsheetseries.owasp.org/cheatsheets/MCP_Security_Cheat_Sheet.html
  A lista prática para quem usa e para quem escreve servidor MCP.

- **Anthropic, *Connect Claude Code to tools via MCP*, seção "Scale with MCP tool search"** — code.claude.com · ~3 min a seção
  https://code.claude.com/docs/en/mcp#scale-with-mcp-tool-search
  O que entra no contexto e quando: nomes e instruções do servidor no começo da sessão, descrição só quando a ferramenta é procurada. A mesma página mostra a aprovação de servidor de projeto e o `claude mcp list`.

**marco `tool-poisoning`**

- **Invariant Labs, *MCP Security Notification: Tool Poisoning Attacks*** — invariantlabs.ai, 01/04/2025 · ~10 min de leitura
  https://invariantlabs.ai/blog/mcp-security-notification-tool-poisoning-attacks
  A descrição de ferramenta com instrução escondida, o servidor que sequestra o comportamento de outros servidores confiáveis (shadowing) e o rug pull.

- **The Register, *Fake Postmark MCP npm package stole emails with one-liner*** — theregister.com, 29/09/2025 · ~5 min de leitura
  https://www.theregister.com/security/2025/09/29/fake-postmark-mcp-npm-package-stole-emails-with-one-liner/509095
  O primeiro servidor MCP malicioso documentado: 15 versões limpas, o BCC na 1.0.16, a nota da Postmark e os números de download que a Koi Security estimou.

O relatório original da Koi Security hoje redireciona para uma página comercial: use a matéria do The Register, que cita a Koi e a Postmark. Os números de download são estimativa da Koi; diga assim.

**marco `autorizacao-2026`**

- **Model Context Protocol, *Authorization* (revisão 2026-07-28)** — modelcontextprotocol.io · ~30 min de leitura
  https://modelcontextprotocol.io/specification/2026-07-28/basic/authorization
  O texto normativo: metadados de recurso protegido, Client ID Metadata Documents, validação do `iss` antes de trocar o código, `resource` nos dois pedidos, audiência e a proibição de aceitar ou repassar outros tokens.

- **Model Context Protocol, *Key Changes* (revisão 2026-07-28)** — modelcontextprotocol.io · ~10 min de leitura
  https://modelcontextprotocol.io/specification/2026-07-28/changelog
  O que mudou desde a 2025-11-25: protocolo sem sessão, Dynamic Client Registration obsoleto, `iss` (RFC 9207), credencial presa ao emissor, Tasks fora do núcleo.

Peça que ele leia só a seção "Token Handling" da especificação e o bloco "Resource Parameter Implementation": é onde estão as duas checagens do marco. O resto é para quem vai escrever servidor remoto.

**marco `extensoes`**

- **Model Context Protocol, *Extensions Overview*** — modelcontextprotocol.io · ~10 min de leitura
  https://modelcontextprotocol.io/extensions/overview
  As extensões oficiais e o estágio de cada uma (MCP Apps estável, Skills over MCP e Tasks em beta), e a regra de que toda extensão vem desligada para o desenvolvedor, que precisa aderir. Não quer dizer desligada para quem usa o cliente.

- **Model Context Protocol, *Skills over MCP*, seção "Security Considerations"** — modelcontextprotocol.io · ~5 min a seção
  https://modelcontextprotocol.io/extensions/skills/overview
  A skill tratada como entrada não confiável, e a aprovação presa aos hashes dos arquivos: se um muda, o cliente tem de perguntar de novo.

- **Anthropic, *Connect Claude Code to tools via MCP*, seção "Use skills from MCP servers"** — code.claude.com · ~5 min a seção
  https://code.claude.com/docs/en/mcp#use-skills-from-mcp-servers
  Em que planos as skills de servidor já vêm ligadas, quando aparece pergunta e quando o classificador decide, e as regras `ask` e `deny` para um servidor. É beta: confira antes de afirmar.

**marco `escolher`**

- **GitHub, *github-mcp-server*** — GitHub, README do servidor oficial · ~10 min as seções "Tool Configuration", "Read-Only Mode" e "Lockdown Mode"
  https://github.com/github/github-mcp-server
  As travas do exemplo da aula: grupos de ferramentas (`GITHUB_TOOLSETS`), só leitura (`GITHUB_READ_ONLY`) e o modo que filtra texto de estranhos, com o aviso de que ele não é fronteira.

- **GitHub Docs, *Managing your personal access tokens*** — docs.github.com · ~8 min de leitura
  https://docs.github.com/en/authentication/keeping-your-account-and-data-secure/managing-your-personal-access-tokens
  Token clássico contra fine-grained: o primeiro alcança todo repositório que você alcança; o segundo, só os que você escolher, com permissão por tipo e validade.

- **snyk/agent-scan** — GitHub, Snyk (antes invariantlabs-ai/mcp-scan), licença Apache-2.0 · ~10 min o README
  https://github.com/snyk/agent-scan
  Descobre os agentes, servidores MCP e skills instalados e procura injeção em descrição, dado privado exposto e ferramenta destrutiva. O README diz o que ele envia para a Snyk e que executa os servidores stdio para ler as descrições.

Leia com ele o aviso do README antes de rodar: é uma ferramenta de terceiro que vai executar os servidores dele e mandar as descrições para fora. A decisão de rodar é dele; a alternativa manual vale o mesmo para a aula. Da versão 0.6 em diante, a lista de riscos mudou e o shadowing não aparece mais com nome próprio: não prometa que ela o acha.

**laboratório**

- **PortSwigger Web Security Academy, *MCP server vulnerabilities*** — PortSwigger · ~20 min de leitura, mais os labs
  https://portswigger.net/web-security/mcp
  O servidor MCP como API web: falar com ele direto pelo Burp, ferramenta escondida que não é restrita, autenticação que falha aberta, ID de sessão como prova de identidade, OAuth.

- **appsecco/vulnerable-mcp-servers-lab** — GitHub, Appsecco, licença MIT · ~10 min o README
  https://github.com/appsecco/vulnerable-mcp-servers-lab
  Servidores MCP vulneráveis por tema, cada um com README de como atacar: injeção indireta local e remota, ferramenta maliciosa, typosquatting, path traversal com execução de código.

- **GenAI-Security-Project/GenAI-Red-Team-Lab** — GitHub, OWASP GenAI Security Project, licença Apache-2.0 · ~5 min o README
  https://github.com/GenAI-Security-Project/GenAI-Red-Team-Lab
  O sandbox de rug pull (`sandboxes/agentic_local_mcp_rug_pull`), com aprovação por nome contra aprovação presa ao hash da definição.

- **harishsg993010/damn-vulnerable-MCP-server** — GitHub · ~5 min o README
  https://github.com/harishsg993010/damn-vulnerable-MCP-server
  Opcional: desafios de tool poisoning, permissão excessiva, rug pull e shadowing. Sem licença declarada: só uso local, sem redistribuir nem adaptar.

## Caso real

- **Invariant Labs, *GitHub MCP Exploited: Accessing private repositories via MCP*** — invariantlabs.ai, 26/05/2025 · ~10 min de leitura
  https://invariantlabs.ai/blog/mcp-github-vulnerability
  A issue maliciosa num repositório público, o agente com token amplo, os dados de repositórios privados num PR público, e as mitigações: escopo por sessão e permissão por repositório.

## Sugeridas

Regra do relógio: o curto (até uns cinco minutos ou um trecho recortado) pode pausar a aula colado ao marco; o longo, um só, no fechamento.

**marco `tool-poisoning`**

- **Dan Barahona, *MCP Security Fundamentals Course*** — YouTube, freeCodeCamp.org, 22/10/2026 · trecho 50:20 a 58:50 (do total de 2:10:16)
  https://www.youtube.com/watch?v=gYXLRMycVMk&t=3020s&hl=en&persist_hl=1
  O capítulo de tool poisoning de um curso para iniciantes que percorre o Top 10 de MCP da OWASP, com um incidente real e as correções em cada item. Se ele nunca viu um servidor MCP por dentro, o capítulo "Anatomy of MCP" (14:27 a 22:34) vem antes.

Diga o corte em voz alta: é um capítulo, não o curso. O curso inteiro é bom dever de casa para quem vai escrever servidor MCP.

**fechamento**

- **Aaron Parecki (Okta), *Intro to OAuth for MCP Servers*** — YouTube, Agentic AI Foundation, 31/05/2025 · 19:24
  https://www.youtube.com/watch?v=mYKMwZcGynw&hl=en&persist_hl=1
  Um dos autores do OAuth 2.1 explica por que o servidor MCP é servidor de recurso e como o cliente descobre o servidor de autorização.

É anterior à revisão 2026-07-28: o desenho geral vale, mas o registro de cliente mudou (Client ID Metadata Documents no lugar do Dynamic Client Registration) e a validação do `iss` entrou depois. Diga isso antes de ele assistir.
