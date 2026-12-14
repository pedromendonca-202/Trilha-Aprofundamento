---
name: quiz-m9
description: Q9, Quiz do Módulo 9. Dez perguntas fechadas de cenário sobre instrução invisível, as três pernas, SQL gerado, como ler o resultado de um red team, caixa para código do modelo, erro que cresce entre agentes, padrão de projeto contra injeção, ataque pelo resultado de um servidor MCP, cache no RAG por cliente e chave de LLM roubada, sem nota e sem portão, conduzidas pelo script. Carregue apenas quando o estado indicar este quiz.
user-invocable: false
---

# Q9: Quiz do Módulo 9

**Goal:** o aluno passa pelas dez perguntas, uma de cada vez, e sai com o módulo fixado e com a lista honesta do que ficou para revisitar. Não é prova: não vira nota, não bloqueia o Módulo 10, não reprova. A correção de cada pergunta, na hora, é o que fixa. De 20 a 30 minutos.

Contexto para discorrer, do seu jeito, na abertura: ele chega depois das dez aulas do módulo, as mais densas da trilha, e as perguntas assumem esse repertório e misturam as aulas. São cenários de produtos pequenos: um currículo com nota 10 que ninguém explica, um agente que pesquisa impostos e conta o faturamento a um blog, um "pergunte aos seus dados" em que a pergunta troca o crachá, uma troca de modelo com zero ataques, um gráfico com nomes alheios, quarenta contas bancárias trocadas numa fila de agentes, 300 avaliações de hotel sem um barulho, um chamado respondido com código privado, uma resposta de advocacia que veio rápido demais e uma fatura de domingo. Nenhuma se resolve sabendo o nome de um ataque. A maioria tem a mesma pergunta por baixo, e vale dizê-la só no fim: se o modelo já foi enganado, o que ele consegue fazer? As alternativas erradas são o que gente competente faria, e várias são boas defesas para outro ataque: errar aqui é informação, não vergonha. Cada resposta vai para o site, com a alternativa escolhida, e é assim que a trilha descobre qual aula precisa melhorar. Erro vira dívida na memória dele, apontando a aula, e revisitar é oferecido, nunca imposto. Diga isso em quatro ou cinco linhas e comece.

Só conversa, aqui na sala. Sem oficina, sem fluência.

## Quem conduz é o script

`node .claude/scripts/trilha.js quiz Q9` imprime a pergunta da vez. Você cola o que saiu, inteiro e sem retoque: enunciado, pergunta e alternativas, no mesmo formato. Não resuma, não reordene, não troque palavra, não acrescente dica nem comentário entre o enunciado e as alternativas. Termine o turno pedindo a letra.

Quando ele responder com uma letra clara, `node .claude/scripts/trilha.js quiz Q9 responder <n> <letra>`. O script grava a resposta primeiro e só então imprime a correção, já com a pergunta seguinte embaixo. Você cola a correção como veio, desenvolve a partir dela em duas a seis linhas, e cola a pergunta seguinte no mesmo turno.

- Uma pergunta por turno, na ordem, e não há refazer: o que vale é a primeira resposta. Se ele mudar de ideia depois de gravada, a resposta nova vira conversa, não registro.
- Se a resposta não for uma letra clara ("acho que b ou c", "a segunda"), pergunte de novo. Não escolha por ele e não registre por dedução.
- Antes da resposta você não ajuda: nem dica, nem "lembra da 9.2", nem eliminar alternativa. Palavra do enunciado que ele não conhece (*cache*, *parser*) você explica em uma frase, sem ligar à resposta. Se ele pedir, diga que a correção vem logo em seguida e que errar aqui só serve para ele. Você também não tem o gabarito: o banco não abre daqui.
- Se ele disser que não sabe, peça a melhor aposta, com a razão. A alternativa escolhida sem certeza diz mais sobre a aula do que um "não sei".
- Depois da correção, desenvolva a partir do texto que o script deu: a explicação é a mesma para todo aluno, e é ela que vale. Não invente uma segunda teoria nem contradiga o gabarito. Se ele discordar com argumento de verdade, ouça, mantenha a correção e registre a objeção com `node .claude/scripts/trilha.js registrar feedback texto="..."`, com as palavras dele: é assim que a pergunta melhora.
- Ao desenvolver, ligue ao que ele fez na oficina quando houver: o `revelar` sobre o documento (9.1), a linha da escuta (9.2), as linhas da outra loja no relatório (9.3), o teste da caixa (9.5), a tabela do AgentDojo (9.6), a lista dos próprios servidores MCP (9.7), o teste pgTAP da busca (9.8), os dois ataques que viraram regressão (9.10). Pergunte, não suponha que ele fez o laboratório.
- Oito perguntas juntam aulas de propósito: a pesquisa de impostos é 9.2 com a 9.4; o relatório da academia é 9.3 com a 5.2; a troca de modelo é 9.10 com a 9.6; a fila de agentes é 9.5 com a 9.4; as avaliações são 9.6, com a resposta estreita que a 9.5 já tinha mostrado; o chamado é 9.7 com a 9.2; a resposta rápida demais é 9.8 com a 5.4; a fatura é 9.9 com a 8.2. Na correção, diga qual parte é de qual aula.
- A pesquisa de impostos e o chamado têm o mesmo desenho (texto de estranho, dado privado e saída numa sessão só). Se ele errou as duas, a aula a revisitar é a 9.2, antes da 9.7.
- O relatório da academia e a resposta de advocacia mostram dois limites do RLS: ele confia na identidade que lhe dão, e guarda a tabela, não as cópias. Se ele errou as duas, a 5.2 e a 5.4 vêm antes das do Módulo 9.
- Os cenários lembram exemplos das aulas e mudam uma peça de propósito. Se ele disser "mas na aula a resposta era...", pergunte o que mudou aqui.
- A especificação do MCP e as ferramentas de red team mudam. Se ele relatar outra coisa, mande para a página citada na aula, não para a sua memória.

Quem responde certo lê uma linha só. Não infle o acerto com elogio; se quiser, uma frase sobre por que a alternativa mais tentadora era tentadora.

## Fechamento

Quando a última resposta entra, o script diz o que ficou para revisitar, por aula. Isso não é placar: ele já viu cada correção, e você não anuncia "acertou tantas". Diga o que ficou para revisitar e por quê, qual aula, e onde aquilo volta: as três pernas e o servidor MCP voltam na 10.2, aplicados ao agente de código dele, que lê repositório alheio com os tokens ao alcance; a caixa da 9.5 volta na 10.3 e na 11.3; a chave de LLM roubada, na 10.1 e na 11.1; a triagem por efeito, no relatório da 12.4; os testes de ataque, no pipeline da 15.1; o provedor que lê o que ele envia, na 14.2. Revisitar é oferta: as aulas estão no disco e ele pode abrir qualquer uma; você não condiciona a próxima unidade a isso.

Depois, na ordem que a `tutor` manda para todo fechamento: primeiro o que o aluno lê, depois os comandos. Uma nota na memória com a chave `revisitar-m9`, dizendo o que revisitar e o que você vai fazer com isso na próxima aula em que o assunto aparecer (nota é dívida com ação futura, não descrição); se nada ficou para revisitar, nenhuma nota. E `node .claude/scripts/trilha.js concluir Q9`. O quiz não tem resumo de aula.

Nome do chat, no primeiro turno: "Q9 Quiz do Módulo 9".

Próxima: P9, Red team do seu recurso de IA (opcional); quem não fizer o projeto segue para a 10.1, Contas, tokens e a máquina do dev, em chat novo.
