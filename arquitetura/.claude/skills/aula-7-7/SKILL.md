---
name: aula-7-7
description: Aula 7.7 da trilha de Arquitetura, Custo, latência, qualidade e escolha de modelo. O aluno faz à mão a conta de mil chamadas, monta o prompt para o cache funcionar, decide quando mandar cada pedido a um modelo diferente, escolhe pela medida no próprio eval e confere se a escolha cabe nos limites do provedor. Carregue apenas quando o estado indicar esta aula.
user-invocable: false
---

# Aula 7.7: Custo, latência, qualidade e escolha de modelo

**Goal:** o aluno calcula à mão o custo de mil chamadas, sabe o que o cache de prompt muda nessa conta e como ele falha em silêncio, escolhe o modelo por uma regra escrita antes da medida e verifica se a escolha cabe nos limites do provedor.

Contexto para discorrer, do seu jeito: abra com a discussão de terça-feira no Agendê. Rafa quer trocar tudo para o modelo mais barato, porque a conta assustou. Lúcia quer o melhor modelo em tudo, porque um paciente com falta de ar foi tratado como pedido de horário. Os dois têm razão e nenhum tem número. A discussão termina em gosto, ou em quem fala mais alto.

A aula troca a discussão por uma tabela. Primeiro, quanto custa de verdade uma chamada, linha por linha. Depois, a mudança que mais corta essa conta sem tocar na qualidade, que é a ordem das coisas no prompt. Só então vem a escolha do modelo, com os casos dele e com uma regra escrita antes.

Todos os preços e limites daqui são os da documentação da Anthropic em 22/12/2026, com nome e data. Eles mudam: refaça a conta com a página do dia. O método não muda. Aqui, modelo quer dizer modelo e configuração: o mesmo modelo com cache e sem cache são duas opções.

## Antes de começar

- **Token de entrada e de saída** (7.1): o que o modelo lê e o que ele escreve. O preço é por milhão, e a saída custa várias vezes mais.
- **Eval e pass^3** (7.2): uma suíte de casos seus com a resposta certa. pass^3 é a fração dos casos que passam nas **três** tentativas, e não só em uma.
- **ADR** (1.4): uma página curta que registra a decisão, o que perdeu e por quê.

## Como explicar

### contas-de-custo

**Comece por:** "quanto custa uma mensagem respondida no seu sistema?". Quase ninguém sabe a ordem de grandeza. Façam juntos a conta do Agendê, no papel.

**A ideia:** o custo de uma chamada são quatro parcelas: entrada normal, entrada escrita no cache, entrada lida do cache e saída. Cada uma tem o seu preço. Como o preço é por milhão de tokens, fica mais fácil pensar em **mil chamadas**: mil chamadas de 3.000 tokens são 3 milhões.

**Mostre:** faça linha por linha com ele, no Sonnet 5.6. O pedido do Agendê tem 3.000 tokens de entrada: 2.000 são instruções e ferramentas, sempre iguais, e 1.000 são a conversa. A resposta tem 200. Preços por milhão: entrada US$ 2, escrita no cache (5 minutos) US$ 2,50, leitura US$ 0,10, saída US$ 10.

```
MIL CHAMADAS, SEM CACHE
entrada   1.000 × 3.000 = 3,0 milhões × US$ 2     = US$ 6,00
saída     1.000 ×   200 = 0,2 milhão  × US$ 10    = US$ 2,00
                                             total  US$ 8,00

MIL CHAMADAS, COM CACHE (de cada 10, 9 encontram o trecho guardado)
lida        900 × 2.000 = 1,8 milhão  × US$ 0,10  = US$ 0,18
escrita     100 × 2.000 = 0,2 milhão  × US$ 2,50  = US$ 0,50
normal    1.000 × 1.000 = 1,0 milhão  × US$ 2     = US$ 2,00
saída     1.000 ×   200 = 0,2 milhão  × US$ 10    = US$ 2,00
                                             total  US$ 4,68
```

Agora levem ao plano mais barato, o Solo de R$ 99 (6.3): 300 conversas de 8 chamadas são 2.400 chamadas por mês. Sem cache, 2,4 × 8,00 = US$ 19,20, ou R$ 109,44 com o dólar a R$ 5,70. O plano dá prejuízo. Com cache, 2,4 × 4,68 = US$ 11,23, ou R$ 64,01. Mesmo modelo, mesma qualidade, e sobram R$ 35 para o resto. No Haiku 5.5, sem cache, a mesma conta dá US$ 0,40 por mil: vinte vezes menos que o Sonnet. Se ele serve, é outra pergunta, e ela fica para o marco `pareto-no-eval`.

