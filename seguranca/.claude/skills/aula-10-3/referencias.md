# Referências, aula 10.3

Formato dos itens: bullet de três linhas, título, link, por que vale. É esse formato que o `REFERENCIAS.md` da raiz lê. A prosa fora dos bullets é instrução para você, o tutor, e não chega ao aluno.

Dois cuidados que valem para a aula inteira. O primeiro é de versão: três peças desta aula mudaram em 2025 e 2026 (o bloqueio de scripts no npm, a tarefa automática do VS Code e o pedido de permissão dos navegadores para a rede local). Tudo aqui foi lido em 13 e 14/12/2026; se o que ele vê na tela for diferente, abra a página e fique com o comportamento de hoje. O segundo é de segurança: as páginas da Microsoft e da Unit 42 trazem indicadores de repositórios e pacotes maliciosos reais. Ninguém baixa nem abre nada daquela lista, nem na oficina; o repositório armadilha do kit existe para isso.

## Citadas

Link solto no parágrafo em que o assunto aparece. Sem convite, sem cerimônia, sem parar a aula.

**marco `abrir-e-executar`**

- **npm, *Scripts*, seções "Life Cycle Scripts" e "Life Cycle Operation Order"** — npm Docs, npm 12 · ~8 min de leitura (as duas seções)
  https://docs.npmjs.com/cli/v12/using-npm/scripts
  A lista do que roda sozinho em cada comando: `preinstall`, `install`, `postinstall` e `prepare` num `npm install`, e o `binding.gyp` que vira `node-gyp rebuild` sem ninguém escrever script.

- **npm, *npm-approve-scripts*** — npm Docs, npm 12 · ~3 min de leitura
  https://docs.npmjs.com/cli/v12/commands/npm-approve-scripts
  O bloqueio padrão do npm 12 e o limite dele: vale para script de dependência sem entrada em `allowScripts`, e essa lista mora no `package.json` do projeto, que aqui é do atacante.

- **Microsoft, *Integrate with External Tools via Tasks*, seção "Control automatic task execution"** — Visual Studio Code Docs · ~2 min de leitura (a seção)
  https://code.visualstudio.com/docs/debugtest/tasks
  O `"runOn": "folderOpen"`, o padrão `off` de `task.allowAutomaticTasks`, que pergunta uma vez, e a garantia de que tarefa automática nunca roda em pasta não confiada.

- **Microsoft, *Workspace Trust*** — Visual Studio Code Docs · ~8 min de leitura
  https://code.visualstudio.com/docs/editing/workspaces/workspace-trust
  O que o modo restrito desliga (agentes, terminal, tarefas, depuração, configurações da pasta, extensões) e o aviso de que extensão maliciosa pode ignorá-lo.

- **Anthropic, *Configure permissions*, seção "What runs before you trust a folder"** — Claude Code Docs, sem data · ~4 min de leitura (a seção)
  https://code.claude.com/docs/en/permissions#what-runs-before-you-trust-a-folder
  A tabela do que um repositório consegue executar sem confiança: no `claude -p`, hooks e bloco `env` são usados e os servidores do `.mcp.json` conectam sem perguntar. Logo abaixo, as quatro formas de rodar num repositório que não é seu.

- **Dev Containers, *Dev Container metadata reference*, seção "Lifecycle scripts"** — especificação aberta · ~3 min de leitura (a seção)
  https://containers.dev/implementors/json_reference/
  Onde cada comando do `devcontainer.json` roda, e a linha que surpreende: `initializeCommand` roda na máquina host, antes de existir contêiner.

- **husky, *How To*, seções sobre o script `prepare`** — husky, documentação oficial · ~3 min de leitura
  https://typicode.github.io/husky/how-to.html
  O mecanismo legítimo que o gatilho do git imita: `"prepare": "husky"` instala os hooks do repositório em toda máquina que rode `npm install`.

A 8.3 já tratou do bloqueio de scripts de dependência; aqui o ponto é outro: o "teste técnico" não é uma dependência, é o projeto raiz, e os scripts dele rodam em qualquer versão.

**marco `falso-recrutador`**

