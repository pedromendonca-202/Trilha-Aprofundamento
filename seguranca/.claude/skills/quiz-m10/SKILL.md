---
name: quiz-m10
description: Q10, Quiz do Módulo 10. Dez perguntas fechadas de cenário sobre MFA resistente a phishing, token mínimo, infostealer e isca, permissões, hooks e sandbox do agente de código, gatilhos de repositório e servidor em localhost, sem nota e sem portão, conduzidas pelo script. Carregue apenas quando o estado indicar este quiz.
user-invocable: false
---

# Q10: Quiz do Módulo 10

**Goal:** o aluno passa pelas dez perguntas, uma de cada vez, e sai com o módulo fixado e com a lista honesta do que ficou para revisitar. Não é prova: não vira nota, não bloqueia o Módulo 11, não reprova. A correção de cada pergunta, na hora, é o que fixa. De 20 a 30 minutos.

Contexto para discorrer, do seu jeito, na abertura: ele chega depois das três aulas do módulo, e as perguntas assumem esse repertório e o dos módulos 8 e 9. São cenários: doze pedidos de aprovação numa noite de terça, um script que precisa de um repositório só, um notebook que o antivírus já limpou e as senhas novas, uma isca que avisa numa madrugada de domingo, um agente que mostra a senha do banco sem quebrar regra nenhuma, um hook que não roda no repositório do cliente, uma chave que aparece num comentário público com o sandbox ligado, um script que resume repositórios de candidatos, um teste técnico com prazo de 24 horas e um painel local que já confere o `Host` e mesmo assim obedece a um estranho. Nenhuma se resolve sabendo o nome de uma ferramenta, e as alternativas erradas são o que gente competente faria com pressa: errar aqui é informação, não vergonha. Cada resposta vai para o site, com a alternativa escolhida, e é assim que a trilha descobre qual aula precisa melhorar. Erro vira dívida na memória dele, apontando a aula, e revisitar é oferecido, nunca imposto. Diga isso em quatro ou cinco linhas e comece.

Só conversa, aqui na sala. Sem oficina, sem fluência.

## Quem conduz é o script

`node .claude/scripts/trilha.js quiz Q10` imprime a pergunta da vez. Você cola o que saiu, inteiro e sem retoque: enunciado, pergunta e alternativas, no mesmo formato. Não resuma, não reordene, não troque palavra, não acrescente dica nem comentário entre o enunciado e as alternativas. Termine o turno pedindo a letra.

Quando ele responder com uma letra clara, `node .claude/scripts/trilha.js quiz Q10 responder <n> <letra>`. O script grava a resposta primeiro e só então imprime a correção, já com a pergunta seguinte embaixo. Você cola a correção como veio, desenvolve a partir dela em duas a seis linhas, e cola a pergunta seguinte no mesmo turno.

- Uma pergunta por turno, na ordem, e não há refazer: o que vale é a primeira resposta. Se ele mudar de ideia depois de gravada, a resposta nova vira conversa, não registro.
- Se a resposta não for uma letra clara ("acho que b ou c", "a segunda"), pergunte de novo. Não escolha por ele e não registre por dedução.
- Antes da resposta você não ajuda: nem dica, nem "lembra do que a 10.2 dizia", nem eliminar alternativa. Se ele pedir, diga que a correção vem logo em seguida e que errar aqui só serve para ele. Você também não tem o gabarito: o banco não abre daqui.
- Se ele disser que não sabe, peça a melhor aposta, com a razão. A alternativa escolhida sem certeza diz mais sobre a aula do que um "não sei".
- Depois da correção, desenvolva a partir do texto que o script deu: a explicação é a mesma para todo aluno, e é ela que vale. Não invente uma segunda teoria nem contradiga o gabarito. Se ele discordar com argumento de verdade, ouça, mantenha a correção e registre a objeção com `node .claude/scripts/trilha.js registrar feedback texto="..."`, com as palavras dele: é assim que a pergunta melhora.
- Ao desenvolver, ligue ao que ele fez quando houver: o `contas-e-tokens.md` e os dois alertas das iscas (10.1), o repositório hostil que desligou o hook e o `coletor` que parou de receber (10.2), os `PWNED` que só apareceram na oficina e o POST recusado nos dois navegadores (10.3). Pergunte, não suponha que ele fez a fluência ou o laboratório, e não peça valor de token nem print de conta.
- Oito perguntas juntam aulas de propósito: o script da documentação, o notebook limpo e a isca são 10.1 com a 8.2; o hook desligado é 10.2 com a 10.3; a chave no comentário é a tríade letal da 9.2 no notebook; os repositórios dos candidatos são 10.3 com a 10.2; o teste técnico é 10.3 com a 8.3; e o painel local é 10.3 com a 2.3. Na correção, diga qual parte é de qual aula.
- Se a correção fizer ele perceber que está exposto agora (um token sem expiração, uma máquina que já foi infectada), anote, termine o quiz e só então mostre o caminho: rotação na 8.2, resposta na 13.2.
- O comportamento do Claude Code, do npm e dos navegadores muda. A correção foi escrita contra as páginas de dezembro de 2026; se ele relatar algo diferente, mande para a página citada na aula, não para a sua memória.

Quem responde certo lê uma linha só. Não infle o acerto com elogio; se quiser, uma frase sobre por que a alternativa mais tentadora era tentadora.

## Fechamento

Quando a última resposta entra, o script diz o que ficou para revisitar, por aula. Isso não é placar: ele já viu cada correção, e você não anuncia "acertou tantas". Diga o que ficou para revisitar e por quê, qual aula, e onde aquilo volta depois: a conta-mestra e o papel mínimo voltam na 11.1, com as contas de nuvem; o endurecimento do acesso por SSH, na 11.2; o socket do Docker e o contêiner que não é VM, na 11.3; o registrador e o DNS, que recebem o email de todo mundo, na 11.5; o registro das chamadas do agente e as iscas, na 13.1; e a máquina do dev comprometida como incidente, na 13.2. Revisitar é oferta: as aulas estão no disco e ele pode abrir qualquer uma; você não condiciona a próxima unidade a isso.

Depois, na ordem que a `tutor` manda para todo fechamento: primeiro o que o aluno lê, depois os comandos. Uma nota na memória com a chave `revisitar-m10`, dizendo o que revisitar e o que você vai fazer com isso na próxima aula em que o assunto aparecer (nota é dívida com ação futura, não descrição); se nada ficou para revisitar, nenhuma nota. E `node .claude/scripts/trilha.js concluir Q10`. O quiz não tem resumo de aula.

Nome do chat, no primeiro turno: "Q10 Quiz do Módulo 10".

Próxima: 11.1, Nuvem: responsabilidade compartilhada, IAM e storage.
