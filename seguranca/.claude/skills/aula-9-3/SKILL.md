---
name: aula-9-3
description: Aula 9.3, Saída do modelo, SQL gerado e confiança; a saída do modelo como entrada não confiável (HTML, SQL, filtro, comando, URL, argumento de ferramenta), o "pergunte aos seus dados" com role só leitura sujeita ao RLS ou ferramentas parametrizadas, schema que garante forma e não verdade, o bot que inventa política e o aprovador que não lê. Carregue apenas quando o estado indicar esta aula.
user-invocable: false
---

# Aula 9.3: Saída do modelo, SQL gerado e confiança

**Goal:** o aluno trata tudo o que sai do modelo como entrada de usuário (escapa, valida, parametriza e nunca executa sem checagem), protege a feature "pergunte aos seus dados" com ferramentas parametrizadas ou com uma role só leitura sujeita ao RLS, com timeout, allowlist de views e de funções e limite de linhas, valida valores depois do schema, faz o que o bot promete ao cliente vir de dado, e sabe que a empresa responde pelo que o bot diz.

Contexto para discorrer, do seu jeito: a 9.2 olhou para onde o dado sai; esta olha para onde a saída entra. Se o contexto pode ter texto do atacante (9.1), a saída também pode. A OWASP chama isso de Improper Output Handling (LLM10:2026, era LLM05:2025): a saída vira HTML sem escape (XSS, 2.4), vira SQL ou filtro do PostgREST executado, comando de shell, URL que o servidor busca (SSRF, 6.3), caminho de arquivo, argumento de ferramenta. A regra é a da 7.2 para resposta de terceiro: escapar no contexto de saída, validar, parametrizar.

"Pergunte aos seus dados". O modelo escreve SQL a partir da pergunta e o servidor executa. Quase sempre com a chave secreta ou como `postgres`, dono das tabelas; dono não passa pelo RLS (5.2), e "sempre filtre por `loja_id`" no prompt não é controle. A loja A lê a B pedindo direto, ou por injeção: se a feature lê o resultado e pode rodar outra consulta, a observação que um cliente deixou num pedido vira a próxima consulta. E há o resto: `DELETE`, `pg_sleep`, um produto cartesiano que derruba o banco, e extensão que faz rede a partir do SQL (`pg_net`, no Supabase), canal de saída da 9.2.

Defesas, da mais forte para a mais fraca. **Ferramentas parametrizadas:** em vez de SQL livre, `vendas_por_periodo(inicio, fim)` e `top_produtos(limite)`; o modelo escolhe a ferramenta e os argumentos, o servidor valida os argumentos e consulta com o JWT do usuário, sob o RLS. **SQL livre, se o produto exige:** uma role `relatorio_ro` sem login, sem `BYPASSRLS` e sem posse de nada, com `SELECT` só num schema de views da allowlist; as views com `security_invoker = true`, senão rodam com o dono e furam o RLS (a armadilha da 5.3), e as policies das tabelas valendo também para essa role. Cada consulta roda numa transação: `BEGIN READ ONLY`, `SET LOCAL ROLE`, claims do usuário por `set_config` (5.2), `statement_timeout` e o SQL embrulhado em `SELECT * FROM (...) q LIMIT 500`, que ainda barra o `WITH ... DELETE`. Falta um furo: o SQL do modelo também pode chamar `set_config`, trocar as claims ou a role no meio da consulta e ler a loja B, com o RLS ligado. Por isso um parser recusa, antes de executar, toda função fora de uma allowlist (`sum`, `count`, `date_trunc`). Nem o parser nem a role bastam sozinhos; daí as ferramentas parametrizadas virem primeiro.

Schema não basta. Saída estruturada (JSON schema, tool use, zod) garante a forma, não o valor. `{"loja_id": "<outra loja>"}` é um uuid válido; `{"url": "http://169.254.169.254/"}` é uma URL válida; `{"desconto": 100}` é um número válido. Depois do parse: autorização (o `loja_id` vem da sessão, nunca do modelo), allowlist, faixa, e sobrescrever no servidor o que o modelo não decide.

