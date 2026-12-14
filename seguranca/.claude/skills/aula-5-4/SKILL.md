---
name: aula-5-4
description: Aula 5.4, Multi-tenant e isolamento provado. Silo, pool e ponte pelo olhar de quem ataca, como o tenant chega na policy, os vazamentos fora do banco e a suíte pgTAP de dois tenants que roda pelas duas portas e no CI. Carregue apenas quando o estado indicar esta aula.
user-invocable: false
---

# Aula 5.4: Multi-tenant e isolamento provado

**Goal:** o aluno sabe o que cada modelo de isolamento muda para quem ataca, faz o tenant chegar na policy por membership verificada, fecha os vazamentos que acontecem depois que o dado sai do banco (cache, job, storage, busca vetorial, log, canal) e prova o isolamento com uma suíte pgTAP que tenta ler, escrever e apagar dados de outro tenant em toda tabela, pelo PostgREST e pela conexão direta, e que quebra quando alguém tira uma policy.

Contexto para discorrer, do seu jeito: **modelos, em cinco minutos** (a dona é a Arquitetura 6.1; se ele fez, pule o custo e fique no ataque). Silo é um banco por cliente: a fronteira é a credencial, e o risco muda de lugar, para o roteamento (o subdomínio ou cabeçalho que escolhe o banco é entrada do atacante) e para o que continua compartilhado (cache, fila, painel de suporte, backup). Ponte é schema por cliente: depende de grants, roles e `search_path` disciplinados. Pool é todo mundo nas mesmas tabelas, com `tenant_id` e RLS: um esquecimento abre todos os clientes de uma vez, e por isso o teste precisa cobrir toda tabela. A folha Multi Tenant da OWASP resume: cada modelo tem uma fronteira diferente, e é ela que o teste prova. **Como o tenant chega na policy.** Nunca do cliente: `loja_id` no corpo ou `X-Tenant-ID` no cabeçalho são seletores, e o servidor confere que o usuário verificado pertence àquele tenant. Duas fontes: claim no JWT (rápida, mas velha até o refresh) ou tabela de membership (vale na hora). O padrão do basejump é uma tabela `account_user` com o papel e funções `SECURITY DEFINER` como `has_role_on_account(account_id, role)`, usadas dentro das policies; o próprio código avisa que, em conjunto grande, é melhor uma função que devolve os ids das contas do usuário. Papel é atributo da membership, não do usuário: a mesma pessoa é dona em A e atendente em B. **Fora do banco** o RLS não alcança. Cache com chave sem tenant entrega o resumo de uma loja à outra; a OWASP manda pôr o tenant em toda chave cujo valor varia por tenant e autorizar antes de ler do cache. Job em background com a chave secreta não tem policy nenhuma: ele mesmo restringe a loja, explicitamente. Storage, por pasta e bucket privado (5.3). Busca vetorial: a consulta por similaridade devolve os vizinhos mais próximos de todas as lojas se a tabela de embeddings não tiver RLS nem filtro (LLM08:2025/LLM09:2026; a 9.8 ataca). Log e painel de suporte que mostram dado de todos. Canal de Realtime. **Provar.** O `supabase test db` roda os arquivos pgTAP de `supabase/tests/`, cada um entre `begin` e `rollback`, sem sujar o banco. Para cada tabela: como usuário de A, ler B dá vazio; inserir com o tenant de B dá `42501`; UPDATE e DELETE em B, com `returning`, não tocam linha nenhuma, e uma leitura depois prova que a linha de B ficou intacta. A doc avisa que `lives_ok` passa com zero linhas: escrita permitida se prova com `returning`. Sem casos positivos (A lê e altera o que é de A), uma policy `USING (false)` passa na suíte. A lista de tabelas sai do catálogo, não da memória: quem esquece o RLS numa tabela nova esquece também de pô-la no teste, e `tests.rls_enabled('public')` (helpers do basejump) ou uma consulta a `pg_class` pega o esquecimento. **As duas portas:** a mesma suíte roda como `authenticated` (o caminho do PostgREST) e como `app_rw` (a conexão direta da 5.2), mais duas afirmações: `app_rw` não tem `rolbypassrls` e não é dona de tabela nenhuma. **O teste do teste:** apague uma policy ou troque a role por `postgres`; se a suíte continua verde, ela não prova nada. No CI, o workflow do Supabase é `supabase db start` e `supabase test db`, com a versão do CLI fixada, e o advisor com `--fail-on` no mesmo passo.

