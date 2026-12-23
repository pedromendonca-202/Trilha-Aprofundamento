---
name: aula-5-6
description: Aula 5.6, Sobrecarga e controle de carga. O aluno decide quem pode pedir quanto, em que porta isso é conferido, o que o sistema faz quando chega mais do que ele aguenta, como um cliente grande não atrasa os pequenos e como reconhecer a queda que continua depois que a causa sumiu. Carregue apenas quando o estado indicar esta aula.
user-invocable: false
---

# Aula 5.6: Sobrecarga e controle de carga

**Goal:** o aluno escreve, para o sistema dele, os limites de cada plano, em que ponto cada limite é conferido, o tamanho máximo de cada fila e o que é recusado primeiro num dia ruim. E sabe olhar uma queda que não passa e perguntar "o que está mantendo isso de pé?", em vez de "o que começou isso?".

Contexto para discorrer, do seu jeito: a rede Bem Viver, 40 clínicas, assina o plano grande do Agendê. Numa terça, o time de tecnologia deles importa a base inteira e pede um resumo por IA de cada conversa antiga. São milhares de pedidos em poucos minutos. Ninguém fez nada errado, e o contrato permite.

No mesmo minuto, o Salão da Praça, uma pessoa só, pede cinco resumos. Eles entram no fim da fila, atrás de tudo. A tela gira. Do ponto de vista do salão, o Agendê caiu.

Na 5.1 o assunto era como o Agendê se comporta quando **o outro** não responde. Aqui é o contrário: o outro é ele, e estão pedindo demais. Na 5.4 vimos que uma fila guarda o pico. Hoje a pergunta é o que fazer quando não é pico. O tema tem uma ideia só por baixo, difícil de aceitar: num dia ruim, atender bem quase todo mundo exige dizer "não" a alguém, cedo e com educação.

## Antes de começar

- **Fila nivela o pico, e não cria capacidade** (5.4): se chega mais do que se termina, em média, ela cresce sem parar.
- **Amplificação de retry** (5.1): quando algo falha, cada camada repete, e a carga se multiplica no pior momento.
- **Corrida entre ler e gravar** (4.2): dois programas leem o mesmo saldo, os dois decidem que dá, e os dois gastam.
- **429:** o código HTTP de "requisições demais". O cabeçalho `Retry-After` diz em quantos segundos tentar de novo.

## Como explicar

### algoritmos-de-rate-limit

**Comece por:** "o plano pro dá direito a 100 pedidos por minuto. Um cliente faz 100 pedidos em um segundo e depois fica quieto. Ele abusou?". Não há resposta certa: é uma decisão, e cada algoritmo toma uma.

**A ideia:** **rate limit** é o máximo de pedidos que alguém pode fazer num período. O jeito óbvio de contar é a **janela fixa**: um contador por minuto, que zera quando o relógio vira. É simples e tem um furo.

```
limite de 100 por minuto, janela fixa

09:00:59   100 pedidos → passam (contador do minuto 09:00)
09:01:00   o contador zera
09:01:01   100 pedidos → passam (contador do minuto 09:01)
                         200 pedidos em 2 segundos, e ninguém passou do limite
```

A **janela deslizante** conta sempre os últimos 60 segundos, e fecha o furo. Custa mais memória, porque guarda a hora de cada pedido, ou usa uma aproximação com dois contadores.

O **balde de fichas** (*token bucket*) pensa de outro jeito. Cada cliente tem um balde que nasce cheio, com 100 fichas. Cada pedido gasta uma. O balde enche sozinho, aos poucos, até a borda: 100 por minuto são 1,7 por segundo. Acabou a ficha, é recusado. O balde separa duas decisões que a janela mistura: **quanto de uma vez** (o tamanho do balde) e **quanto em média** (a velocidade com que enche).

Por fim, o **balde furado** (*leaky bucket*): os pedidos entram e saem num ritmo constante, um a cada tanto. Não permite rajada nenhuma. É bom para proteger quem está do outro lado e não aguenta solavanco.

**Mostre:** o balde em código. Leia com ele, linha por linha.

