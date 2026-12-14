---
name: aula-13-2
description: Aula 13.2, Resposta a incidente e comunicação. O ciclo do NIST SP 800-61r3 sobre o CSF 2.0, o plano de uma página com roteiros, conter sem destruir a prova, quando e como avisar cliente, ANPD e titular, e o incidente que vem de dentro. Carregue apenas quando o estado indicar esta aula.
user-invocable: false
---

# Aula 13.2: Resposta a incidente e comunicação

**Goal:** o aluno sai com um plano de resposta de uma página para o próprio sistema, sabe a ordem da contenção e por que a prova vem antes da limpeza, sabe quem comunica o quê ao cliente, à ANPD e ao titular, e em que prazo, e trata como incidente previsto o acesso indevido de quem já tem a chave: prestador, suporte, ex-colaborador.

Contexto para discorrer, do seu jeito: o alerta da 13.1 tocou. São duas da manhã, ele está sozinho, o coração disparado, e há um administrador no painel que ninguém criou. A mão vai para o botão de apagar. Peça que ele congele a cena: o que se ganha apagando? Cinco minutos de alívio. O que se perde é o resto da aula.

Max Burkhardt, que cuidava disso no Airbnb, resume numa frase: responda, não reaja. Quem reage apaga a conta, troca uma senha e avisa ao invasor que ele foi visto. Quem responde abre uma página escrita meses antes, num dia calmo, e segue a ordem. O fio da aula é essa página: o que é preparação e o que é resposta, o que escrever nela, como parar o dano sem queimar a prova, quem precisa ser avisado e até quando, e o caso em que o invasor tem crachá.

Sala, sem oficina; a prática é a fluência, em texto, e ela começa dentro da aula. No marco `plano`, ele já escreve a página do sistema dele; em `conter`, o roteiro da conta de admin tomada. Os outros dois roteiros e o critério de comunicação ficam para depois, por conta dele, e ele volta a este chat para a complicação. Severidade, papéis, documento de estado e postmortem são da Infraestrutura 5.5: se ele a fez, passe direto pelo trecho de papéis. Fica para depois: voltar do backup (13.3), e controlador, operador e base legal a fundo (14.1).

## Antes de começar

- **Onde estão os logs e quanto duram** (13.1): cada caderno tem a sua validade, e alguns somem em uma hora.
- **Rotacionar** (8.2): criar a chave nova, trocar em todo lugar e revogar a velha. Trocar sem revogar não fecha nada.
- **Dump:** um arquivo com o banco escrito por extenso, a estrutura e as linhas. No Supabase ele sai com `supabase db dump`. É a fotografia do banco naquela hora; a 13.3 volta a ele.
- **JWT já emitido** (4.2): derrubar a sessão impede a renovação; o token de acesso que já saiu continua valendo até vencer, em geral por até uma hora.
- **Controlador e operador:** controlador é quem decide para que os dados são usados, em geral o cliente; operador é quem trata os dados em nome dele, em geral quem construiu e mantém o sistema. O detalhe é a 14.1.

## Como explicar

### ciclo

**Comece por:** "quanto da resposta a um incêndio acontece no dia do incêndio?". Extintor, saída sinalizada e brigada treinada são de antes. No dia, só se usa o que já existe.

**A ideia:** responder a incidente tem duas metades. A **preparação** acontece o ano inteiro, sem incidente nenhum: decidir quem manda, saber o que existe, proteger. A **resposta** começa quando algo toca: perceber, agir, recuperar.

O NIST, o órgão americano de padrões, publicou em abril de 2025 a revisão 3 do seu guia de resposta, o SP 800-61. Ela organiza tudo pelas seis funções de outro documento dele, o CSF 2.0. Os nomes vêm em inglês; o que importa é o lado em que cada um cai.

**Mostre:**

```
PREPARAÇÃO, o ano todo                       RESPOSTA, quando acontece
Govern    quem decide, o que o contrato diz  Detect    perceber e entender (13.1)
Identify  o que existe e onde está           Respond   analisar, conter, erradicar, avisar
Protect   MFA, RLS, backup, log guardado     Recover   voltar ao ar, conferindo
      ▲                                             │
      └──────── cada lição volta para cá, já ───────┘
```

