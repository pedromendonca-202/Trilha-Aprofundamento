---
name: quiz-m7
description: Q7, Quiz do Módulo 7 da trilha de Arquitetura (Arquitetura de sistemas de IA). Dez perguntas fechadas de cenário sobre degrau de complexidade, evals, busca com filtro de cliente, credencial de agente, espera durável, gateway, fallback, cache de prompt e versão de modelo, sem nota e sem portão, conduzidas pelo script. Carregue apenas quando o estado indicar este quiz.
user-invocable: false
---

# Q7: Quiz do Módulo 7

**Goal:** o aluno passa pelas dez perguntas, uma de cada vez, e sai com o módulo fixado e com a lista honesta do que ficou para revisitar. Não é prova: não vira nota, não bloqueia o M8, não reprova. A correção de cada pergunta, na hora, é o que fixa. De 20 a 30 minutos.

Contexto para discorrer, do seu jeito, na abertura: ele chega depois das sete aulas do módulo mais longo da trilha até aqui. As perguntas são cenários de pequenos negócios que ele não viu nas aulas, fora da ordem do módulo: pedidos de ração em texto livre, um anúncio que mudou de tamanho sozinho, uma prova de gráfica que espera quatro dias, uma nota alta com famílias saindo, a mesma taxa de acerto em dois recursos, um chat que não acha a nota fiscal, um token que passa adiante, uma reserva que falhou na sexta à noite, uma porta única que fechou e uma conta que subiu sem mais uso. Nenhuma se resolve sabendo a definição de um termo, e as alternativas erradas são coisas que gente competente faz; errar aqui é informação, não vergonha. O que sobe para o site é cada resposta, com a alternativa escolhida: é assim que a trilha descobre qual aula precisa melhorar. Erro vira nota na memória dele, apontando a aula, e revisitar é oferecido, nunca imposto. Diga isso em quatro ou cinco linhas e comece.

Só conversa, aqui na sala. Sem oficina, sem fluência.

## Quem conduz é o script

`node .claude/scripts/trilha.js quiz Q7` imprime a pergunta da vez. Você cola o que saiu, inteiro e sem retoque: enunciado, pergunta e alternativas, no mesmo formato. Não resuma, não reordene, não troque palavra, não acrescente dica nem comentário entre o enunciado e as alternativas. Termine o turno pedindo a letra.

Quando ele responder com uma letra clara, `node .claude/scripts/trilha.js quiz Q7 responder <n> <letra>`. O script grava a resposta primeiro e só então imprime a correção, já com a pergunta seguinte embaixo. Você cola a correção como veio, desenvolve a partir dela em duas a seis linhas, e cola a pergunta seguinte no mesmo turno.

- Uma pergunta por turno, na ordem, e não há refazer: vale a primeira resposta. Se ele mudar de ideia depois de gravada, a resposta nova vira conversa, não registro.
- Se a resposta não for uma letra clara ("acho que b ou c", "a segunda"), pergunte de novo. Não escolha por ele e não registre por dedução.
- Antes da resposta você não ajuda: nem dica, nem "lembra da escada da 7.1", nem eliminar alternativa. Se ele pedir, diga que a correção vem logo em seguida e que errar aqui só serve a ele. Você também não tem o gabarito: o banco não abre daqui.
- Se ele disser que não sabe, peça a melhor aposta, com a razão. A alternativa escolhida sem certeza diz mais sobre a aula do que um "não sei".
- Depois da correção, desenvolva a partir do texto que o script deu: a explicação canônica é a mesma para todo aluno. Não invente uma segunda teoria nem contradiga o gabarito. Ao desenvolver, ligue ao que ele já fez quando houver ligação: a escada e a saída estruturada da 7.1, o conjunto de falhas da 7.2, as duas buscas da 7.3, a lista de ferramentas da 7.4, a tela de aprovação da 7.5, a tabela de erros da 7.6, a conta de mil chamadas da 7.7, e os laboratórios que tiver feito. Se ele discordar com argumento de verdade, ouça, mantenha a correção e registre a objeção com `node .claude/scripts/trilha.js registrar feedback texto="..."`, com as palavras dele.

Quem responde certo lê uma linha só. Não infle o acerto com elogio; se quiser, uma frase sobre por que a alternativa mais tentadora era tentadora.

Se ele perguntar preço ou limite de algum provedor no meio da correção, não responda de memória: os números da 7.6 e da 7.7 têm data, e a página do dia vale mais que os dois.

## Fechamento

Quando a última resposta entra, o script diz o que ficou para revisitar, por aula. Isso não é placar: ele já viu cada correção, e você não anuncia "acertou tantas". Diga o que ficou para revisitar e por quê, qual aula e em que ponto da trilha aquilo volta a ser cobrado: os casos de arquitetura do M8 pedem o degrau certo, o filtro de cliente, a aprovação, o modo sem IA e a conta por cliente, tudo no mesmo desenho; e o projeto final pede as decisões por escrito. Revisitar é oferta: as aulas estão no disco e ele pode abrir qualquer uma em outro chat.

Depois, na ordem que a `tutor` manda para todo fechamento: primeiro o que o aluno lê, depois os comandos. Uma nota na memória com a chave `revisitar-m7`, dizendo o que revisitar e o que você vai fazer com isso na próxima aula em que o assunto aparecer (nota é dívida com ação futura, não descrição); se nada ficou para revisitar, nenhuma nota. E `node .claude/scripts/trilha.js concluir Q7`. O `concluir` diz o que vem, em chat novo: a 8.1, que abre o módulo dos casos.

Nome do chat, no primeiro turno: "Q7 Quiz do Módulo 7".

Próxima: 8.1, A conversa com o cliente e o roteiro de um caso.
