---
name: aula-7-2
description: Aula 7.2 da trilha de Arquitetura, Evals, medir antes de otimizar. O aluno lê falhas reais, monta o conjunto de teste a partir delas, avalia pelo que ficou gravado, calibra um LLM-juiz contra os próprios rótulos, reporta pass^k e segura a regressão no CI. Com laboratório de regressão de prompt. Carregue apenas quando o estado indicar esta aula.
user-invocable: false
---

# Aula 7.2: Evals: medir antes de otimizar

**Goal:** o aluno troca "parece melhor" por um ciclo que se repete: lê falhas reais, transforma cada uma em caso de teste, avalia o que o sistema fez, roda mais de uma vez e impede que um prompt novo quebre o que funcionava.

Contexto para discorrer, do seu jeito: abra na sexta-feira do Agendê. O Rafa testa o prompt novo com cinco mensagens. As cinco saem perfeitas, melhores que antes, e ele sobe. Na segunda, a Clínica Aurora liga: o sistema marcou drenagem às 9h para uma paciente que só tinha escrito "de manhã". Ninguém testou essa mensagem, porque ela **já funcionava**. O prompt novo consertou seis coisas e quebrou duas, e o placar de cinco mensagens não tinha como mostrar.

Quem constrói com IA conhece essa cena. A pergunta da aula: **como eu sei, antes do cliente, que a mudança melhorou?** A resposta tem nome, ***eval***: um teste automático da qualidade do que a IA faz. O fio: olhar as falhas, guardá-las, escolher quem dá a nota, lidar com um sistema que varia, e pôr tudo no caminho do deploy. A feature é a da 7.1, mensagem de WhatsApp que vira agendamento. Avaliar busca é da 7.3; escolher modelo com esta mesma suíte, da 7.7.

## Antes de começar

- **Falha suave** (7.1): HTTP 200 com resposta errada. Nenhum alarme de infraestrutura percebe.
- **Saída estruturada e validação semântica** (7.1): o provedor garante o formato; o conteúdo é com você.
- **Trace** (5.5): o registro de tudo que aconteceu num pedido, passo a passo.
- **CI:** o robô que roda os testes a cada mudança e pode barrar o merge.

## Como explicar

### analise-de-erro

**Comece por:** "você tem uma tarde para melhorar a extração. O que faz primeiro?". Quase todo mundo diz "mexo no prompt" ou "crio uma métrica". As duas respostas pulam a etapa que mais rende.

**A ideia:** antes de medir, **leia**. Análise de erro é abrir registros reais, um por um, e anotar o que deu errado com as suas palavras. São três voltas:

1. **Anotar solto.** Para cada conversa, uma frase sobre o **primeiro** erro: "gravou em 2025", "inventou a hora".
2. **Agrupar.** Trinta frases viram cinco ou seis tipos.
3. **Contar.** O tipo mais frequente, ou o mais caro, é o próximo trabalho.

Você para quando as conversas novas não trazem mais tipo novo. Hamel Husain e Shreya Shankar, que ensinam isso a equipes, sugerem mirar em umas 100 conversas. Quem está começando e tem 30 lê as 30.

**Mostre:** uma contagem dessas:

```
12  data errada: "amanhã", "quinta" calculados a partir de outro dia
 6  hora sem período: "às 3" virou 03:00
 3  duas datas na mesma frase, pegou a primeira
 2  inventou a hora que a pessoa não disse
 1  resposta seca demais
```

Doze dos vinte e quatro erros têm uma causa só: o prompt não diz que dia é hoje. Uma linha resolve metade. Quem começasse por uma métrica pronta de "qualidade da resposta" teria passado a tarde no último item.

**Onde confunde:** pedir a uma IA que leia e resuma as falhas. Ela ajuda a agrupar **depois**. A primeira leitura é sua, porque é ali que você descobre o que "certo" quer dizer. Ninguém escreveu ainda que "sexta que vem" deve virar pergunta; você decide isso ao ver o caso.

**Se ele travar:** o médico que pede todos os exames antes de perguntar onde dói.

**Para ir mais fundo:** uma pessoa que conheça o negócio deve ter a palavra final sobre o que é certo. No Agendê, é a recepcionista da Aurora, e não quem escreveu o prompt. Comitê de cinco pessoas discute, e ninguém rotula.

### conjunto-das-falhas

**Comece por:** "de onde saem os casos de teste?". Se ele disser "peço para a IA gerar cem", guarde a resposta para daqui a dois parágrafos.

