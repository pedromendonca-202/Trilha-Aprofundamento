---
name: aula-5-3
description: Aula 5.3, Armadilhas do RLS. user_metadata, o anônimo que é authenticated, SECURITY DEFINER e views, Storage e Realtime por tenant, desempenho sem furo e o linter de segurança. Carregue apenas quando o estado indicar esta aula.
user-invocable: false
---

# Aula 5.3: Armadilhas do RLS e o Supabase além das tabelas

**Goal:** o aluno reconhece as policies que deixam o RLS ligado e inútil, separa usuário anônimo de `anon`, sabe o que passa por cima do RLS dentro do próprio banco (funções `SECURITY DEFINER`, views), protege Storage e Realtime por tenant, mantém as policies rápidas sem abrir mão delas e roda o Security Advisor sabendo o que ele não vê.

Contexto para discorrer, do seu jeito: a 5.2 terminou com o RLS funcionando; quase todo vazamento real acontece com ele ligado. **Policies que mentem.** O JWT do Supabase carrega `user_metadata` e `app_metadata`. O primeiro o próprio usuário altera com `supabase.auth.updateUser()`; policy que lê papel ou plano dali é autopromoção com uma linha no console. Autorização mora em `app_metadata` (só o servidor altera) ou, melhor, numa tabela de papéis, que pode virar claim por um Custom Access Token Hook. E claim é foto: tirar alguém de um time não muda o JWT que ele já tem até o refresh, e o ASVS 8.3.2 pede que mudança de permissão valha na hora ou tenha mitigação; papel lido de tabela vale na hora. `USING (true)` e `WITH CHECK (true)` são RLS de enfeite. **Anônimos.** O login anônimo do Supabase Auth (carrinho sem cadastro, demo) cria um usuário de verdade, com a role `authenticated` e a claim `is_anonymous: true`. Toda policy escrita "para quem está logado" vale para ele, e qualquer um cria quantos quiser (o limite padrão é por IP). Onde importa, uma policy **restritiva** exige `is_anonymous` falso; a doc avisa que a claim fica velha até o refresh depois que o convidado vincula um e-mail, e mostra a alternativa: ler `auth.users` por uma função. Não confunda com `anon`, que é ausência de login e `auth.uid()` nulo. **O que fura dentro do banco.** Função `SECURITY DEFINER` roda com o poder de quem a criou; no Supabase, `postgres`, que tem `BYPASSRLS`. Se ela mora num schema exposto, qualquer um a chama por `/rest/v1/rpc/`, e função nova recebe `EXECUTE` para `PUBLIC` por padrão. Sem `search_path` fixo, quem chama aponta um nome sem schema para um objeto dele e o executa com o poder do dono. Receita: `set search_path = ''`, nomes qualificados, schema `private` fora da API, `revoke execute ... from public`. View criada por `postgres` também ignora o RLS de quem consulta; no Postgres 15+ use `with (security_invoker = true)`. View materializada não tem RLS nenhum; fila do `pgmq` exposta na API é outra porta. **Além das tabelas.** Storage é RLS em `storage.objects`: nada é permitido até uma policy deixar, o padrão é uma pasta por tenant (`(storage.foldername(name))[1]`), e bucket **público** serve qualquer arquivo a quem tem o caminho, seja qual for a policy; URL assinada vale até expirar. Realtime: Broadcast e Presence são autorizados por policies em `realtime.messages`, avaliadas quando o cliente entra no canal, com `realtime.topic()`; o cliente pede `private: true`, e sem desligar o acesso público nas configurações o canal público continua existindo. Edge Function com verificação de JWT desligada é rota pública que precisa checar sozinha. O `pg_graphql` expõe por `/graphql/v1` toda tabela com grant e entrega o schema por introspecção (a 7.2 aprofunda). **Desempenho sem furo:** `(select auth.uid())` vira um `initPlan` calculado uma vez por consulta, e coluna de policy precisa de índice. Quem não sabe disso "resolve" a lentidão trocando o cliente pela chave secreta. **O linter.** O splinter é um conjunto de consultas SQL, cada uma uma armadilha desta aula: `0013_rls_disabled_in_public`, `0015_rls_references_user_metadata`, `0010_security_definer_view`, `0011_function_search_path_mutable`, `0024` (policy sempre verdadeira), `0025_public_bucket_allows_listing`, `0028`/`0029` (`SECURITY DEFINER` executável por `anon`/`authenticated`). No painel é o Security Advisor; no CLI, `supabase db advisors` (sucessor: `supabase issues`), que olha o banco local por padrão. O que ele não vê: se a regra está certa para o seu negócio. Policy `TO authenticated` sem `is_anonymous` passa limpa.