**Onde confunde:** a linha invisível. Muitos modelos **pensam** antes de responder, e o pensamento é cobrado como saída, mesmo sem aparecer. No Sonnet 5.6 isso vem sempre ligado, o modelo decide quanto, e você regula com o parâmetro `effort`. Se forem 600 tokens por chamada, entram mais US$ 6,00 por mil: com cache, 4,68 viram 10,68, e o plano Solo volta ao prejuízo (2,4 × 10,68 = US$ 25,63, ou R$ 146). Por isso, estimativa serve para decidir se vale continuar; a conta de verdade sai do campo `usage` que vem em cada resposta.

**Se ele travar:** a conta do restaurante. Prato é a entrada, bebida é a saída e custa mais do que parece. O total por mesa só faz sentido multiplicado pelas mesas do mês.

**Para ir mais fundo:** o custo que importa é o da **tarefa resolvida**, e não o da chamada. Suponha que o modelo barato erre 40 em mil, e o caro 10, e que cada erro tome três minutos da recepção, uns US$ 0,18. O barato custa 0,40 + 7,20 = US$ 7,60. O caro, com cache, custa 4,68 + 1,80 = US$ 6,48. O caro ficou mais barato. A própria Anthropic recomenda comparar assim, porque a tentativa que falhou também foi paga.

### prompt-caching

**Comece por:** a pergunta de previsão do marco, com este começo de prompt na tela: `Agora são 14:03:27. Quem escreve é Bia. Você atende a Clínica Aurora...`

**A ideia:** antes de responder, o modelo processa tudo o que recebeu, do começo ao fim. No **prompt caching**, o provedor guarda o resultado desse processamento para um **começo** de prompt. O próximo pedido que começar igual, letra por letra, aproveita o trabalho e paga pouco por ele. No Sonnet 5.6, ler custa 5% da entrada normal. Escrever custa 25% a mais.

A palavra que manda é **começo**. O provedor compara desde a primeira letra. No primeiro caractere diferente, o que vem depois não serve mais. Logo, o que nunca muda vem primeiro, e o que muda sempre vem por último.

**Mostre:**

```
errado                                  certo
┌ Agora são 14:03:27. Bia escreve.      ┌ instruções de todo o Agendê      (muda por mês)
│ instruções                            │ instruções da Clínica Aurora     (muda por semana)
└ ★ marca do cache                      └ ★ marca do cache
  mensagem                                Agora são 14:03:27. Bia escreve. mensagem
```

No errado, cada pedido tem um começo novo. O sistema **escreve** no cache mil vezes e não lê nenhuma. Refaçam a conta das mil chamadas: 2 milhões × US$ 2,50 = US$ 5,00, mais 2,00, mais 2,00: **US$ 9,00**. Ficou mais caro do que os US$ 8,00 sem cache, e nada avisa. No laboratório foi igual: ligar o cache fez o modelo do meio subir de 1,66 para 2,04, e mudar a hora de lugar levou a 0,36.

Quem denuncia é o `usage`. São dois números para pôr no painel: `cache_creation_input_tokens`, o que foi escrito, e `cache_read_input_tokens`, o que foi lido. Escreve sempre e não lê nunca é a hora no topo. Os dois em zero, com a marca posta, é prompt curto demais.

**Onde confunde:** `input_tokens`, com cache, **não** é a entrada inteira. É só o que ficou fora dele. Quem calcula o custo só com esse campo acha que a conta caiu 90%.

**Quando não ajuda:** se cada pedido tem um começo diferente, ou se eles chegam mais espaçados do que o cache dura. São 5 minutos, renovados a cada uso; há a opção de 1 hora, com a escrita a 2 vezes o preço da entrada. Com 5 minutos, uma única leitura já paga a escrita: 1,25 + 0,05 é menos do que 2.

**Se ele travar:** duas cópias de um livro que só diferem na primeira página. Para quem compara desde o começo, são livros diferentes já na página 1. Mude a diferença para a última, e quase tudo serve.

**Para ir mais fundo:** a ordem que o provedor lê é ferramentas, `system`, mensagens. Por isso, mexer na descrição de **uma** ferramenta invalida tudo. O tamanho mínimo é de 512 tokens na geração atual (Haiku 5.5, Sonnet 5.6, Opus 5.6) e chega a 4.096 em modelos mais antigos, como o Haiku 4.5. Abaixo dele não há erro: só não guarda. O trecho só fica disponível quando a primeira resposta começa; dez pedidos iguais no mesmo instante pagam dez escritas.