O guia antigo desenhava um círculo: preparar, detectar, conter, aprender no fim, recomeçar. A troca tem motivo. O círculo supunha incidentes raros e curtos, com um "fim" em que se sentava para aprender. Hoje eles são frequentes e a recuperação leva semanas ou meses. Se a lição esperar o fim, o próximo chega antes dela.

Dentro da resposta continua valendo uma ordem de trabalho: analisar, conter, **erradicar**, recuperar, aprender. A palavra que pede explicação é erradicar. Conter é parar o dano. Erradicar é tirar tudo o que o invasor deixou para voltar: o segundo administrador, a chave de API nova, a função escondida no banco. Quem pula essa etapa religa o sistema com ele dentro.

**Onde confunde:** "contive, então acabou". Conter é segurar a porta; a chave que ele copiou ainda está com ele. Por isso erradicar vem antes de recuperar, e não depois.

**Se ele travar:** cano estourado. Conter é fechar o registro. Erradicar é trocar o cano. Recuperar é abrir a água de novo. Quem abre a água sem trocar o cano já sabe o que acontece.

**Para ir mais fundo:** a tabela 1 do guia traduz as fases antigas para as funções novas. Muito material de curso e certificação ainda ensina o círculo, com os nomes da revisão 2; o trabalho é o mesmo, o desenho mudou.

### plano

**Comece por:** "são três da manhã e o seu Slack pode estar sendo lido pelo invasor. Como você fala com quem precisa, e onde está a lista de quem é?". O silêncio depois da pergunta é a aula.

**A ideia:** o plano é o que você decidiu com calma para não ter de decidir com medo. Cabe em uma página, porque trinta ninguém abre. Ela responde a cinco perguntas: quem decide, quem executa e quem comunica; para quem ligar; onde está cada log e por quanto tempo; como desligar cada peça; e quais passos seguir em cada caso.

Os três papéis existem mesmo quando há uma pessoa só. Ela troca de chapéu por escrito: "02:20, decido tirar do ar", "02:25, executando". Parece burocracia; é o que impede de pular direto para o comando.

Até aqui serve para qualquer pane. Com um atacante do outro lado, três coisas mudam:

- **O canal é outro.** Ele pode estar lendo o chat e o email da empresa. Combine antes um grupo ou telefone que não dependa das contas do trabalho.
- **O grupo que sabe é pequeno.** Pode ser alguém de dentro.
- **O plano tem cópia fora.** Se ele mora na conta que foi tomada, sumiu quando era necessário.

**Mostre:** a página, com dados fictícios.

```
PLANO DE INCIDENTE: Agenda Fácil                         revisado em 01/12
Decide: Rui    Executa: Bia    Comunica: Rui    (sozinho: os três, por escrito)
Canal do incidente: grupo no Signal, fora das contas da empresa
Ligar: cliente (responsável pelo contrato) · advogada · suporte Supabase e Vercel

LOGS      app → drain, 90 dias | Supabase Pro → 7 dias | Vercel Pro → 1 dia
PROVA     supabase db dump --remote (estrutura) e de novo com --data-only (linhas)
          exportar os logs de cada painel
DESLIGAR  site → modo manutenção | agente → flag IA=off | n8n → desativar o workflow
CÓPIA     impressa na gaveta e no gerenciador de senhas pessoal
ROTEIROS  atrás: chave vazada, conta tomada, banco exposto, agente, pacote, automação
```

A *flag* é uma chave liga-desliga que o app lê a cada pedido: muda o valor, o assistente para, sem publicar versão nova.

Os roteiros do verso têm três ou quatro linhas cada. O passo que mais se esquece em cada um:

| O que houve | O que quase todo mundo esquece |
|---|---|
| segredo vazado | confirmar que a chave velha morreu (8.2) |
| conta tomada | olhar o que ela **criou**, além de derrubar sessões e refazer o MFA |
| banco exposto | fechar o acesso primeiro, contar o que foi lido depois |
| agente comprometido | revogar os tokens das ferramentas; parar o processo não basta |
| dependência maliciosa | toda máquina que instalou conta como vazada, a do dev inclusive |
| automação comprometida | trocar as credenciais guardadas no workflow (7.5), além de desativá-lo |

