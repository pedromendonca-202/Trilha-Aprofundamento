---
name: aula-1-3
description: Aula 1.3, Requisitos e atributos de qualidade mensuráveis. O aluno traduz "tem que ser rápido e nunca cair" em poucas características priorizadas, escreve cenários com medida, combina um SLO com orçamento de erro, define RPO e RTO e estima carga e custo de LLM com as contas à mostra. Carregue apenas quando o estado indicar esta aula.
user-invocable: false
---

# Aula 1.3: Requisitos e atributos de qualidade mensuráveis

**Goal:** o aluno sai de um pedido vago de cliente com três a sete características escolhidas, cada uma escrita como um cenário que se pode testar; um SLO com o orçamento de erro que ele permite; RPO e RTO decididos; e uma conta, em ordem de grandeza, que vai de usuários a reais por mês.

Contexto para discorrer, do seu jeito: abra com a reunião. A diretora da rede Bem Viver, quarenta clínicas, gostou do Agendê. Na saída, diz: "só precisa ser rápido, seguro e não cair, tá?". Rafa anota as três palavras e responde "claro". Três meses depois, a tela abre em dois segundos (ele acha rápido, ela não), o sistema ficou fora por quarenta minutos num domingo (ele acha normal, ela não), e alguém apagou a agenda de uma unidade por engano, e a pergunta "dá para voltar só a dela?" ficou sem resposta. Ninguém mentiu na reunião. As três palavras não queriam dizer nada.

A 1.2 ensinou a comparar opções por características. Falta dizer *quanto* de cada uma, porque é o número que decide: "responder em um dia" e "responder em um segundo" são dois sistemas diferentes. A aula vai do pedido à característica, da característica ao cenário, do cenário à promessa, e termina na conta que mostra se a promessa cabe no preço. Fica para depois: testar a restauração (5.7), medir a carga (5.4), escolher o modelo (7.7).

## Antes de começar

- **Característica** (1.2): uma qualidade que o sistema tem além da função. "Marcar consulta" é função; "em menos de um segundo" é característica.
- **Tudo é troca** (1.2): pedir o máximo em todas é não ter escolhido nenhuma.
- **p95** (1.1): 95 de cada 100 pedidos levaram até aquele tempo. É com percentil que se combina velocidade, e não com média.
- **Token:** o pedaço de texto que o LLM lê e escreve, e a unidade em que ele cobra. Uma palavra dá um ou dois.

## Como explicar

### identificar-e-priorizar

**Comece por:** a frase da diretora. "Rápido, seguro e não cair." Pergunte o que ele perguntaria de volta antes de sair da sala.

**A ideia:** o cliente diz funções com clareza ("quero que o paciente remarque sozinho") e qualidades com adjetivo. O trabalho é traduzir, em três passos.

Primeiro, **ouvir a consequência** atrás do adjetivo. "O que acontece se ficar fora numa segunda às oito?" rende mais que "qual a disponibilidade desejada?".

Segundo, **somar o que ninguém disse**. As características **implícitas** não aparecem na reunião porque parecem óbvias, ou porque ninguém pensou nelas. O Agendê guarda dado de saúde, que a LGPD classifica como dado pessoal sensível (art. 5º, II); isso é requisito, com ou sem a palavra na ata. E há quatro que quase todo mundo esquece até o dia em que precisa: **restaurar um cliente só**, **exportar** o que é dele, **apagar** quando ele pedir e **saber quem mexeu**.

Terceiro, **escolher poucas**, de três a sete. Levar uma característica ao máximo custa dinheiro, tempo ou outra característica. O filtro é uma pergunta: *se eu tirar este requisito, o desenho muda?* Se muda, ele é **significativo para a arquitetura**. Se não muda, é um cuidado normal de código.

**Mostre:** a reunião, traduzida.

| Ela disse, ou não disse | O que é | Muda o desenho? |
|---|---|---|
| "Segunda às oito todo mundo abre a agenda" | desempenho no pico | sim |
| "Se cair, a recepção anota no papel por uma hora, sem drama" | disponibilidade: alta, e não extrema | sim, **para mais simples** |
| "O paciente fala com a gente às onze da noite" | atendimento fora do horário, sem ninguém olhando | sim |
| (nada) dado de saúde | privacidade e registro de acesso | sim |
| (nada) "voltar só uma unidade" | recuperação por cliente | sim |
| (nada) quanto pode custar cada conversa | custo | sim |
| "Queremos a nossa cor" | uma configuração | não |