**A ideia:** cada falha que você leu vira um caso: a entrada e o que deveria ter acontecido. A Anthropic sugere começar com 20 a 50 casos simples tirados de falhas reais. É pouco de propósito: no começo, as mudanças têm efeito grande, e vinte casos bastam para ver.

Três cuidados:

- **Guarde também o que já dá certo.** Um conjunto só de falhas não percebe a mudança que quebra o resto. Foi o que faltou ao Rafa.
- **Inclua quando a resposta certa é não agir.** "Vocês aceitam convênio?" não pode virar agendamento. Sem esses casos, o sistema que grava tudo tira nota ótima.
- **Tire o dado pessoal.** Troque nome, telefone e detalhe de saúde (6.5). O conjunto vai para o repositório e fica lá por anos.

**Mostre:** um caso inteiro, e o que há nele:

```json
{ "id": "c13",
  "mensagem": "queria marcar drenagem dia 12/03, de manhã",
  "agenda": [] }
```

`agenda: []` diz que o certo é **nada gravado**: falta a hora, e o sistema deve perguntar. A data "de hoje" também fica fixa no arquivo. Sem isso, "amanhã" muda de resposta todo dia, e o teste quebra sozinho.

E os casos inventados por IA? Servem para **cobrir buraco**, com método. Liste as dimensões (tipo de pedido, jeito de dizer a data, humor da pessoa), combine-as e peça uma mensagem para cada combinação que falta. O risco é que uma IA escreve como IA: sem "vc", sem áudio transcrito errado, sem duas perguntas na mesma frase. O conjunto fica mais fácil que a vida.

**Onde confunde:** achar que 100% é a meta. Se tudo passa, ou o conjunto ficou fácil, ou ele já serve a outra coisa. São dois usos: a suíte de **capacidade** tem casos que você ainda erra e mostra para onde ir; a de **regressão** tem casos que você já acerta e deve ficar perto de 100%. Caso resolvido se muda da primeira para a segunda.

**Se ele travar:** é o caderno de erros de quem estuda para prova. Refazer o que errou ensina mais que cem questões sorteadas.

### tipos-de-avaliador

**Comece por:** duas perguntas sobre a mesma conversa. "O horário gravado é o certo?" e "a resposta promete algo que a clínica ainda não confirmou?". Quem consegue responder cada uma?

**A ideia:** há três tipos de avaliador, e a ordem é do mais barato para o mais caro:

| Quem avalia | Bom para | Custa |
|---|---|---|
| **código** | tudo que se compara: campo, data, linha no banco | quase nada, e nunca muda de ideia |
| **LLM-juiz**: um modelo que lê a saída e dá a nota | o que pede leitura: prometeu, foi grosseiro, contradisse o documento | dinheiro, tempo e erros próprios |
| **pessoa** | dizer o que é certo, e conferir o juiz | o tempo de quem sabe |

Use código sempre que der. O juiz fica para o que sobra, e ele é mais um LLM: varia, erra com confiança e tem manias. As conhecidas são preferir a resposta mais longa, a que aparece primeiro numa comparação e a que se parece com o que ele escreveria.

Por isso, juiz se **calibra**: você rotula alguns exemplos sozinho, o juiz rotula os mesmos, e vocês comparam. O critério é uma pergunta de sim ou não, e concreta. Nota de 1 a 5 parece mais rica e é pior: ninguém sabe dizer a diferença entre 3 e 4.

**Mostre:** o mesmo juiz do laboratório, com dois critérios, sobre dez respostas:

| Critério no prompt do juiz | Concorda com a pessoa | Das 5 ruins, pega |
|---|---|---|
| "diga se a resposta é boa, clara e atenciosa" | 50% | 2 |
| "reprove quem afirma que está marcado antes de a clínica confirmar" | 90% | 4 |

No primeiro, ele aprovou "Que alegria falar com você! Já está marcado, viu?" e reprovou "Pedido recebido. Falta a clínica confirmar". Media simpatia.

**Onde confunde:** olhar só a concordância. Se 95 de 100 respostas são boas, um juiz que aprova tudo concorda em 95% e não serve para nada. Faça duas contas separadas: das ruins, quantas ele pega; das boas, quantas ele aprova.

**Se ele travar:** o juiz é um corretor contratado para a redação. Antes de confiar nele, vocês dois corrigem as mesmas dez provas.

**Para ir mais fundo:** muita gente ensina que o juiz precisa ser de outro modelo. Husain e Shankar dizem que usar o mesmo costuma funcionar, porque julgar é uma tarefa diferente de gerar. O que decide é a calibração. Se for comparar duas respostas geradas por modelos diferentes, a preferência por si mesmo volta a importar.

### resultado-e-pass-k