Agora é a vez dele: uns dez minutos para escrever a página do sistema dele, aqui no chat. Linha que ele não sabe preencher fica com um "descobrir", e já é trabalho para amanhã.

**Onde confunde:** achar que plano é documento para empresa grande. Quem está sozinho precisa mais, porque não tem a quem perguntar. O outro engano é pôr senha na página: ela diz *onde* está cada coisa, nunca o valor.

**Se ele travar:** faça só uma linha com ele, a do "desligar". "Se eu disser agora: tire o assistente de IA do ar em dois minutos, o que você digita?" Se não sabe, achou o primeiro item do plano.

**Para ir mais fundo:** declare cedo. A PagerDuty manda acionar o processo mesmo em dúvida, porque cancelar custa pouco. E sugere um codinome sem graça para o incidente, para que quem ouvir de passagem não saiba do que se trata.

### conter

**Comece por:** a pergunta de previsão do marco, a do administrador desconhecido. Deixe ele escolher o primeiro comando.

**A ideia:** nessa hora há duas urgências que brigam. Uma é parar o dano. A outra é guardar a prova, porque dela sai a resposta para as perguntas de amanhã: desde quando, o que ele leu, o que mais criou, quem avisar. As duas disputam com um relógio: o log da Vercel no Hobby dura uma hora.

A regra que desempata é uma pergunta só: **os dados estão saindo agora?**

- **Sim:** feche a torneira primeiro, e exporte os logs logo em seguida.
- **Não:** salve a prova primeiro. São minutos: exportar os logs, tirar um dump do banco como está, print do painel.

Nos dois casos, **bloqueie ou desligue; não apague**. Servidor desligado ainda pode ser examinado. Contêiner removido leva os arquivos junto. Conta bloqueada mostra quando nasceu, o que fez e o que criou. Conta apagada responde "não encontrada".

**Mostre:** a mesma noite, de dois jeitos. (É outra noite, não a da 13.1.)

```
REAGINDO                                 RESPONDENDO
02:05 DELETE na conta estranha           02:05 ela está ativa agora? não, parada há 6 h
02:06 "resolvido", volta a dormir        02:10 exporta os logs; tira um dump, guardado fora
                                         02:20 quem a criou? a conta 88. O que ela criou?
                                               uma chave de API e outra conta
09:00 a segunda conta baixa os clientes  02:25 lista: 3 contas (a 88, que foi tomada, e as
      quem era? desde quando?                  2 estranhas), 1 chave, senha do banco
      ninguém sabe                       02:30 bloqueia e revoga a lista inteira, de uma vez
                                         02:45 confere: a chave velha responde 401
```

Olhe para os dois lados: o que a conta criou e quem criou a conta. A 88 é de alguém do time, e tudo indica que foi por ela que ele entrou. Quem revoga só as estranhas deixa essa porta aberta.

Repare também no passo das 02:25. O invasor costuma deixar mais de uma entrada. Se você fecha uma e espera meia hora para achar a outra, ele percebe e usa a segunda para apagar tudo. Foi assim na Code Spaces, em 2014, o caso da próxima aula. Por isso se faz a **lista** do que revogar e se executa numa janela só.

Enquanto isso, alguém escreve a **linha do tempo**. Ela nasce durante o incidente, não depois:

```
hora (UTC)  fato                              fonte                  quem anotou
23:04       conta 412 criada pela conta 88    audit_log, linha 5512  Bia
05:10       logs exportados, 3 arquivos       pasta do incidente     Bia
HIPÓTESE    a 88 foi tomada por senha repetida       (sem prova ainda)
```

(As 02:10 do relógio dela são 05:10 em UTC, a hora que os logs usam.) Fato tem fonte. O que não tem vai marcado como hipótese, senão amanhã alguém conta ao cliente um palpite.

Feche o "Mostre" com ele escrevendo: quatro ou cinco linhas do roteiro "a conta de um admin foi tomada", na ordem, para o sistema dele.