```js
const baldes = new Map()                                  // só para ler: na memória, é um defeito
function deixarPassar(cliente, { capacidade, porSegundo }) {
  const agora = Date.now() / 1000
  const b = baldes.get(cliente) ?? { fichas: capacidade, em: agora }
  b.fichas = Math.min(capacidade, b.fichas + (agora - b.em) * porSegundo)   // enche pelo tempo que passou
  b.em = agora
  baldes.set(cliente, b)
  if (b.fichas < 1) return { passa: false, esperar: Math.ceil((1 - b.fichas) / porSegundo) }
  b.fichas -= 1
  return { passa: true }
}
```

Nenhum relógio roda em segundo plano. O balde é enchido na hora da pergunta, com a conta do tempo que passou.

| | Rajada | Bom para |
|---|---|---|
| Janela fixa | até o dobro, na virada | limite grosso, onde a precisão não importa |
| Janela deslizante | até o limite, contando sempre os últimos 60 s | regra de contrato fácil de explicar |
| Balde de fichas | até o tamanho do balde | API usada por gente e por programa: o padrão razoável |
| Balde furado | nenhuma | proteger um terceiro lento |

**Onde confunde:** achar que rajada é sempre abuso. Uma tela que abre faz dez pedidos de uma vez e depois silencia. Limite sem espaço para rajada pune o uso normal.

**Se ele travar:** fichas de fliperama. A casa dá dez, e devolve uma por minuto até completar dez de novo. Você pode gastar as dez de uma vez. Depois joga uma por minuto.

**Para ir mais fundo:** a API da Claude usa balde de fichas, e avisa que um limite de 60 por minuto pode ser aplicado como 1 por segundo. O recado é geral: leia também o tamanho da rajada. A conta com limite do provedor de IA volta na 7.7.

### onde-limitar

**Comece por:** o código acima. "A Vercel roda quatro cópias dele. Qual é o limite de verdade?" Quatrocentos. Cada cópia tem o seu `Map`.

**A ideia:** a conta precisa morar num lugar que todas as cópias enxergam: um Redis ou o próprio Postgres. E o passo "encher, conferir, gastar" tem de ser **um comando só** lá dentro. Se o programa lê o saldo, decide e grava depois, duas cópias leem a mesma última ficha. É a corrida da 4.2 com outra roupa. No Redis se faz com um pequeno script em Lua, que roda inteiro sem interrupção; no Postgres, com um `insert ... on conflict do update ... where`.

A segunda decisão é **a chave**: contar por quem? Cada resposta erra de um jeito.

**Mostre:** um pedido de resumo atravessando as portas, com o que cada uma sabe.

| Porta | Conta por | Pega | Não vê |
|---|---|---|---|
| Borda (o firewall da Vercel) | IP | robô batendo no login, antes de gastar função | clínica com 20 pessoas atrás do mesmo IP; quem usa mil IPs |
| Aplicação, depois do login | usuário e **cliente** | o plano contratado; a senha emprestada | quem ainda não entrou |
| Rota cara (IA, SMS, relatório) | tokens ou reais, por cliente | uma pergunta que custa mil vezes a outra | o custo do que não passa por ali |
| Worker | trabalhos **ao mesmo tempo**, por cliente | o cliente dono de todos os workers | quantos pedidos entraram |

A última linha é de outra família. As três primeiras contam pedidos no tempo; ela conta quantos estão **dentro** agora. Dez resumos de dois minutos cada cabem em qualquer limite por minuto, e entopem o sistema.

A recusa também é uma interface. `429`, `Retry-After`, e uma mensagem que diga qual limite foi e o que fazer: "seu plano permite 10 resumos por minuto; tente em 6 segundos".

**Onde confunde:** 429 e 503 dizem coisas diferentes. O 429 é "**você** passou da sua cota". O 503 é "**eu** estou cheio, e a culpa não é sua". Quem recebe 503 e lê "seu limite acabou" abre um chamado furioso, com razão.

**Se ele travar:** pergunte pela rota mais cara do sistema dele e quem poderia chamá-la mil vezes hoje à noite. Depois, em que porta isso pararia.

**Para ir mais fundo:** se o lugar da conta cair, o pedido passa ou é recusado? A Stripe deixa passar: um limitador quebrado não pode derrubar a API. Para uma rota em que cada chamada custa dinheiro, recusar pode ser o certo. Escolha escrita, e não por acidente do `try/catch`. A Stripe também liga limite novo em modo de observação: registra quem **seria** recusado, por alguns dias, antes de recusar. E os contadores do firewall da Vercel são separados por região, com janela fixa em todos os planos e balde de fichas só no Enterprise: ótimos contra robô, ruins para contar plano.