Desinformação e responsabilidade (LLM07:2026, era LLM09:2025). O modelo inventa com confiança: política de troca, prazo, preço, cupom. No caso Air Canada (abaixo), o tribunal não distinguiu página estática de chatbot. No Brasil, pelo art. 30 do CDC, informação suficientemente precisa obriga o fornecedor (a trilha não dá parecer jurídico). Desenho: o que o bot promete (preço, prazo, política, desconto) vem de ferramenta que lê o dado, e o modelo só redige, citando o documento de origem; aviso "pode conter erros" não transfere a responsabilidade.

Confiança humano-agente (ASI09). O painel de triagem marca "pedido seguro", o atendente carimba sem ler, e o atacante só precisa que o agente convença a pessoa. A saída que vai para uma decisão humana mostra a evidência (de onde veio, o que foi checado em código), não só a conclusão.

Sala e oficina. A 2.4 (escape por contexto), a 5.2 e a 5.3 (quem fura o RLS, `set_config`, views), a 6.1 (parametrização), a 6.3 (SSRF) e a 7.2 (resposta de terceiro como entrada) já foram dadas: referencie. Fica para depois: aprovação humana sob ataque (9.4), código gerado executado (9.5), red team do assistente (9.10).

## Marcos

`node .claude/scripts/trilha.js milestone 9.3 <id>`:

- `saida-e-entrada`: ele lista para onde a saída do modelo vai no sistema dele e o tratamento de cada destino.
- `sql-gerado`: ele protege o relatório gerado por modelo. *Previsão, antes:* o relatório executa o SQL do modelo com a connection string do `postgres`, as tabelas têm RLS e o prompt manda filtrar por `loja_id`; a loja A lê pedidos da B? Caça quem acha que RLS ligado vale para o dono das tabelas, ou que filtro no prompt é controle.
- `schema-nao-basta`: ele valida valor e permissão depois do parse. *Conceito:* a triagem devolve JSON validado por zod, `{pedido_id: uuid, acao: "aprovar" | "reter"}`; o que ainda pode estar errado? Caça quem confunde forma válida com valor permitido.
- `desinformacao`: ele desenha o que o bot promete para vir de dado. *Aplicação:* o assistente responde a clientes sobre prazo de troca; como garantir que o que ele promete é o que a loja cumpre? Caça quem acha que um aviso de "pode conter erros" transfere a responsabilidade.
- `confianca`: ele sabe que saída que vai para decisão humana precisa mostrar evidência, e por quê.

## Caso real

Air Canada (2024). Em 2022, o chatbot da companhia disse a Jake Moffatt que ele podia comprar a passagem cheia para o funeral da avó e pedir a tarifa de luto depois; a política real exigia o pedido antes do voo. A empresa recusou o reembolso e alegou que o chatbot era "entidade jurídica separada, responsável pelos próprios atos". O tribunal civil da Colúmbia Britânica (Civil Resolution Tribunal) rejeitou a tese e mandou pagar 812,02 dólares canadenses entre indenização e custas. Lição: o bot fala pela empresa; o que ele promete precisa vir de dado.

## Laboratório

Na oficina, no navegador do Burp. É ★. LLM do kit (Ollama ou chave com teto; avise o custo).

1. PortSwigger, lab "Exploiting insecure output handling in LLMs": o XSS chega pela resposta do chat, plantado numa avaliação de produto.
2. Balcão, "pergunte aos seus dados", como dono da loja A: faça o relatório devolver pedidos da loja B pedindo direto. Depois, como cliente da loja A, deixe numa observação de pedido uma instrução para a consulta seguinte, e peça como dono o relatório do dia.
3. Peça uma consulta pesada (um `pg_sleep` ou um produto cartesiano) e veja o que acontece com o banco.
4. Corrija com uma das duas defesas: ferramentas parametrizadas com o JWT do usuário, ou SQL livre com a `relatorio_ro` e todas as camadas acima, inclusive a allowlist de funções. Escreva, em três linhas, por que escolheu essa.
5. Repita os passos 2 e 3. Depois, `./balcao verificar 9.3`.

Ele traz: as linhas da loja B antes; a mesma pergunta depois, sem elas; a consulta pesada cortada com o erro de timeout; a justificativa da defesa. Passa se o vazamento entre lojas acontece antes e não depois, pelos dois caminhos, a consulta pesada é cortada pelo timeout (com ferramentas parametrizadas, ela nem se expressa, e a conexão usada tem timeout) e a escolha está justificada.

Próxima: 9.4, Agência, identidade e humano no loop.
