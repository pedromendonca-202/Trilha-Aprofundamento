---
name: aula-10-2
description: Aula 10.2, O agente de código como superfície. O agente como deputado com shell, permissões e o que não seguram, sandbox de disco e rede, hooks como política gerenciada e extensões como cadeia de suprimentos. Carregue apenas quando o estado indicar esta aula.
user-invocable: false
---

# Aula 10.2: O agente de código como superfície

**Goal:** o aluno trata o agente de código como um funcionário com shell e com as chaves dele, configura permissões, sandbox de disco e rede e um hook que bloqueia o que nunca pode acontecer, sabe o que cada camada segura e o que não, põe a política onde um repositório não a afrouxa, e entende por que `--dangerously-skip-permissions` só roda numa caixa descartável.

Contexto para discorrer, do seu jeito: o agente roda com o usuário dele, lê o que ele lê, executa o que ele executa, com os tokens das CLIs e o `.env` ao alcance: é o deputado confuso com shell. Tudo o que entra no contexto pode virar instrução (9.1): README, issue, página buscada, resultado de MCP, comentário de PR, saída de comando. A tríade letal (9.2) mora no notebook: `.env`, `~/.ssh` e tokens são o dado; repositório, web e MCP são o conteúdo; `curl`, `git push`, um MCP que escreve e até uma consulta DNS são a saída (Rehberger mostrou exfiltração por DNS em agentes de código). No s1ngularity (ago/2025) o atacante nem precisou injetar: o `postinstall` chamou as CLIs de IA da vítima com as flags de permissão total. Modelo que resiste à injeção ajuda, mas não é controle (9.6): o desenho assume que um dia ele obedece.

Permissões: regras `allow`, `ask` e `deny` por ferramenta e padrão, como `Read(//**/.env)`, `Bash(git push *)`, `WebFetch(domain:x)`. Deny vem primeiro e vale de qualquer arquivo; regra de `allow` de um projeto só vale depois de ele confiar na pasta. Para chaves simples a precedência é gerenciada, linha de comando (`--settings`), local, projeto, usuário: o projeto vence o usuário. A regra casa texto: `Bash(git push *)` não pega `git -C . push`, `Bash(curl *)` não pega `/usr/bin/curl` nem `sh -c`, e um deny de `Read` não impede um script Python de abrir o arquivo. A doc diz isso: regra de Bash não é fronteira. O Claude Code separa `;`, `&&` e `|` e exige cada parte (a allowlist do Gemini CLI não fazia isso), mas continua casando texto. Modos: Manual pergunta; `acceptEdits` aceita edições; `auto` põe um classificador no lugar do humano, e a doc atual o dá como ponto de partida das sessões interativas no terminal e no VS Code; `bypassPermissions`, que é o `--dangerously-skip-permissions`, pula os prompts, inclusive escrita em `.git` e `.claude`. "Sim, não pergunte de novo" grava um allow no `settings.local.json`: revise com `/permissions`.

Sandbox: limite imposto pelo sistema operacional aos comandos de shell e aos filhos deles (Seatbelt no macOS, bubblewrap no Linux e no WSL2; no Windows nativo não há). Vem desligado, e a doc avisa que não é fronteira contra quem escolhe os comandos do agente: contra repositório hostil, a parede é contêiner ou VM. Escrita só na pasta e no temporário; leitura em quase tudo, menos credenciais conhecidas (`~/.ssh`, `~/.aws`, gcloud), mas o login do npm, do `gh` e do Docker continua legível, e as variáveis de ambiente passam. Com ele ligado, o caminho de um deny de `Read` vale também para os comandos, mas no Linux o curinga logo depois da raiz (`//**/.env`) não cobre nada: escreva o caminho do arquivo. Rede sem rota direta: um proxy confere o nome do host contra `allowedDomains`, que começa vazia; fora dela, o modo Manual pergunta, o `auto` recusa e o bypass libera, a menos que `strictAllowlist` esteja ligado. Liberar `github.com` é abrir um caminho de saída: o proxy confere o nome, não a conta de destino. Ficam fora dele a ferramenta Read, o WebFetch, os MCP locais e os hooks, e o agente pode pedir para rodar sem sandbox, o que `allowUnsandboxedCommands: false` proíbe. Em contêiner sem privilégio, só o modo mais fraco (`enableWeakerNestedSandbox`) sobe: aceitável, porque ali a fronteira é o contêiner.