### roteamento-de-modelo

**Comece por:** "de cada cem mensagens no WhatsApp da clínica, quantas são difíceis?". Se forem dez, por que pagar o modelo das difíceis em todas?

**A ideia:** há dois jeitos de não pagar. No **roteamento de modelo**, alguém decide **antes**: esta vai ao pequeno, aquela ao grande. Quem decide pode ser uma regra no código, um classificador ou o próprio recurso ("resumo de consulta sempre vai ao grande"). Na **cascata**, todas vão ao pequeno, e só o que **falhou** sobe.

**Mostre:** a conta da cascata, em mil chamadas, com 15% subindo do Haiku para o Sonnet:

```
tudo no Sonnet                                             US$ 8,00
cascata    1.000 no Haiku (0,40) + 150 no Sonnet (1,20)    US$ 1,60
           quem sobe espera as duas respostas, uma depois da outra
```

O cálculo é a parte fácil. A cascata só funciona se algo **souber** que o pequeno falhou. "O JSON veio com um profissional que não existe" é um bom sinal, e o código vê. "O modelo disse que tem 90% de certeza" é um sinal ruim: ele erra com a mesma confiança com que acerta. Sem um sinal externo, o erro do pequeno vai direto ao paciente.

Antes de rotear, há alavancas que não mexem na qualidade. Nesta ordem:

| Alavanca | O que faz | O que custa |
|---|---|---|
| Prompt estável primeiro | cache | arrumar o prompt uma vez |
| **Batch API** | processa em lote, por metade do preço | a resposta pode levar até 24 horas; a maioria sai em menos de uma |
| Contexto menor | menos entrada: só as últimas mensagens, só os trechos úteis | cortar demais tira a informação de que o modelo precisava |
| Modelo menor, roteamento, cascata | preço por token | qualidade, que precisa ser medida, e mais peças |

No Agendê, responder ao paciente não pode ir em lote. O resumo das conversas do dia, às duas da manhã, pode.

**Onde confunde:** streaming, que mostra a resposta enquanto ela sai, não barateia nada nem termina antes. Ele encurta a **espera percebida**, que é o tempo até a primeira palavra. Numa conversa isso vale muito. Numa resposta que o seu código lê inteira, nada.

**Se ele travar:** o posto de saúde. A triagem é o roteamento. Passar primeiro no clínico e ir ao especialista só se ele não resolver é a cascata.

**Para ir mais fundo:** a Anthropic mediu a cascata entre níveis de esforço de um mesmo modelo (Opus 5.5, numa prova pública de programação). Tudo no esforço alto resolveu 95,3% por US$ 0,29 a tarefa. Primeiro no baixo, e no alto só o que falhou, resolveu cerca de 97% por US$ 0,17. A condição está no mesmo texto: um sinal confiável de falha, que ali são testes automáticos.

### pareto-no-eval

**Comece por:** "qual é o melhor modelo?". Depois mude para: "melhor em quê, medido onde?".

**A ideia:** são três eixos: qualidade, custo e tempo. Nenhuma opção ganha nos três. Mas várias **perdem**: existe outra que é melhor ou igual em tudo, e melhor em alguma coisa. Elas saem. O que sobra é a **fronteira de Pareto**, e só ali há uma decisão a tomar.

**Mostre:** a tabela do laboratório, com modelos e preços inventados. Peça que ele risque quem não tem por que existir.

| Opção | Passa nas 3 | Urgências erradas | US$ por mil | Tempo típico |
|---|---|---|---|---|
| mini, com cache | 83% | **1** | 0,09 | 0,1 s |
| médio, com cache | 96% | 0 | 0,36 | 0,2 s |
| grande, com cache | 100% | 0 | 1,45 | 0,3 s |
| médio, sem cache | 96% | 0 | 1,67 | 0,2 s |
| grande, sem cache | 100% | 0 | 6,66 | 0,3 s |

As duas sem cache saem: a mesma opção com cache dá igual, por menos. E veja uma surpresa: o **grande** com cache custa menos e acerta mais que o médio sem. Comparar modelos sem arrumar o prompt antes é comparar o prompt.

