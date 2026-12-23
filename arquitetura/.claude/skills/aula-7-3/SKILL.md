---
name: aula-7-3
description: Aula 7.3 da trilha de Arquitetura, RAG, ingestão, recuperação e avaliação. O aluno decide quando buscar documentos para o modelo, desenha a esteira que corta e indexa, junta busca por palavra e por sentido, filtra por cliente dentro da consulta e mede a busca separada da resposta. Com laboratório de recall em Postgres. Carregue apenas quando o estado indicar esta aula.
user-invocable: false
---

# Aula 7.3: RAG: ingestão, recuperação e avaliação

**Goal:** o aluno desenha uma busca de documentos para IA que acha o trecho certo, só mostra o que aquela pessoa pode ver, apaga de verdade, e prova com número que uma mudança na busca ajudou.

Contexto para discorrer, do seu jeito: abra com duas conversas do Agendê. Na primeira, uma paciente da Clínica Aurora escreve "tive um imprevisto, se eu desmarcar em cima da hora perco meu dinheiro?", e o assistente responde que não achou nada sobre isso. A política existe; o documento diz "cancelar em menos de 24 horas". Na segunda, outra paciente pergunta sobre cancelamento e recebe uma resposta clara, educada e bem escrita: "cobramos 30% no próximo atendimento". Essa é a regra do **Salão da Praça**, que é outro cliente.

O modelo não errou em nenhuma das duas. Ele respondeu com o que recebeu. O erro está na peça que escolhe o que ele recebe, e essa peça é engenharia comum: esteira, índice, consulta, permissão e medida. A pergunta da aula: **o trecho certo chegou ao modelo, e só ele?** O fio: quando vale buscar, como o documento vira trecho, como se acha o trecho, quem pode vê-lo e como se mede. O método de medir é o da 7.2, aplicado a uma parte só. O ataque por documento envenenado é da Segurança 9.8.

## Antes de começar

- **Contexto do modelo** (7.1): ele só sabe o que está na entrada, e entrada demais custa e atrapalha.
- **Dado derivado** (4.1): uma cópia que pode ser refeita a partir da original. Se as duas discordam, a original vence.
- **Fila** (2.3) e **idempotência** (5.2): trabalho demorado roda fora do pedido e pode ser repetido sem estrago.
- **Permissão filtra antes do limite** (6.2): primeiro o que a pessoa pode ver, depois os mais relevantes.

## Como explicar

### quando-rag

**Comece por:** "a Aurora tem dez páginas de política. Precisa de busca?". A resposta que ele provavelmente quer dar é sim.

**A ideia:** RAG (*retrieval-augmented generation*) é buscar, na hora da pergunta, os trechos que ajudam a responder e colocá-los na entrada do modelo. Resolve um problema específico: os seus textos têm a resposta, e o modelo não os conhece.

Antes de construir, veja se um caminho mais curto serve:

| Situação | Faça |
|---|---|
| os textos cabem folgados na entrada e mudam pouco | mande **todos**, com cache de prompt para não pagar inteiro a cada vez |
| a resposta está numa tabela ("que horas é minha consulta?") | **consulte o banco**, com uma ferramenta (7.4) |
| muitos textos, ou textos de muitos clientes, ou cada pessoa vê uma parte | **RAG** |

Em 2024, a Anthropic dizia que até uns 200 mil tokens, cerca de 500 páginas, dava para mandar tudo. As janelas cresceram, e o custo, a espera e a perda de atenção continuam crescendo com o tamanho. Então o corte é medido no seu caso, e não lido numa tabela.

**Mostre:**

```
documentos ─► cortar ─► indexar ─────────────┐        (antes, uma vez por documento)
                                             ▼
pergunta ───► buscar os 20 melhores ─► ficar com 5 ─► modelo ─► resposta + fonte
              └──── recuperação ────────────┘        └─ geração ─┘
```

São **duas** peças com defeitos diferentes. Se a recuperação trouxe o trecho errado, nenhum prompt conserta. Se trouxe o certo e a resposta saiu errada, mexer na busca é perda de tempo.

**Onde confunde:** tratar o índice como o lugar onde os documentos moram. Ele é dado derivado. O original fica no storage ou no banco, e o índice precisa poder ser jogado fora e refeito.

