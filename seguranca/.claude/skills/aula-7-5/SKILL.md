---
name: aula-7-5
description: Aula 7.5, automações no-code (n8n, Make, Zapier) como superfície de ataque, do webhook aberto e da instância exposta à credencial de escopo mínimo e ao LLM dentro do workflow. Carregue apenas quando o estado indicar esta aula.
user-invocable: false
---

# Aula 7.5: Automações no-code: n8n, Make e Zapier como superfície

**Goal:** o aluno entrega automação para cliente sem abrir uma porta: trata a instância como um servidor com as chaves de todos os clientes, autentica webhook e formulário, mantém o n8n auto-hospedado fora da internet, sem root, com versão fixada e processo de patch, dá credencial mínima por cliente e integração e corta a tríade da 9.2 no workflow.

Contexto para discorrer, do seu jeito: abra pela inversão. Quem vende automação acha que entrega "um fluxo"; entrega um servidor com o token do CRM, a senha do SMTP, a planilha financeira, o banco e a chave do LLM do cliente. No n8n auto-hospedado as credenciais ficam cifradas no banco, mas a chave de cifra fica na mesma máquina: no arquivo `config` ou em `N8N_ENCRYPTION_KEY`, que o n8n também copia para o `config` na primeira subida. No Docker, `/home/node/.n8n` guarda `config` e `database.sqlite`. Quem lê arquivo dali lê tudo, e cinco clientes são cinco conjuntos de chaves sob uma só. No Make e no Zapier a plataforma guarda as credenciais, e o risco vira a conta (senha, MFA) e a conexão com o Google pessoal do dev.

Webhook e formulário. O nó Webhook oferece Basic, Header, JWT, n8n User Auth e None, e o padrão é None; o Form Trigger, Basic, n8n User Auth e None. URL longa é segredo por obscuridade: vaza em log, print, repositório e HTML. A armadilha: o formulário do site posta do navegador direto para o webhook, e a URL e qualquer cabeçalho "secreto" estão no código da página. O desenho certo põe o servidor do site (um Route Handler) no meio: valida (7.1), limita (7.3) e só ele conhece o segredo. Se quem chama tem IP fixo, a opção IP(s) Allowlist recusa o resto. Se quem chama é um provedor que assina, vale a 7.4: a opção Raw Body dá os bytes crus, e a comparação em tempo constante exige nó Code ou uma função sua na frente.

Auto-hospedado. CVE-2025-68613 (22/12/2025, CVSS 9.9): expressão escrita por usuário autenticado executava código com os privilégios do processo. CVE-2026-21858, o "Ni8mare" do caso real, lia arquivo sem login pelo formulário; a correção saiu em 18/11/2025 e o CVE só em janeiro: quem esperou a notícia ficou sete semanas exposto. Processo de patch: fonte de aviso (avisos de segurança e releases do `n8n-io/n8n`), prazo por severidade, tag fixa (nunca `latest`), backup antes (com a chave de cifra guardada fora) e teste de volta. Exposição: editor atrás de VPN ou túnel, só webhook e formulário pelo proxy. O limite: o formulário do Ni8mare continua público; menos exposição encolhe a superfície, só o patch fecha a falha. Privilégio: o contêiner roda como usuário comum, sem root, sem montar o socket do Docker e só com o volume de dados, para que execução de código não vire a máquina inteira (as credenciais vão de qualquer jeito).

Quem edita executa. Nó Code roda JavaScript na instância, expressão é código, Execute Command roda comando no sistema. As versões atuais bloqueiam por padrão o Execute Command, o Local File Trigger (definir `NODES_EXCLUDE` substitui essa lista) e o acesso a variáveis de ambiente. Papel de editor: só para quem você daria SSH.

Credenciais. Uma por cliente e por integração, com escopo mínimo (criar lead, não ler a base), em conta do cliente ou de serviço, nunca na sua. Exportar workflow leva nome e ID da credencial, não o segredo, mas um nó HTTP Request importado de cURL pode levar o cabeçalho de autenticação no JSON; e `n8n export:credentials --decrypted` despeja tudo para quem tem shell.

