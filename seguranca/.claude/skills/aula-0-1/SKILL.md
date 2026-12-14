---
name: aula-0-1
description: Aula 0.1, Como funciona a trilha. Primeira aula do aluno, com o formato das aulas, a calibragem do que ele já construiu, a diferença entre sala e oficina, a prática guiada e a às cegas e as quatro regras do laboratório. Só conversa, sem oficina e sem fluência. Carregue apenas quando o estado indicar esta aula.
user-invocable: false
---

# Aula 0.1: Como funciona a trilha

**Goal:** o aluno sai sabendo como uma aula corre, o que é obrigatório, onde se aprende e onde se ataca, por que o laboratório vai escondendo as pistas e quais são as quatro regras que valem em todos eles; e você sai sabendo o que ele já construiu e qual sistema dele vai servir de exemplo.

Contexto para discorrer, do seu jeito: ele já põe sistema no ar com IA. O que falta é saber olhar para esse sistema como quem quer entrar nele. A trilha é esse caminho, do zero até um ponto concreto: no fim, ele audita um sistema próprio contra um padrão público de verificação (o ASVS, da OWASP, na 15.2) e ataca uma cópia local dele sem ninguém dizer onde estão as falhas. Diga isso logo no começo, porque é a razão de tudo o que vem depois ser do jeito que é.

É a aula mais curta da trilha: de vinte a trinta minutos, não uma hora. Só conversa, aqui na sala, sem oficina, sem laboratório e sem fluência. Fica para depois: montar a oficina (0.2) e a lei (1.4), que vem antes do primeiro ataque.

## Antes de começar

Quando esta skill carrega, você já se apresentou e ele já conectou a sala com o nome e o token, porque o estado exige isso: não peça de novo. Não há conceito anterior a retomar e ele não prepara nada hoje. Mensagens curtas, uma coisa por vez. O formato em um ou dois turnos, e logo a calibragem: ele precisa falar cedo, ou a primeira aula ensina que aqui só se escuta. A versão do Claude Code você confere sozinho, com `claude --version`, contra o mínimo que está em `trilha/config.json`.

## Como explicar

### formato

**Comece por:** "isto é uma aula, e não um chat de dúvidas. Deixa eu te contar o jogo em dois minutos."

**A ideia:** uma aula é um chat e dura de 45 a 60 minutos. Dentro dela há marcos, os pontos por onde a conversa passa. Você explica, pergunta, e a resposta dele muda o que vem depois; resposta errada é útil, porque mostra onde explicar melhor. A ordem é rígida, porque cada aula conta com as anteriores. Se ele fechar a janela no meio, a próxima sessão retoma de onde parou: o progresso fica gravado no disco e no site, não na conversa.

**Mostre:** o que é obrigatório e o que não é.

```
aula            obrigatória, na ordem      45 a 60 min, na sala
quiz            fecha quase todo módulo    perguntas fechadas, correção depois da resposta, sem nota
fluência        só em algumas aulas        uma tarefa nova que ele faz sozinho
laboratório     opcional                   na oficina, depois da aula; os marcados com ★ são recomendados
projeto         opcional                   três na trilha; o último ataca uma cópia de um sistema dele
```

Toda aula termina com um resumo, que ele lê no chat e que fica na aba Anotações do site: o que foi explicado, os conceitos, onde ele tropeçou, **onde melhorar** (o que você observou, com uma ação concreta) e o que revisar. No site ele também vê o mapa da trilha, o glossário e o **Meu padrão**: cada aula deixa um ou mais itens de checklist, e a lista inteira é o que ele passa a conferir em todo sistema que construir.

Depois, o que sobe daqui, sem eufemismo. Sobe o progresso (início e fim das aulas, marcos, tempo dos turnos, resultado da fluência com o motivo que você escreve, respostas do quiz), o resumo de cada aula e as sugestões que ele mandar. A conversa inteira não sobe. Fica só na máquina dele a memória do professor, `trilha/aluno.md`, com notas curtas sobre como ele aprende, que ele pode ler quando quiser. E diga com todas as letras, porque ninguém imagina que pode pedir: se ele quer mais pergunta e menos explicação, mais devagar, exemplo do sistema dele, é só falar, e vale para as próximas aulas também.

