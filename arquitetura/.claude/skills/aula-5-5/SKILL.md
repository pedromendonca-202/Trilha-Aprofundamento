---
name: aula-5-5
description: Aula 5.5, Projetar para observar. O aluno desenha o sistema para responder com prova "o que aconteceu com a mensagem X?", com estados gravados no banco, um identificador que atravessa a fila e os terceiros, o cliente no trace e não na métrica, e um limite de falha que decide o que o time faz na semana. Carregue apenas quando o estado indicar esta aula.
user-invocable: false
---

# Aula 5.5: Projetar para observar

**Goal:** o aluno escolhe um fluxo crítico do sistema dele, escreve a pergunta que um cliente vai fazer sobre ele e desenha onde fica a resposta: que estados são gravados, que identificadores atravessam a fila e os terceiros, o que vai em log, em métrica e em trace. E sabe dizer a partir de que número o time para de lançar novidade e conserta.

Contexto para discorrer, do seu jeito: a Clínica Aurora liga. Uma paciente escreveu no WhatsApp às dez da manhã, perguntando se havia horário, e ninguém respondeu. Ela marcou em outro lugar. "O que aconteceu com a mensagem dela?"

Rafa abre os logs. Há milhares de linhas, e uma delas diz `resposta enviada`. Enviada para quem? O painel de erros está vazio. O gráfico de mensagens do dia está lindo. Depois de uma hora, a resposta honesta é "parece que foi". O sistema fala muito e não responde.

A causa não é falta de ferramenta. Faltou desenho: ninguém perguntou, na hora de construir, que pergunta seria feita depois. A aula começa com dez minutos de vocabulário e vai para as decisões que nenhuma ferramenta toma por ele. Instalar e operar coletor, painel e alerta é assunto da trilha de Infraestrutura. O que pode ou não ser gravado de um paciente volta na 6.5.

## Antes de começar

- **Fila e worker** (5.2): a mensagem entra pela API, espera na fila e é tratada por outro programa, em outro processo.
- **Webhook** (3.3): o provedor chama uma rota sua para contar algo que aconteceu depois. O WhatsApp aceita o envio na hora e só mais tarde avisa se entregou.
- **SLO** (1.3): a meta escrita para um número que o usuário sente, como "99,5% das mensagens respondidas em até um minuto".

## Como explicar

### revisao-sinais

**Comece por:** três perguntas sobre a mesma manhã. "Quantas mensagens falharam hoje?" "Que erro deu às 10h02?" "Onde a mensagem da paciente ficou parada?" Pergunte se um lugar só responderia às três.

**A ideia:** são três perguntas de naturezas diferentes, e cada uma tem o seu registro.

- **Métrica** é um número somado ao longo do tempo: mensagens por minuto, falhas por minuto. Barata, ótima para gráfico e alarme. Não sabe dizer *qual*.
- **Log** é uma anotação de um acontecimento: a hora, o que houve, com quem. Boa para detalhe, ruim para ver o conjunto.
- **Trace** é o caminho de **um** pedido por todas as peças. Cada pedaço do caminho se chama **span**: um nome, um começo, um fim e algumas etiquetas, os **atributos**. O trace é a coleção de spans com o mesmo `trace_id`.

E o que vigiar? Para cada serviço, comece com três números: quantos pedidos, quantos com erro, quanto demoram. É o método **RED** (*rate, errors, duration*). Para cada recurso, como o banco, outros três: quanto está ocupado, quanto há esperando, quantos erros (**USE**). O livro de SRE do Google soma os dois jeitos em quatro "sinais dourados": latência, tráfego, erros e saturação, que é a utilização da aula passada.

**Mostre:** um trace de verdade, desenhado em texto. Uma mensagem no Agendê, do laboratório desta aula. O recuo diz quem chamou quem; a barra, quando.

```
api     POST /mensagens            |=                                       | 7 ms
api       send responder           |=                                       | 4 ms
worker      process responder      |                              ==========| 886 ms
worker        chat modelo-falso    |                              ========  | 707 ms
worker        enviar whatsapp      |                                      ==| 171 ms
                                    0                                   3,7 s
```

Esse desenho se chama **cascata**. Peça que ele leia antes de explicar. O LLM demorou 0,7 s, o envio, 0,2 s, e a pessoa esperou 3,7 s. Onde está o resto? No **vazio** do meio: a mensagem ficou quase 3 segundos na fila, atrás de outras. Nenhum log mostraria isso, porque nada aconteceu ali.

