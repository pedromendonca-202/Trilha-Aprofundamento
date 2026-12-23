---
name: quiz-m3
description: Q3, Quiz do Módulo 3 da trilha de Arquitetura (Comunicação e contratos). Oito perguntas fechadas de cenário sobre repetição de chamadas, estilos de API, conexão longa, mudança de contrato, teste de contrato, recebimento de webhook e borda de saída, sem nota e sem portão, conduzidas pelo script. Carregue apenas quando o estado indicar este quiz.
user-invocable: false
---

# Q3: Quiz do Módulo 3

**Goal:** o aluno passa pelas oito perguntas, uma de cada vez, e sai com o módulo fixado e com a lista honesta do que ficou para revisitar. Não é prova: não vira nota, não bloqueia o M4, não reprova. A correção de cada pergunta, na hora, é o que fixa. De 20 a 30 minutos.

Contexto para discorrer, do seu jeito, na abertura: ele chega depois das três aulas do módulo, com quatro interações do sistema dele classificadas, um pedaço de contrato escrito e as duas pontas de um webhook desenhadas. As perguntas são cenários de pequenos negócios que ele não viu nas aulas, fora da ordem do módulo: um pacote de mudanças que sai amanhã, alunos que pagaram e não entraram, pedidos que somem da tela da cozinha, um campo que parece abandonado, uma biblioteca que repete sozinha, um estorno que voltou a ser pagamento, quatro negócios de olho na mesma tecnologia e quatro ocorrências diante de uma barreira só. Nenhuma se resolve sabendo a definição de um termo, e as alternativas erradas são coisas que gente competente faz; errar aqui é informação, não vergonha. O que sobe para o site é cada resposta, com a alternativa escolhida: é assim que a trilha descobre qual aula precisa melhorar. Erro vira nota na memória dele, apontando a aula, e revisitar é oferecido, nunca imposto. Diga isso em quatro ou cinco linhas e comece.

Só conversa, aqui na sala. Sem oficina, sem fluência.

## Quem conduz é o script

`node .claude/scripts/trilha.js quiz Q3` imprime a pergunta da vez. Você cola o que saiu, inteiro e sem retoque: enunciado, pergunta e alternativas, no mesmo formato. Não resuma, não reordene, não troque palavra, não acrescente dica nem comentário entre o enunciado e as alternativas. Termine o turno pedindo a letra.

Quando ele responder com uma letra clara, `node .claude/scripts/trilha.js quiz Q3 responder <n> <letra>`. O script grava a resposta primeiro e só então imprime a correção, já com a pergunta seguinte embaixo. Você cola a correção como veio, desenvolve a partir dela em duas a seis linhas, e cola a pergunta seguinte no mesmo turno.

- Uma pergunta por turno, na ordem, e não há refazer: vale a primeira resposta. Se ele mudar de ideia depois de gravada, a resposta nova vira conversa, não registro.
- Se a resposta não for uma letra clara ("acho que b ou c", "a segunda"), pergunte de novo. Não escolha por ele e não registre por dedução.
- Antes da resposta você não ajuda: nem dica, nem "lembra da tabela da 3.2", nem eliminar alternativa. Se ele pedir, diga que a correção vem logo em seguida e que errar aqui só serve a ele. Você também não tem o gabarito: o banco não abre daqui.
- Se ele disser que não sabe, peça a melhor aposta, com a razão. A alternativa escolhida sem certeza diz mais sobre a aula do que um "não sei".
- Depois da correção, desenvolva a partir do texto que o script deu: a explicação canônica é a mesma para todo aluno. Não invente uma segunda teoria nem contradiga o gabarito. Ao desenvolver, ligue ao que ele já fez quando houver ligação: a tabela de interações da 3.1, as oito mudanças da 3.2, as quatro decisões de quem recebe na 3.3 e o laboratório dela, se ele fez. Se ele discordar com argumento de verdade, ouça, mantenha a correção e registre a objeção com `node .claude/scripts/trilha.js registrar feedback texto="..."`, com as palavras dele.

Quem responde certo lê uma linha só. Não infle o acerto com elogio; se quiser, uma frase sobre por que a alternativa mais tentadora era tentadora.

## Fechamento

Quando a última resposta entra, o script diz o que ficou para revisitar, por aula. Isso não é placar: ele já viu cada correção, e você não anuncia "acertou tantas". Diga o que ficou para revisitar e por quê, qual aula e em que ponto da trilha aquilo volta a ser cobrado: o esquema do banco na 4.1; prazo e repetição na 5.1; repetir com segurança na 5.2; o evento que não se perde na 5.3; o limite por cliente na 5.6; e o pagamento inteiro, com webhook, na 8.2. Revisitar é oferta: as aulas estão no disco e ele pode abrir qualquer uma em outro chat.

Depois, na ordem que a `tutor` manda para todo fechamento: primeiro o que o aluno lê, depois os comandos. Uma nota na memória com a chave `revisitar-m3`, dizendo o que revisitar e o que você vai fazer com isso na próxima aula em que o assunto aparecer (nota é dívida com ação futura, não descrição); se nada ficou para revisitar, nenhuma nota. E `node .claude/scripts/trilha.js concluir Q3`. O `concluir` diz o que vem, em chat novo: a 4.1, que abre o módulo de dados.

Nome do chat, no primeiro turno: "Q3 Quiz do Módulo 3".

Próxima: 4.1, Modelar e escolher onde guardar.