A segunda linha vale ouro. Uma hora no papel é aceitável, e isso dispensa meses de trabalho para um sistema que "nunca cai". Requisito bom também *tira* coisa do desenho.

**Onde confunde:** marcar tudo como prioridade alta. Para desempatar, ponha duas em conflito: "se a clínica do lado estiver com um pico, prefiro a sua agenda lenta ou o atendimento por IA desligado por dez minutos?". A resposta é a prioridade.

**Se ele travar:** pense no pior telefonema que o cliente poderia dar. "Apareceu o prontuário de outra pessoa", "sumiu a semana inteira", "a conta veio cinco vezes maior". Cada telefonema é uma característica.

**Para ir mais fundo:** duas listas servem de conferência, para achar o que faltou, e nunca como formulário a preencher. A ISO/IEC 25010, na versão de 2023, tem nove: adequação funcional, eficiência de desempenho, compatibilidade, capacidade de interação, confiabilidade, segurança, manutenibilidade, flexibilidade e segurança física. A AWS organiza seis pilares: excelência operacional, segurança, confiabilidade, desempenho, custo e sustentabilidade.

### cenario-mensuravel

**Comece por:** escreva "o sistema deve ser rápido" e pergunte: "como você provaria que está cumprido? E que não está?".

**A ideia:** uma característica vira requisito quando duas pessoas, olhando a mesma medida, chegam à mesma resposta. O jeito de chegar lá é contar uma história curta com cinco partes, o **cenário de qualidade**: *quem* provoca, *o que* acontece, *em que situação*, *como o sistema responde* e *com que medida*. A situação é a parte que todos pulam, e é ela que muda o desenho: em "às 3 da manhã, com um usuário" qualquer sistema é rápido.

**Mostre:**

```
vago       A agenda deve carregar rápido.

cenário    Quem        a recepção de qualquer unidade
           O que       abre a agenda do dia
           Situação    segunda às 8h, com as 40 unidades abrindo ao mesmo tempo
           Resposta    a tela aparece com as consultas do dia
           Medida      p95 até 1 s, medido no servidor

falha      Quando o provedor do LLM fica 10 minutos fora (o que), num dia normal (situação),
           a mensagem do paciente é guardada, ele recebe "já respondo" em até 30 s, e
           nenhuma se perde (medida: zero mensagem sem resposta uma hora depois).

mudança    Trocar o provedor de WhatsApp leva até 5 dias de trabalho e mexe em um módulo só.
```

O terceiro tipo surpreende: também se mede o quanto custa *mudar*. É a única maneira de "fácil de manter" deixar de ser opinião.

Recuperação tem duas medidas próprias, que todo cliente entende quando se desenha a linha do tempo:

```
 última cópia boa          desastre                      serviço de volta
 ───────●─────────────────────✗──────────────────────────────●───────►
        └──── o que se perdeu ─┘└──── quanto tempo parado ────┘
              RPO: o máximo que     RTO: o máximo que
              se aceita perder      se aceita ficar parado
```

**RPO** é quanto dado se aceita perder. **RTO** é em quanto tempo o serviço volta. São independentes, e cada um tem um preço. No Supabase, com o backup diário do plano Pro, a cópia pode ter quase um dia: o RPO real é de até 24 horas. Baixar isso para uns dois minutos é um adicional (*point-in-time recovery*), a partir de uns US$ 100 por mês. Se a clínica diz "não posso perder nenhuma consulta", o próximo assunto é esse valor.

**Onde confunde:** achar que RPO e RTO respondem por "voltar um cliente só". A restauração do Supabase volta o projeto **inteiro** ao passado, com todos os clientes, e o deixa fora do ar enquanto acontece. Se a unidade de Santos apagou a agenda, ninguém vai apagar a manhã das outras 39 para consertar. O caminho é restaurar a cópia num projeto novo e trazer de lá só as linhas de Santos. É outro cenário, e pede outro desenho (5.7 e 6.1).

**Se ele travar:** comece pela medida e volte. "Com qual número você ficaria com vergonha?" Se quatro segundos dá vergonha e dois não, o limite está entre eles.

**Para ir mais fundo:** a forma longa, do Instituto de Engenharia de Software da Carnegie Mellon, tem seis partes: inclui *qual pedaço do sistema* é atingido. O arc42, modelo aberto de documentação, separa cenários de uso e de mudança, e os trata como critério de aceite.

