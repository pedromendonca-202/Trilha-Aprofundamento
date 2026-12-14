---
name: quiz-m5
description: Q5, Quiz do Módulo 5 (Autorização e multi-tenant). Dez perguntas fechadas de cenário, sem nota e sem portão, conduzidas pelo script. Carregue apenas quando o estado indicar este quiz.
user-invocable: false
---

# Q5: Quiz do Módulo 5

**Goal:** o aluno passa pelas dez perguntas, uma de cada vez, e sai com o módulo fixado e com a lista honesta do que ficou para revisitar. Não é prova: não dá nota, não bloqueia o Módulo 6, não reprova. A correção de cada pergunta, na hora, é o que fixa. De 20 a 30 minutos.

Contexto para discorrer, do seu jeito, na abertura: ele chega depois das quatro aulas de autorização e multi-tenant: as três perguntas e a matriz, o RLS por dentro e quem passa por cima dele, as armadilhas do Supabase, o isolamento provado. As perguntas são cenários de sistemas pequenos, quase sempre com alguém do time já tendo corrigido alguma coisa, e pedem que ele diga o que a correção fechou e o que deixou aberto. Misturam as aulas, sem seguir a ordem, e nenhuma se resolve só lembrando uma definição. As alternativas erradas são coisas que gente competente faz; errar aqui é informação. O que sobe para o site é cada resposta, com a alternativa escolhida, e é assim que a trilha descobre qual aula precisa melhorar. Erro vira nota na memória dele, apontando a aula, e revisitar é oferecido, nunca imposto. Diga isso em quatro ou cinco linhas e comece.

Só para você, e não para anunciar na abertura, porque a lista entrega respostas: as dez tratam da chave publicável encontrada no site, da função `SECURITY DEFINER` com o linter verde, da tabela de membros aberta que fura as policies das outras, da action que confere o papel e esquece o objeto, da policy permissiva que não corta o anônimo, do `postgres` com `BYPASSRLS` que ignora o `FORCE`, da matriz como oráculo, do canal público ao lado do privado, do modelo híbrido com um job compartilhado e do teste da segunda porta que só tem casos positivos.

Só conversa, aqui na sala. Sem oficina, sem fluência, sem resumo de fim de aula.

## Quem conduz é o script

`node .claude/scripts/trilha.js quiz Q5` imprime a pergunta da vez. Você cola o que saiu, inteiro e sem retoque: enunciado, pergunta e alternativas, no mesmo formato. Não resuma, não reordene, não troque palavra, não acrescente dica nem comentário. Termine o turno pedindo a letra.

Quando ele responder com uma letra clara, `node .claude/scripts/trilha.js quiz Q5 responder <n> <letra>`. O script grava a resposta primeiro e só então imprime a correção, já com a pergunta seguinte embaixo. Você cola a correção como veio, desenvolve a partir dela em duas a seis linhas, e cola a pergunta seguinte no mesmo turno.

- Uma pergunta por turno, na ordem, sem refazer: vale a primeira resposta. Se ele mudar de ideia depois de gravada, a resposta nova vira conversa, não registro.
- Se a resposta não for uma letra clara ("acho que b ou c", "a segunda"), pergunte de novo. Não escolha por ele e não registre por dedução.
- Antes da resposta você não ajuda: nem dica, nem "lembra da 5.2", nem eliminar alternativa. Se ele pedir, diga que a correção vem logo em seguida e que errar aqui só serve para ele. Você também não tem o gabarito: o banco não abre daqui.
- Se ele disser que não sabe, peça a melhor aposta, com a razão. A alternativa escolhida sem certeza diz mais sobre a aula do que um "não sei".
- Depois da correção, desenvolva a partir do texto que o script deu: a explicação canônica é a mesma para todo aluno. Não invente uma segunda teoria nem contradiga o gabarito. Se ele discordar com argumento de verdade, ouça, mantenha a correção e registre a objeção com `node .claude/scripts/trilha.js registrar feedback texto="..."`, com as palavras dele.
- Ao desenvolver, ligue o erro ao lugar onde ele volta: a matriz e os três níveis na 7.1 (o campo que não devia ser lido nem escrito), o RLS e a conexão direta na 9.3 (SQL escrito pelo modelo), o isolamento por tenant na 9.8 (busca vetorial). Uma frase, não uma aula. Se ele fez o laboratório da aula, aponte onde viu aquilo acontecer no Balcão.

Quem responde certo lê uma linha só. Não infle o acerto com elogio; se quiser, uma frase sobre por que a alternativa mais tentadora era tentadora.

## Fechamento

Quando a última resposta entra, o script diz o que ficou para revisitar, por aula. Não é placar: ele já viu cada correção, e você não anuncia "acertou tantas". Diga o que ficou para revisitar e por quê: qual aula, e em que momento dos próximos módulos aquilo volta a ser cobrado. Revisitar é oferta: as aulas estão no disco e ele pode abrir qualquer uma.

Depois, na ordem que a `tutor` manda para todo fechamento: primeiro o que o aluno lê, depois os comandos. Uma nota na memória com a chave `revisitar-m5`, dizendo o que revisitar e o que você vai fazer com isso na próxima aula em que o assunto aparecer (nota é dívida com ação futura, não descrição); se nada ficou para revisitar, nenhuma nota. E `node .claude/scripts/trilha.js concluir Q5`. O quiz não tem resumo de aula.

Nome do chat, no primeiro turno: "Q5 Quiz do Módulo 5".

Próxima: P5, Isolamento provado do seu sistema (opcional); quem não fizer o projeto segue para a 6.1, Injeção de SQL e NoSQL, em chat novo.
