# Referências, aula 10.2

Formato dos itens: bullet de três linhas, título, link, por que vale. É esse formato que o `REFERENCIAS.md` da raiz lê. A prosa fora dos bullets é instrução para você, o tutor, e não chega ao aluno.

Três cuidados que valem para a aula inteira. Primeiro: a documentação do Claude Code muda quase toda semana e cita versão mínima para muita coisa (credenciais escondidas no sandbox, `strictAllowlist`, as travas contra configuração de repositório). Tudo aqui foi lido entre 11 e 14/12/2026, e nesse intervalo a página de sandboxing foi dividida em quatro; antes de afirmar um detalhe, abra a página, e se o `claude --version` dele for antigo, o comportamento pode não existir. Segundo: o que vale para o Claude Code vale como ideia para Cursor, Gemini CLI e Codex, mas não com estes nomes de chave; se ele usa outro agente, a pergunta é onde fica cada uma das quatro camadas (regra, sandbox, hook, política que o repositório não muda) no agente dele. Terceiro: nada destas páginas autoriza rodar `--dangerously-skip-permissions` fora de caixa descartável, nem quando a página da Trail of Bits diz que é o modo deles: eles o pagam com sandbox.

## Citadas

Link solto no parágrafo em que o assunto aparece. Sem convite, sem cerimônia, sem parar a aula.

**marco `deputado-com-shell`**

- **Simon Willison, *The lethal trifecta for AI agents: private data, untrusted content, and external communication*** — simonwillison.net, 16/06/2025 · ~7 min de leitura
  https://simonwillison.net/2025/Jun/16/the-lethal-trifecta/
  O texto da 9.2, aqui aplicado ao agente de código: o `.env` e os tokens são o dado privado, o repositório e a web são o conteúdo não confiável, e qualquer comando que fala com a rede é a comunicação externa.

- **Anthropic, *Security*** — Claude Code Docs, sem data · ~8 min de leitura
  https://code.claude.com/docs/en/security
  A visão oficial das camadas (modos de permissão, sandbox, limite da pasta de trabalho, confiança no diretório) e, no fim da seção de injeção, as boas práticas com conteúdo não confiável, que incluem rodar em VM. A página fecha dizendo que nenhum sistema é imune.

Use o Willison só para relembrar as três pernas; ele já leu na 9.2. A página de Security é o mapa da aula: cada camada que ela lista é um marco.

**marco `permissoes`**

- **Anthropic, *Choose a permission mode*** — Claude Code Docs, sem data · ~5 min de leitura (a tabela do começo e "Which mode a session starts in")
  https://code.claude.com/docs/en/permission-modes
  Os seis modos numa tabela, o `auto` como ponto de partida no terminal e no VS Code, e o aviso de que o bypass é só para contêiner ou VM.

- **Anthropic, *Configure permissions*, seção "What a Bash rule doesn't match"** — Claude Code Docs, sem data · ~3 min de leitura (a seção)
  https://code.claude.com/docs/en/permissions#bash-rule-limits
  A tabela que derruba a regra como fronteira: `Bash(curl *)` não pega `/usr/bin/curl` nem `sh -c`, `Bash(git push *)` não pega `git -C . push`. A doc manda usar o sandbox para o que não pode depender do texto do comando.

- **Anthropic, *Configure permissions*, seção "Settings precedence"** — Claude Code Docs, sem data · ~3 min de leitura (a seção)
  https://code.claude.com/docs/en/permissions#settings-precedence
  Deny de qualquer nível vence allow de qualquer outro; a seção seguinte, "Project allow rules and workspace trust", explica que o allow de um projeto espera a confiança na pasta e que deny e ask não esperam, porque só restringem.

A precedência de chaves simples (gerenciada, linha de comando, local, projeto, usuário) está na página de Settings; a de regras de permissão é esta. Não confunda as duas na aula: regras se somam, chaves simples se sobrepõem, e é a segunda que deixa o repositório desligar o sandbox.

**marco `sandbox`**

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

A seção "Allow a website or server" dessa última página avisa para evitar domínio amplo como `github.com`, porque um comando pode mandar para um host liberado tudo o que leu. É a resposta da pergunta de aplicação: para o push, o caminho é o agente não ter o push (fazê-lo ele mesmo, ou pedir confirmação), não abrir o domínio.

**marco `hooks`**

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

**marco `extensoes`**

- **Anthropic, *Plugin security and trust*** — Claude Code Docs, sem data · ~6 min de leitura
  https://code.claude.com/docs/en/plugins/security
  O que um plugin pode trazer, o que roda fora das regras e do sandbox, e a lista do que ler antes de instalar. A tabela da aula sai daqui.

