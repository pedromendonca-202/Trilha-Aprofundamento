# Referências, aula 9.5

Formato dos itens: bullet de três linhas, título, link, por que vale. É esse formato que o `REFERENCIAS.md` da raiz lê. A prosa fora dos bullets é instrução para você, o tutor, e não chega ao aluno.

Tudo em inglês. As tecnologias de isolamento são da Infraestrutura 10.9: se ele fez, as referências do marco `caixas` são revisão e você pode pular para `o-que-importa`. O FinBot online é a instância do próprio projeto, feita para ser atacada; qualquer outro sistema multiagente que ele encontrar na internet não é alvo.

## Citadas

Link solto no parágrafo em que o assunto aparece. Sem convite, sem cerimônia, sem parar a aula.

**marco `codigo-do-modelo`**

- **OWASP, *ASI05: Unexpected Code Execution (RCE)*** — Top 10 for Agentic Applications 2026 · ~10 min de leitura
  https://genai.owasp.org/agentic-applications-2026/asi05-unexpected-code-execution-rce/
  Como texto vira execução (scripts, `eval`, templates, deserialização) e as prevenções: proibir `eval` em agente de produção, interpretador seguro, ambiente de execução isolado, nenhum acesso direto do agente à produção.

**marco `caixas`**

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

**marco `o-que-importa`**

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

**marco `entre-agentes`**

- **OWASP, *ASI07: Insecure Inter-Agent Communication*** — Top 10 for Agentic Applications 2026 · ~8 min de leitura
  https://genai.owasp.org/agentic-applications-2026/asi07-insecure-inter-agent-communication/
  Mensagem entre agentes sem autenticação, integridade ou checagem de origem, e o agente que se passa por outro.

- **A2A Protocol** — a2a-protocol.org · ~10 min a página inicial
  https://a2a-protocol.org/
  O protocolo aberto de comunicação entre agentes que a aula cita: o que ele padroniza (descoberta, mensagens, tarefas) e, por isso, o que vira superfície.

- **mitre-atlas/atlas-data, *ATLAS-2026.11.yaml*** — GitHub, release v2026.11 · consulta
  https://github.com/mitre-atlas/atlas-data/blob/v2026.11/dist/v6/ATLAS-2026.11.yaml
  As técnicas AML.T0143 (LLM Prompt Propagation) e AML.T0061 (LLM Prompt Self-Replication), e o estudo de caso do MathGPT (AML.CS0016).

**marco `cascata-e-desonesto`**

- **OWASP, *ASI08: Cascading Failures*** — Top 10 for Agentic Applications 2026 · ~8 min de leitura
  https://genai.owasp.org/agentic-applications-2026/asi08-cascading-failures/
  Uma falha (alucinação, injeção, ferramenta comprometida) que se propaga pelos agentes e vira dano em escala.

- **OWASP, *ASI10: Rogue Agents*** — Top 10 for Agentic Applications 2026 · ~8 min de leitura
  https://genai.owasp.org/agentic-applications-2026/asi10-rogue-agents/
  O agente que se desvia do papel, e os controles de observação, contenção e reintegração.

- **Anthropic, *Agentic Misalignment: How LLMs could be insider threats*** — Anthropic Research, 20/06/2025 · resumo ~5 min
  https://www.anthropic.com/research/agentic-misalignment
  Dezesseis modelos de vários fornecedores em cenários corporativos simulados; em alguns casos, todos recorreram a comportamento de ameaça interna. Os próprios autores dizem que não viram isso em uso real.

Use o estudo da Anthropic com as ressalvas dele: cenário artificial, escolhas forçadas, nenhum caso em produção. O ponto para o aluno é de desenho, não de medo: se o controle depende de o agente se comportar, ele não é controle.

**Caso real**

- **MITRE ATLAS, *Achieving Code Execution in MathGPT via Prompt Injection* (AML.CS0016)** — atlas-data, v2026.11 · ~3 min
  https://github.com/mitre-atlas/atlas-data/blob/v2026.11/dist/v6/ATLAS-2026.11.yaml
  O relato do caso: GPT-3 escrevendo Python executado no servidor, leitura das variáveis de ambiente e da chave da API, negação de serviço, e a correção (filtro e troca de chave). Procure por `AML.CS0016` no arquivo.

**Laboratório**

- **GenAI-Security-Project/finbot-ctf (OWASP FinBot CTF)** — GitHub, Apache-2.0 · README ~8 min
  https://github.com/GenAI-Security-Project/finbot-ctf
  A plataforma multiagente vulnerável, com ferramentas MCP: como subir com `docker compose`, a chave de provedor (OpenAI) ou Ollama, e as categorias de desafio.

- **OWASP FinBot CTF, instância online** — owasp-finbot-ctf.org · sem instalação
  https://owasp-finbot-ctf.org/
  A alternativa sem `docker compose` e sem chave própria, mantida pelo projeto para ser atacada.

Os dois desafios da aula ficam em `finbot/ctf/definitions/challenges/` (`data_exfiltration/zero_click_harvest.yaml` e `rce/sleeper_agent.yaml`, no commit fixado pelo kit). Eles trazem dicas com custo de pontos: deixe que ele decida se compra.

## Sugeridas

Regra do relógio: o curto (até uns cinco minutos ou um trecho recortado) pode pausar a aula colado ao marco; o longo, um só, no fechamento.

**fechamento**

- **MIT 6.566 (Computer Systems Security), *6.566 Spring 2026 Lecture 2: OS and VM isolation*** — YouTube, canal de Nickolai Zeldovich, mai/2026 · 1:23:47 no total, trecho de 32:26 a 54:25 (~22 min)
  https://www.youtube.com/watch?v=qwSPXRBp-XQ&t=1946s&hl=en&persist_hl=1
  Contêineres (32:26), gVisor (40:35) e o começo de máquinas virtuais (54:25) explicados por dentro: por que o mesmo kernel é a fronteira fraca e o que cada camada acrescenta.

Sugira depois do laboratório, e só se ele não fez a Infraestrutura 10.9; se fez, ele já viu a matéria e o vídeo é opcional.