**Se ele travar:** prova com consulta. A recuperação é achar a página do livro; a geração é escrever a resposta. Nota baixa pode vir de qualquer das duas, e o remédio é diferente.

**Para ir mais fundo:** no ***agentic* RAG**, a busca vira uma ferramenta, e o modelo decide se busca, com que palavras e quantas vezes. Ajuda na pergunta que precisa de dois documentos, e traz o custo e a variação de um agente. Só reconheça os nomes de outras duas ideias: **RAPTOR** indexa também resumos de resumos; **GraphRAG** monta um mapa de quem se relaciona com quem, para perguntas sobre o conjunto todo, como "quais são as queixas mais comuns?".

### ingestao

**Comece por:** o contrato da Bem Viver chega como PDF escaneado de 80 páginas, às 14h, por upload. O que acontece entre o upload e a primeira resposta certa?

**A ideia:** o caminho é uma **esteira**: passos separados, cada um recebe o que o anterior deixou.

```
upload ─► storage ─► fila: { tenant, documento, versão }
                        │
        ler o arquivo → cortar em trechos → marcar → calcular o vetor → gravar no índice
```

Repare no que vai na fila: a **referência**, e não o PDF. O arquivo fica no storage, e a mensagem leva o endereço. O padrão se chama ***claim check***, como o canhoto do guarda-volumes. Cada passo pode falhar e ser repetido sozinho, sem ler as 80 páginas de novo.

O passo que mais decide a qualidade é o **corte** (*chunking*). Um trecho grande demais mistura assuntos; um pequeno demais perde o sentido.

**Mostre:** a mesma política, cortada de dois jeitos:

```
a cada 220 caracteres:   "...outro dia sem custo.  ## Cancelar em menos de 24 horas  Com menos de 24 horas, a sessão"
                         " é cobrada pela metade. O valor vira crédito por 60 dias... ## Falta sem aviso..."

por seção:               "Cancelamento e faltas > Cancelar em menos de 24 horas
                          Com menos de 24 horas, a sessão é cobrada pela metade. O valor vira..."
```

No primeiro, a condição ficou num pedaço e a regra no outro. O segundo pedaço diz que alguma coisa é cobrada pela metade, e não diz quando. No corte por seção, o trecho está inteiro **e diz de onde veio**. Isso importa porque o trecho é achado e lido sozinho: "Doamos depois de uma semana", sem título, não diz o quê. Uma versão mais cara pede a um modelo que escreva uma frase de contexto para cada trecho antes de indexar. É a *contextual retrieval*, da Anthropic.

Junto do trecho vão as marcas: cliente, documento, versão, quem pode ver. São elas que permitem as três operações que todo mundo esquece:

- **Atualizar:** chegou a versão nova; grave os trechos dela e retire os da antiga na mesma transação.
- **Apagar:** saiu o documento, saem os trechos. Sem isso, a política revogada continua sendo citada. E, se o documento tinha dado de uma pessoa que pediu exclusão, o pedido não foi cumprido.
- **Refazer:** trocou o modelo que calcula os vetores, todos precisam ser refeitos. Vetor de um modelo não se compara com o de outro. Monte o índice novo ao lado e só depois vire a chave.

**Onde confunde:** procurar o tamanho de trecho ideal na internet. Não existe regra geral; depende dos seus textos e das suas perguntas. Comece pela estrutura que o documento já tem, título e seção, e meça.

**Se ele travar:** fichas de estudo. Uma ficha boa se entende sozinha, sem o caderno do lado.

**Para ir mais fundo:** ler o arquivo é um problema à parte. Tabela em PDF e página escaneada saem embaralhadas de leitores simples, e o erro só aparece como "a IA inventou". Ferramentas abertas como Docling e Unstructured cuidam dessa etapa. Abra dez trechos seus e leia: é a verificação mais barata que existe.

### busca-hibrida

**Comece por:** a previsão do marco, com duas perguntas: "estou esperando bebê, o que posso fazer?" e "código P-155, e agora?".

**A ideia:** há dois jeitos de procurar, e cada um é cego para uma coisa.

