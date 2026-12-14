# Referências, aula 7.5

Formato dos itens: bullet de três linhas, título, link, por que vale. É esse formato que o `REFERENCIAS.md` da raiz lê. A prosa fora dos bullets é instrução para você, o tutor, e não chega ao aluno.

Três cuidados para a aula inteira. A documentação do n8n mudou de endereço em 2026 (os links antigos `docs.n8n.io/hosting/...` redirecionam para `docs.n8n.io/deploy/...`); use os daqui, que são os finais. A versão do n8n anda rápido (a série 3.x em dezembro de 2026): antes de citar um padrão (nó bloqueado, variável com valor default), confira na página, porque é exatamente o tipo de coisa que muda entre versões maiores. E nada aqui é sobre Make ou Zapier em detalhe: a aula fala deles pelo modelo de risco (a plataforma guarda as credenciais; a conta vira o alvo), sem afirmar recurso de produto que você não conferiu.

## Citadas

Link solto no parágrafo em que o assunto aparece. Sem convite, sem cerimônia, sem parar a aula.

**marco `automacao-e-servidor`**

- **Cyera Research, *Ni8mare: Unauthenticated Remote Code Execution in n8n (CVE-2026-21858)*, seção "Why Should You Care?"** — Dor Attias, cyera.com, 07/01/2026 · ~2 min de leitura (a seção)
  https://www.cyera.com/research/ni8mare-unauthenticated-remote-code-execution-in-n8n-cve-2026-21858
  O argumento do marco na voz de quem achou a falha: a instância liga Drive, chaves de LLM, CRM, pagamentos e CI/CD, e comprometê-la entrega as chaves de tudo num lugar só.

- **n8n Docs, *Security checklist for production*, bloco "Secrets and credentials"** — docs.n8n.io · ~3 min de leitura (o bloco)
  https://docs.n8n.io/deploy/host-n8n/configure-n8n/security/security-checklist
  Onde mora a chave que cifra as credenciais (`N8N_ENCRYPTION_KEY`), por que fazer backup dela em outro lugar e por que não guardar credencial em parâmetro de workflow nem em arquivo versionado.

Se o aluno perguntar onde a chave fica de fato: sem `N8N_ENCRYPTION_KEY`, o n8n gera uma no primeiro início e grava em `~/.n8n/config`; com a variável, usa o valor dela e grava a mesma chave no `config` (conferido no código da 3.5.6, `instance-settings.ts`, função `loadOrCreate`). Definir a variável é o que o checklist pede e ajuda no backup e na troca de máquina, mas não tira a chave do disco.

**marco `webhook-de-automacao`**

- **n8n Docs, *Webhook node*, seção "Supported authentication methods"** — docs.n8n.io · ~3 min de leitura (a seção)
  https://docs.n8n.io/integrations/builtin/core-nodes/n8n-nodes-base.webhook
  As opções reais (Basic, Header, JWT, n8n User Auth, None), as URLs de teste e de produção, a opção Raw Body e o Allowed Origins com `*` por padrão.

- **OWASP Cheat Sheet Series, *Webhook Security Cheat Sheet*, seção "Introduction" e a tabela "Threat Model Summary"** — cheatsheetseries.owasp.org · ~3 min de leitura (o começo)
  https://cheatsheetseries.owasp.org/cheatsheets/Webhook_Security_Cheat_Sheet.html
  A frase do marco: um endpoint de webhook é um handler de POST público e sem autenticação até você acrescentar a autenticação; a tabela liga cada ameaça ao controle, e boa parte já é da 7.4.

O aluno vem da 7.4; não reabra HMAC. Se ele for verificar a assinatura dentro do n8n, avise: o nó Code só importa `crypto` se `NODE_FUNCTION_ALLOW_BUILTIN` liberar. O ponto novo é de desenho: quem chama o webhook da automação, e se esse alguém consegue guardar segredo. Navegador não consegue.

**marco `auto-hospedado`**

- **GitHub Advisory Database, *GHSA-v4pr-fm98-w9pg / CVE-2026-21858: n8n Vulnerable to Unauthenticated File Access via Improper Webhook Request Handling*** — github.com, 07/01/2026 · ~2 min de leitura
  https://github.com/advisories/GHSA-v4pr-fm98-w9pg
  O aviso oficial: crítico, CVSS 10, versões ≥ 1.65.0 e < 1.121.0, sem contorno oficial; a mitigação temporária é restringir ou desligar webhooks e formulários públicos até atualizar.