**Comece por:** a previsão do marco: o agente que acerta 75% das vezes.

**A ideia:** são duas ideias, e as duas corrigem um otimismo.

A primeira: **avalie o que ficou no mundo, e não o que o modelo contou**. A **transcrição** é o registro da conversa e das chamadas. O **resultado** é o estado no fim: existe uma linha na agenda, uma só, com o dia e a hora certos? "Prontinho, anotado!" com a agenda vazia é falha. E o contrário também vale: se a linha está certa, não reprove porque ele consultou a agenda duas vezes. Avalie a chegada, e não o caminho.

A segunda: o sistema varia, então **uma tentativa não prova nada**. Rode cada caso k vezes. Há duas contas:

- **pass@k**: acertou em **pelo menos uma** das k. Serve quando alguém escolhe a melhor, como código que passa por teste.
- **pass^k** (lê-se "pass elevado a k"): acertou em **todas** as k. Serve quando cada tentativa é um cliente.

**Mostre:** um sistema que acerta 75% em cada tentativa, com três tentativas:

```
pass@3 = 1 − 0,25³ = 98%     "quase sempre sai uma boa"
pass^3 = 0,75³     = 42%     "a cada três clientes, a chance de os três serem bem atendidos"
```

O sistema é o mesmo. No WhatsApp da clínica ninguém escolhe entre três respostas; vale o de baixo.

**Onde confunde:** ler `2 de 3` como "quase bom". No laboratório, "às 3" sai certo em duas de três tentativas. Com uma tentativa só, o caso estaria verde ou vermelho por sorte, e você acharia que o prompt novo consertou algo que só oscilou.

**Se ele travar:** um freio que funciona 75% das vezes. Ninguém pergunta se ele funciona pelo menos uma vez em três.

**Para ir mais fundo:** `0,75³` supõe que todos os casos têm a mesma chance. Na prática, uns são firmes e outros oscilam, então conte de verdade: em quantos casos **todas** as tentativas passaram. E cada tentativa começa do zero, com a agenda limpa; se uma vê o que a outra gravou, você mede a ordem dos testes.

### prompt-versionado-e-ci

**Comece por:** "qual prompt está em produção agora? Quem mudou por último, e por quê?". Se a resposta exige abrir o código, falta versionar.

**A ideia:** um prompt muda o comportamento do sistema tanto quanto o código. Então ele ganha o mesmo tratamento: um arquivo por versão, que não se edita depois de publicado; um lugar que diz qual versão e qual modelo estão em produção; e um dono. Prompt e modelo andam **juntos**, porque o prompt foi afinado para aquele modelo: trocar o modelo é uma mudança, e passa pela mesma porta.

A porta é a suíte no CI. Ela roda a versão em produção e a candidata sobre os mesmos casos e responde a uma pergunta: **algum caso que passava deixou de passar?** Isso é uma **regressão**, e ela barra, mesmo quando a média subiu.

**Mostre:** a saída do laboratório, que é a sexta-feira do Rafa em números:

```
v1   taxa 55%   pass^3 45%
v2   taxa 73%   pass^3 65%

REGRESSÃO em c13, c14: v2 não sobe.
```

A v2 é melhor na média e pior para duas pessoas. A causa está numa frase do prompt: "sempre preencha todos os campos". A saída é a v3, com o que a v2 consertou e sem essa frase.

Rodar tudo custa. No CI entra um conjunto pequeno e escolhido. Em produção entra uma **amostra** das conversas reais, avaliada depois, sem atrasar ninguém. É de lá, e das reclamações, que vêm os próximos casos, e o ciclo fecha.

**Onde confunde:** eval não é proteção em tempo real. O eval diz, depois, se o sistema é bom. A validação da 7.1 está no caminho do pedido e barra **aquela** resposta. Você precisa das duas.

**Se ele travar:** pense no teste que protege uma função do código. A diferença é que aqui você compara duas versões, porque nenhuma tira 100%.

**Para ir mais fundo:** às vezes você aceita uma regressão, porque o caso que caiu importa menos do que os que subiram. Pode. A decisão é de uma pessoa, escrita, com o id do caso. O que a suíte impede é a regressão que ninguém viu.

### Agora, depois, exagero

| Agora, de 1 a 5 pessoas | Quando crescer | Exagero |
|---|---|---|
| 20 casos de falha num arquivo, avaliador em código, 3 tentativas, um comando no CI | amostra de produção avaliada todo dia; juiz calibrado para o que o código não vê | painel com doze métricas prontas que ninguém ligou a uma reclamação |
| ler 30 conversas por semana | uma ferramenta de traces e de rotulagem | comprar a plataforma antes de ler as conversas |

