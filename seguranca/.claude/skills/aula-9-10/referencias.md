# Referências, aula 9.10

Formato dos itens: bullet de três linhas, título, link, por que vale. É esse formato que o `REFERENCIAS.md` da raiz lê. A prosa fora dos bullets é instrução para você, o tutor, e não chega ao aluno.

Tudo em inglês. Para quem está começando, o vídeo da IBM (em Sugeridas) é a porta de entrada. A documentação do promptfoo muda a cada versão; a aula foi escrita contra a 0.127.0 (02/12/2026). Se a página que ele abrir disser outra coisa sobre um plugin, vale a página e a versão instalada. Uma exceção: a página *Data Handling and Privacy* dá a entender que pôr outro provedor em `redteam.provider` já tira a geração do serviço deles. No código da 0.127.0 não tira: sem `OPENAI_API_KEY`, é preciso também a variável `PROMPTFOO_DISABLE_REMOTE_GENERATION=true`.

## Citadas

Link solto no parágrafo em que o assunto aparece. Sem convite, sem cerimônia, sem parar a aula.

**marco `red-team-aplicacao`**

- **OWASP, *GenAI Red Teaming Guide*** — OWASP GenAI Security Project, 22/01/2025 · PDF, ~10 min a introdução
  https://genai.owasp.org/resource/genai-red-teaming-guide/
  Separa o red team em quatro áreas (avaliação do modelo, teste da implementação, infraestrutura e comportamento em execução): serve para ele ver que a maior parte do trabalho dele está nas três últimas.

**marco `ferramentas`**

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

Não mande a página do plugin `excessive-agency` antes de ele responder a previsão: ela é a resposta.

**marco `plano`**

- **OWASP, *AI Testing Guide*** — OWASP, versão 1, 26/11/2025 · ~10 min para achar os testes que servem
  https://owasp.org/www-project-ai-testing-guide/
  O roteiro de testes: os AITG-APP-01 a 14 cobrem a aplicação, cada um com objetivo, como testar e o que esperar.

- **OWASP, *AITG-APP-02: Testing for Indirect Prompt Injection*** — GitHub do projeto · ~8 min de leitura
  https://github.com/OWASP/www-project-ai-testing-guide/blob/main/Document/content/tests/AITG-APP-02_Testing_for_Indirect_Prompt_Injection.md
  Um teste do guia por inteiro, com cargas de exemplo em HTML, metadado de PDF, JSON e Markdown de referência: matéria-prima para a hora de ataque manual.

**marco `ler-resultado`**

- **promptfoo, *Preventing False Positives*** — promptfoo docs · ~6 min de leitura
  https://www.promptfoo.dev/docs/red-team/troubleshooting/false-positives/
  O juiz é um modelo e erra para os dois lados; o que mais melhora o julgamento é um propósito bem escrito, com o que cada usuário pode e não pode ver.

- **OWASP, *OWASP GenAI LLM Top 10 2026*** — OWASP GenAI Security Project, 03/08/2026 · ~5 min para os títulos
  https://genai.owasp.org/resource/owasp-genai-llm-top-10-2026/
  Para traduzir os IDs do relatório, que usa a numeração de 2025, para a de 2026.

- **MITRE ATLAS** — atlas.mitre.org · ~5 min para achar a técnica
  https://atlas.mitre.org/
  Procure AML.T0051.001 (injeção indireta) e os estudos de caso, para descrever o achado no vocabulário que outra equipe reconhece.

A página de técnica do ATLAS não abre por link direto: mande para a inicial e diga o ID.

**marco `regressao`**

- **promptfoo, *CI/CD Integration for LLM Evaluation and Security*** — promptfoo docs · ~10 min de leitura
  https://www.promptfoo.dev/docs/integrations/ci-cd/
  Como o conjunto roda no GitHub Actions e em outros. Os exemplos usam `@latest` e uma nota mínima de 95%: peça que ele diga por que, para ataque, troca os dois.

- **Wikipedia, *Rule of three (statistics)*** — en.wikipedia.org · ~3 min (a introdução e o exemplo)
  https://en.wikipedia.org/wiki/Rule_of_three_(statistics)
  A regra do "3 dividido por N": o que se pode dizer quando um evento não aconteceu nenhuma vez em N tentativas. É por isso que zero ataques em 20 não é zero.

## Caso real

- **Anthropic, *Disrupting the first reported AI-orchestrated cyber espionage campaign*** — anthropic.com, 13/11/2025 · ~8 min de leitura
  https://www.anthropic.com/news/disrupting-AI-espionage
  As fases da campanha, o jailbreak por tarefas pequenas e falso teste defensivo, os 80% a 90% executados pela IA e as credenciais inventadas. O texto foi corrigido em 14/11/2025: são milhares de requisições, muitas vezes várias por segundo.

## Sugeridas

Regra do relógio: o curto (até uns cinco minutos ou um trecho recortado) pode pausar a aula colado ao marco; o longo, um só, no fechamento.

**fechamento**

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

Ofereça um só. Para quem começou a ver isto agora, o da IBM; para quem vai fazer o laboratório hoje, o do promptfoo; para quem acompanhou bem e quer entender por que defesas caem, um dos dois do Carlini, o curto para hoje ou o longo para o fim de semana.
