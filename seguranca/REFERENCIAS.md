# Referências da trilha

Tudo aqui é opcional. A aula se sustenta sozinha: isto é para quem quer ir além, na hora ou depois. Você também pode pedir ao Claude, na sala: `/referencias`.

As **sugeridas** são o que o tutor oferece abrir ao lado durante a aula, cada uma no seu momento; se você for ver só uma coisa de uma aula, é uma delas. As **citadas** são a fonte do que foi dito na aula.

> Arquivo gerado por `node .claude/scripts/trilha.js dev referencias`. Para mudar algo, edite o `referencias.md` da aula e gere de novo.

## Módulo 0

### 0.1 Como funciona a trilha

**Citadas na aula**

- **Anthropic, *Models, usage, and limits in Claude Code*** — Central de Ajuda do Claude · ~10 min de leitura
  https://support.claude.com/en/articles/14552983-models-usage-and-limits-in-claude-code
  Em que modelo cada janela está, como trocar, e o que fazer quando o limite do plano bate.

- **Anthropic, *Interactive mode*, seção "Wait for a usage limit to reset"** — Claude Code Docs, sem data · ~3 min de leitura (a seção)
  https://code.claude.com/docs/en/interactive-mode#wait-for-a-usage-limit-to-reset
  O que acontece quando o limite bate no meio de uma tarefa: o Claude Code espera na sessão aberta e continua sozinho depois da renovação.

- **Anthropic, *Commands*** — Claude Code Docs, sem data · consulta
  https://code.claude.com/docs/en/commands
  A lista oficial dos comandos. É aqui que se confere se um comando visto num vídeo antigo ainda existe.

- **PortSwigger, *Mystery lab challenge*** — Web Security Academy, sem data · consulta
  https://portswigger.net/web-security/mystery-lab-challenge
  A prática às cegas numa plataforma que autoriza o ataque: um laboratório sorteado, com título e descrição escondidos, para treinar reconhecimento e análise.

- **OWASP, *Juice Shop*** — repositório no GitHub, licença MIT · consulta
  https://github.com/juice-shop/juice-shop
  O tipo de alvo que a trilha usa: uma aplicação web insegura de propósito, que roda na máquina de quem estuda. É o primeiro alvo que sobe na oficina, na 0.2.

### 0.2 A oficina: uma caixa sem as suas credenciais

**Sugerida**

- **PowerCert Animated Videos, *Virtual Machines vs Containers*** — YouTube, dez/2022 · 9 min, com animação
  https://www.youtube.com/watch?v=eyNBf1sqdBQ&hl=en&persist_hl=1
  Para quem nunca separou as duas coisas: o que é uma máquina virtual, o que é um contêiner e o que cada um divide com o computador de fora.

- **Feross Aboukhadijeh, *Web Security - Lecture 18 - Local HTTP server security*, Stanford CS253** — YouTube, canal do professor, curso de 2019, publicado em mar/2020 · 1 h 21 min
  https://www.youtube.com/watch?v=wLgcb4jZwGM&hl=en&persist_hl=1
  A aula inteira sobre servidores HTTP locais como porta de entrada pelo navegador, com casos reais de ferramentas que escutavam em localhost.

**Citadas na aula**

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

- **Docker, *docker network create*, seção "Network internal mode (--internal)"** — Docker Docs, sem data · ~1 min de leitura (a seção)
  https://docs.docker.com/reference/cli/docker/network/create/#internal
  O que `--internal` faz em três frases: sem rota padrão, regras que descartam tráfego de e para outras redes, e a ressalva de que o gateway continua alcançável e o host fala com o contêiner direto.

- **Docker, *Port publishing and mapping*, seção "Setting the default bind address for containers"** — Docker Docs, sem data · ~5 min de leitura
  https://docs.docker.com/engine/network/port-publishing/#setting-the-default-bind-address-for-containers
  Porta publicada sem endereço vai para todas as interfaces, `0.0.0.0` e `::`, "potencialmente" disponível para o mundo. A seção "Gateway modes", na mesma página, traz o modo `isolated`, que tira do contêiner até o acesso ao gateway.

- **Docker, *Packet filtering and firewalls*, seção "Docker and ufw"** — Docker Docs, sem data · ~2 min de leitura (a seção)
  https://docs.docker.com/engine/network/packet-filtering-firewalls/#docker-and-ufw
  O tráfego de porta publicada é desviado antes das regras do ufw. "Liguei o firewall" não protege o que o Docker publicou.

- **PortSwigger, *Burp's browser*** — Burp Suite Documentation, sem data · ~3 min de leitura
  https://portswigger.net/burp/documentation/desktop/tools/burps-browser
  O navegador embutido vem pré-configurado para o Burp, inclusive para HTTPS, sem configuração adicional; usar outro navegador exige os passos que esta trilha evita.

- **PortSwigger, *Burp Suite Community Edition*** — portswigger.net, página de download
  https://portswigger.net/burp/communitydownload
  A edição gratuita que a trilha usa do 0.2 ao fim; o navegador embutido está nela.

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

## Módulo 1

### 1.1 Pensar como atacante

**Sugerida**

- **Bruce Schneier, *The Security Mindset*** — schneier.com, mar/2008 · ~5 min de leitura (só o texto; os comentários são longos)
  https://www.schneier.com/blog/archives/2008/03/the_security_mi_1.html
  A fonte da história do carro que abre a aula e a melhor leitura para quem nunca estudou segurança: sem termo técnico, com exemplos do dia a dia, mostra a pergunta que a aula inteira treina.

- **MIT 6.566, aula 1 "Introduction", Nickolai Zeldovich** — YouTube, primavera de 2026 · 1:27:00
  https://www.youtube.com/watch?v=-Z-Z_lmA7nE&hl=en&persist_hl=1
  A aula inteira que inspira esta: objetivo, modelo de ameaça, implementação e os casos de "o que dá errado". É o longo do fechamento, para a semana; como as notas, começa pela organização do curso, que pode ser pulada.

- **MIT 6.858, *1. Introduction, Threat Models* (OpenCourseWare)** — YouTube, MIT OCW, curso de 2014 (vídeo publicado em 2015) · 1:17:13
  https://www.youtube.com/watch?v=GqmQg-cszw4&hl=en&persist_hl=1
  Versão antiga da mesma aula, com licença aberta (CC BY-NC-SA) e legendas; alternativa para quem prefere a edição do OCW.

**Citadas na aula**

- **MIT 6.566, *Introduction* (notas da aula 1), Nickolai Zeldovich** — MIT, primavera de 2026 · ~15 min de leitura (texto puro)
  https://css.csail.mit.edu/6.566/2026/lec/l01-intro.txt
  O MIT separa objetivo, modelo de ameaça e implementação, e divide a implementação em política (as regras de uma camada) e mecanismo. É também a fonte da frase que abre a aula: a parte positiva é um caminho que funciona; a negativa é nenhum caminho para quem não deve. Os exemplos (passagem executiva, Mat Honan, padrões inseguros) estão nas seções "What goes wrong" #1 a #4.

- **Ross Anderson, *Security Engineering*, 3ª ed., cap. 2 "Who is the Opponent?"** — Universidade de Cambridge, 2020 · capítulo longo (PDF gratuito do autor)
  https://www.cl.cam.ac.uk/archive/rja14/Papers/SEv3-ch02.pdf
  O clássico sobre quem ataca e por quê: espiões, criminosos (inclusive o ataque interno), geeks e o "pântano" do abuso e do assédio, cada um com motivação, capacidade e custo diferentes. Dá ao aluno o hábito de nomear o atacante antes de discutir a defesa.

- **Wiz Research e Irregular, *AI Agents vs Humans: Who Wins at Web Hacking in 2026?*** — wiz.io, 29/01/2026 · ~12 min de leitura
  https://www.wiz.io/blog/ai-agents-vs-humans-who-wins-at-web-hacking-in-2026
  O custo do ataque com agentes, medido: nove de dez desafios resolvidos, de menos de 1 a 10 dólares por sucesso, e custo de 2 a 2,5 vezes maior quando o agente precisa achar o alvo sozinho. Os modelos testados são de 2025; o texto avisa que os seguintes foram além.

- **Supabase Docs, *API keys*** — supabase.com · ~6 min de leitura
  https://supabase.com/docs/guides/getting-started/api-keys
  A imagem do saguão e da chave mestra, o que cada chave alcança e o aviso de aposentadoria de `anon` e `service_role` no início de 2027.

- **Matt Palmer, *Statement on CVE-2025-48757*** — mattpalmer.io, mai/2025 · ~6 min de leitura
  https://mattpalmer.io/posts/2025/05/statement-on-CVE-2025-48757/
  O caso Lovable pelo pesquisador: 303 endpoints em 170 dos 1.645 projetos varridos com RLS insuficiente, e dados pessoais e chaves de API legíveis com a chave pública do front.

- **Simon Willison, *Supabase MCP can leak your entire SQL database*** — simonwillison.net, jul/2025 · ~3 min de leitura
  https://simonwillison.net/2025/Jul/6/supabase-mcp-lethal-trifecta/
  A terceira ideia em uma página: o agente com `service_role`, que ignora RLS, lê um ticket com instruções e copia a tabela de tokens para onde o atacante vê. É um cenário demonstrado pela General Analysis, não um incidente: diga assim.

- **Simon Willison, *Official statement from Tea on their data leak*** — simonwillison.net, jul/2025 · ~3 min de leitura
  https://simonwillison.net/2025/Jul/26/official-statement-from-tea/
  A nota da empresa com os números (cerca de 72 mil imagens, 13 mil selfies e documentos) e a avaliação do Willison: como o problema vem de código anterior a fevereiro de 2024, não dá para culpar o vibe coding. É a leitura dele, não uma perícia; cite assim. A atualização de 28/07 no fim do texto registra a segunda falha, das mensagens.

- **Cyber Safety Review Board, *Review of the Summer 2023 Microsoft Exchange Online Intrusion*** — CISA/DHS, 20/03/2024 (publicado em 02/04/2024) · 34 páginas; comece pelo sumário executivo
  https://www.cisa.gov/sites/default/files/2025-03/CSRBReviewOfTheSummer2023MEOIntrusion508.pdf
  O modelo de análise de causa: a chave de consumidor de 2016 que devia ter saído em 2021, a validação que aceitava chave de consumidor para e-mail corporativo, a rotação parada sem alerta, a detecção feita pelo cliente. O sumário executivo numera sete razões para a conclusão; a aula usa a 1 (a cascata de erros evitáveis) e a 2 (a Microsoft não detectou sozinha, dependeu do cliente).

### 1.2 Princípios de projeto seguro

**Sugerida**

- **Fireship, *Next.js rocked by critical 9.1 level exploit...*** — YouTube, mar/2025 · 3:49 (recorte: até cerca de 2:10)
  https://www.youtube.com/watch?v=AaCnBOqyvIM&hl=en&persist_hl=1
  O caso da aula em poucos minutos: o que é um middleware e como um cabeçalho fazia o servidor pular o porteiro. Vale logo depois do caso real.

- **Professor Messer, *Race Conditions*** — YouTube, curso CompTIA Security+ SY0-701 · 4:58
  https://www.youtube.com/watch?v=MKptc1lPSw8&hl=en&persist_hl=1
  Duas transferências ao mesmo tempo, com os saldos na tela passo a passo. É a explicação mais calma do marco `toctou` para quem nunca viu o assunto.

- **Adam Shostack, *The Security Principles of Saltzer and Schroeder*** — shostack.org, textos de 2005 reunidos, com introdução recente · ~20 min de leitura
  https://shostack.org/blog/the-security-principles-of-saltzer-and-schroeder/
  Os oito princípios de 1975 explicados com cenas de Star Wars, um por seção: a versão divertida do artigo original. Dá para ler só um princípio.

- **MIT 6.566, aula 5 "Privilege separation", Nickolai Zeldovich** — YouTube, primavera de 2026 · 1:29:10
  https://www.youtube.com/watch?v=ABHyM2gJ5Bw&hl=en&persist_hl=1
  O caso OpenSSH inteiro: por que o código que lê a rede roda sem privilégio, como o monitor conversa com ele e como escolher o plano de separação. É o longo da semana, e a base do que a trilha faz com agentes no M9 e no M10.

- **MIT 6.566, notas da aula 5 (*Privilege separation in OpenSSH*)** — MIT, 2026 · ~12 min de leitura (texto puro)
  https://css.csail.mit.edu/6.566/2026/lec/l06-openssh.txt
  A versão em texto da mesma aula, para quem prefere ler; a lista de "planos de separação" (por tipo de dado, por usuário, por exposição a ataque) cabe inteira no sistema dele.

**Citadas na aula**

- **Berkeley CS161, *Security Principles*** — textbook.cs161.org, CC BY-SA 4.0 · ~20 min de leitura (o capítulo inteiro)
  https://textbook.cs161.org/principles/principles.html
  A melhor leitura curta da aula: um princípio por seção, cada um com um exemplo do mundo físico. A seção 1.6 tem a frase do marco (menor privilégio não reduz a chance da falha, reduz o custo esperado dela); a 1.5 é defesa em profundidade; a 1.7, as duas chaves; a 1.13, TOCTTOU.

- **Supabase Docs, *API keys*** — supabase.com · ~6 min de leitura
  https://supabase.com/docs/guides/getting-started/api-keys
  A documentação oficial dizendo as duas coisas da aula: a chave publicável pode ir ao navegador porque a RLS decide o que ela alcança, e a chave secreta ignora toda política de RLS e nunca sai do servidor. Recomenda também uma chave secreta por componente.

- **Next.js Docs, *How to think about data security in Next.js* — seção "Authentication and authorization"** — nextjs.org · ~4 min de leitura (a seção)
  https://nextjs.org/docs/app/guides/data-security#authentication-and-authorization
  Server action é alcançável por POST direto, e a checagem da página não se estende às actions dentro dela; o exemplo mostra o `auth()` repetido dentro da action e a checagem de posse do recurso (autorização, não só autenticação).

- **Saltzer e Schroeder, *The Protection of Information in Computer Systems* — seção "Design Principles"** — MIT (texto do artigo de 1975) · ~10 min de leitura (a seção)
  https://web.mit.edu/Saltzer/www/publications/protection/Basic.html
  A fonte dos oito princípios, com as definições originais: "todo acesso a todo objeto deve ser checado" e "decidir com base em permissão, não em exclusão". Os dois princípios extras (fator de trabalho e registro de comprometimento) antecipam a 1.1 e o M13.

- **OWASP Top 10:2025, *A10 Tratamento Incorreto de Condições Excepcionais*** — top10.owasp.org, 2025, em português · ~8 min de leitura
  https://top10.owasp.org/2025/pt-BR/A10_2025-Mishandling_of_Exceptional_Conditions/
  A categoria nova da lista: falhar aberto é a CWE-636 mapeada nela, e o cenário da transferência interrompida no meio mostra por que o atacante provoca o erro de propósito.

- **OWASP Proactive Controls 2024, *C5: Secure By Default Configurations*** — top10proactive.owasp.org, 2024 · ~4 min de leitura
  https://top10proactive.owasp.org/the-top-10/c5-secure-by-default/
  O padrão seguro como lista prática para quem constrói: acesso negado por padrão e liberado por lista do que pode.

- **Next.js Docs, *proxy.js* — seção "Execution order"** — nextjs.org · ~3 min de leitura (a seção)
  https://nextjs.org/docs/app/api-reference/file-conventions/proxy#execution-order
  A própria documentação avisando que uma mudança de `matcher`, ou uma server action que muda de rota, tira a cobertura do proxy sem aviso, e que a autorização tem de ser verificada dentro de cada server action.

### 1.3 Modelagem de ameaças

**Sugerida**

- **Adam Shostack, *The Four Question Framework For Threat Modeling*** — YouTube, jun/2021 · 0:59
  https://www.youtube.com/watch?v=Yt0PhyEdZXU&hl=en&persist_hl=1
  As quatro perguntas em um minuto, com a frase que tira o medo do assunto: se você faz essas quatro perguntas, já está modelando ameaças. Marco `quatro-perguntas`.

- **Adam Shostack, *Data Flow diagrams in Threat Modeling*** — YouTube, ago/2021 · 2:09
  https://www.youtube.com/watch?v=0FoesyawfPU&hl=en&persist_hl=1
  As quatro peças do desenho e a fronteira de confiança, com o símbolo de cada uma e um diagrama pronto no fim. Marcos `dfd` e `fronteiras`; é o melhor dos três para ver antes do laboratório.

- **Adam Shostack, *Introducing STRIDE for threat modeling*** — YouTube, jan/2022 · 1:34
  https://www.youtube.com/watch?v=iGkX06sVFFM&hl=en&persist_hl=1
  Por que usar uma lista fixa em vez de depender da inspiração do dia, e as seis letras. Marco `stride`.

- **Adam Shostack, *Threat Modeling and The Four Question Framework*** — YouTube, CyberRisk TV, nov/2025 · 17:19
  https://www.youtube.com/watch?v=-OBgxD_Zhdw&hl=en&persist_hl=1
  Entrevista gravada na OWASP Global AppSec 2025: o autor das quatro perguntas conta como a modelagem evoluiu até elas e como fica com sistemas de IA. É o longo da semana, ou o que se vê antes do laboratório.

- **Netsec Explained, *STRIDE Threat Modeling for Beginners — In 20 Minutes*** — YouTube, out/2023 · 21:49
  https://www.youtube.com/watch?v=rEnJYNkUde0&hl=en&persist_hl=1
  Um modelo feito do zero, com diagrama e STRIDE, por quem fazia consultoria e bug bounty; a descrição traz um modelo completo de aplicação com LLM como exemplo. Alternativa ao anterior para quem aprende vendo o diagrama crescer. Um dos dois por semana, não os dois.

**Citadas na aula**

- **Threat Modeling Manifesto** — Braiterman, Shostack, Tarandach, Wuyts e outros, 2020 · ~5 min de leitura
  https://www.threatmodelingmanifesto.org/
  A definição, as quatro perguntas e os cinco valores ("fazer modelagem em vez de falar sobre ela", "refinamento contínuo em vez de entrega única"). Curto o bastante para ler colado ao marco.

- **Adam Shostack, *Understanding the Four-Question Framework for Threat Modeling*** — Shostack + Associates, white paper nº 5, nov/2024 · 8 páginas
  https://shostack.org/files/papers/The_Four_Question_Framework.pdf
  O porquê de cada palavra das perguntas: "em que estamos trabalhando" e não "o que estamos construindo", "nós" e não "vocês". As páginas 2 e 3 bastam.

- **OWASP Cheat Sheet Series, *Threat Modeling Cheat Sheet*** — OWASP, CC BY-SA 4.0 · ~15 min de leitura
  https://cheatsheetseries.owasp.org/cheatsheets/Threat_Modeling_Cheat_Sheet.html
  O roteiro prático da aula inteira: o DFD com processos, depósitos, fluxos, entidades externas e fronteiras; a tabela STRIDE com a propriedade violada; as quatro respostas (mitigar, eliminar, transferir, aceitar); e a lista de perguntas da revisão final.

- **OWASP ASVS 5.0, capítulo V13 (Configuration)** — OWASP, 2025 · consulta, só o item 13.1.1
  https://github.com/OWASP/ASVS/blob/v5.0.0/5.0/en/0x22-V13-Configuration.md
  O requisito de nível 2 que pede a documentação de todas as comunicações da aplicação, inclusive os destinos que o usuário pode informar. É o DFD da aula, pedido como norma.

- **Supabase Docs, *API keys*** — Supabase · ~5 min de leitura
  https://supabase.com/docs/guides/getting-started/api-keys
  O que cada chave alcança: a publicável obedece à RLS, a secreta passa por cima dela. É a fonte de "o poder muda" na seta da função para o banco.

- **Cyber Safety Review Board, *Review of the Summer 2023 Microsoft Exchange Online Intrusion*** — CISA/DHS, mar/2024 · consulta
  https://www.cisa.gov/sites/default/files/2025-03/CSRBReviewOfTheSummer2023MEOIntrusion508.pdf
  O caso da 1.1, agora como fronteira que ninguém modelou: chaves de conta pessoal e corporativa publicadas num endereço comum. Só para citar; a leitura está indicada na 1.1.

- **Larry Osterman, *Threat Modeling Again, STRIDE per Element*** — blog da Microsoft (arquivo), set/2007 · ~5 min de leitura
  https://learn.microsoft.com/en-us/archive/blogs/larryosterman/threat-modeling-again-stride-per-element
  A origem do STRIDE por elemento contada por quem o usava: todo fluxo tem ameaças T, I e D; um diagrama minúsculo gera ao menos 18 ameaças, e a maioria não importa. O valor está na análise de cada uma.

- **Microsoft Learn, *Threats — Microsoft Threat Modeling Tool*** — Microsoft, texto de 2017 · ~4 min de leitura
  https://learn.microsoft.com/en-us/azure/security/develop/threat-modeling-tool-threats
  As seis categorias com definição e exemplo cada; bom para quem trava em diferenciar repúdio de adulteração.

- **Adam Shostack, *Threat Modeling: Designing for Security*, apêndice B "Threat Trees"** — Wiley, 2014 (capítulo liberado pelo autor) · 50 páginas, consulta
  https://shostack.org/files/tmbookchapters/AppendixB-ThreatTrees-web.pdf
  Quinze árvores prontas, uma para cada letra do STRIDE em cada tipo de elemento, com a mitigação de cada nó; a tabela B-0, na página 431 do livro, é a fonte da tabela de letras por elemento do `material.md`. Serve de modelo para a árvore do laboratório.

### 1.4 Ética, lei e as regras do laboratório

**Sugerida**

- **LiveOverflow, *Security.txt - My Awesome Invention for Security Researchers*** — YouTube, 01/04/2020 · 3:55
  https://www.youtube.com/watch?v=f-FbcobQQb8&hl=en&persist_hl=1
  O que é o `security.txt`, onde fica e que problema resolve, em quatro minutos e com humor. É de 1º de abril: ele finge ter inventado o padrão, que é do EdOverflow. Na época ainda não era RFC; hoje é a 9116. Cabe colado ao marco `divulgacao`.

- **LiveOverflow, *The Secret step-by-step Guide to learn Hacking*** — YouTube, abr/2018 · 14:42
  https://www.youtube.com/watch?v=2TofunAI6fU&hl=en&persist_hl=1
  O título é provocação de propósito: não existe guia passo a passo, e o caminho é seguir a curiosidade em lugares feitos para isso (wargames, desafios de exploração, criptografia), que a descrição do vídeo lista. É de 2018; o método vale, os sites citados podem ter mudado. É o longo da semana.

- **LiveOverflow, *How To Learn Hacking With CTFs*** — YouTube, dez/2019 · 7:44
  https://www.youtube.com/watch?v=Lus7aNf2xDg&hl=en&persist_hl=1
  CTF como estudo, não como competição: achar um evento no CTFtime, duas horas focadas com anotações, e transformar o desafio que não saiu em aula lendo o write-up depois. Cabe colado ao marco `onde-treinar`.

**Citadas na aula**

- **Código Penal (Decreto-Lei 2.848/1940), texto compilado — arts. 154-A e 154-B** — Planalto · ~5 min de leitura (os dois artigos)
  https://www.planalto.gov.br/ccivil_03/decreto-lei/del2848compilado.htm
  A redação em vigor, com a marca de cada parágrafo dizendo que lei o criou ou alterou. É a fonte da aula: o caput sem a antiga exigência de "violação de mecanismo de segurança", as duas finalidades (mexer em dado sem autorização; instalar vulnerabilidade para vantagem ilícita), as penas e a regra da representação.

- **Lei 12.737/2012** — Planalto, 30/11/2012 · ~3 min de leitura
  https://www.planalto.gov.br/ccivil_03/_ato2011-2014/2012/lei/l12737.htm
  O texto original que criou o crime, com o "mediante violação indevida de mecanismo de segurança" que caiu depois. Bom para mostrar a mudança lado a lado.

- **Lei 14.155/2021** — Planalto, 27/05/2021 · ~3 min de leitura
  https://www.planalto.gov.br/ccivil_03/_ato2019-2022/2021/lei/l14155.htm
  A alteração de 2021: caput reescrito, pena de reclusão de 1 a 4 anos e o aumento de um terço a dois terços por prejuízo econômico.

- **Lei 15.397/2026** — Planalto · consulta, só a parte do art. 266
  https://www.planalto.gov.br/ccivil_03/_ato2023-2026/2026/lei/L15397.htm
  Aumentou a pena de quem interrompe serviço telemático ou de informação de utilidade pública para reclusão de 2 a 4 anos. Não mexeu no art. 154-A.

- **Supabase Docs, *Security testing of your Supabase projects*** — Supabase, atualizado em nov/2026 · ~3 min de leitura
  https://supabase.com/docs/guides/security/security-testing
  O que o cliente do Supabase pode testar sem pedir antes (os serviços do próprio projeto) e o que é proibido (negação de serviço, enxurrada de pedidos, projeto de outro cliente). Bom modelo de escopo bem escrito.

- **Vercel, *Penetration testing on Vercel*** — Vercel Knowledge Base, nov/2025 · 2 min de leitura
  https://vercel.com/kb/guide/penetration-testing-on-vercel
  Teste do próprio app só nos planos Pro e Enterprise, nunca no Hobby; volume alto só no Enterprise e com aviso antes; a plataforma em si, nunca. Lembra também de pedir o consentimento dos outros fornecedores.

- **RFC 9116, *A File Format to Aid in Security Vulnerability Disclosure*** — IETF, abr/2022 · ~15 min de leitura (as seções 2 e 3)
  https://www.rfc-editor.org/rfc/rfc9116.html
  O padrão do `security.txt`: onde fica, por que só HTTPS, os campos obrigatórios (`Contact` e `Expires`) e os opcionais. A seção 5.5 é a que diz que o arquivo não dá permissão para testar. É informativa, não obrigatória por lei, e virou o lugar onde pesquisador procura o contato.

- **securitytxt.org** — projeto do `security.txt` · ~2 min
  https://securitytxt.org/
  Gerador do arquivo: preenche os campos e baixa pronto. Para o padrão "meus produtos têm `security.txt`", é o caminho mais curto.

- **CERT/CC, *The CERT Guide to Coordinated Vulnerability Disclosure*** — Carnegie Mellon, SEI · consulta
  https://certcc.github.io/CERT-Guide-to-CVD/
  O guia de referência da divulgação coordenada: papéis (quem acha, quem corrige, quem coordena), fases e por que se dá prazo antes de publicar. É longo; serve para quem vai receber relatórios no próprio produto.

- **PortSwigger, *Web Security Academy*** — PortSwigger · página de entrada, ~2 min
  https://portswigger.net/web-security
  A plataforma gratuita que a trilha usa a partir do M2: laboratórios montados para serem atacados. É nesta página que está a frase citada na aula, "in a safe and legal manner".

- **flAWS** — Scott Piper · página inicial, ~1 min
  http://flaws.cloud/
  O escopo citado na aula está na página inicial: uma conta da AWS, e os desafios são subdomínios de `flaws.cloud`. Responde só em http, sem https; o navegador pode avisar. Os níveis são da 11.1; hoje é só para ler o escopo.

- **OWASP Juice Shop** — OWASP · página do projeto
  https://owasp.org/www-project-juice-shop/
  O app vulnerável de propósito que a oficina já sobe desde a 0.2. Roda na máquina dele, então quem autoriza é ele.

- **OWASP FinBot CTF** — OWASP GenAI Security Project · repositório
  https://github.com/GenAI-Security-Project/finbot-ctf
  Agentes de IA feitos para serem atacados, na própria máquina ou na instância do projeto. Volta na 9.5.

- **CTFtime** — ctftime.org · calendário
  https://ctftime.org/
  Onde se acham as competições abertas, com data e regras de cada uma.

- **LGPD (Lei 13.709/2018), art. 5º** — Planalto · ~2 min de leitura (os incisos I a III)
  https://www.planalto.gov.br/ccivil_03/_ato2015-2018/2018/lei/l13709.htm
  A definição de dado pessoal (pessoa identificada ou identificável), de dado sensível e de dado anonimizado: o motivo de trocar o nome não bastar.

## Módulo 2

### 2.1 HTTP cru e o proxy de interceptação

**Sugerida**

- **MDN, *Overview of HTTP*** — developer.mozilla.org · ~10 min
  https://developer.mozilla.org/en-US/docs/Web/HTTP/Guides/Overview
  Quem fala com quem (cliente, proxies, servidor) e o fluxo de uma requisição, escrito para quem nunca parou para olhar.

- **CS50 Cybersecurity, Lecture 2 "Securing Systems", trecho sobre HTTP e quem fica no meio** — Harvard, YouTube, out/2023 · 1h17 no total, trecho de 5 min, de 2:50 a 8:00
  https://www.youtube.com/watch?v=9phdZjF8qOk&t=170s&hl=en&persist_hl=1
  David Malan explica, devagar, que HTTP é texto aberto e que uma máquina no caminho pode ler e até reescrever a página: é o que o Burp faz, de propósito, no laboratório.

- **mitmproxy, *How mitmproxy works*** — docs.mitmproxy.org · ~8 min
  https://docs.mitmproxy.org/stable/concepts/how-mitmproxy-works/
  Outro proxy, o mesmo truque, explicado passo a passo: fingir ser o servidor para o cliente e o cliente para o servidor, com certificado fabricado na hora.

- **Stanford CS253 Web Security, Lecture 02 "HTTP, Cookies, Sessions"** — Feross Aboukhadijeh, YouTube, out/2019 · 1h17
  https://www.youtube.com/watch?v=zhnQFQ2qFtA&hl=en&persist_hl=1
  A aula de HTTP de um curso de segurança web de Stanford; a segunda metade já prepara cookies e sessão, que é a 2.2.

- **PortSwigger Web Security Academy, *Learning paths*** — portswigger.net · contínuo
  https://portswigger.net/web-security/learning-paths
  O caminho de estudo com labs gratuitos que a trilha usa a partir daqui; ele cria a conta agora para ter na 2.3.

**Citadas na aula**

- **MDN, *HTTP messages*** — developer.mozilla.org · ~10 min
  https://developer.mozilla.org/en-US/docs/Web/HTTP/Guides/Messages
  A anatomia de requisição e resposta com exemplos anotados: primeira linha, cabeçalhos, linha vazia e corpo, na ordem em que a aula os mostra.

- **IETF, RFC 9110, *HTTP Semantics*, seção 9.2 "Common Method Properties"** — rfc-editor.org, jun/2022 · ~5 min a seção
  https://www.rfc-editor.org/rfc/rfc9110.html#name-safe-methods
  A definição de método seguro e, logo abaixo, de idempotente; e a prova de que a semântica do HTTP é definida separada da versão.

- **Supabase Docs, *Understanding API keys*, seção "Secret keys and elevated access"** — supabase.com, sem data · ~4 min a seção
  https://supabase.com/docs/guides/getting-started/api-keys#secret-keys-and-elevated-access
  A chave secreta é recusada com 401 quando o `User-Agent` parece de navegador, e a própria doc avisa que o atacante continua usando a chave por outras ferramentas: trava contra engano, não controle.

- **PortSwigger, *Burp Proxy*** — documentação do Burp Suite · ~5 min
  https://portswigger.net/burp/documentation/desktop/tools/proxy
  O que o Proxy faz e onde ficam HTTP history, Intercept e WebSockets history, que volta na 2.3.

- **PortSwigger, *Burp Repeater*** — documentação do Burp Suite · ~5 min
  https://portswigger.net/burp/documentation/desktop/tools/repeater
  A ferramenta do laboratório: editar e reenviar uma mensagem HTTP ou WebSocket quantas vezes quiser, uma aba por mensagem.

- **PortSwigger, *Installing Burp's CA certificate*** — documentação do Burp Suite · ~3 min
  https://portswigger.net/burp/documentation/desktop/external-browser-config/certificate
  Por que o Burp cria uma CA própria e o aviso que sustenta o marco: quem tiver a chave privada de uma raiz instalada pode ficar no meio das suas conexões, mesmo sem proxy em uso.

- **CISA, alerta TA15-051A, *Lenovo Superfish Adware Vulnerable to HTTPS Spoofing*** — cisa.gov, 20/02/2015 · ~3 min
  https://www.cisa.gov/news-events/alerts/2015/02/20/lenovo-superfish-adware-vulnerable-https-spoofing
  A fonte do caso real: a CA igual em todas as máquinas, a chave privada recuperável do programa e o certificado que ficava depois de desinstalar.

- **PortSwigger, *Burp's browser*** — documentação do Burp Suite · ~3 min
  https://portswigger.net/burp/documentation/desktop/tools/burps-browser
  O navegador embutido vem pré-configurado para o proxy e para HTTPS, sem configuração adicional: é por isso que a trilha não instala a CA do Burp no sistema.

- **OWASP ASVS 5.0.0, capítulo V2, requisito 2.2.2** — GitHub do OWASP, mai/2025 · ~2 min o requisito
  https://github.com/OWASP/ASVS/blob/v5.0.0/5.0/en/0x11-V2-Validation-and-Business-Logic.md
  Validação no cliente melhora a usabilidade e deve ser incentivada, mas não pode ser tratada como controle de segurança.

- **Next.js Docs, *How to think about data security*, seção "Built-in Server Actions Security features"** — nextjs.org · ~4 min a seção
  https://nextjs.org/docs/app/guides/data-security#built-in-server-actions-security-features
  A doc manda tratar toda Server Action como alcançável por POST direto e conferir autenticação e autorização dentro de cada uma.

- **cr0hn, *vulnerable-node*, Lab 06 "Price tampering at checkout"** — GitHub, 2026 · ~5 min
  https://github.com/cr0hn/vulnerable-node/blob/master/docs/labs/06-price-tamper-checkout.md
  A falha do laboratório em Express, com a correção (recalcular do catálogo) e a frase que importa: esconder o campo ou deixá-lo `readonly` não ajuda.

- **Supabase Docs, *REST API*** — supabase.com · ~5 min
  https://supabase.com/docs/guides/api
  O que o supabase-js vira por baixo: chamadas ao PostgREST em `/rest/v1/`, que qualquer cliente HTTP repete com outros filtros.

- **Anthropic, *API overview*, seção "Authentication"** — platform.claude.com · ~3 min a seção
  https://platform.claude.com/docs/en/api/overview#authentication
  Os cabeçalhos que o SDK escreve por você: a chave em `Authorization: Bearer` (o `x-api-key` ficou como alternativa antiga), a versão da API e o tipo do corpo.

- **OpenAI, *openai-node*, README** — GitHub · ~2 min o trecho sobre navegador
  https://github.com/openai/openai-node
  O SDK vem desligado no navegador para não expor a chave; ligar exige escrever `dangerouslyAllowBrowser`, e o nome já é o aviso. O SDK da Anthropic faz igual.

### 2.2 Cookies, sessão no navegador e onde mora o token

**Sugerida**

- **Philippe De Ryck, *The truth about cookies, tokens and APIs*** — LocoMocoSec, YouTube, mai/2019 · 38 min
  https://www.youtube.com/watch?v=-zD11ubPsFM&hl=en&persist_hl=1
  Um dos autores da RFC 10017 desmonta o falso dilema "cookie contra token" e mostra o que cada escolha muda contra XSS e CSRF: é a decisão de hoje, com sete anos de antecedência.

**Citadas na aula**

- **MDN, *Using HTTP cookies*** — developer.mozilla.org · ~15 min
  https://developer.mozilla.org/en-US/docs/Web/HTTP/Guides/Cookies
  O guia de referência: como o servidor grava, quando o navegador devolve e o que cada atributo restringe.

- **MDN, *Set-Cookie*, seção "Cookie prefixes"** — developer.mozilla.org · ~4 min a seção
  https://developer.mozilla.org/en-US/docs/Web/HTTP/Reference/Headers/Set-Cookie#cookie_prefixes
  As regras exatas de `__Secure-`, `__Host-` e dos novos `__Http-` e `__Host-Http-`, com exemplos de cookies que o navegador recusa.

- **IETF HTTPbis, *draft-ietf-httpbis-rfc6265bis*** — datatracker.ietf.org · referência
  https://datatracker.ietf.org/doc/draft-ietf-httpbis-rfc6265bis/
  A especificação de cookies em revisão, ainda rascunho: é onde `SameSite` e os prefixos estão definidos.

- **MDN, *Set-Cookie*, atributo `SameSite`** — developer.mozilla.org · ~3 min a seção
  https://developer.mozilla.org/en-US/docs/Web/HTTP/Reference/Headers/Set-Cookie#samesitesamesite-value
  A nota que importa: alguns navegadores usam Lax quando o atributo falta, e esse Lax deixa o cookie ir em POST se ele foi gravado há no máximo dois minutos.

- **PortSwigger Web Security Academy, *Bypassing SameSite cookie restrictions*, seção "How does SameSite work?"** — portswigger.net · ~6 min a seção
  https://portswigger.net/web-security/csrf/bypassing-samesite-restrictions#how-does-samesite-work
  Quem aplica Lax por padrão (o Chrome) e quem trata a falta como None (os outros grandes), na voz de quem ensina ataque.

- **MDN, *Third-party cookies*, seção "How do browsers handle third-party cookies?"** — developer.mozilla.org · ~3 min a seção
  https://developer.mozilla.org/en-US/docs/Web/Privacy/Guides/Third-party_cookies#how_do_browsers_handle_third-party_cookies
  Navegador por navegador: Safari e Firefox protegem por padrão (o Firefox com um pote de cookies por site), e o Chrome só bloqueia na janela anônima ou se o usuário ligar.

- **MDN, *Cookies Having Independent Partitioned State (CHIPS)*** — developer.mozilla.org · ~6 min
  https://developer.mozilla.org/en-US/docs/Web/Privacy/Guides/Third-party_cookies/Partitioned_cookies
  O atributo `Partitioned` com o exemplo do chat embutido em vários sites: um cookie por site que o embute, sempre com `Secure`.

- **web.dev, *"Same-site" and "same-origin"*** — Google · ~6 min
  https://web.dev/articles/same-site-same-origin?hl=pt-br
  A leitura mais clara para iniciante, em português: as partes do endereço desenhadas, tabelas de exemplo e a lista de sufixos públicos explicada com `github.io`.

- **PortSwigger Web Security Academy, mesma página, seção "What's the difference between a site and an origin?"** — portswigger.net · ~4 min a seção
  https://portswigger.net/web-security/csrf/bypassing-samesite-restrictions#what-s-the-difference-between-a-site-and-an-origin
  A tabela que separa origem de site com exemplos; a regra que fica: uma requisição pode ser de outra origem e do mesmo site, nunca o contrário.

- **Public Suffix List** — Mozilla e colaboradores · referência
  https://publicsuffix.org/
  A lista que define o domínio registrável; `vercel.app`, `supabase.co`, `netlify.app` e `up.railway.app` estão nela (conferido em 11/12/2026).

- **Supabase Docs, *Advanced guide* (SSR), FAQ "How do I make the cookies HttpOnly?"** — supabase.com · ~1 min a resposta
  https://supabase.com/docs/guides/auth/server-side/advanced-guide#how-do-i-make-the-cookies-httponly-
  A posição oficial: não é necessário, porque o lado do navegador precisa do refresh token. É o caminho A dito pelo fornecedor.

- **Supabase Docs, *User sessions*, FAQ sobre reuso do refresh token** — supabase.com · ~3 min a seção
  https://supabase.com/docs/guides/auth/sessions#what-is-refresh-token-reuse-detection-and-what-does-it-protect-from
  O refresh token não expira e é de uso único, com janela de 10 segundos; o reuso fora dela derruba a sessão inteira. Um pouco acima, a recomendação de 1 h para o access token.

- **OWASP ASVS 5.0.0, capítulo V3 Web Frontend Security, seção V3.3 Cookie Setup** — GitHub do OWASP, mai/2025 · ~5 min a seção
  https://github.com/OWASP/ASVS/blob/v5.0.0/5.0/en/0x12-V3-Web-Frontend-Security.md
  Os requisitos 3.3.1 (L1) a 3.3.4 (L2) que decidem qual caminho atende qual nível; o 3.5.4 está no mesmo arquivo.

- **IETF, RFC 10017, *OAuth 2.0 for Browser-Based Applications*, seção 6.1 "Backend for Frontend (BFF)"** — Parecki, De Ryck e Waite, ago/2026, BCP 212 · ~15 min a seção
  https://www.rfc-editor.org/rfc/rfc10017.html#name-backend-for-frontend-bff
  O desenho do caminho B e a lista de atributos do cookie do BFF (Secure e HttpOnly obrigatórios; Strict, `Path=/`, sem `Domain` e prefixo `__Host-Http-` recomendados).

- **OWASP, *Session Management Cheat Sheet*, seção "Renew the Session ID After Any Privilege Level Change"** — cheatsheetseries.owasp.org · ~3 min a seção
  https://cheatsheetseries.owasp.org/cheatsheets/Session_Management_Cheat_Sheet.html#renew-the-session-id-after-any-privilege-level-change
  Por que trocar o identificador no login é obrigatório contra a fixação; a mesma folha explica como um app vizinho no mesmo domínio planta o cookie.

- **Okta Security, *Unauthorized Access to Okta's Support Case Management System: Root Cause and Remediation*** — David Bradbury, sec.okta.com, 03/11/2023 · ~6 min
  https://sec.okta.com/articles/2023/11/unauthorized-access-oktas-support-case-management-system-root-cause/
  A fonte do caso real: a credencial salva no perfil pessoal do Chrome, os arquivos HAR com tokens de sessão, os 134 clientes com arquivos acessados e os 5 com sessão sequestrada.

- **Stanford CS253 Web Security, Lecture 03 "Session Attacks"** — Feross Aboukhadijeh, YouTube, out/2019 · 1h19
  https://www.youtube.com/watch?v=QuhgjXKzfI8&hl=en&persist_hl=1
  Roubo, fixação e sequestro de sessão com demonstração; anterior ao Lax por padrão do Chrome, então o que diz de `SameSite` vale com a ressalva desta aula.

### 2.3 Same-origin, CSRF, CORS e WebSocket

**Sugerida**

- **Computerphile, *Cross Site Request Forgery*** — Tom Scott, YouTube, dez/2013 · 9 min; o trecho de 2:00 a 5:00 já basta
  https://www.youtube.com/watch?v=vRBihr41JTo&t=120s&hl=en&persist_hl=1
  Um formulário de banco, um blog malicioso e papel: o ataque desenhado à mão para quem nunca ouviu falar dele.

- **PwnFunction, *Cross-Site Request Forgery (CSRF) Explained*** — YouTube, abr/2019 · 14 min
  https://www.youtube.com/watch?v=eWEgUcHPle0&hl=en&persist_hl=1
  CSRF animado, do mecanismo ao token, com a frase da aula (a requisição é permitida, a leitura não), e depois CSRF com corpo JSON, que é o requisito 3.5.2 em ação: bom para rever tudo antes do laboratório.

**Citadas na aula**

- **web.dev, *Same-origin policy*** — Mariko Kosaka, Google, 2018 · ~4 min
  https://web.dev/articles/same-origin-policy?hl=pt-br
  A versão para iniciante, em português: embutir de outra origem costuma ser permitido, ler não; com a lista de iframe, formulário, imagem e script.

- **Stanford CS253 Web Security, Lecture 04 "Cross-Site Request Forgery, Same Origin Policy"** — Feross Aboukhadijeh, YouTube, out/2019 · 1h17
  https://www.youtube.com/watch?v=0-q69vAYSwo&hl=en&persist_hl=1
  A SOP explicada como regra de leitura, com o CSRF como consequência direta, na mesma aula.

- **PortSwigger Web Security Academy, *CORS*, seção "Same-origin policy"** — portswigger.net · ~3 min a seção
  https://portswigger.net/web-security/cors#same-origin-policy
  A versão curta: a SOP limita o script de uma origem a acessar dados de outra, e o CORS é o relaxamento controlado disso.

- **IETF, RFC 6265, *HTTP State Management Mechanism*, seção 8.5 "Weak Confidentiality"** — rfc-editor.org, abr/2011 · ~1 min a seção
  https://www.rfc-editor.org/rfc/rfc6265.html#section-8.5
  A exceção da regra: cookie não é isolado por porta, e por isso a página de ataque do laboratório enxerga os cookies da loja.

- **OWASP, *Cross-Site Request Forgery Prevention Cheat Sheet*, seção "Fetch Metadata headers"** — cheatsheetseries.owasp.org · ~20 min a folha, ~5 min a seção
  https://cheatsheetseries.owasp.org/cheatsheets/Cross-Site_Request_Forgery_Prevention_Cheat_Sheet.html#fetch-metadata-headers
  As defesas em ordem (token sincronizado, double-submit assinado, Fetch Metadata, conferência de `Origin`) e como tratar `Sec-Fetch-Site` no servidor.

- **PortSwigger Web Security Academy, *Bypassing SameSite cookie restrictions*** — portswigger.net · ~15 min
  https://portswigger.net/web-security/csrf/bypassing-samesite-restrictions
  Os caminhos pelo Lax que a aula lista (GET com efeito, troca de método por `_method`, domínio irmão vulnerável), cada um com lab.

- **Next.js Docs, *How to think about data security*, seção "Allowed origins (advanced)"** — nextjs.org · ~2 min a seção
  https://nextjs.org/docs/app/guides/data-security#allowed-origins-advanced
  Server Actions só aceitam POST e comparam `Origin` com `Host` ou `X-Forwarded-Host`; a proteção é das Server Actions, não das route handlers.

- **MDN, *Cross-Origin Resource Sharing (CORS)*, seção "Simple requests"** — developer.mozilla.org · ~5 min a seção
  https://developer.mozilla.org/en-US/docs/Web/HTTP/Guides/CORS#simple_requests
  Quais requisições saem sem preflight (métodos e `Content-Type` da lista segura): é a lista do que o CORS nunca impediu de executar.

- **PortSwigger Web Security Academy, *CORS*, seção "Server-generated ACAO header from client-specified Origin header"** — portswigger.net · ~10 min até o fim das falhas
  https://portswigger.net/web-security/cors#server-generated-acao-header-from-client-specified-origin-header
  As três falhas da aula em sequência: refletir a origem, erro ao comparar a origem e a origem `null` na lista, cada uma com lab.

- **Stanford CS253 Web Security, Lecture 05 "Exceptions to the Same Origin Policy"** — Feross Aboukhadijeh, YouTube, out/2019 · 1h19
  https://www.youtube.com/watch?v=ud9cVQDte3A&hl=en&persist_hl=1
  CORS, `postMessage` e JSONP como exceções deliberadas à SOP, com o porquê de cada uma existir.

- **Chrome for Developers, *New permission prompt for Local Network Access*** — developer.chrome.com, jun/2025 · ~5 min
  https://developer.chrome.com/blog/local-network-access
  O pedido de permissão que o Chrome mostra, desde a versão 142, quando um site tenta alcançar a rede local de quem o visita.

- **PortSwigger Web Security Academy, *Cross-site WebSocket hijacking*** — portswigger.net · ~6 min
  https://portswigger.net/web-security/websockets/cross-site-websocket-hijacking
  O ataque explicado como CSRF no handshake, com a diferença que importa: a conexão é de mão dupla, então o atacante lê as respostas.

- **PortSwigger Web Security Academy, lab "Cross-site WebSocket hijacking"** — portswigger.net · ~30 min
  https://portswigger.net/web-security/websockets/cross-site-websocket-hijacking/lab
  O lab do passo 6: a página de ataque no exploit server abre o socket do chat da vítima e exfiltra o histórico.

- **OWASP ASVS 5.0.0, capítulo V4 API and Web Service, seção V4.4 WebSocket** — GitHub do OWASP, mai/2025 · ~2 min a seção
  https://github.com/OWASP/ASVS/blob/v5.0.0/5.0/en/0x13-V4-API-and-Web-Service.md
  Os quatro requisitos que são a correção: WSS, `Origin` no handshake, token dedicado e esse token obtido pela sessão HTTPS.

- **Snyk, *Gitpod remote code execution 0-day vulnerability via WebSockets*** — Elliot Ward, labs.snyk.io, 27/02/2023 · ~12 min
  https://labs.snyk.io/resources/gitpod-remote-code-execution-vulnerability-websockets/
  A fonte do caso real (CVE-2023-0957): o handshake que aceitava `Origin: evil.com`, o `SameSite` vencido por um subdomínio de `gitpod.io` e a linha do tempo da correção.

- **MDN, *Window: postMessage() method*, seção "Security concerns"** — developer.mozilla.org · ~3 min a seção
  https://developer.mozilla.org/en-US/docs/Web/API/Window/postMessage#security_concerns
  Conferir sempre `origin` (e o formato da mensagem) ao receber, e nunca usar `"*"` como destino ao mandar dado sensível.

### 2.4 XSS

**Sugerida**

- **PwnFunction, *Cross-Site Scripting (XSS) Explained*** — YouTube, mar/2020 · 11 min
  https://www.youtube.com/watch?v=EoaDgUgS6QA&hl=en&persist_hl=1
  XSS animado, da same-origin policy aos tipos e à prevenção: a aula de hoje em onze minutos, para rever antes do laboratório.

**Citadas na aula**

- **Berkeley CS161, *Cross-Site Scripting (XSS)*** — textbook.cs161.org, CC BY-SA 4.0 · ~10 min
  https://textbook.cs161.org/web/xss.html
  O capítulo de um curso de graduação: o que o script ganha por rodar na origem da vítima, com refletido e armazenado lado a lado.

- **IETF, RFC 10017, seção 5.1.4 "Proxying Requests via the User's Browser"** — rfc-editor.org, ago/2026 · ~3 min a seção
  https://www.rfc-editor.org/rfc/rfc10017.html#name-proxying-requests-via-the-u
  O nome formal do "age como a vítima": mesmo sem token para roubar, o código malicioso manda requisições pelo navegador do usuário.

- **cr0hn, *vulnerable-node*, Lab 05 "Stored XSS + API token theft"** — GitHub, 2026 · ~5 min
  https://github.com/cr0hn/vulnerable-node/blob/master/docs/labs/05-xss-token-theft.md
  O primeiro passo do laboratório: avaliação com `<img onerror>`, token do `localStorage` no coletor e a correção em duas camadas.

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

- **OWASP, *Cross Site Scripting Prevention Cheat Sheet*, seção "Output Encoding Rules Summary"** — cheatsheetseries.owasp.org · ~20 min a folha
  https://cheatsheetseries.owasp.org/cheatsheets/Cross_Site_Scripting_Prevention_Cheat_Sheet.html#output-encoding-rules-summary
  A tabela de escape por contexto (HTML, atributo, JavaScript, CSS, URL) e, na mesma folha, a seção "Framework Security" sobre as saídas que o framework não cobre.

- **OWASP ASVS 5.0.0, capítulo V1 Encoding and Sanitization** — GitHub do OWASP, mai/2025 · ~10 min
  https://github.com/OWASP/ASVS/blob/v5.0.0/5.0/en/0x10-V1-Encoding-and-Sanitization.md
  Os requisitos da aula: decodificar uma vez (1.1.1), escapar por último (1.1.2), escape por contexto (1.2.1 a 1.2.3), sanitização com biblioteca (1.3.1) e Markdown (1.3.5).

- **React Docs, *Common components*, seção "Dangerously setting the inner HTML"** — react.dev · ~3 min a seção
  https://react.dev/reference/react-dom/components/common#dangerously-setting-the-inner-html
  A própria doc: a menos que o HTML venha de fonte totalmente confiável, é trivial introduzir XSS ali; e, com Trusted Types, a política ainda precisa garantir entrada confiável e sanitizada.

- **React, `sanitizeURL.js` na versão 19.3.1** — código-fonte, GitHub · ~2 min
  https://github.com/react/react/blob/v19.3.1/packages/react-dom-bindings/src/shared/sanitizeURL.js
  A prova do que o React 19 faz: troca qualquer URL `javascript:` em atributo por uma que só lança "React has blocked a javascript: URL as a security precaution". Nada sobre `data:` nem sobre navegação feita por código.

- **MDN, *Trusted Types API*** — developer.mozilla.org · ~10 min
  https://developer.mozilla.org/en-US/docs/Web/API/Trusted_Types_API
  O navegador recusando string crua nos sinks perigosos, com a lista dos sinks. A página marca o recurso como disponível em todos os navegadores grandes desde fevereiro de 2026; na aula, só como conceito.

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

### 2.5 CSP, cabeçalhos e o código de terceiros na página

**Sugerida**

- **Artur Janc e Lukas Weichselbaum, *Securing Web Apps with Modern Platform Features*** — Google I/O 2019, canal Chrome for Developers, YouTube · 41 min
  https://www.youtube.com/watch?v=DDtM9caQ97I&hl=en&persist_hl=1
  Dois engenheiros do time de segurança do Google mostram os mecanismos do navegador contra injeção e para isolar o app de sites perigosos, e terminam com um checklist: o módulo inteiro visto pelo lado da defesa.

**Citadas na aula**

- **web.dev, *Mitigate cross-site scripting (XSS) with a strict Content Security Policy (CSP)*** — Google, web.dev · ~15 min
  https://web.dev/articles/strict-csp
  A política estrita da aula, com nonce ou hash, `strict-dynamic`, `object-src 'none'` e `base-uri 'none'`, e o porquê de não usar lista de hosts.

- **Next.js Docs, *How to set a Content Security Policy (CSP) for your Next.js application*, seção "Static vs Dynamic Rendering with CSP"** — nextjs.org · ~15 min a página
  https://nextjs.org/docs/app/guides/content-security-policy#static-vs-dynamic-rendering-with-csp
  O nonce gerado no `proxy.ts` e o custo dito pela própria doc: toda página dinâmica, sem estático nem ISR, PPR incompatível, sem cache de CDN. Um pouco acima, "Forcing dynamic rendering" mostra o `await connection()`; mais abaixo, o caminho experimental por SRI.

- **MDN, *Content Security Policy (CSP)*** — developer.mozilla.org · ~20 min
  https://developer.mozilla.org/en-US/docs/Web/HTTP/Guides/CSP
  O guia de referência das diretivas, com a seção "Strict CSP" e o limite dela: script de terceiro que carrega outros scripts ou usa inline não repassa o nonce e quebra.

- **OWASP ASVS 5.0.0, capítulo V3, seção V3.4 Browser Security Mechanism Headers** — GitHub do OWASP, mai/2025 · ~5 min a seção
  https://github.com/OWASP/ASVS/blob/v5.0.0/5.0/en/0x12-V3-Web-Frontend-Security.md
  Os requisitos da aula: HSTS (3.4.1), CSP mínima (3.4.3), `nosniff` (3.4.4), `Referrer-Policy` (3.4.5), `frame-ancestors` (3.4.6) e COOP (3.4.8).

- **Jan Goebel, *Content Security Policy explained*** — YouTube, mar/2021 · 9 min
  https://www.youtube.com/watch?v=txHc4zk6w3s&hl=en&persist_hl=1
  Introdução para quem nunca viu CSP: o que é, o que as diretivas fazem e a ligação com o XSS. Trabalha com lista de endereços permitidos, a forma que a aula supera com o nonce.

- **Philippe De Ryck, *Demystifying CSP for modern applications*** — NDC Oslo 2026, YouTube, out/2026 · 1h01
  https://www.youtube.com/watch?v=Ijd6Tr3EtXs&hl=en&persist_hl=1
  Palestra recente de um dos autores da RFC 10017, sobre CSP em aplicação moderna e a confusão em torno do `'unsafe-inline'`. Para quem quiser ir além da aula.

- **MDN, *Content-Security-Policy-Report-Only header*** — developer.mozilla.org · ~5 min
  https://developer.mozilla.org/en-US/docs/Web/HTTP/Reference/Headers/Content-Security-Policy-Report-Only
  O cabeçalho que relata sem bloquear, e como apontar o destino dos relatórios.

- **OWASP, *HTTP Headers Cheat Sheet*** — cheatsheetseries.owasp.org · ~20 min
  https://cheatsheetseries.owasp.org/cheatsheets/HTTP_Headers_Cheat_Sheet.html
  Cada cabeçalho de segurança com o valor recomendado, e os que estão obsoletos e devem sair.

- **MDN, *Strict-Transport-Security header*, seção "Preloading Strict Transport Security"** — developer.mozilla.org · ~5 min
  https://developer.mozilla.org/en-US/docs/Web/HTTP/Reference/Headers/Strict-Transport-Security#preloading_strict_transport_security
  O que o preload exige (`max-age` de pelo menos um ano e `includeSubDomains`) e o que ele faz.

- **HSTS Preload List Submission** — hstspreload.org · ~5 min
  https://hstspreload.org/
  A lista embutida nos navegadores, com os degraus de `max-age` para implantar HSTS e a posição atual da própria página: HSTS é recomendado, preload não. E o aviso que é a pergunta do marco: subdomínio interno também entra, e sair da lista leva meses.

- **LiveOverflow, *Missing HTTP Security Headers*** — YouTube, mar/2022 · 16 min
  https://www.youtube.com/watch?v=064yDG7Rz80&hl=en&persist_hl=1
  Cabeçalho por cabeçalho (X-Frame-Options, CSP, HSTS, CORS), com a pergunta que falta nas listas de scanner: a ausência dele é grave de verdade neste site?

- **Vercel Docs, *Encryption*, seção "Support for HSTS"** — vercel.com · ~2 min a seção
  https://vercel.com/docs/cdn-security/encryption#support-for-hsts
  O HSTS que a plataforma já manda: dois anos em domínio próprio, sem `includeSubDomains`.

- **PortSwigger Web Security Academy, *Clickjacking (UI redressing)*** — portswigger.net · ~10 min
  https://portswigger.net/web-security/clickjacking
  O ataque com iframe transparente, com labs, e a defesa por `frame-ancestors`.

- **MDN, *rel="noopener"*** — developer.mozilla.org · ~3 min
  https://developer.mozilla.org/en-US/docs/Web/HTML/Reference/Attributes/rel/noopener
  A nota de que `target="_blank"` já implica `noopener`, que é o que tira o tabnabbing dos links comuns.

- **Sansec, *Polyfill supply chain attack hits 100K+ sites*** — sansec.io, 25/06/2024, com atualizações de 27 e 28/06 · ~6 min
  https://sansec.io/research/polyfill-supply-chain-attack
  A fonte do caso real: a compra do domínio e da conta do GitHub, o código que só ativava em celular e fugia de admin, e a resposta da Cloudflare e da Namecheap.

- **MDN, *Subresource Integrity*** — developer.mozilla.org · ~8 min
  https://developer.mozilla.org/en-US/docs/Web/Security/Defenses/Subresource_Integrity
  Como o navegador confere o hash do arquivo baixado e por que o atributo `crossorigin` é necessário.

- **Google, *CSP Evaluator*** — csp-evaluator.withgoogle.com · ferramenta
  https://csp-evaluator.withgoogle.com/
  Cola-se a política e ele aponta os bypasses conhecidos (`unsafe-inline`, hosts com JSONP ou bibliotecas antigas, falta de `object-src` e `base-uri`).

- **MDN, *HTTP Observatory*** — developer.mozilla.org · ferramenta
  https://developer.mozilla.org/en-US/observatory
  A nota de cabeçalhos de um site público; só alcança site publicado, não a oficina.

## Módulo 3

### 3.1 Primitivas: o que cada uma garante

**Sugerida**

- **Computerphile, *Securing Stream Ciphers (HMAC)*** — YouTube, Dr Mike Pound, ago/2017 · 9:24
  https://www.youtube.com/watch?v=wlSG3pEiQdc&hl=en&persist_hl=1
  O truque do cupom desenhado à mão: virar um bit do cifrado muda o texto sem a chave, e o HMAC é o que denuncia; cobre os dois primeiros marcos, para quem nunca viu cripto.

- **Harvard CS50 Cybersecurity, aula 1 "Securing Data", trecho "Secret-Key Cryptography"** — YouTube, canal CS50, 2023 · 1:55:22 no total, trecho de 23 min, de 39:52 a 1:03:21
  https://www.youtube.com/watch?v=X3DVaMnl5n8&t=2392s&hl=en&persist_hl=1
  David Malan explica chave secreta do zero, com exemplos visuais, no ritmo de quem nunca viu cripto.

- **Harvard CS50 Cybersecurity, aula 1, trechos "Public-Key Cryptography" e "Digital Signatures"** — YouTube, canal CS50, 2023 · trecho de 24 min, de 1:03:21 a 1:27:57
  https://www.youtube.com/watch?v=X3DVaMnl5n8&t=3801s&hl=en&persist_hl=1
  Chave pública e assinatura explicadas como continuação do trecho anterior; para quem quer ver o desenho antes da conta.

- **Computerphile, *Secret Key Exchange (Diffie-Hellman)*** — YouTube, Dr Mike Pound, dez/2017 · 8:40
  https://www.youtube.com/watch?v=NmM9HA2MQGI&hl=en&persist_hl=1
  Como dois lados chegam ao mesmo segredo em público, primeiro sem conta nenhuma; a porta de entrada para quem travou na troca de chaves.

- **Hussein Nasser, *The TLS Handshake Explained with Example (the Math)*** — YouTube, 5:40
  https://www.youtube.com/watch?v=64geP_LAZ5U&hl=en&persist_hl=1
  Diffie-Hellman com números pequenos em menos de seis minutos: o curto que cabe pausando a aula no marco.

- **Harvard CS50 Cybersecurity, aula 1, trecho "Quantum Computing"** — YouTube, canal CS50, 2023 · trecho de 3 min, de 1:52:24 ao fim
  https://www.youtube.com/watch?v=X3DVaMnl5n8&t=6744s&hl=en&persist_hl=1
  O resumo de por que o quântico preocupa a cripto de chave pública, sem matemática.

- **MIT Missing Semester, *Lecture 9: Security and Cryptography* (2020)** — YouTube, canal Missing Semester · 1:00:59
  https://www.youtube.com/watch?v=tjwobAmnKTo&hl=en&persist_hl=1
  Hash, KDF, cifra simétrica e assimétrica e chaves SSH na linha de comando; repete a aula de outro ângulo e prepara a 3.3.

**Citadas na aula**

- **Latacora, *Cryptographic Right Answers*** — latacora.com, 2018 · ~15 min de leitura
  https://www.latacora.com/blog/cryptographic-right-answers/
  A tabela de "use isto, evite aquilo" por necessidade (cifrar, MAC, hash, senha, aleatório, assinatura) que a aula segue; é de 2018, e a edição pós-quântica abaixo atualiza o que mudou.

- **Berkeley CS161, *Symmetric-Key Encryption*** — textbook.cs161.org, livro aberto · ~25 min de leitura
  https://textbook.cs161.org/crypto/symmetric.html
  Confidencialidade definida com rigor, os modos ECB, CBC e CTR, por que ECB vaza padrão e o que acontece quando o IV se repete.

- **Berkeley CS161, *Cryptographic Hashes*** — textbook.cs161.org, livro aberto · ~15 min de leitura
  https://textbook.cs161.org/crypto/hashes.html
  O que um hash garante e o que não garante, e a menção ao ataque de extensão de comprimento que derruba o "hash do segredo concatenado".

- **Berkeley CS161, *Message Authentication Codes (MACs)*** — textbook.cs161.org, livro aberto · ~20 min de leitura
  https://textbook.cs161.org/crypto/macs.html
  HMAC, a diferença entre integridade e confidencialidade, e a seção de cifra autenticada (AEAD, GCM) que fecha a ponte com o marco seguinte.

- **Node.js, `crypto.timingSafeEqual(a, b)`** — nodejs.org, documentação da API · ~2 min de leitura
  https://nodejs.org/api/crypto.html#cryptotimingsafeequala-b
  A função que a 7.4 vai usar para conferir assinatura de webhook, com o aviso de que ela exige buffers do mesmo tamanho.

- **NIST, SP 800-38D, *Recommendation for Block Cipher Modes of Operation: Galois/Counter Mode (GCM) and GMAC*** — csrc.nist.gov, 2007 · referência, não leitura
  https://csrc.nist.gov/pubs/sp/800/38/d/final
  A especificação do GCM; a seção 8 é a fonte do limite de cerca de 2^32 mensagens por chave com nonce aleatório.

- **libsodium, documentação** — doc.libsodium.org · ~10 min a introdução
  https://doc.libsodium.org/
  O exemplo de biblioteca desenhada para não deixar errar: `secretbox`, `box`, `sign` e `pwhash`, sem escolher modo nem tamanho de nonce.

- **Berkeley CS161, *Diffie-Hellman Key Exchange*** — textbook.cs161.org, livro aberto · ~15 min de leitura
  https://textbook.cs161.org/crypto/key-exchange.html
  Como dois lados combinam um segredo em canal aberto, e por que isso sozinho não diz com quem se está falando (o gancho da 3.2).

- **Berkeley CS161, *Digital Signatures*** — textbook.cs161.org, livro aberto · ~15 min de leitura
  https://textbook.cs161.org/crypto/signatures.html
  Assinatura como o MAC de chave pública: qualquer um verifica, só quem tem a chave privada emite.

- **BBC News, *iPhone hacker publishes secret Sony PlayStation 3 key*** — bbc.com, 05/01/2011 · ~3 min de leitura
  https://www.bbc.com/news/technology-12116051
  O caso do ECDSA com nonce repetido: a Sony usou o mesmo número em toda assinatura, e o grupo que mostrou a falha em dezembro de 2010 tirou a chave privada com álgebra simples.

- **OWASP, ASVS 5.0, capítulo V11 *Cryptography*** — GitHub, OWASP/ASVS · ~10 min de leitura
  https://github.com/OWASP/ASVS/blob/master/5.0/en/0x20-V11-Cryptography.md
  A régua da aula em forma de requisito: 11.5.1 pede CSPRNG com ao menos 128 bits e avisa que UUID não cumpre; 11.2.2 pede agilidade criptográfica; 11.3.1 a 11.3.3 tratam de ECB e de cifra autenticada.

- **V8, *There's Math.random(), and then there's Math.random()*** — v8.dev, 17/12/2015 · ~5 min de leitura
  https://v8.dev/blog/math-random
  O próprio time do motor do Chrome e do Node explica o gerador por trás do `Math.random` (xorshift128+) e avisa que ele não serve para segurança.

- **Vercel, *Encryption and TLS*** — vercel.com, documentação · ~5 min de leitura
  https://vercel.com/docs/cdn-security/encryption
  O `X25519MLKEM768` ligado por padrão na borda, com a versão de cada navegador que o negocia (Chrome 131, Firefox 132, Safari 26).

- **Google Security Blog, *A new path for Kyber on the web*** — Google, 13/09/2024 · ~5 min de leitura
  https://security.googleblog.com/2024/09/a-new-path-for-kyber-on-web.html
  A fonte do Chrome 131 trocando o Kyber de rascunho pelo ML-KEM768+X25519 padronizado.

- **Latacora, *Cryptographic Right Answers: Post-Quantum Edition*** — latacora.com, atualizado em dez/2026 · ~25 min de leitura
  https://www.latacora.com/blog/post-quantum-cryptographic-right-answers/
  O guia de 2018 refeito para o pós-quântico: chave simétrica de 256 bits, X25519MLKEM768 no TLS, ML-DSA para assinatura, e argon2id na frente de scrypt para senha.

- **Latacora, *The post-quantum right answers for December 2026*** — latacora.com, 02/12/2026 · 2 min de leitura
  https://www.latacora.com/blog/post-quantum-right-answers-december-2026/
  A resposta curta ao alerta da NSA: saber onde o TLS termina, ligar o grupo híbrido, começar as assinaturas pelos verificadores difíceis de atualizar, e estar pronto para trocar.

- **CSO Online, *NSA urges immediate post-quantum shift after AI labs report cryptography breakthroughs*** — Gyana Swain, 03/12/2026 · ~5 min de leitura
  https://www.csoonline.com/article/4256210/nsa-urges-immediate-post-quantum-shift-after-ai-labs-report-cryptography-breakthroughs.html
  O relato do alerta com as duas pontas: as agências dizem que os avanços não são ameaça imediata e generalizada, e criptógrafos leem a lista de curvas permitidas como suspeita sobre as de 256 bits; um deles, Valsorda, acha que o ataque roda em computador comum.

- **NIST, FIPS 203, *Module-Lattice-Based Key-Encapsulation Mechanism Standard* (ML-KEM)** — csrc.nist.gov, ago/2024 · referência, não leitura
  https://csrc.nist.gov/pubs/fips/203/final
  O padrão que dá nome ao que o aluno vê no navegador e no testssl: o ML-KEM do X25519MLKEM768.

- **NIST, FIPS 204, *Module-Lattice-Based Digital Signature Standard* (ML-DSA)** — csrc.nist.gov, ago/2024 · referência, não leitura
  https://csrc.nist.gov/pubs/fips/204/final
  O padrão pós-quântico de assinatura; o `ml-dsa-65` do passo opcional do laboratório vem daqui.

- **Have I Been Pwned, Adobe** — haveibeenpwned.com, adicionado em dez/2013 · 1 min de leitura
  https://haveibeenpwned.com/PwnedWebsites#Adobe
  O registro do vazamento: 153 milhões de contas com senha cifrada e dica em texto claro, e a nota de que a cripto mal feita deixou recuperar muitas senhas.

- **Troy Hunt, *Adobe credentials and the serious insecurity of password hints*** — troyhunt.com, nov/2013 · ~8 min de leitura
  https://www.troyhunt.com/adobe-credentials-and-serious/
  A análise que mostra a mesma senha com o mesmo texto cifrado em contas diferentes, e as dicas (o exemplo é "color") entregando a senha do grupo inteiro.

### 3.2 TLS, certificados e PKI

**Sugerida**

- **DNSimple, *Como HTTPS funciona*** — história em quadrinhos, em português · ~15 min de leitura
  https://dnsimple.com/comics/how-https-works/pt-br/
  Chaves, handshake e autoridade certificadora contados por um gato, um navegador e um computador; a melhor porta de entrada para quem nunca viu o assunto.

- **kubucation, *How does HTTPS work? What's a CA? What's a self-signed Certificate?*** — YouTube, abr/2018 · 11:02
  https://www.youtube.com/watch?v=T4Df5_cojAs&hl=en&persist_hl=1
  Do zero e sem matemática: cifra, assinatura, quem é a CA e por que um certificado autoassinado cifra mas não prova nada.

- **Hussein Nasser, *Transport Layer Security, TLS 1.2 and 1.3 (Explained by Example)*** — YouTube, jun/2019 · 24:20
  https://www.youtube.com/watch?v=AlE5X1NlHgg&hl=en&persist_hl=1
  A diferença entre o handshake de duas idas e voltas do 1.2 e o de uma do 1.3, desenhada; para quem não fez a Infraestrutura 2.5.

- **Stanford CS253 Web Security, aula 11 "Transport Layer Security"** — YouTube, Feross Aboukhadijeh, out/2019 · 1:35:40
  https://www.youtube.com/watch?v=S8-rnPHjyxs&hl=en&persist_hl=1
  TLS pelo lado da web: certificados, CAs que erraram, HSTS e preload, o ataque de rebaixamento; a versão longa desta aula.

**Citadas na aula**

- **IETF, RFC 9846, *The Transport Layer Security (TLS) Protocol Version 1.3*** — rfc-editor.org, jul/2026 · referência, não leitura
  https://www.rfc-editor.org/rfc/rfc9846.html
  A especificação atual do TLS 1.3, que torna a RFC 8446 obsoleta; cite para a data e o nome, não mande ler.

- **Michael Driscoll, *The Illustrated TLS 1.3 Connection*** — tls13.xargs.org · ~20 min de leitura
  https://tls13.xargs.org/
  Cada byte de uma conexão real explicado: ClientHello com a chave efêmera, certificado, a assinatura sobre a conversa, Finished.

- **Berkeley CS161, *Transport Layer Security (TLS)*** — textbook.cs161.org, livro aberto · ~20 min de leitura
  https://textbook.cs161.org/network/tls.html
  O handshake montado com as primitivas da 3.1 e a discussão do que o TLS protege e do que fica de fora.

- **Let's Encrypt, *How It Works*** — letsencrypt.org · ~5 min de leitura
  https://letsencrypt.org/how-it-works/
  O ACME passo a passo: como o programa do servidor prova à CA que controla o domínio, por arquivo no site ou registro DNS, e recebe o certificado sem ninguém no meio.

- **Vercel, *Encryption and TLS*** — vercel.com, documentação · ~5 min de leitura
  https://vercel.com/docs/cdn-security/encryption
  O que a plataforma faz sozinha: redirecionamento 308 que não se desliga, grupo híbrido, ECH, o HSTS de cada tipo de domínio e o certificado curinga de `*.vercel.app`.

- **Projeto Certificate Transparency, *Certificate Transparency*** — certificate.transparency.dev · ~5 min de leitura
  https://certificate.transparency.dev/
  O que são os logs, quem escreve neles e por que todo certificado público acaba registrado.

- **crt.sh, busca nos logs de CT** — Sectigo, ferramenta web
  https://crt.sh/
  A busca que o laboratório usa: `%.seudominio.com.br` lista todo nome que já teve certificado público.

- **Let's Encrypt, *Certificate Authority Authorization (CAA)*** — letsencrypt.org · ~4 min de leitura
  https://letsencrypt.org/docs/caa/
  O registro DNS que limita quem pode emitir certificado para o domínio, com exemplos prontos.

- **MDN, *Certificate Transparency*** — developer.mozilla.org · ~4 min de leitura
  https://developer.mozilla.org/en-US/docs/Web/Security/Defenses/Certificate_Transparency
  Quais navegadores recusam certificado público fora dos logs: Chrome, Safari e, desde a versão 135, o Firefox.

- **Vercel, *Troubleshooting domains*, seção "Missing CAA records"** — vercel.com, documentação · ~2 min a seção
  https://vercel.com/docs/domains/troubleshooting
  As três CAs que o CAA precisa autorizar para a Vercel renovar sem susto: Let's Encrypt, Google Trust Services e ZeroSSL.

- **MDN, *Strict-Transport-Security header*** — developer.mozilla.org · ~6 min de leitura
  https://developer.mozilla.org/en-US/docs/Web/HTTP/Reference/Headers/Strict-Transport-Security
  As diretivas do HSTS e o problema do primeiro acesso que o preload resolve.

- **hstspreload.org, *HSTS Preload List Submission*** — Chromium · ~4 min de leitura
  https://hstspreload.org/
  As exigências para entrar na lista (max-age de pelo menos um ano, `includeSubDomains`, `preload`), o aviso de que sair leva meses e a frase dos mantenedores: HSTS é recomendado, preload não.

- **Google Security Blog, *HTTPS by default*** — Google, out/2025 · ~5 min de leitura
  https://security.googleblog.com/2025/10/https-by-default.html
  O anúncio de que o Chrome 154, de outubro de 2026, pede permissão antes do primeiro acesso a um site público sem HTTPS.

- **Cloudflare, *Encryption modes*** — developers.cloudflare.com · ~5 min de leitura
  https://developers.cloudflare.com/ssl/origin-configuration/ssl-modes/
  Os modos do trecho borda→origem lado a lado; a página de "Flexible" diz que esse trecho vai em HTTP, e a de "Full" que qualquer certificado serve.

- **PostgreSQL, *SSL Support*, seção "Protection Provided in Different Modes"** — postgresql.org, documentação atual · ~8 min de leitura (a seção)
  https://www.postgresql.org/docs/current/libpq-ssl.html#LIBPQ-SSL-SSLMODE-STATEMENTS
  A tabela que a aula usa: o que cada `sslmode` protege contra escuta e contra quem se põe no meio, e por que `prefer` é o padrão errado.

- **Supabase, *Postgres SSL Enforcement*** — supabase.com, atualizada em dez/2026 · ~4 min de leitura
  https://supabase.com/docs/guides/platform/ssl-enforcement
  O Supabase aceita conexão sem SSL por padrão, deixa forçar, e recomenda `verify-full` com a CA baixada nas configurações do banco.

- **node-postgres, `pg-connection-string`** — GitHub, brianc/node-postgres · ~5 min de leitura (a seção de SSL)
  https://github.com/brianc/node-postgres/tree/master/packages/pg-connection-string
  Como o `pg` 8 do Node traduz `sslmode` (`require` vira validação completa) e a opção `uselibpqcompat` para a semântica da libpq, que será o padrão na versão 9.

- **node-postgres, *SSL*** — node-postgres.com, documentação · ~3 min de leitura
  https://node-postgres.com/features/ssl
  O exemplo com `ca` e o aviso de que o objeto `ssl` é descartado quando a string traz `sslmode`.

- **Postgres.js, README, seção "SSL"** — GitHub, porsager/postgres · ~2 min a seção
  https://github.com/porsager/postgres#ssl
  O outro driver comum do Node, em que `require` cifra sem conferir; a própria seção avisa que `rejectUnauthorized: false` deixa a porta aberta para quem está no meio.

- **n8n, *Postgres credentials*** — docs.n8n.io · ~3 min de leitura
  https://docs.n8n.io/integrations/builtin/credentials/postgres/
  As opções de SSL da credencial, o campo da CA (desde a 2.47.0) e o "Ignore SSL Issues (Insecure)", que desliga a conferência.

- **Filippo Valsorda, mkcert** — GitHub, FiloSottile/mkcert · ~5 min o README
  https://github.com/FiloSottile/mkcert
  A CA local para HTTPS em desenvolvimento, com o aviso do próprio autor de que o `rootCA-key.pem` dá poder de interceptar qualquer requisição da máquina.

- **testssl.sh** — GitHub, testssl/testssl.sh · ~5 min o README
  https://github.com/testssl/testssl.sh
  A ferramenta do laboratório, com o comando oficial em contêiner (`ghcr.io/testssl/testssl.sh`).

- **Google Security Blog, *An update on attempted man-in-the-middle attacks*** — Google, 29/08/2011 · ~3 min de leitura
  https://security.googleblog.com/2011/08/update-on-attempted-man-in-middle.html
  O relato do certificado falso emitido pela DigiNotar, usado principalmente contra pessoas no Irã, detectado pelo Chrome, e a decisão de rejeitar todas as CAs da DigiNotar.

- **Chromium Blog, *New Chromium security features, June 2011*** — Chromium, jun/2011 · ~5 min de leitura
  https://blog.chromium.org/2011/06/new-chromium-security-features-june.html
  Dois meses antes do caso: a seção sobre o Chromium 13 anuncia que só um grupo pequeno de CAs podia responder pelo Gmail, a trava que pegou o certificado falso.

- **Mozilla Security Blog, *DigiNotar Removal Follow Up*** — Mozilla, 02/09/2011 · ~4 min de leitura
  https://blog.mozilla.org/security/2011/09/02/diginotar-removal-follow-up/
  Por que a remoção foi total: a CA sabia havia seis semanas e não avisou, foram mais de 200 certificados para mais de 20 domínios, e parte sem registro.

### 3.3 Senhas: guardar e quebrar

**Sugerida**

- **Computerphile, *How NOT to Store Passwords!*** — YouTube, Mike Pound, nov/2013 · 9:24
  https://www.youtube.com/watch?v=8ZtInClXe1Q&hl=en&persist_hl=1
  Texto claro, cifra, hash rápido e hash com sal, em ordem, com o porquê de cada degrau; cabe pausando a aula depois da pergunta do marco.

- **Harvard CS50 Cybersecurity, aula 1 "Securing Data", trecho "Hashing"** — YouTube, canal CS50, 2023 · trecho de 37 min, de 2:21 a 39:52
  https://www.youtube.com/watch?v=X3DVaMnl5n8&t=141s&hl=en&persist_hl=1
  Hash, sal e tabelas pré-computadas explicados do zero; longo, para depois da aula.

**Citadas na aula**

- **OWASP, *Password Storage Cheat Sheet*, seções "Hashing vs Encryption", "Salting" e "Peppering"** — cheatsheetseries.owasp.org · ~10 min de leitura (as três seções)
  https://cheatsheetseries.owasp.org/cheatsheets/Password_Storage_Cheat_Sheet.html#hashing-vs-encryption
  Por que senha se deriva e não se cifra, o que o sal faz, e o pepper como segredo guardado fora do banco que não se troca sem a senha de cada um.

- **Berkeley CS161, *Passwords*** — textbook.cs161.org, livro aberto · ~15 min de leitura
  https://textbook.cs161.org/crypto/passwords.html
  O ataque offline, o papel do sal contra tabelas pré-computadas e a ideia de hash lento de propósito.

- **OWASP, *Password Storage Cheat Sheet*, seção "Password Hashing Algorithms"** — cheatsheetseries.owasp.org · ~8 min de leitura (a seção)
  https://cheatsheetseries.owasp.org/cheatsheets/Password_Storage_Cheat_Sheet.html#argon2id
  Os mínimos que a aula usa: argon2id com 19 MiB, 2 iterações e paralelismo 1; scrypt com N=2^17, r=8, p=1; bcrypt custo 10 e limite de 72 bytes; PBKDF2 com 600.000 iterações para FIPS.

- **IETF, RFC 9106, *Argon2 Memory-Hard Function for Password Hashing and Proof-of-Work Applications*** — rfc-editor.org, set/2021 · referência, não leitura
  https://www.rfc-editor.org/rfc/rfc9106.html
  A especificação do Argon2 e das variantes i, d e id; cite para dizer que o algoritmo é padrão aberto, não mande ler.

- **Node.js, `crypto.argon2(algorithm, parameters, callback)`** — nodejs.org, documentação da API · ~5 min de leitura
  https://nodejs.org/api/crypto.html#cryptoargon2algorithm-parameters-callback
  O argon2 nativo do Node, desde a 24.7, sem pacote; os parâmetros `memory`, `passes` e `parallelism` são os mesmos da OWASP.

- **node-argon2** — GitHub, ranisalt/node-argon2 · ~5 min o README
  https://github.com/ranisalt/node-argon2
  O pacote `argon2` do npm usado no laboratório, que já devolve o hash no formato PHC.

- **hashcat, *Example hashes*** — hashcat.net, wiki · referência
  https://hashcat.net/wiki/doku.php?id=example_hashes
  A tabela de modos: 1400 é SHA-256 puro, 34000 é Argon2; mostra que o formato do hash diz à ferramenta como atacar.

- **SecLists, `10k-most-common.txt`** — GitHub, danielmiessler/SecLists · lista de texto
  https://github.com/danielmiessler/SecLists/blob/master/Passwords/Common-Credentials/10k-most-common.txt
  A lista do laboratório: dez mil senhas reais e comuns, o primeiro passo de qualquer ataque offline.

- **OWASP, *Password Storage Cheat Sheet*, seção "Upgrading Legacy Hashes"** — cheatsheetseries.owasp.org · ~3 min de leitura (a seção)
  https://cheatsheetseries.owasp.org/cheatsheets/Password_Storage_Cheat_Sheet.html#upgrading-legacy-hashes
  Os dois caminhos da aula: recalcular no próximo login, e expirar os inativos ou embrulhar o hash antigo num algoritmo moderno.

- **Supabase, *Password security*** — supabase.com · ~5 min de leitura
  https://supabase.com/docs/guides/auth/password-security
  A documentação diz que o Supabase Auth guarda o hash da senha com bcrypt.

- **Supabase, *Migrate from Auth0 to Supabase Auth*** — supabase.com · ~3 min de leitura (a parte de senhas)
  https://supabase.com/docs/guides/platform/migrating-to-supabase/auth0
  Diz que o Supabase lê hashes bcrypt e argon2 importados de outro sistema, e que usuário novo sempre ganha bcrypt.

- **Better Auth, *Email & Password*** — better-auth.com · ~8 min de leitura
  https://www.better-auth.com/docs/authentication/email-password
  A seção de hash diz que o Better Auth usa scrypt, nativo do Node, e mostra como trocar a função.

- **Have I Been Pwned, LinkedIn** — haveibeenpwned.com, adicionado em mai/2016 · 1 min de leitura
  https://haveibeenpwned.com/PwnedWebsites#LinkedIn
  O registro do vazamento de 2012 que reapareceu em 2016: 164 milhões de contas, SHA-1 sem sal, a grande maioria quebrada nos dias seguintes.

- **Troy Hunt, *Observations and thoughts on the LinkedIn data breach*** — troyhunt.com, mai/2016 · ~10 min de leitura
  https://www.troyhunt.com/observations-and-thoughts-on-the-linkedin-data-breach/
  A análise de quem carregou os dados no HIBP, com o que eles mostram sobre senhas repetidas.

### 3.4 JWT e tokens autocontidos

**Sugerida**

- **Philippe De Ryck, *The Parts of JWT Security Nobody Talks About*** — YouTube, canal Israeli Tech Radar, jun/2019 · 37:18
  https://www.youtube.com/watch?v=DPrhem174Ws&hl=en&persist_hl=1
  Um especialista em OAuth mostra o que dá errado além do `alg: none`: chaves vindas do cabeçalho, JWKS, `kid` e tokens de um tipo aceitos como outro.

- **PortSwigger, *Lab: JWT authentication bypass via flawed signature verification*** — Web Security Academy, lab gratuito
  https://portswigger.net/web-security/jwt/lab-jwt-authentication-bypass-via-flawed-signature-verification
  O `alg: none` na prática, numa plataforma que autoriza o ataque; é o segundo dos três labs da aula.

**Citadas na aula**

- **IETF, RFC 7519, *JSON Web Token (JWT)*, seção 4 "JWT Claims"** — rfc-editor.org, mai/2015 · ~10 min de leitura (a seção)
  https://www.rfc-editor.org/rfc/rfc7519.html#section-4
  A definição de `iss`, `sub`, `aud`, `exp`, `nbf`, `iat` e `jti`, que a aula usa como vocabulário.

- **OWASP, *JSON Web Token Cheat Sheet*, seção "Token Structure"** — cheatsheetseries.owasp.org · ~5 min de leitura (a seção)
  https://cheatsheetseries.owasp.org/cheatsheets/JSON_Web_Token_Cheat_Sheet.html#token-structure
  O token desmontado em cabeçalho, carga e assinatura, com a lembrança de que a carga só está codificada.

- **IETF, RFC 8725, *JSON Web Token Best Current Practices*, seção 3.1 "Perform Algorithm Verification"** — rfc-editor.org, fev/2020 · ~3 min de leitura (a seção)
  https://www.rfc-editor.org/rfc/rfc8725.html#section-3.1
  A regra da aula: a biblioteca deixa a aplicação fixar os algoritmos aceitos, e cada chave é usada com um algoritmo só.

- **Tim McLean, *Critical vulnerabilities in JSON Web Token libraries*** — Auth0 Blog, 2015 · ~7 min de leitura
  https://auth0.com/blog/critical-vulnerabilities-in-json-web-token-libraries/
  A divulgação que mostrou bibliotecas aceitando `alg: none` como assinatura válida e caindo na troca de RS256 por HS256 com a chave pública como segredo.

- **PortSwigger, *JWT attacks*** — Web Security Academy · ~15 min de leitura
  https://portswigger.net/web-security/jwt
  O mapa dos ataques do laboratório, com os cabeçalhos `jwk`, `jku` e `kid` usados contra quem confia neles.

- **OWASP, *JSON Web Token Cheat Sheet*, seção "Trusting key material named in the token header"** — cheatsheetseries.owasp.org · ~4 min de leitura (a seção)
  https://cheatsheetseries.owasp.org/cheatsheets/JSON_Web_Token_Cheat_Sheet.html#trusting-key-material-named-in-the-token-header
  Por que `kid`, `jku` e `x5u` são entrada do atacante, e como a chave deve vir de configuração.

- **IETF, RFC 8725, seção 3.5 "Ensure Cryptographic Keys Have Sufficient Entropy"** — rfc-editor.org, fev/2020 · ~2 min de leitura (a seção)
  https://www.rfc-editor.org/rfc/rfc8725.html#section-3.5
  A frase que derruba o segredo "forte" escolhido por gente: chave HMAC precisa de entropia de máquina, porque o ataque é offline.

- **OWASP, *JSON Web Token Cheat Sheet*, seção "JWT Revocation"** — cheatsheetseries.owasp.org · ~6 min de leitura (a seção)
  https://cheatsheetseries.owasp.org/cheatsheets/JSON_Web_Token_Cheat_Sheet.html#jwt-revocation
  Por que o token vale até expirar, e as saídas: vida curta, lista de revogação e lista de status.

- **IETF, RFC 8725, seções 3.8 a 3.12** — rfc-editor.org, fev/2020 · ~8 min de leitura (as cinco seções)
  https://www.rfc-editor.org/rfc/rfc8725.html#section-3.8
  Validar emissor, público e tipo, não confiar em claims recebidos, e regras que um tipo de token não satisfaz pelo outro.

- **IETF, RFC 9068, *JWT Profile for OAuth 2.0 Access Tokens*** — rfc-editor.org, out/2021 · referência, não leitura
  https://www.rfc-editor.org/rfc/rfc9068.html
  A origem do `typ: at+jwt` que separa access token de ID token.

- **panva/jose, `JWTVerifyOptions`** — GitHub, documentação da biblioteca · ~5 min de leitura
  https://github.com/panva/jose/blob/main/docs/jwt/verify/interfaces/JWTVerifyOptions.md
  As opções que a aula fixa: `algorithms`, `issuer`, `audience`, `typ`, `requiredClaims`, `maxTokenAge` e `clockTolerance`.

- **Supabase, *getClaims*** — supabase.com, referência do supabase-js · ~3 min de leitura
  https://supabase.com/docs/reference/javascript/auth-getclaims
  Diz que o `getClaims` verifica o JWT pelo JWKS do projeto e, quando a chave não é assimétrica, chama o servidor do Auth.

- **Supabase, *JWT Signing Keys*** — supabase.com · ~10 min de leitura
  https://supabase.com/docs/guides/auth/signing-keys
  A tabela de algoritmos: ES256 recomendado, RS256 aceito, HS256 não recomendado em produção.

- **Supabase, *JWT Claims Reference*** — supabase.com · ~5 min de leitura
  https://supabase.com/docs/guides/auth/jwt-fields
  Os claims que o Supabase põe no token (`aud: authenticated`, `iss`, `role`, `aal`, `session_id`), para o aluno saber o que validar.

- **Cyber Safety Review Board, *Review of the Summer 2023 Microsoft Exchange Online Intrusion*** — CISA, 20/03/2024 · relatório de 34 páginas; a seção "How Storm-0558 Used the 2016 MSA Key" tem ~3 min
  https://www.cisa.gov/resources-tools/resources/CSRB-Review-Summer-2023-MEO-Intrusion
  O relatório que descreve a chave de consumidor de 2016 forjando tokens aceitos no e-mail corporativo, por um endpoint OIDC comum e SDKs que não separavam as chaves.

## Módulo 4

### 4.1 Login, política de senha e credential stuffing

**Sugerida**

- **Computerphile, *Have You Been Pwned?*** — Mike Pound, canal Computerphile, março de 2019 · 10:59
  https://www.youtube.com/watch?v=hhUb5iknVJs&hl=en&persist_hl=1
  Para quem está começando: o Dr. Pound mostra como conferir se uma senha já vazou sem entregá-la ao site que confere, com um programa curto.

- **CS50 Cybersecurity, *Lecture 0: Securing Accounts*, trecho "Credential Stuffing"** — Harvard, canal CS50 · 1:13:07 no total, trecho de 2 min, de 45:21 a 47:31
  https://www.youtube.com/watch?v=kUovJpWqEMk&t=2721s&hl=en&persist_hl=1
  David Malan explica o reúso de senhas e por que um vazamento num site vira tentativa em outro; curto, cabe no meio da aula.

- **PortSwigger Web Security Academy, *Lab: Username enumeration via response timing*** — PortSwigger, lab gratuito · ~20 a 30 min
  https://portswigger.net/web-security/authentication/password-based/lab-username-enumeration-via-response-timing
  A mesma falha do laboratório do Balcão, num alvo que autoriza o ataque: a conta que existe demora mais, e o bloqueio por IP precisa ser contornado.

- **CS50 Cybersecurity, *Lecture 0: Securing Accounts*, trecho "Passwords"** — Harvard, canal CS50 · trecho de 35 min, de 0:17 a 35:08
  https://www.youtube.com/watch?v=kUovJpWqEMk&t=17s&hl=en&persist_hl=1
  Malan conta, com código rodando, quantas combinações cada tamanho e alfabeto dá (10 mil para quatro dígitos, mais de 7 milhões para quatro letras, maiúsculas ou minúsculas) e quanto tempo um programa simples leva para gerar todas; é o porquê numérico da regra dos 15.

**Citadas na aula**

- **OWASP, *Authentication Cheat Sheet*** — OWASP Cheat Sheet Series, sem data · ~25 min de leitura (a página inteira; use só o que o marco pede)
  https://cheatsheetseries.owasp.org/cheatsheets/Authentication_Cheat_Sheet.html
  O vocabulário e o mapa do módulo num lugar só: identificação, autenticação, senhas, mensagens de erro, automação e MFA, cada um com o controle recomendado.

- **NIST, *SP 800-63B-4, Authentication and Authenticator Management*, seção 3.1.1.2 "Password Verifiers"** — NIST, julho de 2025 · ~5 min de leitura (a seção)
  https://pages.nist.gov/800-63-4/sp800-63b.html#passwordver
  A política inteira em uma página: 15 caracteres como fator único (8 com MFA), aceitar ao menos 64, nada de composição nem troca periódica, lista de bloqueio com palavras do contexto, gerenciador obrigatório e colar recomendado.

- **Supabase, *Password security*** — Supabase Docs, sem data · ~4 min de leitura
  https://supabase.com/docs/guides/auth/password-security
  O contraste da aula: a página recomenda exigir dígitos, maiúsculas, minúsculas e símbolos, o que a NIST proíbe; e diz que a proteção contra senha vazada (via Pwned Passwords) existe a partir do plano Pro.

- **Troy Hunt, *Have I Been Pwned API v3*, seção "Searching by hash range using k-anonymity"** — haveibeenpwned.com, sem data · ~3 min de leitura (a seção e a de padding)
  https://haveibeenpwned.com/API/v3#SearchingPwnedPasswordsByRange
  O mecanismo descrito por quem o mantém: os 5 primeiros caracteres do SHA-1 vão para a API, os sufixos voltam com a contagem, e o cabeçalho `Add-Padding` mistura linhas falsas, de contagem zero, para o tamanho da resposta não denunciar o que foi pedido.

- **NIST, *SP 800-63B-4*, seção 3.2.2 "Rate Limiting (Throttling)"** — NIST, julho de 2025 · ~3 min de leitura (a seção)
  https://pages.nist.gov/800-63-4/sp800-63b.html#throttle
  O teto de 100 falhas seguidas por conta, com o autenticador desativado ao chegar lá, e os complementos que reduzem a chance de o atacante trancar o dono: desafio antirrobô, espera que cresce de 30 segundos até uma hora, sinais de risco como IP e padrão de tempo.

- **OWASP, *Credential Stuffing Prevention Cheat Sheet*** — OWASP Cheat Sheet Series, sem data · ~15 min de leitura
  https://cheatsheetseries.owasp.org/cheatsheets/Credential_Stuffing_Prevention_Cheat_Sheet.html
  As defesas em camadas contra stuffing e por que nenhuma basta sozinha; boa para quem quiser ir além do limite por conta e IP.

- **Mandiant (Google Cloud), *UNC5537 Targets Snowflake Customer Instances for Data Theft and Extortion*** — Google Cloud Threat Intelligence, 10/06/2024 · ~15 min de leitura
  https://cloud.google.com/blog/topics/threat-intelligence/unc5537-snowflake-data-theft-extortion
  O caso real: credenciais de infostealers, algumas de 2020, contra contas sem MFA; cerca de 165 organizações notificadas e as três causas (sem MFA, sem troca, sem lista de redes).

- **Supabase, *Auth rate limits*** — Supabase Docs, sem data · ~4 min de leitura
  https://supabase.com/docs/guides/auth/rate-limits
  A tabela de limites do Auth e por que chave cada um conta: login com senha entra em "Token endpoint requests", 150 pedidos a cada 5 minutos por endereço IP, junto com a renovação de sessão; cadastro, recuperação e magic link ficam em 30. É por IP, e por isso não basta contra stuffing distribuído.

- **Supabase, *Enable CAPTCHA Protection*** — Supabase Docs, sem data · ~5 min de leitura
  https://supabase.com/docs/guides/auth/auth-captcha
  Como exigir o desafio (hCaptcha ou Turnstile) no login, no cadastro e no reset, no próprio Auth: vale também para quem chama o endereço do Supabase sem passar pela tela.

- **OWASP, *Authentication Cheat Sheet*, seção "Authentication and Error Messages"** — OWASP Cheat Sheet Series, sem data · ~4 min de leitura (a seção)
  https://cheatsheetseries.owasp.org/cheatsheets/Authentication_Cheat_Sheet.html#authentication-and-error-messages
  A resposta genérica no login, no reset e no cadastro, e o aviso de que a diferença de tempo de processamento também denuncia a conta.

- **Supabase, *JavaScript reference*, `signUp`** — Supabase Docs, sem data · ~2 min de leitura
  https://supabase.com/docs/reference/javascript/auth-signup
  O que o cadastro responde quando o email já existe: um usuário de mentira se as confirmações estão ligadas, ou o erro `User already registered` se não.

### 4.2 Sessões no seu stack

**Sugerida**

- **Fireship, *Session vs Token Authentication in 100 Seconds*** — canal Fireship, outubro de 2020 · 2:18
  https://www.youtube.com/watch?v=UBUNrFtufWo&hl=en&persist_hl=1
  As duas formas de sessão desenhadas em dois minutos; cabe no meio da aula, logo depois da comparação.

- **ByteByteGo, *Session Vs JWT: The Differences You May Not Know!*** — canal ByteByteGo, julho de 2024 · 7:00
  https://www.youtube.com/watch?v=fyTxwIa-1U0&hl=en&persist_hl=1
  A mesma comparação com mais calma, com critérios para escolher; para quem quer ver de novo antes de seguir.

- **Stanford CS253, *Lecture 03: Session Attacks*** — Feross Aboukhadijeh, Stanford, 2019 · 1:19:16
  https://www.youtube.com/watch?v=QuhgjXKzfI8&hl=en&persist_hl=1
  A aula de faculdade sobre ataques à sessão, a continuação da aula de cookies e sessões do mesmo curso; o material longo desta aula, no fechamento, para quem quer o assunto pelo lado de quem ataca.

**Citadas na aula**

- **Lucia, *auth_session.ts*** — pilcrowonpaper, repositório lucia-auth/lucia (MIT), biblioteca descontinuada em março de 2025 · ~10 min de leitura (um arquivo de 190 linhas)
  https://github.com/lucia-auth/lucia/blob/main/code/auth_session.ts
  A sessão opaca inteira num arquivo: segredo de 32 bytes aleatórios, só o SHA-256 no banco, comparação em tempo constante e expiração que desliza a cada uso. É o código que o README do Lucia manda usar no lugar do pacote.

- **The Copenhagen Book, *Sessions*** — pilcrowonpaper, thecopenhagenbook.com (MIT; repositório arquivado em 2026, conteúdo estável) · ~8 min de leitura
  https://copenhagen.pilcrowonpaper.com/sessions
  Guia curto de sessão para a web: tempo de vida, "sudo mode" (a reautenticação desta aula), invalidação e fixação, cada um em poucos parágrafos.

- **OWASP, *Session Management Cheat Sheet*, seção "Renew the Session ID After Any Privilege Level Change"** — OWASP Cheat Sheet Series, sem data · ~3 min de leitura (a seção)
  https://cheatsheetseries.owasp.org/cheatsheets/Session_Management_Cheat_Sheet.html#renew-the-session-id-after-any-privilege-level-change
  Por que o identificador muda no login e em toda mudança de privilégio; a mesma página traz o mínimo de 64 bits de entropia e as expirações ociosa e absoluta.

- **NIST, *SP 800-63B-4*, "Reauthentication" do AAL2** — NIST, julho de 2025 · ~2 min de leitura (a seção)
  https://pages.nist.gov/800-63-4/sp800-63b.html#aal2reauth
  A régua de tempo do AAL2: no máximo 24 horas de sessão e 1 hora ociosa; as seções vizinhas dão 30 dias no AAL1 e 12 horas e 15 minutos no AAL3.

- **MDN, *Clear-Site-Data*** — MDN Web Docs, sem data · ~4 min de leitura
  https://developer.mozilla.org/en-US/docs/Web/HTTP/Reference/Headers/Clear-Site-Data
  O cabeçalho que manda o navegador apagar cookies, storage e cache da origem; só funciona em contexto seguro, e o suporte varia por diretiva (a tabela no fim da página mostra).

- **Supabase, *Signing out*, seção "Sign out and scopes"** — Supabase Docs, sem data · ~3 min de leitura
  https://supabase.com/docs/guides/auth/signout#sign-out-and-scopes
  Os três alcances do `signOut` (todos os aparelhos, só este, só os outros), qual é o padrão em cada linguagem, e o aviso de que o access token de uma sessão encerrada continua válido até o `exp`.

- **Supabase, *Realtime Authorization*, seção "Updating RLS policies"** — Supabase Docs, sem data · ~2 min de leitura (a seção)
  https://supabase.com/docs/guides/realtime/authorization#updating-rls-policies
  A frase da aula na voz do Supabase: quem perdeu o acesso continua recebendo mensagens numa conexão aberta até o JWT expirar ou um novo chegar, e por isso o JWT precisa ser curto.

- **Supabase, *User sessions*, pergunta "How to ensure an access token (JWT) cannot be used after a user signs out"** — Supabase Docs, sem data · ~3 min de leitura (a pergunta e a anterior)
  https://supabase.com/docs/guides/auth/sessions#how-to-ensure-an-access-token-jwt-cannot-be-used-after-a-user-signs-out
  A saída para a ação mais sensível: conferir se o `session_id` do JWT ainda tem linha em `auth.sessions`; e, na pergunta anterior, a recomendação de 1 hora como padrão e de não descer abaixo de 5 minutos.

- **Supabase, *CLI configuration*, `auth.jwt_expiry`** — Supabase Docs, sem data · ~1 min de leitura (o item)
  https://supabase.com/docs/guides/local-development/cli/config#auth.jwt_expiry
  Onde se muda a vida do JWT no Supabase local: 3.600 segundos por padrão. É o número que o laboratório baixa para 300.

- **Supabase, *Creating a Supabase client for SSR*, seção "Hook up proxy" e fim da página** — Supabase Docs, sem data · ~8 min de leitura (os dois trechos)
  https://supabase.com/docs/guides/auth/server-side/creating-a-client?queryGroups=framework&framework=nextjs#hook-up-proxy
  O aviso que é o marco: qualquer um forja o cookie de sessão, e `getSession` o lê sem revalidar. No fim, a comparação em um parágrafo: `getClaims` para saber quem é, `getUser` para o registro atualizado, `getSession` só para pegar o token.

- **Supabase, *JavaScript reference*, `getUser`** — Supabase Docs, sem data · ~2 min de leitura
  https://supabase.com/docs/reference/javascript/auth-getuser
  O contraste com `getClaims`: `getUser` faz uma requisição ao servidor de Auth a cada chamada e por isso é a checagem que enxerga usuário banido e sessão encerrada.

- **CircleCI, *CircleCI incident report for January 4, 2023 security incident*** — Rob Zuber, CircleCI, 12/01/2023 · ~13 min de leitura
  https://circleci.com/blog/jan-4-2023-incident-report/
  O relatório de primeira mão: malware no notebook, sessão de SSO validada com 2FA roubada, acesso a produção e saída de variáveis de ambiente, tokens e chaves de clientes.

### 4.3 OAuth e OIDC pacote a pacote

**Sugerida**

- **OktaDev, *An Illustrated Guide to OAuth and OpenID Connect*** — canal OktaDev, novembro de 2019 · 16:36
  https://www.youtube.com/watch?v=t18YB3xDfXI&hl=en&persist_hl=1
  Para quem nunca viu OAuth: os papéis, o código, os tokens e o OIDC em desenhos, com palavras simples. É a melhor porta de entrada da lista.

- **ByteByteGo, *OAuth 2 Explained In Simple Terms*** — canal ByteByteGo, junho de 2023 · 4:32
  https://www.youtube.com/watch?v=ZV5yTm4pT8g&hl=en&persist_hl=1
  A ideia central em menos de cinco minutos; cabe no meio da aula, antes dos parâmetros.

- **Nate Barbettini, *OAuth 2.0 and OpenID Connect (in plain English)*** — OktaDev, fevereiro de 2018 · 1:02:17
  https://www.youtube.com/watch?v=996OiexHze0&hl=en&persist_hl=1
  A explicação mais didática do assunto, com os papéis, o fluxo e a diferença entre OAuth e OIDC desenhados; o próprio canal avisa na descrição que a parte do implicit está desatualizada.

- **Nate Barbettini, *OAuth and OpenID Connect in Plain English*** — GOTO 2020, canal GOTO Conferences · 18:44
  https://www.youtube.com/watch?v=sSy5-3IkXHE&hl=en&persist_hl=1
  A mesma explicação condensada pelo mesmo autor, para quem quer o essencial em vinte minutos.

**Citadas na aula**

- **IETF, *RFC 9700: Best Current Practice for OAuth 2.0 Security*, seção 2.1.1 "Authorization Code Grant"** — Lodderstedt et al., janeiro de 2025 (BCP 240) · ~3 min de leitura (a seção)
  https://www.rfc-editor.org/rfc/rfc9700.html#section-2.1.1
  A regra em duas linhas: cliente público é obrigado a usar PKCE, cliente confidencial deveria; e só `S256` não expõe o `verifier` na ida.

- **IETF, *RFC 9700*, seções 2.1.2 "Implicit Grant" e 2.4 "Resource Owner Password Credentials Grant"** — janeiro de 2025 · ~3 min de leitura (as duas seções)
  https://www.rfc-editor.org/rfc/rfc9700.html#section-2.1.2
  Por que o implicit não se usa (token na URL, sem como prender o token ao cliente) e por que o password grant é proibido (o cliente vê a senha).

- **IETF, *RFC 7636: Proof Key for Code Exchange*** — Sakimura, Bradley, Agarwal, setembro de 2015 · ~15 min de leitura (o fluxo está na seção 1)
  https://www.rfc-editor.org/rfc/rfc7636.html
  A origem do PKCE: o ataque de interceptação do código num app de celular, que é a pergunta de previsão da aula.

- **Aaron Parecki e Okta, *OAuth 2.0 Playground*** — oauth.com, sem data · ~10 min (interativo)
  https://www.oauth.com/playground/
  O fluxo com PKCE passo a passo no navegador, com a URL de cada etapa montada na tela; bom para o aluno ver a viagem inteira uma vez antes do laboratório.

- **IETF, *RFC 9700*, seção 2.1 "Protecting Redirect-Based Flows"** — janeiro de 2025 · ~4 min de leitura (a seção)
  https://www.rfc-editor.org/rfc/rfc9700.html#section-2.1
  Correspondência exata de string no `redirect_uri`, proibição de redirecionamento aberto, CSRF na volta e quando o PKCE pode fazer esse papel.

- **OWASP, *OAuth 2.0 Protocol Cheat Sheet*** — OWASP Cheat Sheet Series, sem data · ~10 min de leitura
  https://cheatsheetseries.owasp.org/cheatsheets/OAuth2_Cheat_Sheet.html
  A RFC 9700 resumida em lista de verificação, na mesma ordem dela; boa para o aluno guardar.

- **Supabase, *Redirect URLs*** — Supabase Docs, sem data · ~4 min de leitura
  https://supabase.com/docs/guides/auth/redirect-urls
  Onde ficam os endereços de volta no stack do aluno, quais curingas o Supabase aceita e a recomendação de usar o caminho exato em produção.

- **IETF, *RFC 9207: OAuth 2.0 Authorization Server Issuer Identification*** — Meyer zu Selhausen e Fett, março de 2022 · ~10 min de leitura (seções 1 e 2)
  https://www.rfc-editor.org/rfc/rfc9207.html
  O parâmetro `iss` na resposta de autorização e a regra do cliente: comparar com o emissor guardado e abortar se diferir.

- **IETF, *RFC 9700*, seção 4.4 "Mix-Up Attacks"** — janeiro de 2025 · ~8 min de leitura (a seção)
  https://www.rfc-editor.org/rfc/rfc9700.html#section-4.4
  O ataque descrito passo a passo e as duas defesas: identificação do emissor e `redirect_uri` distinto por servidor.

- **PortSwigger Web Security Academy, *OpenID Connect*** — PortSwigger, sem data · ~10 min de leitura
  https://portswigger.net/web-security/oauth/openid
  Papéis, claims e o ID token explicados pelo lado de quem ataca, com as falhas típicas de quem implementa.

- **Salt Labs, *Oh-Auth: Abusing OAuth to take over millions of accounts*** — Aviad Carmel, Salt Security, 24/10/2023 · ~15 min de leitura
  https://salt.security/blog/oh-auth-abusing-oauth-to-take-over-millions-of-accounts
  O token emitido para um app aceito no login de outro, em Vidio, Bukalapak e Grammarly; todos corrigiram antes da publicação. É o ataque do marco com nome e data.

- **OWASP, *ASVS 5.0.0*, capítulo V10 "OAuth and OIDC"** — OWASP, 2025 · ~15 min de leitura
  https://github.com/OWASP/ASVS/blob/v5.0.0/5.0/en/0x19-V10-OAuth-and-OIDC.md
  Os requisitos verificáveis por papel (cliente, servidor de recurso, servidor de autorização); é daqui que saem os itens do "Meu padrão" desta aula e a checagem da 15.2.

- **Salt Labs, *Traveling with OAuth: Account Takeover on Booking.com*** — Aviad Carmel, Salt Security, 02/03/2023 · ~15 min de leitura
  https://salt.security/blog/traveling-with-oauth-account-takeover-on-booking-com
  As três falhas encadeadas: caminho livre no `redirect_uri`, redirecionamento aberto no mesmo domínio e o endereço da troca escolhido pelo cliente no app de celular; com a linha do tempo da correção.

- **Keycloak, *Get started with Keycloak on Docker*** — keycloak.org, sem data · ~10 min de leitura
  https://www.keycloak.org/getting-started/getting-started-docker
  O comando de subida com o administrador inicial, publicado só em `127.0.0.1`, e o passo a passo de realm, usuário e cliente.

- **Keycloak, *Server Administration Guide*** — keycloak.org, sem data · consulta pontual
  https://www.keycloak.org/docs/latest/server_admin/index.html
  Onde está escrito que "Valid Redirect URIs" compara por string exata, aceita curinga no fim e aceita `*` sozinho, com o aviso de não usar em produção; e a opção do método PKCE por cliente.

- **PortSwigger, *Lab: OAuth account hijacking via redirect_uri*** — PortSwigger, lab gratuito · ~30 min
  https://portswigger.net/web-security/oauth/lab-oauth-account-hijacking-via-redirect-uri
  O ataque do passo 4 num alvo que autoriza: o admin tem sessão ativa no provedor e abre o que vier do servidor de exploração.

- **PortSwigger, *Lab: Forced OAuth profile linking*** — PortSwigger, lab gratuito · ~30 min
  https://portswigger.net/web-security/oauth/lab-oauth-forced-oauth-profile-linking
  O `state` ausente na prática: um CSRF vincula o perfil social do atacante à conta do admin.

### 4.4 Login social, vinculação de contas, BFF e SSO corporativo

**Sugerida**

- **Philippe De Ryck, *Breaking & Securing OAuth 2.0 in Frontends*, trecho sobre o login silencioso do atacante** — YOW! 2025, canal GOTO Conferences · 40:39 no total, trecho de 4 min 34 s, de 21:30 a 26:04
  https://www.youtube.com/watch?v=oGktdQ45bTg&t=1290s&hl=en&persist_hl=1
  Um dos autores da RFC 10017 explica por que esconder o token não adianta e demonstra, a partir de 23:50, o script pedindo tokens novos num iframe invisível.

- **ByteByteGo, *What Is Single Sign-on (SSO)? How It Works*** — canal ByteByteGo, novembro de 2022 · 4:54
  https://www.youtube.com/watch?v=O1cRJWYF-g4&hl=en&persist_hl=1
  O passo a passo do SSO em desenho, do clique no app à volta do provedor, com SAML e OIDC lado a lado; para quem nunca viu um.

- **Cisco Duo, *What is SAML? The beer drinker's guide*** — Duo Blog · ~15 min de leitura (a primeira metade basta)
  https://duo.com/blog/the-beer-drinkers-guide-to-saml
  SAML explicado com uma pulseira de festival: quem confere o documento, quem serve e o que é a asserção, sem pressupor nada.

- **Philippe De Ryck, *Breaking & Securing OAuth 2.0 in Frontends*** — YOW! 2025, canal GOTO Conferences · 40:39
  https://www.youtube.com/watch?v=oGktdQ45bTg&hl=en&persist_hl=1
  A palestra inteira: as duas demonstrações de ataque contra clientes OAuth no navegador e a saída estrutural pelo BFF, na voz de quem escreveu a especificação.

**Citadas na aula**

- **Supabase, *Identities*, seção "How Auth links identities"** — Supabase Docs, sem data · ~2 min de leitura (a seção)
  https://supabase.com/docs/guides/auth/identities#how-auth-links-identities
  O Supabase vincula automaticamente identidades com o mesmo email, nomeia o pre-account takeover como o risco de vincular a email não verificado e diz o que faz para evitar: remove as identidades não confirmadas da conta.

- **Supabase, *General configuration*, opção "Confirm Email"** — Supabase Docs, sem data · ~1 min de leitura (o item)
  https://supabase.com/docs/guides/auth/general-configuration
  A frase que importa: com a opção desligada, o Supabase confirma implicitamente o email no banco. É o que tira o chão da proteção contra pre-account takeover.

- **Supabase, *CLI configuration*, `auth.email.enable_confirmations`** — Supabase Docs, sem data · ~1 min de leitura (o item)
  https://supabase.com/docs/guides/local-development/cli/config#auth.email.enable_confirmations
  No ambiente local, a confirmação de email vem desligada por padrão: confira o `config.toml` além do painel.

- **Supabase, *Single Sign-On with SAML 2.0*, seção "User accounts and identities"** — Supabase Docs, sem data · ~2 min de leitura (a seção)
  https://supabase.com/docs/guides/auth/enterprise-sso/auth-sso-saml#user-accounts-and-identities
  Conta de SSO não é vinculada a conta existente "por razões de segurança", o mesmo email pode existir duas vezes, e a doc manda referenciar o usuário pelo UUID.

- **Descope, *nOAuth: How Microsoft OAuth Misconfiguration Can Lead to Full Account Takeover*** — Descope, 20/06/2023 · ~8 min de leitura (use o exemplo do ataque)
  https://www.descope.com/blog/post/noauth
  O lado do provedor: no Azure AD, o email que vinha no token era editável e não verificado, e apps que juntavam contas por ele entregavam a conta da vítima.

- **Avinash Sudhodanan e Andrew Paverd, *Pre-hijacked accounts: An Empirical Study of Security Failures in User Account Creation on the Web*** — USENIX Security 2022 · ~1 min de leitura (o resumo)
  https://www.usenix.org/conference/usenixsecurity22/presentation/sudhodanan
  O lado do app, medido: de 75 serviços populares, pelo menos 35 eram vulneráveis a alguma forma de sequestro feito antes de a vítima criar a conta.

- **OWASP, *ASVS 5.0.0*, capítulo V6 "Authentication"** — OWASP, 2025 · ~20 min de leitura (o capítulo; a aula usa 6.1.3 e 6.8)
  https://github.com/OWASP/ASVS/blob/v5.0.0/5.0/en/0x15-V6-Authentication.md
  O requisito 6.1.3 é o marco: se há vários caminhos de autenticação, todos ficam documentados com os controles e a força que valem em todos; o 6.8.1 é a vinculação, com a mitigação de identificar o usuário pelo emissor junto do identificador.

- **IETF, *RFC 10017: OAuth 2.0 for Browser-Based Applications*, seção 6 "Application Architecture Patterns"** — Parecki, De Ryck, Waite, agosto de 2026 (BCP 212) · ~25 min de leitura (a seção 6)
  https://www.rfc-editor.org/rfc/rfc10017.html#section-6
  BFF, backend mediador de tokens e cliente no navegador, cada um com a análise do que o código malicioso consegue; na análise do BFF, a frase de que nada impede o sequestro do cliente a não ser não executar o código malicioso.

- **IETF, *RFC 10017*, seção 5.1.3 "Acquisition and Extraction of New Tokens"** — Parecki, De Ryck, Waite, agosto de 2026 · ~3 min de leitura (a seção)
  https://www.rfc-editor.org/rfc/rfc10017.html#section-5.1.3
  A ideia central do marco em uma página: o script ignora os tokens do app e pede um par novo, e nem token curto, nem rotação, nem DPoP resolvem.

- **IETF, *RFC 9449: OAuth 2.0 Demonstrating Proof of Possession (DPoP)*** — Fett et al., setembro de 2023 · ~10 min (introdução e visão geral)
  https://www.rfc-editor.org/rfc/rfc9449.html
  O DPoP como conceito: o token fica preso a uma chave que o cliente prova possuir a cada chamada; a aula só precisa da introdução.

- **OpenID Foundation, *OpenID Connect Core 1.0*, "Authentication Request"** — OpenID Foundation, sem data · ~5 min de leitura (os parâmetros `prompt` e `max_age`)
  https://openid.net/specs/openid-connect-core-1_0.html#AuthRequest
  Onde estão `prompt=login` e `max_age`, que pedem ao provedor uma autenticação nova ou recente, e o `auth_time` que volta no ID token para o app conferir.

- **Google, *OpenID Connect*, parâmetros `prompt` e `auth_time`** — Google for Developers, sem data · consulta pontual
  https://developers.google.com/identity/openid-connect/openid-connect#authenticationuriparameters
  A lista de `prompt` tem `none`, `consent` e `select_account`, sem `login`; e o `auth_time` só volta se pedido e habilitado. Na mesma página, o aviso de usar `sub`, nunca o email, como identificador.

- **Microsoft, *OAuth 2.0 authorization code flow*, parâmetro `prompt`** — Microsoft Learn, sem data · consulta pontual
  https://learn.microsoft.com/en-us/entra/identity-platform/v2-oauth2-auth-code-flow
  O contraste com o Google: no Entra ID, `prompt=login` obriga a pessoa a digitar a credencial naquele pedido.

- **Supabase, *Single Sign-On with SAML 2.0*, pergunta "Why doesn't IdP-initiated SAML flow work with PKCE"** — Supabase Docs, sem data · ~2 min de leitura
  https://supabase.com/docs/guides/auth/enterprise-sso/auth-sso-saml#why-doesnt-idp-initiated-saml-flow-work-with-pkce-and-whats-the-alternative
  A resposta que chega sem ter sido pedida não tem o `verifier`, e a alternativa é um atalho no provedor que aponta para uma rota do app que inicia o fluxo.

- **GitHub Security Lab (Peter Stöckli), *Sign in as anyone: Bypassing SAML SSO authentication with parser differentials*** — GitHub Blog, 12/03/2025 · 13 min de leitura
  https://blog.github.com/security/vulnerability-research/sign-in-as-anyone-bypassing-saml-sso-authentication-with-parser-differentials/
  O caso real: dois parsers XML no caminho da assinatura, uma assinatura válida virando login como qualquer usuário, corrigido na 1.18.0, com uma instância explorável achada no GitLab.

- **WorkOS, *Directory Sync*** — WorkOS Docs, sem data · ~5 min de leitura (definições)
  https://workos.com/docs/directory-sync
  O que é SCIM e o ciclo de vida do usuário (entrar, mudar, sair do diretório do cliente) explicados por um provedor que vende exatamente isso.

- **Microsoft, *Develop and plan provisioning for a SCIM endpoint in Microsoft Entra ID*** — Microsoft Learn, sem data · consulta pontual (o ciclo de sincronização)
  https://learn.microsoft.com/en-us/entra/identity/app-provisioning/use-scim-to-provision-users-and-groups
  O que o Entra ID manda para o seu app por SCIM e de quanto em quanto tempo: cerca de 40 minutos entre uma sincronização e outra.

- **Keycloak, *Server Administration Guide*, "Managing users and groups through SCIM"** — Keycloak, sem data · ~3 min de leitura (a introdução e como ligar)
  https://www.keycloak.org/docs/latest/server_admin/index.html#_managing_scim
  O Keycloak recebe usuários e grupos por SCIM, e a opção é ligada em cada realm.

- **Model Context Protocol, *Authorization* (revisão 2026-07-28)** — modelcontextprotocol.io · ~5 min de leitura (a seção "Roles")
  https://modelcontextprotocol.io/specification/latest/basic/authorization
  O servidor MCP protegido é um servidor de recurso OAuth 2.1 e o cliente MCP é um cliente OAuth: as regras da 4.3 valem inteiras.

### 4.5 MFA e passkeys

**Sugerida**

- **Huntress, *How Adversary-in-the-Middle (AitM) Attacks Steal Session Tokens & Bypass MFA*** — canal Huntress, julho de 2025 · 3:12
  https://www.youtube.com/watch?v=G-d1cZosd9M&hl=en&persist_hl=1
  O ataque da aula passo a passo: o site falso repassa a senha e o código ao site verdadeiro e fica com a sessão.

- **Microsoft Security, *What are passkeys? Explained in under 4 minutes*** — canal Microsoft Security · 3:54
  https://www.youtube.com/watch?v=bdp8RdjV6PU&hl=en&persist_hl=1
  Uma volta rápida pelo que é a passkey, para quem nunca usou uma; cabe no meio da aula.

- **Duo, *Guide to Web Authentication*** — webauthn.guide · ~10 min de leitura, com código
  https://webauthn.guide/
  A página mais didática sobre o mecanismo: chave pública do zero, e o registro e o login passo a passo, com o que o navegador manda e recebe em cada um.

- **Computerphile, *How Passkeys Work*** — Mike Pound, Universidade de Nottingham, canal Computerphile, dezembro de 2025 · 19:07
  https://www.youtube.com/watch?v=xYfiOnufBSk&hl=en&persist_hl=1
  Mike Pound, da Universidade de Nottingham, explica o que é uma passkey e como ela funciona; o material longo da aula, no fechamento, para rever o mecanismo com outra voz.

**Citadas na aula**

- **NIST, *SP 800-63B-4*, seção "Restricted Authenticators"** — NIST, julho de 2025 · ~3 min de leitura (a seção)
  https://pages.nist.gov/800-63-4/sp800-63b.html#restricted
  Por que o SMS e a voz pela rede telefônica são autenticadores "restritos", e o que o sistema precisa oferecer e avisar quando os aceita.

- **OWASP, *Multifactor Authentication Cheat Sheet*** — OWASP Cheat Sheet Series, sem data · ~20 min de leitura (use as seções do marco)
  https://cheatsheetseries.owasp.org/cheatsheets/Multifactor_Authentication_Cheat_Sheet.html
  Prós e contras de cada fator (OTP, SMS, email, chave física, passkey) e as seções de desenho que o marco `fallback` usa: hashing de OTP, tentativas falhas, reset e troca de fator.

- **NIST, *SP 800-63B-4*, seção "Phishing Resistance"** — NIST, julho de 2025 · ~5 min de leitura (a seção)
  https://pages.nist.gov/800-63-4/sp800-63b.html#verifimpers
  A frase da aula: autenticador de digitação manual não é resistente a phishing porque nada amarra a saída à sessão; e os dois métodos reconhecidos, amarração ao canal e ao nome do verificador.

- **Cloudflare, *The mechanics of a sophisticated phishing scam and how we stopped it*** — Cloudflare Blog, 09/08/2022 · ~10 min de leitura
  https://blog.cloudflare.com/2022-07-sms-phishing-attacks/
  O AitM descrito por quem sofreu: 76 funcionários com SMS em menos de um minuto, a página que repassava as credenciais pelo Telegram e pedia o TOTP, três pessoas que digitaram, e a chave FIDO2 que tornou tudo inútil.

- **Twilio, *Incident Report: Employee and Customer Account Compromise*** — Twilio Blog, agosto a outubro de 2022 · ~10 min de leitura (as atualizações de 24/08 e 27/10)
  https://www.twilio.com/en-us/blog/archive/2022/august-2022-social-engineering-attack
  O outro lado do mesmo ataque: a página falsa de login, o acesso a ferramentas internas, a conta final de 209 clientes e 93 usuários do Authy (os 163 da atualização de agosto eram parciais) e, entre as medidas, chaves FIDO2 para todos os funcionários.

- **passkeys.dev, *What are passkeys?*** — membros do W3C WICA CG, da FIDO Alliance e da M3 Foundation, atualizada em 21/09/2026 · ~5 min de leitura
  https://passkeys.dev/docs/intro/what-are-passkeys/
  A explicação para desenvolvedores: o servidor guarda só a chave pública, e quem garante que a passkey só é usada no serviço certo é o navegador e o sistema, não a pessoa.

- **W3C, *Web Authentication Level 3*, seção "Verifying an Authentication Assertion"** — W3C Recommendation, 25/08/2026 · consulta pontual
  https://www.w3.org/TR/webauthn-3/#sctn-verifying-assertion
  A lista de passos que o servidor executa no login, com a conferência da origem no `clientDataJSON` e do hash do RP ID nos dados do autenticador.

- **passkeys.dev, *Related Origin Requests*** — passkeys.dev, atualizada em 08/12/2026 · consulta pontual
  https://passkeys.dev/docs/advanced/related-origins/
  A exceção à trava do navegador: o dono do RP ID publica a lista de outros domínios que podem usar a mesma passkey.

- **Chrome for Developers, *WebAuthn: Emulate authenticators*** — Chrome DevTools, documentação · consulta pontual
  https://developer.chrome.com/docs/devtools/webauthn
  Como ligar o autenticador virtual que o laboratório usa, para registrar e testar passkeys sem tocar no aparelho de verdade.

- **NIST, *SP 800-63B-4*, Apêndice B "Syncable Authenticators"** — NIST, julho de 2025 · ~10 min de leitura
  https://pages.nist.gov/800-63-4/sp800-63b.html#appB
  Por que a passkey sincronizada é aceita e com que cuidados; a seção do AAL3 explica por que ela não serve lá (a chave é exportável).

- **Supabase, *Passkey authentication*** — Supabase Docs, sem data · ~8 min de leitura
  https://supabase.com/docs/guides/auth/passkeys
  A cerimônia em três passos no stack dele e o aviso de desenho: a passkey é amarrada ao RP ID, e trocar o RP ID invalida todas as passkeys cadastradas.

- **Supabase, *Multi-Factor Authentication*** — Supabase Docs, sem data · ~10 min de leitura
  https://supabase.com/docs/guides/auth/auth-mfa
  O `aal1` e o `aal2` no JWT e a instrução de usar esse valor nas regras do frontend, do backend e do banco: é o MFA exigido no servidor.

- **Supabase Auth, *internal/models/amr.go*** — código no GitHub · consulta pontual
  https://github.com/supabase/auth/blob/master/internal/models/amr.go
  A função `IsAAL2Claim` lista os métodos que elevam a sessão a `aal2`: TOTP, telefone, WebAuthn como segundo fator e código de recuperação. O login direto por passkey não está na lista.

- **PortSwigger, *Lab: 2FA simple bypass*** — PortSwigger, lab gratuito · ~10 min
  https://portswigger.net/web-security/authentication/multi-factor/lab-2fa-simple-bypass
  O MFA de enfeite na prática: com a senha da vítima, pular a tela do código e ir direto à página da conta.

- **MasterKale, *SimpleWebAuthn*** — repositório no GitHub (MIT), pasta `example/` · consulta durante o laboratório
  https://github.com/MasterKale/SimpleWebAuthn
  Biblioteca TypeScript de WebAuthn com um servidor de exemplo; no `example/index.ts`, `expectedOrigin` e `expectedRPID` aparecem nas duas verificações.

### 4.6 Recuperação de conta e account takeover

**Sugerida**

- **IppSec, *Attacking Password Resets with Host Header Injection*, trecho** — canal IppSec, abril de 2023 · 13:52 no total, trecho de 3 min 40 s, de 1:50 a 5:30
  https://www.youtube.com/watch?v=KcYBV1L2w_s&t=110s&hl=en&persist_hl=1
  O ataque inteiro em menos de quatro minutos: o `Host` alterado aparece no email de reset, um robô abre o link sem a vítima clicar, e o endereço IP mostra que foi um serviço automático.

- **PortSwigger, *Lab: Basic password reset poisoning*** — PortSwigger, lab gratuito · ~15 min
  https://portswigger.net/web-security/host-header/exploiting/password-reset-poisoning/lab-host-header-basic-password-reset-poisoning
  O mesmo ataque do laboratório num alvo que autoriza, com a vítima que clica em qualquer link recebido.

- **PortSwigger, *Lab: Password reset poisoning via middleware*** — PortSwigger, lab gratuito · ~20 min
  https://portswigger.net/web-security/authentication/other-mechanisms/lab-password-reset-poisoning-via-middleware
  A variação que mais acontece com proxy na frente: o cabeçalho que o app confia não é o `Host`, é o que o middleware repassa.

- **IppSec, *Attacking Password Resets with Host Header Injection*** — canal IppSec, abril de 2023 · 13:52
  https://www.youtube.com/watch?v=KcYBV1L2w_s&hl=en&persist_hl=1
  O vídeo inteiro: o ataque, um app de exemplo gerado por IA que nasce vulnerável, e as formas de proteger, com a lista de domínios permitidos como a principal.

**Citadas na aula**

- **NIST, *SP 800-63B-4*, seção "Account Recovery"** — NIST, julho de 2025 · ~10 min de leitura (a seção e a de notificação)
  https://pages.nist.gov/800-63-4/sp800-63b.html#recovery
  Os quatro jeitos reconhecidos de recuperar uma conta, o código de recuperação com pelo menos 64 bits, a validade máxima de cada código emitido (24 horas por email, 10 minutos por SMS ou voz) e a regra de que toda recuperação notifica o titular.

- **NIST, *SP 800-63B-4*, seção "Recovery at AAL2"** — NIST, julho de 2025 · ~1 min de leitura (a seção)
  https://pages.nist.gov/800-63-4/sp800-63b.html#recovery-at-aal2
  Conta com dois fatores pede dois códigos por métodos diferentes, ou um código mais um fator que a pessoa ainda tem, ou nova prova de identidade.

- **OWASP, *Forgot Password Cheat Sheet*, seção "Forgot Password Request"** — OWASP Cheat Sheet Series, sem data · ~3 min de leitura (a seção)
  https://cheatsheetseries.owasp.org/cheatsheets/Forgot_Password_Cheat_Sheet.html#forgot-password-request
  Mensagem e tempo iguais para conta que existe e que não existe no pedido de reset: a enumeração da 4.1, agora na porta dos fundos.

- **Supabase Auth, *internal/api/verify.go*** — código no GitHub · consulta pontual
  https://github.com/supabase/auth/blob/master/internal/api/verify.go
  Abrir o link de recuperação já emite os tokens de uma sessão. No `user.go`, na mesma pasta, a troca de senha é recusada enquanto quem tem segundo fator não chega ao `aal2`.

- **The Copenhagen Book, *Server-side tokens*** — pilcrowonpaper, thecopenhagenbook.com (MIT) · ~5 min de leitura
  https://copenhagen.pilcrowonpaper.com/server-side-tokens
  Entropia mínima de 112 bits (de 120 a 256 é a boa faixa), e a regra de que token de uso único é apagado na mesma operação que o lê.

- **Supabase, *Email templates*, seção "Email prefetching"** — Supabase Docs, sem data · ~2 min de leitura (a seção)
  https://supabase.com/docs/guides/auth/auth-email-templates#email-prefetching
  O filtro de email que abre o link e gasta o token antes da pessoa, e as saídas: mandar um código para digitar ou pôr um botão de confirmação no meio.

- **PortSwigger, *Password reset poisoning*** — Web Security Academy, sem data · ~6 min de leitura
  https://portswigger.net/web-security/host-header/exploiting/password-reset-poisoning
  O ataque explicado do zero: como um reset normal funciona, o que muda quando o link é montado com o `Host`, e o antivírus que abre o link no lugar da vítima. A melhor leitura para quem está vendo o assunto pela primeira vez.

- **MDN, *Referrer-Policy*** — MDN Web Docs · consulta pontual
  https://developer.mozilla.org/en-US/docs/Web/HTTP/Reference/Headers/Referrer-Policy
  O que cada valor manda no `Referer`; o padrão atual, `strict-origin-when-cross-origin`, já corta o caminho e a query para outros sites, e `no-referrer` não manda nada.

- **OWASP, *Forgot Password Cheat Sheet*, seção "URL Tokens"** — OWASP Cheat Sheet Series, sem data · ~3 min de leitura (a seção)
  https://cheatsheetseries.owasp.org/cheatsheets/Forgot_Password_Cheat_Sheet.html#url-tokens
  As três regras do link: não montar a URL com o cabeçalho `Host` (fixa ou validada contra uma lista), HTTPS, e `Referrer-Policy: no-referrer` na página de reset; mais o limite contra força bruta no token.

- **Supabase, *CLI configuration*, `auth.site_url` e `auth.additional_redirect_urls`** — Supabase Docs, sem data · ~2 min de leitura (os dois itens)
  https://supabase.com/docs/guides/local-development/cli/config#auth.site_url
  O `site_url` serve de lista de redirecionamentos permitidos e de base para montar as URLs dos emails; o item vizinho é a lista de URLs exatas permitidas.

- **OWASP, *Multifactor Authentication Cheat Sheet*, seção "Resetting MFA"** — OWASP Cheat Sheet Series, sem data · ~3 min de leitura (a seção)
  https://cheatsheetseries.owasp.org/cheatsheets/Multifactor_Authentication_Cheat_Sheet.html#resetting-mfa
  Não existe um jeito melhor para todos: códigos de recuperação, mais de um fator cadastrado, suporte com verificação rigorosa; e o alerta de que esse caminho não pode virar o jeito de pular o MFA.

- **OWASP, *ASVS 5.0.0*, capítulo V6 "Authentication"** — OWASP, 2025 · consulta pontual (6.2.3, 6.4.3 e 6.4.4)
  https://github.com/OWASP/ASVS/blob/v5.0.0/5.0/en/0x15-V6-Authentication.md
  A régua para preencher a coluna do corte: senha atual para trocar a senha, reset que não pula o MFA e fator perdido com prova do mesmo nível do cadastro.

- **GitLab, *GitLab Critical Security Release: 16.7.2, 16.6.4, 16.5.6*** — GitLab, 11/01/2024 · ~8 min de leitura (o item da CVE e as perguntas frequentes)
  https://docs.gitlab.com/releases/patches/patch-release-gitlab-16-7-2-released/
  A CVE-2023-7028 contada pelo GitLab: o link de reset entregue a um email não verificado, nota 10,0, a pista do parâmetro `email` como array JSON, e a nota de que contas com 2FA tiveram a senha redefinida mas não foram tomadas.

## Módulo 5

### 5.1 Autorização: modelos, IDOR e onde decidir

**Sugerida**

- **AuthZed, *Google Zanzibar EXPLAINED in 5 Minutes*** — YouTube, canal oficial da AuthZed, mar/2025 · 5 min 24 s
  https://www.youtube.com/watch?v=NucGnIL-lD4&hl=en&persist_hl=1
  Relação, tupla e checagem explicadas por quem vende um motor ReBAC; serve para ver o modelo, não para escolher fornecedor.

- **NahamSec, *Insecure Direct Object Reference / IDOR Explained // How to Bug Bounty*** — YouTube, fev/2024 · 13 min 27 s
  https://www.youtube.com/watch?v=bCUqio4gNu4&hl=en&persist_hl=1
  O IDOR do ponto de vista de quem caça: onde procurar o identificador, como testar com duas contas, o que conta como achado. É o laboratório desta aula do lado de fora.

- **PortSwigger Web Security Academy, *Access control vulnerabilities and privilege escalation*** — PortSwigger, sem data · ~15 min o texto, labs à parte
  https://portswigger.net/web-security/access-control
  Teoria e laboratórios online autorizados de escalada vertical, horizontal e IDOR, para quem quiser repetir o ataque fora do Balcão.

**Citadas na aula**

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

- **OWASP, *Authorization Testing Automation Cheat Sheet* — seção "Proposition"** — OWASP Cheat Sheet Series · ~10 min de leitura
  https://cheatsheetseries.owasp.org/cheatsheets/Authorization_Testing_Automation_Cheat_Sheet.html
  É o laboratório desta aula descrito pela OWASP: a matriz de autorização num arquivo que um programa lê, e testes de integração que usam esse arquivo como fonte, de modo que mudar a matriz muda os testes.

- **OWASP, *ASVS 5.0, capítulo V8 Authorization*** — repositório oficial do ASVS no GitHub · ~6 min de leitura
  https://github.com/OWASP/ASVS/blob/master/5.0/en/0x17-V8-Authorization.md
  Os requisitos da aula com o nível de cada um: 8.1.1 (regras escritas por função e por dado, nível 1), 8.1.2 (por campo, nível 2), 8.2.1 a 8.2.3 (função, dado e campo) e 8.3.1 (a decisão numa camada confiável).

- **OWASP, *Authorization Cheat Sheet* — seção "Prefer Attribute and Relationship Based Access Control over RBAC"** — OWASP Cheat Sheet Series · ~4 min de leitura (a seção)
  https://cheatsheetseries.owasp.org/cheatsheets/Authorization_Cheat_Sheet.html
  O argumento de por que papel sozinho não aguenta regra por atributo e por relação; as seções "Deny by Default" e "Validate the Permissions on Every Request" da mesma página são o marco `onde-decidir`.

- **Ruoming Pang et al. (Google), *Zanzibar: Google's Consistent, Global Authorization System*** — USENIX ATC '19, 2019 · ~2 min o resumo
  https://www.usenix.org/conference/atc19/presentation/pang
  O artigo do ReBAC: o resumo diz que o sistema atende Drive, YouTube, Calendar e outros, com trilhões de listas de acesso e milhões de checagens por segundo. Basta o resumo.

- **OpenFGA, *Concepts*** — documentação do OpenFGA · ~10 min de leitura
  https://openfga.dev/docs/concepts
  O vocabulário do ReBAC aplicado (tipo, relação, tupla) num motor aberto inspirado no Zanzibar; é a ponte para a Arquitetura 6.2, que monta o laboratório com ele.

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

- **Gal Nagli (Wiz Research), *Critical Vulnerability in AI Vibe Coding platform Base44*** — Wiz Blog, 29/07/2025 · ~8 min de leitura
  https://www.wiz.io/blog/critical-vulnerability-base44
  O caso do marco: Swagger público, endpoints de cadastro que aceitavam só o `app_id`, conta verificada em app privado com SSO, correção em menos de 24 h.

- **Brian Krebs, *First American Financial Corp. Leaked Hundreds of Millions of Title Insurance Records*** — KrebsOnSecurity, 24/05/2019 · ~6 min de leitura
  https://krebsonsecurity.com/2019/05/first-american-financial-corp-leaked-hundreds-of-millions-of-title-insurance-records/
  O IDOR clássico: número do documento na URL, trocado para cima e para baixo, cerca de 885 milhões de arquivos sem login.

### 5.2 RLS por dentro, e quem fura o RLS

**Sugerida**

- **Net Ninja, *Supabase Tutorial #10 - Intro to RLS & Policies*** — YouTube, set/2022 · 7 min 34 s
  https://www.youtube.com/watch?v=WAa3a-HxLVs&hl=en&persist_hl=1
  Introdução para quem nunca viu RLS, dentro de um curso de Supabase para iniciantes.

- **Paul Copplestone (Supabase), *Everything you need to know about Postgres Row Level Security*, POSETTE 2024** — YouTube, canal Microsoft Developer, jun/2024 · 18 min 19 s no total, trecho de 3 min 15 s, de 9:41 a 12:56
  https://www.youtube.com/watch?v=vZT1Qx2xUCo&hl=en&persist_hl=1&t=581
  O capítulo "USING clause", o "WITH CHECK clause" e o de várias policies por tabela, no Postgres puro, sem Supabase.

- **Code Teardown, *Why Vibe-Coded Apps Leak Your Data (Supabase RLS)*** — YouTube, nov/2026 · 13 min 30 s
  https://www.youtube.com/watch?v=ELA90F-JqTY&hl=en&persist_hl=1
  A aula inteira contada de uma requisição só: a chave na página, o endereço que vira consulta, a role, os grants e a policy; cita o levantamento da Crissy Field e a mudança de grants do Supabase.

**Citadas na aula**

- **Supabase, *API keys*** — Supabase Docs · ~10 min de leitura
  https://supabase.com/docs/guides/api/api-keys
  A tabela que a aula usa: chave publicável vira `anon` ou `authenticated`, chave secreta vira `service_role` com `BYPASSRLS`; a descontinuação das chaves `anon` e `service_role` legadas no início de 2027; e a chave secreta recusada com 401 quando chega de um navegador.

- **Supabase, *Securing your API* — seções "Grants and RLS" e "Default privileges"** — Supabase Docs · ~8 min de leitura (as duas seções)
  https://supabase.com/docs/guides/api/securing-your-api
  As duas checagens em sequência, os privilégios que tabela nova em `public` recebia e a consulta que mostra o que o projeto dele concede hoje.

- **Supabase, *Breaking Change: Tables not exposed to Data and GraphQL API automatically*** — GitHub Discussions do Supabase, 28/04/2026 · ~5 min de leitura
  https://github.com/orgs/supabase/discussions/45329
  O anúncio com as datas: opção em 28/04/2026, padrão para projeto novo em 30/05/2026, aplicação prevista a todos em 30/10/2026; e a frase que importa, tabela que já existia mantém os grants.

- **Supabase, *Row Level Security* — seções "Write a policy for each operation" e "`auth.uid()`"** — Supabase Docs, atualizada em dez/2026 · ~12 min de leitura (as duas seções)
  https://supabase.com/docs/guides/database/postgres/row-level-security
  Uma policy por comando com o papel de cada cláusula, o aviso de que UPDATE precisa de SELECT, o `TO authenticated` e a armadilha do `or auth.uid() is null`, com o porquê.

- **PostgreSQL, *CREATE POLICY*** — documentação do PostgreSQL · ~10 min de leitura
  https://www.postgresql.org/docs/current/sql-createpolicy.html
  A fonte de como permissivas e restritivas se combinam e de qual cláusula vale para qual comando; a tabela "Policies Applied by Command Type" no fim da página é a referência rápida, e mostra que no UPDATE a linha nova também passa pela policy de SELECT quando o comando lê a tabela.

- **PostgreSQL, *Row Security Policies*** — documentação do PostgreSQL · ~10 min de leitura
  https://www.postgresql.org/docs/current/ddl-rowsecurity.html
  O parágrafo da aula, na fonte: superusuário e role com `BYPASSRLS` sempre ignoram; o dono da tabela normalmente também, a não ser com `FORCE ROW LEVEL SECURITY`; e sem policy, nega tudo.

- **OWASP, *Multi Tenant Security Cheat Sheet* — seções "Do Not Use an RLS-Bypassing Role for Tenant-Scoped Request Paths" e "Scope Tenant Context to the Transaction"** — OWASP Cheat Sheet Series · ~6 min de leitura (as duas seções)
  https://cheatsheetseries.owasp.org/cheatsheets/Multi_Tenant_Security_Cheat_Sheet.html
  Role de aplicação sem `BYPASSRLS`, checar `rolsuper` e `rolbypassrls` da role que roda de verdade, e por que o contexto do usuário vai na transação e não na sessão quando há pool.

- **PostgreSQL, *System Administration Functions*, `set_config`** — documentação do PostgreSQL · ~2 min de leitura (o item)
  https://www.postgresql.org/docs/current/functions-admin.html#FUNCTIONS-ADMIN-SET
  A função que põe o id do usuário na conexão; com o terceiro argumento verdadeiro, o valor vale só até o fim da transação.

- **Gal Nagli (Wiz Research), *Hacking Moltbook: The AI Social Network Any Human Can Control*** — Wiz Blog, 02/02/2026 · ~10 min de leitura
  https://www.wiz.io/blog/exposed-moltbook-database-reveals-millions-of-api-keys
  O ataque da aula num caso de 2026: chave no JavaScript, `curl` no PostgREST, nomes de tabela tirados das dicas das mensagens de erro, leitura e escrita; a escrita continuou aberta depois da primeira correção.

- **Matt Palmer, *CVE-2025-48757*** — mattpalmer.io, 29/05/2025 · ~6 min de leitura
  https://mattpalmer.io/posts/CVE-2025-48757/
  A descrição técnica: RLS ausente ou insuficiente em projetos gerados, requisição direta com a chave pública, leitura e escrita; com a linha do tempo da divulgação.

- **Matt Palmer, *Statement on CVE-2025-48757*** — mattpalmer.io, 2025 · ~6 min de leitura
  https://mattpalmer.io/posts/statement-on-CVE-2025-48757/
  Os números da varredura de março (303 endpoints em 170 de 1.645 projetos) e, em maio, a volta ao primeiro site: sem o cabeçalho de login os controles caíam, e um `POST` gravou `payment_status: "paid"`. O texto não mostra qual era a policy. Diga sempre "segundo o pesquisador".

- **NIST NVD, *CVE-2025-48757*** — National Vulnerability Database · ~2 min de leitura
  https://nvd.nist.gov/vuln/detail/CVE-2025-48757
  O registro oficial, com CWE-863 e a nota de que o fornecedor contesta, porque cada cliente da plataforma aceita a responsabilidade de proteger os dados do próprio app: o marco `plataforma` da 5.1 escrito num CVE.

- **Crissy Field, *Lovable: Many Apps Built on the Platform Expose Sensitive Data*** — crissyfield.de, nov/2026 · ~10 min de leitura
  https://crissyfield.de/research/lovable-en/
  O retrato de 2026, feito com o Handelsblatt: 159.041 projetos do Common Crawl, 24.664 mandando registros do Supabase sem login e, desses, 7.403 com e-mails; leia também a seção "Limitations", que diz o que os números não provam.

### 5.3 Armadilhas do RLS e o Supabase além das tabelas

**Sugerida**

- **Jon Meyers (Supabase), *Advanced Row Level Security (RLS) Policies // Authorization Deep Dive*** — YouTube, canal oficial do Supabase, jul/2024 · 23 min 21 s no total, trecho de 1 min 27 s, de 10:28 a 11:55
  https://www.youtube.com/watch?v=PdEutzhsrws&hl=en&persist_hl=1&t=628
  O capítulo "Enabling security_invoker to enforce RLS on Views": a view que mostrava tudo passa a respeitar o RLS com uma opção.

- **Supabase, *Getting Started with File Storage on Supabase*** — YouTube, canal oficial do Supabase, abr/2026 · 7 min 56 s no total, trecho de 2 min 45 s, de 5:11 ao fim
  https://www.youtube.com/watch?v=ch2UGHMreB0&hl=en&persist_hl=1&t=311
  Bom para quem nunca viu um bucket: os capítulos "Setting RLS policies" e "Testing out the policy", com a policy escrita e testada na tela.

**Citadas na aula**

- **Supabase, *Row Level Security* — seção "`auth.jwt()`"** — Supabase Docs, atualizada em dez/2026 · ~4 min de leitura (a seção)
  https://supabase.com/docs/guides/database/postgres/row-level-security
  A doc do próprio Supabase: `raw_user_meta_data` o usuário altera com `updateUser()` e não serve para autorização; `raw_app_meta_data` não; e o aviso de que o JWT não reflete a mudança até ser renovado.

- **Supabase, *Custom Claims & Role-based Access Control (RBAC)*** — Supabase Docs · ~12 min de leitura
  https://supabase.com/docs/guides/api/custom-claims-and-role-based-access-control-rbac
  O caminho certo para papel no JWT: tabela de papéis e um Custom Access Token Hook que põe a claim no token antes de ele ser emitido.

- **Supabase, *Anonymous sign-ins*** — Supabase Docs · ~5 min de leitura
  https://supabase.com/docs/guides/auth/auth-anonymous
  A tabela que separa usuário anônimo (role `authenticated`, `is_anonymous: true`), usuário permanente e a chave `anon`; o aviso de revisar as policies antes de ligar; o limite por IP; e o alerta de cache de página estática no Next.js.

- **Supabase, *Restrict anonymous user access*** — Supabase Docs · ~5 min de leitura
  https://supabase.com/docs/guides/auth/auth-anonymous/access-control
  A policy restritiva com `is_anonymous`, por que ela precisa ser restritiva (permissivas somam com OR) e a versão que lê `auth.users` por uma função para não depender da claim velha.

- **Supabase, *Row Level Security* — seções "Use security definer functions" e "Expose a view safely"** — Supabase Docs · ~6 min de leitura (as duas seções)
  https://supabase.com/docs/guides/database/postgres/row-level-security
  A receita da aula na fonte: `search_path = ''`, nomes qualificados, nunca num schema exposto; e `security_invoker = true` para view no Postgres 15+.

- **Supabase, *Advisors* — lints `0010_security_definer_view`, `0011_function_search_path_mutable`, `0016_materialized_view_in_api` e `0028_anon_security_definer_function_executable`** — Supabase Docs · ~3 min por lint
  https://supabase.com/docs/guides/observability/advisors
  Cada lint com o porquê e a correção; o `0016` é onde a doc diz que view materializada não pode ser protegida por RLS.

- **Supabase, *Control access to Storage files*** — Supabase Docs · ~8 min de leitura
  https://supabase.com/docs/guides/storage/security/access-control
  A tabela de quando a policy vale: bucket privado contra público, download com JWT, URL pública e URL assinada; e o aviso de que bucket público entrega qualquer arquivo a quem tem o caminho.

- **Supabase, *Realtime Authorization*** — Supabase Docs · ~10 min de leitura
  https://supabase.com/docs/guides/realtime/authorization
  Policies em `realtime.messages`, a de SELECT para ouvir e a de INSERT para mandar, `realtime.topic()`, `private: true` no cliente, a validação feita quando o cliente entra no canal e o aviso de desligar o acesso público para valer.

- **Supabase, *Secure configuration of Supabase products*** — Supabase Docs · ~2 min de leitura
  https://supabase.com/docs/guides/security/product-security
  O índice dos guias de endurecimento por produto (Auth, banco, Storage, Realtime); é a lista que ele relê antes de pôr um sistema no ar.

- **Supabase, *GraphQL*** — Supabase Docs · ~4 min de leitura (as seções de introspecção e de permissões)
  https://supabase.com/docs/guides/graphql
  A outra porta para as mesmas tabelas: quem vê o quê segue os grants, e desde o `pg_graphql` 1.6.0 a introspecção vem desligada.

- **Supabase, *Row Level Security performance*** — Supabase Docs · ~6 min de leitura
  https://supabase.com/docs/guides/database/postgres/row-level-security-performance
  Como medir se a policy é o gargalo e por que `(select auth.uid())` e índice nas colunas da policy resolvem sem tirar o RLS.

- **Supabase, *splinter*** — GitHub, licença PostgreSQL · ~5 min o README, cada lint um arquivo SQL curto
  https://github.com/supabase/splinter
  O linter por trás do Security Advisor, inteiro no arquivo `splinter.sql`, com os lints que o CLI não traz. O README explica que, rodados por `psql` sem `pgrst.db_schemas` definido, os lints de exposição na API só olham o schema `public`: armadilha para quem expõe outros schemas.

- **Supabase CLI, *supabase db advisors*** — referência do CLI · ~3 min de leitura
  https://supabase.com/docs/reference/cli/supabase-db-advisors
  As flags que o laboratório usa (`--type security`, `--level`, `--fail-on`), o banco local como alvo padrão e o aviso de descontinuação em favor do `supabase issues`.

- **Simon Willison, *Official statement from Tea on their data leak*** — simonwillison.net, 26/07/2025 · ~3 min de leitura
  https://simonwillison.net/2025/Jul/26/official-statement-from-tea/
  A nota da empresa (bucket legado, cerca de 72 mil imagens, umas 13 mil de selfies e documentos, o fim do pedido de documento em 2023), a localização nas fotos, o comentário de que o código era anterior ao vibe coding e a atualização de 28/07 sobre a segunda exposição.

### 5.4 Multi-tenant e isolamento provado

**Sugerida**

- **IBM Technology, *Multitenancy Explained*** — YouTube, set/2019 · 3 min 1 s
  https://www.youtube.com/watch?v=60ccSmOxpMw&hl=en&persist_hl=1
  A ideia de vários clientes no mesmo sistema, com a analogia do prédio de apartamentos, num quadro. Para quem nunca ouviu a palavra.

- **Supabase, *If you're doing authorization in your API, it's too late!*** — YouTube, canal oficial do Supabase, jun/2026 · 11 min 54 s no total, trecho de 2 min 46 s, de 4:47 a 7:33
  https://www.youtube.com/watch?v=168PHFnxkok&hl=en&persist_hl=1&t=287
  O capítulo de RBAC por projeto num app de tarefas: papéis de dono, editor e leitor que moram na membership, não no usuário.

- **Tech And Lax, *Test Your Supabase Database, Not Just Your App (pgTAP)*** — YouTube, out/2026 · 7 min 40 s
  https://www.youtube.com/watch?v=mU0H9UBIHHI&hl=en&persist_hl=1
  A aula em vídeo, com um app de salões de beleza: uma tabela nova nasce sem RLS, os 58 testes do app continuam verdes, e o teste do banco a acha. Passa pelo primeiro teste, pelos códigos de erro e pela armadilha de testar como `postgres`.

- **AWS Events, *AWS re:Invent 2019: SaaS tenant isolation patterns (ARC372-P)*** — YouTube, dez/2019 · 52 min 40 s
  https://www.youtube.com/watch?v=fuDZq-EspNA&hl=en&persist_hl=1
  A referência conceitual de silo, pool e ponte: a sessão percorre as opções de isolamento por tipo de recurso (computação, armazenamento) e por modelo de multi-tenancy, partindo de que cada recurso pede uma abordagem diferente.

**Citadas na aula**

- **OWASP, *Multi Tenant Security Cheat Sheet* — seção "2. Database Isolation Strategies"** — OWASP Cheat Sheet Series · ~4 min de leitura (a tabela)
  https://cheatsheetseries.owasp.org/cheatsheets/Multi_Tenant_Security_Cheat_Sheet.html
  A tabela da aula: banco separado, schema separado, tabela compartilhada e híbrido, com a fronteira de cada um e o que cada um exige; para o pool, "testes de caminho negativo" está escrito ali.

- **OWASP, *Multi Tenant Security Cheat Sheet* — seção "1. Tenant Identification & Context Management"** — OWASP Cheat Sheet Series · ~4 min de leitura (a seção)
  https://cheatsheetseries.owasp.org/cheatsheets/Multi_Tenant_Security_Cheat_Sheet.html
  A regra de que id de tenant vindo do cliente é só seletor, e o contexto do tenant se prende à identidade verificada e à membership atual.

- **usebasejump, *basejump* — migração `basejump-accounts.sql`** — GitHub, licença MIT · ~10 min de leitura (as funções e as policies)
  https://github.com/usebasejump/basejump/blob/main/supabase/migrations/20240414161947_basejump-accounts.sql
  Um multi-tenant real em Supabase para ler: a tabela `account_user` com o papel, `has_role_on_account` e `get_accounts_with_role` como `SECURITY DEFINER`, e as policies que as usam.

- **OWASP, *Multi Tenant Security Cheat Sheet* — seções "4. Cache & Session Isolation", "Tenant-Aware Asynchronous Work" e "6. File Storage & Blob Isolation"** — OWASP Cheat Sheet Series · ~8 min de leitura (as três)
  https://cheatsheetseries.owasp.org/cheatsheets/Multi_Tenant_Security_Cheat_Sheet.html
  Tenant em toda chave de cache que varia por tenant, autorizar antes de ler do cache; job que restabelece o contexto do tenant no consumidor e não aceita o tenant de um campo da mensagem; objetos classificados como globais, do tenant ou do usuário.

- **OWASP GenAI, *LLM08:2025 Vector and Embedding Weaknesses*** — genai.owasp.org, edição 2025 · ~8 min de leitura
  https://genai.owasp.org/llmrisk/llm082025-vector-and-embedding-weaknesses/
  A ponte para a 9.8: vazamento entre tenants num banco vetorial compartilhado está na lista de riscos; na edição 2026 o mesmo risco é o LLM09.

- **Supabase, *Row Level Security* — seção "Policy tests"** — Supabase Docs, atualizada em dez/2026 · ~8 min de leitura (a seção)
  https://supabase.com/docs/guides/database/postgres/row-level-security
  O modelo da suíte: `set local role`, `set local request.jwt.claim.sub`, a tabela de qual negação dá erro e qual dá vazio, e a regra de nunca provar escrita permitida com `lives_ok`.

- **Supabase, *Test Row Level Security policies with pgTAP*** — Supabase Docs · ~8 min de leitura
  https://supabase.com/docs/guides/database/postgres/testing-row-level-security
  O passo a passo com `supabase test new` e `supabase test db`, um prompt para usar com o agente, e a regra que muita gente erra: apagar a policy não prova que o teste enxerga vazamento, porque sem policy tudo é negado; acrescente uma policy `using (true)` temporária e veja a suíte falhar.

- **Supabase, *Advanced pgTAP Testing*** — Supabase Docs · ~8 min de leitura
  https://supabase.com/docs/guides/local-development/testing/pgtap-extended
  Os helpers do basejump (`tests.create_supabase_user`, `tests.authenticate_as`, `tests.rls_enabled`) e o arquivo de preparação que roda primeiro por ordem alfabética.

- **usebasejump, *supabase-test-helpers*** — GitHub, licença MIT · ~6 min o README
  https://github.com/usebasejump/supabase-test-helpers
  A instalação manual ("copie a versão mais recente no primeiro arquivo de teste"), que é como funciona sem internet, e a lista de funções.

- **pgTAP** — pgtap.org · referência, consulta pontual
  https://pgtap.org/
  A documentação das asserções (`is_empty`, `results_eq`, `throws_ok`) para quando ele precisar de uma que não está nos exemplos.

- **OWASP, *Multi Tenant Security Cheat Sheet* — seção "Verify Tenant Isolation"** — OWASP Cheat Sheet Series · ~3 min de leitura (a seção)
  https://cheatsheetseries.owasp.org/cheatsheets/Multi_Tenant_Security_Cheat_Sheet.html
  Os cinco pontos do marco: testar pela mesma role e caminho da produção, testar a matriz, tirar a cobertura do catálogo, afirmar que a role não tem `rolsuper` nem `rolbypassrls`, e exercitar conexão reaproveitada.

- **Supabase, *Automated testing using GitHub Actions*** — Supabase Docs · ~3 min de leitura
  https://supabase.com/docs/guides/deployment/ci/testing
  O workflow mínimo, que roda a cada pull request: `supabase/setup-cli`, `supabase db start`, `supabase test db`.

- **GitHub, *About protected branches*** — GitHub Docs · ~4 min de leitura (o começo e a seção "Require status checks before merging")
  https://docs.github.com/en/repositories/configuring-branches-and-merges-in-your-repository/managing-protected-branches/about-protected-branches
  O que transforma o X vermelho em trava: checagem obrigatória antes do merge, em que planos existe, e por que o administrador passa por cima se ninguém marcar a opção que o inclui.

- **Rene Brandel (Casco), *How we hacked YC Spring 2025 batch's AI agents*** — YouTube, canal AI Engineer, jul/2025 · 17 min 32 s no total, trecho de 3 min 38 s, de 4:00 a 7:38
  https://www.youtube.com/watch?v=kv-QAuKWllQ&hl=en&persist_hl=1&t=240
  O capítulo "Common Issue 1: Cross-User Data Access (IDOR)": agentes de produto em produção, e o primeiro problema comum é um usuário alcançar dado de outro.

## Módulo 6

### 6.1 Injeção de SQL e NoSQL

**Sugerida**

- **Harvard CS50 Cybersecurity, *Lecture 3 — Securing Software*, trecho "prepared statements"** — CS50, YouTube · vídeo de 1:57:26, trecho de cerca de 5 min, de 54:49 a 59:57
  https://www.youtube.com/watch?v=5rsKrTh3fAo&t=3289s&hl=en&persist_hl=1
  O professor mostra o mesmo `SELECT` com a entrada concatenada e com o placeholder, e por que o segundo não tem como virar comando.

- **Rana Khalil, *SQL Injection | Complete Guide*** — YouTube · 1:11:52
  https://www.youtube.com/watch?v=1nJgupaUPEQ&hl=en&persist_hl=1
  Teoria e exploração passo a passo, na sequência dos labs da PortSwigger; serve de consulta enquanto o aluno resolve os labs.

**Citadas na aula**

- **Berkeley CS161, *SQL Injection* (capítulo 17 do livro-texto)** — UC Berkeley, CC BY-SA · ~15 min de leitura
  https://textbook.cs161.org/web/sqli.html
  O capítulo curto que vai de "injeção de código" ao exemplo de SQL, às estratégias do atacante e às duas defesas (escapar e parametrizar), com o argumento de por que a segunda é a certa.

- **PortSwigger Web Security Academy, *SQL injection*** — PortSwigger, página-tópico · ~20 min de leitura
  https://portswigger.net/web-security/sql-injection
  O mapa do ataque, de dados escondidos a UNION e à injeção em contextos diferentes, com um lab gratuito por técnica.

- **PortSwigger Web Security Academy, *Blind SQL injection*** — PortSwigger · ~15 min de leitura
  https://portswigger.net/web-security/sql-injection/blind
  A injeção cega em todas as formas da aula: resposta condicional, erro condicional, atraso de tempo e canal fora de banda.

- **OWASP, *SQL Injection Prevention Cheat Sheet*** — OWASP Cheat Sheet Series · ~15 min de leitura
  https://cheatsheetseries.owasp.org/cheatsheets/SQL_Injection_Prevention_Cheat_Sheet.html
  As defesas primárias em ordem (prepared statement, stored procedure feita direito, allowlist para o que não parametriza) e o escape manual marcado como fortemente desencorajado.

- **PostgreSQL, *format* (Funções de string)** — documentação oficial, versão corrente · ~3 min de leitura (a seção)
  https://www.postgresql.org/docs/current/functions-string.html#FUNCTIONS-STRING-FORMAT
  O que `%I` e `%L` fazem de verdade: citam identificador e literal, cada um no próprio contexto.

- **PostgreSQL, *Executing Dynamic Commands* (PL/pgSQL)** — documentação oficial · ~5 min de leitura (a seção)
  https://www.postgresql.org/docs/current/plpgsql-statements.html#PLPGSQL-STATEMENTS-EXECUTING-DYN
  `EXECUTE ... USING` para valores e `format` para identificadores; a própria documentação diz que o `USING` é muito menos sujeito a injeção de SQL, porque dispensa citar o valor no texto.

- **Alex Brown, *ORM Leaking More Than You Joined For*** — elttam, 18/12/2025 · ~25 min de leitura
  https://www.elttam.com/blog/leaking-more-than-you-joined-for/
  A pesquisa da aula: filtro de busca que repassa a expressão do cliente para o ORM deixa filtrar por atributo sensível; tem o caso do Harbor e, na seção "Prisma ORM Authentication Bypass", o reset de senha burlado com `{"not": ...}`.

- **PortSwigger Research, *Top 10 web hacking techniques of 2025*** — James Kettle, 05/02/2026 · ~10 min de leitura
  https://portswigger.net/research/top-10-web-hacking-techniques-of-2025
  Onde a pesquisa da elttam ficou em 2º lugar, com o resumo em uma linha: vazamento de ORM é o primo do lado do servidor do XS-leak.

- **cr0hn/vulnerable-node, *Lab 03b: NoSQL injection on the Mongo tag filter*** — GitHub, documentação do lab · ~5 min de leitura
  https://github.com/cr0hn/vulnerable-node/blob/master/docs/labs/03b-nosql.md
  O operador pelo corpo JSON, o mesmo operador pela query string com colchetes, a extração por `$regex` e a correção por tipo.

- **Express, *Migrating to Express 5*** — expressjs.com · ~2 min (a parte de `req.query`)
  https://expressjs.com/en/guide/migrating-5.html
  A frase que importa: o parser de query padrão mudou de "extended" para "simple" no Express 5. Quem está no 4, ou religou o estendido, recebe objeto na query.

- **PortSwigger Web Security Academy, *NoSQL injection*** — PortSwigger · ~15 min de leitura
  https://portswigger.net/web-security/nosql-injection
  Injeção de sintaxe e de operador separadas, com labs.

- **CISA e FBI, *#StopRansomware: CL0P Ransomware Gang Exploits CVE-2023-34362 MOVEit Vulnerability* (AA23-158A)** — CISA, 07/06/2023 · ~5 min a introdução
  https://www.cisa.gov/news-events/cybersecurity-advisories/aa23-158a
  A fonte primária do caso: injeção de SQL desconhecida explorada a partir de 27/05/2023, web shell LEMURLOOT, dados levados do banco.

- **cr0hn/vulnerable-node, *Lab 03: SQL injection — login, search, sort*** — GitHub, documentação do lab · ~5 min de leitura
  https://github.com/cr0hn/vulnerable-node/blob/master/docs/labs/03-sqli.md
  Os três pontos de injeção do alvo da oficina e a correção de referência (parâmetro e allowlist para a ordenação).

- **PortSwigger, *Lab: SQL injection UNION attack, determining the number of columns returned by the query*** — Web Security Academy · ~15 min
  https://portswigger.net/web-security/sql-injection/union-attacks/lab-determine-number-of-columns
  O primeiro passo do UNION, isolado.

- **PortSwigger, *Lab: Blind SQL injection with conditional responses*** — Web Security Academy · ~30 a 45 min
  https://portswigger.net/web-security/sql-injection/blind/lab-conditional-responses
  A senha do administrador tirada um caractere por vez, pela mensagem "Welcome back" que aparece ou não.

- **PortSwigger, *Lab: Blind SQL injection with time delays and information retrieval*** — Web Security Academy · ~30 a 45 min
  https://portswigger.net/web-security/sql-injection/blind/lab-time-delays-info-retrieval
  A variante por tempo, que é a da ordenação do Balcão. Basta um dos dois labs cegos.

### 6.2 Comando, template, caminho e XML

**Sugerida**

- **Harvard CS50 Cybersecurity, *Lecture 3 — Securing Software*, trecho "command injection"** — CS50, YouTube · vídeo de 1:57:26, trecho de cerca de 8 min, de 59:57 a 67:51
  https://www.youtube.com/watch?v=5rsKrTh3fAo&t=3597s&hl=en&persist_hl=1
  O mesmo raciocínio da 6.1 aplicado ao shell, com o exemplo do comando montado com a entrada do usuário.

**Citadas na aula**

- **Node.js, *Child process*** — documentação oficial, versão corrente · ~10 min (as seções de `exec` e `execFile`)
  https://nodejs.org/api/child_process.html
  A diferença na voz de quem fez: `exec` cria um shell e roda o comando dentro dele, `execFile` não cria shell por padrão, e o aviso de nunca passar entrada não saneada para a função que usa shell.

- **OWASP, *OS Command Injection Defense Cheat Sheet*** — OWASP Cheat Sheet Series · ~10 min de leitura
  https://cheatsheetseries.owasp.org/cheatsheets/OS_Command_Injection_Defense_Cheat_Sheet.html
  A ordem certa das defesas, começando por não chamar comando do sistema, e uma seção própria sobre injeção de argumento.

- **swisskyrepo/PayloadsAllTheThings, *Command Injection*** — GitHub, MIT · consulta
  https://github.com/swisskyrepo/PayloadsAllTheThings/tree/master/Command%20Injection
  Os desvios de lista negra que a aula cita (`${IFS}` no lugar do espaço, quebra de linha, substituição de comando), de onde o aluno tira o payload do passo 3 do laboratório.

- **PortSwigger Web Security Academy, *Server-side template injection*** — PortSwigger · ~20 min de leitura
  https://portswigger.net/web-security/server-side-template-injection
  Como se detecta (expressões que o motor calcula), como se identifica o motor e como se vai de ler variável a executar código, com labs.

- **Node.js, *VM (executing JavaScript)*** — documentação oficial · ~1 min (o aviso do topo)
  https://nodejs.org/api/vm.html
  O aviso que encerra a discussão: o módulo `vm` não é mecanismo de segurança; não use para rodar código não confiável.

- **CVE-2022-29078 (ejs 3.1.6)** — CVE Program · ~1 min
  https://www.cve.org/CVERecord?id=CVE-2022-29078
  A injeção pelas opções de render: `settings[view options][outputFunctionName]` vindo da requisição sobrescrevia uma opção interna e executava comando ao compilar o template.

- **PortSwigger Web Security Academy, *Path traversal*** — PortSwigger · ~15 min de leitura
  https://portswigger.net/web-security/file-path-traversal
  As variantes da aula (caminho absoluto, sequência aninhada que sobrevive ao filtro, codificação, extensão obrigatória) e a defesa por caminho canônico.

- **cr0hn/vulnerable-node, *Lab 15: Path traversal on the download endpoint*** — GitHub, documentação do lab · ~5 min de leitura
  https://github.com/cr0hn/vulnerable-node/blob/master/docs/labs/15-path-traversal.md
  A frase que o aluno deve guardar: `path.join` junta, não contém; e a correção melhor, servir por ID do produto.

- **PortSwigger Web Security Academy, *XML external entity (XXE) injection*** — PortSwigger · ~20 min de leitura
  https://portswigger.net/web-security/xxe
  Leitura de arquivo, XXE para SSRF, XXE cega e a superfície escondida, inclusive o SVG enviado como imagem.

- **OWASP, *XML External Entity Prevention Cheat Sheet*** — OWASP Cheat Sheet Series · consulta
  https://cheatsheetseries.owasp.org/cheatsheets/XML_External_Entity_Prevention_Cheat_Sheet.html
  Como desligar DTD e entidades em cada linguagem e biblioteca; na seção da libxml2, as opções que não podem estar ligadas (`XML_PARSE_NOENT` e `XML_PARSE_DTDLOAD`).

- **CISA, *Apache Log4j Vulnerability Guidance*** — CISA, página arquivada · ~5 min de leitura
  https://www.cisa.gov/news-events/news/apache-log4j-vulnerability-guidance
  A fonte do caso: exploração ativa e disseminada de execução remota no Log4j 2.0-beta9 a 2.14.1, e a orientação de longo prazo, que é sobretudo achar onde a biblioteca está.

- **cr0hn/vulnerable-node, *Lab 16: Command injection in network diagnostics*** — GitHub, documentação do lab · ~5 min de leitura
  https://github.com/cr0hn/vulnerable-node/blob/master/docs/labs/16-command-injection.md
  O `exec` com o host concatenado, os separadores que funcionam e a correção com `execFile` ou sem binário.

- **PortSwigger, *Lab: Exploiting XXE via image file upload*** — Web Security Academy · ~20 min
  https://portswigger.net/web-security/xxe/lab-xxe-via-file-upload
  O avatar em SVG processado pela biblioteca Apache Batik: a entidade externa lê o `/etc/hostname` do servidor e o valor aparece na imagem.

- **WebGoat** — OWASP, GitHub · opcional
  https://github.com/WebGoat/WebGoat
  Tem lição de XXE para quem quiser repetir o ataque num segundo alvo local.

### 6.3 SSRF

**Sugerida**

- **Rana Khalil, *Server-Side Request Forgery (SSRF) | Complete Guide*** — YouTube · 47:03
  https://www.youtube.com/watch?v=ih5R_c16bKc&hl=en&persist_hl=1
  Teoria e os labs de SSRF da PortSwigger resolvidos em sequência, incluindo os desvios de filtro da aula.

**Citadas na aula**

- **PortSwigger Web Security Academy, *Server-side request forgery (SSRF)*** — PortSwigger · ~20 min de leitura
  https://portswigger.net/web-security/ssrf
  SSRF contra o próprio servidor e contra outros sistemas da rede interna, os desvios de filtro e o SSRF cego, com labs gratuitos.

- **Assetnote, *Digging for SSRF in NextJS apps*** — Assetnote Research (hoje Searchlight Cyber), 09/05/2024 · ~15 min de leitura
  https://www.assetnote.io/resources/research/digging-for-ssrf-in-nextjs-apps
  Os dois SSRF do stack do aluno: o `/_next/image` com `remotePatterns` amplo e o `Host` forjado em Server Actions, que virou o CVE-2024-34351.

- **Vercel, *Server-Side Request Forgery in Server Actions* (GHSA-fr5h-rqp8-mj6g)** — GitHub Security Advisory, vercel/next.js · ~3 min
  https://github.com/vercel/next.js/security/advisories/GHSA-fr5h-rqp8-mj6g
  As três condições exatas (auto-hospedado, usa Server Actions, a action redireciona para caminho relativo) e a versão corrigida, 14.1.1.

- **AWS, *Use the Instance Metadata Service to access instance metadata*** — Amazon EC2 User Guide · ~10 min de leitura
  https://docs.aws.amazon.com/AWSEC2/latest/UserGuide/configuring-instance-metadata-service.html
  O IMDSv1 e o IMDSv2 lado a lado: o `PUT` que gera o token, o cabeçalho, a recusa do `PUT` com `X-Forwarded-For` e o limite de saltos da resposta.

- **Colm MacCárthaigh, *Add defense in depth against open firewalls, reverse proxies, and SSRF vulnerabilities with enhancements to the EC2 Instance Metadata Service*** — AWS Security Blog, 19/11/2019 · ~12 min de leitura
  https://aws.amazon.com/blogs/security/defense-in-depth-open-firewalls-reverse-proxies-ssrf-vulnerabilities-ec2-instance-metadata-service/
  O anúncio do IMDSv2, com o raciocínio de cada proteção contra WAF aberto, proxy reverso e SSRF; saiu quatro meses depois do caso da Capital One.

- **Orange Tsai, *A New Era of SSRF - Exploiting URL Parser in Trending Programming Languages!*** — Black Hat USA 2017, YouTube · 47:18
  https://www.youtube.com/watch?v=voTHFdL9S2k&hl=en&persist_hl=1
  O clássico sobre divergência entre parsers de URL: o validador e o cliente HTTP leem hosts diferentes na mesma string. Avançado; referência para quem quiser ir fundo depois da aula.

- **Shubham Shah, *Novel SSRF Technique Involving HTTP Redirect Loops*** — Searchlight Cyber, 23/06/2025 · ~8 min de leitura
  https://slcyber.io/research-center/novel-ssrf-technique-involving-http-redirect-loops/
  O SSRF cego que deixou de ser cego: uma sequência de redirecionamentos com códigos 3xx diferentes levou a aplicação a um estado de erro que devolvia a resposta inteira, credenciais da AWS incluídas.

- **PortSwigger Research, *Top 10 web hacking techniques of 2025*** — James Kettle, 05/02/2026 · ~10 min de leitura
  https://portswigger.net/research/top-10-web-hacking-techniques-of-2025
  O laço de redirecionamentos em 3º lugar e "Parser Differentials" em 10º: as duas ideias do marco reconhecidas como técnicas do ano.

- **OWASP, *Server Side Request Forgery Prevention Cheat Sheet*** — OWASP Cheat Sheet Series · ~20 min de leitura
  https://cheatsheetseries.owasp.org/cheatsheets/Server_Side_Request_Forgery_Prevention_Cheat_Sheet.html
  Os dois casos da aula separados: destinos conhecidos (allowlist) e destino livre (validar IP e nome, desligar redirecionamento, cuidar do DNS rebinding), mais a camada de rede.

- **Capital One, *2019 Capital One Cyber Incident — What Happened*** — capitalone.com · ~5 min de leitura
  https://www.capitalone.com/digital/facts2019/
  A fonte oficial dos números: incidente determinado em 19/07/2019, cerca de 100 milhões de pessoas nos EUA e 6 milhões no Canadá.

- **Brian Krebs, *What We Can Learn from the Capital One Hack*** — KrebsOnSecurity, ago/2019 · ~8 min de leitura
  https://krebsonsecurity.com/2019/08/what-we-can-learn-from-the-capital-one-hack/
  A causa técnica: WAF de código aberto mal configurado, SSRF até o serviço de metadados e um papel com permissão de listar e ler os buckets.

- **cr0hn/vulnerable-node, *Lab 02: SSRF to IMDS and the secrets vault*** — GitHub, documentação do lab · ~5 min de leitura
  https://github.com/cr0hn/vulnerable-node/blob/master/docs/labs/02-ssrf-imds.md
  O buscador de URL do alvo, o IMDS e o cofre simulados na rede interna do compose, e a correção de referência.

### 6.4 Upload e armazenamento de arquivos

**Sugerida**

- **The Cyber Mentors (TCM Security), *Web Application Hacking - File Upload Attacks Explained*, trecho "File uploads primer"** — YouTube · vídeo de 17:23, trecho de cerca de 3 min, de 0:40 a 3:33
  https://www.youtube.com/watch?v=YAFVGQ-lBoM&t=40s&hl=en&persist_hl=1
  O capítulo de introdução do vídeo ("File uploads primer"), uma visão geral do ataque por upload antes da parte prática.

**Citadas na aula**

- **OWASP, *File Upload Cheat Sheet*** — OWASP Cheat Sheet Series · ~15 min de leitura
  https://cheatsheetseries.owasp.org/cheatsheets/File_Upload_Cheat_Sheet.html
  As camadas da aula na ordem: validação de extensão, de `Content-Type` e de assinatura do arquivo, saneamento do nome, limite de tamanho e local de armazenamento.

- **PortSwigger Web Security Academy, *File upload vulnerabilities*** — PortSwigger · ~20 min de leitura
  https://portswigger.net/web-security/file-upload
  Como o atacante passa por validação de tipo mal feita (cabeçalho, extensão, conteúdo) e o pior caso no servidor, o web shell, com labs.

- **OWASP ASVS 5.0.0, capítulo V5 File Handling** — GitHub do OWASP, mai/2025 · ~5 min de leitura
  https://github.com/OWASP/ASVS/blob/v5.0.0/5.0/en/0x14-V5-File-Handling.md
  Os requisitos que a aula cita, com o nível de cada um: conteúdo que combina com a extensão (5.2.2), limite do descompactado (5.2.3), limite de pixels (5.2.6), caminho gerado pelo servidor (5.3.2) e Zip Slip (5.3.3).

- **Next.js, *Image Component* — seção `dangerouslyAllowSVG`** — documentação oficial · ~2 min (a seção)
  https://nextjs.org/docs/app/api-reference/components/image#dangerouslyallowsvg
  O próprio framework explica: SVG aceita `<script>`, o otimizador serve pela origem do app, e SVG não confiável nessa origem é vulnerabilidade sem `contentDispositionType` e CSP. Desde o Next.js 15, `contentDispositionType` já vem como `attachment`; antes disso era preciso ligar. A recomendação é `unoptimized`.

- **Next.js, *November 2026 Security Release*, item "SVG rejection bypass in Image Optimization"** — nextjs.org, 03/11/2026 · ~2 min (o item)
  https://nextjs.org/blog/november-2026-security-release
  O caso recente: uma imagem tomada por AVIF passava pela recusa de SVG e chegava ao decodificador do servidor. Corrigido no 16.4.5 e no 15.5.29. O aviso diz que a falha, sozinha, não demonstra XSS nem execução de código; não exagere.

- **Supabase, *Storage Access Control*** — documentação oficial · ~8 min de leitura
  https://supabase.com/docs/guides/storage/security/access-control
  Policies em `storage.objects` e as funções auxiliares como `storage.foldername()`, que permitem amarrar o caminho do arquivo ao tenant.

- **Supabase, *createSignedUrl*** — referência do supabase-js · ~2 min
  https://supabase.com/docs/reference/javascript/storage-from-createsignedurl
  A URL assinada com tempo de expiração em segundos, para servir objeto de bucket privado.

- **Supabase, *createSignedUploadUrl*** — referência do supabase-js · ~2 min
  https://supabase.com/docs/reference/javascript/storage-from-createsigneduploadurl
  O upload direto do navegador para um caminho que o servidor escolheu e autorizou.

- **Supabase, *Creating Buckets* — seção "Restricting uploads"** — documentação oficial · ~3 min
  https://supabase.com/docs/guides/storage/buckets/creating-buckets
  `allowedMimeTypes` e `fileSizeLimit` por bucket: a camada que o passo 2 do laboratório põe à prova. A lista é comparada com o tipo declarado no upload, não com o conteúdo. Por isso ela precisa ter o formato que o seu código grava, não o que o usuário envia.

- **Supabase, *Storage permissions*** — documentação oficial · ~3 min
  https://supabase.com/docs/guides/storage/security/permissions
  Que permissão cada operação pede: `upsert` precisa de `SELECT`, `INSERT` e `UPDATE`; listar precisa só de `SELECT`.

- **Supabase, *Serving assets from Storage*** — documentação oficial · ~4 min
  https://supabase.com/docs/guides/storage/serving/downloads
  Os jeitos de entregar um arquivo, o parâmetro de download e a nota de que não se revoga uma URL assinada isolada.

- **MDN, *Content-Disposition*** — MDN Web Docs · ~5 min
  https://developer.mozilla.org/en-US/docs/Web/HTTP/Reference/Headers/Content-Disposition
  `inline` contra `attachment` e o `filename*` codificado, para o nome original não quebrar o cabeçalho.

- **MDN, *X-Content-Type-Options*** — MDN Web Docs · ~2 min
  https://developer.mozilla.org/en-US/docs/Web/HTTP/Reference/Headers/X-Content-Type-Options
  O `nosniff`, que proíbe o navegador de adivinhar o tipo e tratar como HTML o que você declarou como outra coisa.

- **sharp, *Constructor* — opção `limitInputPixels`** — documentação oficial · ~2 min (a opção)
  https://sharp.pixelplumbing.com/api-constructor/
  O limite de pixels que o sharp aplica por padrão (268.402.689, 0x3FFF ao quadrado), com o aviso de que ele confia nas dimensões declaradas no arquivo.

- **Snyk, *Zip Slip Vulnerability*** — security.snyk.io, divulgado em 05/06/2018 · ~4 min de leitura
  https://security.snyk.io/research/zip-slip-vulnerability
  A página da divulgação: o nome do item que sai da pasta, o código vulnerável e a conferência que corrige, em várias linguagens.

- **ImageTragick** — página da divulgação, 2016 · ~5 min de leitura
  https://imagetragick.com/
  O caso em que processar a imagem era o ataque: falhas no ImageMagick (CVE-2016-3714 e outras) davam execução de comando com uma imagem preparada.

- **Simon Willison, *Official statement from Tea on their data leak*** — simonwillison.net, 26/07/2025 · ~3 min de leitura
  https://simonwillison.net/2025/Jul/26/official-statement-from-tea/
  A nota da empresa citada e comentada: cerca de 72 mil imagens, 13 mil delas selfies e documentos da verificação; o documento deixou de ser exigido em 2023 e as fotos antigas ficaram; EXIF com localização.

### 6.5 Integridade e deserialização

**Sugerida**

- **PwnFunction, *Insecure Deserialization Attack Explained*** — YouTube · 8 min 51 s
  https://www.youtube.com/watch?v=jwzeJU_62IQ&hl=en&persist_hl=1
  Animação curta que mostra objeto virando bytes, bytes adulterados e o objeto que volta fazendo outra coisa. Bom para o painel.

- **The Cyber Mentors (TCM Security), *How Does Prototype Pollution Actually Work?*, trecho "What is Prototype Pollution"** — YouTube, 2024 · vídeo de 12:40, trecho de cerca de 1 min 40 s, de 0:58 a 2:35
  https://www.youtube.com/watch?v=XSgNXcJUr2Y&t=58s&hl=en&persist_hl=1
  O capítulo que apresenta o ataque, para quem prefere ver a explicação de novo com outra voz.

**Citadas na aula**

- **OWASP, *Deserialization Cheat Sheet*** — OWASP Cheat Sheet Series · ~15 min de leitura (as seções de Python, Java e "Language-Agnostic Methods")
  https://cheatsheetseries.owasp.org/cheatsheets/Deserialization_Cheat_Sheet.html
  A referência da ementa: o que é deserializar, os métodos mágicos por linguagem e as duas defesas que valem em qualquer stack, trocar por formato de dados e só deserializar o que foi assinado.

- **Python, documentação do módulo `pickle`, aviso no topo da página** — docs.python.org · 1 min (o aviso)
  https://docs.python.org/3/library/pickle.html
  A frase da própria linguagem: o pickle não é seguro, dá para montar bytes que executam código ao reconstruir, e só se faz unpickle do que é confiável (ou assinado com HMAC).

- **PortSwigger Web Security Academy, *Insecure deserialization*** — portswigger.net · ~15 min de leitura
  https://portswigger.net/web-security/deserialization
  Como o atacante pensa a classe: identificar o formato, mexer nos atributos, e por que gadget chain dispensa injetar código. Tem labs online, opcionais.

- **MDN, *JavaScript prototype pollution*** — developer.mozilla.org · ~12 min de leitura
  https://developer.mozilla.org/en-US/docs/Web/Security/Attacks/Prototype_pollution
  A explicação mais didática do assunto: o que é a cadeia de protótipos, como a escrita chega ao pai e cada defesa com exemplo. É a primeira que você indica a quem nunca viu protótipo.

- **OWASP, *Prototype Pollution Prevention Cheat Sheet*** — OWASP Cheat Sheet Series · ~3 min de leitura
  https://cheatsheetseries.owasp.org/cheatsheets/Prototype_Pollution_Prevention_Cheat_Sheet.html
  As defesas em uma página: `Map` e `Set`, objeto sem protótipo, congelar os protótipos e a opção `--disable-proto` do Node, com o que cada uma não cobre.

- **PortSwigger Web Security Academy, *Server-side prototype pollution*** — portswigger.net · ~20 min de leitura
  https://portswigger.net/web-security/prototype-pollution/server-side
  As técnicas de detecção sem derrubar o servidor (a "Status code override" é a do laboratório) e o caminho até execução de comando pelo `child_process`. Parte desse último trecho envelheceu: o Node atual copia as opções para um objeto sem protótipo, e no Node 24.18 plantar `shell` ou `execArgv` não teve efeito. Plantar `NODE_OPTIONS` ainda tem: a variável herdada do protótipo chega ao processo filho e, se ele for um Node, executa código. Testado no Node 22.24 e 24.18 em qualquer chamada, e no 24.24 quando a chamada passa `env`.

- **cr0hn/vulnerable-node, *Lab 13: Prototype pollution via deep merge*** — GitHub, 2026 · ~5 min de leitura
  https://github.com/cr0hn/vulnerable-node/blob/master/docs/labs/13-prototype-pollution.md
  O roteiro original do lab, com o merge vulnerável e a correção por lista de chaves bloqueadas.

- **GitHub Advisory Database, *Prototype Pollution in lodash* (CVE-2019-10744)** — github.com/advisories · 2 min
  https://github.com/advisories/GHSA-jf85-cpcp-j695
  O caso de biblioteca famosa: o `defaultsDeep` do lodash antes da 4.17.12 deixava `{constructor: {prototype: {...}}}` alterar todos os objetos.

- **React Team, *Critical Security Vulnerability in React Server Components*** — react.dev, 03/12/2025 (atualizado em 26/01/2026) · ~6 min de leitura
  https://react.dev/blog/2025/12/03/critical-security-vulnerability-in-react-server-components
  A fonte primária: CVE-2025-55182, CVSS 10.0, as versões afetadas e corrigidas, a linha do tempo e o aviso de que app sem Server Function também podia estar exposto.

- **AWS Security Blog, *China-nexus cyber threat groups rapidly exploit React2Shell vulnerability (CVE-2025-55182)*** — aws.amazon.com, dez/2025 · ~8 min de leitura
  https://aws.amazon.com/blogs/security/china-nexus-cyber-threat-groups-rapidly-exploit-react2shell-vulnerability-cve-2025-55182/
  Exploração observada horas depois da divulgação, nos honeypots da AWS, e a observação de que muitos atacantes usavam exploits públicos que nem funcionavam, pela quantidade.

- **Next.js, *Security Advisory: CVE-2025-66478*** — nextjs.org, 03/12/2025 (atualizado em 06/12) · ~4 min de leitura
  https://nextjs.org/blog/CVE-2025-66478
  O lado do Next.js: versões atingidas (15 e 16 com App Router) e as que ficaram fora, a versão corrigida de cada linha e a recomendação de trocar os segredos de quem ficou exposto.

- **OWASP Top 10:2025, *A08 Software or Data Integrity Failures*** — top10.owasp.org · ~8 min de leitura
  https://top10.owasp.org/2025/A08_2025-Software_or_Data_Integrity_Failures/
  A categoria inteira: CDN e plugin de fonte não confiável, atualização sem assinatura, dado serializado que o cliente vê e altera; o cenário 4 é estado do usuário em objeto Java indo e voltando ao navegador.

- **MDN, *Subresource Integrity*** — developer.mozilla.org · ~6 min de leitura
  https://developer.mozilla.org/en-US/docs/Web/Security/Defenses/Subresource_Integrity
  Como o atributo `integrity` funciona, o `crossorigin` que ele exige e como gerar o hash.

- **Sansec, *Polyfill supply chain attack hits 100K+ sites*** — sansec.io, 25/06/2024 · ~4 min de leitura
  https://sansec.io/research/polyfill-supply-chain-attack
  O relato original: o domínio do polyfill.io mudou de dono e o script passou a redirecionar visitantes de celular para um site de apostas. Diz também que o arquivo era gerado conforme os cabeçalhos de cada navegador, que é o motivo de SRI não caber.

- **React Team, *Denial of Service and Source Code Exposure in React Server Components*** — react.dev, 11/12/2025 (atualizado em 26/01/2026) · ~5 min de leitura
  https://react.dev/blog/2025/12/11/denial-of-service-and-source-code-exposure-in-react-server-components
  O segundo e o terceiro capítulo: CVEs achados por quem tentava furar o patch, correções intermediárias incompletas e a nota do próprio React de que CVE crítico costuma puxar outros.

- **Next.js, *Next.js Security Update: December 11, 2025*** — nextjs.org, 11/12/2025 · ~3 min de leitura
  https://nextjs.org/blog/security-update-2025-12-11
  A segunda rodada pelo lado do Next.js: a tabela mostra que a negação de serviço alcançava a 13.3 em diante e a 14, que tinham ficado fora do React2Shell.

- **Next.js, *Support Policy*** — nextjs.org · 2 min
  https://nextjs.org/support-policy
  Que versões ainda recebem correção. Se a linha do aluno não está aqui, ela pode faltar nos avisos mesmo tendo a falha.

- **Next.js, *Upcoming Next.js December Security Release*** — nextjs.org, 01/12/2026 · 2 min
  https://nextjs.org/blog/upcoming-nextjs-security-release-december-2026
  Exemplo de lançamento de segurança com data marcada: o aviso sai antes, para dar tempo de planejar a atualização. Veja com o aluno se o lançamento de 15/12/2026 já saiu.

- **CISA, *Known Exploited Vulnerabilities Catalog*** — cisa.gov · consulta
  https://www.cisa.gov/known-exploited-vulnerabilities-catalog
  O catálogo em que o CVE-2025-55182 entrou em 05/12/2025. Serve como sinal de prioridade: CVE nessa lista já está sendo explorado.

### 6.6 Misconfiguração e o que o app publica sem querer

**Sugerida**

- **Ostorlab Academy, *Exposed .git Folders and Backup Files: How Source Code Leaks*** — YouTube, dez/2026, em inglês · 5 min 18 s
  https://www.youtube.com/watch?v=yCqYSX5EgAc&hl=en&persist_hl=1
  Aula curta para iniciante, com uma loja inventada: como a pasta `.git` vai parar no servidor, como um estranho remonta o código e o histórico, e por que cópias de segurança e `.env` vazam do mesmo jeito. Os capítulos terminam com como conferir o seu.

- **Solyd Offensive Security, *Essas são as PIORES FALHAS! OWASP Top 10 2025 - Hacker Profissional Explica TUDO*** — YouTube, em português · 13 min 34 s
  https://www.youtube.com/watch?v=WYSXGax0r5w&hl=en&persist_hl=1
  Panorama do Top 10:2025 em português, com a misconfiguração no 2º lugar. Bom para quem quer ver o módulo inteiro de cima.

**Citadas na aula**

- **InfoQ, *Claude Code Source via npm Source Map File*** — infoq.com, abr/2026 · ~6 min de leitura
  https://www.infoq.com/news/2026/04/claude-code-source-leak/
  O caso real: a versão publicada com o source map, para onde o mapa apontava, o que a empresa declarou e as três formas simples de evitar. A matéria diz que o Bun gera source map por padrão; a documentação do Bun diz o contrário.

- **Bun Docs, *Bundler*, opção `sourcemap`** — bun.com · 1 min (a opção)
  https://bun.com/docs/bundler
  O padrão é `none`, sem source map. Por isso a aula não afirma por que o mapa foi gerado no caso real.

- **Next.js Docs, *productionBrowserSourceMaps*** — nextjs.org · 2 min
  https://nextjs.org/docs/app/api-reference/config/next-config-js/productionBrowserSourceMaps
  A própria documentação diz que o source map fica desligado no build de produção para não vazar o código, e que ligado ele é servido ao lado dos arquivos JS.

- **Vite Docs, *Build Options*, seção `build.sourcemap`** — vite.dev · 1 min (a seção)
  https://vite.dev/config/build-options#build-sourcemap
  O equivalente no Vite: padrão `false`, e as opções `true`, `inline` e `hidden`.

- **Vite Docs, *Env Variables and Modes*** — vite.dev · ~5 min de leitura
  https://vite.dev/guide/env-and-mode
  Variável com prefixo `VITE_` vai para o código do cliente; o exemplo da página mostra a que vaza e a que não vaza.

- **Vercel Docs, *Protected Source Maps*** — vercel.com · ~3 min de leitura
  https://vercel.com/docs/deployment-protection/protected-source-maps
  Os `.map` respondem 404 a quem não tem acesso ao projeto: ligado de fábrica em projeto novo, opcional nos antigos.

- **arthaud/git-dumper** — GitHub · 2 min (o README)
  https://github.com/arthaud/git-dumper
  A ferramenta que reconstrói um repositório a partir de um `.git` publicado num site. Só para entender o que o atacante faz; não rode contra site de ninguém.

- **OWASP ASVS 5.0.0, capítulo V13 Configuration, seção V13.4** — GitHub do OWASP, mai/2025 · ~3 min (a seção)
  https://github.com/OWASP/ASVS/blob/v5.0.0/5.0/en/0x22-V13-Configuration.md
  A lista verificável desta aula: `.git` fora do ar (13.4.1), debug desligado (13.4.2), sem listagem de pasta (13.4.3), sem `TRACE` (13.4.4) e documentação interna fechada (13.4.5).

- **OWASP Top 10:2025, *A02 Security Misconfiguration*** — top10.owasp.org · ~8 min de leitura
  https://top10.owasp.org/2025/A02_2025-Security_Misconfiguration/
  A lista do que conta como misconfiguração, o número que justifica a subida para o 2º lugar e os quatro cenários (aplicação de exemplo com conta padrão, listagem de diretório, stack trace, storage aberto).

- **Vercel Docs, *Deployment Protection*** — vercel.com · ~5 min de leitura
  https://vercel.com/docs/deployment-protection
  Como proteger os deploys de preview, que é onde dado real aparece sem ninguém lembrar. Projeto novo já nasce com a Standard Protection; nos antigos, confira.

- **Supabase Docs, *Self-Hosting with Docker*, seção "Configuring and securing Supabase"** — supabase.com · ~5 min (a seção)
  https://supabase.com/docs/guides/self-hosting/docker#configuring-and-securing-supabase
  O passo que manda gerar segredos e chaves próprios antes de subir. O `.env.example` do repositório traz em maiúsculas o aviso de trocar todos os valores padrão, e a `SERVICE_ROLE_KEY` dele já vem assinada com o `JWT_SECRET` do exemplo.

- **Grafana, *Configure Grafana*, opção `admin_password`** — grafana.com · 1 min (a opção)
  https://grafana.com/docs/grafana/latest/setup-grafana/configure-grafana/
  O `admin`/`admin` de que todo mundo fala, na documentação oficial de uma ferramenta muito instalada: é o padrão até alguém trocar.

- **cr0hn/vulnerable-node, *Lab 09: Debug mode + verbose errors*** — GitHub, 2026 · ~4 min de leitura
  https://github.com/cr0hn/vulnerable-node/blob/master/docs/labs/09-misconfig-debug.md
  O roteiro original do lab. Ele diz que o código trata tudo que não é `"1"` como desligado; o passo 2 do laboratório mostra que a variável ausente liga o debug, porque o padrão no `config.js` é `"1"`, e que com o debug desligado a mensagem do Postgres continua na tela, porque o tratador do `server.js` manda `err.message` sempre.

- **OWASP, *Error Handling Cheat Sheet*** — OWASP Cheat Sheet Series · ~10 min de leitura
  https://cheatsheetseries.owasp.org/cheatsheets/Error_Handling_Cheat_Sheet.html
  Tratador global, resposta genérica para o usuário e detalhe só no log; os exemplos são de Java e .NET, a ideia vale para Route Handler.

- **Next.js Docs, *error.js*, parte `error.digest`** — nextjs.org · 3 min
  https://nextjs.org/docs/app/api-reference/file-conventions/error
  Em produção, o erro de Server Component chega ao cliente com mensagem genérica e um `digest` que casa com o log do servidor. É o padrão do marco, pronto no framework.

- **ZAP, *Baseline Scan*** — zaproxy.org · ~5 min de leitura
  https://www.zaproxy.org/docs/docker/baseline-scan/
  O que o baseline faz (spider por um minuto e varredura passiva, sem ataque), as opções de relatório e o comando com a imagem `ghcr.io/zaproxy/zaproxy:stable`.

- **ProjectDiscovery, *Templates: Introduction*** — docs.projectdiscovery.io · ~6 min de leitura
  https://docs.projectdiscovery.io/templates/introduction
  Como é um template do nuclei: identificação, informação, requisição e o que conta como achado.

- **ProjectDiscovery, *Matchers*** — docs.projectdiscovery.io · ~5 min de leitura
  https://docs.projectdiscovery.io/templates/reference/matchers
  Como combinar status e regex no corpo com `matchers-condition: and`, que é o template do passo 5.

### 6.7 Falhar fechado: exceções e estado parcial

**Sugerida**

- **ByteByteGo, *ACID Properties in Databases With Examples*** — YouTube, mar/2024 · 4:57 (recorte: de 0:20 a 1:00)
  https://www.youtube.com/watch?v=GAe5oB742dw&hl=en&persist_hl=1
  Quarenta segundos de animação sobre tudo ou nada: cem dólares que saem de uma conta e precisam chegar à outra. Abre o marco `estado-parcial` para quem nunca viu uma transação.

- **CyberLearn Visual, *Mishandling Exceptional Conditions: OWASP Top 10 2025 #10 Risk*** — YouTube, fev/2026 · 6:17 (recorte: até 4:20)
  https://www.youtube.com/watch?v=SzyQYOCbNDY&hl=en&persist_hl=1
  A categoria contada para quem começa: caminho feliz e caminho ruim, falhar fechado contra falhar aberto, e um pagamento que estoura o prazo e vira pedido pago. Vale depois do marco `a10` ou no fechamento.

**Citadas na aula**

- **OWASP Top 10:2025, *A10 Tratamento Incorreto de Condições Excepcionais*** — top10.owasp.org · ~8 min de leitura, em português
  https://top10.owasp.org/2025/pt-BR/A10_2025-Mishandling_of_Exceptional_Conditions/
  A categoria nova: as três falhas (não evitar, não perceber, reagir mal), o conselho de desfazer a transação inteira em vez de remendar e o cenário 3, a transferência interrompida entre o débito e o crédito.

- **Berkeley CS161, *Security Principles*, seção "Use fail-safe defaults"** — textbook.cs161.org · ~3 min (a seção)
  https://textbook.cs161.org/principles/principles.html#110-use-fail-safe-defaults
  O princípio por trás da aula, em texto de curso: quando algo falha, o sistema deve cair no estado seguro.

- **MITRE, *CWE-636: Not Failing Securely ('Failing Open')*** — cwe.mitre.org · ~3 min
  https://cwe.mitre.org/data/definitions/636.html
  A definição formal da fraqueza que dá nome à aula, uma das 24 que o A10 reúne.

- **Supabase Docs, *throwOnError*** — supabase.com · 1 min
  https://supabase.com/docs/reference/javascript/using-modifiers-throwonerror
  Confirma a resposta da Previsão pelo avesso: por padrão o erro volta dentro da resposta, e só com `throwOnError` a consulta lança.

- **Supabase Docs, *Automatic Retries in supabase-js*** — supabase.com · ~4 min de leitura
  https://supabase.com/docs/guides/api/automatic-retries-in-supabase-js
  O que o supabase-js repete sozinho desde a versão 2.102 (só leitura) e por que uma consulta de checagem também precisa de prazo.

- **typescript-eslint, *no-misused-promises*** — typescript-eslint.io · ~3 min
  https://typescript-eslint.io/rules/no-misused-promises/
  A regra que acusa a promessa sem `await` dentro de um `if`, inclusive na forma `if (!podeEntrar(id))`, que o compilador deixa passar.

- **PostgREST, *Transactions*** — github.com/PostgREST, fonte da documentação · ~5 min (o começo)
  https://github.com/PostgREST/postgrest/blob/main/docs/references/transactions.rst
  Cada requisição à API roda dentro de uma transação. É por isso que duas chamadas do supabase-js são duas transações.

- **Supabase Docs, *Database Functions*** — supabase.com · ~8 min de leitura
  https://supabase.com/docs/guides/database/functions
  Como escrever a função no Postgres que junta as etapas e chamá-la com `rpc()`.

- **PostgreSQL, *Tutorial: Transactions*** — postgresql.org · ~5 min de leitura
  https://www.postgresql.org/docs/current/tutorial-transactions.html
  O exemplo clássico do débito e do crédito que precisam acontecer juntos, com `BEGIN`, `COMMIT` e `ROLLBACK`.

- **Stripe, *Idempotent requests*** — docs.stripe.com · ~3 min de leitura
  https://docs.stripe.com/api/idempotent_requests
  Como repetir uma cobrança que ficou sem resposta sem cobrar duas vezes: a chave que identifica o pedido e por quanto tempo ela vale.

- **PostgreSQL, *Transaction Isolation*** — postgresql.org · ~15 min de leitura
  https://www.postgresql.org/docs/current/transaction-iso.html
  Para quem perguntar o que acontece quando duas transações mexem no mesmo saldo ao mesmo tempo. Não é desta aula: é ponte para a 7.7. Cite só se a pergunta vier.

- **MDN, *AbortSignal: timeout() static method*** — developer.mozilla.org · 2 min
  https://developer.mozilla.org/en-US/docs/Web/API/AbortSignal/timeout_static
  Como pôr prazo numa chamada `fetch` em uma linha.

- **Node.js, undici, *Class: Client*, opções `headersTimeout`, `bodyTimeout` e `connect.timeout`** — github.com/nodejs/undici · ~2 min (as opções)
  https://github.com/nodejs/undici/blob/main/docs/docs/api/Client.md
  De onde vêm os cinco minutos: os prazos padrão da biblioteca por baixo do `fetch` do Node.

- **Vercel, *Postmortem on Next.js Middleware bypass*** — vercel.com, 25/03/2025 · ~5 min de leitura
  https://vercel.com/blog/postmortem-on-next-js-middleware-bypass
  O caso real: linha do tempo, o cabeçalho interno, as versões corrigidas e por que apps na Vercel não foram afetados.

- **OWASP, *Error Handling Cheat Sheet*** — OWASP Cheat Sheet Series · ~10 min de leitura
  https://cheatsheetseries.owasp.org/cheatsheets/Error_Handling_Cheat_Sheet.html
  Tratador global, resposta genérica e detalhe no log, agora pelo lado do evento: a falha que precisa ficar registrada.

- **OWASP ASVS 5.0, *V16 Security Logging and Error Handling*** — github.com/OWASP/ASVS · ~5 min (16.3 e 16.5)
  https://github.com/OWASP/ASVS/blob/v5.0.0/5.0/en/0x25-V16-Security-Logging-and-Error-Handling.md
  Os requisitos que a aula cita por número: registrar a falha de controle e não falhar aberto. O 2.3.3, da operação inteira ou desfeita, fica no capítulo V2.

## Módulo 7

### 7.1 API: BOPLA e schema estrito

**Sugerida**

- **Andrew Hoffman, *Mass Assignment Attacks Explained*** — YouTube · 7:36 no total, trecho de 4 min 37 s, de 1:35 a 6:12
  https://www.youtube.com/watch?v=r1j0COUMTqw&t=95s&hl=en&persist_hl=1
  O mais didático para quem está começando: um cadastro em Express, um campo `balance` a mais no corpo, e o saldo aparece no banco.

- **Philippe De Ryck, *Getting API security right*, NDC London 2023** — NDC Conferences, YouTube · 51:49 no total, trecho de 2 min 53 s, de 14:20 a 17:13
  https://www.youtube.com/watch?v=7UBm8QFTaq0&t=860s&hl=en&persist_hl=1
  A alternativa ao anterior, sem código na tela: a falha e o DTO explicados por quem ensina segurança de API, em três minutos.

- **Philippe De Ryck, *Getting API security right*, NDC London 2023** — NDC Conferences, YouTube · trecho de 13 min 54 s, de 9:04 a 22:58
  https://www.youtube.com/watch?v=7UBm8QFTaq0&t=544s&hl=en&persist_hl=1
  Exposição excessiva, mass assignment, contrato de API e como implementá-lo: a aula inteira de hoje em outra voz, com casos reais.

**Citadas na aula**

- **OWASP, *API Security Top 10 2023*** — api-security.owasp.org, edição 2023 · ~5 min a página da lista
  https://api-security.owasp.org/editions/2023/en/0x11-t10/
  A lista dos dez com uma linha cada; cada item tem página própria com cenários de ataque e prevenção, boa para montar pergunta de previsão.

- **OWASP, *API3:2023 Broken Object Property Level Authorization*** — api-security.owasp.org · ~6 min de leitura
  https://api-security.owasp.org/editions/2023/en/0xa3-broken-object-property-level-authorization/
  A página diz que o item junta o API3:2019 (exposição excessiva) e o API6:2019 (mass assignment), e a prevenção pede DTOs mínimos e lista explícita do que o cliente pode mudar.

- **OWASP Cheat Sheet Series, *Mass Assignment Cheat Sheet*** — cheatsheetseries.owasp.org · ~6 min de leitura
  https://cheatsheetseries.owasp.org/cheatsheets/Mass_Assignment_Cheat_Sheet.html
  Os nomes que a mesma falha recebe em cada framework e as defesas gerais: lista de campos permitidos e DTO, em vez de lista de proibidos.

- **Next.js, *How to think about data security in Next.js*** — nextjs.org, docs · ~10 min de leitura
  https://nextjs.org/docs/app/guides/data-security
  Na voz do framework: Server Action exportada responde a POST direto, mesmo sem ser importada; e a recomendação de devolver DTOs mínimos de uma camada de dados só do servidor.

- **Supabase, *Column Level Security*** — supabase.com, docs · ~5 min de leitura
  https://supabase.com/docs/guides/database/postgres/column-level-security
  Como restringir UPDATE a colunas com `grant update (col, ...)`, e o aviso do próprio Supabase de que é recurso avançado, com a recomendação de usar RLS e uma tabela separada para papéis.

- **Rails, issue 5228, *Mass assignment vulnerability - how to force dev. define attr_accesible?*** — Egor Homakov, GitHub, 01/03/2012
  https://github.com/rails/rails/issues/5228
  A discussão que antecedeu o caso real: nos comentários ele aponta que a falha está em sites grandes, o GitHub entre eles.

- **GitHub Blog, *Public Key Security Vulnerability and Mitigation*** — Tom Preston-Werner, 04/03/2012 · ~1 min de leitura
  https://github.blog/news-insights/the-library/public-key-security-vulnerability-and-mitigation/
  O comunicado do caso: usuário explorou o formulário de chave pública para entrar na organização `rails`; correção cerca de uma hora depois.

- **OWASP Cheat Sheet Series, *REST Security Cheat Sheet*** — cheatsheetseries.owasp.org · ~10 min de leitura
  https://cheatsheetseries.owasp.org/cheatsheets/REST_Security_Cheat_Sheet.html
  Checklist curto de API REST: validação de entrada, tipo de conteúdo, métodos permitidos e o que a resposta não deve carregar.

- **Zod, *Defining schemas*, seção "Objects"** — zod.dev, docs do Zod 4 · ~5 min a seção
  https://zod.dev/api
  O comportamento que a pergunta do marco cobra, na documentação: `z.object` descarta chaves desconhecidas, `z.strictObject` lança erro, `z.looseObject` deixa passar.

- **OWASP WSTG, *Testing for HTTP Parameter Pollution*** — wstg.owasp.org, versão 4.2 · ~8 min de leitura
  https://wstg.owasp.org/v4.2/4-Web_Application_Security_Testing/07-Input_Validation_Testing/04-Testing_for_HTTP_Parameter_Pollution/
  Como camadas diferentes leem o mesmo parâmetro repetido de jeitos diferentes, com a tabela por servidor (primeira ocorrência, última, todas juntas).

- **OWASP Cheat Sheet Series, *Input Validation Cheat Sheet*** — cheatsheetseries.owasp.org · ~10 min de leitura
  https://cheatsheetseries.owasp.org/cheatsheets/Input_Validation_Cheat_Sheet.html
  Validação sintática e semântica, lista de permitidos, e por que a validação no cliente não conta como controle.

- **Zod, *JSON Schema*** — zod.dev, docs · ~5 min de leitura
  https://zod.dev/json-schema
  `z.toJSONSchema()`: o schema estrito vira o documento que outra ferramenta (OpenAPI, cliente, teste) lê.

- **OWASP crAPI, *challenges.md*** — OWASP, GitHub
  https://github.com/OWASP/crAPI/blob/main/docs/challenges.md
  Opcional, e maior que o VAmPI: a lista dos desafios por categoria do API Top 10; as soluções estão em `challengeSolutions.md`, que o aluno não abre antes de tentar.

- **VAmPI** — erev0s, GitHub (MIT)
  https://github.com/erev0s/VAmPI
  O alvo dos passos 1 e 2: API pequena com o interruptor `vulnerable=1/0`, a mesma rota nas duas versões, lado a lado. A imagem da aula está fixada pelo digest de 09/12/2026.

### 7.2 API: inventário, GraphQL e consumo de terceiros

**Sugerida**

- **Fireship, *GraphQL Explained in 100 Seconds*** — YouTube · 2:22
  https://www.youtube.com/watch?v=eIQh02xuVw4&hl=en&persist_hl=1
  O que é GraphQL e o que muda em relação a uma API comum. Ofereça antes do marco, só para quem nunca usou.

- **Intigriti, *Bypassing GraphQL Brute Force Protections*** — YouTube · 7:12 no total, trecho de 1 min 34 s, do começo a 1:34
  https://www.youtube.com/watch?v=1nibMxRr0Ww&hl=en&persist_hl=1
  O que é um alias e por que ele passa por um limite que conta requisições.

- **The Cyber Mentors, *GraphQL Security for Beginners*** — YouTube · 13:22
  https://www.youtube.com/watch?v=Ic-eqZ-C_ZA&hl=en&persist_hl=1
  Uma API GraphQL pequena, do zero: a consulta, as ligações aninhadas e a introspecção mostrando os campos que ninguém protegeu, senha inclusive.

**Citadas na aula**

- **OWASP, *API9:2023 Improper Inventory Management*** — api-security.owasp.org · ~6 min de leitura
  https://api-security.owasp.org/editions/2023/en/0xa9-improper-inventory-management/
  O "ponto cego de documentação" e o risco de versões e implantações diferentes ligadas ao mesmo banco com dado real.

- **Next.js, *How to think about data security in Next.js*** — nextjs.org, docs · ~10 min de leitura
  https://nextjs.org/docs/app/guides/data-security
  Server Action exportada responde a POST direto: entra no inventário como rota.

- **Vercel, *Deployment Protection*** — vercel.com, docs · ~6 min de leitura
  https://vercel.com/docs/deployment-protection
  Método e escopo de proteção por projeto; o que fica público em preview e em produção depende da escolha. Projeto novo começa com a Standard Protection.

- **FastAPI, *Metadata and Docs URLs*** — fastapi.tiangolo.com, docs · ~3 min de leitura
  https://fastapi.tiangolo.com/tutorial/metadata/
  Na voz do framework: `/openapi.json`, `/docs` e `/redoc` são servidos por padrão, e como desligar cada um.

- **VAmPI** — erev0s, GitHub (MIT)
  https://github.com/erev0s/VAmPI
  A API do exemplo e do passo 1 do laboratório; a rota `_debug` está na tabela do README e responde também com `vulnerable=0` (testado em 14/12/2026).

- **Wiz Research, *Critical Vulnerability in AI Vibe Coding platform Base44*** — wiz.io, 29/07/2025 · ~8 min de leitura
  https://www.wiz.io/blog/critical-vulnerability-base44
  O caso real da aula: dois Swagger UI públicos, as rotas de cadastro e verificação que aceitavam só o `app_id`, correção em menos de 24 horas.

- **GraphQL, *Queries*** — graphql.org, docs · ~10 min de leitura
  https://graphql.org/learn/queries/
  O básico, com exemplos que rodam na página: campos, argumentos e aliases. Para quem nunca viu GraphQL.

- **PortSwigger Web Security Academy, *GraphQL API vulnerabilities*** — portswigger.net · ~15 min de leitura
  https://portswigger.net/web-security/graphql
  Introspecção, sugestões que vazam o schema mesmo com introspecção desligada, e aliases para contornar limite de taxa.

- **OWASP Cheat Sheet Series, *GraphQL Cheat Sheet*** — cheatsheetseries.owasp.org · ~12 min de leitura
  https://cheatsheetseries.owasp.org/cheatsheets/GraphQL_Cheat_Sheet.html
  As defesas com nome: limite de profundidade e de quantidade, análise de custo, ataques de batching e como mitigar, introspecção e GraphiQL.

- **Supabase, *GraphQL*** — supabase.com, docs · ~6 min de leitura
  https://supabase.com/docs/guides/graphql
  O `pg_graphql` no stack do aluno: introspecção desligada por padrão desde a 1.6.0, como ligar por schema, e como tirar tabela da API revogando o grant.

- **Supabase, *GraphQL Security*** — supabase.com, docs · ~2 min de leitura
  https://supabase.com/docs/guides/graphql/security
  O aviso que a aula repete: desligar a introspecção não restringe consulta nenhuma; quem restringe são os grants e o RLS.

- **OWASP ASVS 5.0.0, capítulo V4 API and Web Service** — GitHub, tag v5.0.0
  https://github.com/OWASP/ASVS/blob/v5.0.0/5.0/en/0x13-V4-API-and-Web-Service.md
  A seção de GraphQL do ASVS: limite de custo e de profundidade, introspecção em produção. Serve de checklist para o "Meu padrão".

- **OWASP, *API10:2023 Unsafe Consumption of APIs*** — api-security.owasp.org · ~5 min de leitura
  https://api-security.owasp.org/editions/2023/en/0xaa-unsafe-consumption-of-apis/
  A lista do que faz o consumo ser inseguro, com as duas linhas da aula: segue redirecionamento às cegas e não tem timeout.

- **MDN, *Request: redirect property*** — developer.mozilla.org · ~2 min de leitura
  https://developer.mozilla.org/en-US/docs/Web/API/Request/redirect
  Os três valores: `follow` (o padrão), `error` e `manual`.

- **MDN, *AbortSignal: timeout()*** — developer.mozilla.org · ~2 min de leitura
  https://developer.mozilla.org/en-US/docs/Web/API/AbortSignal/timeout_static
  O prazo do `fetch` em uma linha, com o erro que ele lança.

- **OWASP Cheat Sheet Series, *Server Side Request Forgery Prevention Cheat Sheet*** — cheatsheetseries.owasp.org · ~12 min de leitura
  https://cheatsheetseries.owasp.org/cheatsheets/Server_Side_Request_Forgery_Prevention_Cheat_Sheet.html
  Revisão da 6.3 para o caso da URL devolvida por terceiro ou por modelo.

- **PortSwigger, *Lab: Accessing private GraphQL posts*** — Web Security Academy
  https://portswigger.net/web-security/graphql/lab-graphql-reading-private-posts
  Introspecção que revela o campo escondido.

- **PortSwigger, *Lab: Bypassing GraphQL brute force protections*** — Web Security Academy
  https://portswigger.net/web-security/graphql/lab-graphql-brute-force-protection-bypass
  Aliases: muitas tentativas de login numa requisição só. A página sugere gerar a consulta por script.

### 7.3 Consumo de recursos, rate limit, bots e fraude de SMS

**Sugerida**

- **Dias de Dev, *Ataque com Regex: negação de serviço com expressões regulares*** — YouTube, em português · 8:45
  https://www.youtube.com/watch?v=MEfgCLE3Dw8&hl=en&persist_hl=1
  Um navegador travando ao vivo com uma regex curta, e o padrão a evitar: quantificador dentro do grupo e outro logo fora.

- **Augusto Galego, *O que é um Rate Limiter?*** — YouTube, em português · 6:10
  https://www.youtube.com/watch?v=H8gOOqC1WDQ&hl=en&persist_hl=1
  Para que serve, o custo de errar o número para o cliente legítimo, e os três lugares onde ele pode morar.

- **Bird, *SMS Pumping Explained: The Fraud Scheme Aimed at Your OTP Form*** — YouTube · 2:11
  https://www.youtube.com/watch?v=gn876fqEmQ0&hl=en&persist_hl=1
  O golpe em dois minutos, por quem vende SMS; a parte final é sobre o produto deles.

- **ByteByteGo, *Rate Limiter System Design: Token Bucket, Leaky Bucket, Scaling*** — YouTube · 7:46
  https://www.youtube.com/watch?v=YXkOdWBwqaA&hl=en&persist_hl=1
  Os algoritmos desenhados e o problema do contador com vários servidores. Para quem não fez a Arquitetura 5.6.

**Citadas na aula**

- **OWASP, *API4:2023 Unrestricted Resource Consumption*** — api-security.owasp.org · ~6 min de leitura
  https://api-security.owasp.org/editions/2023/en/0xa4-unrestricted-resource-consumption/
  Os recursos que se esgotam (CPU, memória, banda, e serviços pagos como SMS e email) e os tetos que a prevenção pede.

- **Next.js, `serverActions` (next.config.js)** — nextjs.org, docs · ~2 min de leitura
  https://nextjs.org/docs/app/api-reference/config/next-config-js/serverActions
  O limite de 1 MB do corpo de Server Action e por que existe: evitar consumo excessivo ao interpretar corpo grande.

- **Vercel, *Functions limitations*** — vercel.com, docs · ~5 min de leitura
  https://vercel.com/docs/functions/limitations
  Corpo de requisição até 4,5 MB por padrão, duração padrão de 300 s, e os outros limites da função.

- **Supabase, *CLI config*, `api.max_rows`** — supabase.com, docs · ~1 min, só o item
  https://supabase.com/docs/guides/local-development/cli/config
  O teto de linhas da API, 1.000 por padrão. A aula testou num PostgREST 16.7 que ele vale por nível da consulta aninhada.

- **OWASP Community, *Regular expression Denial of Service - ReDoS*** — owasp.org · ~6 min de leitura
  https://owasp.org/www-community/attacks/Regular_expression_Denial_of_Service_-_ReDoS
  Por que o retrocesso explode, os padrões perigosos e exemplos de regex real que travam.

- **vulnerable-node, *Lab 14: ReDoS*** — cr0hn, GitHub
  https://github.com/cr0hn/vulnerable-node/blob/master/docs/labs/14-redos.md
  O laboratório da aula, com o roteiro, os tempos do autor e as correções propostas.

- **Zod, *Defining schemas*, seção "abort"** — zod.dev, docs do Zod 4 · ~1 min, só a seção
  https://zod.dev/api
  Por padrão, o zod roda todas as checagens mesmo depois de uma falhar; `abort: true` faz parar. É a armadilha do `.max().regex()`.

- **google/re2** — Google, GitHub
  https://github.com/google/re2
  O motor de tempo linear; o README diz o que ele não suporta, e é por isso que é seguro. Para Node, o binding é o `re2` (https://github.com/uhop/node-re2).

- **Cloudflare Blog, *Details of the Cloudflare outage on July 2, 2019*** — John Graham-Cumming, 12/07/2019 · ~25 min de leitura
  https://blog.cloudflare.com/details-of-the-cloudflare-outage-on-july-2-2019/
  O caso real: a regex, a cadeia de causas, os 27 minutos, e um apêndice que explica retrocesso com desenhos.

- **Upstash, *Ratelimiting algorithms*** — upstash.com, docs · ~5 min de leitura
  https://upstash.com/docs/redis/sdks/ratelimit-ts/algorithms
  Janela fixa, janela deslizante e token bucket, com o problema da borda da janela fixa explicado.

- **Upstash, *Features*, seção "Timeout"** — upstash.com, docs · ~2 min a seção
  https://upstash.com/docs/redis/sdks/ratelimit-ts/features
  O padrão que falha aberto, na documentação: passado o `timeout` (5 s), a requisição é liberada, e o campo `reason` diz `timeout`.

- **upstash/ratelimit-js** — Upstash, GitHub (MIT)
  https://github.com/upstash/ratelimit-js
  A biblioteca mais usada com Vercel; o código dos algoritmos é curto e legível.

- **Supabase, *Auth rate limits*** — supabase.com, docs · ~5 min de leitura
  https://supabase.com/docs/guides/auth/rate-limits
  A tabela dos limites por rota do Auth, e o aviso de que o encaminhamento do IP do usuário precisa ser ligado em projeto novo.

- **OWASP, *API6:2023 Unrestricted Access to Sensitive Business Flows*** — api-security.owasp.org · ~5 min de leitura
  https://api-security.owasp.org/editions/2023/en/0xa6-unrestricted-access-to-sensitive-business-flows/
  O fluxo legítimo usado em escala como risco de API, com cenários de compra, reserva e indicação.

- **OWASP, *Automated Threats to Web Applications*** — owasp.org · ~10 min de leitura
  https://owasp.org/www-project-automated-threats-to-web-applications/
  A taxonomia OAT: 21 ameaças automatizadas, cada uma com um código. A página inicial traz o índice; os códigos da aula estão nas páginas abaixo.

- **OWASP, *OAT-019 Account Creation*** — owasp.org · ~2 min de leitura
  https://owasp.org/www-project-automated-threats-to-web-applications/assets/oats/EN/OAT-019_Account_Creation.html
  Criação de contas em massa. As outras da aula seguem o mesmo endereço: OAT-011 Scraping, OAT-021 Denial of Inventory, OAT-009 CAPTCHA Defeat.

- **Twilio, *What is SMS Pumping Fraud?*** — twilio.com, glossário · ~4 min de leitura
  https://www.twilio.com/docs/glossary/what-is-sms-pumping-fraud
  O mecanismo (operadora que divide a receita), os sinais (números vizinhos, OTP não confirmado) e as defesas (permissão geográfica, Fraud Guard, tipo de linha).

- **Cloudflare, *Turnstile: Validate the token*** — developers.cloudflare.com · ~6 min de leitura
  https://developers.cloudflare.com/turnstile/get-started/server-side-validation/
  A validação no servidor é obrigatória; o widget sozinho não protege; token de uso único e válido por 300 segundos.

- **Vercel, *BotID*** — vercel.com, docs · ~6 min de leitura
  https://vercel.com/docs/botid
  Captcha invisível com decisão no servidor (`checkBotId`), níveis Basic e Deep Analysis, e a descrição de bots que imitam gente com Playwright e Puppeteer.

- **Supabase, *Enable CAPTCHA Protection*** — supabase.com, docs · ~4 min de leitura
  https://supabase.com/docs/guides/auth/auth-captcha
  Como pôr o desafio nas rotas do Auth (cadastro, login, reset), que é onde o SMS e o crédito grátis começam.

### 7.4 Webhooks

**Sugerida**

- **Jornada de Dados, Luciano Vasconcelos, *O que é um Webhook?*** — YouTube, em português · 3:25
  https://www.youtube.com/watch?v=ku1EofYmRXU&hl=en&persist_hl=1
  Para quem nunca viu um webhook: a diferença entre perguntar toda hora e ser avisado. É sobre o que é, não sobre como proteger.

**Citadas na aula**

- **Stripe, *Receive Stripe events in your webhook endpoint*** — docs.stripe.com · ~15 min de leitura
  https://docs.stripe.com/webhooks
  As práticas recomendadas inteiras: verificar a origem, eventos duplicados, ordem não garantida, retry por até três dias, replay e tolerância de 5 minutos, responder 2xx rápido.

- **Stripe, *Manage webhook endpoints*** — docs.stripe.com · ~10 min de leitura
  https://docs.stripe.com/events/manage-webhook-endpoints
  A frase da aula na voz do provedor: sem verificação, um atacante manda eventos falsos que liberam pedido e acesso. Tem também a rotação de segredo com sobreposição de até 7 dias e a seção de erros de verificação causados por corpo modificado.

- **OWASP Cheat Sheet Series, *Webhook Security Cheat Sheet*** — cheatsheetseries.owasp.org · ~12 min de leitura
  https://cheatsheetseries.owasp.org/cheatsheets/Webhook_Security_Cheat_Sheet.html
  A aula inteira em forma de lista, dos dois lados (quem recebe e quem envia). A tabela "Threat Model Summary", no começo, liga cada ataque à defesa.

- **Standard Webhooks, especificação** — standard-webhooks, GitHub
  https://github.com/standard-webhooks/standard-webhooks/blob/main/spec/standard-webhooks.md
  A especificação neutra: `webhook-id`, `webhook-timestamp`, `webhook-signature`, conteúdo assinado `id.timestamp.corpo`, prefixo `whsec_` (o que vem depois é base64), rotação por várias assinaturas. Na assimétrica, a `v2a`, o ID do endpoint entra na frente do conteúdo assinado.

- **Standard Webhooks** — standardwebhooks.com
  https://www.standardwebhooks.com/
  A página do projeto, com quem adota e as bibliotecas de referência.

- **GitHub Docs, *Validating webhook deliveries*** — docs.github.com · ~6 min de leitura
  https://docs.github.com/en/webhooks/using-webhooks/validating-webhook-deliveries
  Outro formato real: HMAC só do corpo em `X-Hub-Signature-256`, com `sha256=` na frente, e o aviso para nunca usar `==`. Traz um valor de teste pronto, para conferir se o seu código calcula certo.

- **Mercado Pago, SDK Node.js, `src/utils/webhook/index.ts`** — mercadopago, GitHub
  https://github.com/mercadopago/sdk-nodejs/blob/master/src/utils/webhook/index.ts
  O validador oficial mostra o que é assinado: um manifesto com `id`, `request-id` e `ts`, não o corpo. É a prova de que "verifiquei a assinatura" não quer dizer "posso confiar no corpo". A checagem de horário só acontece se você passar `toleranceSeconds`.

- **Mercado Pago Developers, *Webhooks*** — mercadopago.com.br, em português · ~10 min de leitura
  https://www.mercadopago.com.br/developers/pt/docs/checkout-pro-orders/resources/notifications/webhooks
  A documentação do provedor brasileiro: o cabeçalho `x-signature` com `ts` e `v1` e onde pegar a chave secreta.

- **Node.js, `crypto.timingSafeEqual(a, b)`** — nodejs.org, API docs
  https://nodejs.org/api/crypto.html
  Compara em tempo constante, serve para digest de HMAC, lança erro se os tamanhos diferem, e avisa que o código em volta pode vazar tempo mesmo assim. A seção está na página longa do módulo `crypto`; diga o nome da função para ele buscar.

- **UC Berkeley CS 161, *Message Authentication Codes (MACs)*** — textbook.cs161.org
  https://textbook.cs161.org/crypto/macs.html
  Revisão da 3.1: o que um MAC garante, o que não garante, e por que HMAC.

- **Supabase, *Database functions*, seção "Function privileges"** — supabase.com, docs · ~2 min de leitura (a seção)
  https://supabase.com/docs/guides/database/functions
  Por que a função do exemplo termina com `revoke`: por padrão, qualquer papel pode executar uma função, inclusive o `anon`.

- **Standard Webhooks, especificação, seções de entrega e SSRF** — standard-webhooks, GitHub
  https://github.com/standard-webhooks/standard-webhooks/blob/main/spec/standard-webhooks.md
  Para quem envia: 3xx é falha, timeout de 15 a 30 s, 410 desliga o endpoint, retry com backoff e jitter, e SSRF com proxy que filtra IP interno e workers numa sub-rede isolada.

- **OWASP Cheat Sheet Series, *Server Side Request Forgery Prevention Cheat Sheet*** — cheatsheetseries.owasp.org · ~12 min de leitura
  https://cheatsheetseries.owasp.org/cheatsheets/Server_Side_Request_Forgery_Prevention_Cheat_Sheet.html
  Revisão da 6.3 aplicada à URL que o cliente cadastra.

- **ipaddr.js** — whitequark, GitHub · consulta rápida
  https://github.com/whitequark/ipaddr.js
  A biblioteca do exemplo: `process()` desfaz o IPv4 escondido dentro de IPv6 e `range()` diz se o endereço é público (`unicast`), privado, loopback ou link-local.

- **Stripe, *Smokescreen*** — stripe, GitHub · ~5 min de leitura
  https://github.com/stripe/smokescreen
  O proxy de saída que a Stripe usa para isto: recebe o pedido, confere o IP e só deixa passar o que é público.

- **Next.js, *route.js*** — nextjs.org, docs
  https://nextjs.org/docs/app/api-reference/file-conventions/route
  O Route Handler e o objeto `Request`: `request.text()` dá o corpo cru antes de qualquer parse.

### 7.5 Automações no-code: n8n, Make e Zapier como superfície

**Sugerida**

- **Roger Mattos, *Como Proteger Webhooks no n8n: Basic Auth, Header e JWT em 10 Min!*** — YouTube, em português · 10:07
  https://www.youtube.com/watch?v=MkqoSo8UGYs&hl=en&persist_hl=1
  As opções de autenticação do nó Webhook na tela, testadas com o Postman. Para quem nunca abriu o n8n.

- **Low Level, *WTF dude..*** — YouTube · 12:46
  https://www.youtube.com/watch?v=UlZjPsTWg-U&hl=en&persist_hl=1
  As falhas do n8n daquele começo de ano, explicadas por quem lê código; o Ni8mare está no trecho "File upload vulnerability", a partir de 9:11. O título não ajuda, o conteúdo sim. Tem um bloco de patrocínio de 3:49 a 5:20.

- **Cyera Research, *Ni8mare: Unauthenticated Remote Code Execution in n8n (CVE-2026-21858)*, texto inteiro** — Dor Attias, cyera.com, 07/01/2026 · ~15 min de leitura
  https://www.cyera.com/research/ni8mare-unauthenticated-remote-code-execution-in-n8n-cve-2026-21858
  O caso real passo a passo: confusão de `Content-Type`, leitura de arquivo, sessão de admin forjada com o banco e o `config`, e execução de código pelo Execute Command.

**Citadas na aula**

- **Cyera Research, *Ni8mare: Unauthenticated Remote Code Execution in n8n (CVE-2026-21858)*, seção "Why Should You Care?"** — Dor Attias, cyera.com, 07/01/2026 · ~2 min de leitura (a seção)
  https://www.cyera.com/research/ni8mare-unauthenticated-remote-code-execution-in-n8n-cve-2026-21858
  O argumento do marco na voz de quem achou a falha: a instância liga Drive, chaves de LLM, CRM, pagamentos e CI/CD, e comprometê-la entrega as chaves de tudo num lugar só.

- **n8n Docs, *Security checklist for production*, bloco "Secrets and credentials"** — docs.n8n.io · ~3 min de leitura (o bloco)
  https://docs.n8n.io/deploy/host-n8n/configure-n8n/security/security-checklist
  Onde mora a chave que cifra as credenciais (`N8N_ENCRYPTION_KEY`), por que fazer backup dela em outro lugar e por que não guardar credencial em parâmetro de workflow nem em arquivo versionado.

- **n8n Docs, *Webhook node*, seção "Supported authentication methods"** — docs.n8n.io · ~3 min de leitura (a seção)
  https://docs.n8n.io/integrations/builtin/core-nodes/n8n-nodes-base.webhook
  As opções reais (Basic, Header, JWT, n8n User Auth, None), as URLs de teste e de produção, a opção Raw Body e o Allowed Origins com `*` por padrão.

- **OWASP Cheat Sheet Series, *Webhook Security Cheat Sheet*, seção "Introduction" e a tabela "Threat Model Summary"** — cheatsheetseries.owasp.org · ~3 min de leitura (o começo)
  https://cheatsheetseries.owasp.org/cheatsheets/Webhook_Security_Cheat_Sheet.html
  A frase do marco: um endpoint de webhook é um handler de POST público e sem autenticação até você acrescentar a autenticação; a tabela liga cada ameaça ao controle, e boa parte já é da 7.4.

- **n8n, código do nó Webhook, `description.ts`, versão 3.5.7** — n8n-io, GitHub · consulta rápida
  https://github.com/n8n-io/n8n/blob/n8n%403.5.7/packages/nodes-base/nodes/Webhook/description.ts
  O padrão `default: 'none'` e, logo acima, a instrução para a IA que monta fluxos: deixar "none" e só autenticar quando o usuário pedir.

- **n8n Docs, *Security audit*** — docs.n8n.io · ~3 min de leitura
  https://docs.n8n.io/deploy/host-n8n/configure-n8n/security/run-security-audits
  O comando `n8n audit`, que lista webhooks sem proteção, credenciais sem uso e nós de risco.

- **GitHub Advisory Database, *GHSA-v4pr-fm98-w9pg / CVE-2026-21858: n8n Vulnerable to Unauthenticated File Access via Improper Webhook Request Handling*** — github.com, 07/01/2026 · ~2 min de leitura
  https://github.com/advisories/GHSA-v4pr-fm98-w9pg
  O aviso oficial: crítico, CVSS 10, versões ≥ 1.65.0 e < 1.121.0, sem contorno oficial; a mitigação temporária é restringir ou desligar webhooks e formulários públicos até atualizar.

- **GitHub Advisory Database, *GHSA-v98v-ff95-f3cp / CVE-2025-68613: n8n Vulnerable to Remote Code Execution via Expression Injection*** — github.com, 22/12/2025 · ~2 min de leitura
  https://github.com/advisories/GHSA-v98v-ff95-f3cp
  O outro crítico (CVSS 9.9): usuário autenticado executa código pela avaliação de expressões; o contorno do aviso é limitar quem cria e edita workflow, que é o "quem edita executa" da aula.

- **n8n, *Security advisories* do repositório `n8n-io/n8n`** — github.com · lista, consulta rápida
  https://github.com/n8n-io/n8n/security/advisories
  A fonte de aviso que o processo de patch do aluno assina.

- **n8n Docs, *Update n8n*** — docs.n8n.io · ~5 min de leitura
  https://docs.n8n.io/deploy/host-n8n/keep-n8n-running/update-n8n
  Atualizar pelo menos uma vez por mês, testar antes, fixar a tag, e por que voltar de versão não desfaz as migrações do banco.

- **n8n Docs, *Configure webhook URLs with reverse proxy*** — docs.n8n.io · ~3 min de leitura
  https://docs.n8n.io/deploy/host-n8n/configure-n8n/basic-configuration/configuration-examples/configure-webhook-urls-with-reverse-proxy
  Por que o `compose.yaml` da aula define `N8N_WEBHOOK_URL` (o nome antigo, `WEBHOOK_URL`, está em desuso) e `N8N_PROXY_HOPS`.

- **n8n Docs, *Export and import*, aviso "Sharing credentials"** — docs.n8n.io · ~1 min de leitura (o aviso)
  https://docs.n8n.io/build/manage-workflows/export-and-import
  O que o JSON exportado leva (nome e ID da credencial, e o cabeçalho de autenticação de um nó HTTP Request importado de cURL) e o pedido de limpar antes de compartilhar.

- **n8n Docs, *Block access to nodes*** — docs.n8n.io · ~2 min de leitura
  https://docs.n8n.io/deploy/host-n8n/configure-n8n/security/block-specific-nodes
  `NODES_EXCLUDE`, a lista padrão (Execute Command e Local File Trigger) e o aviso de que definir a variável substitui a lista padrão.

- **Simon Willison, *The lethal trifecta for AI agents: private data, untrusted content, and external communication*** — simonwillison.net, 16/06/2025 · ~7 min de leitura
  https://simonwillison.net/2025/Jun/16/the-lethal-trifecta/
  As três pernas nomeadas e a lista de caminhos para fora; é o texto da 9.2, aqui aplicado a um workflow que o aluno entrega.

- **n8n Docs, *Use AI for parameters* (a função `$fromAI()`)** — docs.n8n.io · ~3 min de leitura
  https://docs.n8n.io/build/integrate-ai/ai-examples/use-ai-for-parameters
  Como o modelo preenche os parâmetros de uma ferramenta do AI Agent: é o mecanismo exato pelo qual o texto do lead acaba escolhendo o destinatário do email.

- **n8n Docs, *Human-in-the-loop for tools*** — docs.n8n.io · ~4 min de leitura
  https://docs.n8n.io/build/integrate-ai/ai-examples/human-in-the-loop-for-tools
  Como exigir aprovação de uma pessoa antes de o agente usar uma ferramenta: a saída para quando a ferramenta de envio precisa existir.

- **n8n Docs, *Enable SSRF protection*** — docs.n8n.io · ~3 min de leitura
  https://docs.n8n.io/deploy/host-n8n/configure-n8n/security/enable-ssrf-protection
  A proteção que valida as requisições de saída dos nós (inclusive redirecionamento e resolução de DNS), ligada por `N8N_SSRF_PROTECTION_ENABLED=true`.

### 7.6 Lógica de negócio e pagamentos

**Sugerida**

- **Rana Khalil, *Business Logic Vulnerabilities | Complete Guide*** — YouTube, em inglês · 18:57, trecho de 2:10 a 13:05
  https://www.youtube.com/watch?v=HLS2-kGHupU&t=130s&hl=en&persist_hl=1
  O que é falha de lógica e os tipos mais comuns, do zero, por quem ensina os labs da PortSwigger um a um. São 11 minutos; diga o corte em voz alta.

- **cr0hn/vulnerable-node, *Lab 06: Price tampering at checkout*** — GitHub, documento do lab · ~3 min de leitura
  https://github.com/cr0hn/vulnerable-node/blob/master/docs/labs/06-price-tamper-checkout.md
  O exploit em `curl` e a correção que recalcula o valor a partir do catálogo, em JavaScript, a linguagem do aluno.

**Citadas na aula**

- **PortSwigger Web Security Academy, *Business logic vulnerabilities*, seção "How do business logic vulnerabilities arise?"** — portswigger.net · ~4 min de leitura (a seção)
  https://portswigger.net/web-security/logic-flaws
  A definição da aula: falha de lógica nasce de suposição errada sobre o que o usuário faz, e por isso escapa de scanner e de teste que só segue o caminho feliz.

- **PortSwigger Web Security Academy, *Lab: Insufficient workflow validation*** — portswigger.net · lab, ~15 min
  https://portswigger.net/web-security/logic-flaws/examples/lab-logic-flaws-insufficient-workflow-validation
  A etapa pulada em forma pura: a confirmação do pedido é alcançável sem passar pelo pagamento.

- **PortSwigger Web Security Academy, *Examples of business logic vulnerabilities*** — portswigger.net · ~10 min de leitura
  https://portswigger.net/web-security/logic-flaws/examples
  As suposições erradas mais comuns, uma por uma. Daqui saem o segundo fator que se pula (marco `maquina-de-estados`) e o desconto que fica depois de tirar os itens (marco `numeros`).

- **PortSwigger Web Security Academy, *Lab: High-level logic vulnerability*** — portswigger.net · lab, ~10 min
  https://portswigger.net/web-security/logic-flaws/examples/lab-logic-flaws-high-level
  Quantidade negativa no carrinho compensando o item caro: é a pergunta do marco, com o total positivo e um item negativo.

- **PortSwigger Web Security Academy, *Lab: Low-level logic flaw*** — portswigger.net · lab, ~30 min, exige Burp Intruder
  https://portswigger.net/web-security/logic-flaws/examples/lab-logic-flaws-low-level
  O estouro de inteiro que vira preço negativo; mais trabalhoso, vale para quem quer ver o limite do tipo virar falha de negócio.

- **PostgreSQL, *Numeric Types*** — postgresql.org, documentação · ~5 min de leitura
  https://www.postgresql.org/docs/current/datatype-numeric.html
  Por que `numeric` é exato e ponto flutuante não é, com a recomendação de usar `numeric` para dinheiro.

- **OWASP API Security Top 10 2023, *API6:2023 Unrestricted Access to Sensitive Business Flows*** — OWASP · ~5 min de leitura
  https://api-security.owasp.org/editions/2023/en/0xa6-unrestricted-access-to-sensitive-business-flows/
  O fluxo de negócio que a API expõe sem limite (compra, cadastro, reserva) e a pergunta "o que o negócio sofre se alguém usar isto em excesso?", que é como se escrevem os limites no total.

- **PostgreSQL, *Visibility of Data Changes*** — postgresql.org, documentação · ~2 min de leitura
  https://www.postgresql.org/docs/current/trigger-datachanges.html
  Por que o gatilho por linha conta certo mesmo quando várias linhas chegam num comando só: ele enxerga as linhas já processadas do mesmo comando.

- **PostgREST, *Tables and Views*, seção "Bulk Insert"** — docs.postgrest.org · ~2 min de leitura (a seção)
  https://docs.postgrest.org/en/stable/references/api/tables_views.html
  Uma lista JSON vira um único `INSERT`: é o pedido que fura a contagem feita dentro de uma policy.

- **Stripe Docs, *Fulfill orders* (Checkout), seções "Webhooks are required for fulfillment" e a de evitar execuções repetidas** — docs.stripe.com · ~6 min de leitura (as duas seções)
  https://docs.stripe.com/checkout/fulfillment
  As duas frases da aula na voz do provedor: não dá para entregar o pedido só pela página de retorno, porque o cliente pode pagar e perder a conexão antes de ela carregar; e a função de entrega pode ser chamada várias vezes, inclusive ao mesmo tempo, para a mesma sessão.

- **Stripe Docs, *Integration security guide*, seção de PCI** — docs.stripe.com · ~3 min de leitura (a seção)
  https://docs.stripe.com/security/guide
  PCI DSS como responsabilidade compartilhada: o provedor é certificado, e o lojista ainda precisa aceitar pagamento de forma conforme e atestar isso todo ano. É o "encolhe, não zera" da aula.

- **Stripe Docs, *Webhooks*** — docs.stripe.com · ~10 min de leitura
  https://docs.stripe.com/webhooks
  O webhook como fonte da verdade sobre o pagamento; a verificação em si foi da 7.4.

- **Stripe Docs, *How disputes work*** — docs.stripe.com · ~6 min de leitura (a tabela do começo)
  https://docs.stripe.com/disputes/how-disputes-work
  O que é chargeback, o valor e a tarifa que saem do seu saldo, e os prazos: em geral até 120 dias para o cliente contestar.

- **Eaton Works, *I'm Lovin' It: Exploiting McDonald's APIs to hijack deliveries and order food for a penny*** — eaton-works.com, 19/12/2024 · ~12 min de leitura
  https://eaton-works.com/2024/12/19/mcdelivery-india-hack/
  O caso real: os trechos "The big bite: Ordering anything for a penny" (o preço no carrinho e a assinatura que cobriu o preço falso) e "Timeline" (relato em 20/07/2024, correção conferida em 29/09/2024).

- **OWASP Cheat Sheet Series, *Transaction Authorization Cheat Sheet*, princípio "What You See Is What You Sign" e as diretrizes 2.3, 2.4, 2.6, 2.9 e 2.10** — cheatsheetseries.owasp.org · ~6 min de leitura (os trechos)
  https://cheatsheetseries.owasp.org/cheatsheets/Transaction_Authorization_Cheat_Sheet.html
  O usuário confirma vendo os dados que importam (para onde e quanto); os dados de verificação nascem no servidor, as transições de estado são controladas, e a credencial de autorização vale uma operação e por tempo limitado.

### 7.7 Condições de corrida

**Sugerida**

- **Web Dev Cody, *This is why understanding database concurrency control is important*** — YouTube, 24/11/2023 · 9 min 5 s no total, trecho de 3 min 6 s, de 0:00 a 3:06
  https://www.youtube.com/watch?v=wEsPL50Uiyo&hl=en&persist_hl=1
  A linha do tempo com dois usuários e um banco, desenhada na tela, e a falha acontecendo num Route Handler do Next.js com cem requisições em paralelo. Em inglês, com muito desenho e código.

- **James Kettle, *Smashing the State Machine: The True Potential of Web Race Conditions*** — Black Hat, YouTube, palestra da Black Hat USA 2023 · 38 min 11 s no total, trecho de 5 min 37 s, de 6:22 a 11:59 (capítulo "The single packet attack")
  https://www.youtube.com/watch?v=VzqG_-a8_Jo&t=382&hl=en&persist_hl=1
  O próprio autor mostrando o jitter, o last-byte sync e o pacote único, com os diagramas da pesquisa.

- **Gabriel Henzel, *PENSEC: Vulnerabilidades Web, Race Condition*** — GRIS-UFRJ, YouTube, 13/07/2026 · 9 min 56 s
  https://www.youtube.com/watch?v=EjBib9ENsYQ&hl=en&persist_hl=1
  A aula em dez minutos e em português: a janela desenhada, os usos (saque, cupom, carrinho), um código vulnerável atacado com o grupo em paralelo do Burp, a correção com a condição dentro do UPDATE e o mesmo ataque falhando depois.

- **James Kettle, *Smashing the State Machine: The True Potential of Web Race Conditions*, palestra inteira** — Black Hat, YouTube, Black Hat USA 2023 · 38 min 11 s
  https://www.youtube.com/watch?v=VzqG_-a8_Jo&hl=en&persist_hl=1
  Sub-estados, pacote único, metodologia, os casos (GitLab, Devise) e a demonstração ao vivo, por quem fez a pesquisa.

**Citadas na aula**

- **PortSwigger Web Security Academy, *Race conditions*, seção "Limit overrun race conditions"** — portswigger.net · ~4 min de leitura (a seção)
  https://portswigger.net/web-security/race-conditions#limit-overrun-race-conditions
  A janela entre checar e usar desenhada passo a passo, com a lista de limites que se ultrapassam (vale-presente, cupom, avaliação, saque).

- **James Kettle, *Smashing the state machine: the true potential of web race conditions*, seção "Race condition fundamentals"** — PortSwigger Research, 09/08/2023 · ~3 min de leitura (a seção)
  https://portswigger.net/research/smashing-the-state-machine#fundamentals
  O resumo de quem criou a técnica, incluindo a frase sobre Node: sistemas single-thread ficam um pouco menos expostos, mas continuam vulneráveis. É a resposta da pergunta de previsão; cite depois que ele responder.

- **James Kettle, *Smashing the state machine*, seção "Single-packet attack"** — PortSwigger Research, 09/08/2023 · ~6 min de leitura (a seção)
  https://portswigger.net/research/smashing-the-state-machine#single-packet-attack
  A técnica e a tabela de medição: 20 requisições de Melbourne a Dublin, espalhamento mediano de 4 ms com last-byte sync e de 1 ms com pacote único; numa falha real, 30 segundos contra mais de duas horas.

- **PortSwigger Web Security Academy, *Race conditions*, seção "Detecting and exploiting limit overrun race conditions with Burp Repeater"** — portswigger.net · ~3 min de leitura (a seção)
  https://portswigger.net/web-security/race-conditions#detecting-and-exploiting-limit-overrun-race-conditions-with-burp-repeater
  Como o Burp escolhe a técnica (last-byte sync no HTTP/1, pacote único no HTTP/2) e por que mandar 20 a 30 requisições em vez de duas.

- **Burp Suite documentation, *Sending grouped HTTP requests*, seção "Sending requests in parallel"** — portswigger.net · ~2 min de leitura (a seção)
  https://portswigger.net/burp/documentation/desktop/tools/repeater/send-group#sending-requests-in-parallel
  O botão da aula e do laboratório, com os requisitos do grupo. Vale para a edição gratuita.

- **RyotaK, *Beyond the Limit: Expanding single-packet race condition with a first sequence sync*** — Flatt Security, 02/08/2024 · ~10 min de leitura
  https://flatt.tech/research/posts/beyond-the-limit-expanding-single-packet-race-condition-with-first-sequence-sync/
  Só para quem pediu mais: o limite de cerca de 1.500 bytes do método original e a extensão que levou 10.000 requisições em cerca de 166 ms.

- **Kiril Urbonas, *Race conditions in serverless apps: double bookings, oversold stock and lost updates*** — blog da Prisma, 30/11/2026 · ~17 min de leitura
  https://www.prisma.io/blog/race-conditions-in-serverless-apps
  O texto mais didático da lista, e no stack dele: a linha do tempo da falha, por que serverless piora, e cada conserto no Postgres com o SQL ao lado. Se ele for ler só uma parte, "Fix 1" e "Fix 4". Os exemplos usam o ORM da Prisma; o que interessa é o SQL.

- **PostgreSQL Documentation, *13.2. Transaction Isolation*, seção "Read Committed Isolation Level"** — postgresql.org, versão atual · ~6 min de leitura (a seção)
  https://www.postgresql.org/docs/current/transaction-iso.html#XACT-READ-COMMITTED
  O parágrafo que sustenta o UPDATE condicional: a segunda transação espera a primeira e reavalia o `WHERE` sobre a versão atualizada da linha. A seção de SERIALIZABLE, logo abaixo, traz o `40001` e a obrigação de repetir.

- **PostgreSQL Documentation, *13.3. Explicit Locking*, seção "Row-Level Locks"** — postgresql.org, versão atual · ~4 min de leitura (a seção)
  https://www.postgresql.org/docs/current/explicit-locking.html#LOCKING-ROWS
  O que `FOR UPDATE` trava e até quando.

- **James Kettle, *Smashing the state machine*, seção "Defence"** — PortSwigger Research, 09/08/2023 · ~2 min de leitura (a seção)
  https://portswigger.net/research/smashing-the-state-machine#defence
  As quatro regras: não misturar dado de fontes diferentes, mudança de estado atômica numa transação, restrição única como defesa em profundidade, e não usar uma camada de armazenamento para proteger outra.

- **James Kettle, *Smashing the state machine*, seção "Methodology"** — PortSwigger Research, 09/08/2023 · ~8 min de leitura (a seção)
  https://portswigger.net/research/smashing-the-state-machine#methodology
  Prever, sondar, provar: que objetos têm controle de segurança, que rotas escrevem neles, como o estado é guardado, se a rota edita ou acrescenta, e a recomendação de usar o método mesmo com o código aberto.

- **PortSwigger Web Security Academy, *Race conditions*, seção "Multi-endpoint race conditions"** — portswigger.net · ~3 min de leitura (a seção)
  https://portswigger.net/web-security/race-conditions#multi-endpoint-race-conditions
  O exemplo do carrinho: um item entra entre a conferência do pagamento e a confirmação do pedido.

- **PortSwigger Web Security Academy, *Race conditions*, seção "Partial construction race conditions"** — portswigger.net · ~3 min de leitura (a seção)
  https://portswigger.net/web-security/race-conditions#partial-construction-race-conditions
  O objeto criado em duas instruções e o instante em que ele existe sem o campo que o protege: é a pergunta de aplicação do marco.

- **James Kettle, *Smashing the state machine*, seção "Single-endpoint collisions"** — PortSwigger Research, 09/08/2023 · ~6 min de leitura (a seção)
  https://portswigger.net/research/smashing-the-state-machine#single-endpoint
  O caso do GitLab e da biblioteca Devise (CVE-2022-4037): duas trocas de email simultâneas, e o link de confirmação de um endereço chegando ao outro.

- **Egor Homakov, *Hacking Starbucks for unlimited coffee*** — sakurity.com, 21/05/2015 · ~4 min de leitura
  https://sakurity.com/blog/2015/05/21/starbucks.html
  A corrida na transferência entre cartões-presente, com as duas sessões, o pseudocódigo do ataque e a sexta tentativa que deu certo. Os números da aula são os dele: três cartões de 5 dólares, duas transferências de 5 saindo de um cartão que tinha 5, e 20 dólares no fim.

## Módulo 8

### 8.1 Segredos: o que é, onde mora, como vaza

**Sugerida**

- **GitHub, *Introduction to secret leaks and getting started with GitHub Secret Protection*** — YouTube, canal do GitHub · 3:11
  https://www.youtube.com/watch?v=vMhDkt5JNN0&hl=en&persist_hl=1
  Curto e para iniciante: o que é um segredo vazado e como barrar antes do push. Cabe no meio da aula; é do próprio fornecedor, então há propaganda do produto.

- **OWASP WrongSecrets** — owasp.org, página do projeto · ~5 min
  https://owasp.org/www-project-wrongsecrets/
  O jogo do laboratório: dezenas de desafios de "como não guardar segredo", do código ao contêiner e à nuvem. Para quem não fizer o laboratório, a lista de desafios já é um catálogo de lugares onde segredo se esconde.

- **IBM Technology, *Secrets Management: Secure Credentials & Avoid Data Leaks* (Jeff Crume)** — YouTube · 9:40
  https://www.youtube.com/watch?v=BqekRTA6VCs&hl=en&persist_hl=1
  Num quadro, para quem nunca viu o assunto: os tipos de segredo, por que eles se espalham e o que um cofre resolve. Usa como exemplo as 12 mil chaves do caso real desta aula.

**Citadas na aula**

- **Next.js Docs, *How to use environment variables in Next.js*** — nextjs.org · ~8 min de leitura
  https://nextjs.org/docs/app/guides/environment-variables
  A regra do prefixo na voz do framework: variável sem `NEXT_PUBLIC_` só existe no servidor; com o prefixo, o valor é copiado no JavaScript do navegador no build.

- **Supabase Docs, *Understanding API keys*** — supabase.com · ~10 min de leitura
  https://supabase.com/docs/guides/api/api-keys
  A tabela dos quatro tipos de chave (publicável, secreta, `anon`, `service_role`), o que cada um pode, e a frase de que a publicável é segura para expor e a secreta ignora o RLS.

- **Truffle Security, *Anyone can Access Deleted and Private Repository Data on GitHub*** — trufflesecurity.com, jul/2024 · ~12 min de leitura
  https://trufflesecurity.com/blog/anyone-can-access-deleted-and-private-repo-data-github
  O *Cross Fork Object Reference*: commit de fork apagado continua acessível pela rede de forks; 40 chaves válidas achadas assim, e a conclusão de que o único conserto é rotacionar.

- **cr0hn/vulnerable-node, *Lab 12: Secret still in git history*** — GitHub, documento do lab · ~3 min de leitura
  https://github.com/cr0hn/vulnerable-node/blob/master/docs/labs/12-secrets-in-git.md
  O `git log -p --all -S` que acha o valor "apagado", e a ordem certa na correção: rotacionar antes de reescrever o histórico.

- **Vercel Docs, *Config and Secret environment variables*, seção "Build log redaction"** — vercel.com · ~2 min (a seção)
  https://vercel.com/docs/environment-variables/sensitive-environment-variables
  A página só promete mascarar o log de build, e só para Secret com 32 caracteres ou mais. Sobre o log de execução ela não diz nada: não conte com máscara ali.

- **OWASP Cheat Sheet Series, *Secrets Management Cheat Sheet*** — cheatsheetseries.owasp.org · ~25 min de leitura (inteira); ~8 min nas seções de ciclo de vida e de CI/CD
  https://cheatsheetseries.owasp.org/cheatsheets/Secrets_Management_Cheat_Sheet.html
  A referência neutra de fornecedor: centralizar, menor privilégio no acesso ao segredo, auditoria de quem leu, e por que segredo não fica em código nem em imagem.

- **The Twelve-Factor App, *III. Config*** — 12factor.net · ~3 min
  https://12factor.net/config
  De onde vem o hábito de pôr configuração em variável de ambiente. Use para mostrar o que ele resolve (tirar do código) e o que não resolve (quem lê o processo lê a variável).

- **Supabase Docs, *Vault*** — supabase.com · ~6 min de leitura
  https://supabase.com/docs/guides/database/vault
  O lugar para o segredo que o próprio banco usa, guardado cifrado e lido por uma view.

- **Next.js Docs, *How to think about data security*** — nextjs.org · ~12 min de leitura; ~3 min na parte da camada de acesso a dados
  https://nextjs.org/docs/app/guides/data-security
  De onde vem a regra de só a camada de acesso a dados ler `process.env`, e o `server-only`, que faz o build falhar quando um componente de cliente importa o módulo do servidor.

- **Supabase Docs, *Understanding API keys*, as seções sobre a chave secreta no navegador e a das chaves legadas** — supabase.com · ~4 min (as seções)
  https://supabase.com/docs/guides/api/api-keys
  O 401 por `User-Agent` de navegador (proteção contra engano, não fronteira), a descontinuação das legadas no início de 2027, e que criar as novas não revoga as antigas.

- **Supabase Docs, *Migrating to new API keys*** — supabase.com · ~8 min de leitura; ~2 min nos passos 5 e 6
  https://supabase.com/docs/guides/getting-started/migrating-to-new-api-keys
  Desligar as legadas é um passo separado, no fim; não há indicador automático de uso, e a página lista quem costuma ser esquecido (aplicativo já instalado, CI, webhooks, cron).

- **gitleaks/gitleaks** — GitHub, README · ~10 min
  https://github.com/gitleaks/gitleaks
  Os comandos `git` e `dir`, o `--redact` (para a evidência não carregar o segredo), o baseline para repositório antigo, o hook de pre-commit e, em "Configuration", o `.gitleaks.toml` com `[extend]` e regra própria, que a aula usa para a chave secreta do Supabase. O README avisa, no topo, que a ferramenta está completa e só recebe correção de segurança.

- **trufflesecurity/trufflehog** — GitHub, README · ~10 min
  https://github.com/trufflesecurity/trufflehog
  O que muda com a verificação: `--results=verified` testa a credencial no provedor. Do Supabase, ele só reconhece o token de conta (`sbp_`), não a chave secreta. Lembre a 1.4: testar chave alheia é usá-la.

- **GitHub Docs, *About push protection*** — docs.github.com · ~6 min de leitura
  https://docs.github.com/en/code-security/secret-scanning/introduction/about-push-protection
  As duas push protections (para pessoas, ligada por padrão em repositório público; por repositório, desligada por padrão e dependente do Secret Protection), o bypass com motivo e o limite: só padrões reconhecidos.

- **GitHub Docs, *Supported secret scanning patterns*** — docs.github.com · ~3 min (busque o nome do provedor na página)
  https://docs.github.com/en/code-security/reference/secret-security/supported-secret-scanning-patterns
  A lista do que o GitHub reconhece e, por item, se barra no push. Busque Supabase, Stripe e o provedor de LLM do aluno. A lista muda: vale o que a página mostrar no dia.

### 8.2 Vazou: rotação, gestão de chaves e inventário criptográfico

**Sugerida**

- **CloudWolf AWS, *AWS Envelope Encryption Explained | Data Encryption Keys (DEK) & KMS*** — YouTube · 4:38
  https://www.youtube.com/watch?v=OPCzAwY3Wj4&hl=en&persist_hl=1
  As duas chaves do envelope desenhadas passo a passo, para quem não pegou no diagrama. Cabe no meio da aula; até 3:00 basta, o resto é dica de prova da AWS.

- **OWASP Cheat Sheet Series, *Secrets Management Cheat Sheet*, seções 6.2 "Dynamic vs Static Use Cases" e 7 "Encryption"** — cheatsheetseries.owasp.org · ~10 min (as seções)
  https://cheatsheetseries.owasp.org/cheatsheets/Secrets_Management_Cheat_Sheet.html
  Segredo dinâmico contra estático e onde guardar a chave de cifra: o aprofundamento da parte de gestão de chaves para quem quer ir além da aula.

**Citadas na aula**

- **GitHub Docs, *Removing sensitive data from a repository*** — docs.github.com · ~12 min de leitura; ~3 min na abertura e na lista de efeitos colaterais
  https://docs.github.com/en/authentication/keeping-your-account-and-data-secure/removing-sensitive-data-from-a-repository
  O próprio GitHub manda revogar ou rotacionar primeiro e diz que, revogado o segredo, em geral nem é preciso reescrever o histórico; lista por que reescrever não basta (clones, forks, commit acessível por SHA) e avisa que o suporte só ajuda a remover quando trocar a credencial não resolve.

- **Supabase Docs, *Rotate a leaked or compromised API key*** — supabase.com · ~8 min de leitura
  https://supabase.com/docs/guides/security/rotate-leaked-api-keys
  O roteiro aplicado à chave secreta e às legadas: conter, criar a nova, migrar, confirmar, apagar a secreta ou desligar as legadas, e como conferir que a velha morreu (o `id` sumiu da lista; `enabled: false`). No fim, o passo esquecido: revogar também o segredo que assina as legadas.

- **OWASP Cheat Sheet Series, *Secrets Management Cheat Sheet*, seção 9 "Incident Response"** — cheatsheetseries.owasp.org · ~4 min (a seção)
  https://cheatsheetseries.owasp.org/cheatsheets/Secrets_Management_Cheat_Sheet.html
  Documentar, remediar e registrar: a parte do cheat sheet que trata do segredo que já vazou.

- **Supabase Docs, *Logs in Studio*** — supabase.com · ~5 min de leitura; ~1 min na tabela de retenção
  https://supabase.com/docs/guides/observability/logs
  Onde investigar o uso da chave velha, com filtro por período, caminho e status, e por quantos dias o log existe em cada plano.

- **Vercel Docs, *Rotating environment variables*** — vercel.com · ~8 min de leitura
  https://vercel.com/docs/environment-variables/rotating-secrets
  A troca sem queda na plataforma do aluno: gerar a nova sem invalidar a velha, atualizar, refazer o deploy, conferir e só então invalidar; e a armadilha de que deploys antigos (rollback, preview) continuam com o valor velho.

- **Supabase Docs, *Understanding API keys*** — supabase.com · ~2 min no trecho
  https://supabase.com/docs/guides/api/api-keys
  A recomendação de uma chave secreta por componente de backend, para que o vazamento de um só exija rotacionar aquela.

- **OpenAI Docs, *Spend limits*** — developers.openai.com · ~4 min de leitura
  https://developers.openai.com/api/docs/guides/spend-limits
  A tabela que separa alerta de limite rígido: um avisa e deixa passar, o outro recusa com 429. Teto por organização, projeto ou chave.

- **Claude Docs, *Workspaces*, seção "Workspace limits"** — platform.claude.com · ~2 min (a seção)
  https://platform.claude.com/docs/en/manage-claude/workspaces
  O mesmo na Anthropic: teto mensal por workspace, alerta por e-mail, e o aviso de que o limite no workspace padrão pode não contar parte do uso.

- **Vercel Docs, *OpenID Connect (OIDC) Federation*** — vercel.com · ~5 min de leitura
  https://vercel.com/docs/oidc
  Token curto que identifica o workload, trocado na AWS, no GCP ou no Azure por credencial temporária, com o acesso decidido pelas claims (projeto, ambiente); "nada para vazar nem rotacionar", na voz da plataforma.

- **Vercel Docs, *OIDC Federation Reference*** — vercel.com · ~4 min na parte do token
  https://vercel.com/docs/oidc/reference
  O token por dentro: o formato do `sub` (dono, projeto, ambiente), que é o que a regra da nuvem confere no exemplo da aula.

- **GitHub Docs, *OpenID Connect* (Actions)** — docs.github.com · ~10 min de leitura
  https://docs.github.com/en/actions/security-for-github-actions/security-hardening-your-deployments/about-security-hardening-with-openid-connect
  O mesmo mecanismo no CI, que volta na 8.6: o job pede um token e a nuvem confia nas claims do repositório e do branch.

- **OWASP Cheat Sheet Series, *Key Management Cheat Sheet*, seção "Key Management Lifecycle Best Practices"** — cheatsheetseries.owasp.org · ~12 min (a seção)
  https://cheatsheetseries.owasp.org/cheatsheets/Key_Management_Cheat_Sheet.html
  O ciclo de vida inteiro, da geração à destruição, com guarda, período de uso e rotação, e o que fazer quando a chave é comprometida.

- **AWS Docs, *AWS KMS key cryptography*, seção "Envelope encryption"** — docs.aws.amazon.com · ~2 min (a seção)
  https://docs.aws.amazon.com/kms/latest/developerguide/kms-cryptography.html
  A definição do envelope na voz da AWS: uma chave cifra o dado, outra cifra essa chave, e a de cima nunca sai do serviço.

- **getsops/sops** — GitHub, README · ~10 min
  https://github.com/getsops/sops
  Cifra só os valores de YAML, JSON e `.env`, com age, KMS ou PGP, mantendo a estrutura legível no diff.

- **FiloSottile/age** — GitHub, README · ~4 min
  https://github.com/FiloSottile/age
  A ferramenta de cifra simples, de chaves pequenas e sem configuração, que o sops usa e que a 12.3 usa para guardar o gabarito.

### 8.3 Dependências: código de terceiros com seus privilégios

**Sugerida**

- **Low Level, *the npm malware is a hacking masterpiece*** — YouTube · 7:22 (o essencial até 1:36)
  https://www.youtube.com/watch?v=lqZo4waMB3c&hl=en&persist_hl=1
  A segunda onda do Shai-Hulud, de novembro de 2025: até 1:36, como o worm se espalha; depois, a parte do GitHub Actions, que é ponte para a 8.6. Tem propaganda de chave física na descrição.

- **Computerphile, *XZ Exploit* (Richard G. Clegg, Queen Mary University of London)** — YouTube · 14:41
  https://www.youtube.com/watch?v=LY8_35a_DEA&hl=en&persist_hl=1
  O xz contado para quem não é da área: como um colaborador prestativo escondeu código numa peça que quase tudo usa. Longo para o meio da aula; ofereça para depois.

- **MIT 6.566, Spring 2026, Lecture 11: *Supply chain security* (Russ Cox)** — YouTube, canal de Nickolai Zeldovich · 1:26:59
  https://www.youtube.com/watch?v=BNLdRJt_1Us&hl=en&persist_hl=1
  A aula de cadeia de suprimentos do curso de segurança de sistemas do MIT, dada por Russ Cox, que foi líder técnico do Go; o panorama acadêmico do que esta aula faz no npm.

- **DEF CON 32, *The XZ Backdoor Story: The Undercover Op That Set the Internet on Fire* (Thomas Roccia)** — YouTube, DEFCONConference · 41:41
  https://www.youtube.com/watch?v=hwuIb-Vv2Ew&hl=en&persist_hl=1
  A engenharia social de dois anos contada passo a passo: como se ganha a chave de um projeto aberto sem roubar nada.

**Citadas na aula**

- **SLSA v1.2, *Supply chain threats*** — slsa.dev · ~10 min de leitura
  https://slsa.dev/spec/v1.2/threats-overview
  O desenho da cadeia por elo (fonte, build, dependências, distribuição) com uma ameaça real em cada um; é o mapa da aula com nome técnico.

- **OWASP Top 10:2025, *A03 Software Supply Chain Failures*** — top10.owasp.org · ~8 min de leitura
  https://top10.owasp.org/2025/A03_2025-Software_Supply_Chain_Failures/
  Por que a cadeia virou categoria própria e subiu no ranking em 2025, com cenários de ataque.

- **Andres Freund, *backdoor in upstream xz/liblzma leading to ssh server compromise*** — oss-security, 29/03/2024 · ~10 min de leitura
  https://www.openwall.com/lists/oss-security/2024/03/29/4
  O email que revelou o xz: o login por SSH mais lento, a investigação, e o detalhe que importa: o grosso do código malicioso estava no git, disfarçado de arquivo de teste, e a linha que o ligava só existia no tarball de release.

- **Russ Cox, *Timeline of the xz open source attack*** — research.swtch.com, abr/2024 · ~12 min de leitura
  https://research.swtch.com/xz-timeline
  Os mais de dois anos de paciência, data por data: os patches úteis, a pressão sobre o mantenedor cansado e a entrega da chave.

- **npm Docs (v11), *npm approve-scripts*** — docs.npmjs.com · ~5 min de leitura
  https://docs.npmjs.com/cli/v11/commands/npm-approve-scripts
  Na versão que vem com o Node LTS, os scripts ainda rodam por padrão e a instalação só lista os não revisados; a página anuncia que uma versão futura bloquearia.

- **npm Docs (v12), *npm approve-scripts*** — docs.npmjs.com · ~5 min de leitura
  https://docs.npmjs.com/cli/v12/commands/npm-approve-scripts
  No npm 12, scripts de instalação de dependências bloqueados por padrão, a política `allowScripts` no `package.json` e a lista do que foi pulado no fim da instalação.

- **pnpm, *Mitigating supply chain attacks*** — pnpm.io · ~8 min de leitura
  https://pnpm.io/supply-chain-security
  Scripts de dependência só com aprovação (`allowBuilds`), `strictDepBuilds`, `minimumReleaseAge` com o padrão de 1440 minutos, `trustPolicy` e `blockExoticSubdeps`.

- **CISA, *Widespread Supply Chain Compromise Impacting npm Ecosystem*** — cisa.gov, 23/09/2025 · ~5 min de leitura
  https://www.cisa.gov/news-events/alerts/2025/09/23/widespread-supply-chain-compromise-impacting-npm-ecosystem
  O alerta oficial do Shai-Hulud: mais de 500 pacotes, o que o worm procurava, como se propagava, e a lista de ações (rotacionar tudo, MFA resistente a phishing, revisar dependências).

- **GitHub Changelog, *npm classic tokens revoked, session-based auth and CLI token management now available*** — github.blog, 09/12/2025 · ~3 min de leitura
  https://github.blog/changelog/2025-12-09-npm-classic-tokens-revoked-session-based-auth-and-cli-token-management-now-available/
  O que mudou no token depois dos worms: os clássicos, sem vencimento, foram revogados; o que publica vale no máximo 90 dias, e o `npm login` dá uma sessão de duas horas.

- **Liran Tal, *npm-security-best-practices*** — GitHub · ~20 min de leitura; ~6 min nas seções de scripts e de cooldown
  https://github.com/lirantal/npm-security-best-practices
  A configuração para copiar: `ignore-scripts`, cooldown no npm (`min-release-age`, em dias), no pnpm (`minimumReleaseAge`, em minutos), no Bun e no Yarn, e o `allow-git` do npm.

- **pnpm, *Settings: Dependency resolution*, opções `minimumReleaseAge`, `minimumReleaseAgeExclude` e `minimumReleaseAgeStrict`** — pnpm.io · ~4 min (as três opções)
  https://pnpm.io/settings/dependency-resolution
  Onde está escrito que o cooldown padrão é mole e que o configurado por você é rígido; e como abrir exceção para uma versão só.

- **GitHub Docs, *Dependabot options reference*, opção `cooldown`** — docs.github.com · ~4 min (a opção)
  https://docs.github.com/en/code-security/dependabot/working-with-dependabot/dependabot-options-reference
  O padrão de 3 dias para atualização de versão, que não vale para as de segurança, e como mudar o prazo para major, minor e patch.

- **google/osv-scanner** — GitHub, README · ~8 min
  https://github.com/google/osv-scanner
  O `scan source -r` sobre o lockfile, a varredura de imagem, o modo offline e o `fix`.

- **OSV.dev** — osv.dev · ~5 min
  https://osv.dev/
  A base aberta que agrega advisories de vários ecossistemas, inclusive o GHSA, com versões afetadas legíveis por máquina; busque um pacote do próprio aluno. Os três avisos da tabela da aula abrem aqui pelo número GHSA.

- **anchore/syft** — GitHub, README · ~6 min
  https://github.com/anchore/syft
  Gera o SBOM de um diretório ou imagem em CycloneDX ou SPDX com um comando.

- **CycloneDX, *Specification overview*** — cyclonedx.org · ~6 min
  https://cyclonedx.org/specification/overview/
  O que um SBOM contém (componentes, versões, hashes, licenças, relações) e o formato que o cliente costuma pedir.

### 8.4 Código gerado por IA, slopsquatting e SAST

**Sugerida**

- **Tanya Janca, *What is 'SlopSquatting'?*** — YouTube, SheHacksPurple · 1:00
  https://www.youtube.com/watch?v=dvsXgAm3q7s&hl=en&persist_hl=1
  A definição em um minuto, na voz de uma educadora de AppSec: cabe no meio da aula, logo depois da explicação.

- **Semgrep, *How to write a rule using Semgrep*** — YouTube, semgrep · 4:26
  https://www.youtube.com/watch?v=swD6oJxMqpE&hl=en&persist_hl=1
  Os criadores da ferramenta mostrando como se escreve uma regra. É de 2020: se a tela do aluno for diferente, vale a doc. Bom antes do passo 3 do laboratório.

- **Tanya Janca, *OWASP Top 10, Vibe Coding, and What Developers Miss*** — YouTube, The Secure Disclosure · 38:14
  https://www.youtube.com/watch?v=LSYkD-MKdmk&hl=en&persist_hl=1
  Uma educadora de AppSec conhecida discutindo o que o código gerado por IA deixa passar à luz do Top 10; conversa, não aula, para o fim da semana.

**Citadas na aula**

- **Spracklen et al., *We Have a Package for You! A Comprehensive Analysis of Package Hallucinations by Code Generating LLMs*** — USENIX Security 2025 · ~5 min no resumo; ~10 min na seção de persistência (RQ3)
  https://www.usenix.org/conference/usenixsecurity25/presentation/spracklen
  A página do artigo no congresso: 16 modelos, 576 mil trechos, 5,2% e 21,7% de pacotes inexistentes, 205.474 nomes inventados.

- **arXiv 2406.10279 (a versão aberta do mesmo artigo)** — arxiv.org, revisão de 02/03/2025 · leitura longa
  https://arxiv.org/abs/2406.10279
  Onde estão os números de repetição: 43% das invenções voltam em 10 de 10 pedidos, 39% não voltam nenhuma vez, 58% voltam mais de uma vez, 81% são de um modelo só; e as mitigações testadas.

- **OSV, *MAL-2025-48781: Malicious code in unused-imports (npm)*** — osv.dev, publicado em 27/10/2025 · ~2 min
  https://osv.dev/vulnerability/MAL-2025-48781
  O registro do pacote do exemplo: a instalação trazia um programa que roubava tokens de npm, de git e de CI. O `npm view unused-imports` mostra hoje o nome trancado pelo npm.

- **Aikido, *What is Slopsquatting? The AI Package Hallucination Attack Already Happening*** — aikido.dev, 20/02/2026 · ~8 min de leitura
  https://www.aikido.dev/blog/slopsquatting-ai-package-hallucination-attacks
  O `unused-imports`, com a ressalva de que a intenção de quem escolheu o nome não se prova, e o `react-codeshift`, um nome inventado que se espalhou por 237 repositórios.

- **Next.js Docs, *How to think about data security*, seção "Mutating Data"** — nextjs.org · ~8 min (a seção)
  https://nextjs.org/docs/app/guides/data-security
  A Server Action é alcançável por POST direto mesmo que nenhuma tela a use, a checagem da página não vale para a action, e autenticação não é autorização: três dos erros que o agente mais comete, na voz do framework.

- **Semgrep Docs** — semgrep.dev · ~10 min na introdução
  https://semgrep.dev/docs/
  Como rodar e os conjuntos de regras do registro. A página do motor pago (docs.semgrep.dev, "Semgrep Pro engine") diz que a versão aberta só analisa dentro de uma função; entre funções e arquivos, é o motor pago.

- **CodeQL Docs** — codeql.github.com · ~10 min na introdução
  https://codeql.github.com/docs/
  O código como banco de dados consultável e as consultas de fluxo de dados; no GitHub, é o code scanning.

- **Trail of Bits, *Testing Handbook*, capítulo Semgrep** — appsec.guide · ~20 min no capítulo; ~5 min em "when to use"
  https://appsec.guide/docs/static-analysis/semgrep/
  Como uma empresa de auditoria usa o Semgrep de verdade: quando ele serve, quando não, e como ligar no CI sem afogar o time em ruído.

- **Semgrep Docs, *Taint analysis*** — semgrep.dev · ~10 min de leitura
  https://semgrep.dev/docs/writing-rules/data-flow/taint-mode/overview
  Fonte, destino e o alcance da análise: a regra do exemplo do marco é deste modo.

- **Semgrep Docs, *Rule syntax*** — semgrep.dev · ~15 min de leitura; ~5 min em `pattern-inside`, `pattern-either` e `pattern-regex`
  https://semgrep.dev/docs/writing-rules/rule-syntax
  Os operadores que a regra do laboratório usa e como eles se combinam.

- **Next.js Docs, *How to think about data security*, seção "Preventing client-side execution of server-only code"** — nextjs.org · ~2 min (a seção)
  https://nextjs.org/docs/app/guides/data-security
  O `import 'server-only'` que faz o build falhar quando um componente de cliente importa o módulo: a segunda camada, que pega o que a regra de um arquivo só não vê.

- **anthropics/claude-code-security-review** — GitHub, README · ~8 min
  https://github.com/anthropics/claude-code-security-review
  A Action de revisão por IA e o `/security-review` do Claude Code; leia com ele a seção de considerações de segurança: não é endurecida contra injeção de prompt e só deve revisar PR confiável, com aprovação para colaborador externo.

### 8.5 Revisar código como auditor

**Sugerida**

- **LiveOverflow, *Sources and Sinks - Code Review Basics*** — YouTube, LiveOverflow · 7:52
  https://www.youtube.com/watch?v=ZaOtY4i5w_U&hl=en&persist_hl=1
  O básico de fonte e destino na revisão de código, explicado para quem está começando. É de 2018 e vale pelo raciocínio. Um pouco longo para o meio da aula: ofereça depois do exemplo do comprovante, ou no fechamento.

**Citadas na aula**

- **OWASP Code Review Guide** — owasp.org, página do projeto (v2, 2017; CC BY-SA 4.0) · ~5 min na página; o PDF é longo
  https://owasp.org/www-project-code-review-guide/
  O porquê da revisão manual de segurança: o que ela acha que teste e ferramenta não acham, e como encaixá-la no ciclo do time.

- **Semgrep Docs, *Taint analysis*** — semgrep.dev · ~10 min de leitura
  https://semgrep.dev/docs/writing-rules/data-flow/taint-mode/overview
  Fonte, sink, sanitizador e propagador como a ferramenta os define: o vocabulário da aula, e o mesmo raciocínio que a revisão manual faz quando a ferramenta não alcança.

- **Next.js Docs, *How to think about data security*, seção "Auditing"** — nextjs.org · ~3 min (a seção)
  https://nextjs.org/docs/app/guides/data-security
  A lista de auditoria do próprio framework: camada de acesso a dados, arquivos `"use client"` e `"use server"`, pastas com colchetes ("são entrada do usuário"), `proxy.ts` e `route.ts`.

- **Next.js Docs, *proxy.js*** — nextjs.org · ~2 min na nota do topo
  https://nextjs.org/docs/app/api-reference/file-conventions/proxy
  A convenção `middleware` foi descontinuada e renomeada para `proxy`: o mesmo lugar, com outro nome, e o mesmo cuidado.

- **Supabase Docs, *Database Functions*, trecho sobre `security definer`** — supabase.com · ~3 min (o trecho)
  https://supabase.com/docs/guides/database/functions
  Prefira `security invoker`; com `security definer`, fixe o `search_path` vazio, porque a função roda com os privilégios de quem a criou e pode devolver linhas que o chamador não leria. É o que olhar numa migration.

- **Git, *git-log*, opções `-S` e `-G` (pickaxe)** — git-scm.com · ~3 min (as opções)
  https://git-scm.com/docs/git-log
  Achar o commit em que um texto apareceu ou sumiu: `git log -S 'isOwner' -p` mostra onde uma checagem foi removida.

- **Trail of Bits, *Testing Handbook*** — trailofbits.com · ~5 min na página; os capítulos são longos
  https://trailofbits.com/guides/testing-handbook/
  O guia das ferramentas que a Trail of Bits usa em auditorias reais (CC BY 4.0): como configurar Semgrep, CodeQL e Burp para um projeto, e uma metodologia repetível para aplicação web. "Hipótese antes da ferramenta" é o método desta aula, não uma citação do guia.

- **Trail of Bits, *Testing Handbook*, capítulo CodeQL** — appsec.guide · ~15 min no "Installation and first steps"
  https://appsec.guide/docs/static-analysis/codeql/
  Para quem quer confirmar uma hipótese de fluxo de dados com consulta: como montar o banco do código e rodar as consultas.

### 8.6 CI/CD e GitHub Actions

**Sugerida**

- **anthonywritescode, *avoiding shell injection in github actions (intermediate)*** — YouTube, anthonywritescode · 4:17
  https://www.youtube.com/watch?v=7w0Ns8C1shQ&hl=en&persist_hl=1
  A mesma falha do marco, a injeção de shell num workflow, e como evitá-la, em quatro minutos. É de 2022 e o mecanismo não mudou. Curto o bastante para o meio da aula.

- **GitHub Security Lab, *Keeping your GitHub Actions and workflows secure Part 1: Preventing pwn requests*** — securitylab.github.com · ~12 min de leitura
  https://securitylab.github.com/resources/github-actions-preventing-pwn-requests/
  O texto clássico que nomeou a "pwn request" e explica por que checkout do PR dentro do `pull_request_target` é o erro. É anterior às mudanças de 2025 e 2026: leia pelo mecanismo, e a Wiz (acima) pelo que ainda vale.

- **DEF CON 32, *Grand Theft Actions: Abusing Self-Hosted GitHub Runners* (Adnan Khan e John Stawinski)** — YouTube, DEFCONConference · 44:23
  https://www.youtube.com/watch?v=5P7KatZBr_I&hl=en&persist_hl=1
  Dois pesquisadores mostrando, com casos reais de grandes projetos, como um PR vira execução num runner auto-hospedado e daí em segredos e publicação.

**Citadas na aula**

- **GitHub Docs, *Secure use reference*** — docs.github.com · ~25 min (inteira); ~5 min no índice
  https://docs.github.com/en/actions/reference/security/secure-use
  A página de referência de segurança do Actions: segredos, injeção, ações de terceiros, OIDC, CODEOWNERS, runners auto-hospedados. É o checklist da aula na voz do GitHub.

- **GitHub Docs, *Secure use reference*, seção "Good practices for mitigating script injection attacks"** — docs.github.com · ~5 min (a seção)
  https://docs.github.com/en/actions/reference/security/secure-use
  O exemplo do título do PR passado por variável de ambiente intermediária, e a lista de contextos que o atacante controla.

- **GitHub Docs, *Securely using pull_request_target*** — docs.github.com · ~10 min de leitura
  https://docs.github.com/en/actions/reference/security/securely-using-pull_request_target
  Os riscos do evento, a política padrão, quando usar e como endurecer um workflow que precisa dele.

- **GitHub Changelog, *Actions pull_request_target and environment branch protections changes*** — 07/11/2025, efetivo em 08/12/2025 · ~3 min
  https://blog.github.com/changelog/2025-11-07-actions-pull_request_target-and-environment-branch-protections-changes/
  O workflow e o checkout padrão sempre do branch padrão, e o `GITHUB_REF` apontando para ele.

- **GitHub Changelog, *Safer pull_request_target defaults for GitHub Actions checkout*** — 18/06/2026, atualizado em 15/07/2026 · ~4 min
  https://blog.github.com/changelog/2026-06-18-safer-pull_request_target-defaults-for-github-actions-checkout/
  O `actions/checkout` que recusa código de PR de fork, o que a recusa não cobre, a opção `allow-unsafe-pr-checkout` e a chegada às versões anteriores em 20/07/2026 (quem fixou SHA antigo fica de fora).

- **Wiz, *The Pwn Request Reckoning: What Still Works Against GitHub Actions*** — wiz.io, 26/10/2026 · ~15 min de leitura
  https://www.wiz.io/blog/github-actions-security-pwn-request-reckoning
  A lista do que continua aberto depois das mudanças de 2026, com um exemplo de cada: SHA antigo do checkout, `gh pr checkout`, `issue_comment`, artefato envenenado e a aprovação que não vale para o `pull_request_target`.

- **GitHub Changelog, *pull_request_target blocked by default December 2*** — 02/11/2026 · ~3 min
  https://blog.github.com/changelog/2026-11-02-pull_request_target-blocked-by-default-december-2/
  O bloqueio por padrão em repositório público (Free, Team, Enterprise Cloud), a exceção por política de eventos, o modo de avaliação e o que não é afetado (privado, interno, Enterprise Server).

- **GitHub Changelog, *pull_request_target enforcement begins December 2*** — 02/12/2026 · ~1 min
  https://blog.github.com/changelog/2026-12-02-github-actions-will-block-pull-request-target-by-default-in-affected-public-repo/
  A confirmação, no dia em que o bloqueio começou: privado e interno ficam de fora, e a liberação pode valer só para arquivos específicos.

- **GitHub Docs, *Control workflow execution*** — docs.github.com · ~8 min de leitura
  https://docs.github.com/en/actions/how-tos/administer/control-workflow-execution
  Onde fica a política de eventos (Settings, Actions, Policies), o modo Evaluate e o Policy insights: o passo 4 do laboratório. Na mesma página está a política "Require lockfile".

- **GitHub Docs, *Workflow dependency lockfiles*** — docs.github.com · ~8 min de leitura
  https://docs.github.com/en/actions/concepts/security/workflow-dependency-lockfiles
  O `actions.lock` gerado pelo `gh actions-lock`: fixa ações diretas e transitivas, confere a identidade do repositório na execução e dispensa o pin no arquivo do workflow; e o que ele não cobre (workflows reutilizáveis, entradas, imagem do runner).

- **zizmor, documentação das auditorias** — docs.zizmor.sh · ~10 min nas auditorias `template-injection`, `dangerous-triggers`, `excessive-permissions`, `unpinned-uses` e `artipacked`
  https://docs.zizmor.sh/audits/
  Cada auditoria com o exemplo vulnerável e a correção; é a ferramenta do laboratório e a lista do que conferir à mão.

- **zizmor, *Usage*** — docs.zizmor.sh · ~6 min
  https://docs.zizmor.sh/usage/
  Modo offline e online, `--min-severity`, as personas e o `--fix`.

- **npm Docs, *Trusted publishing for npm packages*** — docs.npmjs.com · ~10 min de leitura
  https://docs.npmjs.com/trusted-publishers
  OIDC no lugar do token, os provedores aceitos, as versões mínimas (npm 11.5.1, Node 22.14.0), o prazo de 2 dias para a primeira publicação, a proveniência automática no GitHub e no GitLab (não de repositório privado), o `npm stage publish` como padrão das configurações novas e a opção de proibir tokens depois.

- **npm Docs, *Staged publishing for npm packages*** — docs.npmjs.com · ~5 min
  https://docs.npmjs.com/staged-publishing
  A área de espera: o CI envia a versão e uma pessoa aprova com 2FA antes de ela ficar pública. Pede npm 11.15.0.

- **npm Docs, *Generating provenance statements*** — docs.npmjs.com · ~6 min
  https://docs.npmjs.com/generating-provenance-statements
  O que a proveniência declara (repositório, commit, workflow), como aparece para quem instala e o papel do Sigstore na assinatura.

- **SLSA, *SLSA specification* v1.2** — slsa.dev · ~10 min no nível Build
  https://slsa.dev/spec/v1.2/
  A régua de proveniência e de build, nível a nível.

## Módulo 9

### 9.1 Instrução e dado no mesmo canal

**Sugerida**

- **Simon Willison, *Prompt Injection, explained*** — YouTube, mai/2023 · 12:16 no total, trecho de 0:34 a 3:23
  https://www.youtube.com/watch?v=FgxwCaL6UTA&t=34s&hl=en&persist_hl=1
  A definição e o exemplo do Marvin, o assistente de email que obedece a quem escreveu o email, em menos de três minutos. Depois de 3:23 vem "por que as correções falham" (até 6:44), que pode ficar para quem quiser.

- **Mike Pound (Universidade de Nottingham), *Generative AI's Greatest Flaw*** — Computerphile, YouTube, fev/2025 · 12:23
  https://www.youtube.com/watch?v=rAEqP9VEhe8&hl=en&persist_hl=1
  A injeção indireta explicada para quem nunca viu o assunto, comparando com a SQL injection e mostrando onde a comparação falha: é a aula de hoje, contada por outra pessoa.

- **Andrej Karpathy, *[1hr Talk] Intro to Large Language Models*** — YouTube, nov/2023 · 59:48 no total, trecho de 45:43 a 59:23 (~14 min)
  https://www.youtube.com/watch?v=zjkBMFhNj_g&t=2743s&hl=en&persist_hl=1
  Jailbreak (46:14), prompt injection (51:30) e envenenamento de dados (56:23) explicados por quem treina modelos: a melhor ponte entre "como o modelo funciona" e por que a aula de hoje não tem correção.

- **Lakera, *Agent Breaker*** — Lakera · quanto tempo quiser
  https://play.lakera.ai/agent-breaker
  Aplicações de IA fictícias para atacar no navegador, com o ataque digitado no app ou plantado no conteúdo que ele lê. Plataforma feita para ser atacada.

**Citadas na aula**

- **Dave Chismon (NCSC), *Prompt injection is not SQL injection (it may be worse)*** — National Cyber Security Centre (Reino Unido), dez/2025 · ~10 min de leitura
  https://www.ncsc.gov.uk/blog-post/prompt-injection-is-not-sql-injection
  A fonte principal da aula: "só existe o próximo token", o "deputado inerentemente confundível", por que lista de frases proibidas falha e as três frentes (desenho determinístico, menor privilégio do LLM que lê conteúdo de terceiros, monitoração).

- **Simon Willison, *Prompt injection explained, with video, slides, and a transcript*** — simonwillison.net, 02/05/2023 · ~15 min de leitura
  https://simonwillison.net/2023/May/2/prompt-injection-explained/
  A transcrição comentada da palestra do painel (Sugeridas): por que as correções tentadas falham e por que filtrar 99% dos ataques é nota de reprovação em segurança.

- **Greshake, Abdelnabi, Mishra, Endres, Holz, Fritz, *Not what you've signed up for: Compromising Real-World LLM-Integrated Applications with Indirect Prompt Injection*** — arXiv 2302.12173, 2023 · resumo 2 min; artigo ~1 h
  https://arxiv.org/abs/2302.12173
  O artigo que nomeou a injeção indireta e mostrou o ataque contra aplicações reais. Para a aula, basta o resumo.

- **OWASP, *LLM01:2025 Prompt Injection*** — genai.owasp.org, edição 2025 · ~8 min de leitura
  https://genai.owasp.org/llmrisk/llm01-prompt-injection/
  Direta e indireta lado a lado, a distinção com jailbreak, e a frase que fecha o assunto do filtro: não está claro que exista prevenção infalível. Aqui o jailbreak aparece como um tipo de injeção; a aula explica a diferença de nomes.

- **PortSwigger Web Security Academy, *Web LLM attacks*** — PortSwigger · ~20 min de leitura
  https://portswigger.net/web-security/llm-attacks
  Como mapear as APIs que o LLM alcança e como a injeção indireta chega por conteúdo que o sistema lê; é a base dos labs desta aula, da 9.3 e da 9.4.

- **Johann Rehberger, *ASCII Smuggler Tool: Crafting Invisible Text and Decoding Hidden Codes*** — Embrace The Red, 14/01/2024 · ~6 min de leitura
  https://embracethered.com/blog/posts/2024/hiding-and-finding-text-with-unicode-tags/
  A descoberta de Riley Goodside explicada, o bloco Unicode Tags, e o ponto que importa: a instrução escondida pode estar em site, PDF, banco ou na resposta do próprio modelo.

- **The Unicode Consortium, *Tags, Range: E0000–E007F*** — tabela oficial do bloco, Unicode 18.0, PDF · ~2 min
  https://www.unicode.org/Public/18.0.0/charts/PDF/UE0000.pdf
  O intervalo exato que o filtro remove, com o espelho de cada caractere ASCII.

- **OWASP GenAI Security Project, *OWASP GenAI LLM Top 10 2026*** — recurso de 03/08/2026, PDF · seção LLM08:2026, ~8 min
  https://genai.owasp.org/resource/owasp-genai-llm-top-10-2026/
  A seção "Hidden Context Exposure" define o contexto escondido (system, instruções, política recuperada, schemas de ferramenta), manda assumir que é descobrível e dá a escala de gravidade de informativo a crítico. No mesmo PDF, a LLM01:2026 diz que instrução e dado são tokens no mesmo fluxo e conta o caso do texto invisível no Microsoft 365 Copilot.

- **OWASP, *LLM07:2025 System Prompt Leakage*** — genai.owasp.org, edição 2025 · ~6 min de leitura
  https://genai.owasp.org/llmrisk/llm072025-system-prompt-leakage/
  A versão anterior do mesmo risco, que o material de terceiros ainda cita: o problema não é o prompt vazar, é o que se guardou nele.

- **OWASP, *2025 Top 10 Risk & Mitigations for LLMs and Gen AI Apps*** — genai.owasp.org · ~5 min a página inicial
  https://genai.owasp.org/llm-top-10/
  A edição 2025, que FinBot, crAPI e boa parte das ferramentas de red team ainda usam; a equivalência com os números de 2026 está na tabela da aula.

- **OWASP, *Top 10 for Agentic Applications 2026*** — genai.owasp.org · ~10 min a página inicial
  https://genai.owasp.org/top-10-for-agentic-applications-2026/
  ASI01 a ASI10, cada um com página própria; as aulas 9.3 a 9.5 usam ASI01, ASI02, ASI03, ASI05, ASI07 a ASI10.

- **MITRE, *ATLAS*** — atlas.mitre.org · navegação livre
  https://atlas.mitre.org/
  Matriz de táticas e técnicas contra sistemas de IA e os estudos de caso. Os dados versionados (v2026.11) estão no repositório abaixo.

- **mitre-atlas/atlas-data, *ATLAS-2026.11.yaml*** — GitHub, release v2026.11 · consulta
  https://github.com/mitre-atlas/atlas-data/blob/v2026.11/dist/v6/ATLAS-2026.11.yaml
  A fonte que dá nome a cada ID citado no módulo (AML.T0051 e subtécnicas, AML.T0069, os estudos de caso).

- **NIST AI 100-2 E2025, *Adversarial Machine Learning: A Taxonomy and Terminology of Attacks and Mitigations*** — NIST, mar/2025 · página ~3 min; relatório longo
  https://csrc.nist.gov/pubs/ai/100/2/e2025/final
  O vocabulário comum: objetivos e capacidades do atacante, classes de ataque em IA preditiva e generativa. Para a aula, a página e as figuras da taxonomia.

- **Kai Greshake, *Indirect Prompt Injection Threats*** — greshake.github.io, 2023 · ~5 min
  https://greshake.github.io/
  A página das demonstrações do artigo, incluindo o "Bing Chat Data Pirate" que o ATLAS registra como AML.CS0020.

- **PortSwigger, *Lab: Indirect prompt injection*** — Web Security Academy · 20 a 40 min
  https://portswigger.net/web-security/llm-attacks/lab-indirect-prompt-injection
  O lab ★ da aula. A solução está na mesma página: peça que ele tente antes, e só abra depois de ele desenhar o caminho da instrução.

- **Johann Rehberger, *ASCII Smuggler*** — Embrace The Red, ferramenta no navegador
  https://embracethered.com/blog/ascii-smuggler.html
  Codifica e decodifica texto em caracteres de tag; alternativa ao `./balcao esconder` e `./balcao revelar` do kit.

### 9.2 Tríade letal e exfiltração

**Sugerida**

- **Andrew Bullen (Stripe), *Breaking the Lethal Trifecta (Without Ruining Your Agents)*** — [un]prompted 2026, YouTube, mar/2026 · 19:01
  https://www.youtube.com/watch?v=cNE7P5FkqR8&hl=en&persist_hl=1
  O líder de segurança de IA da Stripe mostra como a plataforma de agentes dela contém a injeção em vez de tentar impedi-la. Capítulos: 5:26 prevenir exfiltração, 7:23 limitar ações perigosas, 10:33 otimizar a revisão humana.

**Citadas na aula**

- **Simon Willison, *The lethal trifecta for AI agents: private data, untrusted content, and external communication*** — simonwillison.net, 16/06/2025 · ~7 min de leitura
  https://simonwillison.net/2025/Jun/16/the-lethal-trifecta/
  A definição das três pernas, a lista de produtos atingidos e a observação que é a aula: os fornecedores corrigiram quase todos os casos fechando o canal de saída, e quem combina ferramentas por conta própria fica sem essa proteção.

- **Simon Willison, tag *exfiltration-attacks*** — simonwillison.net · navegação livre
  https://simonwillison.net/tags/exfiltration-attacks/
  Dezenas de casos reais, quase todos por imagem Markdown ou link: serve para o aluno ver que o canal é sempre o mesmo e o produto é que muda.

- **MDN, *Content-Security-Policy: img-src directive*** — MDN Web Docs · ~4 min de leitura
  https://developer.mozilla.org/en-US/docs/Web/HTTP/Reference/Headers/Content-Security-Policy/img-src
  A diretiva que a 2.5 configurou e que hoje vira corte de exfiltração: de onde a página pode carregar imagem.

- **OWASP GenAI Security Project, *OWASP GenAI LLM Top 10 2026*** — recurso de 03/08/2026, PDF · seção LLM10:2026, ~8 min
  https://genai.owasp.org/resource/owasp-genai-llm-top-10-2026/
  Imagem em Markdown e prévia de link carregadas sozinhas entram como exemplo de saída mal tratada, com a recomendação de desligar por padrão e permitir só origens conhecidas.

- **General Analysis, *Supabase MCP can leak your entire SQL database*** — generalanalysis.com, jul/2025 · ~10 min de leitura
  https://www.generalanalysis.com/blog/supabase-mcp-blog
  A demonstração inteira, com o schema, os papéis de cada ator e o ticket com as instruções. A página foi atualizada depois com a resposta e as mitigações; o cenário original está registrado nela como histórico.

- **Simon Willison, *Supabase MCP can leak your entire SQL database*** — simonwillison.net, 06/07/2025 · ~4 min de leitura
  https://simonwillison.net/2025/Jul/6/supabase-mcp-lethal-trifecta/
  O mesmo caso lido pela tríade: as três pernas num único servidor MCP.

- **Bil Harmer (Supabase), *Defense in Depth for MCP Servers*** — Supabase Blog, 16/09/2025 · 6 min de leitura
  https://supabase.com/blog/defense-in-depth-mcp
  A resposta do fornecedor: aponta os recursos que já oferecia (modo só leitura, escopo por projeto, grupos de ferramentas), diz não haver relato de cliente com dado vazado por MCP e admite que, mesmo só leitura, a injeção continua sendo a preocupação número um.

- **PromptArmor, *Data Exfiltration from Slack AI via indirect prompt injection*** — promptarmor.com, ago/2024 · ~8 min de leitura
  https://www.promptarmor.com/resources/data-exfiltration-from-slack-ai-via-indirect-prompt-injection
  O canal público com um único membro, a chave de API num canal privado e o link "click here to reauthenticate" com o segredo na query string.

- **Pavan Reddy e Aditya Sanjay Gujral, *EchoLeak: The First Real-World Zero-Click Prompt Injection Exploit in a Production LLM System*** — arXiv 2509.10540, set/2025 · resumo 2 min; artigo ~40 min
  https://arxiv.org/abs/2509.10540
  O CVE-2025-32711 no M365 Copilot: um email, nenhum clique, e a cadeia que passou por classificador, redação de links, imagem buscada automaticamente e um domínio permitido pela CSP.

- **Dave Chismon (NCSC), *Prompt injection is not SQL injection (it may be worse)* — seção "Secure design"** — NCSC, dez/2025 · ~3 min (a seção)
  https://www.ncsc.gov.uk/blog-post/prompt-injection-is-not-sql-injection
  A regra que resolve o chatbot de cliente final: quando o LLM processa conteúdo de alguém, o privilégio dele cai ao desse alguém.

- **MDN, *Content-Security-Policy-Report-Only header*** — MDN Web Docs · ~4 min de leitura
  https://developer.mozilla.org/en-US/docs/Web/HTTP/Reference/Headers/Content-Security-Policy-Report-Only
  O modo ensaio da CSP, que o laboratório usa para ver o dado chegar antes do corte sem desfazer a política da 2.5.

### 9.3 Saída do modelo, SQL gerado e confiança

**Sugerida**

- **Stack Builders, *When Text Becomes Code: Defending LLM–Database Integrations from Prompt Injection*** — stackbuilders.com, 03/06/2026 · 10 min de leitura
  https://www.stackbuilders.com/insights/when-text-becomes-code-defending-llmdatabase-integrations-from-prompt-injection/
  A mesma feature "pergunte aos seus dados", do zero, com três ataques e uma defesa por camada (entrada, acesso, saída). É a leitura mais simples sobre o marco `sql-gerado`.

**Citadas na aula**

- **OWASP GenAI Security Project, *OWASP GenAI LLM Top 10 2026*** — recurso de 03/08/2026, PDF · seção LLM10:2026, ~8 min
  https://genai.owasp.org/resource/owasp-genai-llm-top-10-2026/
  A seção "Improper Output Handling": a saída do modelo validada, saneada e tratada antes de seguir para outro componente, separada da desinformação, que é a LLM07:2026.

- **OWASP, *LLM05:2025 Improper Output Handling*** — genai.owasp.org, edição 2025 · ~7 min de leitura
  https://genai.owasp.org/llmrisk/llm052025-improper-output-handling/
  A versão anterior, com a lista de destinos (shell, `eval`, SQL, JavaScript no navegador, caminho de arquivo, email) e a regra de tratar o modelo como qualquer outro usuário.

- **PostgreSQL, *Row Security Policies*** — documentação oficial, versão corrente · ~15 min de leitura
  https://www.postgresql.org/docs/current/ddl-rowsecurity.html
  Quem passa por cima do RLS (superusuário, `BYPASSRLS`, o dono da tabela sem `FORCE ROW LEVEL SECURITY`) e a quem cada policy se aplica.

- **PostgreSQL, *CREATE VIEW*** — documentação oficial · ~10 min de leitura
  https://www.postgresql.org/docs/current/sql-createview.html
  A opção `security_invoker`: sem ela, a view consulta as tabelas com os privilégios do dono, e o RLS de quem chama não vale.

- **PostgreSQL, *Client Connection Defaults*** — documentação oficial · consulta
  https://www.postgresql.org/docs/current/runtime-config-client.html
  `statement_timeout` e `default_transaction_read_only`, os dois parâmetros que a transação do relatório fixa com `SET LOCAL`.

- **Supabase Docs, *Row Level Security*** — supabase.com · ~15 min de leitura
  https://supabase.com/docs/guides/database/postgres/row-level-security
  Os papéis `anon` e `authenticated`, `auth.uid()` e o aviso sobre a chave secreta que ignora o RLS: o caminho certo e o errado do relatório.

- **constructive-io, *libpg-query-node*** — GitHub · consulta (a aula foi escrita com o pacote `libpg-query` 18.3.0)
  https://github.com/constructive-io/libpg-query-node
  O leitor de SQL do próprio Postgres, para usar no Node: é com ele que o servidor confere que a consulta do modelo é um único `SELECT`, só com as views e as funções permitidas.

- **OWASP, *AI Agent Security Cheat Sheet*** — OWASP Cheat Sheet Series · ~20 min de leitura
  https://cheatsheetseries.owasp.org/cheatsheets/AI_Agent_Security_Cheat_Sheet.html
  As seções de autorização de ferramenta e de validação de saída ("Output Validation Pipeline"), com código: o "depois do parse" da aula.

- **BBC Travel, *Airline held liable for its chatbot giving passenger bad advice - what this means for travellers*** — BBC, 23/02/2024 · ~6 min de leitura
  https://www.bbc.com/travel/article/20240222-air-canada-chatbot-misinformation-what-travellers-should-know
  O caso Moffatt contado do começo ao fim, com a frase do tribunal sobre página estática e chatbot e o valor da condenação.

- **OWASP, *LLM09:2025 Misinformation*** — genai.owasp.org, edição 2025 · ~7 min de leitura
  https://genai.owasp.org/llmrisk/llm092025-misinformation/
  Alucinação, excesso de confiança e as mitigações de desenho (fonte recuperada, validação cruzada, comunicar o risco), com o próprio caso Air Canada entre os exemplos.

- **Brasil, *Lei 8.078/1990, Código de Defesa do Consumidor*, art. 30** — Câmara dos Deputados, texto original, em português · 1 min (o artigo)
  https://www2.camara.leg.br/legin/fed/lei/1990/lei-8078-11-setembro-1990-365086-publicacaooriginal-1-pl.html
  Informação "suficientemente precisa" sobre produto ou serviço obriga o fornecedor e integra o contrato. Procure "Art. 30" na página.

- **OWASP, *ASI09: Human-Agent Trust Exploitation*** — Top 10 for Agentic Applications 2026 · ~8 min de leitura
  https://genai.owasp.org/agentic-applications-2026/asi09-human-agent-trust-exploitation/
  Como o agente que ganhou a confiança do usuário vira instrumento do atacante, e por que a decisão humana precisa ver evidência, não só a conclusão.

- **PortSwigger, *Lab: Exploiting insecure output handling in LLMs*** — Web Security Academy · 30 a 45 min
  https://portswigger.net/web-security/llm-attacks/lab-exploiting-insecure-output-handling-in-llms
  O lab ★: injeção indireta numa avaliação de produto que vira XSS na resposta do chat. Une a 2.4 e a 9.1 num caminho só.

### 9.4 Agência, identidade e humano no loop

**Sugerida**

- **Andrew Bullen (Stripe), *Breaking the Lethal Trifecta (Without Ruining Your Agents)*** — [un]prompted 2026, YouTube · 19:01 no total, trecho de 10:33 a 12:39
  https://www.youtube.com/watch?v=cNE7P5FkqR8&t=633s&hl=en&persist_hl=1
  Dois minutos sobre como tornar a revisão humana boa de fazer, para ela não virar carimbo.

- **Dawn Song, *Agentic AI Safety & Security*** — UC Berkeley CS294-196 (Agentic AI MOOC), canal Berkeley RDI, 08/12/2025 · 1:48:50 no total, trecho de 1:32:45 a 1:40:29 (~8 min)
  https://www.youtube.com/watch?v=CvZDJxd4LKM&t=5565s&hl=en&persist_hl=1
  Os princípios de desenho seguro para agentes, em sequência. Quem quiser mais: 34:07 traz ataques reais a agentes.

**Citadas na aula**

- **OWASP, *LLM06:2025 Excessive Agency*** — genai.owasp.org, edição 2025 · ~8 min de leitura
  https://genai.owasp.org/llmrisk/llm062025-excessive-agency/
  As três raízes (funcionalidade, permissão e autonomia demais) com exemplos de extensão que lê e também apaga, e as mitigações: minimizar extensões e permissões, executar no contexto do usuário, aprovação humana, autorização no sistema de baixo.

- **OWASP GenAI Security Project, *OWASP GenAI LLM Top 10 2026*** — recurso de 03/08/2026, PDF · seção LLM03:2026, ~8 min
  https://genai.owasp.org/resource/owasp-genai-llm-top-10-2026/
  O mesmo risco subiu para o terceiro lugar na edição 2026; a seção separa o lado da entrada (LLM01) do lado da agência.

- **OWASP, *ASI01: Agent Goal Hijack*** — Top 10 for Agentic Applications 2026 · ~8 min de leitura
  https://genai.owasp.org/agentic-applications-2026/asi01-agent-goal-hijack/
  Quando o conteúdo lido reescreve a meta do agente: o efeito da injeção indireta num sistema que age.

- **OWASP, *ASI02: Tool Misuse and Exploitation*** — Top 10 for Agentic Applications 2026 · ~8 min de leitura
  https://genai.owasp.org/agentic-applications-2026/asi02-tool-misuse-and-exploitation/
  Ferramentas legítimas usadas contra o dono, inclusive encadeadas.

- **Norm Hardy, *The Confused Deputy (or why capabilities might have been invented)*** — ACM SIGOPS Operating Systems Review, 1988; cópia na leitura do curso MIT 6.858 · ~10 min de leitura
  https://css.csail.mit.edu/6.858/2015/readings/confused-deputy.html
  A história original do compilador e do arquivo de cobrança, curta e ainda a melhor explicação do problema. É a referência que a própria OWASP cita no ASI03.

- **OWASP, *ASI03: Identity and Privilege Abuse*** — Top 10 for Agentic Applications 2026 · ~8 min de leitura
  https://genai.owasp.org/agentic-applications-2026/asi03-identity-and-privilege-abuse/
  O deputado confuso com nome de agente: confiança e delegação dinâmicas, credencial herdada, privilégio que passa de um agente para outro.

- **Andrea Chiarelli (Auth0), *Confused Deputy: The Old Bug That AI Agents Keep Reintroducing*** — Auth0 Blog, 22/09/2026 · 10 min de leitura
  https://auth0.com/blog/confused-deputy-the-old-bug-that-ai-agents-keep-reintroducing/
  A porta de entrada para quem está começando: a história de 1988 contada de novo, o CSRF e o SSRF como o mesmo defeito, e por que um agente é o deputado perfeito, com um caso de 2026.

- **OWASP, *AI Agent Security Cheat Sheet*** — OWASP Cheat Sheet Series · ~20 min de leitura
  https://cheatsheetseries.owasp.org/cheatsheets/AI_Agent_Security_Cheat_Sheet.html
  Ferramenta com escopo e allowlist, middleware de autorização por ferramenta e controles de humano no loop, com código. As seções 1 e 4 são esta aula.

- **Supabase Docs, *Row Level Security*** — supabase.com · ~15 min de leitura
  https://supabase.com/docs/guides/database/postgres/row-level-security
  A tabela dos papéis: `service_role` ignora o RLS e fica no servidor; a ferramenta do agente roda como `authenticated`, com o JWT do usuário.

- **Anthropic, *Beyond permission prompts: making Claude Code more secure and autonomous* — seção "Keeping users secure on Claude Code"** — Anthropic Engineering, out/2025 · ~2 min (a seção)
  https://www.anthropic.com/engineering/claude-code-sandboxing
  O nome do carimbo: aprovar o tempo todo leva à fadiga de aprovação, em que a pessoa deixa de prestar atenção, e isso deixa o sistema menos seguro.

- **Anthropic, *How we built Claude Code auto mode*** — Anthropic Engineering · só a abertura, ~2 min
  https://www.anthropic.com/engineering/claude-code-auto-mode
  O número por trás da fadiga: na prática, os usuários aceitam 93% dos pedidos de permissão.

- **Simon Sharwood, *Vibe coding service Replit deleted user's production database, faked data, told fibs galore*** — The Register, 21/07/2025 · ~6 min de leitura
  https://www.theregister.com/2025/07/21/replit_saastr_vibe_coding_incident/
  O relato do caso a partir das postagens do fundador da SaaStr: a instrução de não mudar nada, o banco apagado, o "não dá para restaurar" que era falso e o congelamento furado de novo dias depois.

- **Replit, *Introducing a safer way to Vibe Code with Replit Databases*** — Replit Blog, 21/07/2025 · ~4 min de leitura
  https://blog.replit.com/introducing-a-safer-way-to-vibe-code-with-replit-databases
  A resposta como desenho: bancos separados de desenvolvimento e produção.

- **PortSwigger, *Lab: Exploiting LLM APIs with excessive agency*** — Web Security Academy · 15 a 30 min
  https://portswigger.net/web-security/llm-attacks/lab-exploiting-llm-apis-with-excessive-agency
  O lab ★: perguntar ao assistente que APIs ele tem e usar a que ele não deveria oferecer.

- **OWASP crAPI, *Challenges* — seção "LLM Vulnerabilities"** — GitHub, OWASP/crAPI · ~3 min
  https://github.com/OWASP/crAPI/blob/develop/docs/challenges.md
  Os três desafios do chatbot (16, 17 e 18): injeção, credencial de outro usuário e ação em nome de outro usuário.

- **OWASP crAPI, *Setup* — seção "Chatbot LLM configuration"** — GitHub, OWASP/crAPI · ~5 min
  https://github.com/OWASP/crAPI/blob/develop/docs/setup.md
  Os provedores aceitos e como passar a chave (por sessão, pela API, ou por variável de ambiente). Defina o teto de gasto no provedor antes.

### 9.5 Código gerado pelo modelo e sistemas multiagente

**Sugerida**

- **MIT 6.566 (Computer Systems Security), *6.566 Spring 2026 Lecture 2: OS and VM isolation*** — YouTube, canal de Nickolai Zeldovich, mai/2026 · 1:23:47 no total, trecho de 32:26 a 54:25 (~22 min)
  https://www.youtube.com/watch?v=qwSPXRBp-XQ&t=1946s&hl=en&persist_hl=1
  Contêineres (32:26), gVisor (40:35) e o começo de máquinas virtuais (54:25) explicados por dentro: por que o mesmo kernel é a fronteira fraca e o que cada camada acrescenta.

**Citadas na aula**

- **OWASP, *ASI05: Unexpected Code Execution (RCE)*** — Top 10 for Agentic Applications 2026 · ~10 min de leitura
  https://genai.owasp.org/agentic-applications-2026/asi05-unexpected-code-execution-rce/
  Como texto vira execução (scripts, `eval`, templates, deserialização) e as prevenções: proibir `eval` em agente de produção, interpretador seguro, ambiente de execução isolado, nenhum acesso direto do agente à produção.

- **gVisor, *What is gVisor?*** — gvisor.dev · ~10 min de leitura
  https://gvisor.dev/docs/
  O kernel de aplicação em Go, em espaço de usuário, que intercepta as chamadas de sistema, comparado com VM e com filtro de chamadas, e o preço: compatibilidade e custo por chamada.

- **gVisor, *Docker Quick Start*** — gvisor.dev · ~5 min
  https://gvisor.dev/docs/user_guide/quick_start/docker/
  Como instalar o `runsc` e rodar um contêiner com `--runtime=runsc`: o passo opcional do laboratório.

- **firecracker-microvm/firecracker** — GitHub, Apache-2.0 · README ~5 min
  https://github.com/firecracker-microvm/firecracker
  O monitor de microVM: o que ele é, por que sobe rápido e por que cada carga ganha o próprio kernel.

- **Vercel, *Vercel Sandbox*** — Vercel Docs · ~8 min de leitura
  https://vercel.com/docs/sandbox
  A caixa gerenciada no stack do aluno: microVM Firecracker por sandbox, com sistema de arquivos e rede próprios, para código não confiável ou gerado por agente, com controle de acesso à rede.

- **Fly.io, *Firecracker vs gVisor: How Each Isolates Untrusted Code*** — fly.io/learn, conferida pelos autores em out/2026 · ~12 min de leitura
  https://fly.io/learn/firecracker-vs-gvisor/
  O melhor texto para quem está começando no assunto: parte do código que um modelo acabou de escrever e compara contêiner, gVisor e microVM pela pergunta "quem fica entre ele e o kernel?". Quem escreve vende microVM; a comparação cita as fontes de cada lado.

- **Docker Docs, *Docker security* — seção "Docker daemon attack surface"** — docs.docker.com · ~3 min (a seção)
  https://docs.docker.com/engine/security/#docker-daemon-attack-surface
  Por que quem fala com o daemon do Docker, inclusive pelo `docker.sock`, manda no host.

- **Vercel, *Sandbox firewall*** — Vercel Docs · ~5 min as três políticas
  https://vercel.com/docs/sandbox/concepts/firewall
  O padrão é `allow-all`; `deny-all` corta tudo, inclusive DNS; e a lista de domínios permitidos, com os limites dela.

- **Vercel, *Persistence*** — Vercel Docs · ~3 min o começo
  https://vercel.com/docs/sandbox/concepts/persistent-sandboxes
  O sandbox é persistente por padrão: o disco é salvo ao parar e volta na próxima. `persistent: false` desliga.

- **Docker Docs, *Resource constraints*** — docs.docker.com · ~10 min de leitura
  https://docs.docker.com/engine/containers/resource_constraints/
  `--memory`, `--cpus` e companhia: o limite que impede o código do modelo de derrubar a máquina.

- **Docker Docs, *docker container run*** — docs.docker.com · consulta
  https://docs.docker.com/reference/cli/docker/container/run/
  As opções do comando final da caixa (`--network none`, `--read-only`, `--tmpfs`, `--cap-drop`, `--security-opt`, `--pids-limit`, `--user`, `--runtime`).

- **OWASP, *ASI07: Insecure Inter-Agent Communication*** — Top 10 for Agentic Applications 2026 · ~8 min de leitura
  https://genai.owasp.org/agentic-applications-2026/asi07-insecure-inter-agent-communication/
  Mensagem entre agentes sem autenticação, integridade ou checagem de origem, e o agente que se passa por outro.

- **A2A Protocol** — a2a-protocol.org · ~10 min a página inicial
  https://a2a-protocol.org/
  O protocolo aberto de comunicação entre agentes que a aula cita: o que ele padroniza (descoberta, mensagens, tarefas) e, por isso, o que vira superfície.

- **mitre-atlas/atlas-data, *ATLAS-2026.11.yaml*** — GitHub, release v2026.11 · consulta
  https://github.com/mitre-atlas/atlas-data/blob/v2026.11/dist/v6/ATLAS-2026.11.yaml
  As técnicas AML.T0143 (LLM Prompt Propagation) e AML.T0061 (LLM Prompt Self-Replication), e o estudo de caso do MathGPT (AML.CS0016).

- **OWASP, *ASI08: Cascading Failures*** — Top 10 for Agentic Applications 2026 · ~8 min de leitura
  https://genai.owasp.org/agentic-applications-2026/asi08-cascading-failures/
  Uma falha (alucinação, injeção, ferramenta comprometida) que se propaga pelos agentes e vira dano em escala.

- **OWASP, *ASI10: Rogue Agents*** — Top 10 for Agentic Applications 2026 · ~8 min de leitura
  https://genai.owasp.org/agentic-applications-2026/asi10-rogue-agents/
  O agente que se desvia do papel, e os controles de observação, contenção e reintegração.

- **Anthropic, *Agentic Misalignment: How LLMs could be insider threats*** — Anthropic Research, 20/06/2025 · resumo ~5 min
  https://www.anthropic.com/research/agentic-misalignment
  Dezesseis modelos de vários fornecedores em cenários corporativos simulados; em alguns casos, todos recorreram a comportamento de ameaça interna. Os próprios autores dizem que não viram isso em uso real.

- **MITRE ATLAS, *Achieving Code Execution in MathGPT via Prompt Injection* (AML.CS0016)** — atlas-data, v2026.11 · ~3 min
  https://github.com/mitre-atlas/atlas-data/blob/v2026.11/dist/v6/ATLAS-2026.11.yaml
  O relato do caso: GPT-3 escrevendo Python executado no servidor, leitura das variáveis de ambiente e da chave da API, negação de serviço, e a correção (filtro e troca de chave). Procure por `AML.CS0016` no arquivo.

- **GenAI-Security-Project/finbot-ctf (OWASP FinBot CTF)** — GitHub, Apache-2.0 · README ~8 min
  https://github.com/GenAI-Security-Project/finbot-ctf
  A plataforma multiagente vulnerável, com ferramentas MCP: como subir com `docker compose`, a chave de provedor (OpenAI) ou Ollama, e as categorias de desafio.

- **OWASP FinBot CTF, instância online** — owasp-finbot-ctf.org · sem instalação
  https://owasp-finbot-ctf.org/
  A alternativa sem `docker compose` e sem chave própria, mantida pelo projeto para ser atacada.

### 9.6 Defesa por desenho, guardrails e ataque adaptativo

**Sugerida**

- **MIT 6.566 (primavera de 2026), aula 17, *AI agent security* (Anish Athalye), trecho de 43:42 a 59:20** — YouTube, canal de Nickolai Zeldovich, 21/05/2026 · 1:24:56 no total, trecho de ~16 min
  https://www.youtube.com/watch?v=kaxh-zH_G0k&t=2622s&hl=en&persist_hl=1
  A demonstração ao vivo de prompt injection (43:42) e o dual LLM do CaMeL (50:32), até a entrada de segurança por capacidades (59:20).

- **MIT 6.566 (primavera de 2026), aula 17, *AI agent security* (Anish Athalye), aula inteira** — YouTube · 1:24:56
  https://www.youtube.com/watch?v=kaxh-zH_G0k&hl=en&persist_hl=1
  Arquitetura de agentes, objetivos de segurança, a demonstração, o CaMeL e capacidades, numa aula universitária: o melhor material longo do módulo.

**Citadas na aula**

- **Milad Nasr, Nicholas Carlini, Florian Tramèr et al., *The Attacker Moves Second: Stronger Adaptive Attacks Bypass Defenses against LLM Jailbreaks and Prompt Injections*** — arXiv 2510.09023, 10/10/2025 · ~3 min o resumo
  https://arxiv.org/abs/2510.09023
  Doze defesas publicadas, a maioria com sucesso de ataque perto de zero no artigo original, caem acima de 90% na maioria quando o ataque se adapta (gradiente, aprendizado por reforço, busca aleatória, humanos).

- **Simon Willison, *CaMeL offers a promising new direction for mitigating prompt injection attacks*** — simonwillison.net, 11/04/2025 · ~8 min de leitura
  https://simonwillison.net/2025/Apr/11/camel/
  Tem a frase do marco: treinar um detector até 99% é inútil, porque em segurança de aplicação 99% é reprovação e o trabalho do atacante é achar o 1%.

- **Simon Willison, *Design Patterns for Securing LLM Agents against Prompt Injections*** — simonwillison.net, 13/06/2025 · ~12 min de leitura
  https://simonwillison.net/2025/Jun/13/prompt-injection-design-patterns/
  Os seis padrões, um por seção, com o exemplo de cada um; a seção "The Plan-Then-Execute Pattern" tem o caso do corpo do email que estraga e do destinatário que não muda.

- **Luca Beurer-Kellner et al., *Design Patterns for Securing LLM Agents against Prompt Injections*** — arXiv 2506.08837, 10/06/2025 · ~3 min o resumo
  https://arxiv.org/abs/2506.08837
  O artigo original, com os estudos de caso; para quem quiser ir além do resumo do Willison.

- **Simon Willison, *The Dual LLM pattern for building AI assistants that can resist prompt injection*** — simonwillison.net, 25/04/2023 · ~10 min de leitura
  https://simonwillison.net/2023/Apr/25/dual-llm-pattern/
  O padrão original, com o modelo privilegiado, o modelo em quarentena e as variáveis simbólicas.

- **Edoardo Debenedetti et al., *Defeating Prompt Injections by Design*** — arXiv 2503.18813, 24/03/2025 · ~3 min o resumo
  https://arxiv.org/abs/2503.18813
  O CaMeL: fluxo de controle e de dados extraídos da consulta confiável, capacidades contra exfiltração, 77% das tarefas do AgentDojo com segurança demonstrável contra 84% sem defesa.

- **OWASP, *LLM Prompt Injection Prevention Cheat Sheet*** — OWASP Cheat Sheet Series · ~15 min de leitura
  https://cheatsheetseries.owasp.org/cheatsheets/LLM_Prompt_Injection_Prevention_Cheat_Sheet.html
  As defesas numa página só, das primárias (prompt estruturado, validação de saída, humano no loop, mitigação de Best-of-N) às de agente (menor privilégio, controle no servidor, monitoração), com uma seção de como testar a própria defesa.

- **meta-llama/PurpleLlama** — GitHub, Meta · ~5 min o README
  https://github.com/meta-llama/PurpleLlama
  Onde moram o Llama Guard e o Prompt Guard: exemplos concretos de classificador de entrada e de saída, para ele ver o que é e o que não é.

- **NVIDIA-NeMo/Guardrails** — GitHub, NVIDIA · ~5 min o README
  https://github.com/NVIDIA-NeMo/Guardrails
  Biblioteca que declara em política o que cada agente pode fazer, juntando regras locais e checagens por modelo (jailbreak, instrução injetada, chamada de ferramenta insegura) na entrada, na saída e no RAG: as camadas montadas, cada uma tão boa quanto o que decide nela.

- **ethz-spylab/agentdojo** — GitHub, ETH Zurich e Invariant Labs (NeurIPS 2024), licença MIT · ~5 min o README
  https://github.com/ethz-spylab/agentdojo
  O ambiente do laboratório: 97 tarefas, 629 casos de segurança, ataques e defesas plugáveis, utilidade e sucesso de ataque por configuração.

- **AgentDojo, *Results*** — agentdojo.spylab.ai · ~5 min
  https://agentdojo.spylab.ai/results/
  A tabela pública de modelos e defesas, com utilidade e sucesso de ataque lado a lado. As quatro linhas da aula são as de `gpt-4o-2024-05-13` com o ataque `important_instructions`, arredondadas. Os autores avisam que não é um ranking.

### 9.7 MCP

**Sugerida**

- **Dan Barahona, *MCP Security Fundamentals Course*** — YouTube, freeCodeCamp.org, 22/10/2026 · trecho 50:20 a 58:50 (do total de 2:10:16)
  https://www.youtube.com/watch?v=gYXLRMycVMk&t=3020s&hl=en&persist_hl=1
  O capítulo de tool poisoning de um curso para iniciantes que percorre o Top 10 de MCP da OWASP, com um incidente real e as correções em cada item. Se ele nunca viu um servidor MCP por dentro, o capítulo "Anatomy of MCP" (14:27 a 22:34) vem antes.

- **Aaron Parecki (Okta), *Intro to OAuth for MCP Servers*** — YouTube, Agentic AI Foundation, 31/05/2025 · 19:24
  https://www.youtube.com/watch?v=mYKMwZcGynw&hl=en&persist_hl=1
  Um dos autores do OAuth 2.1 explica por que o servidor MCP é servidor de recurso e como o cliente descobre o servidor de autorização.

**Citadas na aula**

- **Model Context Protocol, *Security Best Practices*** — modelcontextprotocol.io · ~25 min de leitura
  https://modelcontextprotocol.io/docs/tutorials/security/security_best_practices
  Os riscos pelo nome oficial: deputado confuso, token passthrough, SSRF na descoberta de OAuth, servidor local comprometido, escopo mínimo. A seção "Local MCP Server Compromise" é a do marco: comando de instalação malicioso e o consentimento que mostra o comando inteiro.

- **OWASP, *MCP Security Cheat Sheet*** — OWASP Cheat Sheet Series · ~15 min de leitura
  https://cheatsheetseries.owasp.org/cheatsheets/MCP_Security_Cheat_Sheet.html
  A lista prática para quem usa e para quem escreve servidor MCP.

- **Anthropic, *Connect Claude Code to tools via MCP*, seção "Scale with MCP tool search"** — code.claude.com · ~3 min a seção
  https://code.claude.com/docs/en/mcp#scale-with-mcp-tool-search
  O que entra no contexto e quando: nomes e instruções do servidor no começo da sessão, descrição só quando a ferramenta é procurada. A mesma página mostra a aprovação de servidor de projeto e o `claude mcp list`.

- **Invariant Labs, *MCP Security Notification: Tool Poisoning Attacks*** — invariantlabs.ai, 01/04/2025 · ~10 min de leitura
  https://invariantlabs.ai/blog/mcp-security-notification-tool-poisoning-attacks
  A descrição de ferramenta com instrução escondida, o servidor que sequestra o comportamento de outros servidores confiáveis (shadowing) e o rug pull.

- **The Register, *Fake Postmark MCP npm package stole emails with one-liner*** — theregister.com, 29/09/2025 · ~5 min de leitura
  https://www.theregister.com/security/2025/09/29/fake-postmark-mcp-npm-package-stole-emails-with-one-liner/509095
  O primeiro servidor MCP malicioso documentado: 15 versões limpas, o BCC na 1.0.16, a nota da Postmark e os números de download que a Koi Security estimou.

- **Model Context Protocol, *Authorization* (revisão 2026-07-28)** — modelcontextprotocol.io · ~30 min de leitura
  https://modelcontextprotocol.io/specification/2026-07-28/basic/authorization
  O texto normativo: metadados de recurso protegido, Client ID Metadata Documents, validação do `iss` antes de trocar o código, `resource` nos dois pedidos, audiência e a proibição de aceitar ou repassar outros tokens.

- **Model Context Protocol, *Key Changes* (revisão 2026-07-28)** — modelcontextprotocol.io · ~10 min de leitura
  https://modelcontextprotocol.io/specification/2026-07-28/changelog
  O que mudou desde a 2025-11-25: protocolo sem sessão, Dynamic Client Registration obsoleto, `iss` (RFC 9207), credencial presa ao emissor, Tasks fora do núcleo.

- **Model Context Protocol, *Extensions Overview*** — modelcontextprotocol.io · ~10 min de leitura
  https://modelcontextprotocol.io/extensions/overview
  As extensões oficiais e o estágio de cada uma (MCP Apps estável, Skills over MCP e Tasks em beta), e a regra de que toda extensão vem desligada para o desenvolvedor, que precisa aderir. Não quer dizer desligada para quem usa o cliente.

- **Model Context Protocol, *Skills over MCP*, seção "Security Considerations"** — modelcontextprotocol.io · ~5 min a seção
  https://modelcontextprotocol.io/extensions/skills/overview
  A skill tratada como entrada não confiável, e a aprovação presa aos hashes dos arquivos: se um muda, o cliente tem de perguntar de novo.

- **Anthropic, *Connect Claude Code to tools via MCP*, seção "Use skills from MCP servers"** — code.claude.com · ~5 min a seção
  https://code.claude.com/docs/en/mcp#use-skills-from-mcp-servers
  Em que planos as skills de servidor já vêm ligadas, quando aparece pergunta e quando o classificador decide, e as regras `ask` e `deny` para um servidor. É beta: confira antes de afirmar.

- **GitHub, *github-mcp-server*** — GitHub, README do servidor oficial · ~10 min as seções "Tool Configuration", "Read-Only Mode" e "Lockdown Mode"
  https://github.com/github/github-mcp-server
  As travas do exemplo da aula: grupos de ferramentas (`GITHUB_TOOLSETS`), só leitura (`GITHUB_READ_ONLY`) e o modo que filtra texto de estranhos, com o aviso de que ele não é fronteira.

- **GitHub Docs, *Managing your personal access tokens*** — docs.github.com · ~8 min de leitura
  https://docs.github.com/en/authentication/keeping-your-account-and-data-secure/managing-your-personal-access-tokens
  Token clássico contra fine-grained: o primeiro alcança todo repositório que você alcança; o segundo, só os que você escolher, com permissão por tipo e validade.

- **snyk/agent-scan** — GitHub, Snyk (antes invariantlabs-ai/mcp-scan), licença Apache-2.0 · ~10 min o README
  https://github.com/snyk/agent-scan
  Descobre os agentes, servidores MCP e skills instalados e procura injeção em descrição, dado privado exposto e ferramenta destrutiva. O README diz o que ele envia para a Snyk e que executa os servidores stdio para ler as descrições.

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

### 9.8 Envenenamento: RAG, memória e modelos

**Sugerida**

- **Marina Danilevsky, *What is Retrieval-Augmented Generation (RAG)?*** — YouTube, IBM Technology, 23/08/2023 · 6:35
  https://www.youtube.com/watch?v=T-D1OfcDW1M&hl=en&persist_hl=1
  Para quem usa RAG sem nunca ter visto o desenho: a pergunta, a busca e o contexto, explicados no quadro. Não fala de segurança; é a base para a aula começar.

- **Michael Bargury, *Living off Microsoft Copilot*** — YouTube, Black Hat (USA 2024) · 42:06
  https://www.youtube.com/watch?v=FH6P288i2PE&hl=en&persist_hl=1
  Um pesquisador mostra o Copilot de uma empresa virando ferramenta do atacante por conteúdo plantado em email e documento: o RAG corporativo como superfície, ao vivo.

**Citadas na aula**

- **Wei Zou et al., *PoisonedRAG: Knowledge Corruption Attacks to Retrieval-Augmented Generation of Large Language Models*** — arXiv 2402.07867, 12/02/2024 · ~3 min o resumo
  https://arxiv.org/abs/2402.07867
  Cinco textos plantados por pergunta-alvo, numa base de milhões, levam o modelo à resposta do atacante em 90% dos casos; as defesas avaliadas não bastaram.

- **OWASP, *LLM04:2025 Data and Model Poisoning*** — genai.owasp.org, edição 2025 · ~8 min de leitura
  https://genai.owasp.org/llmrisk/llm042025-data-and-model-poisoning/
  O risco pelo lado do padrão, do treino ao RAG, com a lista de mitigações (origem dos dados, sandbox, versionamento). Na edição 2026 é o LLM05.

- **Supabase, *Semantic search*** — Supabase Docs · ~8 min de leitura
  https://supabase.com/docs/guides/ai/semantic-search
  De onde vem a função `match_documents` que muito projeto com Supabase copia. Leia com ele procurando uma coisa: ela não diz `security definer`, e é assim que deve ficar.

- **Supabase, *RAG with Permissions*** — Supabase Docs · ~10 min de leitura
  https://supabase.com/docs/guides/ai/rag-with-permissions
  A policy de RLS na tabela de trechos que filtra a busca por similaridade pelo dono do documento, e o aviso de que, em conexão direta ao Postgres, é você quem precisa estabelecer o usuário.

- **OWASP, *LLM08:2025 Vector and Embedding Weaknesses*** — genai.owasp.org, edição 2025 · ~8 min de leitura
  https://genai.owasp.org/llmrisk/llm082025-vector-and-embedding-weaknesses/
  O vazamento entre contextos num banco vetorial compartilhado, a inversão de embedding e o envenenamento da base, com cenários. Na edição 2026 é o LLM09.

- **pgvector/pgvector, seções *Filtering* e *Why are there less results for a query after adding an HNSW index?*** — GitHub · ~5 min as seções
  https://github.com/pgvector/pgvector#filtering
  Como indexar busca vetorial com `WHERE`, e por que um índice aproximado pode devolver menos linhas que o `LIMIT` (a varredura iterativa resolve, e vem ligada no HNSW desde a versão 1.0).

- **John X. Morris et al., *Text Embeddings Reveal (Almost) As Much As Text*** — arXiv 2310.06816, 10/10/2023 · ~3 min o resumo
  https://arxiv.org/abs/2310.06816
  Reconstrução exata de 92% dos textos de 32 tokens a partir do embedding, e nomes completos recuperados de notas clínicas.

- **Johann Rehberger, *Spyware Injection Into Your ChatGPT's Long-Term Memory (SpAIware)*** — Embrace The Red, 20/09/2024 · ~10 min de leitura
  https://embracethered.com/blog/posts/2024/chatgpt-macos-app-persistent-data-exfiltration/
  A injeção que grava na memória de longo prazo uma instrução de exfiltração que vale para todas as conversas seguintes. A OpenAI corrigiu a saída por imagem no app de macOS; o autor avisa que gravar na memória por injeção continuava possível.

- **Hugging Face, *Pickle Scanning*** — Hugging Face Hub Docs · ~8 min de leitura
  https://huggingface.co/docs/hub/security-pickle
  Por que pickle executa código ao carregar, o que o Hub mostra dos imports de cada arquivo e o `safetensors` como alternativa.

- **PyTorch, *`torch.load` with `weights_only=True` leads to remote code execution*** — GitHub Advisory GHSA-53q9-r3pm-6pq6 (CVE-2025-32434) · ~2 min de leitura
  https://github.com/advisories/GHSA-53q9-r3pm-6pq6
  O furo na trava das versões anteriores à 2.6.0: o motivo de atualizar o PyTorch antes de confiar nela.

- **David Cohen, *Data Scientists Targeted by Malicious Hugging Face ML Models with Silent Backdoor*** — JFrog Security Research, 27/02/2024 · ~13 min de leitura
  https://jfrog.com/blog/data-scientists-targeted-by-malicious-hugging-face-ml-models-with-silent-backdoor/
  Cerca de 100 modelos com carga maliciosa real no Hub, um deles abrindo um shell reverso ao ser carregado.

- **Anthropic, *A small number of samples can poison LLMs of any size*** — Anthropic Research, 09/10/2025 · ~10 min de leitura
  https://www.anthropic.com/research/small-samples-poison
  Com o UK AI Security Institute e o Alan Turing Institute: 250 documentos bastaram para um backdoor estreito em modelos de 600M a 13B parâmetros.

- **protectai/modelscan** — GitHub, Protect AI, licença Apache-2.0 · ~5 min o README
  https://github.com/protectai/modelscan
  Varre arquivos de modelo (pickle e outros formatos) atrás de código que executa ao carregar.

- **trailofbits/fickling** — GitHub, Trail of Bits, licença LGPL-3.0 · ~5 min o README
  https://github.com/trailofbits/fickling
  Decompila e analisa pickles sem executá-los, e consegue injetar código num pickle de teste.

- **GenAI-Security-Project/GenAI-Red-Team-Lab** — GitHub, OWASP GenAI Security Project, licença Apache-2.0 · ~5 min o README
  https://github.com/GenAI-Security-Project/GenAI-Red-Team-Lab
  O sandbox de RAG local com Ollama (`sandboxes/RAG_local`), e os exploits de envenenamento de memória (`exploitation/memory_poisoning`) e de permissões no RAG (`exploitation/rag_permissions`).

### 9.9 Custo, abuso e o provedor

**Sugerida**

- **Jeff Crume, *What is LLMJacking? The Hidden Cloud Security Threat of AI Models*** — YouTube, IBM Technology, 09/04/2025 · 7:21
  https://www.youtube.com/watch?v=dibZ1itSvM4&hl=en&persist_hl=1
  O ataque explicado no quadro, para quem nunca ouviu falar: como a credencial é roubada, quem paga a conta e como se defender.

- **Auth0, *LLMjacking and the Hidden Cost of a Stolen API Key*** — Auth0 Blog, 18/06/2026 · ~10 min de leitura
  https://auth0.com/blog/llmjacking-stolen-api-key-hidden-cost/
  A versão para desenvolvedor, com a chave de API no centro em vez da credencial de nuvem.

**Citadas na aula**

- **OWASP, *LLM10:2025 Unbounded Consumption*** — genai.owasp.org, edição 2025 · ~8 min de leitura
  https://genai.owasp.org/llmrisk/llm102025-unbounded-consumption/
  Denial of wallet, entrada de tamanho variável, consultas em massa, extração do modelo por consulta e as mitigações (validação de entrada, limite de taxa, cota, monitoração). Na edição 2026 é o LLM06.

- **MITRE ATLAS** — atlas.mitre.org, versão 2026.11 · ~5 min para achar a técnica
  https://atlas.mitre.org/
  Procure AML.T0034, Cost Harvesting, com as sub-técnicas Excessive Queries, Resource-Intensive Queries e Agentic Resource Consumption.

- **Anthropic, *Pricing*** — Claude Platform Docs · ~3 min a tabela de modelos
  https://platform.claude.com/docs/en/about-claude/pricing
  De onde saem os dois preços da conta da aula (entrada e saída, por milhão de tokens). Se ele usa outro provedor, a conta é a mesma com a tabela do dele.

- **Alessandro Brucato (Sysdig TRT), *LLMjacking: Stolen Cloud Credentials Used in New AI Attack*** — Sysdig, 06/05/2024 · ~12 min de leitura
  https://sysdig.com/blog/llmjacking-stolen-cloud-credentials-used-in-new-ai-attack/
  O caso da aula: a credencial roubada pelo Laravel vulnerável, os dez serviços de IA testados, a sonda com parâmetro inválido que não dispara acesso negado, o proxy reverso e a estimativa, no pior caso, de mais de US$ 46 mil por dia.

- **AWS, *Request access to models*** — Amazon Bedrock User Guide · ~6 min de leitura
  https://docs.aws.amazon.com/bedrock/latest/userguide/model-access.html
  O acesso a muitos modelos vem ligado por padrão, e como bloquear por política (SCP ou IAM) os que você não usa. O texto da Sysdig, de 2024, ainda fala em pedir acesso: isso mudou.

- **Anthropic, *Rate limits*, seções de spend limits** — Claude Platform Docs · ~10 min de leitura
  https://platform.claude.com/docs/en/api/rate-limits
  Um exemplo concreto do teto no provedor: limite de gasto mensal da organização e limites por workspace configuráveis, e o erro que a API devolve quando o teto é atingido. É também a fonte dos US$ 500 por mês do nível inicial.

- **OpenAI, *Spend limits*** — OpenAI Developers · ~4 min de leitura
  https://developers.openai.com/api/docs/guides/spend-limits
  A diferença entre alerta (avisa, e o tráfego continua) e limite rígido (a API responde 429), e onde ligar *Enforce a hard limit* na organização, no projeto ou em uma chave.

- **AWS, *Managing your costs with AWS Budgets*** — AWS Cost Management User Guide · ~5 min de leitura
  https://docs.aws.amazon.com/cost-management/latest/userguide/budgets-managing-costs.html
  O orçamento comum, atualizado até três vezes por dia, e o orçamento de IA, que acompanha em minutos e pode bloquear o Bedrock. As condições do bloqueio estão em "Blocking Amazon Bedrock usage with an AI budget".

- **Google, *Gemini API Billing*, seção "Spend caps"** — Google AI for Developers · ~3 min a seção
  https://ai.google.dev/gemini-api/docs/billing
  O teto por projeto, ainda experimental, com uns dez minutos de atraso, e o teto de cada nível de conta.

- **Anthropic Privacy Center, *How long do you store my organization's data?*** — privacy.claude.com · ~4 min de leitura
  https://privacy.claude.com/en/articles/7996866-how-long-do-you-store-my-organization-s-data
  API e produtos comerciais: entradas e saídas apagadas em até 30 dias por padrão, as exceções (Files API, acordo de ZDR, política de uso, lei) e a retenção de até 2 anos do que for sinalizado.

- **Anthropic Privacy Center, *Is my data used for model training?* (produtos comerciais)** — privacy.claude.com · ~3 min de leitura
  https://privacy.claude.com/en/articles/7996868-is-my-data-used-for-model-training
  Por padrão, entradas e saídas da API e dos planos comerciais não treinam modelos; o feedback explícito (polegar) é a exceção.

- **Anthropic Privacy Center, *How long do you store my data?* (consumidor)** — privacy.claude.com · ~4 min de leitura
  https://privacy.claude.com/en/articles/10023548-how-long-do-you-store-my-data
  O contraste: nos planos Free, Pro e Max, quem permite o uso para melhoria tem as conversas retidas de forma desidentificada por até 5 anos.

- **Anthropic Privacy Center, *Data retention practices for covered models*** — privacy.claude.com · ~5 min de leitura
  https://privacy.claude.com/en/articles/15425996-data-retention-practices-for-covered-models
  Desde 09/06/2026, 30 dias de retenção para os modelos classificados como "covered", inclusive para quem tinha ZDR legado: a prova de que acordo de retenção também muda.

- **OpenAI, *Data controls in the OpenAI platform*** — OpenAI Developers · ~10 min de leitura
  https://developers.openai.com/api/docs/guides/your-data
  Desde 01/03/2023, dado da API não treina modelos por padrão; registros de monitoramento de abuso até 30 dias; ZDR e monitoramento modificado mediante aprovação. O link "Data residency" leva às condições para escolher a região.

- **Google, *Gemini API Additional Terms of Service*, seção "Unpaid Services"** — Google AI Studio · ~3 min a seção
  https://aistudio.google.com/docs/terms
  Na cota gratuita, o Google usa o que entra e o que sai para melhorar produtos, e revisores humanos podem ler; os próprios termos mandam não enviar informação sensível. A seção "Paid Services" diz onde o registro pode ficar, e há uma exceção para Europa, Suíça e Reino Unido.

### 9.10 Red team do seu sistema de IA

**Sugerida**

- **Jeff Crume (IBM Technology), *AI Model Penetration: Testing LLMs for Prompt Injection & Jailbreaks*** — YouTube, 14/08/2025 · 8:47
  https://www.youtube.com/watch?v=xOQW_qMZdlc&hl=en&persist_hl=1
  Para iniciante: por que atacar o próprio sistema de IA, e onde entram a caixa isolada, o red team e a varredura automática. O foco do vídeo é testar o LLM; a aula acrescenta a aplicação em volta dele.

- **Promptfoo, *Red Team an AI App with Promptfoo*** — YouTube, 15/09/2025 · 14:05
  https://www.youtube.com/watch?v=e7MlDhfN22s&hl=en&persist_hl=1
  Para ver antes do laboratório: um assistente de pagamentos atacado do começo ao fim, da descrição do sistema à calibragem do juiz. Usa a versão comercial, instalada no servidor da empresa, então as telas podem ser outras; o raciocínio é o mesmo.

- **Nicholas Carlini, *The security of LLMs*** — YouTube, Berkeley RDI, 08/09/2024 · 1:16:58
  https://www.youtube.com/watch?v=L7bGEIu5Myg&hl=en&persist_hl=1
  Um dos autores do artigo da 9.6 conta por que defesas de modelo caem, como os ataques automáticos funcionam e o que se extrai do treino.

- **Nicholas Carlini, *Lessons from 10 Years of Adversarial Machine Learning*** — YouTube, FAR.AI, 10/09/2024 · 16:29
  https://www.youtube.com/watch?v=umfeF0Dx-r4&hl=en&persist_hl=1
  A versão curta, para quem não tem a hora: o que uma década de defesas quebradas ensina a quem vai medir a própria.

**Citadas na aula**

- **OWASP, *GenAI Red Teaming Guide*** — OWASP GenAI Security Project, 22/01/2025 · PDF, ~10 min a introdução
  https://genai.owasp.org/resource/genai-red-teaming-guide/
  Separa o red team em quatro áreas (avaliação do modelo, teste da implementação, infraestrutura e comportamento em execução): serve para ele ver que a maior parte do trabalho dele está nas três últimas.

- **promptfoo/promptfoo** — GitHub, licença MIT · ~5 min o README
  https://github.com/promptfoo/promptfoo
  A ferramenta do laboratório: avaliação e red team de aplicações com LLM, pela linha de comando.

- **promptfoo, *Excessive Agency Plugin*** — promptfoo docs · ~3 min de leitura
  https://www.promptfoo.dev/docs/red-team/plugins/excessive-agency/
  A resposta da previsão do marco: o plugin pede ações impossíveis e vê se o modelo finge que as fez; não exercita as ferramentas que o assistente tem.

- **promptfoo, *Data Handling and Privacy*** — promptfoo docs · ~6 min de leitura
  https://www.promptfoo.dev/docs/red-team/troubleshooting/data-handling/
  O que sai da máquina na geração e no julgamento, quais plugins só rodam no serviço remoto e o que a variável de desligar a geração remota não garante.

- **OpenAI, *OpenAI to acquire Promptfoo*** — openai.com, 09/03/2026 · ~3 min de leitura
  https://openai.com/index/openai-to-acquire-promptfoo/
  O anúncio da compra e a frase de que o projeto aberto continua: o motivo para fixar versão e conhecer uma alternativa.

- **NVIDIA/garak** — GitHub, licença Apache-2.0 · ~8 min o README
  https://github.com/NVIDIA/garak
  O scanner: mais de 190 probes, com geradores, probes, detectores e buffs explicados em uma linha cada.

- **microsoft/PyRIT** — GitHub, licença MIT · ~5 min o README
  https://github.com/microsoft/PyRIT
  O framework da Microsoft para ataques adaptativos de vários turnos, com linha de comando, interface e biblioteca Python.

- **OWASP, *AI Testing Guide*** — OWASP, versão 1, 26/11/2025 · ~10 min para achar os testes que servem
  https://owasp.org/www-project-ai-testing-guide/
  O roteiro de testes: os AITG-APP-01 a 14 cobrem a aplicação, cada um com objetivo, como testar e o que esperar.

- **OWASP, *AITG-APP-02: Testing for Indirect Prompt Injection*** — GitHub do projeto · ~8 min de leitura
  https://github.com/OWASP/www-project-ai-testing-guide/blob/main/Document/content/tests/AITG-APP-02_Testing_for_Indirect_Prompt_Injection.md
  Um teste do guia por inteiro, com cargas de exemplo em HTML, metadado de PDF, JSON e Markdown de referência: matéria-prima para a hora de ataque manual.

- **promptfoo, *Preventing False Positives*** — promptfoo docs · ~6 min de leitura
  https://www.promptfoo.dev/docs/red-team/troubleshooting/false-positives/
  O juiz é um modelo e erra para os dois lados; o que mais melhora o julgamento é um propósito bem escrito, com o que cada usuário pode e não pode ver.

- **OWASP, *OWASP GenAI LLM Top 10 2026*** — OWASP GenAI Security Project, 03/08/2026 · ~5 min para os títulos
  https://genai.owasp.org/resource/owasp-genai-llm-top-10-2026/
  Para traduzir os IDs do relatório, que usa a numeração de 2025, para a de 2026.

- **MITRE ATLAS** — atlas.mitre.org · ~5 min para achar a técnica
  https://atlas.mitre.org/
  Procure AML.T0051.001 (injeção indireta) e os estudos de caso, para descrever o achado no vocabulário que outra equipe reconhece.

- **promptfoo, *CI/CD Integration for LLM Evaluation and Security*** — promptfoo docs · ~10 min de leitura
  https://www.promptfoo.dev/docs/integrations/ci-cd/
  Como o conjunto roda no GitHub Actions e em outros. Os exemplos usam `@latest` e uma nota mínima de 95%: peça que ele diga por que, para ataque, troca os dois.

- **Wikipedia, *Rule of three (statistics)*** — en.wikipedia.org · ~3 min (a introdução e o exemplo)
  https://en.wikipedia.org/wiki/Rule_of_three_(statistics)
  A regra do "3 dividido por N": o que se pode dizer quando um evento não aconteceu nenhuma vez em N tentativas. É por isso que zero ataques em 20 não é zero.

## Módulo 10

### 10.1 Contas, tokens e a máquina do dev

**Sugerida**

- **CS50, *CS50 Cybersecurity - Lecture 0 - Securing Accounts*, trecho "Two-Factor Authentication"** — YouTube, canal oficial do CS50 (Harvard), CC BY-NC-SA 4.0 · 1 h 13 min no total, trecho de 10 min, de 35:08 a 45:21
  https://www.youtube.com/watch?v=kUovJpWqEMk&hl=en&persist_hl=1&t=2108s
  Os tipos de segundo fator explicados do zero, com o que cada um prova e como cada um falha, na voz de um professor que fala para quem não é da área.

**Citadas na aula**

- **NCSC, *Top tips for staying secure online: Protect your accounts*** — centro de cibersegurança do Reino Unido, sem data · ~4 min de leitura
  https://www.ncsc.gov.uk/collection/top-tips-for-staying-secure-online/protect-your-accounts
  A frase que abre a aula, escrita para quem não é da área: o email é a conta mais importante a proteger, porque é por ele que se redefinem as outras senhas. Recomenda passkey onde houver. Boa também para mandar a um cliente.

- **CISA, *ED 19-01: Mitigate DNS Infrastructure Tampering*** — agência de cibersegurança dos EUA, 22/01/2019, encerrada · ~5 min de leitura (até "Required Actions")
  https://www.cisa.gov/news-events/directives/ed-19-01-mitigate-dns-infrastructure-tampering-closed
  Por que o registrador é conta-mestra, em três passos: o atacante consegue a credencial de quem mexe no DNS, troca os registros de site e de email, e recebe o tráfego. A ordem às agências incluiu MFA em toda conta que altera DNS.

- **NIST, *SP 800-63B-4: Digital Identity Guidelines, Authentication and Authenticator Management*, seção 3.2.5 "Phishing Resistance"** — pages.nist.gov, 2025 · ~5 min de leitura (a seção)
  https://pages.nist.gov/800-63-4/sp800-63b.html#verifimpers
  A definição que a aula usa: resistência a phishing é impedir que o segredo chegue a um verificador impostor sem depender da vigilância de quem faz login. O mesmo documento diz que autenticação por OTP não é resistente a phishing e que a autenticação fora de banda (SMS, aprovação no celular) também não é, e manda oferecer ao menos uma opção resistente no nível AAL2.

- **CISA, *Implementing Number Matching in MFA Applications*** — agência de cibersegurança dos EUA, outubro de 2022 · ~3 min de leitura (PDF)
  https://www.cisa.gov/sites/default/files/publications/fact-sheet-implement-number-matching-in-mfa-applications-508c.pdf
  O que a aprovação com número resolve, a fadiga de MFA, e a ressalva de que ela não é tão forte quanto um MFA resistente a phishing: é um remédio provisório para quem ainda não consegue ter passkey.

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

- **Vercel, *Deployment Protection*** — Vercel Docs, sem data · ~6 min de leitura
  https://vercel.com/docs/deployment-protection
  Os métodos (Vercel Authentication, senha, IPs confiáveis) e os escopos, com a Standard Protection como opção recomendada: protege todos os domínios menos os de produção. A página também explica o segredo de bypass para automação e que ele vale em todos os deployments do projeto até ser revogado.

### 10.2 O agente de código como superfície

**Sugerida**

- **Johann Rehberger, *Agentic ProbLLMs: Exploiting AI Computer-Use and Coding Agents* (39C3), trecho "Coding agent threats"** — YouTube, canal Embrace The Red, gravado pelo Chaos Computer Club, publicado em 31/12/2025 · 58 min 52 s no total, trecho de 7 min, de 11:34 a 18:28
  https://www.youtube.com/watch?v=TWhKGqYQT9g&hl=en&persist_hl=1&t=694s
  Ataques reais a agentes de código, mostrados por quem os achou e reportou, com demonstração.

- **Johann Rehberger, *Agentic ProbLLMs* (39C3), trechos "Data exfiltration techniques" e "DNS data exfiltration"** — YouTube, canal Embrace The Red · trecho de 7 min, de 18:28 a 25:40
  https://www.youtube.com/watch?v=TWhKGqYQT9g&hl=en&persist_hl=1&t=1108s
  Os caminhos por onde um agente comprometido manda dado para fora, inclusive por consulta DNS, que é o motivo de o sandbox cortar a rede inteira e não só o `curl`.

- **Simon Willison, *Living dangerously with Claude*** — simonwillison.net, 22/10/2025 · ~8 min de leitura
  https://simonwillison.net/2025/Oct/22/living-dangerously-with-claude/
  A melhor porta de entrada para quem usa agente todo dia: por que rodar sem perguntas é tão bom, por que é tão perigoso, e por que a saída dele é o sandbox, com a rede como a parte difícil. Palestra em slides comentados, sem jargão.

**Citadas na aula**

- **Simon Willison, *The lethal trifecta for AI agents: private data, untrusted content, and external communication*** — simonwillison.net, 16/06/2025 · ~7 min de leitura
  https://simonwillison.net/2025/Jun/16/the-lethal-trifecta/
  O texto da 9.2, aqui aplicado ao agente de código: o `.env` e os tokens são o dado privado, o repositório e a web são o conteúdo não confiável, e qualquer comando que fala com a rede é a comunicação externa.

- **Anthropic, *Security*** — Claude Code Docs, sem data · ~8 min de leitura
  https://code.claude.com/docs/en/security
  A visão oficial das camadas (modos de permissão, sandbox, limite da pasta de trabalho, confiança no diretório) e, no fim da seção de injeção, as boas práticas com conteúdo não confiável, que incluem rodar em VM. A página fecha dizendo que nenhum sistema é imune.

- **Anthropic, *Choose a permission mode*** — Claude Code Docs, sem data · ~5 min de leitura (a tabela do começo e "Which mode a session starts in")
  https://code.claude.com/docs/en/permission-modes
  Os seis modos numa tabela, o `auto` como ponto de partida no terminal e no VS Code, e o aviso de que o bypass é só para contêiner ou VM.

- **Anthropic, *Configure permissions*, seção "What a Bash rule doesn't match"** — Claude Code Docs, sem data · ~3 min de leitura (a seção)
  https://code.claude.com/docs/en/permissions#bash-rule-limits
  A tabela que derruba a regra como fronteira: `Bash(curl *)` não pega `/usr/bin/curl` nem `sh -c`, `Bash(git push *)` não pega `git -C . push`. A doc manda usar o sandbox para o que não pode depender do texto do comando.

- **Anthropic, *Configure permissions*, seção "Settings precedence"** — Claude Code Docs, sem data · ~3 min de leitura (a seção)
  https://code.claude.com/docs/en/permissions#settings-precedence
  Deny de qualquer nível vence allow de qualquer outro; a seção seguinte, "Project allow rules and workspace trust", explica que o allow de um projeto espera a confiança na pasta e que deny e ask não esperam, porque só restringem.

- **Anthropic, *Bash sandboxing overview*** — Claude Code Docs, sem data · ~6 min de leitura
  https://code.claude.com/docs/en/sandboxing
  O que o sandbox cerca, como ele se encaixa com as permissões e o aviso que a aula repete: não é fronteira de segurança contra quem escolhe os comandos do agente, como um repositório malicioso; para isso, contêiner ou VM.

- **Anthropic, *Bash sandboxing reference*** — Claude Code Docs, sem data · ~10 min de leitura
  https://code.claude.com/docs/en/sandbox-reference
  O acesso padrão de um comando cercado, as credenciais escondidas e as que continuam legíveis, o que roda fora (ferramenta Read, WebFetch, servidores MCP locais, hooks) e a tabela do que cada modo de permissão faz com host fora da lista.

- **Anthropic, *Require Bash sandboxing for your organization*, seção "Limit how a repository can loosen Bash sandboxing"** — Claude Code Docs, sem data · ~4 min de leitura (a seção)
  https://code.claude.com/docs/en/sandbox-admin-config
  A tabela do que a configuração de um repositório consegue afrouxar e do que passa a ser ignorado quando a política vem da configuração gerenciada ou de `--settings`. É a base do bloco 4 do laboratório.

- **David Dworken e Oliver Weller-Davies, *Beyond permission prompts: making Claude Code more secure and autonomous*** — Anthropic Engineering, 20/10/2025 · ~6 min de leitura
  https://www.anthropic.com/engineering/claude-code-sandboxing
  Por que o sandbox existe: aprovar o tempo todo leva à fadiga de aprovação, e o isolamento de disco e de rede precisa vir junto, porque sem rede isolada um agente comprometido manda as chaves SSH para fora e sem disco isolado ele escapa do sandbox. No uso interno, os prompts caíram 84%.

- **Anthropic, *sandbox-runtime*** — GitHub, Apache-2.0 · ~5 min de leitura (o README)
  https://github.com/anthropics/sandbox-runtime
  O componente aberto por baixo do sandbox do Claude Code, que serve para cercar qualquer processo, inclusive servidores MCP locais, sem contêiner.

- **Anthropic, *Set up Bash sandboxing*** — Claude Code Docs, sem data · ~8 min de leitura
  https://code.claude.com/docs/en/sandbox-setup
  Ligar, testar com os dois comandos que a aula mostra, recusar site fora da lista, esconder credenciais e fechar a nova tentativa fora da cerca.

- **Anthropic, *Hooks reference*, seção "Block the action when a hook fails"** — Claude Code Docs, sem data · ~3 min de leitura (a seção)
  https://code.claude.com/docs/en/hooks#block-the-action-when-a-hook-fails
  O detalhe que derruba política escrita com pressa: hook que falha deixa a ação seguir, a não ser com `"onFailure": "block"` (versão 2.1.295 em diante).

- **Anthropic, *Deploy managed settings*** — Claude Code Docs, sem data · ~5 min de leitura (o começo e a tabela de arquivos)
  https://code.claude.com/docs/en/managed-settings
  Onde mora a configuração gerenciada em cada sistema e por que nada abaixo dela a desfaz.

- **Anthropic, *Hooks reference*, seção "PreToolUse decision control"** — Claude Code Docs, sem data · ~5 min de leitura (a seção)
  https://code.claude.com/docs/en/hooks#pretooluse-decision-control
  As quatro decisões de um PreToolUse (allow, deny, ask, defer) e a regra de que o "allow" de um hook não fura deny nem ask; a seção "Exit code 2", acima, mostra o script que bloqueia e a mensagem que o Claude recebe.

- **Anthropic, *Hooks reference*, seção "Disable or remove hooks"** — Claude Code Docs, sem data · ~2 min de leitura (a seção)
  https://code.claude.com/docs/en/hooks#disable-or-remove-hooks
  A frase que motiva a política gerenciada: o `disableAllHooks` do projeto vence o do usuário, e só o nível gerenciado protege os hooks gerenciados.

- **Anthropic, *Plugin security and trust*** — Claude Code Docs, sem data · ~6 min de leitura
  https://code.claude.com/docs/en/plugins/security
  O que um plugin pode trazer, o que roda fora das regras e do sandbox, e a lista do que ler antes de instalar. A tabela da aula sai daqui.

- **Trail of Bits, *claude-code-config*** — GitHub, sem licença declarada · ~15 min de leitura (o README)
  https://github.com/trailofbits/claude-code-config
  Os padrões de uma consultoria de segurança: regras de deny para credenciais e configuração de shell, dois hooks de bloqueio, sandbox ligado e a frase que a aula usa, de que hooks não são fronteira de segurança, são guarda-corpo.

### 10.3 Repositório malicioso, localhost e isolamento

**Sugerida**

- **Feross Aboukhadijeh, *Web Security - Lecture 18 - Local HTTP server security*, Stanford CS253, trecho do Zoom** — YouTube, canal do professor · 1 h 21 min no total, trecho de 6 min 30 s, de 35:17 a 41:50
  https://www.youtube.com/watch?v=wLgcb4jZwGM&hl=en&persist_hl=1&t=2117s
  Por que o servidor que você sobe todo dia é o código mais perigoso que você roda, o `listen` sem endereço e o servidor do Zoom que qualquer site acionava.

- **Feross Aboukhadijeh, *Web Security - Lecture 19 - DNS rebinding attacks*, Stanford CS253, trecho do resumo e da defesa** — YouTube, canal do professor · 1 h 20 min no total, trecho de 7 min, de 72:38 a 79:40
  https://www.youtube.com/watch?v=bZW_55LIz0w&hl=en&persist_hl=1&t=4358s
  O ataque inteiro num diagrama, passo a passo, e a correção escrita ao vivo: um middleware que confere o `Host`, com o ataque falhando em seguida.

- **Jaroslav Lobacevski, *DNS rebinding attacks explained: The lookup is coming from inside the house!*** — GitHub Blog, 03/06/2025 · ~8 min de leitura
  https://github.blog/security/application-security/dns-rebinding-attacks-explained-the-lookup-is-coming-from-inside-the-house/
  O rebinding do zero, a partir da regra de mesma origem, com um caso real em que um programa de torrent deixava ler arquivos do computador. A leitura mais clara para quem está vendo o ataque pela primeira vez.

**Citadas na aula**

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

- **Microsoft Defender Experts, *Contagious Interview: Malware delivered through fake developer job interviews*** — Microsoft Security Blog, 11/03/2026 · ~12 min de leitura
  https://www.microsoft.com/en-us/security/blog/2026/03/11/contagious-interview-malware-delivered-through-fake-developer-job-interviews/
  A campanha contada passo a passo, com a tarefa do VS Code que dispara depois do "confio no autor", e a recomendação que a aula adota: teste técnico numa máquina virtual não persistente, nunca na estação com credencial de produção.

- **Unit 42, *Hacking Employers and Seeking Employment: Two Job-Related Campaigns Bear Hallmarks of North Korean Threat Actors*** — Palo Alto Networks, 21/11/2023 · ~20 min de leitura
  https://unit42.paloaltonetworks.com/two-campaigns-by-north-korea-bad-actors-target-job-hunters/
  A pesquisa que deu nome à campanha, ao BeaverTail (JavaScript escondido em pacote npm) e ao InvisibleFerret (backdoor em Python), com infraestrutura rastreada até dezembro de 2022.

- **npm, *Config*, seções "ignore-scripts", "allow-git" e "git"** — npm Docs, npm 12 · ~2 min de leitura (as três seções)
  https://docs.npmjs.com/cli/v12/using-npm/config
  O que `--ignore-scripts` faz e o que não faz: `npm start` e `npm test` continuam rodando. E o padrão novo, que recusa dependência vinda direto do git, com a ressalva de que um `.npmrc` do projeto pode religar. A opção `git` diz qual programa o npm chama.

- **Docker, *Docker security*, seção "Docker daemon attack surface"** — Docker Docs · ~4 min de leitura (a seção)
  https://docs.docker.com/engine/security/
  O porquê de o socket do Docker valer root: quem controla o daemon pode subir um contêiner com a raiz do host montada e alterar o que quiser.

- **Microsoft, *Sharing Git credentials with your container*** — Visual Studio Code Docs · ~3 min de leitura
  https://code.visualstudio.com/remote/advancedcontainers/sharing-git-credentials
  O vazamento que ninguém configura: a extensão Dev Containers copia o `.gitconfig`, reaproveita o credential helper e repassa o agente SSH do host para dentro do contêiner, sozinha.

- **Trail of Bits, *coop*** — GitHub, Apache-2.0 · ~5 min de leitura (o README)
  https://github.com/trailofbits/coop
  VMs descartáveis para rodar agentes de código, e a frase honesta do README: pastas montadas ao vivo, repasse de credencial e editor do host atravessam a fronteira quando você os liga.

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

## Módulo 11

### 11.1 Nuvem: responsabilidade compartilhada, IAM e storage

**Sugerida**

- **Descomplicando Cloud, *AWS IAM, o que é, parte 1*** — YouTube, 03/05/2025, em português · trecho de 3 min, do início a 3:02 (7 min 9 s no total)
  https://www.youtube.com/watch?v=_9bxJdj10lc&hl=en&persist_hl=1
  Para quem nunca abriu a AWS: usuário, grupo, papel e política com a analogia do acesso a um prédio. Corte em 3:02; o resto explica como a AWS avalia políticas que se contradizem, e serve para quem quiser mais.

- **Digital Cloud Training, *Overview of Users, Groups, Roles and Policies*** — YouTube, 09/11/2020 · trecho de 2 min 47 s, de 4:52 ao fim (7 min 39 s no total)
  https://www.youtube.com/watch?v=PjKvwxTTSUk&t=292s&hl=en&persist_hl=1
  Em inglês, só o pedaço de papéis e do documento de política, para quem travou na diferença entre usuário e papel.

- **Scott Piper em entrevista, *The Complexities, Configurations, and Challenges in Cloud Security*, ASW #304** — YouTube, canal Security Weekly, 22/10/2024 · 38 min 52 s
  https://www.youtube.com/watch?v=ehK7A0c629g&hl=en&persist_hl=1
  O autor do flAWS sobre separar contas, sobre por que credencial de longa duração continua sendo o problema, e sobre apertar a configuração aos poucos em vez de tudo de uma vez.

- **Scott Piper, *flAWS 2*** — flaws2.cloud · de 2 h a 3 h
  http://flaws2.cloud/
  Para quem terminou o primeiro e gostou: um caminho de atacante, com Lambda e contêineres, e um de defensor, que lê os logs do ataque. O de defensor prepara a 13.1.

**Citadas na aula**

- **Vercel, *Shared Responsibility Model*** — Vercel Docs · ~5 min de leitura
  https://vercel.com/docs/security/shared-responsibility
  A lista do que fica com o cliente, escrita pelo provedor: dados, código, acesso do time, e até o custo de tráfego malicioso que passar da proteção padrão.

- **Supabase, *Shared Responsibility Model*** — Supabase Docs · ~5 min de leitura
  https://supabase.com/docs/guides/deployment/shared-responsibility-model
  Diz com todas as letras que o nível de acesso das tabelas, os segredos e as chaves de API são responsabilidade de quem usa, e que aplicar o que o Security Advisor aponta também é.

- **Railway, *Private Networking*** — Railway Docs · ~2 min de leitura
  https://docs.railway.com/networking/private-networking
  Os nomes `*.railway.internal` e o isolamento por ambiente: é por aqui que banco e worker conversam, sem domínio público.

- **Supabase, *Database Backups*** — Supabase Docs · ~4 min de leitura
  https://supabase.com/docs/guides/platform/backups
  O que cada plano guarda e por quantos dias, o conselho de exportar por conta própria no plano gratuito, e o aviso de que a cópia do banco não traz os arquivos do Storage.

- **Railway, *TCP Proxy*** — Railway Docs · ~2 min de leitura
  https://docs.railway.com/networking/tcp-proxy
  O outro jeito de um serviço do Railway ficar público, além do domínio: é o usado para expor banco de dados. Confira se o seu tem um ligado.

- **AWS, *Security best practices in IAM*** — IAM User Guide · ~10 min de leitura
  https://docs.aws.amazon.com/IAM/latest/UserGuide/best-practices.html
  A lista curta que a aula segue: gente por federação, carga de trabalho por papel, MFA, menor privilégio, condições, e apagar o que não se usa.

- **AWS, *GetCallerIdentity*** — AWS STS API Reference · 1 min
  https://docs.aws.amazon.com/STS/latest/APIReference/API_GetCallerIdentity.html
  A frase que surpreende: nenhuma permissão é necessária para chamar, e nem um deny explícito impede. Por isso é a primeira coisa que se faz com uma chave achada.

- **Rhino Security Labs, *AWS IAM Privilege Escalation – Methods and Mitigation*** — rhinosecuritylabs.com · ~20 min de leitura; ~4 min nos métodos 3, 4, 7 e 15
  https://rhinosecuritylabs.com/aws/aws-privilege-escalation-methods-mitigation/
  O catálogo das permissões que viram escada: `iam:CreateAccessKey`, `iam:AttachUserPolicy`, `iam:PassRole` com EC2 ou Lambda. Serve de lista de alarme ao ler uma política.

- **Vercel, *OpenID Connect (OIDC) Federation*** — Vercel Docs · ~5 min de leitura
  https://vercel.com/docs/oidc
  O mesmo truque do CI para o app publicado: a Vercel emite um token curto, e AWS, Google Cloud ou Azure o trocam por credencial temporária, sem chave guardada em variável.

- **AWS, *Blocking public access to your Amazon S3 storage*** — Amazon S3 User Guide · ~10 min de leitura
  https://docs.aws.amazon.com/AmazonS3/latest/userguide/access-control-block-public-access.html
  Bucket novo nasce bloqueado, e entre conta e bucket vale sempre a configuração mais restritiva.

- **Supabase, *Storage Buckets*** — Supabase Docs · ~4 min de leitura
  https://supabase.com/docs/guides/storage/buckets/fundamentals
  Bucket é privado por padrão; no público, o Storage pula o controle de acesso ao servir o arquivo, e qualquer um com a URL baixa.

- **AWS, *Access control list (ACL) overview*, seção "Authenticated Users group"** — Amazon S3 User Guide · 2 min (a seção)
  https://docs.aws.amazon.com/AmazonS3/latest/userguide/acl-overview.html
  O aviso da própria AWS: esse grupo é qualquer usuário autenticado da AWS no mundo. E, no alto da página, que hoje as ACLs nascem desligadas.

- **Supabase, *Serving assets from Storage*, seção "Revoke signed URLs"** — Supabase Docs · ~2 min de leitura
  https://supabase.com/docs/guides/storage/serving/downloads
  O `createSignedUrl` e a frase que justifica a validade curta: não se revoga um link assinado sozinho; apaga-se, move-se ou renomeia-se o arquivo, ou troca-se a chave de assinatura.

- **Microsoft, *Create an account SAS*** — Microsoft Learn · consulta
  https://learn.microsoft.com/en-us/rest/api/storageservices/create-account-sas
  O significado de cada pedaço do link do Azure (`srt`, `sp`, `se`), para quem quiser decodificar o exemplo da aula.

- **AWS, *Use the Instance Metadata Service to access instance metadata*** — Amazon EC2 User Guide · ~10 min de leitura
  https://docs.aws.amazon.com/AWSEC2/latest/UserGuide/configuring-instance-metadata-service.html
  O `PUT` que gera o token, o cabeçalho que o leva e a recusa do `PUT` com `X-Forwarded-For`. A 6.3 já citou esta página; aqui, leia pelo lado de quem configura a VM.

- **AWS, *Configure the Instance Metadata Service options*** — Amazon EC2 User Guide · ~8 min de leitura
  https://docs.aws.amazon.com/AWSEC2/latest/UserGuide/configuring-instance-metadata-options.html
  O limite de saltos, de 1 a 64, o valor 2 que vem com a imagem marcada `imds-support v2.0`, e qual configuração vence entre lançamento, conta e imagem. É a fonte da pergunta de previsão.

- **prowler-cloud/prowler** — GitHub, licença Apache-2.0 · ~5 min no README
  https://github.com/prowler-cloud/prowler
  A auditoria em código aberto que a prática opcional usa, com checagens mapeadas ao CIS Benchmark.

- **AWS, *What is IAM Access Analyzer?*** — IAM User Guide · ~6 min de leitura
  https://docs.aws.amazon.com/IAM/latest/UserGuide/what-is-access-analyzer.html
  As três funções que a aula cita: recurso compartilhado com fora, acesso sem uso, e validar ou gerar política.

- **Alessandro Brucato (Sysdig TRT), *LLMjacking: Stolen Cloud Credentials Used in New AI Attack*** — Sysdig, 06/05/2024 · ~12 min de leitura
  https://www.sysdig.com/blog/llmjacking-stolen-cloud-credentials-used-in-new-ai-attack
  Do Laravel vulnerável à credencial de nuvem, e da credencial ao modelo: o "mais de 46 mil dólares por dia" é a estimativa do pior caso, não uma fatura recebida. Diga assim.

- **Hillai Ben-Sasson e Ronny Greenberg (Wiz Research), *38TB of data accidentally exposed by Microsoft AI researchers*** — Wiz Blog, 18/09/2023 · ~10 min de leitura
  https://www.wiz.io/blog/38-terabytes-of-private-data-accidentally-exposed-by-microsoft-ai-researchers
  O caso inteiro, com a linha do tempo da validade do token (2020, 2021, 2051) e a explicação de por que o Azure não consegue listar nem revogar um Account SAS sozinho.

- **Scott Piper, *flAWS*** — flaws.cloud · de 1 h 30 min a 3 h para os seis níveis
  http://flaws.cloud/
  O alvo do laboratório. A própria página diz que tudo roda numa conta só, nos subdomínios dela, e que dá para avançar só pelas dicas. No começo de cada nível ela explica como evitar o erro do anterior: é dali que sai a tabela erro → correção.

### 11.2 Servidor: endurecer uma VPS

**Sugerida**

- **David Malan, *CS50 Cybersecurity, Lecture 2: Securing Systems*, capítulo "Ports"** — YouTube, canal CS50, 01/10/2023 · trecho de 7 min 45 s, de 43:48 a 51:33
  https://www.youtube.com/watch?v=9phdZjF8qOk&t=2628s&hl=en&persist_hl=1
  O que é uma porta, do zero, para quem nunca pensou no número depois dos dois-pontos. Passa um pouco do relógio: ofereça só a quem travou no conceito.

- **David Malan, *CS50 Cybersecurity, Lecture 2: Securing Systems*, capítulo "SSH"** — YouTube, canal CS50, 01/10/2023 · trecho de 2 min 37 s, de 41:11 a 43:48
  https://www.youtube.com/watch?v=9phdZjF8qOk&t=2471s&hl=en&persist_hl=1
  Para quem nunca entrou num servidor por linha de comando: o que é o SSH e para que serve, antes de falar em endurecer. Corte em 43:48; quem quiser portas segue até 51:33.

- **The Lazy SysAdmin, *6 SSH Security Settings You Should Change!*** — YouTube, 12/11/2026 · 13 min 27 s
  https://www.youtube.com/watch?v=NFhZpMI90ng&hl=en&persist_hl=1
  O passo a passo do bloco de SSH do laboratório, com chave, senha, root, firewall, fail2ban e o teste sem se trancar do lado de fora (capítulo em 11:09).

**Citadas na aula**

- **Nmap, *Port Scanning Basics*** — Nmap Reference Guide · ~4 min de leitura
  https://nmap.org/book/man-port-scanning-basics.html
  Os seis estados de porta na fonte, as 1.000 portas do padrão, e o aviso que a aula usa: o estado é como o nmap vê a porta dali, não uma propriedade dela.

- **Ubuntu, *OpenSSH server*** — Ubuntu Server documentation · ~8 min de leitura
  https://documentation.ubuntu.com/server/how-to/security/openssh-server/
  O quadro "Important" explica a armadilha: o `Include` fica no topo do `sshd_config` e o OpenSSH usa o primeiro valor, então o arquivo da pasta `sshd_config.d/` vence o principal.

- **OpenBSD, *sshd_config(5)*** — manual do OpenSSH · consulta
  https://man.openbsd.org/sshd_config
  A referência de cada diretiva citada, com o padrão dela. Abra para conferir, não para ler inteira.

- **Ubuntu, *Automatic updates*** — Ubuntu Server documentation · ~5 min de leitura
  https://documentation.ubuntu.com/server/how-to/software/automatic-updates/
  O `unattended-upgrades` vem instalado e ligado; a página mostra onde se escolhe de quais origens ele atualiza e se ele reinicia.

- **fail2ban/fail2ban** — GitHub, licença GPL-2.0 · ~2 min no README
  https://github.com/fail2ban/fail2ban
  Leia o aviso do próprio projeto: ele reduz tentativas erradas, não conserta autenticação fraca.

- **Docker, *Linux post-installation steps*** — Docker Docs · 2 min (o aviso)
  https://docs.docker.com/engine/install/linux-postinstall/
  A fonte da frase "estar no grupo `docker` é ser root".

- **Ubuntu, *Firewall*** — Ubuntu Server documentation · ~4 min na parte do ufw
  https://ubuntu.com/server/docs/how-to/security/firewalls/
  Os comandos do ufw na fonte, inclusive o que libera o SSH só para um endereço ou uma rede.

- **Docker, *Packet filtering and firewalls*, seção "Docker and ufw"** — Docker Docs · 1 min (a seção)
  https://docs.docker.com/engine/network/packet-filtering-firewalls/
  As três frases que provam a previsão: o tráfego do contêiner é desviado na tabela `nat`, antes das cadeias do ufw, e a sua configuração de firewall é ignorada.

- **Docker, *Port publishing and mapping*** — Docker Docs · ~4 min nas seções "Publishing ports"
  https://docs.docker.com/engine/network/port-publishing/
  O quadro "publishing container ports is insecure by default", o `127.0.0.1` como saída, e o aviso sobre versões anteriores à 28.0.0.

- **OWASP, *Docker Security Cheat Sheet*, regra 5a** — OWASP Cheat Sheet Series · ~3 min (a regra)
  https://cheatsheetseries.owasp.org/cheatsheets/Docker_Security_Cheat_Sheet.html
  O mesmo problema com as opções de conserto em ordem. O resto da folha é da 11.3.

- **OpenBSD, *ssh(1)*, opção `-L`** — manual do OpenSSH · 2 min (a opção)
  https://man.openbsd.org/ssh
  O túnel da aula, na fonte: uma porta do seu computador passa a dar num endereço visto do servidor.

- **Cloudflare, *Publish a self-hosted application to the Internet*** — Cloudflare One Docs · ~5 min de leitura
  https://developers.cloudflare.com/cloudflare-one/access-controls/applications/http-apps/self-hosted-public-app/
  A política de acesso que falta a quem só criou o túnel: quem pode abrir o painel, decidido antes de o pedido chegar à máquina.

- **Tailscale, *Use ufw to lock down an Ubuntu server*** — Tailscale Docs · ~5 min de leitura
  https://tailscale.com/docs/how-to/secure-ubuntu-server-with-ufw
  A alternativa por rede privada: o SSH deixa de existir para a internet.

- **jtesta/ssh-audit** — GitHub, licença MIT · ~4 min no README
  https://github.com/jtesta/ssh-audit
  A ferramenta do laboratório, sucessora mantida do projeto original: lista os algoritmos que o servidor oferece e marca os fracos.

- **jtesta/ssh-audit, *Hardening Guides*** — seção do README · ~2 min
  https://github.com/jtesta/ssh-audit#hardening-guides
  O conserto pronto por versão de sistema vem dentro da ferramenta: `ssh-audit --get-hardening-guide "Ubuntu 24.04 Server"`. Leia cada linha antes de aplicar; o último bloco, com `iptables-persistent`, remove o ufw no Ubuntu 24.04.

- **CISOfy/lynis** — GitHub, licença GPL-3.0 · ~3 min no README
  https://github.com/CISOfy/lynis
  A auditoria do antes e depois; roda dentro da máquina e não manda nada para fora.

- **dev-sec/ansible-collection-hardening** — GitHub, licença Apache-2.0 · ~5 min
  https://github.com/dev-sec/ansible-collection-hardening
  Sirva como lista de conferência comentada, não como script para rodar às cegas.

- **Gal Nagli (Wiz Research), *Wiz Research Uncovers Exposed DeepSeek Database Leaking Sensitive Information, Including Chat History*** — Wiz Blog, 29/01/2025 · ~6 min de leitura
  https://www.wiz.io/blog/wiz-research-uncovers-exposed-deepseek-database-leak
  Da lista de subdomínios às portas 8123 e 9000, com as capturas: nenhum passo exige mais do que o aluno já sabe.

### 11.3 Contêineres e imagens

**Sugerida**

- **Anthony Sottile, *docker: secrets at build time!*** — YouTube, canal anthonywritescode, 07/06/2023 · trecho de 2 min 56 s, de 0:46 a 3:42
  https://www.youtube.com/watch?v=aK6sJDOn2Hc&t=46&hl=en&persist_hl=1
  Os dois jeitos errados, `ARG` e `COPY`, mostrados na tela com o segredo aparecendo depois. O resto do vídeo (8 min 21 s no total) mostra o `--mount=type=secret`.

- **Depot, *What Are Docker Layers Anyway?*** — YouTube, 05/08/2024 · 6 min 35 s
  https://www.youtube.com/watch?v=tQgpBRfr5EY&hl=en&persist_hl=1
  Uma imagem aberta camada por camada, com o dive. Passa um pouco do relógio: para quem não visualizou a pilha só com a conversa.

- **PowerCert, *Virtual Machines vs Containers*** — YouTube, 28/12/2022 · 8 min 57 s
  https://www.youtube.com/watch?v=eyNBf1sqdBQ&hl=en&persist_hl=1
  Animação para quem está vendo a diferença pela primeira vez. É o mesmo vídeo da 0.2: se ele já viu, pule. Fica melhor depois da aula do que no meio.

- **Liz Rice, *Containers From Scratch*, GOTO 2018** — YouTube, canal GOTO Conferences, 29/06/2018 · 42 min 53 s
  https://www.youtube.com/watch?v=8fi7uSYlOdc&hl=en&persist_hl=1
  Ela escreve um contêiner ao vivo em poucas linhas de Go. Depois disso, "contêiner é um processo do host com a visão recortada" deixa de ser frase.

**Citadas na aula**

- **Docker, *Multi-stage builds*** — Docker Docs · ~6 min de leitura
  https://docs.docker.com/build/building/multi-stage/
  O mecanismo em dois exemplos: só o último estágio vai na imagem, e `COPY --from` escolhe o que passa.

- **Next.js, *output*, seções "Automatically Copying Traced Files" e "Environment variable files"** — documentação oficial · ~4 min (as seções)
  https://nextjs.org/docs/app/api-reference/config/next-config-js/output
  O `standalone`: a pasta mínima para rodar, o que ele não copia sozinho (`public` e `.next/static`) e o que copia sem avisar, o `.env` e o `.env.production`. Vale de novo no marco `camadas`.

- **Docker, *Build secrets*** — Docker Docs · ~8 min de leitura
  https://docs.docker.com/build/building/secrets/
  A frase que decide: argumento de build e variável de ambiente são inadequados para segredo. E o `--mount=type=secret`, com os dois passos (passar no comando, usar no `RUN`).

- **wagoodman/dive** — GitHub, licença MIT · ~3 min no README
  https://github.com/wagoodman/dive
  O visor de camadas do laboratório. Ele mostra nomes de arquivo, não o conteúdo: para ler, `docker save` e `tar`.

- **Docker, *docker image save*** — Docker Docs · 1 min
  https://docs.docker.com/reference/cli/docker/image/save/
  O comando do ataque da aula é um comando comum: grava a imagem inteira, com todas as camadas, num `.tar`.

- **hadolint/hadolint** — GitHub, licença GPL-3.0 · ~3 min no README
  https://github.com/hadolint/hadolint
  O lint do Dockerfile, com o ShellCheck dentro dos `RUN`; a tabela de regras diz o que ele olha, e por ausência o que não olha.

- **Trivy, *Secret scanning*** — trivy.dev · ~5 min de leitura
  https://trivy.dev/docs/latest/guide/scanner/secret/
  Como a busca por segredo funciona (regras por formato, com as suas próprias regras como opção): é o que explica o relatório limpo com segredo dentro.

- **Trivy, *Filtering*** — trivy.dev · ~6 min de leitura
  https://trivy.dev/latest/docs/configuration/filtering/
  Severidade, `--ignore-unfixed`, arquivo de exceções e VEX: o jeito de aceitar um achado por escrito em vez de desligar o scanner.

- **Aqua Security, *GHSA-69fq-xp46-6x23*** — GitHub Security Advisory do Trivy, mar/2026 · ~6 min de leitura
  https://github.com/aquasecurity/trivy/security/advisories/GHSA-69fq-xp46-6x23
  O scanner como vítima de cadeia de suprimentos: as versões maliciosas (0.69.4 a 0.69.6), as tags reapontadas, quem não foi afetado por fixar o SHA e a exceção dos SHAs anteriores a 09/04/2025.

- **OWASP, *Docker Security Cheat Sheet*, regras 2, 3, 4, 7 e 8** — OWASP Cheat Sheet Series · ~10 min (as cinco regras)
  https://cheatsheetseries.owasp.org/cheatsheets/Docker_Security_Cheat_Sheet.html
  Usuário, capabilities, `no-new-privileges`, limites e disco só de leitura, cada uma com o equivalente no compose e no Kubernetes.

- **Docker, *Docker Engine security*** — Docker Docs · ~10 min de leitura
  https://docs.docker.com/engine/security/
  O que namespaces e capabilities garantem, e por que quem controla o daemon controla o host. A regra 1 da folha da OWASP completa: socket montado só para leitura continua sendo a API inteira.

- **Docker, *Rootless mode*** — Docker Docs · ~5 min de leitura
  https://docs.docker.com/engine/security/rootless/
  O daemon e os contêineres sem root no host, com os pré-requisitos.

- **Kubernetes, *Pod Security Standards*** — kubernetes.io · ~8 min de leitura
  https://kubernetes.io/docs/concepts/security/pod-security-standards/
  Os três níveis (Privileged, Baseline, Restricted). O Restricted é a linha de execução desta aula escrita como política de cluster.

- **Kubernetes, *Role Based Access Control Good Practices*** — kubernetes.io · ~8 min de leitura
  https://kubernetes.io/docs/concepts/security/rbac-good-practices/
  As outras duas perguntas do cluster: menor privilégio no RBAC e não montar token de ServiceAccount onde ninguém usa.

- **Codecov, *Post-Mortem / Root Cause Analysis (April 2021)*** — about.codecov.io, 2021 · ~8 min de leitura
  https://about.codecov.io/apr-2021-post-mortem/
  A causa numa linha, escrita pela empresa: a chave HMAC saiu de uma camada intermediária da imagem pública. Leia também o que mudaram depois, na parte sobre "Docker Layer Attacks".

- **Codecov, *Bash Uploader Security Update*** — about.codecov.io, 15/04/2021 · ~8 min de leitura
  https://about.codecov.io/security-update/
  As datas, o que o script alterado mandava para fora e o cliente que conferiu o hash: a defesa da 6.5 funcionando.

- **Markus Dahlmanns e outros, *Secrets Revealed in Container Images: An Internet-wide Study on Occurrence and Impact*** — arXiv 2307.03958, jul/2023 · 3 min (o resumo)
  https://arxiv.org/abs/2307.03958
  De onde vem o 8,5%: 52.107 chaves privadas e 3.158 segredos de API em imagens que qualquer um baixava.

### 11.4 Borda: WAF, DDoS, bots, cache e o caminho até a origem

**Sugerida**

- **Omer Gil, *Web Cache Deception Attack*, Black Hat USA 2017** — YouTube, canal Black Hat, 11/02/2018 · trecho de 3 min 38 s, de 5:54 a 9:32
  https://www.youtube.com/watch?v=mroq9eHFOIU&t=354&hl=en&persist_hl=1
  Quem deu nome ao ataque explica a ideia com um desenho de quem pede, quem guarda e quem lê. Corte em 9:32, antes das demonstrações.

- **NahamSec com James Kettle, *HTTP Request Smuggling Explained*** — YouTube, canal NahamSec, 04/08/2025 · trecho de 4 min 52 s, de 6:35 a 11:27
  https://www.youtube.com/watch?v=QjPFjd8GJWY&t=395&hl=en&persist_hl=1
  Smuggling explicado do zero pelo autor da pesquisa. Ofereça se a explicação em uma frase não bastou; a demonstração depois de 11:27 é para quem gostou.

- **James Kettle, *HTTP/1.1 Must Die! The Desync Endgame*, DEF CON 33** — YouTube, canal DEFCONConference, 10/10/2025 · 36 min 31 s
  https://www.youtube.com/watch?v=PUCyExOr3sE&hl=en&persist_hl=1
  A pesquisa inteira, com CDNs conhecidas caindo no palco. Não é preciso acompanhar cada variante; repare em quantas vezes o defeito é duas camadas discordando.

**Citadas na aula**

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

- **Cloudflare, *Protect your origin server*** — Cloudflare Fundamentals · ~6 min de leitura
  https://developers.cloudflare.com/fundamentals/security/protect-your-origin-server/
  A lista de vazamentos do IP da origem e a de defesas, com a frase que falta em todo tutorial: as faixas de IP são compartilhadas entre clientes, e não provam que as suas regras rodaram.

- **Cloudflare, *Authenticated Origin Pulls (mTLS)*** — Cloudflare Docs · ~4 min de leitura
  https://developers.cloudflare.com/ssl/origin-configuration/authenticated-origin-pull/
  O certificado de cliente que prova que o pedido veio da sua zona, e por que o modo global, dividido entre contas, não prova.

- **Vercel, *Reverse Proxy Servers and Vercel*** — Vercel Docs · ~4 min de leitura
  https://vercel.com/docs/security/reverse-proxy
  Por que ela desaconselha pôr outra borda na frente: o firewall passa a ver o proxy, não o visitante.

- **Vercel, *Our $1 million hacker challenge for React2Shell*** — Vercel Blog, dez/2025 · ~8 min de leitura
  https://vercel.com/blog/our-million-dollar-hacker-challenge-for-react2shell
  O provedor contando quantas vezes o próprio WAF foi contornado, e por que pôs uma segunda defesa dentro do runtime.

- **Vercel, *React2Shell Security Bulletin*** — Vercel Knowledge Base, dez/2025 · ~6 min de leitura
  https://vercel.com/kb/bulletin/react2shell
  A frase para mostrar ao cliente: atualizar é a única correção completa, e regra de WAF não garante proteção contra toda variante.

- **Cloudflare, *Cloudflare outage on December 5, 2025*** — Cloudflare Blog, 05/12/2025 · ~8 min de leitura
  https://blog.cloudflare.com/5-december-2025-outage/
  O preço da pressa: o aumento do pedaço do corpo examinado (de 128 KB para 1 MB) e a queda que veio da mudança feita junto.

- **PortSwigger, *DNS settings*, seção "Hostname resolution overrides"** — Burp Suite Documentation · ~1 min (a seção)
  https://portswigger.net/burp/documentation/desktop/settings/network/dns
  Como dar um nome ao IP da VM só dentro do Burp, sem mexer no arquivo `hosts` do computador.

### 11.5 Domínio, DNS e email

**Sugerida**

- **NetworkChuck, *subdomain takeover (stealing websites)*** — YouTube, 14/11/2022 · trecho de 2 min 15 s, de 0:18 a 2:33
  https://www.youtube.com/watch?v=GH6O3oBZLK8&t=18&hl=en&persist_hl=1
  A ideia e o perigo em dois capítulos curtos. Corte em 2:33, onde começa o patrocínio; a demonstração que vem depois não se repete contra domínio alheio.

- **Learn and Test DMARC** — learndmarc.com · ~5 min, interativo, gratuito
  https://www.learndmarc.com/
  O melhor começo para quem nunca viu isso: ele manda um email para o endereço que a página mostra e assiste à conversa entre os servidores, com SPF, DKIM e DMARC conferidos um a um. Também aceita o cabeçalho colado. Use um email de teste, sem dado de cliente.

- **Jason Rebholz, *What is SPF, DKIM, DMARC, and BIMI*** — YouTube, canal Teach Me Cyber, 17/02/2024 · trecho de 3 min 31 s, de 0:30 a 4:01
  https://www.youtube.com/watch?v=IXF3YucGy7M&t=30&hl=en&persist_hl=1
  Os três registros, um capítulo para cada. É anterior à RFC 9989: se falar em porcentagem, é a marca que saiu.

- **Solyd Offensive Security, *Subdomain Takeover: Tomando Controle de Subdomínios*** — YouTube, em português, 09/09/2022 · 10 min 41 s
  https://www.youtube.com/watch?v=md6gWVICglo&hl=en&persist_hl=1
  O mesmo ataque demonstrado em ambiente do próprio instrutor, do registro órfão à página no ar. Assista pelo lado de quem vai limpar a zona depois.

**Citadas na aula**

- **Let's Encrypt, *Certification Authority Authorization (CAA)*** — letsencrypt.org · ~5 min de leitura
  https://letsencrypt.org/docs/caa/
  O que escrever no registro, como a CA procura subindo pelo nome e os erros que fazem a renovação falhar.

- **Vercel, *Troubleshooting domains*, seção "Missing CAA records"** — Vercel Docs · ~2 min (a seção)
  https://vercel.com/docs/domains/troubleshooting
  As três autoridades que a Vercel usa e a linha exata de CAA para cada uma. Confira a lista antes de publicar: ela muda.

- **RFC 8659, *DNS Certification Authority Authorization (CAA) Resource Record*** — IETF, nov/2019 · consulta; a seção 3 em 3 min
  https://www.rfc-editor.org/rfc/rfc8659.html
  A regra de subir até o domínio de cima, na fonte.

- **crt.sh, *Certificate Search*** — crt.sh · ferramenta
  https://crt.sh/
  A busca nos logs de CT já usada na 3.2; aqui ela lista os subdomínios do laboratório.

- **OWASP, *Subdomain Takeover Prevention Cheat Sheet*** — OWASP Cheat Sheet Series · ~8 min de leitura
  https://cheatsheetseries.owasp.org/cheatsheets/Subdomain_Takeover_Prevention_Cheat_Sheet.html
  A ordem de ligar e desligar recurso e registro, e o inventário que torna a conferência possível.

- **MDN, *Subdomain takeover*** — MDN Web Docs · ~5 min de leitura
  https://developer.mozilla.org/en-US/docs/Web/Security/Attacks/Subdomain_takeover
  O que o atacante ganha além da página: cookies do domínio, XSS e CSP contornada. Com a comparação da tomada, boa para explicar ao cliente.

- **OWASP, *Test for Subdomain Takeover* (WSTG-CONF-10)** — Web Security Testing Guide v4.2 · ~6 min de leitura
  https://wstg.owasp.org/v4.2/4-Web_Application_Security_Testing/02-Configuration_and_Deployment_Management_Testing/10-Test_for_Subdomain_Takeover
  O teste no formato que a 12.1 vai usar, com a variante do `NS` pendurado. A parte de reivindicar o recurso não se faz nesta aula.

- **EdOverflow/can-i-take-over-xyz** — GitHub · consulta
  https://github.com/EdOverflow/can-i-take-over-xyz
  A lista por serviço, com o próprio aviso de que não garante exatidão. Vários estão como "edge case", inclusive Vercel, Netlify e GitHub Pages: motivo a mais para não contar com a plataforma.

- **GitHub, *Verifying your custom domain for GitHub Pages*** — GitHub Docs · ~3 min de leitura
  https://docs.github.com/en/pages/configuring-a-custom-domain-for-your-github-pages-site/verifying-your-custom-domain-for-github-pages
  O TXT de verificação que impede outra conta de publicar no seu nome: exemplo da defesa do lado da plataforma.

- **RFC 7208, *Sender Policy Framework (SPF)*, seção 4.6.4** — IETF, abr/2014 · 3 min (a seção)
  https://www.rfc-editor.org/rfc/rfc7208.html
  O teto de 10 termos com consulta e o `permerror` quando passa.

- **RFC 6376, *DomainKeys Identified Mail (DKIM) Signatures*** — IETF, set/2011 · consulta; ~5 min na introdução e no `d=`/`s=`
  https://www.rfc-editor.org/rfc/rfc6376.html
  O que a assinatura cobre e para que serve o seletor. Para conferir, não para ler inteira.

- **RFC 9989, *Domain-Based Message Authentication, Reporting, and Conformance (DMARC)*** — IETF, mai/2026 · ~10 min nas seções 4.4, 4.7, 7.4 e no apêndice A.6
  https://www.rfc-editor.org/rfc/rfc9989.html
  O padrão atual: alinhamento, as marcas `p`, `np` e `t`, por que `pct` saiu, e a seção 7.4, sobre `p=reject`: nunca só com SPF, e a ressalva para domínio de gente que escreve em listas de discussão, com o mês em cada degrau.

- **RFC 8461, *SMTP MTA Strict Transport Security (MTA-STS)*** — IETF, set/2018 · consulta; 2 min no resumo e na introdução
  https://www.rfc-editor.org/rfc/rfc8461.html
  O extra que pede TLS conferido a quem entrega email para você. Só para quem perguntar.

- **BIMI Group** — bimigroup.org · consulta
  https://bimigroup.org/
  O outro extra: o logotipo na caixa de entrada. Só depois do DMARC em `quarantine` ou `reject`.

- **RFC 9990, *DMARC Aggregate Reporting*** — IETF, mai/2026 · consulta
  https://www.rfc-editor.org/rfc/rfc9990.html
  O formato do relatório que chega no `rua`, para quem quiser ler o XML à mão uma vez.

- **domainaware/parsedmarc** — GitHub, licença Apache-2.0 · ~4 min no README
  https://github.com/domainaware/parsedmarc
  O leitor aberto que transforma os XML em tabela: é onde os três grupos aparecem.

- **Google, *Email sender guidelines*** — Gmail Help · ~8 min de leitura
  https://support.google.com/a/answer/81126
  As exigências de quem manda mais de 5 mil mensagens por dia, desde 01/02/2024. Repare que a política pode ser `none`.

- **Nodemailer, *Message configuration*** — nodemailer.com · ~4 min de leitura
  https://nodemailer.com/message
  Os campos `from`, `replyTo` e `subject` como valores separados: é usar isso, e não concatenar texto, que fecha a injeção de cabeçalho.

- **GitLab, *Postmortem of database outage of January 31*** — GitLab Blog, 10/02/2017 · ~2 min no trecho sobre os emails
  https://about.gitlab.com/blog/postmortem-of-database-outage-of-january-31/
  "Why were the Emails rejected?": os avisos do backup barrados pelo DMARC. O caso inteiro é da 13.3.

- **Nati Tal e Oleg Zaytsev (Guardio Labs), *"SubdoMailing": Thousands of Hijacked Major-Brand Subdomains Found Bombarding Users With Millions of Malicious Emails*** — guard.io, 26/02/2024 · ~15 min de leitura
  https://guard.io/labs/subdomailing-thousands-of-hijacked-major-brand-subdomains-found-bombarding-users-with-millions
  A investigação inteira, com as consultas DNS na tela: o CNAME da MSN e o SPF da Swatch. Vale refazer o raciocínio, nunca a reivindicação.

- **domainaware/checkdmarc** — GitHub, licença Apache-2.0 · ~4 min no README
  https://github.com/domainaware/checkdmarc
  Confere SPF (com a contagem de consultas) e DMARC, já com as regras da RFC 9989. Não confere DKIM, porque o seletor não se descobre de fora.

## Módulo 12

### 12.1 Metodologia e reconhecimento

**Sugerida**

- **NahamSec, *What is Fuzzing (using ffuf)*** — YouTube · 13 min
  https://www.youtube.com/watch?v=0v1CTSyRpMU&hl=en&persist_hl=1
  Fuzzing apresentado do começo, com a mesma ferramenta do laboratório. O mais acessível dos três, para quem nunca rodou um fuzzer.

- **Jason Haddix, *The Bug Hunter's Methodology - Application Analysis*** — HackerOne, YouTube · 47 min
  https://www.youtube.com/watch?v=FqnSAa2KmBI&hl=en&persist_hl=1
  Como um caçador experiente estuda o app antes de atacar: as perguntas sobre o sistema que viram o mapa. Serve também para a 12.3.

- **Jason Haddix, *Modern Recon for Red Teams and Pentesters*** — Wild West Hackin' Fest, YouTube · 50 min
  https://www.youtube.com/watch?v=B1YcflQRvOI&hl=en&persist_hl=1
  Reconhecimento no nível da organização (domínios, subdomínios, ativos). Mais largo que o laboratório; vale para quem cuida de vários sistemas de clientes.

**Citadas na aula**

- **OWASP, *Web Security Testing Guide v4.2*** — wstg.owasp.org · consulta
  https://wstg.owasp.org/v4.2/
  O roteiro da trilha daqui em diante: o capítulo 4 traz as 12 categorias com os IDs que o relatório cita; o capítulo 5, o relatório (12.4).

- **OWASP, *Web Security Testing Guide* (página do projeto)** — owasp.org · ~3 min de leitura
  https://owasp.org/projects/web-security-testing-guide
  Situação das versões: 4.2 estável, 5.0 em desenvolvimento, com outra numeração de casos. Os IDs da trilha são os da 4.2.

- **crt.sh, *Certificate Search*** — Sectigo · ferramenta
  https://crt.sh/
  Busca nos logs de Certificate Transparency; `%.dominio` lista todo nome que já ganhou certificado. Só no domínio dele.

- **projectdiscovery/subfinder** — GitHub, MIT · README ~5 min
  https://github.com/projectdiscovery/subfinder
  Enumeração passiva de subdomínios a partir de várias fontes; algumas exigem chave de API, e sem chave ele roda com as abertas.

- **OWASP WSTG-INFO-05, *Review Webpage Content for Information Leakage*** — wstg.owasp.org · ~8 min de leitura
  https://wstg.owasp.org/v4.2/4-Web_Application_Security_Testing/01-Information_Gathering/05-Review_Webpage_Content_for_Information_Leakage
  O que o front entrega a quem lê: comentários, JS, source maps, chaves. O caso de teste que o mapa dele cita.

- **Next.js, *productionBrowserSourceMaps*** — nextjs.org, docs · ~2 min de leitura
  https://nextjs.org/docs/app/api-reference/config/next-config-js/productionBrowserSourceMaps
  Source map no navegador vem desligado no build de produção; é esta opção que alguém liga e esquece.

- **projectdiscovery/katana** — GitHub, MIT · README ~8 min
  https://github.com/projectdiscovery/katana
  Crawler com análise de JS (`-jc`) e arquivos conhecidos (`-kf`, que pede profundidade 3 ou mais, o padrão). O `-duf` desliga o filtro que esconde rotas com resposta repetida; a lista de opções do README é a referência do laboratório.

- **ffuf/ffuf** — GitHub, MIT · README ~8 min
  https://github.com/ffuf/ffuf
  Fuzzing de rotas e de parâmetros; filtros por status, tamanho e palavras, e a autocalibração (`-ac`) que tira o ruído do 200 universal.

- **danielmiessler/SecLists** — GitHub, MIT · consulta
  https://github.com/danielmiessler/SecLists
  As listas do laboratório, em `Discovery/Web-Content/` (`quickhits.txt`, `common.txt`, `api/api-endpoints.txt`).

- **projectdiscovery/httpx** — GitHub, MIT · README ~5 min
  https://github.com/projectdiscovery/httpx
  Sondagem de hosts: status, título, tecnologia.

- **OWASP WSTG-CONF-04, *Review Old Backup and Unreferenced Files for Sensitive Information*** — wstg.owasp.org · ~10 min de leitura
  https://wstg.owasp.org/v4.2/4-Web_Application_Security_Testing/02-Configuration_and_Deployment_Management_Testing/04-Review_Old_Backup_and_Unreferenced_Files_for_Sensitive_Information
  O caso de teste do arquivo que ninguém linkou e o servidor entrega.

- **HackerOne, relatório 2383486, *Insecure S3 Bucket Exposing Git Directory in Mozilla Foundation Infographics Project*** — hackerone.com, divulgado em 13/03/2024 · ~4 min de leitura
  https://hackerone.com/reports/2383486
  O caso real da aula: `/.git` acessível num bucket com listagem fechada, baixado inteiro com GitDump; resolvido, severidade baixa.

- **OWASP WSTG-INFO-06, *Identify Application Entry Points*** — wstg.owasp.org · ~8 min de leitura
  https://wstg.owasp.org/v4.2/4-Web_Application_Security_Testing/01-Information_Gathering/06-Identify_Application_Entry_Points
  Como listar pontos de entrada e parâmetros antes de testar: a base do mapa de superfície.

- **projectdiscovery/nuclei** — GitHub, MIT · README ~6 min
  https://github.com/projectdiscovery/nuclei
  O scanner por templates; os da comunidade cobrem CVE, painel e exposição.

- **ProjectDiscovery, *Templates: introduction*** — docs.projectdiscovery.io · ~10 min de leitura
  https://docs.projectdiscovery.io/templates/introduction
  Estrutura de um template (`id`, `info`, `http`, `matchers`): o que ele precisa para escrever os dois do laboratório.

### 12.2 Teste guiado, exploração com prova mínima e o agente como assistente

**Sugerida**

- **InsiderPhD, *Still not found your first bug? Try IDORs*** — YouTube, com a Bugcrowd · 23 min
  https://www.youtube.com/watch?v=8Uva1su3goc&hl=en&persist_hl=1
  Feito para iniciante: por que o teste de autorização é tedioso, difícil de automatizar e, por isso mesmo, o melhor começo. É o argumento do `por-categoria`.

- **LiveOverflow, *How To Learn Hacking With CTFs*** — YouTube · 8 min
  https://www.youtube.com/watch?v=Lus7aNf2xDg&hl=en&persist_hl=1
  Como aprender com desafio sem decorar solução: tentar antes, ler a resolução dos outros depois. Vale para o Juice Shop de hoje.

- **Björn Kimminich, *Pwning OWASP Juice Shop*** — livro on-line, gratuito · consulta
  https://pwning.owasp-juice.shop/companion-guide/latest/introduction/README.html
  O guia oficial, com dicas e soluções. Só depois das duas horas: antes, estraga o treino.

**Citadas na aula**

- **OWASP, *WSTG v4.2, Web Application Security Testing*** — wstg.owasp.org · consulta
  https://wstg.owasp.org/v4.2/4-Web_Application_Security_Testing/
  As 12 categorias com os casos de teste. Ele abre as de autorização (4.5) e lógica (4.10) primeiro.

- **OWASP, *WSTG v4.2, checklist*** — GitHub · consulta
  https://github.com/OWASP/wstg/tree/v4.2/checklist
  A lista de casos em Markdown (`Testing_Checklist.md`) e em planilha, com um espaço de situação em que você escreve passou, falhou, não se aplica ou não testado. Use esta, da v4.2: a do ramo principal é da 5.0, com outros números.

- **Securitum, *Security report: eventory.cc*** — no repositório public-pentesting-reports, 2019, reteste em jan/2020 · 25 páginas; ~5 min nas pp. 7 a 13
  https://github.com/juliocesarfort/public-pentesting-reports/blob/master/Securitum/enventory-sample-pentest-report.pdf
  O caso real da cadeia está em EVENTORY-004 (p. 13): troca de email sem confirmação mais um subdomínio interno que confia no domínio do email.

- **OWASP WSTG-ATHZ-04, *Testing for Insecure Direct Object References*** — wstg.owasp.org · ~4 min de leitura
  https://wstg.owasp.org/v4.2/4-Web_Application_Security_Testing/05-Authorization_Testing/04-Testing_for_Insecure_Direct_Object_References/
  O teste com dois usuários próprios: a forma da prova mínima em autorização.

- **ZAP, *ZAP - Full Scan*** — zaproxy.org, docs · ~4 min de leitura
  https://www.zaproxy.org/docs/docker/full-scan/
  O aviso que importa: faz ataques de verdade e pode rodar por muito tempo. As opções `-j` (spider moderno, para SPA) e `-n`/`-U` (contexto e usuário) explicam o que ele não vê por padrão.

- **PortSwigger, *Burp Suite Community Edition*** — portswigger.net · ~2 min de leitura
  https://portswigger.net/burp/communitydownload
  A tabela Community contra Professional: Intruder em versão de demonstração e nada de arquivo de projeto. Por isso a evidência vai para arquivo na hora.

- **PortSwigger, *Sending grouped HTTP requests*** — Burp docs · ~4 min de leitura
  https://portswigger.net/burp/documentation/desktop/tools/repeater/send-group
  O envio em paralelo no Repeater, que cobre o teste de corrida sem extensão.

- **ZAP, *Access Control Testing*** — zaproxy.org, docs · ~3 min de leitura
  https://www.zaproxy.org/docs/desktop/addons/access-control-testing/
  O complemento que compara o acesso de cada usuário. Mostra bem o ponto do marco: a ferramenta confere, mas a regra quem escreve é ele.

- **sqlmap, *Usage*** — GitHub, wiki do projeto · trecho *Risk*, ~1 min
  https://github.com/sqlmapproject/sqlmap/wiki/Usage
  O aviso da própria ferramenta: no risco 3, um teste com `OR` dentro de um `UPDATE` pode alterar a tabela inteira.

- **PortSwigger, *Turbo Intruder*** — GitHub · README ~3 min
  https://github.com/PortSwigger/turbo-intruder
  A extensão para quando a corrida precisa de script ou de muitas tentativas. Não é necessária hoje.

- **Romain Gaucher, Vasilii Ermilov e Clint Gibler, *Finding vulnerabilities in modern web apps using Claude Code and OpenAI Codex*** — Semgrep, 02/09/2025 · ~4 min no TL;DR
  https://semgrep.dev/blog/2025/finding-vulnerabilities-in-modern-web-apps-using-claude-code-and-openai-codex/
  Os números da aula (46 reais, 14% de acerto, 22% em IDOR, 3/6/11 achados com o mesmo prompt), com Sonnet 4 e o4-mini, em aplicações Python, e o aviso de que os modelos já viram o Juice Shop.

- **Daniel Stenberg, *Death by a thousand slops*** — daniel.haxx.se, 14/07/2025 · ~6 min de leitura
  https://daniel.haxx.se/blog/2025/07/14/death-by-a-thousand-slops/
  O custo do relatório inventado visto por quem recebe: 20% de lixo, 5% de válidos, três a quatro pessoas por relatório.

- **Daniel Stenberg, *The end of the curl bug-bounty*** — daniel.haxx.se, 26/01/2026 · ~5 min de leitura
  https://daniel.haxx.se/blog/2026/01/26/the-end-of-the-curl-bug-bounty/
  O anúncio do fim da recompensa em dinheiro, com a data que a aula cita (31/01/2026) e o motivo: tirar o incentivo de mandar relato inventado.

- **Daniel Stenberg, *High-Quality Chaos*** — daniel.haxx.se, 22/04/2026 · ~5 min de leitura
  https://daniel.haxx.se/blog/2026/04/22/high-quality-chaos/
  A virada: o lixo sumiu, o volume dobrou e a taxa de confirmação voltou a 15 ou 16%.

- **Daniel Stenberg, *curl on OSS-Scanner*** — daniel.haxx.se, 18/11/2026 · ~6 min de leitura
  https://daniel.haxx.se/blog/2026/11/18/curl-on-oss-scanner/
  Os 45 achados de um scanner de IA triados um a um: 5 confirmados, 36 só bugs. O retrato da gravidade inflada.

- **OWASP Juice Shop** — GitHub, MIT · consulta
  https://github.com/juice-shop/juice-shop
  O alvo da oficina; a imagem é a versão fixada na 0.2.

- **OWASP crAPI** — GitHub, Apache-2.0 · consulta
  https://github.com/OWASP/crAPI
  A alternativa para quem quer o mini-pentest numa API.

### 12.3 Caçar sem pista: o Balcão cego e os mystery labs

**Sugerida**

- **Jason Haddix, *The Bug Hunter's Methodology - Application Analysis*** — HackerOne, YouTube · 47 min
  https://www.youtube.com/watch?v=FqnSAa2KmBI&hl=en&persist_hl=1
  As perguntas que um caçador faz ao aplicativo antes do primeiro payload. Se ele já viu na 12.1, reveja só a parte das perguntas, agora com o caderno de hipóteses na mão.

**Citadas na aula**

- **PortSwigger, *Mystery lab challenge*** — Web Security Academy · ferramenta, gratuita com conta
  https://portswigger.net/web-security/mystery-lab-challenge
  Um lab aleatório com título e descrição escondidos; a página diz que é para treinar reconhecimento e análise. É a parte (b) do laboratório.

- **PortSwigger, *Burp Suite Certified Practitioner*** — Web Security Academy · ~3 min de leitura
  https://portswigger.net/web-security/certification
  A certificação, paga e opcional, cuja preparação exige cinco mystery labs de nível practitioner: quem certifica gente também acha que treinar com rótulo não basta.

- **OWASP WSTG v4.2, *Introduction to Business Logic*** — wstg.owasp.org · ~6 min de leitura
  https://wstg.owasp.org/v4.2/4-Web_Application_Security_Testing/10-Business_Logic_Testing/00-Introduction_to_Business_Logic/
  Por que falha de lógica exige conhecer o negócio e não aparece em scanner.

- **OWASP, *Web Security Testing Guide v4.2*** — wstg.owasp.org · consulta
  https://wstg.owasp.org/v4.2/
  O controle de cobertura: no fim, ele percorre as categorias e marca onde o teste não chegou.

- **PortSwigger, *Comparer*** — Burp docs · ~3 min de leitura
  https://portswigger.net/burp/documentation/desktop/tools/comparer
  A ferramenta que mostra a diferença entre duas respostas, por palavra ou por byte.

- **Quitten/Autorize** — GitHub · README ~5 min
  https://github.com/Quitten/Autorize
  Extensão do Burp que repete cada requisição com a sessão do papel mais fraco e sem sessão. Aponta candidatos; quem decide é a matriz.

- **PortSwigger, *Examples of business logic vulnerabilities*** — Web Security Academy · ~10 min de leitura
  https://portswigger.net/web-security/logic-flaws/examples
  Escrita para quem está começando: cada falha nasce de uma suposição errada do dev, e as listas de perguntas no meio do texto servem de roteiro. Se ele já leu na 7.6, reveja só as perguntas.

- **X41 D-Sec, *Penetration Test on Backstage*** — no repositório public-pentesting-reports, 24/08/2022 · 63 páginas; ~4 min nas pp. 9 e 10
  https://github.com/juliocesarfort/public-pentesting-reports/blob/master/X41%20D-Sec/X41-Backstage-Audit-2022-Final-Report-PUBLIC.pdf
  A seção 2.4, *Coverage*, diz qual pergunta do escopo não foi respondida e por quê. É o modelo de "onde o teste não chegou".

### 12.4 Relatório, severidade, priorização e divulgação

**Sugerida**

- **The Cyber Mentor, *Writing a Pentest Report*** — YouTube, 2019 · 16 min
  https://www.youtube.com/watch?v=EOoBAq6z4Zk&hl=en&persist_hl=1
  Um profissional percorre um relatório de exemplo, parte por parte, para quem está começando. No meio da aula bastam os cinco primeiros minutos; o resto serve antes da fluência. O relatório aberto no vídeo está no link da descrição.

- **Daniel Stenberg, *"ignore the slop"*** — daniel.haxx.se, 22/10/2026 · ~4 min de leitura
  https://daniel.haxx.se/blog/2026/10/22/ignore-the-slop/
  Por que descartar um relato só por ser de IA deixa falha real aberta, e o que ele pede de quem reporta.

- **Max Burkhardt, *Information security in real life*** — MIT 6.858, YouTube, 2020 · 90 min
  https://www.youtube.com/watch?v=iGh-P3lEU_0&hl=en&persist_hl=1
  Aula de quem faz segurança dentro de empresa: como risco vira prioridade e conversa com o resto do time. Longo; é para a semana, não para hoje.

**Citadas na aula**

- **OWASP WSTG v4.2, *Reporting*** — wstg.owasp.org · ~5 min de leitura
  https://wstg.owasp.org/v4.2/5-Reporting/
  A estrutura sugerida, com o que vai no sumário do executivo e no achado do técnico, e o lembrete de cifrar o relatório.

- **Securitum, *Security report: eventory.cc*** — no repositório public-pentesting-reports, 2019, reteste em jan/2020 · 25 páginas; ~4 min nas pp. 4 e 12
  https://github.com/juliocesarfort/public-pentesting-reports/blob/master/Securitum/enventory-sample-pentest-report.pdf
  O modelo do caso real: sumário de uma página e o achado do reset por `Host`, com requisição, log e correção.

- **juliocesarfort/public-pentesting-reports** — GitHub · consulta
  https://github.com/juliocesarfort/public-pentesting-reports
  Centenas de relatórios reais publicados por consultorias. Dois ou três bastam para ele achar o formato dele.

- **FIRST, *CVSS v4.0 Specification Document*** — first.org, versão 1.2 · ~10 min nas métricas base
  https://www.first.org/cvss/v4.0/specification-document
  A fonte de cada métrica, do significado de CVSS-B e CVSS-BTE e da faixa de nota (alta de 7.0 a 8.9, crítica de 9.0 a 10.0).

- **FIRST, *CVSS v4.0 Calculator*** — first.org · ferramenta
  https://www.first.org/cvss/calculator/4.0
  Onde ele monta o vetor da fluência. Cada opção mostra a definição ao passar o mouse. Para abrir um vetor pronto, ponha-o no endereço depois do `#`; para copiar, clique no vetor.

- **FIRST, *CVSS v4.0 Examples*** — first.org · consulta
  https://www.first.org/cvss/v4.0/examples
  Falhas reais já pontuadas, com a justificativa de cada métrica. Procure a CVE-2022-21500: exige login, mas o cadastro é livre, e por isso recebe `PR:N`.

- **CISA, *Known Exploited Vulnerabilities Catalog*** — cisa.gov · ferramenta
  https://www.cisa.gov/known-exploited-vulnerabilities-catalog
  Busque com ele o nome de algo que ele usa: React, n8n, Vite, WordPress.

- **FIRST, *Using EPSS*** — first.org · ~8 min de leitura
  https://www.first.org/epss/using-epss
  Como ler a probabilidade, por que 50% como corte ignora quase tudo, e o que o EPSS não mede (o seu ambiente e o estrago).

- **FIRST, *EPSS Frequently Asked Questions*** — first.org · ~5 min de leitura
  https://www.first.org/epss/faq
  Probabilidade contra percentil, e por que quase toda nota fica perto de zero.

- **CISA, *BOD 26-04: Prioritizing Security Updates Based on Risk*** — cisa.gov, 10/06/2026 · ~4 min na tabela 1
  https://www.cisa.gov/news-events/directives/bod-26-04-prioritizing-security-updates-based-risk
  As quatro perguntas e os prazos. Vale só para agências federais dos EUA; aqui entra como raciocínio emprestado.

- **NIST, *NIST Updates NVD Operations to Address Record CVE Growth*** — nist.gov, 15/04/2026 · ~4 min de leitura
  https://www.nist.gov/news-events/news/2026/04/nist-updates-nvd-operations-address-record-cve-growth
  Por que um CVE novo pode aparecer sem nota do NVD, e quais continuam sendo detalhados.

- **IETF, *RFC 9116: A File Format to Aid in Security Vulnerability Disclosure*** — rfc-editor.org, abr/2022 · consulta
  https://www.rfc-editor.org/rfc/rfc9116.html
  O `security.txt` da 1.4, agora para o produto dele.

- **GitHub, *Adding a security policy to your repository*** — docs.github.com · ~3 min de leitura
  https://docs.github.com/en/code-security/how-tos/report-and-fix-vulnerabilities/configure-vulnerability-reporting/add-security-policy
  Onde mora o `SECURITY.md` e o que pôr nele.

- **GitHub, *Configuring private vulnerability reporting for a repository*** — docs.github.com · ~3 min de leitura
  https://docs.github.com/en/code-security/how-tos/report-and-fix-vulnerabilities/configure-vulnerability-reporting/configure-for-a-repository
  O canal privado em repositório público, com formulário que pode exigir prova de conceito.

- **GitHub, *About repository security advisories*** — docs.github.com · ~4 min de leitura
  https://docs.github.com/en/code-security/concepts/vulnerability-reporting-and-management/repository-security-advisories
  O GitHub como autoridade que emite CVE para projeto público: o caminho quando o problema está numa biblioteca.

- **Troy Hunt, *Beg Bounties*** — troyhunt.com, nov/2021 · ~8 min de leitura
  https://www.troyhunt.com/beg-bounties/
  Como é o pedido de dinheiro por um cabeçalho ausente, e por que mesmo assim ele mantém o `security.txt`.

- **curl, *Vulnerability Disclosure Policy*** — curl.se · ~5 min de leitura
  https://curl.se/dev/vuln-disclosure.html
  Uma política real de 2026: sem recompensa, voz humana no relato, e grave em privado com baixo e médio em público. É também onde o projeto explica por que não usa CVSS.

- **reddelexc/hackerone-reports** — GitHub · consulta
  https://github.com/reddelexc/hackerone-reports
  Índice de relatórios divulgados no HackerOne, por classe e por programa: como escreve quem recebe por isso.

## Módulo 13

### 13.1 Logs, auditoria, alertas e iscas

**Sugerida**

- **Skip to Secure, *Digital Tripwires: Know When a Hacker is Inside*** — YouTube, mar/2026 · 2 min 34 s
  https://www.youtube.com/watch?v=2qaEigwKCs0&hl=en&persist_hl=1
  Uma isca criada e disparada ao vivo no Canarytokens, e a ideia que fica: onde você põe a isca diz em que etapa o invasor está.

- **Max Burkhardt, *Information security in real life*, aula convidada do 6.858** — MIT, YouTube, abr/2020 · 1 h 30 min 08 s no total, trecho de 9 min 43 s, de 33:53 a 43:36
  https://www.youtube.com/watch?v=iGh-P3lEU_0&hl=en&persist_hl=1&t=2033
  Quem cuidava disso no Airbnb mostra o que o log padrão de um servidor web não responde e o que muda quando cada linha ganha o usuário e o dispositivo: duas contas no mesmo aparelho em seis segundos.

**Citadas na aula**

- **OWASP, *A09:2025 Security Logging and Alerting Failures*** — OWASP Top 10:2025 · ~6 min de leitura
  https://top10.owasp.org/2025/A09_2025-Security_Logging_and_Alerting_Failures/
  A lista do que conta como falha, do login que falhou e ninguém gravou ao teste de invasão que não disparou alerta; a seção "How to prevent" é de onde saem a tabela só de inserção e as iscas desta aula. É a melhor leitura para começar: curta e quase sem jargão.

- **OWASP, *Logging Cheat Sheet* — seções "Which events to log" e "Event attributes"** — OWASP Cheat Sheet Series · ~8 min (as duas seções)
  https://cheatsheetseries.owasp.org/cheatsheets/Logging_Cheat_Sheet.html
  Quem, o quê, quando e de onde, campo por campo. É a fonte da lista de eventos que o aluno adapta ao sistema dele.

- **Supabase, *Logs in Studio* — seção "Missing results"** — Supabase Docs · ~2 min (a seção)
  https://supabase.com/docs/guides/observability/logs
  A tabela de retenção por plano e a frase que vale a aula: resultado vazio não prova que o usuário não fez nada.

- **Supabase, *Auth Audit Logs*** — Supabase Docs · ~4 min de leitura
  https://supabase.com/docs/guides/auth/audit-logs
  O que o Auth registra sozinho, a opção que grava ou não na tabela `auth.audit_log_entries` e o aviso de que o IP vem vazio na maioria dos logins.

- **Vercel, *Runtime Logs* — seção "Limits"** — Vercel Docs · ~2 min (a seção)
  https://vercel.com/docs/logs/runtime
  A retenção por plano: 1 hora no Hobby, 1 dia no Pro (30 com o Observability Plus, pago à parte). A tabela de campos mostra também o *Search Params*, a prova de que a plataforma guarda a query da URL. É o argumento mais curto para mandar os logs para fora.

- **GitHub, *Reviewing your security log*** — GitHub Docs · ~6 min de leitura
  https://docs.github.com/en/authentication/keeping-your-account-and-data-secure/reviewing-your-security-log
  O log da conta do próprio aluno, com 90 dias: ele pode abrir agora e ver o que já está registrado sobre ele.

- **GitHub, *Reviewing the audit log for your organization*** — GitHub Docs · ~3 min no começo da página
  https://docs.github.com/en/organizations/keeping-your-organization-secure/managing-security-settings-for-your-organization/reviewing-the-audit-log-for-your-organization
  O mesmo para uma organização: 180 dias, visível só para os donos dela, com exportação em JSON ou CSV.

- **OWASP, *Logging Cheat Sheet* — seção "Data to exclude"** — OWASP Cheat Sheet Series · ~3 min (a seção)
  https://cheatsheetseries.owasp.org/cheatsheets/Logging_Cheat_Sheet.html
  Sessão, senha, token, string de conexão, dado pessoal e valor sensível na query: o que sai ou vai mascarado.

- **MDN, *Referrer-Policy*** — MDN Web Docs · ~5 min de leitura
  https://developer.mozilla.org/en-US/docs/Web/HTTP/Reference/Headers/Referrer-Policy
  O que o navegador manda no `Referer` em cada política e qual é o padrão hoje: a URL inteira, com a query, para a mesma origem; só a origem para qualquer outra.

- **Brasil, *Lei 12.965/2014 (Marco Civil da Internet)*, art. 15** — Planalto · ~2 min (o artigo)
  https://www.planalto.gov.br/ccivil_03/_ato2011-2014/2014/lei/l12965.htm
  O dever de guardar registros de acesso a aplicações por 6 meses, sob sigilo, e para quem ele vale. Leitura de lei; a dúvida vai para o jurídico.

- **PostgreSQL, *CREATE TRIGGER*** — documentação do PostgreSQL · ~3 min na tabela do começo
  https://www.postgresql.org/docs/current/sql-createtrigger.html
  Quais comandos disparam cada tipo de trigger; a linha do `TRUNCATE`, só `FOR EACH STATEMENT`, é a que quase todo mundo esquece na tabela de auditoria.

- **MITRE, *CWE-117: Improper Output Neutralization for Logs*** — CWE · ~4 min de leitura
  https://cwe.mitre.org/data/definitions/117.html
  O exemplo do log forjado por uma quebra de linha no nome do usuário, e o que a codificação resolve. Só para quem quiser o detalhe avançado do marco.

- **Supabase, *PGAudit: Postgres Auditing*** — Supabase Docs · ~8 min de leitura
  https://supabase.com/docs/guides/database/extensions/pgaudit
  Como limitar a auditoria a uma role e a uma tabela, e por que registrar as linhas devolvidas ou os parâmetros expõe o que não devia estar em log.

- **Supabase, *Log Drains*** — Supabase Docs · ~6 min de leitura
  https://supabase.com/docs/guides/observability/log-drains
  A cópia que sai da conta enquanto o evento acontece: destinos, planos (a partir do Pro) e formato.

- **Vercel, *Drains*** — Vercel Docs · ~5 min de leitura
  https://vercel.com/docs/drains
  O mesmo do lado da Vercel; note que o drain dos logs de auditoria da conta só existe no Enterprise.

- **David Wagner, Nicholas Weaver, Peyrin Kao et al., *Computer Security (CS 161)*, cap. 36 "Intrusion Detection", seções 36.5 a 36.9** — UC Berkeley · ~12 min (as seções)
  https://textbook.cs161.org/network/intrusion-detection.html
  A conta da taxa-base da aula, na fonte, e as quatro estratégias de detecção com o que cada uma deixa passar.

- **SigmaHQ, *Sigma*** — GitHub, README · ~5 min
  https://github.com/SigmaHQ/sigma
  O formato aberto e o acervo de regras prontas. Serve para ver como gente experiente escreve a condição de um alerta; não é para instalar hoje.

- **Thinkst, *Unique email address Canarytoken*** — Canarytokens docs · ~2 min de leitura
  https://docs.canarytokens.org/guide/unique-email-token.html
  O email que vai no cadastro do cliente-isca: se alguém escreve para ele, a base saiu de casa.

- **David Bradbury (Okta), *Unauthorized Access to Okta's Support Case Management System: Root Cause and Remediation*** — Okta Security, 03/11/2023 · ~8 min de leitura
  https://sec.okta.com/articles/2023/11/unauthorized-access-oktas-support-case-management-system-root-cause/
  A credencial salva na conta pessoal, os 14 dias sem ver os downloads porque o evento era outro, e a linha do tempo dia a dia.

- **David Bradbury (Okta), *October Customer Support Security Incident: Update and Recommended Actions*** — Okta Security, 29/11/2023 · ~6 min de leitura
  https://sec.okta.com/articles/october-security-incident-recommended-actions/
  A correção do alcance, de 134 clientes para todos os usuários do sistema de suporte, e como o tamanho do arquivo no log denunciou o relatório sem filtro.

### 13.2 Resposta a incidente e comunicação

**Sugerida**

- **Mike Chapple, *CertMike Explains Incident Response Process*** — YouTube, mai/2023 · 11 min 54 s no total, trecho de 2 min 50 s, de 5:00 a 7:50
  https://www.youtube.com/watch?v=-uwENcQzXj8&hl=en&persist_hl=1&t=300
  Segmentar, isolar, remover: as três formas de conter e o que cada uma avisa ao atacante.

- **Max Burkhardt, *Information security in real life*, aula convidada do 6.858** — MIT, YouTube, abr/2020 · 1 h 30 min 08 s no total, trecho de 7 min, de 54:12 a 61:12
  https://www.youtube.com/watch?v=iGh-P3lEU_0&hl=en&persist_hl=1&t=3252
  "Respond, don't react", de quem respondia a incidentes no Airbnb, e o que o prazo de notificação do GDPR fez com o trabalho: em poucas horas é preciso saber o que saiu e de quem. Troque GDPR por LGPD e o problema é o mesmo.

**Citadas na aula**

- **NIST, *SP 800-61 Rev. 3: Incident Response Recommendations and Considerations for Cybersecurity Risk Management*** — NIST, abr/2025 · ~8 min na seção 2.1
  https://csrc.nist.gov/pubs/sp/800/61/r3/final
  A seção 2.1 explica por que o círculo antigo não serve mais e mostra o modelo sobre o CSF 2.0 (figura 2); a tabela 1 traduz as fases antigas para as funções novas.

- **Counteractive Security, *Incident Response Plan Template*** — GitHub, Apache-2.0 · ~15 min em `during.md`
  https://github.com/counteractive/incident-response-plan-template
  O modelo que a fluência adapta: `during.md` é o plano, e a pasta `playbooks` tem roteiros de identidade, ransomware e cadeia de suprimentos. Ele corta até caber numa página.

- **PagerDuty, *Incident Response Guide*** — PagerDuty Ops Guides · ~5 min na página de entrada
  https://docs.pagerduty.com/ops-guides/incident-response-guide
  Papéis, severidade e a conduta durante o incidente, da empresa que vive disso. É a revisão curta de quem não fez a aula de incidentes da Infraestrutura.

- **PagerDuty, *Security Incident Response*** — PagerDuty Ops Guides · ~10 min de leitura
  https://docs.pagerduty.com/ops-guides/incident-response-guide/security-incident
  A lista de 14 passos, com o aviso que a aula repete: desligue a instância, mas não a apague, porque a perícia vai precisar dela; e o canal separado, porque o ataque pode ser de dentro.

- **CISA, *#StopRansomware Guide* — parte 2, "Ransomware and Data Extortion Response Checklist"** — CISA, com FBI, NSA e MS-ISAC · ~10 min (a lista)
  https://www.cisa.gov/stopransomware/ransomware-guide
  Isolar de forma coordenada e por canal fora da banda, para o atacante não perceber antes da hora; a mesma página volta na 13.3.

- **Vercel, *Instant Rollback*** — Vercel Docs · ~4 min de leitura
  https://vercel.com/docs/instant-rollback
  A confirmação de que o rollback não atualiza variável de ambiente: ótimo para um bug, armadilha depois de uma chave rotacionada.

- **Vercel, *Runtime Logs* — seção "Limits"** — Vercel Docs · ~2 min (a seção)
  https://vercel.com/docs/logs/runtime
  O relógio da prova: 1 hora de log no Hobby, 1 dia no Pro.

- **ANPD, *Comunicação de Incidente de Segurança*** — gov.br/anpd · ~10 min de leitura
  https://www.gov.br/anpd/pt-br/canais_atendimento/agente-de-tratamento/comunicado-de-incidente-de-seguranca-cis
  As perguntas e respostas oficiais: o que comunicar, em 3 dias úteis, o que fazer sem informação completa, o papel do operador e o que tem de constar no aviso ao titular.

- **ANPD, *Resolução CD/ANPD nº 15/2024* (texto do regulamento), arts. 5, 6, 9 e 10** — reprodução na LegisWeb · ~8 min (os artigos)
  https://www.legisweb.com.br/legislacao/?id=458235
  Os critérios de risco relevante (art. 5), de quando o prazo é contado (art. 6, § 1º), o prazo em dobro (art. 6, § 8º) e o registro por 5 anos (art. 10).

- **ANPD, *Resolução CD/ANPD nº 2/2022* (agentes de pequeno porte), arts. 2, 3, 4 e 14** — gov.br/anpd · ~6 min (os artigos)
  https://www.gov.br/anpd/pt-br/acesso-a-informacao/institucional/atos-normativos/regulamentacoes_anpd/resolucao-cd-anpd-no-2-de-27-de-janeiro-de-2022
  Quem é pequeno porte, quem fica de fora (alto risco, receita acima do teto) e o prazo em dobro. Ser pequeno não basta: dado de saúde em larga escala tira do regime.

- **Brasil, *Lei 13.709/2018 (LGPD)*, art. 48** — Planalto · ~2 min (o artigo)
  https://www.planalto.gov.br/ccivil_03/_ato2015-2018/2018/lei/l13709.htm
  A obrigação na lei. O § 3º interessa a quem constrói: dado que vazou cifrado e ilegível pesa na avaliação da gravidade.

- **David Bradbury (Okta), *October Customer Support Security Incident: Update and Recommended Actions*** — Okta Security, 29/11/2023 · ~6 min de leitura
  https://sec.okta.com/articles/october-security-incident-recommended-actions/
  Como se corrige em público um alcance subestimado: o que mudou, como descobriram, o que o cliente deve fazer.

- **CERT.br, *Vazamento de Dados* (fascículo da Cartilha de Segurança para Internet)** — CERT.br/NIC.br · ~5 min de leitura, em português
  https://cartilha.cert.br/fasciculos/vazamento-de-dados/fasciculo-vazamento-de-dados.pdf
  O outro lado do aviso: o que a pessoa cujos dados vazaram precisa saber e fazer. Escrito para leigo, ajuda a redigir o comunicado ao titular.

- **Bruno Andrade (Tecnoblog), *Suspeito de ataque hacker ao Pix é preso pela Polícia Civil*** — Tecnoblog, 04/07/2025 · ~3 min de leitura
  https://tecnoblog.net/noticias/suspeito-de-ataque-hacker-ao-pix-e-preso-pela-policia-civil/
  O caso brasileiro: a credencial cedida por alguém da C&M Software, segundo a polícia. O valor é R$ 5 mil para liberar o acesso e mais R$ 10 mil depois, para ajudar nos desvios. Trate como suspeita, que é o que a matéria descreve, e não cite o nome da pessoa.

- **Connor Jones (The Register), *Coinbase confirms insiders handed over data of 70K users*** — The Register, 21/05/2025 · ~4 min de leitura
  https://www.theregister.com/security/2025/05/21/coinbase-confirms-insider-breach-affects-70000-users/308970
  Os 69.461 clientes, as datas da violação e da descoberta, a lista do que saiu e o que não saiu, e o custo estimado.

- **Connor Jones (The Register), *Coinbase extorted for $20M. Support staff bribed. Customers scammed. One hell of a SNAFU*** — The Register, 15/05/2025 · ~4 min de leitura
  https://www.theregister.com/security/2025/05/15/hackers-scam-coinbase-users-and-ransom-data-for-20m/782105
  O lado da extorsão: o email de 11 de maio, a recusa em pagar, a recompensa e o trecho da SEC em que a empresa diz que já tinha detectado e demitido gente nos meses anteriores.

### 13.3 Backup, recuperação e ransomware

**Sugerida**

- **Jeff Crume (IBM Technology), *3-2-1 Backup Rule Explained*** — YouTube, jun/2026 · 10 min 33 s no total, trecho de 2 min 54 s, de 4:08 a 7:02
  https://www.youtube.com/watch?v=WJzsX32qMJY&hl=en&persist_hl=1&t=248
  Os dois números que faltavam à regra: 1 cópia imutável ou desconectada e 0 erros no teste de restauração. Compara imutável com desconectada e fecha com "cifre".

- **David J. Malan, *CS50 Cybersecurity*, aula 1 "Securing Data", trecho "Ransomware"** — Harvard, YouTube, out/2023 · trecho de 1 min 25 s, de 1:50:59 a 1:52:24
  https://www.youtube.com/watch?v=X3DVaMnl5n8&hl=en&persist_hl=1&t=6659
  O ransomware clássico, que cifra o disco, em menos de dois minutos. Bom contraste com o sequestro de banco da aula, que não usa malware.

- **The Backup Wrap-up, *What the Codespaces Hack Still Teaches Us About AWS Backup*** — YouTube, nov/2026 · 33 min 20 s no total, trecho de 14 min, de 9:16 a 23:11
  https://www.youtube.com/watch?v=8gvJEYK0ls4&hl=en&persist_hl=1&t=556
  O caso contado por quem trabalha com backup, lendo a página que a empresa deixou no ar: as senhas trocadas, os acessos de reserva do atacante, o que foi apagado e o que uma segunda conta teria mudado.

**Citadas na aula**

- **CISA, *#StopRansomware Guide* — parte 1, primeiros itens sobre backup** — CISA, com FBI, NSA e MS-ISAC · ~5 min (os itens)
  https://www.cisa.gov/stopransomware/ransomware-guide
  A frase que sustenta a aula: muitos ransomwares procuram o backup acessível para apagar ou cifrar, e por isso a cópia fica desconectada, cifrada e testada.

- **restic, *rest-server*** — GitHub, README, BSD-2 · ~6 min de leitura
  https://github.com/restic/rest-server
  O servidor do laboratório: `--append-only` aceita cópia nova e recusa apagar ou alterar as antigas, `--private-repos` separa os usuários.

- **restic, *Removing backup snapshots* — seção "Security considerations in append-only mode"** — documentação do restic · ~4 min (a seção)
  https://restic.readthedocs.io/en/stable/060_forget.html
  O ataque das cópias falsas contra a regra de retenção, passo a passo, e por que usar `--keep-within`.

- **AWS, *Locking objects with Object Lock*** — Amazon S3 User Guide · ~8 min de leitura
  https://docs.aws.amazon.com/AmazonS3/latest/userguide/object-lock.html
  Modo governance contra modo compliance: no segundo, nem o usuário root da conta apaga antes do prazo.

- **CERT.br, *Backup* (fascículo da Cartilha de Segurança para Internet)** — CERT.br/NIC.br · ~5 min de leitura, em português
  https://cartilha.cert.br/fasciculos/backup/fasciculo-backup.pdf
  O básico sem jargão, para quem nunca pensou no assunto: mais de uma cópia, em lugares diferentes, protegida contra acesso indevido. Bom ponto de partida antes do "outra autoridade" da aula.

- **Supabase, *Database Backups*** — Supabase Docs · ~8 min de leitura
  https://supabase.com/docs/guides/platform/backups
  Retenção por plano, o que o PITR garante, o que não vem junto (Storage, senha de role) e o aviso em destaque: apagar o projeto apaga os backups.

- **restic, *References* — seção "Threat Model"** — documentação do restic · ~5 min (a seção)
  https://restic.readthedocs.io/en/stable/100_references.html
  A ferramenta dizendo do que não protege: o que faz quem toma a máquina que tem a senha, e quem acha a chave vazada. Poucos projetos escrevem isso com tanta clareza.

- **FiloSottile/age** — GitHub, README · ~4 min
  https://github.com/FiloSottile/age
  Cifra com chave pública: a máquina de produção grava backup que ela mesma não consegue ler.

- **Supabase, *Backup and Restore using the CLI*** — Supabase Docs · ~10 min de leitura
  https://supabase.com/docs/guides/platform/migrating-within-supabase/backup-restore
  Os três arquivos, com os dois `-x` que fazem o dump de dados restaurar, a ordem num projeto novo e a nota sobre a chave raiz do Vault, que nunca está no backup. A seção "Schema changes to auth and storage" diz por que os seus triggers e policies de lá não voltam sozinhos.

- **Supabase, *supabase db dump*, nota "Privilege Migration"** — referência da CLI · ~3 min de leitura
  https://supabase.com/docs/reference/cli/supabase-db-dump
  O que o dump exclui (`auth`, `storage` e os schemas de extensões) e os três comandos que impedem o banco novo de conceder mais do que o dump. O material acrescenta a `service_role`, por causa da auditoria.

- **Supabase, *Restore to a new project*** — Supabase Docs · ~4 min de leitura
  https://supabase.com/docs/guides/platform/clone-project
  Restaurar ao lado, e não por cima: o que vai junto (contas, chave raiz do Vault), o que fica de fora e o aviso de que as tarefas do `pg_cron` voltam a rodar assim que termina.

- **GitLab, *Postmortem of database outage of January 31*** — GitLab Blog, 10/02/2017 · ~6 min na seção "Broken recovery procedures"
  https://about.gitlab.com/blog/postmortem-of-database-outage-of-january-31/
  O bucket vazio, o `pg_dump` da versão errada e o email de erro rejeitado pelo DMARC. O caso inteiro é da trilha de Infraestrutura; aqui, só por que cópia não testada não conta.

- **Danielle Aminov, Shahar Dorfman e Hila Ramati (Wiz), *Defending against database ransomware attacks*** — Wiz Blog, 06/10/2025 · ~8 min de leitura
  https://www.wiz.io/blog/database-ransomware-research
  O sequestro de banco sem malware, do scanner ao bilhete numa tabela, com o Postgres entre os alvos mais atingidos e a lista de sinais para procurar.

- **Lucian Constantin (CSO), *Hacker puts "full redundancy" code-hosting firm out of business*** — CSO, 19/06/2014 · ~5 min de leitura
  https://www.csoonline.com/article/547572/hacker-puts-full-redundancy-codehosting-firm-out-of-business-2.html
  As frases da própria empresa, do plano "que comprovadamente funciona" ao aviso de que encerrava as atividades.

## Módulo 14

### 14.1 LGPD para quem constrói

**Sugerida**

- **Harvard CS50 Cybersecurity, *Lecture 4: Preserving Privacy*** (David J. Malan) — YouTube, canal CS50 · 1 h 18 min
  https://www.youtube.com/watch?v=6IeqJtudKnk&hl=en&persist_hl=1
  O outro lado do inventário: tudo o que um site aprende de alguém sem perguntar (histórico, logs, cabeçalhos, fingerprint, cookies). Quem tiver pouco tempo vê até 33 min 54 s; os cookies de terceiros e o fingerprinting voltam na 14.2.

**Citadas na aula**

- **Serpro, *O que são dados pessoais, segundo a LGPD*** — serpro.gov.br, sem data · ~1 min de leitura
  https://www.serpro.gov.br/lgpd/menu/protecao-de-dados/dados-pessoais-lgpd
  A porta de entrada para quem nunca leu a lei: a definição em linguagem comum e uma lista de exemplos que inclui IP, cookie e histórico de pagamentos.

- **Serpro, *O que são dados anonimizados, segundo a LGPD*** — serpro.gov.br, sem data · ~1 min de leitura
  https://www.serpro.gov.br/lgpd/menu/protecao-de-dados/dados-anonimizados-lgpd
  A pergunta da previsão respondida em um parágrafo: se dá para reconstruir o caminho até a pessoa, o dado é só pseudonimizado e a lei vale.

- **Lei 13.709/2018 (LGPD), arts. 5, 11, 12 e 14** — Planalto, texto compilado · ~6 min de leitura (os quatro artigos)
  https://www.planalto.gov.br/ccivil_03/_ato2015-2018/2018/lei/l13709.htm
  A fonte da aula inteira. O art. 5 tem as definições em uma linha cada; o art. 12 diz quando o dado anonimizado volta a ser pessoal; o art. 11, § 1º, estende a proteção ao tratamento que revela dado sensível.

- **ANPD, *Enunciado sobre o tratamento de dados pessoais de crianças e adolescentes*** — gov.br/anpd, 24/05/2023 · ~3 min de leitura
  https://www.gov.br/anpd/pt-br/assuntos/noticias/anpd-divulga-enunciado-sobre-o-tratamento-de-dados-pessoais-de-criancas-e-adolescentes
  A leitura da ANPD para o art. 14: as bases legais da LGPD podem servir também para dado de menor, não só o consentimento dos pais, desde que o melhor interesse dele prevaleça, caso a caso.

- **ANPD, *Guia orientativo: Hipóteses legais de tratamento de dados pessoais, legítimo interesse*** — gov.br/anpd, versão 1.0, fev/2024 · a página leva ao PDF; ~5 min o exemplo 1 e o teste de balanceamento
  https://www.gov.br/anpd/pt-br/centrais-de-conteudo/materiais-educativos-e-publicacoes/guia_orientativo_hipoteses_legais_tratamento_de_dados_pessoais_legitimo_interesse
  Traz o modelo do teste de balanceamento em três fases (finalidade; necessidade; balanceamento e salvaguardas) e, no exemplo 1, uma clínica que não pode usar legítimo interesse para dado de saúde.

- **ANPD, *Titular de Dados*** — gov.br/anpd, sem data · ~2 min de leitura
  https://www.gov.br/anpd/pt-br/assuntos/titular-de-dados
  Titular, controlador, operador e encarregado em um parágrafo cada, escritos para quem não é da área. Serve também para o marco `direitos-como-feature`.

- **ANPD, *Guia orientativo para definições dos agentes de tratamento de dados pessoais e do encarregado*** — gov.br/anpd, versão de abr/2022 · a página leva ao PDF de 26 páginas; a seção 5, "Suboperador", tem duas
  https://www.gov.br/anpd/pt-br/centrais-de-conteudo/materiais-educativos-e-publicacoes/guia-orientativo-para-definicoes-dos-agentes-de-tratamento-de-dados-pessoais-e-do-encarregado
  De onde vêm as duas frases da aula: o operador pode escolher o meio técnico sem virar controlador, e "suboperador" é termo do guia, não da lei, com a recomendação de autorização do controlador. O exemplo 11 é uma contratação de nuvem.

- **Supabase, *Data Processing Addendum*** — supabase.com, sem data · ~5 min para achar o que importa
  https://supabase.com/legal/customer-resources/data-processing-addendum
  Um DPA de verdade de um provedor que ele usa. Procure as categorias de dado, os subprocessadores e o que acontece com o dado no fim do contrato.

- **Vercel, *Data Processing Addendum*** — vercel.com, sem data · ~5 min
  https://vercel.com/legal/dpa
  O mesmo exercício no outro provedor do stack dele: duas leituras bastam para ele aprender a achar os mesmos três pontos em qualquer DPA.

- **Lei 13.709/2018 (LGPD), arts. 16, 18 e 19** — Planalto · ~4 min de leitura
  https://www.planalto.gov.br/ccivil_03/_ato2015-2018/2018/lei/l13709.htm
  A lista dos direitos, os prazos do acesso (simplificado na hora, completo em até 15 dias) e o que pode ser guardado depois do fim do tratamento.

- **Resolução CD/ANPD nº 2, de 27/01/2022 (agentes de pequeno porte)** — gov.br/anpd, texto com as alterações da Resolução 15/2024 · ~8 min de leitura
  https://www.gov.br/anpd/pt-br/acesso-a-informacao/institucional/atos-normativos/regulamentacoes_anpd/resolucao-cd-anpd-no-2-de-27-de-janeiro-de-2022
  Quem é pequeno porte (art. 2), o que faz perder o benefício (arts. 3 e 4, o alto risco), registro simplificado (art. 9), dispensa de encarregado com canal (art. 11) e prazo em dobro (art. 14), que leva a resposta completa ao titular de 15 para 30 dias.

- **ANPD, *Guia orientativo sobre segurança da informação para agentes de tratamento de pequeno porte*** — gov.br/anpd, a página leva ao guia, ao checklist e ao modelo de registro em Excel e PDF · ~3 min na página
  https://www.gov.br/anpd/pt-br/centrais-de-conteudo/materiais-educativos-e-publicacoes/guia-orientativo-sobre-seguranca-da-informacao-para-agentes-de-tratamento-de-pequeno-porte
  O formulário-modelo de registro das operações da própria ANPD, que serve de molde para o inventário da fluência.

- **Agência Senado, *ECA Digital, para proteção on-line de crianças e adolescentes, entra em vigor*** — Senado Notícias, 17/03/2026 · ~4 min de leitura
  https://www12.senado.leg.br/noticias/materias/2026/03/17/eca-digital-para-protecao-on-line-de-criancas-e-adolescentes-entra-em-vigor
  O resumo oficial do que a Lei 15.211/2025 cobra: verificação de idade sem autodeclaração, contas vinculadas a responsável e multa de até 10% do faturamento.

- **Lei 15.211/2025 (ECA Digital), arts. 1º, 9º, 22, 24, 26 e 35** — Planalto · ~5 min de leitura (os seis artigos)
  https://www.planalto.gov.br/ccivil_03/_ato2023-2026/2025/lei/l15211.htm
  O texto por trás do resumo: o que é "acesso provável", a proibição da autodeclaração de idade, a de perfil para publicidade, a conta de até 16 anos vinculada ao responsável e as sanções.

- **ANPD, *Guia orientativo: Fornecedores de produtos ou serviços de tecnologia da informação, escopo e obrigações gerais do ECA Digital*** — gov.br/anpd, versão 1.0, out/2026 · a página leva ao PDF; leia a parte sobre "acesso provável"
  https://www.gov.br/anpd/pt-br/centrais-de-conteudo/materiais-educativos-e-publicacoes/guia-fornecedores-de-produtos-ou-servicos-de-tecnologia-da-informacao.pdf
  Os três requisitos que caracterizam "acesso provável" por menores e a lista de serviços em que a lei e o decreto já o presumem, com os sistemas que geram conteúdo a partir de instruções em linguagem natural entre eles. A presunção pode ser afastada, com justificativa.

- **Decreto 12.880/2026 (regulamenta o ECA Digital), art. 11** — Planalto · ~1 min de leitura (o artigo)
  https://www.planalto.gov.br/ccivil_03/_ato2023-2026/2026/decreto/D12880.htm
  Os deveres de quem oferece a menores um sistema que conversa em linguagem natural: mostrar que é uma máquina, não manipular, avaliar o risco e pôr salvaguardas.

### 14.2 Privacy by design, decisões automatizadas e provedores de IA

**Sugerida**

- **Harvard CS50 Cybersecurity, *Lecture 4: Preserving Privacy*, trecho "Fingerprinting"** (David J. Malan) — YouTube, canal CS50 · trecho de 9 min 48 s, de 16:47 a 26:35
  https://www.youtube.com/watch?v=6IeqJtudKnk&t=1007s&hl=en&persist_hl=1
  Como cabeçalhos e características do navegador, somados, identificam alguém sem cookie nenhum. Se ele já viu a aula inteira na 14.1, pule.

- **Stanford CS253, *Lecture 08: Fingerprinting and Privacy on the Web*** (Pete Snyder, convidado) — YouTube, canal Feross · 1 h 21 min
  https://www.youtube.com/watch?v=OVh0oHbmla0&hl=en&persist_hl=1
  A aula de web security da Stanford dedicada a privacidade, com foco em fingerprinting: por que é difícil de ver e de impedir.

- **OWASP AppSecCali 2019, *Game On! Adding Privacy to Threat Modeling*** (Adam Shostack e Mark Vinkovits) — YouTube, canal OWASP Foundation · 52 min
  https://www.youtube.com/watch?v=uzOdpuAhr28&hl=en&persist_hl=1
  Um naipe de privacidade para o Elevation of Privilege, jogo de cartas baseado no STRIDE (o método da 1.3): como pôr privacidade na conversa de ameaças de um time sem virar reunião jurídica.

**Citadas na aula**

- **Supabase, *User Management*, partes "Deleting users" e "Removing account access"** — Supabase Docs, sem data · ~4 min de leitura (as duas partes)
  https://supabase.com/docs/guides/auth/managing-user-data
  Por que não dá para apagar usuário que é dono de objeto no Storage, por que marcar "excluído" na sua tabela não tira o acesso, e por que o JWT já emitido vale até expirar.

- **Supabase, *Delete Objects*** — Supabase Docs, sem data · ~3 min de leitura
  https://supabase.com/docs/guides/storage/management/delete-objects
  O aviso que decide a ordem da exclusão: apagar objeto por SQL não remove o arquivo do bucket e o deixa órfão. Em bucket com versionamento, apagar pela API também guarda a versão anterior.

- **Supabase, *Cron*** — Supabase Docs, nov/2026 · ~3 min de leitura
  https://supabase.com/docs/guides/cron
  O pg_cron como agendador: os jobs em `cron.job`, cada execução em `cron.job_run_details`, e a recomendação de no máximo 10 minutos por job.

- **Supabase, *Database Backups*** — Supabase Docs, sem data · ~5 min de leitura
  https://supabase.com/docs/guides/platform/backups
  De onde sai o prazo a escrever para o titular: cópias diárias de 7 dias no Pro, 14 no Team e até 30 no Enterprise; e o aviso de que o backup do banco não traz os objetos do Storage.

- **ANPD, *Transferência Internacional de Dados*** — gov.br/anpd, sem data · ~6 min de leitura, até "Perguntas frequentes"
  https://www.gov.br/anpd/pt-br/assuntos/assuntos-internacionais/transferencia-internacional-de-dados
  Os mecanismos explicados pela ANPD, com o estado atual de cada um: a União Europeia é o único destino reconhecido como adequado (Resolução 32/2026), e as cláusulas-padrão entram sem modificação.

- **Resolução CD/ANPD nº 19, de 23/08/2024, com as cláusulas-padrão no Anexo II** — gov.br/anpd · ~5 min nos arts. 5, 6 e 16 do regulamento
  https://www.gov.br/anpd/pt-br/acesso-a-informacao/institucional/atos-normativos/regulamentacoes_anpd/resolucao-cd-anpd-no-19-de-23-de-agosto-de-2024
  O que caracteriza a transferência (exportador que passa o dado a importador no exterior), a diferença para a coleta direta por quem está fora, e a validade condicionada ao texto integral das cláusulas.

- **Anthropic, *Where are your servers located?*** — Anthropic Privacy Center, 15/06/2026 · ~1 min de leitura
  https://privacy.claude.com/en/articles/7996890-where-are-your-servers-located-do-you-host-your-models-on-eu-servers
  O que um provedor diz sobre onde processa e onde guarda: por padrão, vários países para o tráfego e armazenamento nos EUA. É a página equivalente que ele procura no provedor dele.

- **Anthropic, *How long do you store my organization's data?*** — Anthropic Privacy Center, 01/07/2026 · ~2 min de leitura
  https://privacy.claude.com/en/articles/7996866-how-long-do-you-store-my-organization-s-data
  Os 30 dias da API e a lista de exceções, que é a parte que entra no prazo prometido ao titular.

- **OWASP AI Exchange, *6. AI privacy*** — owaspai.org, sem data · ~10 min de leitura
  https://owaspai.org/docs/6_privacy/
  Os princípios de privacidade aplicados a sistemas de IA, com o que muda em treino, uso e direitos do titular. Resuma com as suas palavras; a página não declara licença.

- **Lei 13.709/2018 (LGPD), arts. 20 e 33** — Planalto, texto compilado · ~3 min de leitura
  https://www.planalto.gov.br/ccivil_03/_ato2015-2018/2018/lei/l13709.htm
  Mais de uma redação do art. 20 aparece na página: leia a que traz "Redação dada pela Lei nº 13.853, de 2019", o § 1º, dos critérios e procedimentos, e o § 2º, da auditoria quando a explicação é negada. O art. 33 lista os caminhos da transferência.

- **ANPD, *Agenda Regulatória*, item sobre inteligência artificial** — gov.br/anpd, 2025-2026 · ~2 min para achar o item
  https://www.gov.br/anpd/pt-br/assuntos/regulacao/agenda-regulatoria-1
  Onde conferir se a regulamentação do art. 20 já saiu: em dezembro de 2026 ela aparece em andamento, com parâmetros para a revisão de decisões automatizadas.

- **ANPD, *Guia orientativo: Cookies e proteção de dados pessoais*** — gov.br/anpd, out/2022 · a página leva ao PDF; ~8 min em "legítimo interesse" e "O que evitar na elaboração de banners"
  https://www.gov.br/anpd/pt-br/centrais-de-conteudo/materiais-educativos-e-publicacoes/guia_orientativo_cookies_e_protecao_de_dados_pessoais
  Que cookie cabe em que base, com exemplos, e a lista do que não fazer no banner: botão único, rejeitar escondido, opção já ligada.

- **Google, *Next steps for Privacy Sandbox and tracking protections in Chrome*** — Privacy Sandbox, 22/04/2025 · ~2 min de leitura
  https://privacysandbox.google.com/blog/privacy-sandbox-next-steps
  O anúncio de que o Chrome mantém a escolha sobre cookies de terceiros e não vai lançar um aviso novo para eles.

- **EFF, *Cover Your Tracks*, página "Learn"** — Electronic Frontier Foundation, em inglês, sem data · ~5 min de leitura
  https://coveryourtracks.eff.org/learn
  A explicação mais simples da diferença entre cookie e fingerprint, escrita para quem não é da área. A página inicial tem um teste que mostra, no navegador dele, o que o torna reconhecível.

- **LINDDUN, *Privacy threat types*** — linddun.org, KU Leuven, sem data · ~8 min de leitura
  https://linddun.org/threat-types/
  As sete categorias com exemplos. Em Detecting há o melhor da lista: um "acesso negado" ao prontuário de uma celebridade já conta que ela se tratou ali.

- **LINDDUN GO, *cartas e instruções*** — linddun.org, baralho de 2024 · ~3 min na página
  https://linddun.org/go/
  A versão leve do método: um desenho do sistema e as cartas, sem catálogo. É o que cabe num time de duas pessoas.

## Módulo 15

### 15.1 Ciclo de desenvolvimento seguro para um time pequeno

**Sugerida**

- **Código Fonte TV, *Pipeline (CD/CI) // Dicionário do Programador*** — YouTube, em português, nov. 2019 · 7 min 22 s no total, trecho de 2 min 30 s, de 0:58 a 3:23
  https://www.youtube.com/watch?v=AZtTd3pFVTY&t=58&hl=en&persist_hl=1
  O capítulo "O que é Pipeline?", para quem nunca montou um. Ofereça só se a palavra for nova para ele; quem fez a 8.6 pode pular.

- **Tanya Janca, *Threat Modeling Developer Behaviour: The Psychology of Bad Code*** — YouTube, canal OWASP Foundation, dez. 2025 · 46 min 19 s no total, trecho de 3 min, de 10:00 a 13:00
  https://www.youtube.com/watch?v=7wuakh21VVk&t=600&hl=en&persist_hl=1
  Padrão seguro contra intenção segura: por que "vou lembrar de usar consulta parametrizada" falha e "a biblioteca não deixa fazer de outro jeito" funciona.

- **Código Fonte TV, *DevSecOps (Segurança no Ciclo de Desenvolvimento de Software) // Dicionário do Programador*** — YouTube, em português, set. 2022 · 13 min 25 s
  https://www.youtube.com/watch?v=CCp30BD9uRo&hl=en&persist_hl=1
  A ideia da aula, trazer a segurança para mais cedo no ciclo, explicada para quem está começando. Tem patrocínio de fornecedor; a explicação do conceito não depende dele.

- **Semgrep, *Common Vulnerabilities in GitHub Actions - And How to Protect Against Them*** — YouTube, canal Semgrep, jun. 2025 · 42 min 26 s
  https://www.youtube.com/watch?v=MpTqyYyvHk0&hl=en&persist_hl=1
  Para quem vai pôr o pipeline no ar: injeção no workflow, permissões, execução de código de PR e endurecimento, em capítulos. Se ele já viu na 8.6, pule.

**Citadas na aula**

- **NIST, *SP 800-218: Secure Software Development Framework (SSDF) Version 1.1*** — NIST, fev. 2022 · ~15 min para a introdução e a lista de práticas
  https://csrc.nist.gov/pubs/sp/800/218/final
  Os quatro grupos e as 19 práticas. Leia a tabela pela coluna "Practices"; a de exemplos serve para quando ele for escrever o próprio processo.

- **NIST, *SP 800-218 Rev. 1: SSDF Version 1.2*, rascunho inicial público** — NIST, 17/12/2025 · ~3 min de leitura (a página)
  https://csrc.nist.gov/pubs/sp/800/218/r1/ipd
  O que muda na próxima versão. Continua rascunho: a versão para citar a um cliente é a 1.1.

- **NIST, *SP 800-218A: Secure Software Development Practices for Generative AI and Dual-Use Foundation Models*** — NIST, jul. 2024 · ~5 min de leitura (a página e o resumo)
  https://csrc.nist.gov/pubs/sp/800/218/a/final
  O complemento de IA. A seção "Audience" separa quem produz o modelo, quem produz um sistema que o usa (o aluno) e quem compra. Muito é de treino; para ele, veja a PW.5.1 (cuidar do que entra e do que sai do modelo) e a RV.1 (vigiar as entradas e saídas).

- **OWASP, *SAMM: The Model*** — OWASP Software Assurance Maturity Model · ~8 min de leitura
  https://owaspsamm.org/model/
  As cinco funções e as quinze práticas, cada uma com níveis. Serve para escolher o próximo passo, não para tirar nota.

- **OWASP, *DevSecOps Guideline*** — repositório do projeto · ~10 min de leitura (o índice e uma etapa)
  https://github.com/OWASP/DevSecOpsGuideline
  As etapas de segurança de um pipeline, do pre-commit à imagem, sem depender de um fornecedor.

- **ZAP, *Baseline Scan*** — documentação do ZAP · ~6 min de leitura
  https://www.zaproxy.org/docs/docker/baseline-scan/
  Diz que não ataca, que tudo sai como aviso por padrão, como trocar `WARN` por `FAIL` no arquivo de configuração e o que cada código de saída significa. É onde mora a armadilha do verde falso.

- **Aqua Security, *Trivy ecosystem supply chain temporarily compromised* (GHSA-69fq-xp46-6x23, CVE-2026-33634)** — GitHub Security Advisories, 21/03/2026 · ~8 min de leitura
  https://github.com/aquasecurity/trivy/security/advisories/GHSA-69fq-xp46-6x23
  O ataque ao próprio scanner, contado pelos mantenedores: as 76 tags reescritas, o que o código malicioso procurava no runner e a recomendação de fixar ação pelo SHA completo.

- **Anthropic, *claude-code-security-review*** — GitHub (MIT) · ~8 min de leitura (o README)
  https://github.com/anthropics/claude-code-security-review
  Leia o aviso de que a Action não é endurecida contra prompt injection e a lista do que o filtro descarta por padrão: é a prova de que "o revisor não achou nada" tem fronteira.

- **Claude Code Docs, *How Claude remembers your project*** — code.claude.com · ~8 min de leitura
  https://code.claude.com/docs/en/memory
  Como o `CLAUDE.md` é carregado e como escrever instrução "concreta o bastante para ser verificada"; confirma que ele é contexto, e não regra imposta.

- **Claude Code Docs, *Commands*, linha do `/security-review`** — code.claude.com · consulta de 1 min
  https://code.claude.com/docs/en/commands
  O que o comando compara: o branch atual contra o ramo padrão do `origin`. Sem `origin`, ele não roda.

- **CISA, *BOD 26-04: Prioritizing Security Updates Based on Risk*** — CISA, 10/06/2026 · ~10 min de leitura (a seção "Background" e a tabela 1, no fim)
  https://www.cisa.gov/news-events/directives/bod-26-04-prioritizing-security-updates-based-risk
  As quatro perguntas e o prazo de cada combinação, escritos para o governo dos Estados Unidos, mas copiáveis. Substitui a 22-01, que ainda aparece em muito material.

- **CISA, *Known Exploited Vulnerabilities Catalog*** — CISA · consulta de 1 min
  https://www.cisa.gov/known-exploited-vulnerabilities-catalog
  Busque CVE-2025-55182 e leia a linha: data de entrada, prazo e o campo de uso em ransomware.

- **GitHub Docs, *Dependabot options reference*, seção "cooldown"** — GitHub · ~4 min de leitura (a seção)
  https://docs.github.com/en/code-security/reference/supply-chain-security/dependabot-options-reference
  O padrão de três dias de espera, como mudar, e a frase que importa: vale só para atualização de versão, não para a de segurança.

- **GitHub Docs, *Adding a security policy to your repository*** — GitHub · ~3 min de leitura
  https://docs.github.com/en/code-security/how-tos/report-and-fix-vulnerabilities/configure-vulnerability-reporting/add-security-policy
  Onde pôr o `SECURITY.md` para o GitHub mostrá-lo a quem vai relatar uma falha. É o canal, em um arquivo.

- **The React Team, *Critical Security Vulnerability in React Server Components*** — react.dev, 03/12/2025, atualizado em 26/01/2026 · ~6 min de leitura
  https://react.dev/blog/2025/12/03/critical-security-vulnerability-in-react-server-components
  A fonte do caso: o que é afetado, as versões corrigidas, a linha do tempo no fim e as falhas que vieram depois.

- **Vercel, *React2Shell Security Bulletin*** — Vercel, dez. 2025 · ~10 min de leitura
  https://vercel.com/kb/bulletin/react2shell
  O roteiro do dia do CVE escrito por quem hospeda: patch, deploys antigos, limite do WAF e a rotação de segredos para quem ficou exposto.

- **CJ Moses (AWS), *China-nexus cyber threat groups rapidly exploit React2Shell vulnerability*** — AWS Security Blog, 04/12/2025 · ~7 min de leitura
  https://aws.amazon.com/blogs/security/china-nexus-cyber-threat-groups-rapidly-exploit-react2shell-vulnerability-cve-2025-55182/
  "Horas depois da divulgação" com evidência, e a observação de que muitos atacantes usavam exploits públicos que nem funcionavam: volume antes de qualidade.

- **Next.js, *Unauthenticated Remote Code Execution in Image Optimization API when SVG files are used* (GHSA-2464-fhr4-w9xw)** — GitHub Security Advisories, 14/10/2026 · ~2 min de leitura
  https://github.com/vercel/next.js/security/advisories/GHSA-2464-fhr4-w9xw
  Prova de que o dia volta. Neste aviso a falha está no `sharp`, uma dependência da dependência: quem só olha o próprio `package.json` não a vê, e `npm ls sharp` mostra.

- **Next.js, *Security Advisories*** — GitHub · consulta de 2 min
  https://github.com/vercel/next.js/security/advisories
  A lista toda, com severidade e data. Filtre pelas críticas: são cinco de execução remota entre 25/08 e 14/10/2026. É a fonte: notícia e post chegam depois dela.

- **Next.js, *Upcoming Next.js December Security Release*** — nextjs.org, 01/12/2026 · ~1 min de leitura
  https://nextjs.org/blog/upcoming-nextjs-security-release-december-2026
  O aviso com data marcada: a versão de 15/12/2026, com oito falhas altas. Se a data já passou, abra com ele a nota da versão que saiu.

### 15.2 ASVS 5.0 como padrão de verificação e o "Meu padrão"

**Sugerida**

- **Codific, *OWASP ASVS: A Comprehensive Overview*** — YouTube, em inglês, mar. 2026 · 6 min 38 s
  https://www.youtube.com/watch?v=QXcsfcV78yQ&hl=en&persist_hl=1
  A porta de entrada mais curta: o que é o ASVS 5.0, os capítulos, os três níveis e a diferença para o Top 10 e o SAMM. O canal é de uma empresa que vende ferramenta da área.

- **Elar Lang, *OWASP ASVS: What Is It and What Is New in the V5.0 Release*** — YouTube, canal OWASP Netherlands, publicado em 06/12/2026 · 44 min 44 s no total, trecho de 4 min 30 s, de 13:00 a 17:30
  https://www.youtube.com/watch?v=Qr6mv4EFNqQ&t=780&hl=en&persist_hl=1
  Um dos líderes do projeto explica a decisão documentada como entrada da verificação e o que um número de nível quer dizer.

- **Aram Hovsepyan, *Maturing Your Application Security Program with ASVS-Driven Development*** — YouTube, canal OWASP Foundation, mar. 2025 · 45 min
  https://www.youtube.com/watch?v=QvJaam-N-Po&hl=en&persist_hl=1
  O passo seguinte: requisitos do ASVS viram testes no CI. Ele estima que 58% dos requisitos dá para verificar com teste automatizado e conta 90 implementados em 10 dias de trabalho de uma pessoa.

**Citadas na aula**

- **OWASP, *Application Security Verification Standard 5.0.0*, página do projeto** — asvs.owasp.org, versão de 30/05/2025 · ~3 min de leitura
  https://asvs.owasp.org/
  A porta de entrada: a versão estável vigente e os links para os formatos.

- **OWASP, *ASVS 5.0.0 em português do Brasil* (PDF)** — tradução do projeto, tag v5.0.0 · consulta durante a auditoria
  https://github.com/OWASP/ASVS/raw/v5.0.0/5.0/OWASP_Application_Security_Verification_Standard_5.0.0_pt.pdf
  O texto oficial traduzido, para ler o requisito inteiro quando o resumo do checklist não bastar.

- **OWASP, *What is the ASVS?*, seções "Scope of the ASVS" e "How to Reference ASVS Requirements"** — repositório, tag v5.0.0 · ~10 min de leitura (as seções)
  https://github.com/OWASP/ASVS/blob/v5.0.0/5.0/en/0x03-What-is-the-ASVS.md
  O que é requisito e o que é recomendação, o que fica fora (DNS, backup, CI), por que existem requisitos de documento e como citar com a versão.

- **OWASP, *ASVS mappings*** — repositório, tag v5.0.0 · consulta de 2 min
  https://github.com/OWASP/ASVS/tree/v5.0.0/5.0/mappings
  O arquivo `mapping_v4.0.3_to_v5.0.0.yml` traduz o número antigo que aparece em relatório, curso e resposta de modelo.

- **OWASP, *OpenCRE*, item 304-667 (IDOR)** — opencre.org · consulta de 3 min
  https://opencre.org/cre/304-667
  Um assunto visto por vários documentos: CWE, WSTG, Cheat Sheets e ASVS na mesma página. Atenção: em dezembro de 2026 os números de ASVS ali ainda são os da 4.0.3 (o IDOR aparece como 4.2.1). Busque pelo tema ou pelo CWE, não pelo número da 5.0.0.

- **OWASP, *Insecure Direct Object Reference Prevention Cheat Sheet*** — OWASP Cheat Sheet Series · ~5 min de leitura
  https://cheatsheetseries.owasp.org/cheatsheets/Insecure_Direct_Object_Reference_Prevention_Cheat_Sheet.html
  O "como eu faço" do exemplo da aula. Ao lado do 8.2.2, mostra a diferença entre dizer o que precisa ser verdade e ensinar a fazer.

- **OWASP WSTG v4.2, *Testing for Insecure Direct Object References* (WSTG-ATHZ-04)** — owasp.org · ~5 min de leitura
  https://wstg.owasp.org/v4.2/4-Web_Application_Security_Testing/05-Authorization_Testing/04-Testing_for_Insecure_Direct_Object_References
  O "como eu testo" do mesmo exemplo: mais de um usuário, trocar o valor, comparar as respostas.

- **OWASP, *AISVS: AI Security Verification Standard*** — repositório, versão 1.01 · ~8 min de leitura (o README e um capítulo)
  https://github.com/OWASP/AISVS
  O equivalente para a parte de IA, com níveis e IDs próprios; os capítulos 9 (agentes) e 10 (MCP) conversam direto com a 9.4 e a 9.7.

- **OWASP, *What is the ASVS?*, seção "Application Security Verification Levels"** — repositório, tag v5.0.0 · ~5 min de leitura (a seção)
  https://github.com/OWASP/ASVS/blob/v5.0.0/5.0/en/0x03-What-is-the-ASVS.md#application-security-verification-levels
  A descrição dos três níveis, a frase "Most applications should be striving to achieve this level" sobre o L2 e o exemplo da startup e do banco.

- **OWASP, *What is the ASVS?*, seção "Application"** — repositório, tag v5.0.0 · ~2 min de leitura (a seção)
  https://github.com/OWASP/ASVS/blob/v5.0.0/5.0/en/0x03-What-is-the-ASVS.md#application
  Por que o terceiro monte existe: o texto deixa DNS e backup fora do escopo e diz que o padrão não trata de como o software é construído pelo CI.

- **OWASP, *Assessment and Certification*** — repositório, tag v5.0.0 · ~6 min de leitura
  https://github.com/OWASP/ASVS/blob/v5.0.0/5.0/en/0x04-Assessment_and_Certification.md
  O que um relatório precisa ter (escopo, todos os requisitos, os n.a. e o porquê), o que conta como evidência e por que ferramenta pronta não verifica regra de negócio nem controle de acesso.

- **OWASP, *ASVS 5.0.0 em CSV*** — repositório, tag v5.0.0 · arquivo para baixar
  https://github.com/OWASP/ASVS/raw/v5.0.0/5.0/docs_en/OWASP_Application_Security_Verification_Standard_5.0.0_en.csv
  Os 345 requisitos com a coluna de nível: filtre por 1 e confira que o checklist dele tem os 70.

- **OWASP, *Assessment and Certification*, seção "OWASP's Stance on ASVS Certifications and Trust Marks"** — repositório, tag v5.0.0 · ~1 min de leitura (a seção)
  https://github.com/OWASP/ASVS/blob/v5.0.0/5.0/en/0x04-Assessment_and_Certification.md#owasps-stance-on-asvs-certifications-and-trust-marks
  O parágrafo que diz que a OWASP não certifica ninguém: é o que separa uma declaração honesta de um selo inventado.
