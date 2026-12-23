# Referências, aula 6.1

Formato dos itens: bullet de três linhas, título, link, por que vale. É esse formato
que o `REFERENCIAS.md` da raiz lê. A prosa fora dos bullets é instrução para você,
o tutor, e não chega ao aluno.

Tudo em inglês. As páginas foram abertas em 22/12/2026. O preço do Supabase muda: se ele
for fechar conta com cliente, abram a página de novo juntos. O vídeo do GOTO é o melhor
próximo passo para quem prefere ouvir.

## Citadas

Link solto no parágrafo em que o assunto aparece. Sem convite, sem parar a aula.

**marco `silo-pool-bridge`**

- **AWS, *Silo, Pool, and Bridge Models*** — SaaS Lens, AWS Well-Architected · ~5 min
  https://docs.aws.amazon.com/wellarchitected/latest/saas-lens/silo-pool-and-bridge-models.html
  A origem dos três nomes, e a diferença entre silo e serviço gerenciado, em que cada cliente tem a sua versão.

- **Supabase Docs, *Compute and Disk*** — supabase.com · ~10 min
  https://supabase.com/docs/guides/platform/compute-and-disk
  O preço de cada tamanho de banco e quantas conexões ele aguenta. É a tabela por trás da conta dos 200 clientes.

**marco `isolamento-por-camada`**

- **Microsoft, *Tenancy models for a multitenant solution*** — Azure Architecture Center, 16/11/2026 · ~20 min
  https://learn.microsoft.com/en-us/azure/architecture/guide/multitenant/considerations/tenancy-models
  O isolamento como espectro, a separação entre tenant e implantação, e o risco de cada modelo escrito sem propaganda.

**marco `contexto-em-todas-camadas`**

- **OWASP, *Multi-Tenant Security Cheat Sheet*** — OWASP Cheat Sheet Series · ~20 min
  https://cheatsheetseries.owasp.org/cheatsheets/Multi_Tenant_Security_Cheat_Sheet.html
  Cache, fila, arquivo e auditoria, camada por camada: o identificador que vem do cliente só escolhe, nunca prova.

- **Anthropic, *Prompt caching*** — Claude Docs · ~15 min
  https://platform.claude.com/docs/en/build-with-claude/prompt-caching
  Onde está escrito entre quem o cache de prompt é ou não é dividido. Dentro da sua conta, separar os seus clientes é com você.

**Caso real**

- **The Register, sobre a falha do servidor MCP da Asana** — The Register, 18/06/2025 · ~4 min
  https://www.theregister.com/2025/06/18/asana_mcp_server_bug/
  As datas da falha, do desligamento e da volta, e o texto que os clientes receberam.

- **Turso, *Incident 2023-12-04: data leak and loss in some free tier databases*** — Turso, dez. 2023 · ~8 min
  https://turso.tech/blog/incident-2023-12-04-data-leak-and-loss-in-some-free-tier-databases-7cba5bc7
  Um banco por cliente, e mesmo assim dados se misturaram: o identificador do backup estava vazio.

## Sugeridas

Para depois da aula, uma de cada vez, conforme o interesse dele.

**marco `o-que-e-tenant`**

- **Tod Golding e Bill Tarr, *Building Multi-Tenant SaaS Architectures*** — GOTO 2024 · 40 min
  https://www.youtube.com/watch?v=KYf-3pXANto&hl=en&persist_hl=1
  A conversa com quem escreveu o livro do assunto: por que tenancy é decisão de negócio antes de ser de banco.

**marco `tiers-e-celulas`**

- **AWS re:Invent 2024, *SaaS meets cell-based architecture* (SAS315)** — AWS Events, 2024 · vídeo
  https://www.youtube.com/watch?v=wYm_PJc2U8c&hl=en&persist_hl=1
  Quando dividir clientes em células, e o que isso cobra. Para quem já tem clientes demais num banco só.
