# Material da aula 1.3: o esqueleto do `modelo-de-ameacas.md`

Apoio para o laboratório. Você mostra a estrutura quando ele for começar; não preenche nada por ele. O arquivo é escrito na caixa, em `~/oficina/modelo-de-ameacas.md`, e guardado no host em `oficina-seguranca/` com `multipass transfer`, porque a trilha volta a ele (9.1, P9, 14.2 e PF) e restaurar o snapshot o apagaria. O formato das tabelas é fixo porque o `./oficina conferir 1.3` lê o arquivo: nomes das seções, colunas e ids precisam bater.

## STRIDE por elemento (a regra de bolso)

| Elemento do DFD | Desenho | Letras que valem |
|---|---|---|
| Entidade externa (usuário, provedor de LLM, gateway de pagamento, n8n) | retângulo | S, R |
| Processo (função na Vercel, server action, Edge Function, worker, PostgREST) | círculo | S, T, R, I, D, E |
| Fluxo (requisição HTTP, webhook, consulta SQL, chamada ao LLM) | seta | T, I, D |
| Depósito (tabela, bucket, índice vetorial, cache, log) | duas linhas paralelas | T, I, D; R quando o depósito é log |

S viola autenticação, T integridade, R não repúdio, I confidencialidade, D disponibilidade, E autorização. A tabela é ponto de partida para perguntar, não formulário a preencher: muita célula vira "não se aplica" ou "aceito", com o motivo.

## O esqueleto

```markdown
# Modelo de ameaças: <nome do sistema>

Versão: <data> · Quem modelou: <nome> · Sistema: real | Balcão

## 1. Em que estamos trabalhando

<Um parágrafo: o que o sistema faz, para quem, que dado guarda.>

### Elementos

| id | elemento | tipo | observação |
|---|---|---|---|
| E1 | Cliente no navegador | entidade externa | o JavaScript é dele |
| P1 | Funções na Vercel | processo | usa a chave secreta em ... |
| D1 | Postgres (Supabase) | depósito | tabelas com RLS: ... |

### Fluxos

| id | de | para | o que passa | cruza fronteira |
|---|---|---|---|---|
| F1 | E1 | P1 | pedido do cliente (JSON) | sim (B1) |

### Diagrama

<Mermaid (flowchart) ou o nome do JSON do Threat Dragon, guardado em oficina-seguranca/ no host, com as fronteiras desenhadas.>

## 2. Fronteiras de confiança

| id | fronteira | o que muda ao cruzar (dono, privilégio, confiança) |
|---|---|---|
| B1 | Internet → Vercel | entrada de qualquer um vira código meu rodando |

## 3. O que pode dar errado (STRIDE)

| id | alvo (elemento ou fluxo) | letra | ameaça concreta | resposta (mitigar, eliminar, transferir, aceitar) |
|---|---|---|---|---|
| A1 | F1 | D | um bot dispara mil pedidos por minuto | mitigar: limite por IP e por conta |

Entradas não confiáveis, uma linha cada: <o que o LLM devolve, o que chega no webhook, o que as automações trazem, e o que mais houver>.

## 4. Árvore de ataque (uma, para o objetivo que mais assusta)

<Lista com hífens, fora de bloco de código: objetivo na raiz; caminhos com OU e E; a folha mais barata marcada.>

## 5. Top 5

| # | ameaça (id) | probabilidade | impacto | dono | ação | até quando |
|---|---|---|---|---|---|---|

## 6. Fizemos um bom trabalho?

<O DFD bate com o sistema? Cada ameaça tem resposta? Cada mitigação do top 5 pode ser testada, e como? O que ficou de fora e por quê.>
```

## A árvore da seção 4, em lista

Na aula a árvore aparece num bloco de código, só para alinhar o desenho. No arquivo, escreva a árvore como lista com hífens, fora de bloco de código: o conferidor não lê o que está dentro do bloco. O recuo mostra quem está embaixo de quem. A forma é esta, com o exemplo da aula (copie só as linhas, sem as crases em volta):

```markdown
- OBJETIVO: ler a agenda e os telefones de outra barbearia
  - OU pedir à API com o número da outra barbearia (a mais barata)
  - OU fazer o assistente de IA contar
    - E o assistente consegue consultar todas as barbearias
    - E alguém de fora escreve um texto que ele lê
```

## Um diagrama Mermaid mínimo, para copiar a forma

Vai na subseção "Diagrama" do arquivo, dentro de um bloco de código `mermaid`. Cada `subgraph` desenha uma fronteira, `[ ]` é entidade externa, `(( ))` é processo, `[( )]` é depósito e o texto entre barras é o nome da seta. As peças são do exemplo da aula (a agenda de barbearias); ele troca pelas dele.

```mermaid
flowchart LR
  E1[E1 Navegador do cliente]
  E2[E2 Provedor de LLM]
  E3[E3 Gateway de pagamento]
  subgraph B1 [B1 Minha conta na Vercel]
    P1((P1 Funções))
  end
  subgraph B2 [B2 Projeto Supabase]
    P2((P2 PostgREST))
    D1[(D1 Postgres)]
  end
  E1 -->|F1 pedido| P1
  E1 -->|F2 busca direta| P2
  P1 -->|F3 chave secreta| P2
  P2 -->|F4 SQL| D1
  P1 -->|F5 pergunta| E2
  E2 -->|F6 resposta| P1
  P1 -->|F7 cria a cobrança| E3
  E3 -->|F8 aviso de pago| P1
```

A fronteira entre dois clientes na mesma tabela não tem caixa nem seta: ela só aparece na tabela da seção 2, escrita à mão. Para ver o desenho, ele abre o arquivo num editor que mostre Mermaid ou num repositório privado no GitHub. Não cole o modelo em site de terceiros: ele é a lista do que está fraco no sistema.

## O que o conferidor checa (e o que só você confere)

O `./oficina conferir 1.3` confere a forma: as seis seções existem; todo fluxo com "sim" em "cruza fronteira" aparece como alvo de ao menos uma linha da tabela STRIDE; há a linha "Entradas não confiáveis" citando o LLM, o webhook e as automações (ou dizendo que o sistema não tem um deles); a árvore da seção 4 está escrita, fora de bloco de código; o top 5 tem cinco linhas com dono e ação preenchidos; e não há nada com cara de chave ou token no arquivo. O que ele não confere, e você confere: se as ameaças são do sistema dele e concretas ("um bot dispara mil pedidos por minuto") em vez de rótulo ("tampering no fluxo"), e se a fronteira entre tenants aparece quando o sistema tem mais de um cliente no mesmo banco.

Se o `conferir 1.3` não existir no kit dele, passem por esta mesma lista à mão, na ordem: seções, setas que cruzam fronteira, linha das entradas não confiáveis, árvore, top 5. Leva cinco minutos e vale o mesmo.