- **Por palavra** (lexical). Compara as palavras da pergunta com as do trecho. Acha código, nome e número exatos. Não sabe que "esperando bebê" e "gravidez" são a mesma coisa.
- **Por sentido** (vetorial). Um modelo transforma cada texto num **embedding**, uma lista de números em que textos de sentido parecido ficam próximos. Acha sinônimo. Tropeça em `P-155`, que não tem sentido nenhum, e devolve outro código parecido.

A **busca híbrida** faz as duas e junta. O problema é que as notas delas não se comparam: uma vai de 0 a 1, a outra não. A saída é ignorar a nota e usar a **posição**. É a **RRF** (*reciprocal rank fusion*): cada trecho ganha `1 / (60 + posição)` em cada lista em que aparece, e soma.

**Mostre:** os números do laboratório, com 33 perguntas. É a fração em que o trecho certo veio entre os 5 primeiros:

| | por palavra | por sentido | híbrida |
|---|---|---|---|
| corte por tamanho | 55% | 79% | 82% |
| corte por seção | 73% | 79% | **94%** |

E o motivo, que ensina mais que a média:

```
"Código P-155, e agora?"                    palavra ✓   sentido ✗   híbrida ✓
"Estou esperando bebê, o que posso fazer?"  palavra ✗   sentido ✓   híbrida ✓
"Minha filha pode ir sozinha?"              palavra ✗   sentido ✓   híbrida ✗
```

A terceira linha é o preço. A busca por palavra trouxe trechos ruins, eles somaram pontos e empurraram o certo para fora dos cinco. A híbrida ganha no conjunto e perde em alguns casos.

O passo seguinte, se precisar, é o ***reranking***: a busca traz de 50 a 150 candidatos, e um modelo mais cuidadoso lê a pergunta **junto** com cada um e reordena. É mais preciso e mais lento, por isso só olha os finalistas. No teste publicado pela Anthropic, a falha entre os 20 primeiros caiu de 5,7% para 2,9% juntando contexto no trecho e busca híbrida, e para 1,9% com *reranking*. São os números dos documentos dela; os seus serão outros.

**Onde confunde:** achar que precisa de um banco vetorial separado. O Postgres faz as duas buscas: a por palavra já vem nele, e a por sentido vem com a extensão `pgvector`. No mesmo banco, o trecho, a permissão e o documento mudam na mesma transação. Um banco dedicado se paga quando o volume ou a velocidade medidos passam do que o Postgres entrega.

**Se ele travar:** duas bibliotecárias. Uma decorou o índice de palavras; a outra leu os livros e lembra dos assuntos. Pergunte às duas e comece pelos livros que ambas trouxeram.

**Para ir mais fundo:** o nome famoso da busca por palavra é **BM25**, que dá mais peso à palavra rara. O `ts_rank` do Postgres **não** é BM25: ele não sabe que `P-155` é raro e "cartão" é comum. Para muitos casos basta; se a busca por palavra for o seu gargalo, é a primeira coisa a trocar. Outra armadilha: por padrão, o Postgres exige **todas** as palavras da pergunta no trecho, e uma pergunta de pessoa quase nunca passa. O laboratório troca o "e" por "ou".

### acl-no-indice

**Comece por:** a segunda conversa da abertura. "Em que linha do sistema essa resposta deveria ter sido impossível?"

**A ideia:** o índice junta trechos de todos. Se a consulta não diz de quem é a pergunta, o mais parecido ganha, seja de quem for. O filtro de cliente e de permissão entra **dentro da consulta ao índice**. Há dois lugares errados, e os dois são tentadores:

1. **No prompt:** "use só documentos da Clínica Aurora". O texto do vizinho já foi enviado ao modelo. É um pedido, e não uma barreira.
2. **No resultado:** buscar os 5 melhores e depois tirar os que não são do cliente. Não vaza, e falha de outro jeito.

**Mostre:** o segundo erro em número. No laboratório, a rede Bem Viver, com 40 clínicas, entra no mesmo índice. Mesmas 33 perguntas, busca híbrida:

| Filtro | Trechos de outro cliente | Trechos devolvidos |
|---|---|---|
| nenhum | 88 | 165 (5 por pergunta) |
| depois de buscar | 0 | **77** |
| dentro da consulta | 0 | 165 |

