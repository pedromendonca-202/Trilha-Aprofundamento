---
name: quiz-m3
description: Q3, Quiz do Módulo 3 (Criptografia aplicada). Dez perguntas fechadas de cenário sobre o que cada primitiva garante, nonce, TLS e sslmode, Certificate Transparency, hash de senha, JWT e o que o pós-quântico muda para o dev, sem nota e sem portão, conduzidas pelo script. Carregue apenas quando o estado indicar este quiz.
user-invocable: false
---

# Q3: Quiz do Módulo 3

**Goal:** o aluno passa pelas dez perguntas, uma de cada vez, e sai com o módulo fixado e com a lista honesta do que ficou para revisitar. Não é prova: não vira nota, não bloqueia o M4, não reprova. A correção de cada pergunta, na hora, é o que fixa. De 25 a 35 minutos.

Contexto para discorrer, do seu jeito, na abertura: ele chega depois das quatro aulas do módulo e, se fez os laboratórios, com o AES-GCM recusando adulteração, o `require` caindo no impostor, a tabela de tentativas por segundo e um JWT forjado. As perguntas são cenários que misturam as aulas, fora da ordem do módulo: o que o TLS esconde, o comprovante que precisa de assinatura, o nonce que não pode repetir, a string de banco que cifra sem conferir, o nome de homologação que aparece sozinho, o bcrypt que ignora o fim da senha, o hash velho a migrar, o token que vale depois do desligamento e por onde começar o pós-quântico. Nenhuma se resolve sabendo o nome de um algoritmo, e as alternativas erradas são coisas que gente competente faz em produção; errar aqui é informação, não vergonha. O que sobe para o site é cada resposta, com a alternativa escolhida: é assim que a trilha descobre qual aula precisa melhorar. Erro vira nota na memória dele, apontando a aula, e revisitar é oferecido, nunca imposto. Diga isso em quatro ou cinco linhas e comece.

Só conversa, aqui na sala. Sem oficina, sem fluência.

## Quem conduz é o script

`node .claude/scripts/trilha.js quiz Q3` imprime a pergunta da vez. Você cola o que saiu, inteiro e sem retoque: enunciado, pergunta e alternativas, no mesmo formato. Não resuma, não reordene, não troque palavra, não acrescente dica nem comentário entre o enunciado e as alternativas. Termine o turno pedindo a letra.

Quando ele responder com uma letra clara, `node .claude/scripts/trilha.js quiz Q3 responder <n> <letra>`. O script grava a resposta primeiro e só então imprime a correção, já com a pergunta seguinte embaixo. Você cola a correção como veio, desenvolve a partir dela em duas a seis linhas, e cola a pergunta seguinte no mesmo turno.

- Uma pergunta por turno, na ordem, e não há refazer: vale a primeira resposta. Se ele mudar de ideia depois de gravada, a resposta nova vira conversa, não registro.
- Se a resposta não for uma letra clara ("acho que b ou d", "a segunda"), pergunte de novo. Não escolha por ele e não registre por dedução.
- Antes da resposta você não ajuda: nem dica, nem "lembra do sigilo futuro", nem eliminar alternativa. Se ele pedir, diga que a correção vem logo em seguida e que errar aqui só serve a ele. Você também não tem o gabarito: o banco não abre daqui.
- Se ele disser que não sabe, peça a melhor aposta, com a razão. A alternativa escolhida sem certeza diz mais sobre a aula do que um "não sei".
- Depois da correção, desenvolva a partir do texto que o script deu: a explicação canônica é a mesma para todo aluno. Não invente uma segunda teoria nem contradiga o gabarito. Ao desenvolver, ligue ao que ele viu no laboratório quando houver ligação (o erro de autenticação do GCM na 3.1, o `select quem from origem` da 3.2, a tabela do hashcat da 3.3, a versão frouxa que aceitou o token na 3.4). Se ele discordar com argumento de verdade, ouça, mantenha a correção e registre a objeção com `node .claude/scripts/trilha.js registrar feedback texto="..."`, com as palavras dele.

Quem responde certo lê uma linha só. Não infle o acerto com elogio; se quiser, uma frase sobre por que a alternativa mais tentadora era tentadora.

Dois assuntos do quiz mudam rápido. O pós-quântico (pergunta 10) cita o alerta da NSA de dezembro de 2026: se ele trouxer notícia mais nova, não discuta de memória; separe o que foi confirmado do que é leitura de especialista, como a 3.1 fez, e registre como feedback para a pergunta ser revista. E o comportamento de `sslmode` muda por driver (a pergunta 5 usa a libpq de propósito): se ele usa o `pg` do Node, lembre que lá o `require` hoje já confere o certificado, e que a armadilha dele é o `rejectUnauthorized: false`.

## Fechamento

Quando a última resposta entra, o script diz o que ficou para revisitar, por aula. Isso não é placar: ele já viu cada correção, e você não anuncia "acertou tantas". Diga o que ficou para revisitar e por quê, qual aula e em que ponto da trilha aquilo volta a ser cobrado: senha e limite de tentativas na 4.1, sessão e `getClaims` na 4.2, ID token e access token na 4.3, HMAC de webhook em tempo constante na 7.4, chave vazada e rotação na 8.2, borda e caminho até a origem na 11.4, CT no reconhecimento da 12.1. Revisitar é oferta: as aulas estão no disco e ele pode abrir qualquer uma em outro chat.

Depois, na ordem que a `tutor` manda para todo fechamento: primeiro o que o aluno lê, depois os comandos. Uma nota na memória com a chave `revisitar-m3`, dizendo o que revisitar e o que você vai fazer com isso na próxima aula em que o assunto aparecer (nota é dívida com ação futura, não descrição); se nada ficou para revisitar, nenhuma nota. E `node .claude/scripts/trilha.js concluir Q3`. O `concluir` diz o que vem, em chat novo: a 4.1, Login, política de senha e credential stuffing, que abre o módulo de identidade.

Nome do chat, no primeiro turno: "Q3 Quiz do Módulo 3".

Próxima: 4.1, Login, política de senha e credential stuffing.
