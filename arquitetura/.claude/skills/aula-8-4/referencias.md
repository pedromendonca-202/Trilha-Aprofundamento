# Referências, aula 8.4

Formato dos itens: bullet de três linhas, título, link, por que vale. É esse formato
que o `REFERENCIAS.md` da raiz lê. A prosa fora dos bullets é instrução para você,
o tutor, e não chega ao aluno.

Páginas abertas em 22 e 23/12/2026. Se ele perguntar como se engana um agente, fique no risco e na
barreira: testar o próprio agente, com autorização, é assunto da trilha de Segurança.

## Citadas

Link solto no parágrafo em que o assunto aparece. Sem convite, sem cerimônia, sem parar a aula.

**marco `autonomia-e-limites`**

- **WhatsApp, *Política do WhatsApp Business*** — whatsappbusiness.com, em português, 01/01/2026 · ~6 min
  https://whatsappbusiness.com/pt-br/policy/
  A exigência de um caminho rápido e claro até uma pessoa quando a conversa é automatizada, e os limites para saúde.

- **AWS, *Agentic AI Lens*** — Well-Architected, 10/06/2026 · consulta
  https://docs.aws.amazon.com/wellarchitected/latest/agentic-ai-lens/agentic-ai-lens.html
  Fazer sozinho, avisar ou pedir aprovação, conforme o impacto e a chance de desfazer, na forma de perguntas de revisão.

**marco `triade-no-desenho`**

- **Simon Willison, *The lethal trifecta for AI agents*** — simonwillison.net, 16/06/2025 · ~8 min
  https://simonwillison.net/2025/Jun/16/the-lethal-trifecta/
  As três pontas, e por que um filtro que acerta 95% é nota de reprovação em segurança.

**marco `evals-de-agente`**

- **Anthropic, *Demystifying evals for AI agents*** — jan. 2026 · ~20 min
  https://www.anthropic.com/engineering/demystifying-evals-for-ai-agents
  Estado final, pass^k e de onde tirar os primeiros casos. É a base deste marco.

- **Fortune, *AI-powered coding tool wiped out a software company's database*** — 23/07/2025 · ~5 min
  https://fortune.com/2025/07/23/ai-coding-tool-replit-wiped-database-called-it-a-catastrophic-failure/
  O caso da Replit, com o que a empresa mudou depois.

## Sugeridas

Para depois da aula, se ele quiser continuar.

**marco `catalogo-de-ferramentas`**

- **HumanLayer, *12-Factor Agents*** — GitHub · ~30 min
  https://github.com/humanlayer/12-factor-agents
  Doze decisões de desenho. Comece pela 7 (falar com pessoas por ferramenta) e pela 8 (o fluxo é seu).

**marco `execucao-duravel`**

- **Anthropic, *How we built our multi-agent research system*** — jun. 2025 · ~15 min
  https://www.anthropic.com/engineering/multi-agent-research-system
  Um agente longo em produção: retomar de onde parou, acompanhar sem ler conteúdo e publicar versão nova sem derrubar quem está no meio.

- **Microsoft, *AI agent orchestration patterns*** — Azure Architecture Center, 09/12/2026 · ~15 min
  https://learn.microsoft.com/en-us/azure/architecture/ai-ml/guide/ai-agent-design-patterns
  Para o dia em que alguém propuser vários agentes. O texto diz que um só, com ferramentas, costuma ser o ponto de partida certo.

**marco `evals-de-agente`**

- **Stanford CS329Z, *Lecture 12: How to Evaluate AI Agents, Benchmark Design*** — John Yang, YouTube, 26/11/2026 · 1h21
  https://www.youtube.com/watch?v=_iVIugwpiUI&hl=en&persist_hl=1
  Como se desenha uma prova para agentes. É sobre benchmark, e não sobre teste de produção; as armadilhas são parecidas.