**Onde confunde:** "vou trocar de modelo, a IA está lenta". A cascata mostra que trocar o modelo por um duas vezes mais rápido tiraria 0,35 s de 3,7. Um worker livre naquela hora tiraria quase 3.

**Se ele travar:** a encomenda. A métrica é "entregamos 940 hoje, 12 atrasaram". O log é o carimbo em cada balcão. O trace é a página de rastreio da **sua** caixa, com todos os carimbos em ordem.

**Para ir mais fundo:** o padrão aberto para produzir os três é o **OpenTelemetry**: o código usa uma biblioteca só, e o destino (Jaeger, Grafana, um serviço pago) se troca por configuração. Para chamadas de LLM há nomes combinados, como `gen_ai.request.model` e `gen_ai.usage.input_tokens`; com eles no span, tempo e custo da conversa aparecem no mesmo lugar. O texto da conversa **não** vai junto por padrão, e deve continuar assim numa clínica.

### pergunta-das-3h

**Comece por:** a ligação da Aurora. "Antes de olhar qualquer log: quais são as respostas possíveis para 'o que aconteceu com a mensagem?'". Escrevam a lista juntos. Ela é a máquina de estados.

**A ideia:** a maioria dos sistemas **deduz** o que aconteceu. Há uma linha `resposta enviada`, então deve ter ido. Log é um diário que ninguém é obrigado a escrever: pode faltar, pode ter vencido, pode dizer uma coisa e o banco outra.

O contrário é **gravar o estado**. A mensagem tem um número pequeno de situações possíveis, e cada mudança vira uma linha no banco, com a hora. Isso é uma **máquina de estados**: a lista das situações e de quais mudanças são permitidas.

```
recebida ──► respondida ──► enviada ──► entregue
                                   └──► nao_entregue
```

Repare no último passo. "Enviada" quer dizer que o provedor **aceitou**. "Entregue" quer dizer que chegou. Quem junta os dois estados num só perde exatamente a resposta que a Aurora pediu.

O método, então, é ao contrário do comum. Primeiro a pergunta que vão fazer às três da manhã, sobre um item só: uma mensagem, um pagamento, um agendamento. Depois, a consulta que responde. Por último, o que o código precisa gravar para ela funcionar.

**Mostre:** o que o Agendê passou a responder, com uma consulta pelo id da mensagem.

```
antes   log do worker:  "resposta enviada para +55 11 9...."        (há 5 iguais)

depois  select em, estado, id_provedor, detalhe from mensagem_estados where mensagem_id = 'msg-3' order by id;
        03:24:31.513  recebida
        03:24:35.045  respondida
        03:24:35.216  enviada        wamid.0003
        03:24:35.483  nao_entregue               número sem WhatsApp
```

"O número cadastrado não tem WhatsApp. Vocês têm outro telefone dela?" A resposta à clínica leva um minuto, e quem atende o suporte consegue dar sem chamar o Rafa.

**Onde confunde:** "mas isso é log no banco". Parece, e a diferença é quem depende dele. O estado é dado do negócio: a tela da clínica mostra, um relatório conta, um alarme procura mensagens paradas em `recebida` há mais de cinco minutos. Se a gravação falha, a operação falha. Ninguém pode dizer isso de um `console.log`.

**Se ele travar:** pegue o pedido de uma pizza no aplicativo. "Recebido, em preparo, saiu, entregue." Aquilo não é enfeite: é o que evita o telefonema.

**Para ir mais fundo:** guarde uma linha por mudança, e não só o estado atual numa coluna; a coluna diz onde está, e as linhas dizem quanto tempo ficou em cada lugar. Recuse a mudança impossível: um aviso repetido de "entregue" não pode criar uma segunda linha nem voltar o estado, e a resposta a ele é 200, para o provedor parar. E nem tudo merece isso. Escolha os dois ou três fluxos cuja falha gera telefonema.

### correlacao-entre-fronteiras

**Comece por:** "o aviso do WhatsApp chegou: `wamid.0003` falhou. De quem é?". O provedor não conhece `msg-3`. Conhece o nome que **ele** deu.

**A ideia:** dentro de um processo, tudo sabe a que pedido pertence. Em toda fronteira esse fio se rompe, e alguém tem de amarrá-lo de novo. São três fronteiras, com três nós diferentes.

