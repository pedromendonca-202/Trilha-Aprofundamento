---
name: aula-6-7
description: Aula 6.7, Falhar fechado. O código que falha aberto (o catch que libera, o erro ignorado, a checagem que não roda), a operação que fica pela metade e a dependência fora do ar, reescritos para negar, desfazer e registrar (A10:2025). Carregue apenas quando o estado indicar esta aula.
user-invocable: false
---

# Aula 6.7: Falhar fechado: exceções e estado parcial

**Goal:** o aluno reconhece no próprio código as formas de falhar aberto (o `catch` que libera, o erro do Supabase ignorado, a promessa sem `await`, a checagem que não rodou), reescreve para negar e registrar, faz operação de várias etapas terminar inteira ou não acontecer, decide por recurso o que o sistema faz quando o banco, o LLM ou o pagamento não respondem, e prova isso derrubando as dependências do Balcão na oficina.

Contexto para discorrer, do seu jeito: o A10:2025, *Mishandling of Exceptional Conditions*, é categoria nova, com 24 CWEs, entre elas a CWE-636, "não falhar com segurança". A OWASP descreve três falhas: não evitar a situação anormal, não perceber quando ela acontece e reagir mal depois. O princípio é velho (o *fail-safe defaults* dos livros de segurança): na dúvida, nega. O que a categoria pega é que o código de erro é o menos testado do sistema, e o atacante sabe provocar erro.

Falhar aberto tem formas que se repetem. O `catch` "para não travar o cliente": a checagem de plano lança porque o banco demorou, o `catch` devolve `true` e o recurso pago sai de graça. O erro que nem vira exceção: o supabase-js não lança, devolve `{ data, error }`; quem testa `if (data?.length)` para saber se o usuário está bloqueado recebe `data` nulo quando o banco falha e libera todo mundo. A promessa sem `await`: `if (podeExportar(usuario))` testa uma Promise, que é sempre verdadeira. A checagem por lista de proibidos, em que o valor inesperado (`undefined`, um papel novo, o `default` que faltou no `switch`) passa. A regra para reescrever: o caminho que libera é um só, explícito, depois de tudo dar certo; qualquer outro caminho nega. Em checagem de acesso, plano ou pagamento, todo `catch` nega e registra.

Estado parcial é a operação que parou no meio: debitou o saldo e não creditou os créditos, criou o usuário e não o papel, cobrou e não entregou. No banco, a resposta é transação: tudo ou nada. No supabase-js, duas chamadas são duas transações, porque o PostgREST abre uma por requisição; para que as duas etapas sejam uma, elas viram uma função no Postgres chamada por `rpc()`. Quando uma etapa está fora do banco (o Stripe, o LLM), nenhuma transação cobre as duas, e o desenho é ordem, idempotência e compensação: registra a intenção como pendente, chama o terceiro, confirma ou desfaz, e escolhe a ordem em que a parada no meio deixa o negócio sem prejuízo e reconciliável. Idempotência e sagas são da Arquitetura (5.2 e 5.3); aqui o ângulo é o atacante, que derruba a conexão de propósito no meio da compra para ver o que sobra.

Dependência que cai. O `fetch` do Node espera muito por padrão; sem `AbortSignal.timeout` e sem limite, uma dependência lenta prende o servidor. Timeout, retry com orçamento e circuit breaker são da Arquitetura (5.1); o que é desta aula é a decisão por recurso de o que "degradar com segurança" quer dizer: recurso pago, nega com mensagem clara; leitura pública, pode vir de cache; moderação por LLM fora, o conteúdo espera, não publica sem moderar; antifraude fora, o pedido fica em revisão, não aprova. Nunca "se caiu, libera".

Registrar. Exceção inesperada e falha de controle de segurança viram evento: o que falhou, em que recurso, quem pediu, com o identificador de correlação que o usuário viu na mensagem genérica (6.6). Um aumento de erros numa rota de checagem costuma ser alguém provocando o erro. A 13.1 trata log e alerta.