**Onde confunde:** dois pontos técnicos. "Derrubei a sessão, ele está fora": o JWT que ele já tem vale até vencer; se o papel é lido da tabela a cada pedido, tirar o papel corta na hora. E "faço rollback da versão": na Vercel, voltar para uma publicação anterior traz as variáveis de ambiente daquela época, inclusive a chave que você acabou de trocar.

**Se ele travar:** cena de crime no cinema. Primeiro se tira a pessoa do perigo; depois ninguém toca em nada até fotografar. Limpar o chão é a última coisa.

**Para ir mais fundo:** em nuvem, a CISA recomenda tirar um snapshot dos discos para examinar depois, e combinar a contenção por canal separado, como telefone, para não avisar o atacante. Guarde a prova onde ele não alcança e anote o hash de cada arquivo (3.1): mostra depois que ninguém mexeu. O dump é a base inteira: guarde cifrado.

### comunicar

**Comece por:** "quem tem de avisar os clientes do seu cliente: você ou ele?". Quase todo mundo erra para um dos dois lados: ou sai avisando todo mundo, ou não avisa ninguém.

**A ideia:** são três conversas, cada uma com dono.

1. **Você → o cliente que te contratou.** Se você opera o sistema para ele, é esta a sua. "Sem demora injustificada", diz a ANPD, com os fatos de que ele precisa. O contrato deveria dizer em quantas horas e para quem.
2. **O controlador → a ANPD**, a autoridade de proteção de dados. Em 3 dias úteis.
3. **O controlador → o titular**, a pessoa dona dos dados. Também em 3 dias úteis.

Se o app é seu e é você quem decide para que os dados servem, o controlador é você: a conversa 1 não existe, e a 2 e a 3 são suas.

O prazo conta do momento em que o **controlador soube que o incidente atingiu dados pessoais**. Não é do ataque, nem do fim da investigação.

Nem todo incidente obriga a comunicar. A LGPD (art. 48) fala em risco ou dano **relevante**, e o regulamento da ANPD diz quando é: o incidente pode afetar de verdade a vida da pessoa **e** envolve pelo menos um destes: dado sensível; de criança, adolescente ou idoso; financeiro; de autenticação, como senha; protegido por sigilo; ou em larga escala.

E se ainda não se sabe tudo? Comunica-se o que se sabe, explicando o que falta, e completa-se em até 20 dias úteis.

**Mostre:** a primeira mensagem ao cliente, que é a que ele vai escrever um dia.

```
Segunda, 14/12, 10h40
Identificamos hoje às 9h15 que os anexos das fichas de saúde ficaram acessíveis por
link público, sem login. O acesso foi fechado às 9h50.
O que sabemos: 212 fichas, de alunos matriculados em 2026.
O que ainda não sabemos: se foram abertas, por quem e desde quando. Os logs que temos
cobrem 7 dias; já foram salvos e estão sendo analisados.
Por que isto é urgente para a escola: são dados de saúde de crianças. A comunicação à
ANPD e às famílias cabe à escola e tem prazo curto. Sugerimos acionar o jurídico hoje.
Próxima atualização nossa: hoje, 17h.
```

Leia com ele o que o texto **não** diz. Não diz "nenhum dado foi acessado". Essa frase só pode ser dita por quem tem log do período inteiro. Sem isso, a frase honesta é "até agora não encontramos evidência, e seguimos verificando". A Okta da 13.1 precisou corrigir o alcance em público; a primeira versão é a que todo mundo lembra.

**Onde confunde:** no sistema de um cliente, "como fui eu que causei, eu comunico a ANPD". Causar não muda de quem é o dever; passar por cima do cliente só cria duas versões. E "vou esperar a investigação acabar": é o jeito mais comum de perder o prazo, e quem o perde é o cliente.

**Se ele travar:** a oficina que descobre um defeito no freio. Ela liga para o dono do carro na hora, com o que sabe. Quem avisa a família que anda no carro é o dono. A comparação para aí: na LGPD, o dono tem prazo e regra do que dizer.

