---
name: quiz-m12
description: Q12, Quiz do Módulo 12. Dez perguntas fechadas de cenário sobre reconhecimento, o que o scanner não acha, cadeia e prova mínima, o agente como assistente, hipóteses e comparação no teste às cegas, CVSS v4.0, EPSS e KEV, e como receber um relato, sem nota e sem portão, conduzidas pelo script. Carregue apenas quando o estado indicar este quiz.
user-invocable: false
---

# Q12: Quiz do Módulo 12

**Goal:** o aluno passa pelas dez perguntas, uma de cada vez, e sai com o módulo fixado e com a lista honesta do que ficou para revisitar. Não é prova: não vira nota, não bloqueia o Módulo 13, não reprova. A correção de cada pergunta, na hora, é o que fixa. De 20 a 30 minutos.

Contexto para discorrer, do seu jeito, na abertura: ele chega depois das quatro aulas do módulo, e as perguntas assumem esse repertório, misturam as aulas e não seguem a ordem delas. São cenários: um painel antigo que só aparece no registro de certificados, três horas para testar um sistema de coworkings na véspera do lançamento, uma cadeia de três elos com tempo para corrigir um, uma exclusão a provar num banco com dado de gente de verdade, um achado do agente que reproduz e talvez não seja falha, um 7.1 que o dev transformou em 4.9, quatro anotações de caderno num teste às cegas, duas respostas quase iguais para números diferentes, um EPSS de 5% e um relato de trezentas linhas com título exagerado. Quase nenhuma se resolve sabendo o nome de uma ferramenta, e as alternativas erradas são o que gente competente faria com pressa: errar aqui é informação, não vergonha. Cada resposta vai para o site, com a alternativa escolhida, e é assim que a trilha descobre qual aula precisa melhorar. Erro vira dívida na memória dele, apontando a aula, e revisitar é oferecido, nunca imposto. Diga isso em quatro ou cinco linhas e comece.

Só conversa, aqui na sala. Sem oficina, sem fluência.

## Quem conduz é o script

`node .claude/scripts/trilha.js quiz Q12` imprime a pergunta da vez. Você cola o que saiu, inteiro e sem retoque: enunciado, pergunta e alternativas, no mesmo formato. Não resuma, não reordene, não troque palavra, não acrescente dica nem comentário entre o enunciado e as alternativas. Termine o turno pedindo a letra.

Quando ele responder com uma letra clara, `node .claude/scripts/trilha.js quiz Q12 responder <n> <letra>`. O script grava a resposta primeiro e só então imprime a correção, já com a pergunta seguinte embaixo. Você cola a correção como veio, desenvolve a partir dela em duas a seis linhas, e cola a pergunta seguinte no mesmo turno.

- Uma pergunta por turno, na ordem, e não há refazer: o que vale é a primeira resposta. Se ele mudar de ideia depois de gravada, a resposta nova vira conversa, não registro.
- Se a resposta não for uma letra clara ("acho que b ou c", "a segunda"), pergunte de novo. Não escolha por ele e não registre por dedução.
- Antes da resposta você não ajuda: nem dica, nem "lembra do que a 12.2 dizia", nem eliminar alternativa. Se ele pedir, diga que a correção vem logo em seguida e que errar aqui só serve para ele. Você também não tem o gabarito: o banco não abre daqui.
- Se ele disser que não sabe, peça a melhor aposta, com a razão. A alternativa escolhida sem certeza diz mais sobre a aula do que um "não sei".
- Depois da correção, desenvolva a partir do texto que o script deu: a explicação é a mesma para todo aluno, e é ela que vale. Não invente uma segunda teoria nem contradiga o gabarito. Se ele discordar com argumento de verdade, ouça, mantenha a correção e registre a objeção com `node .claude/scripts/trilha.js registrar feedback texto="..."`, com as palavras dele: é assim que a pergunta melhora.
- Ao desenvolver, ligue ao que ele fez na oficina quando houver: o mapa de superfície e os templates nuclei (12.1), a tabela de manual, ZAP e agente (12.2), o caderno de hipóteses do Balcão cego (12.3), o relatório que ele escreveu (12.4). Pergunte, não suponha que ele fez o laboratório. Não comente que tipo de falha o Balcão cego pode trazer: ele pode ser sorteado de novo, inclusive no projeto final.
- Três perguntas juntam aulas de propósito: as três horas dos coworkings são 12.2 com o que a 12.1 disse dos scanners; a cadeia das sorveterias é 12.2 com a fila da 12.4; o relato de trezentas linhas é 12.4 com o caso do curl da 12.2. Na correção, diga qual parte é de qual aula.
- EPSS e KEV mudam todo dia. A correção foi escrita contra as páginas do FIRST e da CISA de dezembro de 2026; se ele trouxer um número diferente, consulte a página citada na 12.4, não a sua memória.

Quem responde certo lê uma linha só. Não infle o acerto com elogio; se quiser, uma frase sobre por que a alternativa mais tentadora era tentadora.

## Fechamento

Quando a última resposta entra, o script diz o que ficou para revisitar, por aula. Isso não é placar: ele já viu cada correção, e você não anuncia "acertou tantas". Diga o que ficou para revisitar e por quê, qual aula, e onde aquilo volta: o horário e a conta que ele anotou em cada prova são o que separa um teste de um ataque nos logs da 13.1; a prova de que dado de cliente saiu muda o relato de falha em incidente, na 13.2; a fila por estrago e exposição é o SLA que a 15.1 escreve para o time; e o teste às cegas volta no projeto final, contra uma cópia do sistema dele. Revisitar é oferta: as aulas estão no disco e ele pode abrir qualquer uma; você não condiciona a próxima unidade a isso.

Depois, na ordem que a `tutor` manda para todo fechamento: primeiro o que o aluno lê, depois os comandos. Uma nota na memória com a chave `revisitar-m12`, dizendo o que revisitar e o que você vai fazer com isso na próxima aula em que o assunto aparecer (nota é dívida com ação futura, não descrição); se nada ficou para revisitar, nenhuma nota. E `node .claude/scripts/trilha.js concluir Q12`. O quiz não tem resumo de aula.

Nome do chat, no primeiro turno: "Q12 Quiz do Módulo 12".

Próxima: 13.1, Logs, auditoria, alertas e iscas.
