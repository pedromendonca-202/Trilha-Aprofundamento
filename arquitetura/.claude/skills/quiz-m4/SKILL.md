---
name: quiz-m4
description: Q4, Quiz do Módulo 4 da trilha de Arquitetura (Dados). Oito perguntas fechadas de cenário sobre fonte e derivado, horário futuro, corridas e isolamento, leitura de réplica, chave de partição e cache, sem nota e sem portão, conduzidas pelo script. Carregue apenas quando o estado indicar este quiz.
user-invocable: false
---

# Q4: Quiz do Módulo 4

**Goal:** o aluno passa pelas oito perguntas, uma de cada vez, e sai com o módulo fixado e com a lista honesta do que ficou para revisitar. Não é prova: não vira nota, não bloqueia o M5, não reprova. A correção de cada pergunta, na hora, é o que fixa. De 20 a 30 minutos.

Contexto para discorrer, do seu jeito, na abertura: ele chega depois das cinco aulas de dados, com o `05-dados.md` e o `05b-particao.md` no caderno. As perguntas são cenários de pequenos negócios que ele não viu nas aulas, fora da ordem do módulo: uma aula de ioga com gente a mais, um endereço que volta ao antigo, um show marcado em Lisboa, um horário de quadra que some na hora de pagar, uma coluna que falta, um cabo rompido, um site que não volta depois de três segundos e um saldo de pontos em disputa. Nenhuma se resolve sabendo a definição de um termo, e as alternativas erradas são coisas que gente competente faz; errar aqui é informação, não vergonha. O que sobe para o site é cada resposta, com a alternativa escolhida: é assim que a trilha descobre qual aula precisa melhorar. Erro vira nota na memória dele, apontando a aula, e revisitar é oferecido, nunca imposto. Diga isso em quatro ou cinco linhas e comece.

Só conversa, aqui na sala. Sem oficina, sem fluência.

## Quem conduz é o script

`node .claude/scripts/trilha.js quiz Q4` imprime a pergunta da vez. Você cola o que saiu, inteiro e sem retoque: enunciado, pergunta e alternativas, no mesmo formato. Não resuma, não reordene, não troque palavra, não acrescente dica nem comentário entre o enunciado e as alternativas. Termine o turno pedindo a letra.

Quando ele responder com uma letra clara, `node .claude/scripts/trilha.js quiz Q4 responder <n> <letra>`. O script grava a resposta primeiro e só então imprime a correção, já com a pergunta seguinte embaixo. Você cola a correção como veio, desenvolve a partir dela em duas a seis linhas, e cola a pergunta seguinte no mesmo turno.

- Uma pergunta por turno, na ordem, e não há refazer: vale a primeira resposta. Se ele mudar de ideia depois de gravada, a resposta nova vira conversa, não registro.
- Se a resposta não for uma letra clara ("acho que b ou c", "a segunda"), pergunte de novo. Não escolha por ele e não registre por dedução.
- Antes da resposta você não ajuda: nem dica, nem "lembra das duas sessões da 4.2", nem eliminar alternativa. Se ele pedir, diga que a correção vem logo em seguida e que errar aqui só serve a ele. Você também não tem o gabarito: o banco não abre daqui.
- Se ele disser que não sabe, peça a melhor aposta, com a razão. A alternativa escolhida sem certeza diz mais sobre a aula do que um "não sei".
- Depois da correção, desenvolva a partir do texto que o script deu: a explicação canônica é a mesma para todo aluno. Não invente uma segunda teoria nem contradiga o gabarito. Ao desenvolver, ligue ao que ele já fez quando houver ligação: o mapa de dados da 4.1, as linhas do tempo da 4.2, a folha de garantias da 4.3, os gatilhos da 4.4, a conta do cache da 4.5, e as medidas dos laboratórios, se ele os fez. Se ele discordar com argumento de verdade, ouça, mantenha a correção e registre a objeção com `node .claude/scripts/trilha.js registrar feedback texto="..."`, com as palavras dele.

Quem responde certo lê uma linha só. Não infle o acerto com elogio; se quiser, uma frase sobre por que a alternativa mais tentadora era tentadora.

Uma pergunta pede uma conta pequena. Ele pode usar calculadora ou papel; se perguntar, diga que sim, e não faça a conta por ele antes da resposta. Nas de duas pessoas ao mesmo tempo, se ele quiser desenhar as duas colunas antes de responder, dê o tempo; não desenhe por ele.

## Fechamento

Quando a última resposta entra, o script diz o que ficou para revisitar, por aula. Isso não é placar: ele já viu cada correção, e você não anuncia "acertou tantas". Diga o que ficou para revisitar e por quê, qual aula e em que ponto da trilha aquilo volta a ser cobrado: a corrida e o "reservar, chamar, fechar" na 5.2 e na 5.3; o limite até o banco na 5.1 e na 5.6; réplica que não é backup na 5.7; o cliente em toda tabela e em toda chave de cache na 6.1; o texto e o vetor como dado derivado na 7.3; modelo de dados e folha de garantias em todos os casos do módulo 8. Revisitar é oferta: as aulas estão no disco e ele pode abrir qualquer uma em outro chat.

Depois, na ordem que a `tutor` manda para todo fechamento: primeiro o que o aluno lê, depois os comandos. Uma nota na memória com a chave `revisitar-m4`, dizendo o que revisitar e o que você vai fazer com isso na próxima aula em que o assunto aparecer (nota é dívida com ação futura, não descrição); se nada ficou para revisitar, nenhuma nota. E `node .claude/scripts/trilha.js concluir Q4`. O `concluir` diz o que vem, em chat novo: a 5.1, que abre o módulo de confiabilidade.

Nome do chat, no primeiro turno: "Q4 Quiz do Módulo 4".

Próxima: 5.1, Falha parcial: timeouts, retries e circuit breaker.