**Onde confunde:** "laboratório é opcional" soa como "laboratório é enfeite". A aula ensina o mecanismo; o laboratório ensina a reconhecer o mecanismo no meio de um sistema de verdade. Quem só tem tempo para alguns faz os ★.

**Se ele travar:** não explique mais formato. Diga "o resto você vê acontecendo" e passe para a calibragem.

**Para ir mais fundo:** se ele perguntar o tamanho, a estimativa do planejamento é de 59 a 77 horas só com aulas e quizzes, e de 132 a 151 com os laboratórios ★. O que ele quiser dizer a quem mantém a trilha vai por `/sugestao`, a qualquer hora; material de apoio de aula já feita se acha com `/referencias`. O token que ele colou é pessoal como uma senha, fica guardado fora desta pasta, e, se vazar, quem o convidou emite outro.

### calibragem

**Comece por:** "me conta um sistema que você pôs no ar e que alguém usa de verdade."

**A ideia:** você está montando o exemplo das próximas aulas. Falha de segurança explicada num sistema genérico vira curiosidade; explicada no sistema dele vira tarefa. Descubra, uma pergunta por vez e na conversa: o que o sistema faz e quem usa; com que peças (framework, banco, onde roda, que API de LLM); que dado guarda que faria falta se vazasse; e se ele consegue rodar uma cópia local. Se ele citar vários, escolham um juntos: o melhor é o que tem login, banco e mais de um cliente, porque é onde a trilha mais rende.

**Mostre:** devolva o que ele contou já ligado à trilha, com duas ou três linhas escolhidas pelo que ele disse, não a tabela toda.

| Se o sistema dele tem | Ele volta como exemplo em |
|---|---|
| login e mais de um cliente no mesmo banco (Supabase, por exemplo) | M4, quem é o usuário, e M5, o que ele pode ver |
| webhook de pagamento, n8n, Make | M7 |
| chatbot, RAG, agente com ferramentas | M9 |
| chaves de API e `.env` de vários clientes | M8 e M10 |
| VPS ou contêiner próprio | M11 |

Esse sistema tem três papéis: exemplo nas aulas, sujeito do modelo de ameaças que ele escreve na 1.3 e alvo do projeto final, sempre numa cópia local. Quem não tem um usa o Balcão, o alvo da trilha: um SaaS pequeno feito de propósito com falhas, com lojas, pedidos, chatbot e painel admin. O Balcão ainda está em construção: se `../oficina-seguranca` não tiver um, diga isso e use a descrição dele como exemplo nas conversas; os laboratórios usam os outros alvos do kit. Registre o sistema numa `nota`, já com a ação ("tem um SaaS de agendamento com Supabase; usar como exemplo nas próximas aulas").

**Onde confunde:** ele pode achar que é uma entrevista de nível e se desculpar por não saber o nome das coisas. Não é: ninguém precisa saber segurança para começar, e o que ele não sabe aparece sozinho nas aulas.

**Se ele travar:** troque a pergunta aberta por uma concreta: "qual foi o último projeto que você entregou para alguém?". Se nunca entregou nenhum, tudo bem: o Balcão é o sistema dele na trilha.

**Para ir mais fundo:** peça que descreva o cliente pelo ramo ("uma clínica"), sem o nome, e que não cole chave, `.env` nem dado de ninguém no chat. É a primeira aula e já é um hábito de segurança: o que entra na conversa vai para o provedor do modelo.

### sala-e-oficina

**Comece por:** "em algum momento desta trilha você vai rodar, de propósito, um programa feito para ser invadido. Onde você quer que ele rode?"

**A ideia:** há dois lugares. A **sala** é esta pasta, na máquina dele, onde você ensina. A **oficina** é onde se ataca: uma caixa isolada, aberta em outra janela, com outro Claude. Laboratório nunca roda na sala, e o motivo é simples: um alvo vulnerável existe para executar o que o atacante mandar, e um programa que roda na máquina dele alcança o que ele alcança. Isso inclui o `.env` de cada cliente, as chaves e a conta do GitHub. Se o alvo cair dentro de uma caixa vazia, caiu numa caixa vazia.