### slo-e-orcamento-de-erro

**Comece por:** "quantos minutos por mês o seu sistema pode ficar fora?". Se ele disser "zero", pergunte quanto pagaria por isso, e se a internet do cliente dele cumpre.

**A ideia:** três siglas parecidas, em três frases. O **indicador** (SLI) é o que se mede: que parte dos pedidos deu certo. O **objetivo** (SLO) é o número que você quer manter: 99,5% no mês. O **contrato** (SLA) é a promessa com consequência se falhar, multa ou desconto. O objetivo é interno e mais apertado que o contrato, para haver tempo de reagir.

A parte que muda o comportamento é o avesso do número. Se o objetivo é 99,5%, então 0,5% de falha está **permitido**: é o **orçamento de erro**. Ele existe para ser gasto, em publicação nova, migração, experiência. Enquanto sobra, avance. Quando acaba, pare de mudar e conserte. A discussão "podemos publicar na sexta?" deixa de ser coragem contra medo e vira leitura de saldo.

**Mostre:** 30 dias têm 43.200 minutos.

| Objetivo | Pode falhar por mês | O que isso exige |
|---|---|---|
| 99% | 7 h 12 min | alguém ver no dia seguinte |
| 99,5% | 3 h 36 min | alerta, e alguém no horário comercial |
| 99,9% | 43 min | alerta que acorda alguém, e volta rápida à versão anterior |
| 99,99% | 4 min | ninguém humano reage a tempo: tudo automático e duplicado |

E a conta que derruba promessas. Se um pedido precisa de quatro serviços, e cada um cumpre 99,9%, o conjunto fica em 0,999 × 0,999 × 0,999 × 0,999, ou 99,6%: quase três horas por mês, com ninguém descumprindo nada. **Você não consegue prometer mais que a corrente de que depende**, a não ser que o desenho aguente um elo faltando, como no cenário "já respondo".

**Onde confunde:** medir se o servidor está ligado. Servidor de pé respondendo erro conta como fora. Conte pedidos: dos que chegaram, quantos foram atendidos certo e a tempo? Para o Agendê: "99,5% das mensagens de pacientes recebem resposta em até 30 s, por mês".

**Se ele travar:** a mesada. O orçamento de erro é um dinheiro que você *pode* gastar com risco. Não gastar nada também é sinal: o time está com medo de mudar, ou o objetivo está frouxo.

**Para ir mais fundo:** o livro de confiabilidade do Google recomenda ter o mínimo de objetivos e não copiar o desempenho atual como meta. E conta que um serviço interno, o Chubby, chegou a ser derrubado de propósito, porque funcionava bem demais e os outros times passaram a supor que nunca cairia. Medir isso no dia a dia, com painel e alerta, é assunto da trilha de Infraestrutura.

### custo-como-requisito

**Comece por:** "se o seu melhor cliente dobrar o uso amanhã, você ganha ou perde dinheiro?".

**A ideia:** custo costuma ser descoberto na fatura. O *Frugal Architect*, conjunto de sete leis apresentado por Werner Vogels, da Amazon, começa por aí: custo é **requisito**, ao lado de segurança e disponibilidade, e se decide no desenho. A segunda lei completa: dura o sistema cujo custo acompanha o que o negócio ganha.

No software de antes, um cliente a mais quase não custava. Com LLM, **cada uso custa**, e os clientes não usam igual. Por isso a medida que importa não é a fatura do mês; é o **custo por cliente**, posto ao lado do que ele paga.

**Mostre:** três clientes do Agendê, no mesmo desenho, com dois modelos. As contas saem do próximo marco.

| Cliente | Chamadas ao LLM por mês | Com um modelo pequeno | Com um modelo médio |
|---|---|---|---|
| Salão da Praça (10 conversas por dia) | 1.800 | R$ 4 | R$ 82 |
| Clínica Aurora (40) | 7.200 | R$ 16 | R$ 328 |
| Rede Bem Viver (2.400) | 432.000 | R$ 985 | R$ 19.700 |

Se a Aurora paga R$ 199 por mês, a última coluna é prejuízo em todo cliente parecido com ela, e vender mais piora. Ninguém escreveu "o Agendê deve dar prejuízo"; alguém escolheu o modelo na semana do protótipo. O requisito que evita isso cabe numa linha: *"o LLM custa até 15% do que o cliente paga; acima disso, avisa"*.

