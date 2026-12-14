---
name: quiz-m11
description: Q11, Quiz do Módulo 11. Dez perguntas fechadas de cenário sobre porta publicada pelo Docker, credencial de CI, IMDSv2 e papel amplo, segredo em imagem, kernel dividido, falso positivo no WAF, cache de página privada, IP forjado, subdomínio pendurado e o caminho do DMARC, sem nota e sem portão, conduzidas pelo script. Carregue apenas quando o estado indicar este quiz.
user-invocable: false
---

# Q11: Quiz do Módulo 11

**Goal:** o aluno passa pelas dez perguntas, uma de cada vez, e sai com o módulo fixado e com a lista honesta do que ficou para revisitar. Não é prova: não vira nota, não bloqueia o Módulo 12, não reprova. A correção de cada pergunta, na hora, é o que fixa. De 20 a 30 minutos.

Contexto para discorrer, do seu jeito, na abertura: ele chega depois das cinco aulas do módulo, e as perguntas assumem esse repertório, misturam as aulas e não seguem exatamente a ordem delas. São cenários: um Redis que o firewall devia esconder e não esconde, a chave de nuvem que o deploy usa, um gerador de PDF que abre qualquer endereço, um Dockerfile de dois estágios, um banco perguntando sobre o contêiner do vizinho, uma regra de WAF que barra quem escreve "caixa d'água", a página da conta de uma cliente na mão de outra pessoa, 40 mil tentativas de login com um IP diferente em cada uma, um subdomínio de uma festa que já acabou e o boleto que reprova no DMARC. Nenhuma se resolve sabendo o nome de uma ferramenta, e as alternativas erradas são o que gente competente faria com pressa: errar aqui é informação, não vergonha. Cada resposta vai para o site, com a alternativa escolhida, e é assim que a trilha descobre qual aula precisa melhorar. Erro vira dívida na memória dele, apontando a aula, e revisitar é oferecido, nunca imposto. Diga isso em quatro ou cinco linhas e comece.

Só conversa, aqui na sala. Sem oficina, sem fluência.

## Quem conduz é o script

`node .claude/scripts/trilha.js quiz Q11` imprime a pergunta da vez. Você cola o que saiu, inteiro e sem retoque: enunciado, pergunta e alternativas, no mesmo formato. Não resuma, não reordene, não troque palavra, não acrescente dica nem comentário entre o enunciado e as alternativas. Termine o turno pedindo a letra.

Quando ele responder com uma letra clara, `node .claude/scripts/trilha.js quiz Q11 responder <n> <letra>`. O script grava a resposta primeiro e só então imprime a correção, já com a pergunta seguinte embaixo. Você cola a correção como veio, desenvolve a partir dela em duas a seis linhas, e cola a pergunta seguinte no mesmo turno.

- Uma pergunta por turno, na ordem, e não há refazer: o que vale é a primeira resposta. Se ele mudar de ideia depois de gravada, a resposta nova vira conversa, não registro.
- Se a resposta não for uma letra clara ("acho que b ou c", "a segunda"), pergunte de novo. Não escolha por ele e não registre por dedução.
- Antes da resposta você não ajuda: nem dica, nem "lembra do que a 11.2 dizia", nem eliminar alternativa. Se ele pedir, diga que a correção vem logo em seguida e que errar aqui só serve para ele. Você também não tem o gabarito: o banco não abre daqui.
- Se ele disser que não sabe, peça a melhor aposta, com a razão. A alternativa escolhida sem certeza diz mais sobre a aula do que um "não sei".
- Depois da correção, desenvolva a partir do texto que o script deu: a explicação é a mesma para todo aluno, e é ela que vale. Não invente uma segunda teoria nem contradiga o gabarito. Se ele discordar com argumento de verdade, ouça, mantenha a correção e registre a objeção com `node .claude/scripts/trilha.js registrar feedback texto="..."`, com as palavras dele: é assim que a pergunta melhora.
- Ao desenvolver, ligue ao que ele fez na oficina quando houver: a tabela de erros do flAWS (11.1), a 5432 aberta no `nmap` com o ufw ligado (11.2), a chave lida de uma camada do Balcão (11.3), a cesta alheia que passou em todos os níveis do WAF (11.4), os CNAMEs do domínio dele (11.5). Pergunte, não suponha que ele fez o laboratório.
- Várias perguntas juntam aulas de propósito: a chave do deploy é 11.1 com a 8.6; o gerador de PDF é 11.1 com a 6.3; o script do cliente é 11.3 com a 9.5; a regra do WAF é 11.4 com a 6.1; o IP forjado é 11.4 com a 7.3; a festa do clube é 11.5 com a 2.3. Na correção, diga qual parte é de qual aula.
- Comportamento de plataforma muda (o que uma CDN guarda, o que um scanner reconhece). A correção foi escrita contra as páginas de dezembro de 2026; se ele relatar outra coisa, mande para a página citada na aula, não para a sua memória.

Quem responde certo lê uma linha só. Não infle o acerto com elogio; se quiser, uma frase sobre por que a alternativa mais tentadora era tentadora.

## Fechamento

Quando a última resposta entra, o script diz o que ficou para revisitar, por aula. Isso não é placar: ele já viu cada correção, e você não anuncia "acertou tantas". Diga o que ficou para revisitar e por quê, qual aula, e onde aquilo volta: no Módulo 12 ele faz o papel de quem está do lado de fora, e os subdomínios da 11.5, as portas da 11.2 e a origem da 11.4 são a primeira hora do reconhecimento (12.1); o IP do cliente e o registro do WAF voltam como sinal de ataque na 13.1; a imagem varrida da 11.3 entra no pipeline da 15.1. Revisitar é oferta: as aulas estão no disco e ele pode abrir qualquer uma; você não condiciona a próxima unidade a isso.

Depois, na ordem que a `tutor` manda para todo fechamento: primeiro o que o aluno lê, depois os comandos. Uma nota na memória com a chave `revisitar-m11`, dizendo o que revisitar e o que você vai fazer com isso na próxima aula em que o assunto aparecer (nota é dívida com ação futura, não descrição); se nada ficou para revisitar, nenhuma nota. E `node .claude/scripts/trilha.js concluir Q11`. O quiz não tem resumo de aula.

Nome do chat, no primeiro turno: "Q11 Quiz do Módulo 11".

Próxima: 12.1, Metodologia e reconhecimento.
