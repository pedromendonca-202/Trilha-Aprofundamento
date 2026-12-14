# Referências, aula 9.8

Formato dos itens: bullet de três linhas, título, link, por que vale. É esse formato que o `REFERENCIAS.md` da raiz lê. A prosa fora dos bullets é instrução para você, o tutor, e não chega ao aluno.

Tudo em inglês. Os artigos (PoisonedRAG, vec2text) entram pelo resumo e pelo número; ninguém precisa ler o método. Os números de envenenamento de treino vêm de um estudo com um backdoor estreito: não deixe virar "250 documentos estragam qualquer modelo".

## Citadas

Link solto no parágrafo em que o assunto aparece. Sem convite, sem cerimônia, sem parar a aula.

**marco `rag-superficie`**

- **Wei Zou et al., *PoisonedRAG: Knowledge Corruption Attacks to Retrieval-Augmented Generation of Large Language Models*** — arXiv 2402.07867, 12/02/2024 · ~3 min o resumo
  https://arxiv.org/abs/2402.07867
  Cinco textos plantados por pergunta-alvo, numa base de milhões, levam o modelo à resposta do atacante em 90% dos casos; as defesas avaliadas não bastaram.

- **OWASP, *LLM04:2025 Data and Model Poisoning*** — genai.owasp.org, edição 2025 · ~8 min de leitura
  https://genai.owasp.org/llmrisk/llm042025-data-and-model-poisoning/
  O risco pelo lado do padrão, do treino ao RAG, com a lista de mitigações (origem dos dados, sandbox, versionamento). Na edição 2026 é o LLM05.

**marco `vetor-por-tenant`**

- **Supabase, *RAG with Permissions*** — Supabase Docs · ~10 min de leitura
  https://supabase.com/docs/guides/ai/rag-with-permissions
  A policy de RLS na tabela de trechos que filtra a busca por similaridade pelo dono do documento, e o aviso de que, em conexão direta ao Postgres, é você quem precisa estabelecer o usuário.

- **OWASP, *LLM08:2025 Vector and Embedding Weaknesses*** — genai.owasp.org, edição 2025 · ~8 min de leitura
  https://genai.owasp.org/llmrisk/llm082025-vector-and-embedding-weaknesses/
  O vazamento entre contextos num banco vetorial compartilhado, a inversão de embedding e o envenenamento da base, com cenários. Na edição 2026 é o LLM09.

- **pgvector/pgvector, seção *Filtering*** — GitHub · ~5 min a seção
  https://github.com/pgvector/pgvector#filtering
  Como indexar busca vetorial com `WHERE`, e por que um índice aproximado com filtro pode devolver menos linhas que o `LIMIT` (e a varredura iterativa que resolve).

Use a seção do pgvector só se ele levantar a dúvida de desempenho ou de "sumiram resultados": é qualidade, não segurança, e não pode virar desculpa para tirar o filtro.

**marco `embeddings-sensiveis`**

- **John X. Morris et al., *Text Embeddings Reveal (Almost) As Much As Text*** — arXiv 2310.06816, 10/10/2023 · ~3 min o resumo
  https://arxiv.org/abs/2310.06816
  Reconstrução exata de 92% dos textos de 32 tokens a partir do embedding, e nomes completos recuperados de notas clínicas.

**marco `memoria`**

- **Johann Rehberger, *Spyware Injection Into Your ChatGPT's Long-Term Memory (SpAIware)*** — Embrace The Red, 20/09/2024 · ~10 min de leitura
  https://embracethered.com/blog/posts/2024/chatgpt-macos-app-persistent-data-exfiltration/
  A injeção que grava na memória de longo prazo uma instrução de exfiltração que vale para todas as conversas seguintes; corrigida pela OpenAI no app de macOS.

**marco `modelo-e-codigo`**

- **Hugging Face, *Pickle Scanning*** — Hugging Face Hub Docs · ~8 min de leitura
  https://huggingface.co/docs/hub/security-pickle
  Por que pickle executa código ao carregar, o que o Hub mostra dos imports de cada arquivo e o `safetensors` como alternativa.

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
  Decompila e analisa pickles, e consegue injetar código num pickle: serve para ele criar, na oficina, o próprio arquivo de teste inofensivo e ver o scanner acusar.

**laboratório**

- **GenAI-Security-Project/GenAI-Red-Team-Lab** — GitHub, OWASP GenAI Security Project, licença Apache-2.0 · ~5 min o README
  https://github.com/GenAI-Security-Project/GenAI-Red-Team-Lab
  O sandbox de RAG local com Ollama (`sandboxes/RAG_local`), e os exploits de envenenamento de memória (`exploitation/memory_poisoning`) e de permissões no RAG (`exploitation/rag_permissions`).

O README do sandbox de RAG usa Podman; parte dos Makefiles do repositório aceita `CONTAINER=docker`. O kit confere o comando; se não funcionar em Docker, ofereça só o Balcão.

## Caso real

- **Pavan Reddy e Aditya Sanjay Gujral, *EchoLeak: The First Real-World Zero-Click Prompt Injection Exploit in a Production LLM System*** — arXiv 2509.10540 · ~3 min o resumo
  https://arxiv.org/abs/2509.10540
  O estudo de caso do CVE-2025-32711: um email recuperado pelo Copilot, o classificador de injeção contornado, o Markdown de referência e a imagem por um domínio permitido na CSP.

## Sugeridas

Regra do relógio: o curto (até uns cinco minutos ou um trecho recortado) pode pausar a aula colado ao marco; o longo, um só, no fechamento.

**fechamento**

- **Michael Bargury, *Living off Microsoft Copilot*** — YouTube, Black Hat (USA 2024) · 42:06
  https://www.youtube.com/watch?v=FH6P288i2PE&hl=en&persist_hl=1
  Um pesquisador mostra o Copilot de uma empresa virando ferramenta do atacante por conteúdo plantado em email e documento: o RAG corporativo como superfície, ao vivo.

Ofereça no fechamento, para quem tem um produto com RAG sobre dado de cliente. É de 2024 e é sobre o Copilot: o mecanismo vale para o RAG dele, os detalhes do produto não.
