---
name: aula-8-1
description: Aula 8.1 da trilha de Arquitetura, A conversa com o cliente e o roteiro de um caso. O aluno conduz a descoberta com um cliente, separa o pedido do problema, escreve orçamento, prazo, quem opera e conformidade antes de desenhar, segue um roteiro de nove passos e entrega uma página com opções, custo e risco. Carregue apenas quando o estado indicar esta aula.
user-invocable: false
---

# Aula 8.1: A conversa com o cliente e o roteiro de um caso

**Goal:** o aluno conduz a primeira conversa com um cliente, descobre o problema atrás do pedido, escreve as restrições com número ou nome e transforma tudo em duas ou três opções com custo, prazo e risco, numa página que o cliente entende sozinho.

Contexto para discorrer, do seu jeito: abra na sala da Clínica Aurora. A dona, Marta, diz: "quero um aplicativo com o nome da clínica, para o paciente marcar pelo celular. Quanto custa?". O Rafa já está desenhando telas na cabeça. Se ele responder com um preço, a conversa acabou, e ele acaba de aceitar construir uma coisa sem saber para quê. Dali a cinco meses, o aplicativo pode estar pronto, bonito e sem uso.

Até aqui a trilha ensinou decisões. Este módulo junta todas, em casos inteiros, e começa pelo que vem antes de qualquer caixa: a conversa. O fio é o caminho do pedido até a página que o cliente assina. Escrever requisito com número é da 1.3 e registrar decisão é da 1.4; aqui elas ganham um cliente de verdade na frente. Nesta aula, você faz o papel do cliente quando ele praticar.

## Antes de começar

- **Cenário mensurável** (1.3): um requisito que duas pessoas conferem do mesmo jeito. "Rápido" não é; "a tela abre em até 1 segundo na segunda às 8h" é.
- **ADR** (1.4): uma página que registra uma decisão: contexto, o que se escolheu, o que se recusou e o que piora.
- **Tudo é troca** (1.2): opção sem desvantagem é opção que ninguém examinou.

## Como explicar

### restricoes-de-negocio

**Comece por:** a frase da Marta. Pergunte: "o que você responderia?". Deixe ele responder antes de mostrar o diálogo.

**A ideia:** o cliente chega com uma solução, porque é assim que gente ocupada conta um problema. A **descoberta** é a conversa que faz o caminho de volta, da solução pedida até a dor. Três hábitos resolvem quase tudo. Pergunte sobre **a última vez que aconteceu**, e não sobre o que a pessoa gostaria: o passado tem fatos, o futuro tem gentileza. Pergunte **o que fazem hoje** para contornar. E fale menos do que ouve.

**Mostre:** leiam em voz alta, um de cada lado.

```
Marta  Quero um aplicativo. A clínica da esquina tem um.
Rafa   Me conta a última vez que ele fez falta.
Marta  Segunda. A doutora ficou três horários parada. Dois pacientes não vieram e não avisaram.
Rafa   E o que a recepção fez para evitar?
Marta  Liga na véspera para confirmar. Para quem dá tempo, né? É uma pessoa só.
Rafa   Quantos faltam num mês comum?
Marta  Uns quinze por cento. Está na planilha.
Rafa   E quando a pessoa avisa antes?
Marta  Aí eu encaixo. Tenho lista de espera no caderno.
Rafa   Por onde os pacientes falam com vocês?
Marta  WhatsApp. Telefone, ninguém atende mais.
```

Pare e pergunte: qual é o problema? Não é a falta de um aplicativo. É **horário vazio que ninguém soube a tempo**. E quem falta sem avisar não vai instalar um aplicativo para uma consulta que faz duas vezes por ano.

Façam a conta do tamanho da dor: 36 consultas por dia, 22 dias, são 792 por mês. Faltam 15%, uns 119. A R$ 180 cada, são cerca de R$ 21 mil por mês. Agora existe com o que comparar o preço de qualquer solução.

Com o problema na mesa, vêm as **restrições**: os limites que o desenho não escolhe. Oito perguntas, e cada resposta decide alguma coisa.