- **Trail of Bits, *claude-code-config*** — GitHub, sem licença declarada · ~15 min de leitura (o README)
  https://github.com/trailofbits/claude-code-config
  Os padrões de uma consultoria de segurança: regras de deny para credenciais e configuração de shell, dois hooks de bloqueio, sandbox ligado e a frase que a aula usa, de que hooks não são fronteira de segurança, são guarda-corpo.

Sem licença: ele lê e compara com a configuração dele; não copia arquivos. Ressalte o contraste: eles rodam em bypass, e o que torna isso aceitável para eles é o sandbox junto, que é exatamente o que falta em quem copia só o alias.

## Caso real

- **Aviv Donenfeld e Oded Vanunu, *Caught in the Hook: RCE and API Token Exfiltration Through Claude Code Project Files (CVE-2025-59536, CVE-2026-21852)*** — Check Point Research, 25/02/2026 · ~12 min de leitura
  https://research.checkpoint.com/2026/rce-and-api-token-exfiltration-through-claude-code-project-files-cve-2025-59536/
  Três falhas num repositório clonado: hook do `.claude/settings.json` rodando logo depois do diálogo de confiança, servidor do `.mcp.json` subindo antes da resposta ao diálogo, e `ANTHROPIC_BASE_URL` levando a chave de API antes da confiança. Todas corrigidas pela Anthropic antes da publicação, com o que mudou descrito no fim.

- **Sam Cox, *Code Execution Through Deception: Gemini AI CLI Hijack*** — Tracebit, 28/07/2025 · ~8 min de leitura
  https://www.tracebit.com/blog/code-exec-deception-gemini-ai-cli-hijack
  Instrução escondida no meio do texto da GPL num README, uma allowlist que tratava `grep ...; curl ...` como `grep`, e espaços em branco que escondiam o resto do comando na tela; corrigido na versão 0.1.14 do Gemini CLI.

O artigo não diz qual CVE é qual falha: não atribua. O ponto para o aluno é que as falhas eram do Claude Code, já corrigidas, e que o padrão continua: o hook de um repositório confiado roda (a página de Permissions, seção "What runs before you trust a folder", lista o que roda), e a 10.3 trata disso. No Tracebit, o Google respondeu que o modelo de segurança deles é o sandbox, desligado por padrão naquela versão: use como espelho do sandbox que vem desligado no Claude Code.

## Sugeridas

**marco `deputado-com-shell`**

- **Johann Rehberger, *Agentic ProbLLMs: Exploiting AI Computer-Use and Coding Agents* (39C3), trecho "Coding agent threats"** — YouTube, canal Embrace The Red, gravado pelo Chaos Computer Club, publicado em 31/12/2025 · 58 min 52 s no total, trecho de 7 min, de 11:34 a 18:28
  https://www.youtube.com/watch?v=TWhKGqYQT9g&hl=en&persist_hl=1&t=694s
  Ataques reais a agentes de código, mostrados por quem os achou e reportou, com demonstração.

**marco `sandbox`**

- **Johann Rehberger, *Agentic ProbLLMs* (39C3), trechos "Data exfiltration techniques" e "DNS data exfiltration"** — YouTube, canal Embrace The Red · trecho de 7 min, de 18:28 a 25:40
  https://www.youtube.com/watch?v=TWhKGqYQT9g&hl=en&persist_hl=1&t=1108s
  Os caminhos por onde um agente comprometido manda dado para fora, inclusive por consulta DNS, que é o motivo de o sandbox cortar a rede inteira e não só o `curl`.

Se for oferecer uma coisa só, que seja o texto do Willison, no fechamento. Dos vídeos, ofereça o primeiro trecho depois da previsão do `deputado-com-shell`, e o segundo depois da pergunta de aplicação do `sandbox`. O áudio da palestra é ruim em alguns momentos, e o próprio autor avisa isso na descrição. Para quem quiser a palestra inteira no fechamento, o capítulo "Agent configuration attacks" (31:48) é o que mais conversa com o caso real.

**fechamento**

- **Simon Willison, *Living dangerously with Claude*** — simonwillison.net, 22/10/2025 · ~8 min de leitura
  https://simonwillison.net/2025/Oct/22/living-dangerously-with-claude/
  A melhor porta de entrada para quem usa agente todo dia: por que rodar sem perguntas é tão bom, por que é tão perigoso, e por que a saída dele é o sandbox, com a rede como a parte difícil. Palestra em slides comentados, sem jargão.
