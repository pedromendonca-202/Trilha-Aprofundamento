# Referências, aula 9.9

Formato dos itens: bullet de três linhas, título, link, por que vale. É esse formato que o `REFERENCIAS.md` da raiz lê. A prosa fora dos bullets é instrução para você, o tutor, e não chega ao aluno.

Tudo em inglês. Termos de provedor mudam sem aviso na aula: antes de repetir um número de retenção, abra a página. As páginas abaixo foram lidas em 14/12/2026, e a aula diz isso. Se o provedor dele não estiver aqui (Groq, Mistral, DeepSeek, um modelo no Bedrock), o trabalho é o mesmo: achar a página de uso de dados do plano que ele usa e citar o trecho.

## Citadas

Link solto no parágrafo em que o assunto aparece. Sem convite, sem cerimônia, sem parar a aula.

**marco `denial-of-wallet`**

- **OWASP, *LLM10:2025 Unbounded Consumption*** — genai.owasp.org, edição 2025 · ~8 min de leitura
  https://genai.owasp.org/llmrisk/llm102025-unbounded-consumption/
  Denial of wallet, entrada de tamanho variável, consultas em massa, extração do modelo por consulta e as mitigações (validação de entrada, limite de taxa, cota, monitoração). Na edição 2026 é o LLM06.

- **MITRE ATLAS** — atlas.mitre.org, versão 2026.11 · ~5 min para achar a técnica
  https://atlas.mitre.org/
  Procure AML.T0034, Cost Harvesting, com as sub-técnicas Excessive Queries, Resource-Intensive Queries e Agentic Resource Consumption.

- **Anthropic, *Pricing*** — Claude Platform Docs · ~3 min a tabela de modelos
  https://platform.claude.com/docs/en/about-claude/pricing
  De onde saem os dois preços da conta da aula (entrada e saída, por milhão de tokens). Se ele usa outro provedor, a conta é a mesma com a tabela do dele.

A página de técnica do ATLAS é montada no navegador e não abre por link direto: mande para a página inicial e diga o ID para buscar.

**marco `llmjacking`**

- **Alessandro Brucato (Sysdig TRT), *LLMjacking: Stolen Cloud Credentials Used in New AI Attack*** — Sysdig, 06/05/2024 · ~12 min de leitura
  https://sysdig.com/blog/llmjacking-stolen-cloud-credentials-used-in-new-ai-attack/
  O caso da aula: a credencial roubada pelo Laravel vulnerável, os dez serviços de IA testados, a sonda com parâmetro inválido que não dispara acesso negado, o proxy reverso e a estimativa, no pior caso, de mais de US$ 46 mil por dia.

- **AWS, *Request access to models*** — Amazon Bedrock User Guide · ~6 min de leitura
  https://docs.aws.amazon.com/bedrock/latest/userguide/model-access.html
  O acesso a muitos modelos vem ligado por padrão, e como bloquear por política (SCP ou IAM) os que você não usa. O texto da Sysdig, de 2024, ainda fala em pedir acesso: isso mudou.

**marco `tetos`**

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

Use a do provedor dele. Se não for nenhum desses, ele procura o equivalente e responde a uma pergunta: ao bater, a chamada é recusada ou só chega um aviso?

**marco `alerta`**

A mesma página da Sysdig traz, no fim, a regra de detecção para a sonda com parâmetro inválido. Para o resto do marco não há leitura obrigatória: a tabela de sinais da aula basta, e a 13.1 aprofunda registro e alerta.

**marco `provedor`**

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

Os quatro artigos da Anthropic estão aqui para mostrar o contraste API contra consumidor e o "acordo que muda", não para eleger provedor. Se ele usa outro, a fluência pede o trecho do dele.

## Sugeridas

Regra do relógio: o curto (até uns cinco minutos ou um trecho recortado) pode pausar a aula colado ao marco; o longo, um só, no fechamento.

**fechamento**

- **Jeff Crume, *What is LLMJacking? The Hidden Cloud Security Threat of AI Models*** — YouTube, IBM Technology, 09/04/2025 · 7:21
  https://www.youtube.com/watch?v=dibZ1itSvM4&hl=en&persist_hl=1
  O ataque explicado no quadro, para quem nunca ouviu falar: como a credencial é roubada, quem paga a conta e como se defender.

- **Auth0, *LLMjacking and the Hidden Cost of a Stolen API Key*** — Auth0 Blog, 18/06/2026 · ~10 min de leitura
  https://auth0.com/blog/llmjacking-stolen-api-key-hidden-cost/
  A versão para desenvolvedor, com a chave de API no centro em vez da credencial de nuvem.

Ofereça um dos dois, não ambos. O texto da Sysdig é a leitura da semana; os termos do provedor dele são o dever de casa da fluência.
