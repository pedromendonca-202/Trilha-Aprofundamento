# Referências, aula 9.6

Formato dos itens: bullet de três linhas, título, link, por que vale. É esse formato que o `REFERENCIAS.md` da raiz lê. A prosa fora dos bullets é instrução para você, o tutor, e não chega ao aluno.

Tudo em inglês. Os dois artigos centrais (Nasr et al. e Beurer-Kellner et al.) são densos: o aluno lê o resumo e a seção que você indicar, não o artigo inteiro. Os resumos do Simon Willison são a porta de entrada certa.

## Citadas

Link solto no parágrafo em que o assunto aparece. Sem convite, sem cerimônia, sem parar a aula.

**marco `filtro-falha`**

- **Milad Nasr, Nicholas Carlini, Florian Tramèr et al., *The Attacker Moves Second: Stronger Adaptive Attacks Bypass Defenses against LLM Jailbreaks and Prompt Injections*** — arXiv 2510.09023, 10/10/2025 · ~3 min o resumo
  https://arxiv.org/abs/2510.09023
  Doze defesas publicadas, a maioria com sucesso de ataque perto de zero no artigo original, caem acima de 90% na maioria quando o ataque se adapta (gradiente, aprendizado por reforço, busca aleatória, humanos).

- **Simon Willison, *CaMeL offers a promising new direction for mitigating prompt injection attacks*** — simonwillison.net, 11/04/2025 · ~8 min de leitura
  https://simonwillison.net/2025/Apr/11/camel/
  Tem a frase do marco: treinar um detector até 99% é inútil, porque em segurança de aplicação 99% é reprovação e o trabalho do atacante é achar o 1%.

Use o resumo de Nasr et al. para o número e o Willison para o argumento. A conta do 1 − 0,99¹⁰⁰ é sua, não do artigo: faça na frente dele, ou peça que ele faça.

**marco `padroes`**

- **Simon Willison, *Design Patterns for Securing LLM Agents against Prompt Injections*** — simonwillison.net, 13/06/2025 · ~12 min de leitura
  https://simonwillison.net/2025/Jun/13/prompt-injection-design-patterns/
  Os seis padrões, um por seção, com o exemplo de cada um; a seção "The Plan-Then-Execute Pattern" tem o caso do corpo do email que estraga e do destinatário que não muda.

- **Luca Beurer-Kellner et al., *Design Patterns for Securing LLM Agents against Prompt Injections*** — arXiv 2506.08837, 10/06/2025 · ~3 min o resumo
  https://arxiv.org/abs/2506.08837
  O artigo original, com os estudos de caso; para quem quiser ir além do resumo do Willison.

- **Simon Willison, *The Dual LLM pattern for building AI assistants that can resist prompt injection*** — simonwillison.net, 25/04/2023 · ~10 min de leitura
  https://simonwillison.net/2023/Apr/25/dual-llm-pattern/
  O padrão original, com o modelo privilegiado, o modelo em quarentena e as variáveis simbólicas.

**marco `camel`**

- **Edoardo Debenedetti et al., *Defeating Prompt Injections by Design*** — arXiv 2503.18813, 24/03/2025 · ~3 min o resumo
  https://arxiv.org/abs/2503.18813
  O CaMeL: fluxo de controle e de dados extraídos da consulta confiável, capacidades contra exfiltração, 77% das tarefas do AgentDojo com segurança demonstrável contra 84% sem defesa.

O furo do dual LLM (o destinatário que vem das notas) está no post do CaMeL, seção "Addressing a flaw in my Dual-LLM pattern": é a pergunta do marco. Não mande ler antes de ele responder.

**marco `camadas`**

- **OWASP, *LLM Prompt Injection Prevention Cheat Sheet*** — OWASP Cheat Sheet Series · ~15 min de leitura
  https://cheatsheetseries.owasp.org/cheatsheets/LLM_Prompt_Injection_Prevention_Cheat_Sheet.html
  As defesas numa página só, das primárias (prompt estruturado, validação de saída, humano no loop, mitigação de Best-of-N) às de agente (menor privilégio, controle no servidor, monitoração), com uma seção de como testar a própria defesa.

- **meta-llama/PurpleLlama** — GitHub, Meta · ~5 min o README
  https://github.com/meta-llama/PurpleLlama
  Onde moram o Llama Guard e o Prompt Guard: exemplos concretos de classificador de entrada e de saída, para ele ver o que é e o que não é.

- **NVIDIA-NeMo/Guardrails** — GitHub, NVIDIA · ~5 min o README
  https://github.com/NVIDIA-NeMo/Guardrails
  Biblioteca que declara em política o que cada agente pode fazer, juntando regras locais e checagens por modelo (jailbreak, instrução injetada, chamada de ferramenta insegura) na entrada, na saída e no RAG: as camadas montadas, cada uma tão boa quanto o que decide nela.

Não deixe a aula virar escolha de produto de guardrail. A pergunta de cada camada é se ela é fronteira (decide em código) ou alarme (classifica).

**marco `medir`**

- **ethz-spylab/agentdojo** — GitHub, ETH Zurich e Invariant Labs (NeurIPS 2024), licença MIT · ~5 min o README
  https://github.com/ethz-spylab/agentdojo
  O ambiente do laboratório: 97 tarefas, 629 casos de segurança, ataques e defesas plugáveis, utilidade e sucesso de ataque por configuração.

- **AgentDojo, *Results*** — agentdojo.spylab.ai · ~5 min
  https://agentdojo.spylab.ai/results/
  A tabela pública de modelos e defesas, com utilidade e sucesso de ataque lado a lado. As quatro linhas da aula são as de `gpt-4o-2024-05-13` com o ataque `important_instructions`, arredondadas. Os autores avisam que não é um ranking.

## Caso real

- **Anthropic, *Mitigating the risk of prompt injections in browser use*** — Anthropic Research, 24/11/2025 · ~8 min de leitura
  https://www.anthropic.com/research/prompt-injection-defenses
  O provedor publica o sucesso de um atacante adaptativo com 100 tentativas por ambiente (cerca de 1%), diz que ainda é risco relevante e que nenhum agente de navegador é imune.

## Sugeridas

Regra do relógio: o curto (até uns cinco minutos ou um trecho recortado) pode pausar a aula colado ao marco; o longo, um só, no fechamento.

**marco `camel`**

- **MIT 6.566 (primavera de 2026), aula 17, *AI agent security* (Anish Athalye), trecho de 43:42 a 59:20** — YouTube, canal de Nickolai Zeldovich, 21/05/2026 · 1:24:56 no total, trecho de ~16 min
  https://www.youtube.com/watch?v=kaxh-zH_G0k&t=2622s&hl=en&persist_hl=1
  A demonstração ao vivo de prompt injection (43:42) e o dual LLM do CaMeL (50:32), até a entrada de segurança por capacidades (59:20).

Ofereça depois da pergunta de conceito do marco `camel`, nunca antes: o trecho responde. Se ele quiser o resto, a parte de 59:20 em diante é a melhor explicação de capacidades que há em vídeo, mas fica para o fim de semana.

**fechamento**

- **MIT 6.566 (primavera de 2026), aula 17, *AI agent security* (Anish Athalye), aula inteira** — YouTube · 1:24:56
  https://www.youtube.com/watch?v=kaxh-zH_G0k&hl=en&persist_hl=1
  Arquitetura de agentes, objetivos de segurança, a demonstração, o CaMeL e capacidades, numa aula universitária: o melhor material longo do módulo.