**Onde confunde:** "otimizo depois". Trocar uma consulta lenta depois é barato. Mudar o preço de contrato assinado, ou o modelo a que os clientes se acostumaram, não.

**Se ele travar:** uma pizzaria com rodízio a preço fixo. Funciona enquanto a média come pouco. Você precisa saber quanto custa o cliente que come muito.

**Para ir mais fundo:** a quarta lei diz que sistema sem observação leva a custo desconhecido: grave, em cada chamada ao LLM, de qual cliente ela foi e quantos tokens gastou. Sem isso a tabela acima não se monta depois. E custo, energia e tokens andam juntos: o que se economiza aqui é também o pilar de sustentabilidade da AWS.

### estimativa

**Comece por:** a previsão do marco. Peça o chute e anote.

**A ideia:** estimar é multiplicar números arredondados para descobrir a **ordem de grandeza**: são dezenas, milhares ou milhões? Errar por 3 ou até por 10 não muda o desenho. Errar por 1.000 muda tudo. A cadeia é sempre a mesma: **pessoas → pedidos → dados e tokens → reais**. Cada seta é uma multiplicação, com a suposição escrita ao lado, para alguém poder discordar.

**Mostre:** o Agendê com 30 clínicas do tamanho da Aurora.

```
suposições   40 conversas por dia em cada clínica · 6 chamadas ao LLM por conversa
             3.000 tokens de entrada (instruções, agenda, histórico) e 200 de saída

chamadas     30 × 40 × 6                         =   7.200 por dia  ≈ 216 mil por mês
ritmo        7.200 em 10 horas de movimento      ≈   0,2 por segundo; no pico, 10×: 2
ao mesmo     2 por segundo × 5 s cada uma        ≈   10 chamadas abertas ao mesmo tempo
tempo
dados        7.200 × 2 mensagens × 1 KB          ≈   14 MB por dia, 5 GB por ano
tokens       216 mil × 3.000 e × 200             ≈   650 milhões de entrada, 43 milhões de saída
```

| Modelo (22/12/2026, por milhão de tokens) | Entrada | Saída | Por mês | Por clínica |
|---|---|---|---|---|
| Claude Haiku 5.5: US$ 0,10 e US$ 0,50 | US$ 65 | US$ 22 | US$ 86, ou R$ 490 | R$ 16 |
| Claude Sonnet 5.6: US$ 2 e US$ 10 | US$ 1.296 | US$ 432 | US$ 1.728, ou R$ 9.850 | R$ 328 |

(Dólar a R$ 5,70: a cotação do Banco Central no mesmo dia, R$ 5,66, arredondada.)

Agora leia o que a conta *decide*. Dois pedidos por segundo e 5 GB por ano: um Postgres pequeno dá conta por anos, e quem propuser dividir o banco está resolvendo o problema de outra pessoa. Dez chamadas de cinco segundos abertas ao mesmo tempo: vale olhar o limite do provedor. E o custo: o modelo muda a conta em vinte vezes; a hospedagem quase não aparece. Foi isso que vinte minutos de aritmética compraram.

**Onde confunde:** precisão falsa. "US$ 86,40" não é melhor que "uns 90 dólares"; é pior, porque parece medido. Arredonde sem dó e guarde a energia para a suposição que mais pesa. Aqui são os 3.000 tokens de entrada: se o histórico inteiro for junto em toda mensagem, viram 15.000.

**Se ele travar:** um dia tem 86.400 segundos; use 100 mil. Um milhão de pedidos por dia são uns dez por segundo. Com isso já se refuta metade dos "precisamos escalar".

**Para ir mais fundo:** a conta acima é o preço cheio. Reaproveitar o começo igual do prompt (*cache*) derruba a entrada, e o pensamento do modelo é cobrado como saída e pode multiplicá-la. As duas coisas são da 7.7. "Chamadas por segundo × duração = quantas ao mesmo tempo" tem nome, lei de Little, e volta na 5.4.

## Marcos

`node .claude/scripts/trilha.js milestone 1.3 <id>`:

- `identificar-e-priorizar`: ele traduz adjetivo em característica, soma as implícitas (dado de saúde, restaurar um cliente, exportar, apagar, auditar) e corta para poucas com a pergunta "o desenho muda?". Caça quem quer tudo no máximo.
- `cenario-mensuravel`: ele escreve um cenário com quem, o quê, situação, resposta e medida, e separa RPO de RTO. *Aplicação:* no sistema dele, transforme "não pode perder dado" num cenário com RPO e RTO. Depois pergunte: com o backup que ele tem hoje, esse RPO é verdade? Caça quem escreve medida sem situação, e quem nunca olhou de quando é o último backup.
- `slo-e-orcamento-de-erro`: ele explica o orçamento como permissão para arriscar e faz a conta em minutos. *Conceito:* o objetivo do Agendê é 99,9% no mês. No dia 10, uma queda de 35 minutos. Na sexta, dia 12, Rafa quer publicar uma mudança grande na agenda. O que o saldo diz, e o que ele faria se o objetivo fosse 99,5%? Caça quem responde pelo medo ou pelo dia da semana, e não pelo saldo.
- `custo-como-requisito`: ele fala em custo por cliente ao lado do preço, e escreve o limite como requisito. Caça quem olha só a fatura total.
- `estimativa`: ele monta a cadeia com as suposições à vista e diz que decisão ela toma. *Previsão, antes:* 30 clínicas, cada uma com 40 conversas por dia pelo WhatsApp, respondidas por um LLM. Quanto por mês, em reais: dezenas, centenas, milhares ou dezenas de milhares? E o que mais pesa nessa conta? Caça quem não consegue chutar, e quem acha que o caro é a hospedagem.

## Caso real

Atlassian, abril de 2022. Um script de manutenção devia desligar um aplicativo antigo em alguns clientes. A equipe que pediu passou, por engano, os números de identificação dos *sites* inteiros, e não os do aplicativo. Em 23 minutos, 883 sites de 775 clientes foram apagados. Havia backup, e bom: o combinado era perder no máximo uma hora, e a perda ficou em cinco minutos. O RPO foi cumprido. O RTO, não: alguns clientes ficaram até 14 dias sem o serviço.

O motivo é o cenário que ninguém tinha escrito. Eles sabiam restaurar todo mundo num ambiente novo, e devolviam com frequência um cliente ou outro que apagava os próprios dados. Não tinham, de forma automática, o caso do meio: *centenas* de clientes de volta para dentro de um ambiente que continuava em uso, com os dados dos outros ao lado. Conte depois do marco `cenario-mensuravel` e devolva a pergunta: "se a unidade de Santos apagar a agenda hoje, quanto tempo você leva para devolver só a dela?".

## Fluência

No caderno, em `caderno/01-requisitos.md`, uns 30 minutos. Pode chutar: suposição escrita vale mais que silêncio.

1. **Cinco cenários de qualidade** do sistema-âncora, com as cinco partes. Pelo menos um de falha e um de recuperação.
2. **Dois SLOs** da jornada mais importante, um de "deu certo" e um de tempo (p95), com o orçamento de erro do mês em minutos ou em pedidos.
3. **RPO e RTO**, e uma linha dizendo se o backup de hoje os cumpre.
4. **A estimativa**, com a conta à mostra: usuários, pedidos, tokens (se houver LLM; se não, dados), reais por mês, reais por cliente.

**Passa se:** (1) cada cenário tem situação e medida numérica; (2) ao menos um é de recuperação (RPO e RTO, ou restaurar um cliente só); (3) a estimativa mostra a cadeia inteira, de usuários a reais, com as suposições escritas, e diz uma decisão que ela apoia.

Registre com `fluencia 1.3 passou|nao-passou <tentativas>` e o motivo.

Se ele perguntar para que serve tanto papel: os cenários viram as colunas da tabela de troca (1.2), os motivos das decisões escritas (1.4), os testes de carga (5.4) e a conversa com o cliente (8.1). É o arquivo do caderno que mais volta.

## Para fixar

No fim, ele deveria conseguir dizer, sem olhar:

- "Rápido" não é requisito; "p95 até 1 segundo, segunda às 8h, com todas as unidades" é.
- RPO é quanto dado eu aceito perder, RTO é quanto tempo aceito ficar parado, e nenhum dos dois responde por voltar um cliente só.
- Orçamento de erro é a falha que eu me permiti; enquanto sobra, mudo; quando acaba, conserto.
- Não prometo mais que a corrente de serviços de que dependo.
- No meu sistema, cada cliente custa uns ___ por mês, e o que mais pesa nessa conta é ___.

Próxima: 1.4, Registrar e desenhar: ADR e C4. Gancho: ele já tem decisões, números e motivos. Daqui a seis meses, quem vai lembrar deles, e onde o agente vai ler?