### backpressure

**Comece por:** "o Agendê termina 16 resumos por segundo, e chegam 20. Você tem uma fila. O que acontece em uma hora?". São 4 a mais por segundo, 14.400 na fila. Quem entra agora espera 15 minutos. E ninguém espera 15 minutos por uma tela.

**A ideia:** é aí que mora o pior desperdício. A pessoa desistiu, fechou a aba, pediu de novo. O worker não sabe, e gasta a sua capacidade fazendo um resumo que ninguém vai ler. O sistema está 100% ocupado e **útil** para quase ninguém. Há dois nomes para isso: vazão é tudo o que se processa; vazão útil (*goodput*) é o que ainda servia para alguém.

Uma fila sem tamanho máximo é a promessa de atender todo mundo. A promessa é falsa, e quem descobre é o último. Há dois jeitos honestos:

- **Backpressure**, a contrapressão: quem está cheio avisa quem manda para mandar mais devagar. "Fila cheia, tente em 30 segundos."
- **Load shedding**, o descarte: recusar uma parte de propósito, cedo e barato, para o resto ser bem atendido.

E cada coisa na fila tem prazo de validade. Um lembrete de consulta que já aconteceu não deve ser enviado.

**Mostre:** as três decisões de cada fila, escritas para o Agendê.

| Fila | Máximo | Cheia, faz o quê | Vale até |
|---|---|---|---|
| resposta ao paciente | 2 minutos de trabalho | manda a mensagem para uma pessoa da recepção | 5 minutos |
| resumo pedido na tela | 1 minuto de trabalho | 503, "tente em 30 s" | 1 minuto |
| resumo da importação | por cliente, grande | o importador espera e continua depois | 1 dia |

O tamanho se escreve em **tempo**, e não em itens: mil itens podem ser dez segundos ou três horas. E a ordem do sacrifício é decidida com calma, antes: primeiro o que pode esperar, por último a resposta ao paciente.

```js
const { rows: [{ n }] } = await pool.query("select count(*)::int as n from trabalhos where feito_em is null")
if (n / 16 > 60) {                                                    // mais de 1 minuto de trabalho na frente
  return Response.json({ erro: 'Muitos resumos agora.' }, { status: 503, headers: { 'Retry-After': '30' } })
}
```

**Onde confunde:** "recusar é perder venda". Compare com o que acontece sem recusar: todos esperam 15 minutos, e se perde a venda de todos.

**Se ele travar:** a pia, a torneira e o ralo. Uma pia maior demora mais a transbordar. O ralo é o mesmo.

**Para ir mais fundo:** depois de uma parada, resta uma fila velha. Numa parada de uma hora, para esvaziá-la em outra hora é preciso o **dobro** da capacidade, porque os novos continuam chegando. A Amazon descreve a saída: pôr os antigos numa segunda fila e atender primeiro os de agora. E recusar precisa ser barato: se a recusa consulta três tabelas antes de dizer não, ela também cai.

### fairness

**Comece por:** a terça do Salão da Praça. "O limite por minuto da Bem Viver resolve o problema do salão?" Só em parte. Ela pode pedir 100 dentro do direito dela, e o salão ainda fica atrás dos 100.

**A ideia:** numa fila única, por ordem de chegada, quem manda mais ocupa tudo. Isso se chama **vizinho barulhento** (*noisy neighbor*). Justiça aqui (*fairness*) é nenhum cliente conseguir piorar a vida dos outros, mesmo usando só o que contratou.

A ferramenta mais simples é um máximo de trabalhos **ao mesmo tempo** por cliente. Se há 6 vagas e cada cliente ocupa no máximo 2, a Bem Viver nunca toma tudo, e o próximo lugar livre vai para quem ainda não tem.

**Mostre:** a medida do laboratório. Seis vagas de worker, 300 pedidos da Bem Viver em 3 segundos, cinco do salão no fim.

| | Bem Viver: aceitos | Salão: aceitos | O último do salão ficou pronto em |
|---|---|---|---|
| contador na memória de cada cópia, igual para todos | 200, o dobro do plano | **0 de 5** | nunca |
| um balde por cliente, no banco | 104 | 5 | 3,9 s |
| idem, e no máximo 2 trabalhos por cliente | 104 | 5 | **1,3 s** |

```js
await boss.send('resumo', { conversaId }, { group: { id: clinicaId } })
await boss.work('resumo', { localConcurrency: 3, groupConcurrency: 2 }, gerarResumo)
```

