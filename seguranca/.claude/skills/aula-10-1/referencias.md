# Referências, aula 10.1

Formato dos itens: bullet de três linhas, título, link, por que vale. É esse formato que o `REFERENCIAS.md` da raiz lê. A prosa fora dos bullets é instrução para você, o tutor, e não chega ao aluno.

Dois cuidados que valem para a aula inteira. Tudo aqui foi aberto e conferido entre 11 e 14/12/2026, e quase tudo é em inglês. Painéis de conta mudam de lugar e de nome (GitHub, Vercel, Supabase, provedores de LLM): não dite caminho de menu; diga o que procurar ("tokens", "aplicativos autorizados", "sessões", "log de segurança") e deixe ele achar. E os incidentes são contados pelo que a fonte diz, nem uma linha a mais: nada de valor de resgate, nome de pessoa ou detalhe que não está no texto.

## Citadas

Link solto no parágrafo em que o assunto aparece. Sem convite, sem cerimônia, sem parar a aula.

**marco `contas-mestras`**

- **NCSC, *Top tips for staying secure online: Protect your accounts*** — centro de cibersegurança do Reino Unido, sem data · ~4 min de leitura
  https://www.ncsc.gov.uk/collection/top-tips-for-staying-secure-online/protect-your-accounts
  A frase que abre a aula, escrita para quem não é da área: o email é a conta mais importante a proteger, porque é por ele que se redefinem as outras senhas. Recomenda passkey onde houver. Boa também para mandar a um cliente.

- **CISA, *ED 19-01: Mitigate DNS Infrastructure Tampering*** — agência de cibersegurança dos EUA, 22/01/2019, encerrada · ~5 min de leitura (até "Required Actions")
  https://www.cisa.gov/news-events/directives/ed-19-01-mitigate-dns-infrastructure-tampering-closed
  Por que o registrador é conta-mestra, em três passos: o atacante consegue a credencial de quem mexe no DNS, troca os registros de site e de email, e recebe o tráfego. A ordem às agências incluiu MFA em toda conta que altera DNS.

Da CISA, use só os três passos do começo; o resto é prazo para órgão do governo americano. O mecanismo do DNS é da 11.5.

**marco `mfa-phishing`**

- **NIST, *SP 800-63B-4: Digital Identity Guidelines, Authentication and Authenticator Management*, seção 3.2.5 "Phishing Resistance"** — pages.nist.gov, 2025 · ~5 min de leitura (a seção)
  https://pages.nist.gov/800-63-4/sp800-63b.html#verifimpers
  A definição que a aula usa: resistência a phishing é impedir que o segredo chegue a um verificador impostor sem depender da vigilância de quem faz login. O mesmo documento diz que autenticação por OTP não é resistente a phishing e que a autenticação fora de banda (SMS, aprovação no celular) também não é, e manda oferecer ao menos uma opção resistente no nível AAL2.

A 4.5 já explicou o proxy de phishing e o WebAuthn por dentro; aqui só volta a régua. Não entre em AAL e em requisitos federais: o que importa é a frase de que OTP não resiste, e por quê.

- **CISA, *Implementing Number Matching in MFA Applications*** — agência de cibersegurança dos EUA, outubro de 2022 · ~3 min de leitura (PDF)
  https://www.cisa.gov/sites/default/files/publications/fact-sheet-implement-number-matching-in-mfa-applications-508c.pdf
  O que a aprovação com número resolve, a fadiga de MFA, e a ressalva de que ela não é tão forte quanto um MFA resistente a phishing: é um remédio provisório para quem ainda não consegue ter passkey.

**marco `tokens-minimos`**

- **GitHub, *Managing your personal access tokens*** — GitHub Docs, sem data · ~8 min de leitura
  https://docs.github.com/en/authentication/keeping-your-account-and-data-secure/managing-your-personal-access-tokens
  O GitHub recomenda o token fine-grained no lugar do clássico sempre que possível, porque o clássico alcança todo repositório que o dono alcança, e recomenda fortemente pôr expiração. A página também diz que tokens sem uso há um ano são removidos automaticamente e lista o que o fine-grained ainda não faz, inclusive servir a colaborador externo em repositório de organização.

- **GitHub, *GITHUB_TOKEN*** — GitHub Docs, sem data · ~3 min de leitura
  https://docs.github.com/en/actions/concepts/security/github_token
  O token que o GitHub cria para cada job: limitado ao repositório do workflow, expira quando o job termina ou quando chega ao tempo máximo (6 horas nas máquinas do GitHub).

- **GitHub, *Managing deploy keys*** — GitHub Docs, sem data · ~5 min de leitura (a seção "Deploy keys")
  https://docs.github.com/en/authentication/connecting-to-github-with-ssh/managing-deploy-keys
  A chave SSH que abre um repositório só: a saída para automação quando o fine-grained não serve.

- **GitHub, *gh auth login*** — manual da GitHub CLI · ~2 min de leitura
  https://cli.github.com/manual/gh_auth_login
  Onde a `gh` guarda o token: no cofre de credenciais do sistema e, se não houver, num arquivo de texto.

- **Vercel, *Global Configuration*** — Vercel Docs, 25/08/2026 · ~2 min de leitura
  https://vercel.com/docs/project-configuration/global-configuration
  O `auth.json`, o arquivo com o login da CLI, e a pasta em que ele fica em cada sistema.