- **GitHub Advisory Database, *GHSA-v98v-ff95-f3cp / CVE-2025-68613: n8n Vulnerable to Remote Code Execution via Expression Injection*** — github.com, 22/12/2025 · ~2 min de leitura
  https://github.com/advisories/GHSA-v98v-ff95-f3cp
  O outro crítico (CVSS 9.9): usuário autenticado executa código pela avaliação de expressões; o contorno do aviso é limitar quem cria e edita workflow, que é o "quem edita executa" da aula.

- **n8n, *Security advisories* do repositório `n8n-io/n8n`** — github.com · lista, consulta rápida
  https://github.com/n8n-io/n8n/security/advisories
  A fonte de aviso que o processo de patch do aluno assina.

O aviso do CVE-2025-68613 tem uma inconsistência: o texto diz "corrigido na 1.122.0", a lista de versões diz 1.120.4 e 1.121.1. Se o aluno perguntar, diga que as duas fontes estão no aviso e que a regra prática é a mesma: ir para a versão mais nova da série. A data da correção do Ni8mare (18/11/2025) e a do CVE (janeiro) estão na linha do tempo do texto da Cyera, no fim; é dali que sai o "sete semanas".

**marco `credencial-por-cliente`**

- **n8n Docs, *Export and import*, aviso "Sharing credentials"** — docs.n8n.io · ~1 min de leitura (o aviso)
  https://docs.n8n.io/build/manage-workflows/export-and-import
  O que o JSON exportado leva (nome e ID da credencial, e o cabeçalho de autenticação de um nó HTTP Request importado de cURL) e o pedido de limpar antes de compartilhar.

- **n8n Docs, *Block access to nodes*** — docs.n8n.io · ~2 min de leitura
  https://docs.n8n.io/deploy/host-n8n/configure-n8n/security/block-specific-nodes
  `NODES_EXCLUDE`, a lista padrão (Execute Command e Local File Trigger) e o aviso de que definir a variável substitui a lista padrão.

**marco `llm-na-automacao`**

- **Simon Willison, *The lethal trifecta for AI agents: private data, untrusted content, and external communication*** — simonwillison.net, 16/06/2025 · ~7 min de leitura
  https://simonwillison.net/2025/Jun/16/the-lethal-trifecta/
  As três pernas nomeadas e a lista de caminhos para fora; é o texto da 9.2, aqui aplicado a um workflow que o aluno entrega.

- **n8n Docs, *Use AI for parameters* (a função `$fromAI()`)** — docs.n8n.io · ~3 min de leitura
  https://docs.n8n.io/build/integrate-ai/ai-examples/use-ai-for-parameters
  Como o modelo preenche os parâmetros de uma ferramenta do AI Agent: é o mecanismo exato pelo qual o texto do lead acaba escolhendo o destinatário do email.

- **n8n Docs, *Enable SSRF protection*** — docs.n8n.io · ~3 min de leitura
  https://docs.n8n.io/deploy/host-n8n/configure-n8n/security/enable-ssrf-protection
  A proteção que valida as requisições de saída dos nós (inclusive redirecionamento e resolução de DNS), ligada por `N8N_SSRF_PROTECTION_ENABLED=true`.

O Willison é leitura da 9.2; se o aluno ainda não chegou lá, cite as três pernas e deixe o texto para quando ele chegar. A 9.2 aprofunda; aqui basta achar as pernas no workflow e cortar uma no desenho.

## Sugeridas

**fechamento**

- **Cyera Research, *Ni8mare: Unauthenticated Remote Code Execution in n8n (CVE-2026-21858)*, texto inteiro** — Dor Attias, cyera.com, 07/01/2026 · ~15 min de leitura
  https://www.cyera.com/research/ni8mare-unauthenticated-remote-code-execution-in-n8n-cve-2026-21858
  O caso real passo a passo: confusão de `Content-Type`, leitura de arquivo, sessão de admin forjada com o banco e o `config`, e execução de código pelo Execute Command.

Ofereça no fechamento, um só. É técnico; vale para quem quer ver como uma leitura de arquivo vira tomada da instância. Não há vídeo bom e conferido sobre o tema para o painel.
