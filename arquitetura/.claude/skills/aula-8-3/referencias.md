# Referências, aula 8.3

Formato dos itens: bullet de três linhas, título, link, por que vale. É esse formato
que o `REFERENCIAS.md` da raiz lê. A prosa fora dos bullets é instrução para você,
o tutor, e não chega ao aluno.

Páginas abertas em 22 e 23/12/2026. Preço, prazo de retenção e região mudam: antes de pôr num
contrato, mande abrir a página do fornecedor no dia. O caso da Asana vem de fonte secundária.

## Citadas

Link solto no parágrafo em que o assunto aparece. Sem convite, sem cerimônia, sem parar a aula.

**marco `requisitos-e-estimativas`**

- **Anthropic, *Pricing*** — platform.claude.com · ~5 min
  https://platform.claude.com/docs/en/about-claude/pricing
  O preço por milhão de tokens de cada modelo, para refazer a conta com os números dele.

**marco `consulta-com-acl`**

- **OWASP, *RAG Security Cheat Sheet*** — OWASP Cheat Sheet Series · ~12 min
  https://cheatsheetseries.owasp.org/cheatsheets/RAG_Security_Cheat_Sheet.html
  Permissão na hora da busca, exclusão que se propaga e cache separado por permissão, em lista de conferência.

- **pgvector, *Filtering* e *Iterative index scans*** — GitHub, README da versão 1.0 · ~6 min
  https://github.com/pgvector/pgvector
  Por que um filtro apertado pode devolver menos resultados do que você pediu, e o que mudou na 1.0.

**marco `isolamento-e-lgpd`**

- **Anthropic, *How long do you store my organization's data?*** — privacy.claude.com · ~3 min
  https://privacy.claude.com/en/articles/7996866-how-long-do-you-store-my-organization-s-data
  Quanto tempo o que você envia pela API fica guardado, e as exceções.

- **Brasil, *Lei 13.709/2018 (LGPD)*** — planalto.gov.br, em português · arts. 11, 18, 33 e 46, ~10 min
  https://www.planalto.gov.br/ccivil_03/_ato2015-2018/2018/lei/l13709.htm
  Dado sensível, pedido de eliminação, transferência internacional e segurança desde a concepção, no texto da lei.

- **UpGuard, *Asana discloses data exposure bug in MCP server*** — jun. 2025 · ~5 min
  https://www.upguard.com/blog/asana-discloses-data-exposure-bug-in-mcp-server
  A linha do tempo do caso em que a camada de IA não herdou a separação entre clientes.

## Sugeridas

Para depois da aula, se ele quiser continuar.

**marco `pipeline-de-ingestao`**

- **Calvin Qi e Chang She, *Scaling Enterprise-Grade RAG: Lessons from Legal Frontier*** — AI Engineer, YouTube, 29/07/2025 · 17 min
  https://www.youtube.com/watch?v=W1MiZChnkfA&hl=en&persist_hl=1
  Este mesmo caso com milhões de documentos jurídicos, e como eles avaliam em três camadas.

**marco `plataforma-e-cotas`**

- **AWS, *Transforming from SaaS to multi-tenant agentic SaaS (SAS304)*** — re:Invent 2025, YouTube · 1h00
  https://www.youtube.com/watch?v=YOQlbZojPB4&hl=en&persist_hl=1
  Como levar o cliente certo do login até a chamada ao modelo. Os serviços são da AWS; o desenho serve em qualquer lugar.

- **AWS, *Generative AI Lens*** — Well-Architected, 19/11/2025 · consulta
  https://docs.aws.amazon.com/wellarchitected/latest/generative-ai-lens/generative-ai-lens.html
  Perguntas de revisão para sistemas com IA generativa, separadas por pilar.