**Para ir mais fundo:** a regra é a Resolução CD/ANPD 15/2024. O prazo dobra para agente de pequeno porte, mas não conte com isso sem o jurídico: fica de fora quem passa do teto de receita ou faz tratamento de alto risco, e dado de saúde ou de criança em larga escala entra aí. O aviso ao titular é em linguagem simples e direto a ele: que dados, que proteção eles tinham, quais os riscos, o que foi e será feito, quando se soube, com quem falar. O controlador guarda o registro de **todo** incidente por 5 anos, inclusive o que decidiu não comunicar. Dado que saiu cifrado e ilegível pesa a favor na avaliação. Enquadrar o caso é trabalho do jurídico; o seu é entregar os fatos e a hora de cada um.

### de-dentro

**Comece por:** a tela de suporte do sistema dele, ou a que ele faria. "Quantos clientes um atendente consegue abrir num dia? E quem ficaria sabendo se ele abrisse todos?"

**A ideia:** tudo o que a trilha montou até aqui separa quem tem permissão de quem não tem. Agora imagine que a pessoa **tem**. É o atendente que recebe dinheiro para copiar cadastros, o prestador que saiu brigado e ainda entra, o sócio curioso. O login é dele, o MFA é dele, a policy diz que pode. Nenhum alarme de invasão toca, porque não há invasão.

O que denuncia é o **jeito de usar**: volume fora do comum, ou consulta sem um motivo ao lado. E o que limita o dano é o acesso ter o tamanho da tarefa.

**Mostre:** a mesma tela, dos dois jeitos.

```
ANTES   busca livre por nome → cadastro completo: CPF, endereço, documento, histórico
        registro: nenhum

DEPOIS  abre pelo número do chamado → só o cliente daquele chamado
        CPF ***.444.777-**   [mostrar] → pede o motivo e grava quem, quando e por quê
        limite: 40 cadastros por hora; passou, trava e avisa o responsável
```

Junte três hábitos. O acesso do seu próprio time ao dado do cliente tem prazo e registro. Quem sai perde tudo no mesmo dia, com a lista de contas da 10.1 na mão. E o combinado com o usuário final vem **antes** do incidente: diga no app, com todas as letras, o que o seu suporte nunca pede. Porque é nisso que o dado roubado vira: alguém liga sabendo nome, plano e último pedido, e a vítima acredita.

**Onde confunde:** tratar como credencial roubada. Trocar a senha do atendente não resolve nada quando o atendente é o problema. Outro engano é responder com desconfiança geral: o registro de consultas protege também quem é honesto, porque mostra que não foi ele.

**Se ele travar:** o caixa do banco. Ele tem a chave da gaveta, e ninguém acha ofensivo que exista limite por saque, câmera e conferência no fim do dia.

**Para ir mais fundo:** um caso isolado pede sempre a pergunta "quem mais?". Se um atendente foi procurado, os colegas provavelmente também foram. E a análise depois do incidente, o **postmortem sem culpa**, procura o que no sistema permitiu, e não só quem fez: a pessoa responde pelo que fez, a tela aberta continua lá para a próxima.

## Marcos

`node .claude/scripts/trilha.js milestone 13.2 <id>`:

- `ciclo`: ele explica o que é preparação e o que é resposta no modelo do CSF 2.0, e por que erradicar vem antes de recuperar.
- `plano`: ele sabe o que cabe na página, por que o canal do incidente não é o de sempre e onde fica a cópia do plano.
- `conter`: ele ordena preservar, conter e limpar, e sabe quando conter passa na frente. *Previsão, antes:* às 2h você vê um admin que ninguém criou no painel de uma imobiliária de Florianópolis, parado há seis horas. Qual é a sua primeira ação, e o que se perde se for `DELETE`? Caça quem apaga a conta e, com ela, a resposta a "quem a criou, o que ela fez e o que mais criou".
- `comunicar`: ele sabe quem comunica, o que dispara o prazo e desde quando ele corre. *Aplicação:* você mantém o sistema de um laboratório de exames de Belém; na segunda, descobre que os laudos dos pacientes ficaram públicos. Quem avisa quem, e o que você manda hoje, se ainda não sabe quantos foram lidos? Boa resposta: ele avisa o laboratório hoje, com o que sabe e o que falta; o laboratório, controlador, comunica à ANPD e aos pacientes, porque é dado de saúde. Caça quem escreve direto à ANPD e quem espera a investigação acabar.
- `de-dentro`: ele aponta no sistema dele o que um atendente vê e o que ficaria registrado. *Conceito:* por que MFA, RLS e WAF não teriam parado os atendentes da Coinbase? Conte o caso antes. Caça quem trata ameaça interna como caso de credencial roubada.