1. **Outro serviço seu, por HTTP.** O contexto viaja num cabeçalho padronizado, o `traceparent`, com o id do trace e o id do span de quem chamou. As bibliotecas do OpenTelemetry põem e leem sozinhas. Levar esse contexto adiante se chama **propagação**.
2. **A fila.** O job é uma linha no banco, e não um pedido HTTP. Não há cabeçalho. O contexto precisa ser gravado **dentro** do job. Sem isso, o trace da API acaba no envio, e o worker começa outro, sem parentesco.
3. **Um terceiro.** Ele não vai carregar o seu id até o fim. Então você guarda o **dele**, na mesma linha do efeito: `enviada`, `wamid.0003`. Quando o aviso chega, o id dele leva de volta à sua mensagem.

**Mostre:** as três, em código.

```
traceparent: 00-3c23c74bd640ae0703a1fdd389afd6b8-f03067aa0ba902b7-01
                └ id do trace                    └ id do span     └ foi amostrado
```

```js
// a fila: uma opção do pg-boss, nos dois processos
new PgBoss({ connectionString, openTelemetry: { propagateContext: true } })

// o terceiro: guardar o id dele junto do estado, e traduzir na volta
await gravarEstado(mensagemId, 'enviada', { idProvedor: resposta.id })

const id = await mensagemDoProvedor(aviso.id)      // wamid.0003 -> msg-3
if (!id) return 404                                 // ainda não gravei: que ele tente de novo
await gravarEstado(id, 'nao_entregue', { detalhe: aviso.motivo })
```

O `404` merece uma parada. O aviso pode chegar antes de você terminar de gravar o id. Responder "ok" a um aviso que não se entendeu é jogá-lo fora, porque o provedor não repete o que você aceitou. O jeito da 3.3 também serve, e é o melhor quando a rota recebe avisos que nunca serão seus: grave o aviso como chegou, responda 200 e faça a ligação depois.

Se ele guardar um id só, que seja o do **negócio**: o da mensagem, do pedido, da conversa. O `trace_id` é ótimo por alguns dias, até o trace ser apagado. O id da mensagem está no banco, na tela da clínica e na boca de quem liga. O melhor é gravar o `trace_id` ao lado do estado: do telefonema se chega à mensagem, e da mensagem à cascata.

**Onde confunde:** o aviso do provedor **não** entra no mesmo trace. É um pedido novo, que nasceu fora, e começa um trace próprio. Está certo assim: quem une os dois é o id da mensagem.

**Se ele travar:** cada empresa que toca na sua mala cola a etiqueta dela. Quem perde a mala é quem não anotou qual etiqueta nova corresponde à antiga.

**Para ir mais fundo:** guarde também o id que cada provedor devolve no cabeçalho da resposta, como o `request-id` da API da Claude ou da Stripe: é a primeira coisa que o suporte deles pergunta. No sentido contrário, não confie num `traceparent` que chega de fora, porque qualquer um escreve o que quiser ali, e não mande o seu para terceiros sem precisar. Com o `pg-boss` pegando jobs em lote, o span do worker não vira filho: ganha um trace novo com **links** para os envios, porque um filho não pode ter dez pais.

### tenant-sem-explodir

**Comece por:** "seria ótimo ver as mensagens por minuto de cada clínica num gráfico, não?". Deixe concordar. Então faça a conta.

**A ideia:** um sistema de métricas não guarda "mensagens". Guarda uma **série**, uma fileira de números no tempo, para cada combinação de etiquetas (os **rótulos**). Rótulo com poucos valores é barato. Rótulo com um valor por cliente multiplica tudo. A quantidade de combinações se chama **cardinalidade**.

**Mostre:**

```
pedidos_total{rota, status}                 20 rotas × 5 status               =     100 séries
pedidos_total{rota, status, clinica_id}     20 × 5 × 800 clínicas             =  80.000 séries
... e com paciente_id no lugar                                                  não tem fim
```

Uma linha de código, `clinica_id: clinica`, multiplicou por 800 o que se guarda e se paga, para sempre. A documentação do Prometheus, o sistema de métricas mais comum, aconselha a manter cada métrica abaixo de 10 combinações e a pensar em outra saída quando passar de 100.

A outra saída é pôr cada pergunta no lugar que aguenta muitos valores:

