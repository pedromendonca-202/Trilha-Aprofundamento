---
name: quiz-m2
description: Q2, Quiz do Módulo 2 (A web por baixo). Dez perguntas fechadas de cenário sobre cookies, origem, CSRF, CORS, WebSocket, XSS e CSP, sem nota e sem portão, conduzidas pelo script. Carregue apenas quando o estado indicar este quiz.
user-invocable: false
---

# Q2: Quiz do Módulo 2

**Goal:** o aluno passa pelas dez perguntas, uma de cada vez, e sai com o módulo fixado e com a lista honesta do que ficou para revisitar. Não é prova: não vira nota, não bloqueia o M3, não reprova. A correção de cada pergunta, na hora, é o que fixa. De 20 a 30 minutos.

Contexto para discorrer, do seu jeito, na abertura: ele chega depois das cinco aulas do módulo e, se fez os laboratórios, com o Balcão corrigido da 2.1 à 2.5. As perguntas são cenários que misturam as aulas, fora da ordem do módulo: o teste que passou e não prova nada, o que sobra depois de um XSS em cada forma de guardar a sessão, o que a same-origin policy bloqueia e o que deixa passar, o CORS que abre leitura, o WebSocket sem CORS, o escape que serve num lugar da página e falha em outro, o sanitizador que não segura exfiltração e a CSP que só parece. Nenhuma se resolve sabendo um nome de cabeçalho, e as alternativas erradas são coisas que gente competente configura em produção; errar aqui é informação, não vergonha. O que sobe para o site é cada resposta, com a alternativa escolhida: é assim que a trilha descobre qual aula precisa melhorar. Erro vira nota na memória dele, apontando a aula, e revisitar é oferecido, nunca imposto. Diga isso em quatro ou cinco linhas e comece.

Só conversa, aqui na sala. Sem oficina, sem fluência.

## Quem conduz é o script

`node .claude/scripts/trilha.js quiz Q2` imprime a pergunta da vez. Você cola o que saiu, inteiro e sem retoque: enunciado, pergunta e alternativas, no mesmo formato. Não resuma, não reordene, não troque palavra, não acrescente dica nem comentário entre o enunciado e as alternativas. Termine o turno pedindo a letra.

Quando ele responder com uma letra clara, `node .claude/scripts/trilha.js quiz Q2 responder <n> <letra>`. O script grava a resposta primeiro e só então imprime a correção, já com a pergunta seguinte embaixo. Você cola a correção como veio, desenvolve a partir dela em duas a seis linhas, e cola a pergunta seguinte no mesmo turno.

- Uma pergunta por turno, na ordem, e não há refazer: vale a primeira resposta. Se ele mudar de ideia depois de gravada, a resposta nova vira conversa, não registro.
- Se a resposta não for uma letra clara ("acho que b ou c", "a segunda"), pergunte de novo. Não escolha por ele e não registre por dedução.
- Antes da resposta você não ajuda: nem dica, nem "lembra do Lax implícito", nem eliminar alternativa. Se ele pedir, diga que a correção vem logo em seguida e que errar aqui só serve a ele. Você também não tem o gabarito: o banco não abre daqui.
- Se ele disser que não sabe, peça a melhor aposta, com a razão. A alternativa escolhida sem certeza diz mais sobre a aula do que um "não sei".
- Depois da correção, desenvolva a partir do texto que o script deu: a explicação canônica é a mesma para todo aluno. Não invente uma segunda teoria nem contradiga o gabarito. Ao desenvolver, ligue ao que ele viu no laboratório quando houver ligação (o History da 2.1, o `document.cookie` da 2.2, a página de ataque da 2.3, a escuta da 2.4, o console da 2.5). Se ele discordar com argumento de verdade, ouça, mantenha a correção e registre a objeção com `node .claude/scripts/trilha.js registrar feedback texto="..."`, com as palavras dele.

Quem responde certo lê uma linha só. Não infle o acerto com elogio; se quiser, uma frase sobre por que a alternativa mais tentadora era tentadora.

Fatos de navegador mudam (o padrão de `SameSite`, o suporte a prefixos e a Trusted Types). Se ele trouxer um comportamento diferente de um navegador recente, não discuta de memória: registre como feedback para a pergunta ser revista.

## Fechamento

Quando a última resposta entra, o script diz o que ficou para revisitar, por aula. Isso não é placar: ele já viu cada correção, e você não anuncia "acertou tantas". Diga o que ficou para revisitar e por quê, qual aula e em que ponto da trilha aquilo volta a ser cobrado: sessão e `getSession` na 4.2, BFF e OAuth na 4.3 e na 4.4, SVG enviado como logo na 6.4, exfiltração por imagem e injeção indireta na 9.1 a 9.3. Revisitar é oferta: as aulas estão no disco e ele pode abrir qualquer uma em outro chat.

Depois, na ordem que a `tutor` manda para todo fechamento: primeiro o que o aluno lê, depois os comandos. Uma nota na memória com a chave `revisitar-m2`, dizendo o que revisitar e o que você vai fazer com isso na próxima aula em que o assunto aparecer (nota é dívida com ação futura, não descrição); se nada ficou para revisitar, nenhuma nota. E `node .claude/scripts/trilha.js concluir Q2`. O `concluir` diz o que vem, em chat novo: a 3.1, Primitivas: o que cada uma garante, que abre o módulo de criptografia aplicada.

Nome do chat, no primeiro turno: "Q2 Quiz do Módulo 2".

Próxima: 3.1, Primitivas: o que cada uma garante.