## Caso real

Coinbase, dezembro de 2024 a maio de 2025. Conte no meio de `de-dentro`, depois da tela de suporte.

Criminosos subornaram atendentes terceirizados do suporte. Eles entregaram dados de 69.461 clientes: nome, endereço, telefone, email, imagem de documento, saldo e histórico. Senha e chave privada não saíram. Pergunte se faltou alguma coisa para o golpe. Não faltou: sabendo tudo aquilo, os criminosos se passaram pela empresa e convenceram clientes a mandar o dinheiro.

Agora o relógio. A violação é datada de 26 de dezembro. Nos meses seguintes, o monitoramento pegou consultas sem motivo, e a empresa demitiu os envolvidos. O tamanho da história só apareceu em 11 de maio, num email de extorsão: 20 milhões de dólares para não publicar. A Coinbase recusou, ofereceu os mesmos 20 milhões por informação que levasse à prisão deles e estimou o custo total entre 180 e 400 milhões.

A lição: cada consulta, sozinha, parecia trabalho. O abuso estava no conjunto. No Brasil, em julho de 2025, a polícia de São Paulo prendeu um funcionário da C&M Software, que liga instituições financeiras ao Pix, suspeito de ter recebido R$ 5 mil para ceder o acesso e mais R$ 10 mil para ajudar nos desvios.

## Fluência

Em texto, aqui, em três tempos. Se ele não tem um sistema em uso, vale o Balcão, como se fosse de um cliente.

1. **Durante a aula:** o plano de uma página (sem segredo, com papéis no lugar de telefones), no marco `plano`, e o roteiro "a conta de um admin foi tomada", em `conter`.
2. **Depois, por conta dele:** os roteiros "a chave secreta do Supabase vazou" e "um atendente consulta o que não devia", e o critério: em que caso a ANPD e os titulares são avisados, por quem, em que prazo, e em quanto tempo ele avisa o cliente, se houver um.
3. **Na volta a este chat:** ele cola tudo, e vem a complicação.

Você escolhe um roteiro, narra uma complicação ("são 3h, o log já expirou", "o atacante criou outra chave") e vê se o plano aguenta.

Passa se o plano tem papéis, contatos, canal alternativo e onde está cada log com a retenção; se cada roteiro põe os passos em ordem, com a prova preservada antes da limpeza e uma conferência de que a contenção pegou; e se está dito quem comunica cada parte, pelo contrato ou porque o controlador é ele. Registre com `fluencia 13.2 passou|nao-passou <tentativas>`.

## Para fixar

No fim, ele deveria conseguir dizer, sem olhar:

- A maior parte da resposta acontece antes do incidente; no dia, eu sigo uma página.
- Se os dados estão saindo agora, fecho a torneira primeiro; se não, salvo a prova primeiro. Nunca apago.
- Faço a lista de tudo o que vou revogar e revogo de uma vez, depois confiro que morreu.
- Se o sistema é de um cliente, aviso hoje, com o que sei, e quem fala com a ANPD e com as pessoas é ele; se o app é meu, sou eu. O prazo é de 3 dias úteis.
- No meu sistema, um atendente consegue ver ___ clientes por hora, e quem ficaria sabendo é ___.

Onde isso entra: no próximo contrato, a cláusula que diz em quantas horas ele avisa o cliente de um incidente e para quem.

Próxima: 13.3, Backup, recuperação e ransomware. Gancho: hoje você tirou o atacante; na próxima, descobre que a primeira coisa que ele procurou foi o seu backup.
