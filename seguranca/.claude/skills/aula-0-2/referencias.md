# Referências, aula 0.2

Formato dos itens: bullet de três linhas, título, link, por que vale. É esse formato que o `REFERENCIAS.md` da raiz lê. A prosa fora dos bullets é instrução para você, o tutor, e não chega ao aluno.

Três cuidados que valem para a aula inteira. Tudo aqui é documentação oficial em inglês, conferida em 11/12/2026 (as páginas de sandbox do Claude Code, a de instalação do Multipass e as de Local Network Access, em 13/12/2026), e boa parte muda com versão: Multipass, Docker e Claude Code mexem em comandos e padrões. Antes de afirmar um detalhe de comando, abra a página. Na dúvida, diga o princípio e mande conferir. As páginas do Claude Code citam versões mínimas para alguns comportamentos (as credenciais escondidas do sandbox pedem 2.1.341 ou posterior); o bloco 2 do roteiro confere o `claude --version` da caixa. E nenhuma destas páginas substitui o roteiro do `material.md`: elas explicam o porquê de cada passo.

## Citadas

Link solto no parágrafo em que o assunto aparece. Sem convite, sem cerimônia, sem parar a aula.

**marco `localhost-nao-e-fronteira`**

- **Chris Thompson, *New permission prompt for Local Network Access*** — Chrome for Developers, 09/06/2025, com atualização de 29/09/2025 · ~8 min de leitura
  https://developer.chrome.com/blog/local-network-access
  A fonte do que mudou: site público precisa de permissão para alcançar a rede local e o loopback, e a atualização no topo diz que o prompt foi lançado no Chrome 142. O texto deixa explícito que a primeira fase cobre requisições da rede pública e que a extensão para requisições entre servidores locais é plano futuro.

- **IETF, *RFC 6265: HTTP State Management Mechanism*, seção 8.5 "Weak Confidentiality"** — rfc-editor.org, abr/2011 · ~1 min de leitura (a seção)
  https://www.rfc-editor.org/rfc/rfc6265.html#section-8.5
  A frase que derruba "cada coisa numa porta": cookies não isolam por porta, e o que um serviço numa porta lê ou escreve, o de outra porta do mesmo host também lê ou escreve.

- **MDN, *Local network access*, seção "What request types are affected?"** — MDN Web Docs, sem data · ~5 min de leitura
  https://developer.mozilla.org/en-US/docs/Web/Security/Defenses/Local_network_access#what_request_types_are_affected
  O estado atual, em linguagem simples: os três espaços de endereço, a lista do que a permissão cobre (`fetch`, subrecurso, iframe, WebSocket e outros) e o que ela não cobre, a navegação da página inteira. Diz também que página sem HTTPS nem pode pedir a permissão.

- **WICG, *Local Network Access*, seção "Integration with Fetch"** — rascunho da especificação, sem data · ~2 min de leitura (a seção)
  https://wicg.github.io/local-network-access/#integration-with-fetch
  A fonte da primeira linha da tabela da aula: uma nota registra que o Chromium só aplica a restrição à navegação de iframe, e que navegação também serve para CSRF.

- **Mozilla, *Firefox 153.0 release notes*** — firefox.com, 21/07/2026 · ~3 min de leitura
  https://www.firefox.com/en-US/firefox/153.0/releasenotes/
  A versão em que o Firefox passou a pedir a mesma permissão por padrão para todos; a distribuição gradual começou na 151.

- **Microsoft, *Adapting your website for new Local Network Access restrictions in Microsoft Edge*** — Microsoft Learn, 09/03/2026 · ~8 min de leitura
  https://learn.microsoft.com/en-us/deployedge/ms-edge-local-network-access
  A mesma permissão no Edge, ligada por padrão a partir da versão 143. A página diz também que não há plano de aplicá-la à navegação da página inteira, que é o caminho do formulário da aula.

