---
name: quiz-m6
description: Q6, Quiz do Módulo 6 da trilha de Arquitetura (SaaS para clientes e segurança). Oito perguntas fechadas de cenário sobre separação de clientes, permissão, planos e chaves, fronteiras de confiança e dado sensível, sem nota e sem portão, conduzidas pelo script. Carregue apenas quando o estado indicar este quiz.
user-invocable: false
---

# Q6: Quiz do Módulo 6

**Goal:** o aluno passa pelas oito perguntas, uma de cada vez, e sai com o módulo fixado e com a lista honesta do que ficou para revisitar. Não é prova: não vira nota, não bloqueia o M7, não reprova. A correção de cada pergunta, na hora, é o que fixa. De 20 a 30 minutos.

Contexto para discorrer, do seu jeito, na abertura: ele chega depois das cinco aulas do módulo, com uma parte do caderno pronta: a tabela de tenancy, os lugares de decisão, o plano de controle, as fronteiras e o inventário de dados. As perguntas são cenários de pequenos negócios que ele não viu nas aulas, fora da ordem do módulo: um contrato que pede banco separado, um professor em duas escolas, um "salvo com sucesso" que não salvou, papéis demais, um dado apagado que volta, uma chave perdida, um agente que lê e-mail e um certificado de cifra. Nenhuma se resolve sabendo a definição de um termo, e as alternativas erradas são coisas que gente competente faz; errar aqui é informação, não vergonha. O que sobe para o site é cada resposta, com a alternativa escolhida: é assim que a trilha descobre qual aula precisa melhorar. Erro vira nota na memória dele, apontando a aula, e revisitar é oferecido, nunca imposto. Diga isso em quatro ou cinco linhas e comece.

Só conversa, aqui na sala. Sem oficina, sem fluência.

## Quem conduz é o script

`node .claude/scripts/trilha.js quiz Q6` imprime a pergunta da vez. Você cola o que saiu, inteiro e sem retoque: enunciado, pergunta e alternativas, no mesmo formato. Não resuma, não reordene, não troque palavra, não acrescente dica nem comentário entre o enunciado e as alternativas. Termine o turno pedindo a letra.

Quando ele responder com uma letra clara, `node .claude/scripts/trilha.js quiz Q6 responder <n> <letra>`. O script grava a resposta primeiro e só então imprime a correção, já com a pergunta seguinte embaixo. Você cola a correção como veio, desenvolve a partir dela em duas a seis linhas, e cola a pergunta seguinte no mesmo turno.

- Uma pergunta por turno, na ordem, e não há refazer: vale a primeira resposta. Se ele mudar de ideia depois de gravada, a resposta nova vira conversa, não registro.
- Se a resposta não for uma letra clara ("acho que b ou c", "a segunda"), pergunte de novo. Não escolha por ele e não registre por dedução.
- Antes da resposta você não ajuda: nem dica, nem "lembra da tabela da 6.1", nem eliminar alternativa. Se ele pedir, diga que a correção vem logo em seguida e que errar aqui só serve a ele. Você também não tem o gabarito: o banco não abre daqui.
- Se ele disser que não sabe, peça a melhor aposta, com a razão. A alternativa escolhida sem certeza diz mais sobre a aula do que um "não sei".
- Depois da correção, desenvolva a partir do texto que o script deu: a explicação canônica é a mesma para todo aluno. Não invente uma segunda teoria nem contradiga o gabarito. Ao desenvolver, ligue ao que ele já fez quando houver ligação: a tabela por camada da 6.1, os lugares de decisão e o laboratório da 6.2, a margem e o formato da chave da 6.3, as setas da 6.4, o inventário da 6.5. Se ele discordar com argumento de verdade, ouça, mantenha a correção e registre a objeção com `node .claude/scripts/trilha.js registrar feedback texto="..."`, com as palavras dele.

Quem responde certo lê uma linha só. Não infle o acerto com elogio; se quiser, uma frase sobre por que a alternativa mais tentadora era tentadora.

Duas perguntas tocam a lei (o pedido de exclusão e a proteção de anotações de saúde). Se ele trouxer um caso concreto dele, vale a regra da 6.5: você mostra onde o dado mora e quem alcança, e a interpretação da lei vai para quem advoga na área.

## Fechamento

Quando a última resposta entra, o script diz o que ficou para revisitar, por aula. Isso não é placar: ele já viu cada correção, e você não anuncia "acertou tantas". Diga o que ficou para revisitar e por quê, qual aula e em que ponto da trilha aquilo volta a ser cobrado: a permissão dentro da busca da IA na 7.3; a ferramenta do agente e a sua credencial na 7.4; a aprovação de uma pessoa antes de agir na 7.5; o orçamento de IA por cliente na 7.6; a separação de clientes e a exclusão de ponta a ponta no caso da 8.3. Revisitar é oferta: as aulas estão no disco e ele pode abrir qualquer uma em outro chat.

Depois, na ordem que a `tutor` manda para todo fechamento: primeiro o que o aluno lê, depois os comandos. Uma nota na memória com a chave `revisitar-m6`, dizendo o que revisitar e o que você vai fazer com isso na próxima aula em que o assunto aparecer (nota é dívida com ação futura, não descrição); se nada ficou para revisitar, nenhuma nota. E `node .claude/scripts/trilha.js concluir Q6`. O `concluir` diz o que vem, em chat novo: a 7.1, que abre o módulo de arquitetura de IA.

Nome do chat, no primeiro turno: "Q6 Quiz do Módulo 6".

Próxima: 7.1, O LLM como componente e a escada de complexidade.