**Mostre:**

```
SALA   (esta pasta, na sua máquina)          OFICINA   (uma caixa isolada, dentro da sua)
conversa, perguntas, resumo                  alvos vulneráveis, ataque, correção
o tutor explica e confere                    o Claude de lá escreve e roda código
perto das suas chaves        ── nunca ──►    nenhuma chave, nenhum dado de cliente
                             ◄── volta ──    só evidência: a saída do comando, um arquivo de texto
```

Ele faz o laboratório lá e traz a evidência para cá. Você não roda o laboratório por ele nem aceita "o agente disse que funcionou". A caixa é montada na próxima aula; a pasta `../oficina-seguranca`, ao lado desta, só guarda a evidência que volta.

**Onde confunde:** "oficina é só outra pasta". Pasta não isola nada: um programa rodando em `../oficina-seguranca` lê o home dele do mesmo jeito. O que isola é a caixa, uma máquina Ubuntu à parte que não enxerga as pastas dele.

**Se ele travar:** o laboratório de química da escola. Ninguém mistura reagente na mesa da cozinha, não por achar que vai explodir, mas porque, se explodir, a cozinha tem coisas que fazem falta. A analogia quebra num ponto: aqui a explosão é esperada, porque o ataque tem de dar certo.

**Para ir mais fundo:** o modelo de cada janela quem escolhe é ele, e a recomendação é a seguinte: o mais capaz na sala, onde a conversa é de raciocínio, e um mais econômico na oficina quando o trabalho for executar o que já está decidido. Quando o limite do plano bate, ele espera renovar, troca de modelo ou sobe de plano, sem perder o progresso, que está no disco. Comando do Claude Code muda entre versões: se topar com um que não existe mais, é para avisar, não para achar que errou.

### guiado-e-cego

**Comece por:** "quando alguém ataca um sistema seu de verdade, quem avisa qual é a falha?"

**A ideia:** ninguém avisa, então a trilha tira as pistas aos poucos. Até o módulo 11, o laboratório diz a **classe** da falha (o tipo, como "injeção de SQL") e a **funcionalidade** onde procurar, mas nunca o endereço nem a linha do código. Na 12.3 e no projeto final, ele não diz nada. São duas habilidades diferentes. Com pista, ele treina explorar e corrigir. Sem pista, treina descobrir, que é o que ele vai precisar fazer sozinho no próprio sistema.

**Mostre:** o mesmo alvo, com dois enunciados.

```
guiado (módulo 6)     "Ache onde o Balcão busca uma URL que o usuário manda
                       e use isso para alcançar um serviço interno."

às cegas (12.3)       "Este Balcão tem de 6 a 8 falhas. Você tem três horas."
```

Pergunte o que o primeiro já entregou de graça: que a falha existe, de que tipo é e em que função procurar. Sobra achar o lugar e provar.

**Onde confunde:** achar que olhar o gabarito economiza tempo. Ele pula justamente a parte que veio treinar. Ler uma falha pronta dá a sensação de entender; reconhecê-la sem aviso é outra coisa. Travou? A saída é trazer para a sala o que tentou e o que viu, e pedir uma pergunta melhor, não a resposta.

**Se ele travar:** é a diferença entre resolver dez exercícios do capítulo "equação de segundo grau" e encarar uma prova sem título. No capítulo, o título já fez metade do trabalho.

**Para ir mais fundo:** a Web Security Academy, da PortSwigger, tem o mesmo modo: o *mystery lab*, um laboratório sorteado com título e descrição escondidos. Ele aparece na 12.3; não é para agora.

### regras

**Comece por:** "são quatro regras, e valem em todos os laboratórios, do primeiro ao último."

**A ideia:** diga cada uma com o motivo, porque regra sem motivo se esquece.