| Pergunta | Onde |
|---|---|
| quantas mensagens falharam no último minuto? | métrica, com rótulos de poucos valores: `estado`, `plano` |
| o que houve com a mensagem da Aurora às 10h02? | trace e log, com `clinica.id` e o id da mensagem |
| quanto cada clínica usou este mês? | tabela no banco, que já tem a linha de cada mensagem |

A terceira linha surpreende: consumo por cliente é dado do negócio. Alguém vai cobrar por ele (6.3). Não o deixe num gráfico que some em quinze dias.

E o que **não** entra em nenhum dos três: telefone, nome, texto da conversa. Log e trace vão para outra empresa, ficam abertos para o time todo e ninguém lembra de apagá-los quando a paciente pede. O id da mensagem basta: quem tem direito de ver o telefone olha no banco.

**Onde confunde:** achar que `clinica_id` é proibido em todo lugar. No span e no log ele é obrigatório: sem ele, não se responde a cliente nenhum. A restrição é na métrica.

**Se ele travar:** gavetas. Uma gaveta por mês, tudo bem. Uma gaveta por cliente, por mês, por produto, e você passa o dia comprando armário.

**Para ir mais fundo:** a exceção honesta é o punhado de clientes grandes. Um rótulo `clinica` com `bem-viver`, dois outros nomes e `resto` tem quatro valores e responde quase tudo. E trace também custa por volume: com tráfego alto, guarda-se uma amostra, de preferência todos os que deram erro ou demoraram, e uns poucos dos bons.

### slo-como-gatilho

**Comece por:** uma briga conhecida. Rafa quer parar uma semana para consertar as falhas de envio. Lúcia prometeu a tela nova à Bem Viver. Os dois têm razão. Como se decide sem ganhar no grito?

**A ideia:** combinando o número **antes**. Se a meta (o SLO) é responder 99,5% das mensagens em até um minuto, então 0,5% pode falhar. Isso é o **orçamento de erro**: a falha que já está aceita. Enquanto sobra, o time lança novidade com tranquilidade. Quando acaba, a regra escrita manda: conserta primeiro.

**Mostre:**

```
40.000 mensagens nas últimas 4 semanas × 0,5%  =  200 podem falhar

dia 10   60 falhas    sobra bastante             → a tela nova segue
dia 18   190 falhas   quase acabou               → nada de mudança arriscada no envio
dia 20   210 falhas   acabou                     → só conserto e segurança, até voltar para dentro
```

A regra cabe em três linhas no caderno: o que se mede, quanto pode falhar, e o que o time para de fazer quando passar. Ela também protege do exagero contrário. Se em três meses se gastou quase nada do orçamento, o sistema está confiável **demais** para o que se combinou, e cabe arriscar mais.

**Onde confunde:** escolher a meta que parece bonita, 99,99%. São 4 mensagens em 40 mil. O provedor de WhatsApp sozinho falha mais que isso, e o time viveria parado. A meta sai do que o cliente percebe e do que os terceiros permitem.

**Se ele travar:** o orçamento do mês. Gastar tudo na primeira semana não é crime, mas a segunda semana muda.

**Para ir mais fundo:** a política de exemplo do Google olha uma janela móvel de quatro semanas, congela mudanças quando o orçamento acaba (menos falha urgente e segurança) e exige uma análise escrita quando um incidente só gasta mais de 20% dele. Para dois sócios, a versão honesta é olhar o número às segundas-feiras. E o alarme que acorda alguém deve falar do sintoma que o usuário sente, como "mensagens paradas", e não de CPU.

### Agora, depois, exagero

- **Agora** (1 a 5 pessoas): estados gravados nos dois fluxos que geram telefonema; id do provedor ao lado; log com o id do negócio e sem dado pessoal; um alarme para item parado há tempo demais.
- **Depois** (o sinal: há fila e mais de um processo, e "onde demorou?" vira pergunta semanal): traces com o contexto atravessando a fila.
- **Exagero:** montar coletor, três bancos de telemetria e vinte painéis antes de existir uma pergunta que eles respondam.

## Marcos

`node .claude/scripts/trilha.js milestone 5.5 <id>`:

- `revisao-sinais`: ele diz que pergunta cada um dos três registros responde e lê uma cascata, inclusive o vazio. *Previsão, antes de explicar:* mostre a cascata e pergunte o que ele melhoraria primeiro para a paciente esperar menos. Caça quem vai direto na barra mais comprida.
- `pergunta-das-3h`: ele parte da pergunta do cliente, lista os estados e grava cada mudança. Caça quem deduz pelo log e quem trata "enviada" como "entregue".
- `correlacao-entre-fronteiras`: ele sabe o que se perde na fila, no terceiro e no aviso de volta, e o que guardar em cada um. *Aplicação:* no sistema dele, um cliente diz que pagou e o acesso não liberou; que ids ele teria hoje para ir do telefonema ao registro do provedor de pagamento? Caça quem acha que instalar o OpenTelemetry resolve a volta.
- `tenant-sem-explodir`: ele faz a conta das séries e põe cada pergunta no lugar certo, sem dado pessoal. *Conceito:* por que `clinica_id` pode ir no span e não deve ir na métrica? Caça quem responde "por segurança".
- `slo-como-gatilho`: ele escreve uma meta, a falha que ela permite e o que o time para de fazer. Caça quem escolhe 99,99% sem fazer a conta.

## Caso real

Anthropic, agosto e setembro de 2025. Três defeitos de infraestrutura, sobrepostos, pioraram parte das respostas do Claude por algumas semanas. Um deles mandava pedidos para servidores configurados para outro tipo de uso: começou em 0,8% dos pedidos de um modelo e chegou a 16% na pior hora, depois de uma mudança no balanceamento de carga.

O interessante para esta aula é por que demorou a aparecer. Cada defeito dava um sintoma diferente, em plataformas diferentes, e as queixas pareciam não combinar. As avaliações que eles rodavam não pegavam aquilo. E os controles de privacidade, corretos, limitavam o acesso dos engenheiros às conversas afetadas. "O que aconteceu com esta conversa?" era uma pergunta cara de responder. Entre as mudanças anunciadas estão avaliar a qualidade continuamente em produção e criar ferramentas para investigar relatos **sem** abrir mão da privacidade.

Conte depois do marco `tenant-sem-explodir`. A lição não é "guarde tudo". É decidir antes qual prova você vai precisar, já que a mais fácil, ler a conversa, você não deve ter.

## Laboratório

Opcional para concluir a aula. Na oficina, de 35 a 45 minutos.

`node ../arquitetura/oficina-kit/kit.mjs preparar 5.5` cria `labs/5.5`, com um `LEIA.md` que tem os passos inteiros. É o caminho de uma mensagem em dois processos (API e worker), com fila, um LLM e um WhatsApp de mentira que avisa a entrega por webhook. O OpenTelemetry já vem ligado e grava num arquivo; o próprio laboratório desenha a cascata.

1. **Investigar:** `node rodar.mjs` manda cinco mensagens e traz a reclamação da `msg-3`. *Esperado:* linha do tempo vazia, nenhum trace ligado a ela. Ele tenta responder com os logs e escreve o que é prova e o que é palpite.
2. **Prever** que estados existem, em que arquivo cada um muda e que id do provedor guardar.
3. **Gravar os estados**, na API, no worker e no aviso do provedor. *Esperado:* quatro linhas, a última `nao_entregue`, com o motivo. Se aparecer `não se vai de nada para respondida`, falta o `recebida`.
4. **Ligar a propagação na fila.** *Esperado:* uma cascata só, com linhas da API e do worker, e o vazio da fila à vista.
5. **Limpar:** o telefone sai dos spans e do log; a métrica deixa de ter uma série por clínica.

Ele traz a linha do tempo da `msg-3`, a cascata e a frase que diria à clínica. `kit.mjs conferir 5.5` manda mensagens novas e confere tudo isso, inclusive um aviso com id desconhecido. Em produção, a única troca é o destino dos spans: em vez do arquivo, um exportador para o Jaeger, o Grafana ou um serviço pago.

## Para fixar

No fim, ele deveria conseguir dizer, sem olhar:

- Métrica diz quantos, log diz o quê, trace diz onde demorou.
- Começo pela pergunta que o cliente vai fazer; o estado de cada item fica gravado, e "enviada" não é "entregue".
- Na fila eu ligo a propagação; do terceiro eu guardo o id dele junto do efeito.
- O cliente vai no span e no log. Na métrica, multiplica as séries.
- No meu sistema, a pergunta das três da manhã é ___, e hoje a resposta está em ___.

Próxima: 5.6, Sobrecarga e controle de carga.
