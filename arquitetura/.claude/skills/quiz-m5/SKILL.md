---
name: quiz-m5
description: Q5, Quiz do Módulo 5 (Confiabilidade, escala e recuperação). Dez perguntas fechadas de cenário sobre repetição, idempotência, ordem, processos longos, filas, prova, limites, quedas que não passam e volta de dados, sem nota e sem portão, conduzidas pelo script. Carregue apenas quando o estado indicar este quiz.
user-invocable: false
---

# Q5: Quiz do Módulo 5

**Goal:** o aluno passa pelas dez perguntas, uma de cada vez, e sai com o módulo fixado e com a lista honesta do que ficou para revisitar. Não é prova: não vira nota, não bloqueia o M6, não reprova. A correção de cada pergunta, na hora, é o que fixa. De 25 a 35 minutos.

Contexto para discorrer, do seu jeito, na abertura: ele chega depois das sete aulas mais densas da trilha, a parte em que o sistema encontra o mundo real: rede que some, gente demais, script errado. As perguntas são cenários de pequenos negócios que ele não viu nas aulas, fora da ordem do módulo: uma gráfica sem conexões, bicicletas cobradas duas vezes, um carrinho que faz doze consultas, notas fiscais repetidas demais, anúncios apagados com as fotos, três processos de uma escola, um SMS que talvez não tenha chegado, quatro empresas querendo uma fila, avisos fora de ordem e um cardápio que não volta. Nenhuma se resolve sabendo a definição de um termo, e as alternativas erradas são coisas que gente competente faz; errar aqui é informação, não vergonha. O que sobe para o site é cada resposta, com a alternativa escolhida: é assim que a trilha descobre qual aula precisa melhorar. Erro vira nota na memória dele, apontando a aula, e revisitar é oferecido, nunca imposto. Diga isso em quatro ou cinco linhas e comece.

Só conversa, aqui na sala. Sem oficina, sem fluência.

## Quem conduz é o script

`node .claude/scripts/trilha.js quiz Q5` imprime a pergunta da vez. Você cola o que saiu, inteiro e sem retoque: enunciado, pergunta e alternativas, no mesmo formato. Não resuma, não reordene, não troque palavra, não acrescente dica nem comentário entre o enunciado e as alternativas. Termine o turno pedindo a letra.

Quando ele responder com uma letra clara, `node .claude/scripts/trilha.js quiz Q5 responder <n> <letra>`. O script grava a resposta primeiro e só então imprime a correção, já com a pergunta seguinte embaixo. Você cola a correção como veio, desenvolve a partir dela em duas a seis linhas, e cola a pergunta seguinte no mesmo turno.

- Uma pergunta por turno, na ordem, e não há refazer: vale a primeira resposta. Se ele mudar de ideia depois de gravada, a resposta nova vira conversa, não registro.
- Se a resposta não for uma letra clara ("acho que b ou c", "a segunda"), pergunte de novo. Não escolha por ele e não registre por dedução.
- Antes da resposta você não ajuda: nem dica, nem "lembra do supermercado da 5.4", nem eliminar alternativa. Se ele pedir, diga que a correção vem logo em seguida e que errar aqui só serve a ele. Você também não tem o gabarito: o banco não abre daqui.
- Se ele disser que não sabe, peça a melhor aposta, com a razão. A alternativa escolhida sem certeza diz mais sobre a aula do que um "não sei".
- Depois da correção, desenvolva a partir do texto que o script deu: a explicação canônica é a mesma para todo aluno. Não invente uma segunda teoria nem contradiga o gabarito. Ao desenvolver, ligue ao que ele já fez quando houver ligação: a página do WhatsApp na 5.1, a compra que não se repete na 5.2, o cadastro interrompido na 5.3, os degraus de carga da 5.4, a linha do tempo da 5.5, a rajada da 5.6 e a Aurora restaurada na 5.7. Nem todos fizeram os laboratórios: se ele não fez, ligue ao exemplo da aula. Se ele discordar com argumento de verdade, ouça, mantenha a correção e registre a objeção com `node .claude/scripts/trilha.js registrar feedback texto="..."`, com as palavras dele.

Quem responde certo lê uma linha só. Não infle o acerto com elogio; se quiser, uma frase sobre por que a alternativa mais tentadora era tentadora.

Cinco perguntas trazem números que pedem uma conta curta. Ele pode usar calculadora ou papel; se perguntar, diga que sim, e não faça a conta por ele antes da resposta.

## Fechamento

Quando a última resposta entra, o script diz o que ficou para revisitar, por aula. Isso não é placar: ele já viu cada correção, e você não anuncia "acertou tantas". Diga o que ficou para revisitar e por quê, qual aula e em que ponto da trilha aquilo volta a ser cobrado: limites por cliente e restauração de um só na 6.1 e na 6.3; dado pessoal em log na 6.5; repetição e limite diante do provedor de IA na 7.6 e na 7.7; fila, idempotência, volume e recuperação em todos os casos do módulo 8; evolução sem parar o sistema no módulo 9. Revisitar é oferta: as aulas estão no disco e ele pode abrir qualquer uma em outro chat.

Depois, na ordem que a `tutor` manda para todo fechamento: primeiro o que o aluno lê, depois os comandos. Uma nota na memória com a chave `revisitar-m5`, dizendo o que revisitar e o que você vai fazer com isso na próxima aula em que o assunto aparecer (nota é dívida com ação futura, não descrição); se nada ficou para revisitar, nenhuma nota. E `node .claude/scripts/trilha.js concluir Q5`. O `concluir` diz o que vem, em chat novo: a 6.1, que abre o módulo de clientes, segurança e privacidade.

Nome do chat, no primeiro turno: "Q5 Quiz do Módulo 5".

Próxima: 6.1, Modelos de tenancy e isolamento.