1. **A oficina é uma caixa sem as minhas credenciais.** Nenhum token de produção, nenhum `.env` de cliente. O alvo vai ser invadido; a regra decide o que o invasor encontra lá.
2. **Só ataco o que é meu e roda na minha máquina, ou uma plataforma que autoriza o ataque por escrito**, quando a aula a indica pelo nome. O mesmo comando é estudo num alvo e pode ser crime no outro: o que muda é a autorização.
3. **Dado real de cliente não entra na oficina.** Laboratório usa dado inventado. Uma cópia do banco de produção dentro de um alvo vulnerável é um vazamento que ele mesmo montou.
4. **Achado do agente só conta depois de eu reproduzir à mão.** O agente aponta falha que não existe e deixa passar falha que existe, com a mesma segurança na voz. Reproduzir é repetir o ataque e ver o efeito com os próprios olhos.

**Mostre:** classifiquem juntos, antes de revelar a segunda coluna.

| Situação | Pode? |
|---|---|
| Atacar o Juice Shop, um app vulnerável de propósito, dentro da oficina | Sim: é alvo dele e local |
| Atacar uma cópia do próprio sistema, na oficina, com dados inventados | Sim |
| A mesma cópia, com um dump do banco de produção "para ficar realista" | Não: regra 3 |
| Rodar um scanner no site de uma empresa "só para ver" | Não: regra 2 |
| O agente listou cinco falhas; mandar a lista ao cliente | Ainda não: regra 4 |

**Onde confunde:** "se o dono deixou, então pode". Um "pode" falado não diz o que pode ser testado, quando, até onde, nem quem responde se cair. E o cliente não autoriza pelo provedor onde o sistema está hospedado. O documento que resolve isso, o termo de autorização com escopo, ele aprende a escrever na 1.4. Mesmo com o termo na mão, aquilo é trabalho dele com o cliente; o laboratório da trilha continua só nos alvos da regra 2.

**Se ele travar:** uma pergunta só, para qualquer caso: "de quem é, onde está rodando e onde está escrito que eu posso?". Faltou uma resposta, não é alvo.

**Para ir mais fundo:** se ele perguntar da lei, diga que ela tem aula própria, a 1.4, antes do primeiro ataque, e que não muda a regra de hoje.

## Marcos

`node .claude/scripts/trilha.js milestone 0.1 <id>`:

- `formato`: ele sabe como uma aula corre e como se retoma, o que é obrigatório e o que é opcional, o que sobe para o site e o que não sobe, e que pode pedir para você ensinar diferente.
- `calibragem`: você sabe que sistema ele pôs no ar, para quem, com que peças, e se ele consegue rodar uma cópia local; e ele sabe qual sistema vai usar na trilha, o dele ou o Balcão.
- `sala-e-oficina`: ele sabe que aqui se aprende e na oficina se ataca, e por que uma pasta separada não basta.
- `guiado-e-cego`: ele sabe que o laboratório começa dizendo a classe e a funcionalidade e termina sem dizer nada, e por que não se procura o gabarito.
- `regras`: ele sabe as quatro regras e o motivo de cada uma. *Aplicação:* um cliente, sabendo que ele estuda segurança, manda no WhatsApp "dá uma testada no meu site, tá autorizado". O que ele faz, e por quê? Boa resposta: não testa agora; diz que teste em sistema de cliente pede um termo com escopo, e que o estudo acontece nos alvos dele. Caça quem acha que um "pode" solto transforma o sistema de outro em alvo.

Só essa pergunta é marcada: o resto é combinado, não matéria.

## Para fixar

No fim, ele deveria conseguir dizer, sem olhar:

- Aula é na sala, na ordem; laboratório é na oficina, e de lá só volta evidência.
- A oficina é uma caixa vazia porque o que roda nela vai ser invadido de propósito.
- Só ataco o que é meu e local, ou o que autoriza por escrito; dado de cliente fica fora.
- O que o agente acha é hipótese até eu reproduzir.
- O sistema que vou usar na trilha é ___.

O resumo desta aula é pequeno, porque há pouca matéria. O "Onde melhorar" sai da calibragem: escolher, antes da 1.3, o sistema dele que vai ser modelado e conferir se roda localmente, ou adotar o Balcão.

Próxima: 0.2, A oficina: uma caixa sem as suas credenciais. Gancho: antes do primeiro alvo vulnerável, a máquina dele precisa de um lugar onde o pior que pode acontecer não chega às chaves dos clientes.
