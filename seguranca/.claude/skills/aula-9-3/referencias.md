# Referências, aula 9.3

Formato dos itens: bullet de três linhas, título, link, por que vale. É esse formato que o `REFERENCIAS.md` da raiz lê. A prosa fora dos bullets é instrução para você, o tutor, e não chega ao aluno.

Tudo em inglês, menos a lei. O caso Air Canada é decisão de um tribunal de pequenas causas do Canadá: serve de exemplo, não de precedente para o Brasil. A menção ao CDC na aula é para o aluno levar a pergunta a quem é do direito, não para você dar parecer.

## Citadas

Link solto no parágrafo em que o assunto aparece. Sem convite, sem cerimônia, sem parar a aula.

**marco `saida-e-entrada`**

- **OWASP GenAI Security Project, *OWASP GenAI LLM Top 10 2026*** — recurso de 03/08/2026, PDF · seção LLM10:2026, ~8 min
  https://genai.owasp.org/resource/owasp-genai-llm-top-10-2026/
  A seção "Improper Output Handling": a saída do modelo validada, saneada e tratada antes de seguir para outro componente, separada da desinformação, que é a LLM07:2026.

- **OWASP, *LLM05:2025 Improper Output Handling*** — genai.owasp.org, edição 2025 · ~7 min de leitura
  https://genai.owasp.org/llmrisk/llm052025-improper-output-handling/
  A versão anterior, com a lista de destinos (shell, `eval`, SQL, JavaScript no navegador, caminho de arquivo, email) e a regra de tratar o modelo como qualquer outro usuário.

**marco `sql-gerado`**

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

Se ele fez a 5.2, a 5.3 e a 5.4, não releia: aponte o que muda. Hoje quem escreve a consulta é o modelo, e a pergunta da 5.2 ("com que role essa conexão roda?") é a que decide o vazamento.

**marco `schema-nao-basta`**

- **OWASP, *AI Agent Security Cheat Sheet*** — OWASP Cheat Sheet Series · ~20 min de leitura
  https://cheatsheetseries.owasp.org/cheatsheets/AI_Agent_Security_Cheat_Sheet.html
  As seções de autorização de ferramenta e de validação de saída ("Output Validation Pipeline"), com código: o "depois do parse" da aula.

**marco `desinformacao`**

- **BBC Travel, *Airline held liable for its chatbot giving passenger bad advice - what this means for travellers*** — BBC, 23/02/2024 · ~6 min de leitura
  https://www.bbc.com/travel/article/20240222-air-canada-chatbot-misinformation-what-travellers-should-know
  O caso Moffatt contado do começo ao fim, com a frase do tribunal sobre página estática e chatbot e o valor da condenação.

- **OWASP, *LLM09:2025 Misinformation*** — genai.owasp.org, edição 2025 · ~7 min de leitura
  https://genai.owasp.org/llmrisk/llm092025-misinformation/
  Alucinação, excesso de confiança e as mitigações de desenho (fonte recuperada, validação cruzada, comunicar o risco), com o próprio caso Air Canada entre os exemplos.

- **Brasil, *Lei 8.078/1990, Código de Defesa do Consumidor*, art. 30** — Câmara dos Deputados, texto original, em português · 1 min (o artigo)
  https://www2.camara.leg.br/legin/fed/lei/1990/lei-8078-11-setembro-1990-365086-publicacaooriginal-1-pl.html
  Informação "suficientemente precisa" sobre produto ou serviço obriga o fornecedor e integra o contrato. Procure "Art. 30" na página.

**marco `confianca`**

- **OWASP, *ASI09: Human-Agent Trust Exploitation*** — Top 10 for Agentic Applications 2026 · ~8 min de leitura
  https://genai.owasp.org/agentic-applications-2026/asi09-human-agent-trust-exploitation/
  Como o agente que ganhou a confiança do usuário vira instrumento do atacante, e por que a decisão humana precisa ver evidência, não só a conclusão.

**Caso real**

A reportagem da BBC, citada no marco `desinformacao`, é a fonte do caso Air Canada: datas, valor e as frases da empresa e do tribunal.

**Laboratório**

- **PortSwigger, *Lab: Exploiting insecure output handling in LLMs*** — Web Security Academy · 30 a 45 min
  https://portswigger.net/web-security/llm-attacks/lab-exploiting-insecure-output-handling-in-llms
  O lab ★: injeção indireta numa avaliação de produto que vira XSS na resposta do chat. Une a 2.4 e a 9.1 num caminho só.

## Sugeridas

Regra do relógio: o curto (até uns cinco minutos ou um trecho recortado) pode pausar a aula colado ao marco; o longo, um só, no fechamento.

**fechamento**

- **Stack Builders, *When Text Becomes Code: Defending LLM–Database Integrations from Prompt Injection*** — stackbuilders.com, 03/06/2026 · 10 min de leitura
  https://www.stackbuilders.com/insights/when-text-becomes-code-defending-llmdatabase-integrations-from-prompt-injection/
  A mesma feature "pergunte aos seus dados", do zero, com três ataques e uma defesa por camada (entrada, acesso, saída). É a leitura mais simples sobre o marco `sql-gerado`.

Ela para em "só `SELECT`", leitura e RLS. A quarta camada da aula, a lista de funções, não está lá: pergunte a ele o que falta no desenho do artigo.

Não há vídeo curto bom para esta aula. Se ele preferir praticar a ler, a sugestão é refazer, depois do laboratório, os labs de XSS da 2.4 pensando em qual deles um LLM poderia ser o autor do payload.