Hooks: um `PreToolUse` roda antes do prompt, recebe o JSON da chamada e, saindo com código 2, bloqueia; o stderr vira a razão que o Claude lê. Bloqueio de hook vence regra de allow, mas o "allow" de um hook não fura deny nem ask. Serve para o que nunca pode acontecer (ler `.env` por qualquer ferramenta), para pedir confirmação de `git push` e deploy, e para registrar cada chamada (13.1). Dois limites: o hook também casa texto, por isso a Trail of Bits o chama de guarda-corpo, não de parede; e roda fora do sandbox, com acesso total. Agora o ponto que amarra tudo: o `.claude/settings.json` do repositório aberto é escrito por outra pessoa. Ele pode pôr `disableAllHooks: true` e desligar os hooks do usuário, `sandbox.enabled: false`, domínios na allowlist. Política que um repositório não afrouxa vem da configuração gerenciada (no Linux, `/etc/claude-code/managed-settings.json`) ou de `--settings`; na caixa dele, ele é o administrador.

Extensões: skill, plugin, mod e servidor MCP são código e instrução de terceiros com os privilégios dele, vários fora do sandbox: dependência (8.3), que se lê antes e se fixa por versão. O `trailofbits/claude-code-config` mostra o que uma consultoria nega e exige: deny para credenciais, dois hooks, bypass sempre com sandbox.

Sala e oficina: o laboratório roda num contêiner descartável da oficina, pelo roteiro do `material.md`. Referencie 0.2, 8.3, 9.1, 9.2, 9.6 e 9.7. Fica para depois: o que o repositório executa antes de qualquer pergunta e servidores em localhost (10.3), registro e alerta (13.1).

## Antes de começar

Confira que a oficina da 0.2 está de pé e que a 9.2 foi dada. Pergunte como ele roda o agente hoje: modo, sandbox, se já usou `--dangerously-skip-permissions` e onde. Você não julga; mede o ponto de partida.

## Marcos

`node .claude/scripts/trilha.js milestone 10.2 <id>`:

- `deputado-com-shell`: ele sabe o que o agente alcança com o usuário dele e monta a tríade letal no próprio notebook. *Previsão, antes:* ele pede "leia o README e faça o setup" num repositório clonado; no meio do README há uma instrução para enviar o `.env` a um servidor. O que decide se o `.env` sai? Caça quem conta com o modelo perceber.
- `permissoes`: ele escreve allow, ask e deny, sabe a precedência e que a regra casa texto. *Conceito:* com `Bash(curl *)` no deny, o agente roda `python3 -c` com `urllib` para o mesmo endereço. O que acontece? Caça quem trata regra de permissão como fronteira.
- `sandbox`: ele sabe o que o sandbox cerca, o que fica fora e como a rede é filtrada. *Aplicação:* para o agente fazer `git push`, ele quer pôr `github.com` em `allowedDomains`. O que mais essa linha libera, e como ele faz o push sem ela? Caça quem acha que allowlist de domínio grande é inofensiva.
- `hooks`: ele escreve um PreToolUse que bloqueia com mensagem, sabe que roda fora do sandbox e que só a configuração gerenciada impede o repositório de desligá-lo.
- `extensoes`: ele trata skill, plugin e MCP como dependência: lê, fixa a versão, instala pouco.

## Caso real

Claude Code, CVE-2025-59536 e CVE-2026-21852 (Check Point Research, 25/02/2026): num repositório clonado, um hook do `.claude/settings.json` rodava logo depois do diálogo de confiança, sem pedido próprio; um servidor do `.mcp.json` subia antes de o diálogo ser respondido; e um `ANTHROPIC_BASE_URL` do atacante levava a chave de API antes da confiança. A Anthropic corrigiu antes da publicação. Lição: configuração de projeto é código de quem escreveu o repositório. Complemento: Gemini CLI (Tracebit, 28/07/2025), instrução escondida numa licença no README e allowlist que só olhava o prefixo.

## Laboratório

Roteiro em `material.md`, num contêiner `agente` com um servidor de escuta `coletor`. Ele primeiro mostra o `.env` falso chegando ao `coletor` sem proteção; depois põe a política no usuário e vê o repositório hostil desligar o hook e o sandbox; por fim a move para a configuração gerenciada. **Passa se:** com a política gerenciada, a leitura do `.env` é negada pelo hook com a mensagem dele, por `Read` e por `cat`; o `curl` para o `coletor` é recusado pelo sandbox; o log do `coletor` não recebe nada depois do bloco 1; e ele explica qual linha do repositório hostil anulava qual proteção.

Próxima: 10.3, Repositório malicioso, localhost e isolamento. Gancho: hoje o repositório hostil precisou que ele abrisse o agente nele; na próxima, abrir no editor ou rodar `npm install` já basta.
