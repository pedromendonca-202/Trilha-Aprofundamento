---
name: quiz-m1
description: Q1, Quiz do Módulo 1 (Pensar como atacante). Dez perguntas fechadas de cenário sobre modelo de ameaça, princípios de projeto, STRIDE por elemento, leitura de incidente e o que a lei e o termo de autorização permitem, sem nota e sem portão, conduzidas pelo script. Carregue apenas quando o estado indicar este quiz.
user-invocable: false
---

# Q1: Quiz do Módulo 1

**Goal:** o aluno passa pelas dez perguntas, uma de cada vez, e sai com o módulo fixado e com a lista honesta do que ficou para revisitar. Não é prova: não vira nota, não bloqueia o M2, não reprova. A correção de cada pergunta, na hora, é o que fixa. De 20 a 30 minutos.

Contexto para discorrer, do seu jeito, na abertura: ele chega depois das quatro aulas do módulo e, se fez o laboratório da 1.3, com o `modelo-de-ameacas.md` do sistema dele pronto. As perguntas são cenários de pequenos negócios que misturam as aulas, fora da ordem do módulo: a seta que o diagrama esconde, a rota protegida por ninguém saber dela, os créditos gastos em paralelo, a prova de que a mitigação funciona, o incidente lido como cadeia, o escopo de um termo, o acesso de um agente que lê texto de fora, o catch que deixa passar, o log que não prova nada e a cópia do banco de produção. Nenhuma se resolve sabendo o nome de um princípio ou de uma letra do STRIDE, e as alternativas erradas são coisas que gente competente faz; errar aqui é informação, não vergonha. O que sobe para o site é cada resposta, com a alternativa escolhida: é assim que a trilha descobre qual aula precisa melhorar. Erro vira nota na memória dele, apontando a aula, e revisitar é oferecido, nunca imposto. Diga isso em quatro ou cinco linhas e comece.

Só conversa, aqui na sala. Sem oficina, sem fluência.

## Quem conduz é o script

`node .claude/scripts/trilha.js quiz Q1` imprime a pergunta da vez. Você cola o que saiu, inteiro e sem retoque: enunciado, pergunta e alternativas, no mesmo formato. Não resuma, não reordene, não troque palavra, não acrescente dica nem comentário entre o enunciado e as alternativas. Termine o turno pedindo a letra.

Quando ele responder com uma letra clara, `node .claude/scripts/trilha.js quiz Q1 responder <n> <letra>`. O script grava a resposta primeiro e só então imprime a correção, já com a pergunta seguinte embaixo. Você cola a correção como veio, desenvolve a partir dela em duas a seis linhas, e cola a pergunta seguinte no mesmo turno.

- Uma pergunta por turno, na ordem, e não há refazer: vale a primeira resposta. Se ele mudar de ideia depois de gravada, a resposta nova vira conversa, não registro.
- Se a resposta não for uma letra clara ("acho que b ou c", "a segunda"), pergunte de novo. Não escolha por ele e não registre por dedução.
- Antes da resposta você não ajuda: nem dica, nem "lembra do caixa eletrônico da 1.2", nem eliminar alternativa. Se ele pedir, diga que a correção vem logo em seguida e que errar aqui só serve a ele. Você também não tem o gabarito: o banco não abre daqui.
- Se ele disser que não sabe, peça a melhor aposta, com a razão. A alternativa escolhida sem certeza diz mais sobre a aula do que um "não sei".
- Depois da correção, desenvolva a partir do texto que o script deu: a explicação canônica é a mesma para todo aluno. Não invente uma segunda teoria nem contradiga o gabarito. Ao desenvolver, ligue ao que ele já fez quando houver ligação: o modelo de ameaças da 1.3 (a seta, a fronteira, o top 5), a lista de ativos e atacantes da fluência da 1.1, o termo de autorização da fluência da 1.4. Se ele discordar com argumento de verdade, ouça, mantenha a correção e registre a objeção com `node .claude/scripts/trilha.js registrar feedback texto="..."`, com as palavras dele.

Quem responde certo lê uma linha só. Não infle o acerto com elogio; se quiser, uma frase sobre por que a alternativa mais tentadora era tentadora.

Duas perguntas tocam a lei e o contrato (escopo do termo, dado real na oficina). Se ele trouxer um caso concreto dele, a regra prática da 1.4 vale: você não dá parecer jurídico, e dúvida real vai para um advogado.

## Fechamento

Quando a última resposta entra, o script diz o que ficou para revisitar, por aula. Isso não é placar: ele já viu cada correção, e você não anuncia "acertou tantas". Diga o que ficou para revisitar e por quê, qual aula e em que ponto da trilha aquilo volta a ser cobrado: a seta que pula as funções e a RLS na 2.1 e no M5; TOCTOU e créditos na 7.7; falhar aberto na 6.7 e no webhook da 7.4; o agente com acesso amplo no M9; log que prova na 13.1; escopo por escrito na 12.1. Revisitar é oferta: as aulas estão no disco e ele pode abrir qualquer uma em outro chat.

Depois, na ordem que a `tutor` manda para todo fechamento: primeiro o que o aluno lê, depois os comandos. Uma nota na memória com a chave `revisitar-m1`, dizendo o que revisitar e o que você vai fazer com isso na próxima aula em que o assunto aparecer (nota é dívida com ação futura, não descrição); se nada ficou para revisitar, nenhuma nota. E `node .claude/scripts/trilha.js concluir Q1`. O `concluir` diz o que vem, em chat novo: a 2.1, HTTP cru e o proxy de interceptação, que abre o módulo da web e o primeiro ataque, contra alvo dele, na oficina.

Nome do chat, no primeiro turno: "Q1 Quiz do Módulo 1".

Próxima: 2.1, HTTP cru e o proxy de interceptação.