| Pergunta | Marta respondeu | O que isso já decide |
|---|---|---|
| Quanto pode custar por mês? | "até R$ 600, tudo" | descarta o que exige equipe ou servidor caro |
| Quando precisa estar no ar? | "antes de março" | algo pequeno primeiro |
| Quem mantém e quem opera depois? | "a recepção usa; de computador ninguém entende" | nada que peça alguém olhando painel |
| Que dado passa por aqui? | nome, telefone, consulta | dado de saúde: LGPD desde o desenho (6.5) |
| O que já existe? | planilha e o WhatsApp da clínica | integrar, e não substituir tudo |
| O que acontece se parar por uma hora? | "a gente faz na mão" | não precisa de redundância |
| Quem pode ver o quê? | "anotação, só a médica" | permissão por papel (6.2) |
| Como vamos saber que deu certo? | "falta cair para menos de 10%" | a medida do projeto |

**Onde confunde:** tomar a resposta gentil por informação. "Você usaria?" sempre rende um "claro!". "O que você fez da última vez?" rende a verdade.

**Se ele travar:** o médico. Ninguém receita porque o paciente pediu um remédio pelo nome. Pergunta onde dói, desde quando e o que já tomou.

**Para ir mais fundo:** quando o cliente também vai vender o sistema para outros, a pergunta "quem é o seu cliente?" muda o desenho inteiro: o que separa uma empresa da outra, quem tem exigência especial, quem paga a mais por isolamento (6.1). E desconfie do que ninguém disse. Se você só separa os clientes por uma coluna no banco e o contrato promete "ambiente exclusivo", o problema já existe, só não apareceu.

### roteiro-do-caso

**Comece por:** "você tem as oito respostas. Qual é a próxima coisa que você faz?". Muita gente abre a ferramenta de desenho.

**A ideia:** um roteiro serve para não pular o passo que dói. Os roteiros famosos vêm de entrevista de emprego, e cabem em 45 minutos com um cliente que não existe. Servem para a parte técnica. Faltam a eles o começo (dinheiro, prazo, quem opera) e o fim (opções para alguém escolher). O nosso tem nove passos, e vale para os três próximos casos.

**Mostre:** o roteiro com a Aurora preenchida.

| Passo | A pergunta | Na Aurora |
|---|---|---|
| 1. Restrições | o que eu não posso mudar? | R$ 600 por mês, março, ninguém técnico, dado de saúde |
| 2. Requisitos | como eu provo que está bom? | todo paciente do próximo dia útil recebe o aviso até o meio-dia; às 18h, quem não respondeu aparece numa lista para a recepção |
| 3. Estimativas | qual é o tamanho? | 792 avisos por mês; no pior minuto, 36 |
| 4. Desenho simples | quais caixas e setas? | planilha → app → WhatsApp → resposta → app |
| 5. Aprofundar 2 ou 3 pontos | onde dói? | resposta em texto livre; aviso em dobro |
| 6. Falhas | e se cada seta quebrar? | WhatsApp fora: tenta de novo e avisa a recepção |
| 7. ADRs | o que decidi e o que recusei? | planilha continua sendo a dona da agenda, por enquanto |
| 8. Opções | o que o cliente escolhe? | três, com custo e prazo |
| 9. E com 10 vezes mais? | o que quebra primeiro? | a planilha; o resto aguenta |

Mostre a estimativa inteira, porque é ela que tira o medo. Mandar 792 avisos custa US$ 0,0068 cada (tarifa da Meta para o Brasil em 12/2026), uns US$ 5,40. As respostas que a clínica manda dentro da conversa também são cobradas desde outubro de 2026, mas as mil primeiras do mês são grátis. Entender as respostas com um modelo barato dá centavos. Supabase Pro e Vercel Pro somam US$ 45. Com o dólar a R$ 5,70 (22/12/2026), tudo fica perto de **R$ 290 por mês**. Cabe nos R$ 600.

E repare no pico: 36 avisos em um minuto. Não há nada para escalar aqui. O problema é de confiança, e não de tamanho: o que não pode é um paciente ficar sem aviso e ninguém saber.

**Onde confunde:** achar que o passo 5 é "detalhar tudo". São os dois ou três pontos em que um erro custa caro. O resto fica com o jeito padrão que ele já conhece.

**Se ele travar:** faça os passos em voz alta com um caso de papel. "Vou abrir uma barraca de pastel": quanto tenho, quantos pastéis por hora, onde fica o óleo, e se faltar gás?

**Para ir mais fundo:** o roteiro volta. Se o passo 3 mostrar que o custo estoura, é o passo 1 que se renegocia. Avise o cliente ali, e não no fim.

### opcoes-com-custo