Sala e oficina. A 5.1 (matriz), a 5.2 (`app_rw`, `set_config` na transação) e a 5.3 (Storage, Realtime, advisor) já foram dadas: referencie. Fica para depois: permissão por relação e motor de permissão (Arquitetura 6.2), RAG por tenant (9.8), CI endurecido (8.6 e 15.1).

## Marcos

`node .claude/scripts/trilha.js milestone 5.4 <id>`:

- `modelos-isolamento`: ele diz o que silo, ponte e pool mudam para quem ataca e para o que o teste prova. *Conceito:* um sistema de gestão de academias dá um banco por academia, escolhido pelo subdomínio; onde o atacante procura agora, e o que o teste precisa provar? Caça quem acha que banco separado dispensa teste.
- `membership`: ele faz o tenant vir de membership verificada, com papel por tenant, e trata id vindo do cliente como seletor.
- `fora-do-banco`: ele acha o vazamento depois do banco. *Aplicação:* o painel de uma rede de lavanderias guarda por 60 segundos o resultado de `resumoDoDia()` na chave `"resumo-dia"`; o que vê a segunda lavanderia que abre o painel nesse minuto? Caça quem acha que o RLS protege o que já saiu do banco.
- `pgtap`: ele escreve a suíte com negação, controle positivo e cobertura tirada do catálogo. *Previsão, antes:* a suíte só tem negações (ler B dá vazio, escrever em B dá erro) e alguém troca as policies por `USING (false)`; ela passa? Caça quem acha que negar prova isolamento.
- `teste-no-ci`: a suíte roda pelas duas portas, falha quando tiram uma policy ou trocam a role, e está num workflow.

## Caso real

Opcional. Rene Brandel, da Casco, na AI Engineer World's Fair de 2025: invadiram 7 dos 16 agentes de IA de acesso público do lote de primavera de 2025 da Y Combinator, cada um em até 30 minutos, e o primeiro problema comum da palestra é acesso a dados de outros usuários (IDOR). Lição: o agente é mais uma porta para o mesmo dado; se a autorização mora no prompt ou na tela e não embaixo, ele a contorna.

## Laboratório

Na oficina, no Balcão, com as correções da 5.1 a 5.3 aplicadas (quem pulou roda `./balcao aplicar 5.1`, `5.2` e `5.3`).

1. Ponha os helpers de teste em `supabase/tests/000-helpers.sql` (o kit traz a versão fixada; a instalação pelo `dbdev` precisa de internet, que a caixa não tem).
2. Escreva o teste de cobertura: toda tabela de `public` tem RLS e está classificada como da loja, compartilhada ou interna.
3. Para cada tabela da loja: autenticado como usuário de A, SELECT, INSERT, UPDATE e DELETE em linhas de B, com controle positivo em A. Some um objeto de Storage da pasta de B e a entrada no canal de Realtime de B (o kit traz o helper que simula a checagem do Realtime).
4. Repita a suíte como `app_rw`, com o id do usuário na transação, e afirme que `app_rw` não tem `BYPASSRLS` nem posse.
5. Rode `supabase test db`: verde. Apague uma policy numa migração de rascunho: vermelho. Troque `app_rw` por `postgres`: vermelho. Desfaça.
6. Escreva `.github/workflows/isolamento.yml` com o CLI fixado; rodar no GitHub é fora da caixa, no repositório dele.

Passa se `supabase test db` passa com as policies corretas e falha quando ele remove uma policy ou troca a role por `postgres`. Ele mostra as três saídas.

Próxima: Q5, Quiz do Módulo 5. Gancho: o módulo inteiro em cenários, sem nomes para decorar; depois dele, o P5 leva a suíte para o sistema dele.
