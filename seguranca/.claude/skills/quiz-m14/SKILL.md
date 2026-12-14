---
name: quiz-m14
description: Q14, Quiz dos Módulos 13 e 14. Dez perguntas fechadas de cenário sobre o que guardar no log, a isca que não tocou, a ordem da contenção, quem comunica o incidente, o atendente com acesso legítimo, a restauração depois da invasão, base legal de dado de saúde, exclusão que não acha o dado derivado, cláusulas-padrão e revisão de decisão automatizada, sem nota e sem portão, conduzidas pelo script. Carregue apenas quando o estado indicar este quiz.
user-invocable: false
---

# Q14: Quiz dos Módulos 13 e 14

**Goal:** o aluno passa pelas dez perguntas, uma de cada vez, e sai com os dois módulos fixados e com a lista honesta do que ficou para revisitar. Não é prova: não vira nota, não bloqueia o Módulo 15, não reprova. A correção de cada pergunta, na hora, é o que fixa. De 20 a 30 minutos.

Contexto para discorrer, do seu jeito, na abertura: ele chega depois de cinco aulas, três de detecção e resposta e duas de privacidade, e um quiz só cobre as duas partes porque elas se encontram: o log que ajuda a investigar também é dado pessoal, e o incidente tem dono por contrato. São cenários: uma loja de produtos para bebês que grava a conversa inteira no log, uma isca que não tocou, uma conta de administrador tomada num domingo à noite, prontuários expostos num sistema que ele opera para outro, um atendente que abre 900 cadastros por dia, um banco invadido e a dúvida de qual cópia restaurar, um aplicativo de treinos que quer vender suplemento, um assistente que lembra de quem já saiu, um contrato com duas cláusulas reescritas e uma candidata recusada por uma nota. Nenhuma se resolve sabendo número de artigo, e as alternativas erradas são o que gente competente faria com pressa: errar aqui é informação, não vergonha. Cada resposta vai para o site, com a alternativa escolhida, e é assim que a trilha descobre qual aula precisa melhorar. Erro vira dívida na memória dele, apontando a aula, e revisitar é oferecido, nunca imposto. Diga isso em quatro ou cinco linhas e comece.

Só conversa, aqui na sala. Sem oficina, sem fluência.

## Quem conduz é o script

`node .claude/scripts/trilha.js quiz Q14` imprime a pergunta da vez. Você cola o que saiu, inteiro e sem retoque: enunciado, pergunta e alternativas, no mesmo formato. Não resuma, não reordene, não troque palavra, não acrescente dica nem comentário entre o enunciado e as alternativas. Termine o turno pedindo a letra.

Quando ele responder com uma letra clara, `node .claude/scripts/trilha.js quiz Q14 responder <n> <letra>`. O script grava a resposta primeiro e só então imprime a correção, já com a pergunta seguinte embaixo. Você cola a correção como veio, desenvolve a partir dela em duas a seis linhas, e cola a pergunta seguinte no mesmo turno.

- Uma pergunta por turno, na ordem, e não há refazer: o que vale é a primeira resposta. Se ele mudar de ideia depois de gravada, a resposta nova vira conversa, não registro.
- Se a resposta não for uma letra clara ("acho que b ou c", "a segunda"), pergunte de novo. Não escolha por ele e não registre por dedução.
- Antes da resposta você não ajuda: nem dica, nem "lembra do que a 13.2 dizia", nem eliminar alternativa. Se ele pedir, diga que a correção vem logo em seguida e que errar aqui só serve para ele. Você também não tem o gabarito: o banco não abre daqui.
- Se ele disser que não sabe, peça a melhor aposta, com a razão. A alternativa escolhida sem certeza diz mais sobre a aula do que um "não sei".
- Depois da correção, desenvolva a partir do texto que o script deu: a explicação é a mesma para todo aluno, e é ela que vale. Não invente uma segunda teoria nem contradiga o gabarito. Se ele discordar com argumento de verdade, ouça, mantenha a correção e registre a objeção com `node .claude/scripts/trilha.js registrar feedback texto="..."`, com as palavras dele: é assim que a pergunta melhora.
- Ao desenvolver, ligue ao que ele fez quando houver: os alertas e a isca no Balcão (13.1), o plano de uma página (13.2), a restauração com o usuário plantado (13.3), o inventário de dados (14.1), a consulta de prova da exclusão (14.2). Pergunte, não suponha que ele fez o laboratório.
- As perguntas de lei foram escritas contra o texto da LGPD, do Marco Civil e das resoluções da ANPD em dezembro de 2026. Se ele trouxer um caso real dele, ajude a formular a pergunta para o jurídico; não dê parecer a partir do quiz.
- Na pergunta da candidata, se ele disser que "a LGPD exige revisão por humano", corrija com cuidado: a redação em vigor não traz mais essa exigência, e a aula recomenda a pessoa por desenho.

Quem responde certo lê uma linha só. Não infle o acerto com elogio; se quiser, uma frase sobre por que a alternativa mais tentadora era tentadora.

## Fechamento

Quando a última resposta entra, o script diz o que ficou para revisitar, por aula. Isso não é placar: ele já viu cada correção, e você não anuncia "acertou tantas". Diga o que ficou para revisitar e por quê, qual aula, e onde aquilo volta no Módulo 15: o roteiro de incidente da 13.2 é a base do roteiro do dia do CVE crítico da 15.1; a retenção e a exclusão da 14.2 viram teste que roda sozinho no pipeline; o registro de eventos, a proteção de dados e o inventário de provedores são requisitos do checklist da 15.2. Revisitar é oferta: as aulas estão no disco e ele pode abrir qualquer uma; você não condiciona a próxima unidade a isso.

Depois, na ordem que a `tutor` manda para todo fechamento: primeiro o que o aluno lê, depois os comandos. Uma nota na memória com a chave `revisitar-m14`, dizendo o que revisitar e o que você vai fazer com isso na próxima aula em que o assunto aparecer (nota é dívida com ação futura, não descrição); se nada ficou para revisitar, nenhuma nota. E `node .claude/scripts/trilha.js concluir Q14`. O quiz não tem resumo de aula.

Nome do chat, no primeiro turno: "Q14 Quiz dos Módulos 13 e 14".

Próxima: 15.1, Ciclo de desenvolvimento seguro para um time pequeno.