**Comece por:** a previsão do marco. Depois: "a Marta continua querendo o aplicativo. Como você diz não sem dizer não?".

**A ideia:** quem leva uma proposta só pede um sim. Quem leva opções dá a decisão a quem vai conviver com ela. Duas ou três bastam, e cada uma responde às mesmas perguntas: o que resolve, quanto custa por mês, quando fica pronta, o que pode dar errado e **o que se perde ao escolhê-la**. Essa última coluna separa uma opção honesta de uma propaganda.

**Mostre:**

| | A. Aviso com botão | B. Aviso + IA que remarca | C. Aplicativo próprio |
|---|---|---|---|
| Resolve | saber da falta na véspera | saber e preencher a vaga da lista de espera | marcar sozinho |
| Por mês | ~R$ 290 | ~R$ 300, mais acompanhamento | ~R$ 290, mais lojas e atualização |
| Pronto em | 3 semanas | 8 semanas | 5 meses |
| Pode dar errado | paciente não responde | IA entende errado um horário | ninguém instala |
| O que se perde | a recepção ainda encaixa na mão | março fica apertado | a falta continua, e o prazo estoura |

O Rafa recomenda A agora e B depois, se a falta não cair para 10%. Repare que C não foi tirada da mesa. Ela está ali com o preço dela, e a Marta vê sozinha.

Atributo técnico vira opção quando vira dinheiro. "Quer *point-in-time recovery*?" não é pergunta que se faça a ela. A pergunta é: "se o banco quebrar às 17h, hoje você volta para a cópia da madrugada e redigita o dia. Por mais uns R$ 570 por mês, perde no máximo uns minutos. Vale?". Com a planilha ainda valendo como agenda, provavelmente não vale, e nem cabe nos R$ 600. Numa rede de 40 clínicas, provavelmente vale. A mesma pergunta, duas respostas certas.

A escolha vira ADR, com uma linha que os ADRs internos não têm: **quem decidiu**.

```
ADR 3. Recuperação do banco                                  aceito em 14/01/2027
Decidiu: Marta (dona), com o Rafa.
Decisão: cópia diária, sem recuperação por minuto.
Recusado: recuperação por minuto, +R$ 570 por mês.
O que piora: numa quebra, até um dia de confirmações é refeito a partir da planilha.
Rever quando: a agenda sair da planilha.
```

**Onde confunde:** oferecer uma opção boa e duas de palha. O cliente percebe. Se B nunca foi viável, não a escreva. E "barata, rápida e completa" não é opção: pergunte qual das três ela larga.

**Se ele travar:** peça a frase "se escolher esta, você **não** terá ___". Se a lacuna fica vazia, falta examinar.

**Para ir mais fundo:** Gregor Hohpe compara o arquiteto a alguém num elevador, que liga a sala das máquinas à cobertura. O valor está em subir e descer sem perder a mensagem no caminho: na cobertura, "uma manhã de trabalho refeita"; na sala das máquinas, "RPO de 24 horas". É o mesmo fato.

### pagina-para-o-cliente

**Comece por:** "a Marta vai mostrar isso ao sócio, sem você na sala. O que ela precisa ter na mão?".

**A ideia:** uma **narrativa de arquitetura** é o desenho contado como história para quem decide. Uma página, na ordem em que a pessoa pensa: o problema dela, as opções, a recomendação, quanto custa por mês, que risco ela está aceitando e **o que fica de fora**. O "fica de fora" evita mais briga do que qualquer cláusula, porque é nele que mora o "mas eu achei que incluía".

**Mostre:**

```
Clínica Aurora: menos horário vazio

O problema   Por mês, umas 119 consultas são perdidas sem aviso. São cerca de R$ 21 mil.
A proposta   No dia útil anterior, cada paciente recebe um WhatsApp com dois botões:
             vou ou não vou. Às 18h, a recepção vê quem cancelou e quem não respondeu.
Quando       No ar em 3 semanas. Em 60 dias, medimos: a meta é falta abaixo de 10%.
Quanto       R$ 290 por mês de uso, mais o desenvolvimento.
O risco      Se o WhatsApp sair do ar, o aviso atrasa, e a recepção é avisada para ligar.
             Numa quebra grave, até um dia de confirmações é refeito a partir da planilha.
Fica fora    Marcação pelo paciente, encaixe automático e aplicativo. Se a meta não vier,
             o próximo passo é a remarcação por IA (mais 5 semanas).
```