Preço: quando só a Bem Viver tem trabalho, 4 das 6 vagas ficam paradas. Justiça e aproveitamento máximo brigam. Com muitos clientes ativos quase não se nota. Com poucos, afrouxe o número.

**Onde confunde:** o `pg-boss` tem duas opções com nomes parecidos. `localGroupConcurrency` conta dentro de um processo; com dois workers, 2 viram 4. `groupConcurrency` conta no banco, somando todos. É o mesmo engano do contador na memória.

**Se ele travar:** o caixa do supermercado, de novo. Um cliente com oito carrinhos. Limite por minuto é quantos carrinhos ele pode encher. O caixa rápido é o que salva quem veio comprar pão.

**Para ir mais fundo:** com muitos servidores há uma ideia elegante, o **shuffle sharding**. Com 8 servidores em 4 pares fixos, um cliente que derruba o seu par leva junto todos os vizinhos, um quarto da base. Sorteando 2 dos 8 para cada cliente, há 28 pares possíveis: só cai inteiro quem tirou o mesmo par. Quem divide um servidor ainda tem o outro, desde que o programa tente nele. O passo seguinte, uma cópia completa do sistema por grupo de clientes, é a célula da 6.1. Nada disso é para o começo.

### metaestavel

**Comece por:** a previsão do marco, com os números abaixo. Não adiante o nome.

**A ideia:** queremos acreditar que, consertada a causa, o sistema volta. Às vezes não volta. Existe um laço que se alimenta sozinho e segura o sistema embaixo.

O exemplo vem de um artigo de 2021. Um banco responde bem até 300 consultas por segundo. A aplicação faz 280, e repete uma vez cada consulta que falha ou demora. Vive assim há meses, sem problema.

**Mostre:**

```
antes            280 por segundo              cabe em 300 → tudo bem
a rede cai 10 s  as consultas falham → todas são repetidas
a rede volta     280 novas + 280 repetidas = 560
                 560 não cabe em 300 → ficam lentas → passam do prazo → são repetidas → 560 → ...
uma hora depois  a rede está perfeita. O banco está 100% ocupado, e ninguém recebe resposta a tempo
```

O nome é **falha metaestável**: um estado ruim que se sustenta sem a causa. A queda da rede foi o **gatilho**. O que mantém é o **laço**, as repetições. Procurar o gatilho às três da manhã não ajuda, porque ele já foi embora.

Para sair, corta-se o laço ou se derruba a carga para bem abaixo do normal. No exemplo, abaixo de 150 por segundo, porque com repetição 150 já viram 300. Depois se abre aos poucos.

Outros laços comuns: o cache que esvaziou, e todos vão ao banco, que fica lento demais para encher o cache; mil celulares que perderam a conexão e reconectam no mesmo segundo; a fila cheia de pedidos vencidos.

**Onde confunde:** o sistema já estava em risco **antes** da queda. Com 280 de 300, funcionava bem e não tinha volta. Com menos de 150, voltaria sozinho. Os dois gráficos de um dia normal são iguais.

**Se ele travar:** o engarrafamento que continua uma hora depois de guincharem o carro batido.

**Para ir mais fundo:** as defesas já apareceram, e aqui elas se encontram: orçamento de retry (5.1), fila com validade, recusa barata, folga de capacidade. Falta uma: um jeito de **ligar devagar**. Tenha uma chave que deixe entrar 10% do tráfego, e teste-a antes do dia em que precisar dela.

### Agora, depois, exagero

- **Agora** (1 a 5 pessoas): limite por IP no login; limite por cliente nas rotas que gastam dinheiro, com a conta num lugar só; máximo de 2 trabalhos simultâneos por cliente na fila; validade em cada tipo de trabalho.
- **Depois** (o sinal: um cliente responde por boa parte da carga, ou o suporte ouve "está lento só para mim"): limites por plano visíveis na tela, filas separadas por prioridade, recusa pelo tamanho da fila.
- **Exagero:** shuffle sharding, células ou um serviço próprio de limites para 50 clientes.

## Marcos

`node .claude/scripts/trilha.js milestone 5.6 <id>`:

- `algoritmos-de-rate-limit`: ele explica o furo da janela fixa e separa, no balde, o tamanho da rajada e a média. Caça quem decora quatro nomes sem dizer o que cada um deixa passar.
- `onde-limitar`: ele sabe por que a conta não mora na memória, por que é um comando só e o que cada porta não enxerga. *Aplicação:* no sistema dele, qual é a rota mais cara, por quem o limite conta, e em que porta? Caça "limito por IP e pronto".
- `backpressure`: ele diz por que toda fila tem tamanho e validade, e escolhe o que é recusado primeiro. *Conceito:* a fila de resumos tem 15 minutos de atraso e a capacidade não muda; por que recusar pedidos novos faz **mais** gente ser atendida? Caça "aumento a fila".
- `fairness`: ele distingue limite por minuto de limite de trabalhos simultâneos, e sabe o que se paga por ele. Caça quem acha que a cota do plano protege o vizinho.
- `metaestavel`: *Previsão, antes:* o banco aguenta 300, a aplicação pede 280 e repete uma vez o que falha; a rede cai por 10 segundos e volta. Um minuto depois, como está o sistema? Ele separa gatilho de laço e diz o que cortar. Caça "volta ao normal" e "acho a causa e conserto".

## Caso real

Uma rede de distribuição de conteúdo com várias regiões pelo mundo, contada em 2023 por quem participou, na conferência SREcon. A equipe fazia um teste programado de recuperação de desastre, no horário de pico. Deu errado, e o teste foi desfeito. O sistema continuou caído, em mais de uma região.

O laço estava na peça que existe para proteger. O balanceador só manda pedidos para máquinas que respondem bem ao *health check*. Uma máquina se recuperava, era marcada como saudável e recebia, sozinha, a carga que era de muitas. Caía de novo. Então vinha a próxima. Quem consertasse máquina por máquina ficaria nisso para sempre.

A saída parece errada: **desligar** o health check e espalhar os pedidos por todas as máquinas, inclusive as doentes. Nenhuma recebia a pancada inteira, e o conjunto voltou. Entre as mudanças que vieram depois: abaixo de certa proporção de máquinas boas, o balanceador espalha a carga por todas em vez de concentrar nas que sobraram. Conte depois do marco `metaestavel` e peça que ele aponte o gatilho, o laço e o corte.

## Laboratório

Opcional para concluir a aula. Na oficina, de 35 a 45 minutos, só contra a própria máquina.

`node ../arquitetura/oficina-kit/kit.mjs preparar 5.6` cria `labs/5.6`, com um `LEIA.md` que tem os passos inteiros. São duas cópias da API, dois workers e um banco. A Bem Viver (100 por minuto) pede 300 resumos em 3 segundos; o Salão (10 por minuto) pede cinco no fim.

1. **Prever**, lendo o `limitador.mjs`: quantos passam da Bem Viver, e quantos do Salão?
2. **Medir:** `node medir.mjs`. *Esperado:* perto de 200 da Bem Viver e zero do Salão. Se passarem quase 300, a medida atravessou a virada do minuto: é o furo da janela fixa, ao vivo.
3. **Um balde por clínica, no banco, num comando SQL só.** *Esperado:* pouco mais de 100 da Bem Viver, os cinco do Salão aceitos, ainda lentos.
4. **No máximo 2 por clínica nos workers.** *Esperado:* o pico da Bem Viver é 2, e o último do Salão sai em 1 ou 2 segundos. Se o pico der 3 ou 4, foi usada a opção que conta por processo.

Ele traz as três medidas e responde: se o banco do limitador cair, o pedido passa ou é recusado? `kit.mjs conferir 5.6` repete a rajada, testa dois servidores disputando a última ficha e confere o `Retry-After`. Em produção a conta costuma ficar num Redis (com um script em Lua, ou uma biblioteca pronta como a `@upstash/ratelimit`), e a fila é o mesmo `pg-boss`. Para poucos clientes, o Postgres do laboratório serve bem.

## Para fixar

No fim, ele deveria conseguir dizer, sem olhar:

- Um limite tem duas decisões: quanto de uma vez e quanto em média.
- A conta mora num lugar só, e encher, conferir e gastar é um comando único.
- Toda fila tem tamanho, medido em tempo, e tudo o que entra nela vence.
- Cota protege o sistema; o máximo de trabalhos simultâneos por cliente protege o vizinho.
- Se a causa sumiu e a queda continua, procuro o laço. No meu sistema, um laço possível é ___.

Próxima: 5.7, Recuperar: backup, desastre e dependências.
