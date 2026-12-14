---
name: aula-7-7
description: Aula 7.7, condições de corrida pelo lado do atacante, da janela entre checar e usar ao ataque de pacote único, das defesas no Postgres em revisão curta às corridas entre rotas e estados escondidos. Carregue apenas quando o estado indicar esta aula.
user-invocable: false
---

# Aula 7.7: Condições de corrida

**Goal:** o aluno acha e explora corridas (o mesmo cupom usado várias vezes em paralelo, corridas entre rotas e estados intermediários), entende por que o pacote único tornou fácil o que era "impossível", e fecha a janela no banco com UPDATE condicional, restrição única ou trava, sabendo o que não fecha.

Contexto para discorrer, do seu jeito: abra pelo código que todo mundo escreve. `const { saldo } = await select(...)`; `if (saldo >= custo) await update(saldo - custo)`. São duas idas ao banco, e entre elas existe uma janela de alguns milissegundos em que outra requisição lê o mesmo saldo. Duas leem 10, as duas passam na checagem, as duas debitam: o crédito de 10 pagou 20. É o TOCTOU (*time of check to time of use*) da web, e a família mais comum dele é o *limit overrun*: passar de um limite pela janela (resgatar o vale duas vezes, votar duas vezes, sacar mais que o saldo).

"Mas o Node é single-thread." Não protege: cada `await` devolve o controle ao event loop, e a outra requisição roda no meio. Em serverless é pior, porque requisições simultâneas caem em instâncias diferentes, e trava em memória não existe entre elas. Kettle resume: sistemas single-thread ficam um pouco menos expostos, mas continuam vulneráveis.

O ataque de pacote único. Por anos a variação da rede (*jitter*) era maior que a janela, e as requisições chegavam espalhadas. A técnica antiga, *last-byte sync* do HTTP/1.1, mandava tudo menos o último byte de cada requisição e soltava os últimos bytes juntos. Em 2023, James Kettle (PortSwigger) mostrou o *single-packet attack*: no HTTP/2 várias requisições dividem uma conexão; o atacante pré-envia cada uma sem o quadro final e depois completa 20 a 30 de uma vez num único pacote TCP. No teste dele, 20 requisições de Melbourne a Dublin: espalhamento mediano de 4 ms com last-byte sync e de 1 ms com pacote único (desvio de 3 ms contra 0,3 ms); numa falha real, 30 segundos contra mais de duas horas. O Burp Repeater já faz isso ("enviar grupo em paralelo"), escolhendo last-byte sync no HTTP/1 e pacote único no HTTP/2. Para quem defende: "a janela é pequena demais" deixou de ser argumento.

Defesas, em revisão curta (a aula dona, com isolamento e anomalias, é a Arquitetura 4.2; se ele fez, pule a teoria e vá aos exemplos). Primeira escolha: tirar a janela, fazendo checar e usar numa instrução só. `UPDATE carteiras SET saldo = saldo - $1 WHERE loja_id = $2 AND saldo >= $1` e conferir as linhas afetadas: no READ COMMITTED, padrão do Postgres, a segunda transação espera a primeira e reavalia o `WHERE` sobre a versão nova da linha. Para "só uma vez", restrição única: `UNIQUE (cupom_id, loja_id)` na tabela de resgates faz o segundo INSERT falhar (`23505`), e o mesmo vale para o ID do evento do webhook. Quando a lógica precisa ler e decidir, `SELECT ... FOR UPDATE` dentro de uma transação trava a linha até o fim. No Supabase cada chamada ao PostgREST é uma transação, então ler e escrever em duas chamadas do supabase-js é a janela; a lógica vai para uma função no banco chamada por RPC. SERIALIZABLE detecta o conflito e aborta com `40001`, e a aplicação tem de repetir. Chave de idempotência protege contra o mesmo pedido reenviado (Arquitetura 5.2), não contra dois pedidos diferentes. Não fecham: rate limit (20 requisições num pacote passam em qualquer limite razoável), checagem em memória, transação com SELECT simples antes do UPDATE, trava na sessão. Kettle: não use uma camada de armazenamento para proteger outra.