Sala e oficina. A 1.2 (o caso do middleware), a 5.1 (onde a decisão mora) e a 6.6 (mensagem genérica) já foram dadas: referencie. Fica para depois: corrida (7.7), logs e alertas (13.1); padrões de resiliência e idempotência, na trilha Arquitetura (5.1 a 5.3).

## Marcos

`node .claude/scripts/trilha.js milestone 6.7 <id>`:

- `a10`: ele diz o que a categoria cobre e por que erro mal tratado vira acesso, dinheiro ou dado.
- `catch-que-libera`: ele acha e reescreve as formas de falhar aberto. *Previsão, antes:* uma rota checa se o cliente está bloqueado com `const { data } = await supabase.from('bloqueios').select().eq('cliente_id', id)` e nega se `data?.length` for maior que zero. O banco cai por dez segundos; o que acontece com os clientes bloqueados nesse intervalo? Caça quem acha que o supabase-js lança exceção quando a consulta falha.
- `estado-parcial`: ele faz várias etapas acontecerem inteiras ou não acontecerem, dentro e fora do banco. *Aplicação:* uma escola de idiomas de Curitiba vende pacotes de aulas: o webhook do pagamento chega, o sistema marca o pagamento como recebido e depois credita as aulas, em duas chamadas do supabase-js. O que sobra se a segunda falhar, e como você reescreve? Caça quem resolve com `try/catch` em volta das duas chamadas.
- `dependencia-cai`: ele decide, por recurso, o que o sistema faz sem o banco, o LLM ou o pagamento. *Conceito:* o serviço de antifraude de uma loja de eletrônicos fica fora por uma hora numa Black Friday; aprovar tudo, recusar tudo ou outra coisa? Caça quem trata disponibilidade e segurança como a mesma escolha.
- `registrar`: a falha de controle vira evento com identificador de correlação.

## Caso real

CVE-2025-29927 (mar. 2025), visto na 1.2, agora pela condição excepcional. O Next.js usava internamente o cabeçalho `x-middleware-subrequest` para não entrar em laço; uma requisição que o trazia, vinda de fora, fazia o servidor pular o middleware. Apps que punham a checagem de login só ali assumiam "se o middleware rodou, está autorizado", e a condição "o middleware não rodou" não estava tratada em lugar nenhum. As correções saíram em 17 e 18/03 (14.2.25 e 15.2.3); a Vercel explicou no postmortem que apps hospedados nela não foram afetados, porque o roteamento roda num sistema separado. A lição desta aula: a checagem mora perto do dado (5.1), e a ausência de checagem também precisa resultar em negar.

## Laboratório

Na oficina, contra o Balcão (★). Recurso pago aqui é o assistente de IA da loja, que exige plano pago com créditos.

1. Linha de base: com uma loja do plano grátis, sem créditos, peça ao assistente. Deve ser negado.
2. Ache o contêiner do Postgres do Supabase local (`docker ps`; o nome começa com `supabase_db_`). Pare, repita o passo 1 nos segundos seguintes e suba de novo. Anote o que a loja recebeu e o que a resposta mostrou.
3. Com uma loja paga, `./balcao caos llm fora`, use o assistente e confira o saldo de créditos antes e depois. Volte com `./balcao caos llm normal`.
4. `./balcao caos banco falha-na-escrita 2` (a segunda escrita no banco depois do comando falha) e compre créditos. Confira o saldo em reais e o de créditos.
5. Corrija: a checagem nega e registra em qualquer erro; a compra vira uma função no Postgres chamada por `rpc()`; o que você achou no passo 3 também. Repita os passos 2 a 4.

Passa se (o `./balcao verificar 6.7` confere os três): com a dependência fora, o recurso pago é negado; nenhuma compra fica com uma etapa feita e a outra não; e cada falha aparece no log (`./balcao logs`) como evento com identificador de correlação.

Próxima: Q6, Quiz do Módulo 6.