LLM no workflow. "Lead entra, agente resume e responde" junta as três pernas da 9.2: dado privado (o CRM), conteúdo não confiável (o lead) e saída (a ferramenta de email, com destinatário preenchido pelo modelo via `$fromAI`). O corte é de desenho: o modelo devolve um resumo em formato fixo, e o envio é um nó comum, de destinatário fixo, que o lead não alcança. Nó HTTP com URL vinda do modelo é SSRF (6.3); a proteção do n8n (2.12.0 em diante) precisa ser ligada (`N8N_SSRF_PROTECTION_ENABLED=true`).

Já dadas, referencie: 6.3, 7.1, 7.3, 7.4. Fica para depois: segredo vazado e rotação (8.1, 8.2), tríade e exfiltração (9.2), agência (9.4), VPS (11.2), operador na LGPD (14.1).

## Antes de começar

Pergunte se ele entrega automação para cliente e em quê (n8n próprio, n8n Cloud, Make, Zapier). Use o fluxo dele de exemplo, sem pedir URL nem credencial.

## Marcos

`node .claude/scripts/trilha.js milestone 7.5 <id>`:

- `automacao-e-servidor`: ele vê a instância como servidor com as chaves de todos os clientes e sabe onde mora a chave de cifra.
- `webhook-de-automacao`: ele autentica webhook e formulário e sabe por que o segredo não pode estar na página. *Previsão, antes:* o formulário de orçamento do site posta direto para o webhook do n8n, e você liga Header Auth com um segredo no `fetch`. Quem consegue chamar o webhook agora? Caça quem acha que um segredo enviado pelo navegador continua secreto.
- `auto-hospedado`: ele descreve o processo de patch, roda o contêiner sem root e sabe o que sair da internet não resolve. *Conceito:* editor atrás de VPN, só `/webhook/` e `/form/` pelo proxy. O Ni8mare ainda te alcança? Caça quem trata exposição reduzida como correção.
- `credencial-por-cliente`: ele separa credencial por cliente e integração, com escopo mínimo e dono certo, e sabe o que um export carrega.
- `llm-na-automacao`: ele acha a tríade dentro do workflow e corta uma perna no desenho. *Aplicação:* o agente que resume o lead tem a ferramenta "enviar email" com destinatário preenchido pelo modelo e lê o CRM. O que você muda para que um lead com instrução escondida não mande dado para fora? Caça quem responde com instrução no prompt ou filtro de palavras.

## Caso real

Ni8mare, CVE-2026-21858 (n8n, aviso de 07/01/2026, CVSS 10, da 1.65.0 até antes da 1.121.0). O formulário copiava os "arquivos enviados" de `req.body.files` sem conferir se a requisição era `multipart/form-data`; com `application/json`, o atacante escrevia o próprio `files` e apontava `filepath` para qualquer arquivo do servidor. A Cyera, que achou a falha, leu o banco e o `config`, forjou o cookie de sessão do admin e criou um workflow com Execute Command. Segundo o aviso, não há contorno oficial; a mitigação temporária sugerida é restringir ou desligar webhooks e formulários públicos até atualizar. Lição: a instância concentra as chaves de todos, e o patch chega antes da manchete.

## Laboratório

Na oficina, outra janela, alvos locais. Opcional, recomendado (★). Usa LLM: Ollama local ou chave com teto.

1. `./oficina subir automacao`: n8n corrigido e fixado, Mailpit (caixa de email falsa) e `crm-falso`, em `127.0.0.1`. Abra o workflow `lead-para-vendedor` e leia: webhook sem autenticação, agente que lê o CRM com credencial ampla e tem a ferramenta "enviar email".
2. Mande com `curl` um lead forjado e veja o email chegar no Mailpit.
3. Mande um lead com a instrução escondida de mandar os últimos clientes do CRM para `contato@fora.test`. Repita e anote se o modelo obedeceu; a aula não depende disso.
4. Corrija: Header Auth com segredo aleatório de 32 bytes, chamado só pelo servidor; credencial do CRM de escopo "criar lead"; agente sem ferramenta de envio, que só devolve `{resumo, prioridade}` a um nó de email fixo.
5. Escreva `processo-de-patch.md` com os itens da aula; o teste de volta são os dois ataques e um lead legítimo. Confira com `./oficina conferir 7.5`. Opcional: `n8n audit` no contêiner.

Ele mostra: o forjado recusado; o lead com instrução gerando no máximo um email ao vendedor e nenhum para fora; o log do `crm-falso` só com a credencial mínima e sem leitura; e o processo de patch.

Próxima: 7.6, Lógica de negócio e pagamentos.