A página do Chrome é de 2025 e fala em WebSocket, WebTransport e WebRTC ainda de fora; a MDN já os lista como cobertos. Para o que vale hoje, use a MDN. A tabela da aula é de dezembro de 2026, e o Safari não aparece com suporte nos dados da MDN. Nele, o `fetch` de uma página HTTPS para `http://localhost` ainda pode ser barrado por outro motivo, o conteúdo misto (bug 171934 do WebKit, aberto em dezembro de 2026: https://bugs.webkit.org/show_bug.cgi?id=171934); por isso a tabela diz que varia. Se ele testar e der outra coisa, vale o navegador dele: o ponto que não muda é que a proteção depende do navegador e de um clique, e deixa o formulário passar. A defesa de quem escreve servidor local (token, `Host`, `Origin`) é da 10.3.

**marco `a-caixa`**

- **Anthropic, *Choose a sandbox environment*, seção "Compare sandboxing approaches"** — Claude Code Docs, sem data · ~6 min de leitura
  https://code.claude.com/docs/en/sandbox-environments#compare-sandboxing-approaches
  A comparação oficial entre sandbox de Bash, devcontainer, contêiner e VM, com a VM como a separação mais forte. Logo abaixo, dois avisos que são a aula: isolamento não muda o que vai para o modelo, e pasta montada com escrita pode ser alterada.

- **Canonical, *Use the primary instance*, seção "Automatic home mount"** — Multipass documentation, sem data · ~2 min de leitura
  https://canonical.com/multipass/docs/stable/how-to-guides/manage-instances/use-the-primary-instance/#automatic-home-mount
  A armadilha do Multipass dita pelo fabricante: a instância `primary`, criada por `multipass shell` ou `start` sem nome, monta o home do usuário automaticamente, e no Windows as montagens vêm desligadas por segurança.

- **Microsoft, *Sharing Git credentials with your container*** — Visual Studio Code Docs, Dev Containers, sem data · ~4 min de leitura
  https://code.visualstudio.com/remote/advancedcontainers/sharing-git-credentials#_using-ssh-keys
  Por que "não montei o home" não basta no devcontainer: a extensão copia o `.gitconfig`, reaproveita o credential helper do host e repassa o agente SSH automaticamente.

- **Docker, *Docker security*, seção "Docker daemon attack surface"** — Docker Docs, sem data · ~3 min de leitura (a seção)
  https://docs.docker.com/engine/security/#docker-daemon-attack-surface
  Só gente de confiança controla o daemon, porque ele compartilha qualquer pasta do host com um contêiner sem limitar o acesso. É a razão de o socket do Docker montado num devcontainer valer root, e de o grupo `docker` dentro da VM valer root da VM.

- **Canonical, *snapshot*** — Multipass documentation, referência da linha de comando, sem data · ~2 min de leitura
  https://canonical.com/multipass/docs/stable/reference/command-line-interface/snapshot/
  O snapshot só se tira com a instância parada, e o `restore` oferece guardar o estado atual antes de descartá-lo: é o "voltar ao limpo" da oficina.

- **Canonical, *Install Multipass*** — canonical.com, sem data · ~3 min de leitura
  https://canonical.com/multipass/install
  A instalação por sistema operacional (Linux, macOS, Windows), para o bloco 0 do roteiro.

- **Canonical, *Install Multipass*, seção "Check prerequisites"** — Multipass documentation, sem data · ~2 min de leitura (a seção)
  https://canonical.com/multipass/docs/stable/how-to-guides/install-multipass/
  O que o computador precisa ter: no Windows 10 ou 11, edições Home, Pro e Enterprise, com o Virtual Machine Platform ligado; no macOS, a versão 14 ou posterior.

- **Docker, *Install Docker Engine on Ubuntu*** — Docker Docs, sem data · ~5 min de leitura
  https://docs.docker.com/engine/install/ubuntu/
  A instalação pelo repositório oficial, caso o `cloud-init.yaml` do kit falhe e o Docker precise entrar à mão na VM.

- **Anthropic, *Set up Claude Code*** — Claude Code Docs, sem data · ~4 min de leitura
  https://code.claude.com/docs/en/setup
  A instalação do Claude Code dentro da VM, no mesmo caso.

As quatro páginas de instalação são para quando o roteiro travar. Não as abra na sala.

A doc da Anthropic também tem uma seção sobre a VM que menciona um produto de microVM da Docker. Se ele perguntar, é uma alternativa legítima. A trilha fica no Multipass porque a 11.2 usa a mesma ferramenta para a VPS. Não transforme a comparação em escolha de ferramenta: o que importa é o que entra na caixa.

**marco `rede-interna`**

- **Docker, *docker network create*, seção "Network internal mode (--internal)"** — Docker Docs, sem data · ~1 min de leitura (a seção)
  https://docs.docker.com/reference/cli/docker/network/create/#internal
  O que `--internal` faz em três frases: sem rota padrão, regras que descartam tráfego de e para outras redes, e a ressalva de que o gateway continua alcançável e o host fala com o contêiner direto.

- **Docker, *Port publishing and mapping*, seção "Setting the default bind address for containers"** — Docker Docs, sem data · ~5 min de leitura
  https://docs.docker.com/engine/network/port-publishing/#setting-the-default-bind-address-for-containers
  Porta publicada sem endereço vai para todas as interfaces, `0.0.0.0` e `::`, "potencialmente" disponível para o mundo. A seção "Gateway modes", na mesma página, traz o modo `isolated`, que tira do contêiner até o acesso ao gateway.

- **Docker, *Packet filtering and firewalls*, seção "Docker and ufw"** — Docker Docs, sem data · ~2 min de leitura (a seção)
  https://docs.docker.com/engine/network/packet-filtering-firewalls/#docker-and-ufw
  O tráfego de porta publicada é desviado antes das regras do ufw. "Liguei o firewall" não protege o que o Docker publicou.

Cite o modo `isolated` como existente, sem mandar usar: a oficina não precisa dele, porque nada na VM escuta em `0.0.0.0` além do que o próprio Docker publica no IP da VM. Ele volta a fazer sentido quando o aluno rodar serviços próprios na caixa.

**marco `navegador-de-lab`**

- **PortSwigger, *Burp's browser*** — Burp Suite Documentation, sem data · ~3 min de leitura
  https://portswigger.net/burp/documentation/desktop/tools/burps-browser
  O navegador embutido vem pré-configurado para o Burp, inclusive para HTTPS, sem configuração adicional; usar outro navegador exige os passos que esta trilha evita.

- **PortSwigger, *Burp Suite Community Edition*** — portswigger.net, página de download
  https://portswigger.net/burp/communitydownload
  A edição gratuita que a trilha usa do 0.2 ao fim; o navegador embutido está nela.

O Burp Community só trabalha com projeto temporário, em memória, que some ao fechar; projeto em disco é da edição Professional. Por isso a aula fala em print, exportação e cópia, e não em "arquivo do Burp".

**marco `agente-contido`**

- **Anthropic, *Bash sandboxing reference*, seção "What runs outside the sandbox"** — Claude Code Docs, sem data · ~4 min de leitura (a seção e a tabela do começo da página)
  https://code.claude.com/docs/en/sandbox-reference#what-runs-outside-the-sandbox
  O que o sandbox cerca (comandos de shell e os programas que eles iniciam) e o que fica fora: Read, Edit, WebFetch, hooks, servidores MCP locais. A tabela "Default access for sandboxed commands", no começo da página, dá os padrões: escrita na pasta de trabalho e numa pasta temporária, leitura de quase tudo, e a lista de domínios permitidos começa vazia.

- **Anthropic, *Troubleshoot Bash sandboxing*, seção "Add an AppArmor profile for bubblewrap"** — Claude Code Docs, sem data · ~2 min de leitura (a seção)
  https://code.claude.com/docs/en/sandbox-troubleshooting#add-an-apparmor-profile-for-bubblewrap
  O passo que o Ubuntu da VM pode exigir para o sandbox subir: o perfil do AppArmor para o `bwrap`. É a página que o roteiro manda abrir se o `/sandbox` acusar a restrição.

- **Anthropic, *Set up Bash sandboxing*, seção "Run a program outside the sandbox"** — Claude Code Docs, sem data · ~2 min de leitura (a seção)
  https://code.claude.com/docs/en/sandbox-setup#run-commands-outside-the-sandbox-with-excludedcommands
  O `excludedCommands`, com o aviso que importa: o comando excluído roda sem nenhum limite do sandbox, e o Claude pode editar o arquivo do Compose antes de rodá-lo. A mesma página explica a aba Dependencies e o teste do `curl --noproxy` que o roteiro usa.

- **Anthropic, *Configure permissions*, seção "Read and Edit"** — Claude Code Docs, sem data · ~5 min de leitura
  https://code.claude.com/docs/en/permissions#read-and-edit
  Por que o roteiro usa `Read(//**/.env)`: sem prefixo, o padrão só vale abaixo da pasta da sessão; `~/` ancora no home e `//` na raiz. A regra também vale para comandos que o Claude Code reconhece, como `cat`, `head` e `sed`, e não para um script que abre o arquivo sozinho: esse fica com o sandbox, e é por ele que a regra se repete com `~/` (item seguinte). Na mesma página, "Settings precedence" diz que um deny do usuário vence um allow de projeto.

- **Anthropic, *All settings*, seção "Where wildcards work in sandbox paths"** — Claude Code Docs, sem data · ~2 min de leitura (a seção)
  https://code.claude.com/docs/en/settings-reference#where-wildcards-work-in-sandbox-paths
  Por que existem as duas formas da regra do `.env`: no Linux, um curinga no meio do caminho só funciona depois do nome da primeira pasta. `/**/*.pem` não cobre nada; um caminho com `~/` começa por `/home/ubuntu`, e ali o curinga vale.

As duas formas foram testadas em 13/12/2026 num contêiner Linux, com o pacote `@anthropic-ai/sandbox-runtime`, o sandbox da Anthropic em separado: com `/**/.env` na lista de leitura proibida, o `node` do bloco 9 leu o arquivo; com `~/**/.env`, deu `EACCES: permission denied`. Dentro do Claude Code da VM, quem confere é o próprio bloco 9.

Que um repositório pode afrouxar o sandbox pelo `.claude/settings.json` dele está em *Require Bash sandboxing for your organization*: https://code.claude.com/docs/en/sandbox-admin-config#repository-settings-under-an-admin-required-sandbox. Travar isso é configuração gerenciada, assunto da 10.2.

A visão geral (`/sandboxing`) diz com todas as letras que o sandbox de Bash não é uma fronteira de segurança e manda usar contêiner ou VM para limitar o próprio Claude Code: é o argumento da caixa, dito por quem fez a ferramenta. O `docker` falha dentro do sandbox, e a página de problemas sugere tirá-lo com `excludedCommands`. Não configure isso na 0.2: deixe o pedido "unsandboxed" aparecer e ser decidido por ele, e guarde a discussão para a 10.2.

## Caso real

- **Microsoft Defender Experts e Microsoft Defender Security Research Team, *Contagious Interview: Malware delivered through fake developer job interviews*** — Microsoft Security Blog, 11/03/2026 · ~10 min de leitura
  https://www.microsoft.com/en-us/security/blog/2026/03/11/contagious-interview-malware-delivered-through-fake-developer-job-interviews/
  A campanha contada por quem a acompanha: ativa desde pelo menos dezembro de 2022, recrutadores falsos de empresas de cripto e de IA, o pacote npm do "teste", a variante que roda pela tarefa do VS Code depois de confiar no autor, e o que os programas da campanha coletam (`.env`, carteiras, cofres de senha, chaves).

O site da Microsoft devolve 403 ao `curl`, porque barra cliente automatizado; a página abre no navegador, e o conteúdo foi conferido em 13/12/2026. A campanha usa mais de um programa, então não atribua tudo ao OtterCookie: o post liga a ele as chaves criptográficas e os arquivos de ambiente, e as frases de carteira e os cofres de senha a outro componente.

Conte só o que serve à caixa: o teste técnico é código de estranho, e o que ele leva depende do que está na máquina. O post diz que o OtterCookie verifica se está numa VM; use isso para mostrar que a VM não precisa enganar ninguém, precisa estar vazia. Gatilhos, inspeção e as outras famílias de malware são da 10.3.

## Sugeridas

**marco `a-caixa`**

- **PowerCert Animated Videos, *Virtual Machines vs Containers*** — YouTube, dez/2022 · 9 min, com animação
  https://www.youtube.com/watch?v=eyNBf1sqdBQ&hl=en&persist_hl=1
  Para quem nunca separou as duas coisas: o que é uma máquina virtual, o que é um contêiner e o que cada um divide com o computador de fora.

Ofereça este se ele travar na diferença entre VM e contêiner, ou enquanto o bloco 1 do laboratório baixa a imagem. É em inglês; quem preferir texto em português fica com a explicação da aula.

**marco `localhost-nao-e-fronteira`**

- **Feross Aboukhadijeh, *Web Security - Lecture 18 - Local HTTP server security*, Stanford CS253** — YouTube, canal do professor, curso de 2019, publicado em mar/2020 · 1 h 21 min
  https://www.youtube.com/watch?v=wLgcb4jZwGM&hl=en&persist_hl=1
  A aula inteira sobre servidores HTTP locais como porta de entrada pelo navegador, com casos reais de ferramentas que escutavam em localhost.

É material longo: um só, no fechamento, como mergulho opcional para quem quiser ver o problema da 0.2 por inteiro antes da 10.3, que usa esta aula e a seguinte (DNS rebinding) de verdade. Não há corte conferido; não proponha trecho com minuto.