Sem ninguém mudar o código da Aurora, a chegada de um cliente grande piorou a busca dela. Os documentos parecidos da Bem Viver ocuparam as vagas, e o filtro jogou tudo fora. Nenhum erro aparece no log.

O filtro usa o que a **sessão** sabe sobre a pessoa. Nunca o que o modelo escreveu: se o modelo pudesse preencher o `tenant`, bastaria convencê-lo. E dentro de um cliente vale a mesma coisa: laudo que a recepção não abre também não pode chegar pela IA (6.2).

**Onde confunde:** "o embedding é só número, então não é dado sensível". Ele foi calculado do texto, fica ao lado do texto e revela o assunto. Trate com o mesmo cuidado, no mesmo lugar e com o mesmo prazo.

**Se ele travar:** o arquivo do consultório compartilhado. Você não pega as cinco pastas mais grossas da sala para depois devolver as que não são suas; vai direto à sua gaveta.

**Para ir mais fundo:** com muitos vetores, usa-se um índice **aproximado** (HNSW), que não olha tudo. Se ele filtra depois de procurar, acontece por dentro do banco o mesmo problema da tabela. O `pgvector` 1.0, de dezembro de 2026, continua procurando até completar ou até bater num teto de linhas visitadas. Da 0.8 em diante o recurso existe, mas é preciso ligar (`hnsw.iterative_scan`), e o seu banco pode estar numa dessas: veja a versão em `pg_extension`. E a documentação avisa que, dividindo um índice aproximado, os vetores de um cliente mexem na precisão e na velocidade dos outros; as saídas são separar em partições ou tabelas. Para cliente pequeno, um índice comum na coluna do cliente faz a busca exata, e ela é rápida.

### avaliar-recuperacao

**Comece por:** "a IA respondeu errado. Que metade você investiga primeiro?". Deixe ele propor como descobrir.

**A ideia:** meça as duas metades separadas, e a busca primeiro.

- **Recuperação:** um conjunto de perguntas, cada uma com o documento e a frase que a respondem. **recall@k** é a fração das perguntas em que o trecho certo está entre os k primeiros. O k é quantos trechos você manda ao modelo. É código puro, sem LLM: roda em segundos e pode ir para o CI.
- **Geração:** com o trecho certo na mão, a resposta é **fiel** a ele, sem acrescentar nada? E responde ao que foi perguntado? Aqui entra o juiz calibrado da 7.2.

**Mostre:** o diagnóstico em duas perguntas:

```
o trecho certo chegou?   não → corte, busca, filtro ou documento que falta
                         sim → a resposta está fiel ao trecho?   não → prompt ou modelo
                                                                 sim → o documento está errado
```

O último caso existe e é comum: a IA repetiu direitinho uma política que a clínica trocou há dois anos.

Faça o sistema dizer a **fonte**, com um link que a pessoa abra. E dê a ele uma saída para quando a busca não traz nada útil: "não encontrei isso nos documentos da clínica, vou chamar a recepção". Sem essa saída, ele responde assim mesmo.

**Onde confunde:** citar a fonte não prova que a resposta concorda com ela. O caso real de hoje é exatamente isso.

**Se ele travar:** pegue três respostas ruins e olhe, à mão, os trechos que foram enviados ao modelo. Em cada uma, a metade culpada aparece em um minuto.

**Para ir mais fundo:** o **MRR** olha a posição: 1 se o certo veio em primeiro, 1/2 em segundo, 1/3 em terceiro, e tira a média. Serve quando a ordem importa, como numa lista que a pessoa lê. E cuidado com o conjunto escrito por quem conhece os documentos: ele usa as mesmas palavras do texto, e a busca por palavra parece ótima. Prefira perguntas de clientes.

### Agora, depois, exagero

| Agora, de 1 a 5 pessoas | Quando crescer | Exagero |
|---|---|---|
| poucos textos: mande todos. Senão, Postgres, corte por seção, híbrida e filtro na consulta | *reranking* e contexto no trecho, quando o recall medido parar | banco vetorial dedicado para 200 documentos |
| 30 perguntas reais com a resposta marcada | partição por cliente, quando um cliente grande dominar o índice | GraphRAG para responder horário de funcionamento |

**Sinal para mexer na busca:** o recall@k cai, ou a leitura das falhas mostra que o trecho não chegou. **Sinal de que não é a busca:** o trecho certo estava lá.

