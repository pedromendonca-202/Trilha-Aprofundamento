---
name: quiz-m6
description: Q6, Quiz do Módulo 6. Dez perguntas fechadas de cenário sobre injeção, SSRF, upload, integridade, misconfiguração e falhar fechado, sem nota e sem portão, conduzidas pelo script. Carregue apenas quando o estado indicar este quiz.
user-invocable: false
---

# Q6: Quiz do Módulo 6

**Goal:** o aluno passa pelas dez perguntas, uma de cada vez, e sai com o módulo fixado e com a lista honesta do que ficou para revisitar. Não é prova: não vira nota, não bloqueia o Módulo 7, não reprova. A correção de cada pergunta, na hora, é o que fixa. De 20 a 30 minutos.

Contexto para discorrer, do seu jeito, na abertura: ele chega depois das sete aulas do módulo, e as perguntas assumem esse repertório, misturam as aulas e não seguem a ordem delas. São cenários: um parâmetro que não ordena, um filtro que o cliente monta, um comando com nome de arquivo, uma arte que lê o disco, uma URL que aponta para dentro, um logo que executa, um merge que polui, um script de fora que muda sozinho, um erro que fala demais e uma cobrança sem resposta. Nenhuma se resolve sabendo o nome de uma ferramenta, e as alternativas erradas são o que gente competente faria com pressa: errar aqui é informação, não vergonha. Cada resposta vai para o site, com a alternativa escolhida, e é assim que a trilha descobre qual aula precisa melhorar. Erro vira dívida na memória dele, apontando a aula, e revisitar é oferecido, nunca imposto. Diga isso em quatro ou cinco linhas e comece.

Só conversa, aqui na sala. Sem oficina, sem fluência.

## Quem conduz é o script

`node .claude/scripts/trilha.js quiz Q6` imprime a pergunta da vez. Você cola o que saiu, inteiro e sem retoque: enunciado, pergunta e alternativas, no mesmo formato. Não resuma, não reordene, não troque palavra, não acrescente dica nem comentário entre o enunciado e as alternativas. Termine o turno pedindo a letra.

Quando ele responder com uma letra clara, `node .claude/scripts/trilha.js quiz Q6 responder <n> <letra>`. O script grava a resposta primeiro e só então imprime a correção, já com a pergunta seguinte embaixo. Você cola a correção como veio, desenvolve a partir dela em duas a seis linhas, e cola a pergunta seguinte no mesmo turno.

- Uma pergunta por turno, na ordem, e não há refazer: o que vale é a primeira resposta. Se ele mudar de ideia depois de gravada, a resposta nova vira conversa, não registro.
- Se a resposta não for uma letra clara ("acho que b ou c", "a segunda"), pergunte de novo. Não escolha por ele e não registre por dedução.
- Antes da resposta você não ajuda: nem dica, nem "lembra do que a 6.3 dizia", nem eliminar alternativa. Se ele pedir, diga que a correção vem logo em seguida e que errar aqui só serve para ele. Você também não tem o gabarito: o banco não abre daqui.
- Se ele disser que não sabe, peça a melhor aposta, com a razão. A alternativa escolhida sem certeza diz mais sobre a aula do que um "não sei".
- Depois da correção, desenvolva a partir do texto que o script deu: a explicação é a mesma para todo aluno, e é ela que vale. Não invente uma segunda teoria nem contradiga o gabarito. Se ele discordar com argumento de verdade, ouça, mantenha a correção e registre a objeção com `node .claude/scripts/trilha.js registrar feedback texto="..."`, com as palavras dele: é assim que a pergunta melhora.
- Ao desenvolver, ligue ao que ele fez na oficina quando houver: o merge do vulnerable-node na 6.5, os três erros verbosos na 6.6, a compra que parou no meio na 6.7. Pergunte, não suponha que ele fez o laboratório.

Quem responde certo lê uma linha só. Não infle o acerto com elogio; se quiser, uma frase sobre por que a alternativa mais tentadora era tentadora.

## Fechamento

Quando a última resposta entra, o script diz o que ficou para revisitar, por aula. Isso não é placar: ele já viu cada correção, e você não anuncia "acertou tantas". Diga o que ficou para revisitar e por quê, qual aula, e em que momento do Módulo 7 aquilo volta: o schema estrito da 7.1 é a mesma allowlist da 6.1 e da 6.5, a ferramenta que busca URL volta no 9.x com a 6.3, o webhook da 7.4 e a corrida da 7.7 dependem do estado parcial da 6.7. Revisitar é oferta: as aulas estão no disco e ele pode abrir qualquer uma; você não condiciona a próxima unidade a isso.

Depois, na ordem que a `tutor` manda para todo fechamento: primeiro o que o aluno lê, depois os comandos. Uma nota na memória com a chave `revisitar-m6`, dizendo o que revisitar e o que você vai fazer com isso na próxima aula em que o assunto aparecer (nota é dívida com ação futura, não descrição); se nada ficou para revisitar, nenhuma nota. E `node .claude/scripts/trilha.js concluir Q6`. O quiz não tem resumo de aula.

Nome do chat, no primeiro turno: "Q6 Quiz do Módulo 6".

Próxima: 7.1, API: BOPLA e schema estrito.
