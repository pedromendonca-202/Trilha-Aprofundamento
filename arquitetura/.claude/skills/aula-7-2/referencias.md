# Referências, aula 7.2

Formato dos itens: bullet de três linhas, título, link, por que vale. É esse formato
que o `REFERENCIAS.md` da raiz lê. A prosa fora dos bullets é instrução para você,
o tutor, e não chega ao aluno.

Tudo em inglês. Se ele for abrir uma só, é o vídeo de 14 minutos de Hamel Husain:
mostra a análise de erro sendo feita, que é a parte que mais se pula.

## Citadas

Link solto no parágrafo em que o assunto aparece. Sem convite, sem cerimônia, sem parar a aula.

**marco `analise-de-erro`**

- **Hamel Husain e Shreya Shankar, *Evals FAQ*** — atualizado em 28/11/2026 · consulta por pergunta
  https://hamel.dev/blog/posts/evals-faq/
  Respostas curtas de quem ensina isso: quantas conversas ler, quando parar, juiz do mesmo modelo, o que pôr no CI.

**marco `conjunto-das-falhas`**

- **Anthropic, *Demystifying evals for AI agents*** — 09/01/2026 · ~25 min
  https://www.anthropic.com/engineering/demystifying-evals-for-ai-agents
  O vocabulário da aula: transcrição, resultado, capacidade, regressão, pass@k e pass^k, com um roteiro para começar.

**marco `tipos-de-avaliador`**

- **Claude Docs, *Define success criteria and build evaluations*** — Anthropic · ~15 min
  https://platform.claude.com/docs/en/test-and-evaluate/develop-tests
  Exemplos de avaliador em código e de prompt de juiz, com a resposta em sim ou não.

**marco `prompt-versionado-e-ci`**

- **promptfoo Docs, *CI/CD integration*** — promptfoo.dev · ~10 min
  https://www.promptfoo.dev/docs/integrations/ci-cd/
  Como pôr uma suíte de verdade no CI e fazê-la barrar o merge. É a ferramenta aberta que ocupa o lugar do laboratório.

**Caso real**

- **Anthropic, *A postmortem of three recent issues*** — 17/09/2025 · ~12 min
  https://www.anthropic.com/engineering/a-postmortem-of-three-recent-issues
  Três defeitos ao mesmo tempo, e o trecho honesto sobre por que as avaliações não viram.

## Sugeridas

Para depois da aula, uma de cada vez, conforme o interesse dele.

**marco `analise-de-erro`**

- **Hamel Husain, *AI Eval Concepts Explained in 15 Minutes*** — vídeo · 14 min
  https://www.youtube.com/watch?v=3rlYBCDK0K4&hl=en&persist_hl=1
  Análise de erro a partir de 2:57, avaliadores automáticos em 6:55 e as armadilhas em 10:18.

- **Hamel Husain, *Your AI Product Needs Evals*** — 29/03/2024 · ~20 min
  https://hamel.dev/blog/posts/evals/
  O texto que popularizou o assunto, com um produto real do começo ao fim.

**marco `tipos-de-avaliador`**

- **Stanford CME295, *Lecture 7*** — vídeo · 1h45
  https://www.youtube.com/watch?v=uoSynlTDyMs&hl=en&persist_hl=1
  Para ver a teoria: pass@k em 17:14, LLM-juiz em 33:48 e as manias do juiz em 44:27.

**marco `prompt-versionado-e-ci`**

- **Langfuse, o repositório** — aberto · consulta
  https://github.com/langfuse/langfuse
  Guarda traces, versões de prompt e notas. Dá para rodar na própria máquina.