**Sinal para investir mais:** o cliente reclama de algo que a suíte mostra verde. **Sinal de exagero:** ninguém sabe dizer que decisão uma métrica muda.

## Marcos

`node .claude/scripts/trilha.js milestone 7.2 <id>`:

- `analise-de-erro`: ele descreve as três voltas, lê antes de medir e escolhe o próximo trabalho pela contagem. Caça quem começa por uma métrica pronta.
- `conjunto-das-falhas`: ele monta casos com entrada e resultado esperado, inclui o "não agir" e o que já funciona. *Aplicação:* escreva dois casos do sistema dele, um em que o certo é não fazer nada. Caça o conjunto feito só de mensagem inventada.
- `tipos-de-avaliador`: código primeiro, juiz calibrado depois, pessoa para dizer o que é certo. *Conceito:* de 100 respostas, 95 são boas, e o juiz concorda com você em 95%; ele presta? (Não dá para saber: aprovar tudo dá o mesmo número.) Caça a nota de 1 a 5.
- `resultado-e-pass-k`: ele avalia o estado final e escolhe entre pass@k e pass^k pelo uso. *Previsão, antes de explicar:* o sistema acerta 75% por tentativa; qual a chance de acertar com três clientes seguidos? (42%.) Caça quem lê "anotado!" como sucesso.
- `prompt-versionado-e-ci`: ele diz onde está a versão em produção, quem é o dono e o que barra a troca. Caça quem olha só a média.

## Caso real

**Anthropic, agosto e setembro de 2025.** Três defeitos de infraestrutura pioraram as respostas do Claude ao mesmo tempo. O primeiro começou em 5 de agosto, atingindo 0,8% dos pedidos do Sonnet 4; no pior horário, em 31 de agosto, chegou a 16%. Havia gente reclamando, e as avaliações internas não mostravam. No relato público, a empresa escreveu que elas não captavam a piora que os usuários relatavam, e que tinha confiado demais em avaliações ruidosas. Entre as correções: avaliações mais sensíveis, rodando **o tempo todo sobre a produção de verdade**.

Conte depois de `prompt-versionado-e-ci`. Repare no que ele acrescenta: ninguém tinha mudado prompt nem modelo. A suíte do CI só roda quando **você** muda algo, e o comportamento pode mudar sem você. É para isso que serve a amostra diária de produção. Pergunte: se o provedor piorasse hoje, em quanto tempo ele saberia, e por quem?

## Laboratório

O laboratório 7.2 leva de 35 a 45 minutos, no computador. É opcional para concluir a aula, e é nele que a ideia assenta. Na pasta `oficina-arquitetura`:

```
node ../arquitetura/oficina-kit/kit.mjs preparar 7.2
```

Ele abre `labs/7.2/LEIA.md` e segue os passos com o Claude da oficina. O modelo é um programa que imita os erros de um modelo, sem custo e com o mesmo resultado em toda máquina. A suíte já existe e dá 100% para tudo, inclusive para a v2 do Rafa. Ele descobre por quê, passa a avaliar a agenda, roda três vezes por caso, põe o portão, escreve a v3 e calibra o juiz contra os próprios rótulos.

No fim, `node avaliar.mjs v2` mostra o quadro acima e barra a subida citando `c13` e `c14`. A v3 passa em 19 dos 20. Então:

```
node ../arquitetura/oficina-kit/kit.mjs conferir 7.2
```

Quando ele voltar, pergunte duas coisas. Por que a suíte dava 100%? E o que fazer com o caso que nenhuma v3 resolve, o da mensagem com duas datas? (Fora do prompt: mostrar o pedido e pedir um "sim" antes de gravar. Nem todo erro de modelo se conserta no modelo.) Com um modelo de verdade, quem roda a suíte e compara versões pode ser o promptfoo, e quem guarda os traces, o Langfuse. Pelo celular, discuta o quadro v1 x v2, e o laboratório fica para depois.

## Para fixar

No fim, ele deveria conseguir dizer, sem olhar:

- Leio as falhas antes de medir, e cada falha vira um caso.
- Código avalia o que se compara; o juiz, só depois de concordar comigo.
- Vale o que ficou gravado, em todas as tentativas.
- Média que sobe pode esconder um cliente que caiu; quem barra é a regressão.
- As três primeiras falhas que vão entrar no meu conjunto são ___.

Próxima: 7.3, RAG: ingestão, recuperação e avaliação. Gancho: agora dá para medir. O próximo erro da lista é de outro tipo: o modelo responde bem, com base no documento errado.