Conte as palavras técnicas. Nenhuma. O diagrama existe e vai em anexo, para quem perguntar.

Falta uma leitura antes de enviar: a **revisão adversarial**. Leia a página como alguém que quer achar o furo, e faça três perguntas. Aqui: "e o paciente que não tem WhatsApp?", "e se o aviso chegar a um familiar, e ele descobrir a consulta?", "se eu parar de pagar, fico com o quê?". Quem não souber responder ainda não terminou. Os próximos casos fecham todos assim.

**Onde confunde:** achar que simples é infantil. A página não esconde o risco, ela o diz em português. Esconder para não assustar é o que assusta depois.

**Se ele travar:** leia a página em voz alta para alguém que não programa. Onde a pessoa perguntar "o que é isso?", troque a palavra.

**Para ir mais fundo:** com um cliente grande, a mesma história tem três tamanhos: a página para quem paga, o diagrama com as decisões para quem integra e a tabela de riscos para quem audita. O fato é um só; se os três divergirem, um deles está mentindo.

### Agora, depois, exagero

| Agora, de 1 a 5 pessoas | Quando crescer | Exagero |
|---|---|---|
| oito perguntas, uma página, um ADR por escolha do cliente | modelo de proposta com faixas de custo; revisão com alguém de fora | documento de sessenta páginas que ninguém do cliente lê |

**Sinal para voltar à conversa:** o cliente pediu a terceira coisa "pequena" que não estava na página; ou você não sabe dizer qual número vai melhorar.

## Marcos

`node .claude/scripts/trilha.js milestone 8.1 <id>`:

- `restricoes-de-negocio`: ele separa pedido de problema e sai com orçamento, prazo, quem opera e conformidade respondidos. *Aplicação:* você é o dono de uma oficina mecânica e diz "quero um chatbot com IA no meu site"; ele tem quatro perguntas para chegar ao problema. (O problema: o cliente liga para saber se o carro ficou pronto, e o mecânico para de trabalhar para atender.) Caça quem pergunta "você usaria?" e quem fala de tecnologia antes da terceira pergunta.
- `roteiro-do-caso`: ele diz os nove passos na ordem e por que os de entrevista não bastam. Caça quem desenha antes de estimar.
- `opcoes-com-custo`: ele monta opções em que cada uma diz o que se perde, e deixa a escolha com o cliente. *Previsão, antes da tabela:* se você levar só a opção que acha melhor, o que acontece no dia em que ela mostrar o defeito dela? Caça a opção de palha e o atributo técnico sem preço.
- `pagina-para-o-cliente`: ele conta o desenho em uma página sem jargão, com risco e o que fica de fora. *Conceito:* por que escrever o que fica de fora, se o cliente não perguntou? Caça quem esconde o risco para não assustar.

## Fluência

Em texto, `caderno/casos/00-descoberta.md`, de 25 a 30 minutos. O cliente é o do sistema-âncora. Se ele tem o cliente real, usa as respostas reais, sem nome nem dado pessoal. Se não tem, você faz o papel: responda como dono de negócio, comece por uma solução e não pelo problema, e só entregue o que ele perguntar.

1. As perguntas que ele fez e as respostas, com as oito restrições da tabela.
2. O problema em uma frase, com um número.
3. Dois ou três requisitos mensuráveis (1.3).
4. O rascunho da página, com duas opções.

**Passa se:** orçamento, prazo, quem opera e conformidade estão respondidos com número ou nome, e cada opção diz o que o cliente perde.

Diga, no fim, qual resposta sua ele deixou passar. É o que mais ensina.

## Para fixar

No fim, ele deveria conseguir dizer, sem olhar:

- O pedido é uma solução; eu pergunto pela última vez que doeu.
- Sem orçamento, prazo, quem opera e conformidade escritos, eu não desenho.
- Opção boa diz o que se perde ao escolhê-la, e quem escolhe é o cliente.
- O que fica de fora vai escrito na página.
- No meu sistema, o cliente pediu ___, e o problema era ___.

Próxima: 8.2, Caso: pagamento, assinatura e créditos de IA. Gancho: agora o cliente é o próprio Agendê, que precisa cobrar. O dinheiro entra por um lado, o acesso sai pelo outro, e no meio há uma mensagem que pode chegar duas vezes, fora de ordem ou nunca.