Sala e oficina. A 5.2 (grants, policies, quem fura) e a 4.2 (claims e refresh) já foram dadas: referencie. Fica para depois: membership e prova pgTAP (5.4), upload e SVG no bucket (6.4), GraphQL a fundo (7.2), pgvector por tenant (9.8).

## Marcos

`node .claude/scripts/trilha.js milestone 5.3 <id>`:

- `user-metadata`: ele nunca autoriza por `user_metadata`, sabe onde a regra mora e que claim envelhece. *Aplicação:* uma escola de idiomas guarda `plano: "pro"` em `user_metadata`, e a policy das aulas premium lê esse campo do JWT; o que um aluno do plano grátis faz com o console do navegador? Caça quem acha que metadado do usuário é dado do servidor.
- `anonimos`: ele separa usuário anônimo de `anon` e protege com policy restritiva. *Previsão, antes:* o carrinho usa login anônimo, e a tabela `cupons_vip` tem `for select to authenticated using (true)`, pensada para cliente cadastrado; quem lê os cupons? Caça quem acha que `authenticated` quer dizer cadastrado.
- `security-definer`: ele sabe que função e view podem rodar como dono e a receita de cada uma. *Conceito:* a função `buscar_pedidos(loja uuid)`, `security definer` em `public`, filtra pelo parâmetro, e o RLS de `pedidos` está perfeito; quem lê pedidos de qualquer loja, e por onde? Caça quem acha que o RLS da tabela vale dentro da função.
- `realtime-e-storage`: ele fecha bucket e canal por tenant e sabe o que bucket público e canal público significam.
- `linter`: ele rodou o advisor, leu cada lint como armadilha e disse o que ficou de fora.

## Caso real

Tea, julho de 2025. O app de segurança para mulheres em encontros guardava, num bucket de armazenamento legado do Firebase, sem regra de acesso, os dados de antes de fevereiro de 2024: cerca de 72 mil imagens, das quais umas 13 mil eram selfies e fotos de documento enviadas na verificação de conta. Dias depois, a 404 Media confirmou uma segunda exposição, com mais de um milhão de mensagens diretas. O Willison lembra que o código era anterior ao vibe coding. Lição: arquivo é dado, bucket esquecido numa migração é tabela sem RLS, e o documento que você já não precisava guardar é o que mais dói vazar.

## Laboratório

Na oficina, no Balcão, com login anônimo ligado para o carrinho (é assim que ele vem). A classe e a funcionalidade, nunca o lugar.

1. Rode `supabase db advisors --type security --level info` no projeto do Balcão (ou `supabase issues --type security`; se o CLI recusar, o `splinter.sql` fixado pelo kit com `psql`). Guarde a saída.
2. Explore o que o linter aponta: como atendente, promova-se a admin por um campo que você mesmo edita; chame pela API a view e a função que ele marcou, como usuário de outra loja.
3. Explore o que ele não aponta: com `signInAnonymously()` num script Node e a chave publicável, leia o que só cliente cadastrado deveria ver; ache no tráfego do chat o tópico do canal e assine, de outro script, o canal de outra loja.
4. Corrija tudo: papel por tabela ou `app_metadata`; `security_invoker`; função com `search_path = ''`, fora do schema exposto, sem `EXECUTE` para `PUBLIC`; bucket privado com pasta por loja; policy restritiva com `is_anonymous`; canal privado com policy em `realtime.messages` por membership e acesso público desligado.
5. Rode o advisor e as explorações de novo.

Passa se os lints de segurança zeram, as quatro explorações deixam de funcionar e ele diz qual achado o linter não pegou, e por quê.

Próxima: 5.4, Multi-tenant e isolamento provado. Gancho: hoje cada furo foi achado à mão; na próxima, uma suíte que tenta ler, escrever e apagar dados da outra loja em toda tabela, pelas duas portas, e quebra no dia em que alguém tirar uma policy.
