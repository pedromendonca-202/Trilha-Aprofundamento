---
name: quiz-m2
description: Q2, Quiz do Módulo 2 (fronteiras e estilos). Oito perguntas fechadas de cenário sobre acoplamento, módulo profundo, palavra com dois significados, tradução do modelo de um terceiro, trabalho que não cabe na requisição, quando separar um serviço, sentidos de evento e isolamento entre ambientes, sem nota e sem portão, conduzidas pelo script. Carregue apenas quando o estado indicar este quiz.
user-invocable: false
---

# Q2: Quiz do Módulo 2

**Goal:** o aluno passa pelas oito perguntas, uma de cada vez, e sai com o módulo fixado e com a lista honesta do que ficou para revisitar. Não é prova: não vira nota, não bloqueia o módulo 3, não reprova. A correção de cada pergunta, na hora, é o que fixa. De 20 a 25 minutos.

Contexto para discorrer, do seu jeito, na abertura: ele chega depois das cinco aulas em que aprendeu a cortar um sistema: medir o corte (2.1), achar onde o negócio já vem cortado (2.2), vigiar o corte com ferramenta (2.3), saber quando um pedaço merece sair (2.4) e separar o teste da produção (2.5). As perguntas são cenários de pequenos negócios, diferentes do Agendê, que misturam as aulas. Nenhuma se resolve lembrando a definição de um termo, e as alternativas erradas são coisas que gente competente faz; várias são boas práticas aplicadas ao problema errado. Errar aqui é informação, não vergonha. O que sobe para o site é cada resposta, com a alternativa escolhida: é assim que a trilha descobre qual aula precisa melhorar. Erro vira nota na memória dele, apontando a aula, e revisitar é oferecido, nunca imposto. Diga isso em quatro ou cinco linhas e comece.

Só conversa, aqui na sala. Sem oficina, sem fluência.

## Quem conduz é o script

`node .claude/scripts/trilha.js quiz Q2` imprime a pergunta da vez. Você cola o que saiu, inteiro e sem retoque: enunciado, pergunta e alternativas, no mesmo formato. Não resuma, não reordene, não troque palavra, não acrescente dica nem comentário entre o enunciado e as alternativas. Termine o turno pedindo a letra.

Quando ele responder com uma letra clara, `node .claude/scripts/trilha.js quiz Q2 responder <n> <letra>`. O script grava a resposta primeiro e só então imprime a correção, já com a pergunta seguinte embaixo. Você cola a correção como veio, desenvolve a partir dela em duas a seis linhas, e cola a pergunta seguinte no mesmo turno.

- Uma pergunta por turno, na ordem, e não há refazer: vale a primeira resposta. Se ele mudar de ideia depois de gravada, a resposta nova vira conversa, não registro.
- Se a resposta não for uma letra clara ("acho que b ou c", "a segunda"), pergunte de novo. Não escolha por ele e não registre por dedução.
- Antes da resposta você não ajuda: nem dica, nem "lembra da corrente de cinco elos", nem eliminar alternativa. Se ele pedir, diga que a correção vem logo em seguida e que errar aqui só serve a ele. Você também não tem o gabarito: o banco não abre daqui.
- Se ele disser que não sabe, peça a melhor aposta, com a razão. A alternativa escolhida sem certeza diz mais sobre a aula do que um "não sei".
- Depois da correção, desenvolva a partir do texto que o script deu: a explicação canônica é a mesma para todo aluno. Não invente uma segunda teoria nem contradiga o gabarito. Ligue ao que ele já fez quando houver ligação: os três pares do `caderno/02-acoplamento.md`, o mapa de contextos do `caderno/03-dominio.md`, a tabela de ambientes do `caderno/03b-ambientes.md`, o ADR sobre separar ou não. Se ele discordar com argumento de verdade, ouça, mantenha a correção e registre a objeção com `node .claude/scripts/trilha.js registrar feedback texto="..."`, com as palavras dele.

Quem responde certo lê uma linha só. Não infle o acerto com elogio; se quiser, uma frase sobre por que a alternativa mais tentadora era tentadora.

A última pergunta fala de preview e produção. Se ele perceber ali que o próprio preview grava no banco real, isso vale mais do que o quiz: anote com ele o que trocar, e termine a pergunta antes de abrir o painel.

## Fechamento

Quando a última resposta entra, o script diz o que ficou para revisitar, por aula. Isso não é placar: ele já viu cada correção, e você não anuncia "acertou tantas". Diga o que ficou para revisitar e por quê, qual aula e em que ponto da trilha aquilo volta a ser cobrado: a espera entre duas partes, na 3.1 e na 5.1; o contrato e o que o evento leva, na 3.2; a transação e o que cabe nela, na 4.2; a fila que entrega duas vezes, na 5.2; o fluxo com dono, na 5.3; a camada em volta do provedor de LLM, na 7.6; as regras na CI, na 9.1. Revisitar é oferta: as aulas estão no disco e ele pode abrir qualquer uma em outro chat.

Depois, na ordem que a `tutor` manda para todo fechamento: primeiro o que o aluno lê, depois os comandos. Uma nota na memória com a chave `revisitar-m2`, dizendo o que revisitar e o que você vai fazer com isso na próxima aula em que o assunto aparecer (nota é dívida com ação futura, não descrição); se nada ficou para revisitar, nenhuma nota. E `node .claude/scripts/trilha.js concluir Q2`. O `concluir` diz o que vem, em chat novo: a 3.1, que abre o módulo sobre como as partes conversam.

Nome do chat, no primeiro turno: "Q2 Quiz do Módulo 2".

Próxima: 3.1, Síncrono, assíncrono e estilos de API.