Sobram três, e aí entra a regra, escrita **antes** da tabela. "Nenhuma urgência errada em três rodadas" é um corte, e não um peso. O mini sai, por mais barato que seja. Numa rodada só ele teria passado: errava aquele caso uma vez em três. Entre médio e grande, o caso perdido é uma reclamação irônica, que alguém da recepção resolve. Vale quatro vezes o preço? No Agendê, não. A resposta e o motivo vão para um **ADR**, com quem perdeu e o número que derrubou cada um.

**Onde confunde:** escolher pelo ranking público. Ele mede outras tarefas, em geral em inglês, e às vezes a prova já estava no material de treino. Serve para montar a lista de três candidatos. Quem decide são os seus casos.

**Se ele travar:** apartamentos. Um é mais caro, menor e mais longe do que outro: você nem visita. Entre os que sobram, depende da sua vida. E "não aceita cachorro" não se compensa com preço.

**Para ir mais fundo:** três perguntas que a tabela não mostra.

- **Rodar um modelo aberto na sua máquina?** Troca o custo por uso por custo fixo, mais alguém cuidando do servidor. Suponha uma máquina de US$ 1.000 por mês contra US$ 0,40 por mil chamadas: empata em 2,5 milhões de chamadas mensais. Antes disso, só por exigência de o dado não sair de casa.
- **O que o provedor faz com o texto?** Se treina com ele, por quanto tempo guarda, em que país. Isso varia até entre modelos: na Anthropic, Opus 5.6 e Fable 5.2 exigem retenção por 30 dias, salvo acordo especial, e Sonnet 5.6 e Haiku 5.5 não estão nessa lista. Com dado de saúde, pode decidir antes do preço.
- **Que versão, exatamente?** O nome fixado no código (`claude-sonnet-5-6`) não muda de comportamento sozinho, mas tem data de aposentadoria. Mantenha uma lista de onde cada modelo é usado, e rode a suíte **antes** de cada troca. Modelo novo é dependência nova.

### limites-do-provedor

**Comece por:** o lembrete das oito da manhã sai para todos os pacientes da rede Bem Viver, e 1.200 respondem no mesmo minuto. O modelo escolhido aguenta?

**A ideia:** o provedor limita por minuto, em três contas separadas: pedidos (**RPM**), tokens de entrada (**ITPM**) e tokens de saída (**OTPM**). A primeira que estourar devolve 429. O limite é da **sua organização**, somando todos os clientes, e varia por modelo e pela faixa de uso da conta.

**Mostre:** a conta, na faixa Start da Anthropic. O Sonnet 5.6 tem 4.000 RPM, 2 milhões de ITPM e 400 mil de OTPM.

```
1.200 mensagens num minuto                       limite
pedidos   1.200                                  4.000       cabe
entrada   1.200 × 3.000 = 3.600.000              2.000.000   NÃO CABE
   com cache: a leitura não conta; ficam 1.000 da conversa + 200 de escrita, na média
          1.200 × 1.200 = 1.440.000              2.000.000   cabe
saída     1.200 × 200 = 240.000                  400.000     cabe
   se ele pensar 600 tokens antes de responder
          1.200 × 800 = 960.000                  400.000     NÃO CABE
```

A ordem do prompt, que era economia, virou capacidade. E o pensamento, que era custo, virou o gargalo.

Se não couber, há quatro saídas, da mais barata à mais cara. **Espalhe** a carga: o lembrete sai em levas de dez minutos. **Separe por prioridade:** paciente esperando passa na frente, relatório vai para a fila ou para o Batch, que tem limites próprios. **Troque de modelo** nos pedidos simples. **Peça** uma faixa maior.

**Onde confunde:** achar que o modelo barato tem sempre mais espaço. Confira na tabela do dia. Hoje Haiku 5.5, Sonnet 5.6 e Opus 5.6 têm o mesmo limite na faixa Start. Quem tem menos é o mais caro, o Fable 5.2, com 500 mil de entrada. Em outra data ou provedor, pode ser o contrário. E conta nova pode começar numa faixa de avaliação, abaixo da Start: vale o número que aparece no seu painel.

**Se ele travar:** três catracas no mesmo portão: uma conta pessoas, outra conta malas que entram, outra conta malas que saem. O trem parte sem você na primeira que travar.

**Para ir mais fundo:** dois 429 diferentes. O **ramp limit** freia aumento brusco, mesmo abaixo do teto: é o que pega o provedor reserva quando ele recebe tudo de repente (7.6), e pode pegar o lembrete das oito, que sai do zero. Caber na conta não garante que passe; mais um motivo para espalhar. E há o teto de gasto do mês, de US$ 500 na faixa Start. Esse vem sem `retry-after`, e repetir não adianta.