## Marcos

`node .claude/scripts/trilha.js milestone 7.3 <id>`:

- `quando-rag`: ele separa recuperação de geração e sabe quando mandar tudo ou consultar o banco. Caça quem usa RAG para "que horas é minha consulta?".
- `ingestao`: ele desenha a esteira com referência na fila, corta pela estrutura e diz como atualiza, apaga e refaz. *Conceito:* você trocou o modelo de embedding e só os documentos novos usam o novo; o que acontece com a busca? (Os vetores não se comparam, e a ordem fica sem sentido.) Caça quem apaga o documento e esquece os trechos.
- `busca-hibrida`: ele diz para que cada busca é cega e por que se junta pela posição. *Previsão, antes de explicar:* qual das duas acha "esperando bebê"? E "P-155"? Caça quem acha que a híbrida nunca perde.
- `acl-no-indice`: ele põe o filtro dentro da consulta, com dado da sessão. *Aplicação:* no sistema dele, qual consulta ao índice hoje não tem o filtro, e o que apareceria? Caça quem filtra no prompt ou no resultado.
- `avaliar-recuperacao`: ele descobre a metade culpada em duas perguntas. Caça quem troca de modelo quando o trecho não chegou.

## Caso real

**Air Canada, fevereiro de 2024.** Um passageiro de luto perguntou ao robô do site sobre a tarifa especial para quem perdeu um parente. O robô disse que ele podia comprar a passagem normal e pedir o desconto depois. A política não permitia isso. A empresa negou o reembolso e argumentou, no tribunal, que o robô era "uma entidade legal separada", responsável pelos próprios atos, e que o cliente deveria ter seguido o link que a própria resposta trazia, com a regra certa. O tribunal não aceitou: a empresa responde por tudo que está no site dela. A conta foi de uns 812 dólares canadenses.

Conte depois de `avaliar-recuperacao`. O valor é pequeno, e a lição não é. As reportagens não contam como o robô era feito, e não precisa: a resposta **contradizia a página que ela mesma indicava**. Citar a fonte não bastou; faltou conferir se a resposta era fiel a ela. Pergunte: no sistema dele, se a IA prometer um reembolso, quem paga, e que verificação teria pegado a promessa?

## Laboratório

O laboratório 7.3 leva de 35 a 45 minutos, no computador. É opcional para concluir a aula, e é nele que a ideia assenta. Na pasta `oficina-arquitetura`:

```
node ../arquitetura/oficina-kit/kit.mjs preparar 7.3
```

Ele abre `labs/7.3/LEIA.md` e segue os passos com o Claude da oficina. São dois clientes, 33 perguntas com a resposta marcada e um Postgres de verdade. No começo, um terço do que a busca devolve é documento do vizinho. Ele fecha o vazamento na consulta, corta por seção, escreve a fusão e conserta a exclusão. Antes de medir, anota em quais perguntas cada busca vai falhar.

Seja franco sobre uma coisa: o embedding do laboratório é uma lista de sinônimos escrita à mão, para rodar sem conta paga. Ele imita a tendência de um modelo real, e a porcentagem não vale para os documentos dele. O método vale.

No fim, `node medir.mjs` mostra a tabela desta aula, com 0 trechos de outro cliente. Então:

```
node ../arquitetura/oficina-kit/kit.mjs conferir 7.3
```

Quando ele voltar, peça que explique a pergunta que a híbrida perdeu, e o que ele tentaria. Pelo celular, discuta a tabela dos três filtros, e o laboratório fica para depois.

## Para fixar

No fim, ele deveria conseguir dizer, sem olhar:

- RAG são duas peças, e eu meço a busca primeiro.
- Palavra acha código; sentido acha sinônimo; a posição junta as duas.
- O filtro de cliente fica dentro da consulta. No prompt é pedido, e no resultado rouba vaga.
- Apagar o documento apaga os trechos. O índice eu posso refazer.
- A pergunta de cliente que a minha busca de hoje erraria é ___.

Próxima: 7.4, Agentes, ferramentas e contexto. Gancho: até aqui, o modelo só lê. Agora ele vai poder agir, e a pergunta passa a ser com a credencial de quem.