- **Microsoft Defender Experts, *Contagious Interview: Malware delivered through fake developer job interviews*** — Microsoft Security Blog, 11/03/2026 · ~12 min de leitura
  https://www.microsoft.com/en-us/security/blog/2026/03/11/contagious-interview-malware-delivered-through-fake-developer-job-interviews/
  A campanha contada passo a passo, com a tarefa do VS Code que dispara depois do "confio no autor", e a recomendação que a aula adota: teste técnico numa máquina virtual não persistente, nunca na estação com credencial de produção.

- **Unit 42, *Hacking Employers and Seeking Employment: Two Job-Related Campaigns Bear Hallmarks of North Korean Threat Actors*** — Palo Alto Networks, 21/11/2023 · ~20 min de leitura
  https://unit42.paloaltonetworks.com/two-campaigns-by-north-korea-bad-actors-target-job-hunters/
  A pesquisa que deu nome à campanha, ao BeaverTail (JavaScript escondido em pacote npm) e ao InvisibleFerret (backdoor em Python), com infraestrutura rastreada até dezembro de 2022.

Conte a campanha pelo que as duas fontes dizem. A atribuição à Coreia do Norte é da Unit 42, com as ressalvas dela; não é o ponto da aula.

**marco `inspecionar`**

- **npm, *Config*, seções "ignore-scripts", "allow-git" e "git"** — npm Docs, npm 12 · ~2 min de leitura (as três seções)
  https://docs.npmjs.com/cli/v12/using-npm/config
  O que `--ignore-scripts` faz e o que não faz: `npm start` e `npm test` continuam rodando. E o padrão novo, que recusa dependência vinda direto do git, com a ressalva de que um `.npmrc` do projeto pode religar. A opção `git` diz qual programa o npm chama.

Testado em 14/12/2026 num contêiner, com npm 12.2.3: com `allow-git=all` e `git=./f/g.sh` no `.npmrc` e uma dependência `git+https`, o `npm install --ignore-scripts` executou o arquivo do repositório; com `--allow-git=none`, parou em `EALLOWGIT` e nada rodou.

A lista do que ler vem das duas fontes do `falso-recrutador` e das páginas do `abrir-e-executar`; a recomendação de revisar o repositório antes de rodar script, instalar ou executar tarefa está no texto da Microsoft.

**marco `isolar`**

- **Docker, *Docker security*, seção "Docker daemon attack surface"** — Docker Docs · ~4 min de leitura (a seção)
  https://docs.docker.com/engine/security/
  O porquê de o socket do Docker valer root: quem controla o daemon pode subir um contêiner com a raiz do host montada e alterar o que quiser.

- **Microsoft, *Sharing Git credentials with your container*** — Visual Studio Code Docs · ~3 min de leitura
  https://code.visualstudio.com/remote/advancedcontainers/sharing-git-credentials
  O vazamento que ninguém configura: a extensão Dev Containers copia o `.gitconfig`, reaproveita o credential helper e repassa o agente SSH do host para dentro do contêiner, sozinha.

- **Trail of Bits, *coop*** — GitHub, Apache-2.0 · ~5 min de leitura (o README)
  https://github.com/trailofbits/coop
  VMs descartáveis para rodar agentes de código, e a frase honesta do README: pastas montadas ao vivo, repasse de credencial e editor do host atravessam a fronteira quando você os liga.

**marco `localhost`**

- **Chris Thompson, *New permission prompt for Local Network Access*** — Chrome for Developers, 09/06/2025, com atualização de 29/09/2025 · ~8 min de leitura
  https://developer.chrome.com/blog/local-network-access
  O que o Chrome 142 mudou e por quê: proteger contra CSRF na rede local. Lista também o que a primeira fase deixou de fora.

- **MDN, *Local network access*** — MDN Web Docs · ~6 min de leitura
  https://developer.mozilla.org/en-US/docs/Web/Security/Defenses/Local_network_access
  O estado atual, com as duas permissões separadas (`local-network` e `loopback-network`) e a regra: pede permissão quem está num espaço menos privado que o destino. Em página sem HTTPS, o pedido falha sem pergunta, o que também pega o rebinding.