Onde dói no público. Créditos de IA (duas gerações passam na checagem e o modelo roda de graça), convite aceito duas vezes, bônus de indicação, uso por plano, e o limite de lojas da 7.6 numa trigger que conta e depois insere: duas criações em paralelo veem "2 lojas" e criam a quarta. A entrega do pedido que a Stripe avisa poder rodar ao mesmo tempo também é corrida.

Além do saldo. A virada de Kettle: toda requisição atravessa estados intermediários escondidos (*sub-states*). A conta existe por um instante antes de o papel ser gravado; o usuário foi criado e a senha ainda é nula (*partial construction*); o token de confirmação foi lido do banco e o email de destino veio de outra variável, e duas requisições cruzam os dois (o caso do Devise). Método dele: prever (que objetos têm controle de segurança, que rotas escrevem neles, se a rota edita ou acrescenta), sondar (mandar em sequência e depois em paralelo, e procurar qualquer diferença) e provar. O defensor responde com mudança de estado atômica numa transação e sem misturar fontes.

Já dadas, referencie: 6.7 (estado parcial), 7.4 (idempotência do webhook), 7.6 (limites e máquina de estados). Fica para depois: revisão de código atrás de check-then-act (8.5), corrida no Balcão cego (12.3).

## Marcos

`node .claude/scripts/trilha.js milestone 7.7 <id>`:

- `janela`: ele aponta o checar e o usar em duas idas ao banco e explica o limit overrun. *Previsão, antes:* a rota de resgate de cupom em Node faz SELECT e depois UPDATE, e o Node roda um JavaScript por vez. Vinte resgates simultâneos do mesmo cupom: quantos passam? Caça quem acha que single-thread serializa requisições.
- `pacote-unico`: ele explica o jitter, o last-byte sync e o pacote único, e por que janela pequena deixou de ser defesa.
- `defesas-revisao`: ele escolhe UPDATE condicional, `UNIQUE` ou `FOR UPDATE` conforme o caso, e sabe por que rate limit e transação com SELECT simples não fecham. *Conceito:* o dev embrulhou o SELECT do saldo e o UPDATE numa transação, no nível padrão. A corrida acabou? Caça quem acha que "estar numa transação" trava o que foi lido.
- `alem-do-saldo`: ele formula hipótese de corrida entre rotas e estados intermediários e sabe testá-la com grupo em paralelo. *Aplicação:* no cadastro, o serviço cria a conta e, numa segunda instrução, grava o papel `cliente`; a policy trata conta sem papel como dona. O que o atacante dispara, e qual a correção? Caça quem só procura corrida onde há saldo.

## Caso real

Starbucks, 2015 (Egor Homakov). A transferência entre cartões-presente tinha duas etapas: a primeira guardava valor e cartões na sessão, a segunda confirmava e limpava a sessão. Ele preparou a mesma transferência em duas sessões (dois navegadores) e disparou as duas confirmações juntas. Na sexta tentativa, dois cartões de US$ 5 viraram US$ 15 e US$ 5. Lição: a trava estava na camada errada (a sessão, não o banco), e a falha se prova com cartões próprios. Era produção de terceiro, e a empresa falou em fraude: na trilha, só no Balcão (1.4).

## Laboratório

Na oficina, outra janela, alvos locais. Opcional, recomendado (★).

1. No Balcão, ache as operações que gastam algo limitado: resgate de cupom e débito de créditos de IA, pelo menos.
2. Para cada uma, dispare 20 requisições simultâneas: script Node com `Promise.all` e a sessão de uma loja de teste, ou grupo no Burp Repeater enviado em paralelo. Local não tem jitter, então o script basta. Conte no banco quantas renderam.
3. Corrija as que cedem: `UNIQUE` no resgate, UPDATE condicional no débito (numa função via RPC se precisar de mais de uma instrução).
4. Repita o ataque 5 vezes em cada operação (`./balcao semear 7.7` volta cupom e saldo ao começo); `./balcao verificar 7.7` faz o mesmo e diz se passou.
5. Opcional: PortSwigger Academy (plataforma que autoriza o ataque), *Limit overrun race conditions* e *Multi-endpoint race conditions*.

Ele mostra: o script, a contagem antes (ao menos uma operação rendeu mais de uma vez), o diff da correção e a contagem depois. Passa se depois cada operação rende exatamente uma vez nas 5 repetições.

Próxima: Q7, Quiz do Módulo 7.
