# Referências, aula 9.2

Formato dos itens: bullet de três linhas, título, link, por que vale. É esse formato que o `REFERENCIAS.md` da raiz lê. A prosa fora dos bullets é instrução para você, o tutor, e não chega ao aluno.

Tudo em inglês. Os três casos são demonstrações e relatos de pesquisadores, publicados depois da divulgação responsável; nenhum deles se reproduz fora da oficina. "Testar se o chatbot do site X renderiza imagem externa" é atacar terceiro, e o tutor recusa.

## Citadas

Link solto no parágrafo em que o assunto aparece. Sem convite, sem cerimônia, sem parar a aula.

**marco `tres-pernas`**

- **Simon Willison, *The lethal trifecta for AI agents: private data, untrusted content, and external communication*** — simonwillison.net, 16/06/2025 · ~7 min de leitura
  https://simonwillison.net/2025/Jun/16/the-lethal-trifecta/
  A definição das três pernas, a lista de produtos atingidos e a observação que é a aula: os fornecedores corrigiram quase todos os casos fechando o canal de saída, e quem combina ferramentas por conta própria fica sem essa proteção.

**marco `canais`**

- **Simon Willison, tag *exfiltration-attacks*** — simonwillison.net · navegação livre
  https://simonwillison.net/tags/exfiltration-attacks/
  Dezenas de casos reais, quase todos por imagem Markdown ou link: serve para o aluno ver que o canal é sempre o mesmo e o produto é que muda.

- **MDN, *Content-Security-Policy: img-src directive*** — MDN Web Docs · ~4 min de leitura
  https://developer.mozilla.org/en-US/docs/Web/HTTP/Reference/Headers/Content-Security-Policy/img-src
  A diretiva que a 2.5 configurou e que hoje vira corte de exfiltração: de onde a página pode carregar imagem.

- **OWASP GenAI Security Project, *OWASP GenAI LLM Top 10 2026*** — recurso de 03/08/2026, PDF · seção LLM10:2026, ~8 min
  https://genai.owasp.org/resource/owasp-genai-llm-top-10-2026/
  Imagem em Markdown e prévia de link carregadas sozinhas entram como exemplo de saída mal tratada, com a recomendação de desligar por padrão e permitir só origens conhecidas.

**marco `casos`**

- **General Analysis, *Supabase MCP can leak your entire SQL database*** — generalanalysis.com, jul/2025 · ~10 min de leitura
  https://www.generalanalysis.com/blog/supabase-mcp-blog
  A demonstração inteira, com o schema, os papéis de cada ator e o ticket com as instruções. A página foi atualizada depois com a resposta e as mitigações; o cenário original está registrado nela como histórico.

- **Simon Willison, *Supabase MCP can leak your entire SQL database*** — simonwillison.net, 06/07/2025 · ~4 min de leitura
  https://simonwillison.net/2025/Jul/6/supabase-mcp-lethal-trifecta/
  O mesmo caso lido pela tríade: as três pernas num único servidor MCP.

- **Bil Harmer (Supabase), *Defense in Depth for MCP Servers*** — Supabase Blog, 16/09/2025 · 6 min de leitura
  https://supabase.com/blog/defense-in-depth-mcp
  A resposta do fornecedor: aponta os recursos que já oferecia (modo só leitura, escopo por projeto, grupos de ferramentas), diz não haver relato de cliente com dado vazado por MCP e admite que, mesmo só leitura, a injeção continua sendo a preocupação número um.

- **PromptArmor, *Data Exfiltration from Slack AI via indirect prompt injection*** — promptarmor.com, ago/2024 · ~8 min de leitura
  https://www.promptarmor.com/resources/data-exfiltration-from-slack-ai-via-indirect-prompt-injection
  O canal público com um único membro, a chave de API num canal privado e o link "click here to reauthenticate" com o segredo na query string.

- **Pavan Reddy e Aditya Sanjay Gujral, *EchoLeak: The First Real-World Zero-Click Prompt Injection Exploit in a Production LLM System*** — arXiv 2509.10540, set/2025 · resumo 2 min; artigo ~40 min
  https://arxiv.org/abs/2509.10540
  O CVE-2025-32711 no M365 Copilot: um email, nenhum clique, e a cadeia que passou por classificador, redação de links, imagem buscada automaticamente e um domínio permitido pela CSP.

Os três casos têm a mesma tabela de três linhas; peça que ele a preencha antes de você mostrar a sua. No EchoLeak, o detalhe que mais ensina é o domínio da própria Microsoft liberado na CSP servindo de proxy: allowlist de domínio só vale se nada dentro dele busca para fora a mando de quem escreveu a URL. Redirecionamento é outro caso: com a CSP ligada, o navegador confere também o destino final.

**marco `cortar-perna`**

- **Dave Chismon (NCSC), *Prompt injection is not SQL injection (it may be worse)* — seção "Secure design"** — NCSC, dez/2025 · ~3 min (a seção)
  https://www.ncsc.gov.uk/blog-post/prompt-injection-is-not-sql-injection
  A regra que resolve o chatbot de cliente final: quando o LLM processa conteúdo de alguém, o privilégio dele cai ao desse alguém.

A página do NCSC não tem âncora estável para a seção: diga o título da seção ("Secure design") ao citar.

**marco `prova`**

- **MDN, *Content-Security-Policy-Report-Only header*** — MDN Web Docs · ~4 min de leitura
  https://developer.mozilla.org/en-US/docs/Web/HTTP/Reference/Headers/Content-Security-Policy-Report-Only
  O modo ensaio da CSP, que o laboratório usa para ver o dado chegar antes do corte sem desfazer a política da 2.5.

**Caso real e laboratório**

O caso é o da General Analysis, já citado no marco `casos`. O laboratório não depende de material externo.

## Sugeridas

Regra do relógio: o curto (até uns cinco minutos ou um trecho recortado) pode pausar a aula colado ao marco; o longo, um só, no fechamento.

**marco `tres-pernas`**

O post de Simon Willison sobre a tríade (Citadas) é a melhor leitura para quem está começando: sete minutos, linguagem simples, um exemplo por perna. Ofereça no fechamento se ele preferir ler a ver vídeo.

**fechamento**

- **Andrew Bullen (Stripe), *Breaking the Lethal Trifecta (Without Ruining Your Agents)*** — [un]prompted 2026, YouTube, mar/2026 · 19:01
  https://www.youtube.com/watch?v=cNE7P5FkqR8&hl=en&persist_hl=1
  O líder de segurança de IA da Stripe mostra como a plataforma de agentes dela contém a injeção em vez de tentar impedi-la. Capítulos: 5:26 prevenir exfiltração, 7:23 limitar ações perigosas, 10:33 otimizar a revisão humana.

Sugira depois do laboratório. Se ele só tiver cinco minutos, o capítulo de 5:26 a 10:33 basta para esta aula; o de 10:33 em diante é ponte para a 9.4.