- **Chrome for Developers, *Chrome 147 beta*, notas sobre Local Network Access** — Google, 2026 · ~2 min de leitura (as notas)
  https://developer.chrome.com/blog/chrome-147-beta
  WebSocket passa a pedir permissão, e a linha que sustenta a aula: o Chrome não aplica essas restrições à navegação da janela principal. É o estado de hoje: o rascunho da especificação já cogita estender.

- **WICG, *Local Network Access*, seção "Integration with Fetch"** — rascunho da especificação · ~2 min de leitura (a nota)
  https://wicg.github.io/local-network-access/
  A mesma afirmação na fonte: o Chromium só aplica a restrição a navegação de iframe, e navegação de janela serve para CSRF.

- **Mozilla, *Firefox 151 release notes*** — Mozilla, 2026 · ~1 min de leitura (o item de rede local)
  https://www.firefox.com/en-US/firefox/151.0/releasenotes/
  O Firefox começa a levar a restrição de rede local a todos os usuários; antes, só a quem usava a proteção de rastreamento no modo estrito.

- **Model Context Protocol, *Streamable HTTP*, aviso de segurança** — especificação, revisão 2026-07-28 · ~1 min de leitura (o aviso)
  https://modelcontextprotocol.io/specification/2026-07-28/basic/transports/streamable-http
  As defesas da aula escritas como norma para servidor MCP: validar `Origin` e recusar com 403, escutar só em 127.0.0.1 e autenticar as conexões.

- **NIST NVD, *CVE-2019-13450*** — National Vulnerability Database, 09/07/2019 · ~2 min de leitura
  https://nvd.nist.gov/vuln/detail/CVE-2019-13450
  O caso do Zoom no registro oficial: qualquer site falava com o servidor web do Zoom em localhost, e quem tinha desinstalado o programa continuava exposto.

A página do Chrome de 2025 diz que requisição entre servidores locais ficava para depois; a MDN mostra que rede local para loopback já entrou. Quando as duas discordarem, vale a MDN. Não diga que o Safari tem ou não tem o recurso: mande ele testar no navegador dele.

## Sugeridas

Regra do relógio: curto (até uns sete minutos) pode pausar a aula colado ao marco; longo, um só, no fechamento.

**marco `localhost`**

- **Feross Aboukhadijeh, *Web Security - Lecture 18 - Local HTTP server security*, Stanford CS253, trecho do Zoom** — YouTube, canal do professor · 1 h 21 min no total, trecho de 6 min 30 s, de 35:17 a 41:50
  https://www.youtube.com/watch?v=wLgcb4jZwGM&hl=en&persist_hl=1&t=2117s
  Por que o servidor que você sobe todo dia é o código mais perigoso que você roda, o `listen` sem endereço e o servidor do Zoom que qualquer site acionava.

- **Feross Aboukhadijeh, *Web Security - Lecture 19 - DNS rebinding attacks*, Stanford CS253, trecho do resumo e da defesa** — YouTube, canal do professor · 1 h 20 min no total, trecho de 7 min, de 72:38 a 79:40
  https://www.youtube.com/watch?v=bZW_55LIz0w&hl=en&persist_hl=1&t=4358s
  O ataque inteiro num diagrama, passo a passo, e a correção escrita ao vivo: um middleware que confere o `Host`, com o ataque falhando em seguida.

Ofereça o do Zoom depois da pergunta de conceito do marco, e o do rebinding antes do laboratório, porque o middleware da aula é o do bloco 7. As aulas são de 2019, anteriores ao pedido de permissão dos navegadores: o ataque e a defesa continuam iguais, o que mudou está nas fontes citadas. As duas aulas inteiras ficam para quem quiser ir fundo; para os outros, o fechamento é o texto do GitHub.

**fechamento**

- **Jaroslav Lobacevski, *DNS rebinding attacks explained: The lookup is coming from inside the house!*** — GitHub Blog, 03/06/2025 · ~8 min de leitura
  https://github.blog/security/application-security/dns-rebinding-attacks-explained-the-lookup-is-coming-from-inside-the-house/
  O rebinding do zero, a partir da regra de mesma origem, com um caso real em que um programa de torrent deixava ler arquivos do computador. A leitura mais clara para quem está vendo o ataque pela primeira vez.
