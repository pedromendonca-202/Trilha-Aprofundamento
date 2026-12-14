---
name: quiz-m8
description: Q8, Quiz do Módulo 8. Dez perguntas fechadas de cenário sobre o que é segredo, a ordem do roteiro de vazamento, chave guardada ao lado do dado, defesas no npm, slopsquatting, o que o SAST não acha, fonte e sink e pull_request_target em 2026, sem nota e sem portão, conduzidas pelo script. Carregue apenas quando o estado indicar este quiz.
user-invocable: false
---

# Q8: Quiz do Módulo 8

**Goal:** o aluno passa pelas dez perguntas, uma de cada vez, e sai com o módulo fixado e com a lista honesta do que ficou para revisitar. Não é prova: não vira nota, não bloqueia o Módulo 9, não reprova. A correção de cada pergunta, na hora, é o que fixa. De 20 a 30 minutos.

Contexto para discorrer, do seu jeito, na abertura: ele chega depois das seis aulas do módulo, e as perguntas assumem esse repertório, misturam as aulas e não seguem a ordem delas. São cenários: uma chave renomeada com `NEXT_PUBLIC_` para a tela funcionar, um `.env` commitado descoberto numa sexta à tarde, um backup cifrado com a chave dentro, um PR do Dependabot com um `postinstall` novo, um pacote sugerido pelo agente que roda sem script de instalação, uma rota de exportação que passou em três ferramentas, uma Server Action de endereço, um `pull_request_target` num repositório privado, um pacote publicado com token guardado e um token interno que a push protection não viu. Nenhuma se resolve sabendo o nome de uma ferramenta, e as alternativas erradas são o que gente competente faria com pressa: errar aqui é informação, não vergonha. Cada resposta vai para o site, com a alternativa escolhida, e é assim que a trilha descobre qual aula precisa melhorar. Erro vira dívida na memória dele, apontando a aula, e revisitar é oferecido, nunca imposto. Diga isso em quatro ou cinco linhas e comece.

Só conversa, aqui na sala. Sem oficina, sem fluência.

## Quem conduz é o script

`node .claude/scripts/trilha.js quiz Q8` imprime a pergunta da vez. Você cola o que saiu, inteiro e sem retoque: enunciado, pergunta e alternativas, no mesmo formato. Não resuma, não reordene, não troque palavra, não acrescente dica nem comentário entre o enunciado e as alternativas. Termine o turno pedindo a letra.

Quando ele responder com uma letra clara, `node .claude/scripts/trilha.js quiz Q8 responder <n> <letra>`. O script grava a resposta primeiro e só então imprime a correção, já com a pergunta seguinte embaixo. Você cola a correção como veio, desenvolve a partir dela em duas a seis linhas, e cola a pergunta seguinte no mesmo turno.

- Uma pergunta por turno, na ordem, e não há refazer: o que vale é a primeira resposta. Se ele mudar de ideia depois de gravada, a resposta nova vira conversa, não registro.
- Se a resposta não for uma letra clara ("acho que b ou c", "a segunda"), pergunte de novo. Não escolha por ele e não registre por dedução.
- Antes da resposta você não ajuda: nem dica, nem "lembra do que a 8.2 dizia", nem eliminar alternativa. Se ele pedir, diga que a correção vem logo em seguida e que errar aqui só serve para ele. Você também não tem o gabarito: o banco não abre daqui.
- Se ele disser que não sabe, peça a melhor aposta, com a razão. A alternativa escolhida sem certeza diz mais sobre a aula do que um "não sei".
- Depois da correção, desenvolva a partir do texto que o script deu: a explicação é a mesma para todo aluno, e é ela que vale. Não invente uma segunda teoria nem contradiga o gabarito. Se ele discordar com argumento de verdade, ouça, mantenha a correção e registre a objeção com `node .claude/scripts/trilha.js registrar feedback texto="..."`, com as palavras dele: é assim que a pergunta melhora.
- Ao desenvolver, ligue ao que ele fez na oficina quando houver: o gitleaks no histórico dos repositórios dele (8.1), o arquivo que o `postinstall` do kit escreveu só no primeiro caso (8.3), a regra Semgrep que não dispara no arquivo de servidor (8.4), as falhas do PR do agente que o Semgrep não viu (8.5), o zizmor nos workflows dele (8.6). Pergunte, não suponha que ele fez o laboratório.
- Cinco perguntas juntam aulas de propósito: o `.env` da sexta é 8.2 com a 8.1; o pacote sugerido pelo agente é 8.3 e 8.4; a rota que passou nas três ferramentas é 8.4 e 8.5; a Server Action de endereço é 8.5 com a 5.1; o pacote publicado com token é 8.6 com o worm da 8.3. Na correção, diga qual parte é de qual aula.
- Datas e comportamentos do GitHub e do npm mudam. A correção foi escrita contra as páginas de dezembro de 2026; se ele relatar uma tela diferente, mande para a página citada na aula, não para a sua memória.

Quem responde certo lê uma linha só. Não infle o acerto com elogio; se quiser, uma frase sobre por que a alternativa mais tentadora era tentadora.

## Fechamento

Quando a última resposta entra, o script diz o que ficou para revisitar, por aula. Isso não é placar: ele já viu cada correção, e você não anuncia "acertou tantas". Diga o que ficou para revisitar e por quê, qual aula, e onde aquilo volta no Módulo 9 ou depois: um servidor MCP é uma dependência que roda com os privilégios dele, e a 9.7 aplica a ele o que a 8.3 ensinou; o PR que ataca o revisor por IA da 8.4 é a injeção de prompt que abre a 9.1; a chave que o agente de código lê no `.env` e o token do dev que o worm procura voltam na 10.1 e na 10.2; e o checklist fonte → sink da 8.5 é o que a 15.1 põe no processo do time. Revisitar é oferta: as aulas estão no disco e ele pode abrir qualquer uma; você não condiciona a próxima unidade a isso.

Depois, na ordem que a `tutor` manda para todo fechamento: primeiro o que o aluno lê, depois os comandos. Uma nota na memória com a chave `revisitar-m8`, dizendo o que revisitar e o que você vai fazer com isso na próxima aula em que o assunto aparecer (nota é dívida com ação futura, não descrição); se nada ficou para revisitar, nenhuma nota. E `node .claude/scripts/trilha.js concluir Q8`. O quiz não tem resumo de aula.

Nome do chat, no primeiro turno: "Q8 Quiz do Módulo 8".

Próxima: 9.1, Instrução e dado no mesmo canal.