### Agora, depois, exagero

| Agora, de 1 a 5 pessoas | Quando crescer | Exagero |
|---|---|---|
| um modelo por recurso, prompt estável primeiro, `usage` gravado com o cliente, 20 casos em três rodadas | trabalho noturno em lote; cascata no recurso que mais gasta | roteador treinado, ou modelo próprio, para uma conta de US$ 50 |

**Sinal para mudar:** a IA passa de um terço da mensalidade de algum cliente; um 429 em horário de pico; ou um modelo novo que promete a mesma qualidade por menos. Neste caso, rode a suíte antes de acreditar.

## Marcos

`node .claude/scripts/trilha.js milestone 7.7 <id>`:

- `contas-de-custo`: ele faz a conta de mil chamadas com as quatro parcelas e a leva ao mês de um cliente. *Aplicação:* refazer com um recurso dele, com tokens tirados do `usage` ou estimados às claras. Caça quem esquece a saída e o pensamento.
- `prompt-caching`: ele ordena o prompt do que menos muda ao que mais muda e diz quais dois números vigiar. *Previsão, antes de explicar:* a hora está na primeira linha do prompt e o cache foi ligado; a conta cai, fica igual ou sobe? (Sobe.) Caça quem lê só `input_tokens`.
- `roteamento-de-modelo`: ele separa decidir antes de tentar e subir, e diz que sinal mostra a falha. Caça a cascata que confia na certeza do próprio modelo e o trabalho noturno pago a preço cheio.
- `pareto-no-eval`: ele risca as opções perdedoras, aplica um corte escrito antes e registra a escolha num ADR. *Conceito:* por que "zero urgências erradas" não pode ser só um peso na média? Caça ranking público no lugar dos casos dele e medida de uma rodada só.
- `limites-do-provedor`: ele faz a conta do pior minuto nas três contagens. Caça quem só olha pedidos por minuto.

## Caso real

**Cursor, junho e julho de 2025.** O plano Pro, de US$ 20 por mês, dava 500 pedidos. Passou a dar US$ 20 de uso, contado a preço de API. A empresa explicou que os pedidos mais difíceis custam uma ordem de grandeza a mais que os simples, e contar pedidos não descrevia mais o custo. A mudança pegou gente de surpresa, com cobrança inesperada. Em 4 de julho, Michael Truell, presidente da empresa, publicou um pedido de desculpas, reconheceu que "uso ilimitado" não tinha ficado claro e ofereceu devolver as cobranças inesperadas desde 16 de junho.

Conte depois de `contas-de-custo`. A média escondia dois públicos, como a conta das mil chamadas esconde. Pergunte: o plano dele promete "conversas" ou "mensagens"? O que acontece com a margem se elas ficarem dez vezes mais longas? E como avisaria, antes, quem já paga?

## Laboratório

Opcional, de 30 a 40 minutos, no computador. Na pasta `oficina-arquitetura`: `node ../arquitetura/oficina-kit/kit.mjs preparar 7.7`, e siga o `LEIA.md` de `labs/7.7`. Ele escreve a regra **antes**, roda `node rodar.mjs`, conserta a conta, o prompt e a escolha, e preenche `decisao.md`.

Esperado, na linha do médio com cache: primeiro `0.157`, que é mentira da conta; consertada a conta, `2.037`, mais caro que sem cache; consertado o prompt, perto de `0.36` com três rodadas. Com três rodadas aparece também **1 crítico errado** no mini.

Se `lidos` continuar em zero, ainda há algo que muda dentro de `system`. Se a escolha continuar no mini, a regra dele olha a média. Se a conferência não achar o custo em `decisao.md`, rode `rodar.mjs` de novo e copie da linha com cache. No fim, `conferir 7.7`.

Os três modelos, os preços e os erros são inventados. Ele leva para casa o método, e nenhuma conclusão sobre modelo nenhum.

## Para fixar

No fim, ele deveria conseguir dizer, sem olhar:

- O custo tem quatro parcelas, e o pensamento do modelo entra na saída.
- O que nunca muda vem primeiro. Se o cache só escreve, estou pagando a mais.
- Primeiro o corte, escrito antes; depois o mais barato entre os que passaram.
- Decide o meu eval, com três rodadas, e não o ranking.
- No meu sistema, mil chamadas do recurso ___ custam US$ ___.

Próxima: Q7, Quiz do módulo 7.