- **Wiz, *s1ngularity: supply chain attack leaks secrets on GitHub: everything you need to know*** — Wiz Blog, 27/08/2025, com atualizações até 29/08 · ~8 min de leitura
  https://www.wiz.io/blog/s1ngularity-supply-chain-attack
  Versões maliciosas do Nx no npm traziam um `postinstall` que procurava `.env`, chaves SSH e carteiras, colhia `gh auth token` e o conteúdo do `.npmrc`, e chamava as CLIs de IA instaladas (Claude, Gemini, Q) com flags de permissão total. Mostra onde o malware procura os tokens das CLIs.

O s1ngularity é caso da 8.3 (cadeia de suprimentos); aqui ele entra só pelo que levou da máquina. A parte das CLIs de IA com flags perigosas é o gancho da 10.2: cite, não desenvolva.

**marco `infostealer`**

- **CircleCI, *CircleCI Jan 4, 2023 security incident report*** — CircleCI Blog, 12/01/2023 · ~10 min de leitura
  https://circleci.com/blog/jan-4-2023-incident-report/
  O relato da própria empresa: malware no notebook de um engenheiro, não detectado pelo antivírus, roubou uma sessão de SSO válida e já autenticada com 2FA; o atacante se passou pelo engenheiro de outro lugar e chegou a sistemas de produção. Entre as correções, passos extras de autenticação para quem acessa produção e tokens mais efêmeros.

- **Mandiant (Google Cloud), *UNC5537 Targets Snowflake Customer Instances for Data Theft and Extortion*** — Google Cloud Blog, 10/06/2024 · ~15 min de leitura
  https://cloud.google.com/blog/topics/threat-intelligence/unc5537-snowflake-data-theft-extortion
  Credenciais colhidas por várias campanhas de infostealer, em máquinas que não eram da Snowflake, entraram em instâncias de clientes que não tinham MFA; cerca de 165 organizações foram notificadas. Traz a frase que abre a aula: o notebook de um único prestador, infectado, pode dar acesso a várias organizações, e em alguns casos a infecção veio de jogo ou programa pirata.

- **Thinkst, *AWS API Keys Canarytoken*** — Canarytokens docs, sem data · ~2 min de leitura
  https://docs.canarytokens.org/guide/aws-keys-token.html
  Como criar a chave AWS falsa, onde deixar (repositório privado, máquina de dev) e o aviso que importa para a fluência: o alerta passa pela infraestrutura de logs da Amazon e pode atrasar de 2 a 30 minutos.

- **Thinkst, *MCP Configuration Canarytoken*** — Canarytokens docs, sem data · ~2 min de leitura
  https://docs.canarytokens.org/guide/mcp-token.html
  Uma configuração de servidor MCP falsa que parece dar acesso a infraestrutura; o alerta sai quando um cliente MCP conecta ou quando chama uma ferramenta, conforme a escolha na criação. A página sugere os lugares onde esses arquivos costumam ficar, como `.claude/` e `.cursor/`.

Na fluência, o disparo de teste da chave AWS roda na oficina pelo comando da aula, com a imagem oficial da AWS CLI, porque a oficina não tem AWS CLI instalada nem deve ter credencial de verdade. O da configuração MCP dispara quando um cliente conecta: numa pasta de teste da oficina, com o arquivo como `.mcp.json`, aprovar o servidor no Claude Code basta, se ele escolheu alertar na conexão. A isca de verdade fica no notebook dele, não na oficina.

**marco `equipe-e-cliente`**

- **Vercel, *Deployment Protection*** — Vercel Docs, sem data · ~6 min de leitura
  https://vercel.com/docs/deployment-protection
  Os métodos (Vercel Authentication, senha, IPs confiáveis) e os escopos, com a Standard Protection como opção recomendada: protege todos os domínios menos os de produção. A página também explica o segredo de bypass para automação e que ele vale em todos os deployments do projeto até ser revogado.

O segredo de bypass é um token como os outros: entra no inventário dele, com escopo e dono.

## Caso real

- **Uber, *Security update*, anexo 99.1 do Form 8-K** — U.S. SEC (EDGAR), 19/09/2022 · ~5 min de leitura
  https://www.sec.gov/Archives/edgar/data/1543151/000155278122000558/e22427_ex99-1.htm
  O relato da Uber registrado na SEC: senha de um prestador provavelmente comprada depois de malware no dispositivo pessoal dele, tentativas repetidas de login com um pedido de aprovação de 2FA a cada uma, até um ser aceito; depois, outras contas, G-Suite, Slack e o painel do HackerOne; atribuição a um grupo ligado ao Lapsus$.

O site da SEC recusa robôs sem identificação; no navegador abre normalmente. Conte o caso como a Uber conta: "provavelmente comprada", "um pedido foi aceito". Não acrescente o que circulou em notícia e não está no texto.

## Sugeridas

**marco `mfa-phishing`**

- **CS50, *CS50 Cybersecurity - Lecture 0 - Securing Accounts*, trecho "Two-Factor Authentication"** — YouTube, canal oficial do CS50 (Harvard), CC BY-NC-SA 4.0 · 1 h 13 min no total, trecho de 10 min, de 35:08 a 45:21
  https://www.youtube.com/watch?v=kUovJpWqEMk&hl=en&persist_hl=1&t=2108s
  Os tipos de segundo fator explicados do zero, com o que cada um prova e como cada um falha, na voz de um professor que fala para quem não é da área.

Ofereça depois da previsão do marco, nunca antes. Para quem quiser o resto, o capítulo "Passkeys" começa em 1:11:56 e fecha a aula; o de gerenciadores de senha começa em 1:01:50. São mais leves que a 4.5 e servem de revisão, não de matéria nova.
