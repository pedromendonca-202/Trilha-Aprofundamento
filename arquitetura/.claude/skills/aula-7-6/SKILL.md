---
name: aula-7-6
description: Aula 7.6 da trilha de Arquitetura, Gateway de LLM e fallback de provedor. O aluno põe uma porta única entre o sistema e os provedores de modelo, decide o que cada erro faz (esperar, trocar de provedor, desistir), escreve o que o produto entrega sem IA e segura o gasto de cada cliente mesmo numa rajada. Carregue apenas quando o estado indicar esta aula.
user-invocable: false
---

# Aula 7.6: Gateway de LLM e fallback de provedor

**Goal:** o aluno põe um gateway entre o sistema e os provedores de modelo sabendo o que ele dá e o que cobra; diz o que cada tipo de erro deve causar; escreve e testa o que o produto faz sem IA; e segura o gasto por cliente até quando trinta pedidos chegam juntos.

Contexto para discorrer, do seu jeito: abra com três perguntas que a Lúcia fez ao Rafa na mesma semana. Na segunda: "a conta da API triplicou; qual clínica foi?". Ele não sabia: a chave é uma só, e o painel do provedor mostra um total. Na quarta: "uma pessoa que saiu do time tinha a chave; dá para trocar?". Dava, em quatro lugares, e um deles ele esqueceu. Na quinta, às oito da noite: "o WhatsApp parou de responder". O provedor do modelo tinha caído, e trocar de provedor era mudar código em nove arquivos.

As três têm a mesma causa. Cada pedaço do sistema fala direto com o provedor, então não existe um lugar onde contar, trocar ou decidir. Esse lugar se chama gateway.

A aula monta a porta, decide o que acontece quando o outro lado não responde e depois cuida do dinheiro. As teorias de repetição e disjuntor são da 5.1, e a de limite por cliente, da 5.6; aqui elas viram regra para um provedor de modelo. Quem rouba chave de IA para usar de graça é assunto da Segurança 9.9.

## Antes de começar

- **Token** (7.1): o pedaço de texto que o modelo lê e escreve. Você paga pelos que entram e pelos que saem.
- **Timeout e repetição** (5.1): quanto você espera antes de desistir, e quando vale tentar de novo. Repetir em cima de quem já está sobrecarregado piora a queda.
- **Tenant** (6.1): um cliente do SaaS, com os dados dele. No Agendê, a Clínica Aurora é um, e o Salão da Praça é outro.

## Como explicar

### gateway

**Comece por:** "abra o código e procure a chave da API do modelo. Em quantos lugares ela aparece?". Conte com ele: o app, o worker, o script do Rafa, o preview.

**A ideia:** um **gateway de LLM** é um programa por onde passam todos os pedidos ao modelo. O resto do sistema não conhece o provedor nem a chave dele. Pede ao gateway: "sou a Aurora, quero o modelo `conversa`". O gateway escolhe quem atende, chama, conta e devolve.

Para se identificar, cada cliente ou cada recurso recebe uma **chave virtual**. É uma chave que o gateway inventou, com teto e validade, e que não vale nada fora dele. Vazou? Cancele uma, e o resto continua.

**Mostre:**

```
antes    app ──chave──► provedor A        depois   app ───vk-aurora──┐
         worker ──chave──► provedor A              worker ─vk-praca──┤► gateway ──chave real──► A
         script ──chave──► provedor A              script ─vk-teste──┘     │                └─► B
                                                                    conta, teto, cache, registro
```

Agora a segunda metade, que os sites dos gateways não destacam:

| O que ele dá | O que ele cobra |
|---|---|
| A chave real num lugar só | Esse lugar vira o melhor alvo do sistema |
| Custo por cliente e por recurso | Mais uma parada em todo pedido |
| Trocar de provedor num ponto só | Se ele cair, **toda** a IA cai: é um **ponto único de falha** |
| Um formato comum para vários modelos | O formato comum às vezes esconde um recurso que só um deles tem |
| Pronto e hospedado por outra empresa | Mais uma empresa vê a mensagem do paciente |

A última linha pesa para quem guarda dado de saúde. O fornecedor do gateway entra na lista de quem trata os dados do seu cliente. Pergunte o que ele grava, por quanto tempo e como se desliga.

**Quando não usar um gateway separado:** um app, um provedor, um time pequeno. Aí basta a mesma ideia dentro do código: um módulo no servidor, `ia/pedir.ts`, por onde passa toda chamada, com o nome do cliente e o registro do gasto. Quem segue essa regra põe um gateway atrás do módulo numa tarde.

**Onde confunde:** pensar que o gateway permite chamar o modelo do navegador. Uma chave no navegador é pública, virtual ou não. O gateway fica atrás do **seu** servidor, que sabe quem está logado.

**Se ele travar:** a recepção de um prédio. Ninguém sobe direto; ela anota quem veio, para onde foi, e barra quem não pode. E, se ela fecha, o prédio inteiro fica do lado de fora.

**Para ir mais fundo:** as opções, conferidas em 22/12/2026. O **LiteLLM** é código aberto e roda no seu servidor; as chaves virtuais dele precisam de um Postgres. **Vercel AI Gateway** e **Cloudflare AI Gateway** são hospedados. O da Vercel não cobra acréscimo sobre o preço do provedor. Se o gateway é seu, rode ao menos duas cópias. Escreva também o plano B: um caminho direto ao provedor, com outra chave guardada, ligado por configuração e testado.

### roteamento-e-fallback

**Comece por:** a pergunta de conceito do marco. O erro 400 mostra que "deu erro, tenta outro" não é uma regra.

**A ideia:** **fallback** é usar outro modelo ou outro provedor quando o principal falha. Ele só ajuda se a falha for **do outro lado**. A pergunta certa a cada erro é: "de quem é o problema, e ele passa sozinho?".

**Mostre:** a tabela é a decisão. Cubra a última coluna e peça a resposta dele.

| O que voltou | O que quer dizer | O que fazer |
|---|---|---|
| 400 | o seu pedido está errado | devolver o erro; outro provedor recusaria também |
| 400 com mensagem de limite de gasto | acabou o teto que **você** pôs no painel da Anthropic | aviso a uma pessoa e fallback; o pedido está certo |
| 401 ou 403 | chave errada ou sem permissão | alarme; repetir não conserta |
| 429 com `retry-after: 2` | passou do limite por minuto | esperar, se couber no tempo do usuário; senão, fallback |
| 429 **sem** `retry-after` | pode ser o teto de gasto do mês | não repetir; fallback e aviso a uma pessoa |
| 500 ou 529 | o provedor falhou ou está lotado | uma repetição curta, depois fallback |
| nada, por 20 segundos | não se sabe | desistir no seu limite e ir ao fallback |

E o miolo, em código (sem o caso do teto, que obriga a ler a mensagem do 400):

```js
for (const provedor of [principal, secundario]) {
  let r
  try { r = await chamarProvedor(provedor, pedido, { limiteMs: 1500 }) } catch { continue } // caiu ou demorou
  if (r.status === 429 || r.status >= 500) continue   // problema dele: vai ao próximo
  return { ...r, por: provedor.nome }                 // sucesso, ou problema nosso: para aqui
}
return { status: 503, corpo: { erro: 'nenhum provedor respondeu' } }
```

O caso que mais engana é o último da tabela. Um provedor desligado recusa na hora. Um provedor **mudo** aceita o pedido e não diz nada. Sem um limite seu, o paciente fica minutos olhando a tela. No laboratório, com limite de 1,5 segundo, o secundário responde em 1,7.

Quando a resposta vem em pedaços (streaming), um limite para a resposta inteira cortaria as longas. Use dois: um até o **primeiro** pedaço, outro para o silêncio **entre** pedaços. E, se a queda vier depois de o usuário já ter lido meia frase, não emende a voz de outro modelo. Apague e recomece, ou mostre que parou.

**Onde confunde:** repetição em três camadas. A biblioteca da Anthropic já repete duas vezes, ou seja, faz três tentativas. Se o gateway também tenta três e o seu código também, um clique vira 3 × 3 × 3 = **27** pedidos num provedor que já estava caído. Escolha uma camada para repetir e desligue as outras.

**Fallback nunca usado é aposta.** A Amazon conta que, em 2001, o site guardava num cache as velocidades de entrega. O cache falhou, e o plano reserva entrou: cada servidor foi perguntar direto ao banco. O banco não aguentou, e o que era a falha de uma informação na tela virou o site inteiro fora. Com modelos é parecido: na hora da queda, a sua conta no secundário recebe de zero a tudo num minuto e pode bater nos limites dela, inclusive no que freia aumento brusco (7.7). A saída é mandar para ele uma fração pequena todo dia. Assim você sabe que a chave vale, que o limite chega e que as respostas prestam.

**Se ele travar:** o estepe do carro. Quem nunca o calibrou descobre na estrada.

**Para ir mais fundo:** o prompt não viaja de graça. O texto afinado para um modelo pode piorar em outro, e o formato de ferramentas muda. Rode a sua suíte de evals (7.2) no secundário **antes** e escreva a nota mínima. Em geral há dois passos: primeiro outro modelo do mesmo provedor, que resolve a lotação de um deles; depois outro provedor, que resolve a queda da empresa. No segundo, o dado do paciente vai para outro fornecedor, e isso precisa estar no contrato antes da emergência.

### modo-sem-ia

**Comece por:** "são oito da noite, os dois provedores caíram. O que o paciente lê?". Se a resposta for "erro 500", a aula começa aqui.

**A ideia:** o **modo sem IA** é o que o produto entrega quando o modelo não responde. É uma decisão de produto, recurso por recurso, tomada com calma, antes. São quatro saídas: **fazer sem** (a regra antiga, um formulário), **deixar para depois** (fila), **passar para uma pessoa** e **esconder o recurso**.

**Mostre:**

| Recurso do Agendê | Sem IA | O que a pessoa lê |
|---|---|---|
| Responder no WhatsApp | guarda, avisa a recepção | "Recebemos a sua mensagem. Uma pessoa da equipe responde em seguida." |
| Marcar horário | menu com botões, sem modelo | "Escolha um horário: 14h · 15h · 16h" |
| Resumir a consulta | fila; roda quando voltar | "O resumo fica pronto mais tarde." |
| Sugerir texto de promoção | some da tela | nada |

A agenda, que é o que a clínica paga, não aparece na tabela. Ela não pode depender do modelo. Se marcar horário parar porque a IA caiu, o defeito é do desenho.

Falta decidir **quem** troca e **quando**. A ida automática ao secundário vale para erro passageiro. Passar o dia inteiro nele é decisão de uma pessoa, com a nota do eval na mão. Escreva o nome dela.

**Onde confunde:** mandar "Desculpe, estou com dificuldades técnicas" e considerar resolvido. A mensagem do paciente foi guardada? Alguém vai ver? O texto honesto diz o que acontece agora, e o sistema faz isso acontecer.

**Se ele travar:** a loja quando a maquininha cai. Ela tem uma placa pronta: "só dinheiro ou Pix". Alguém pensou naquilo num dia bom.

**Para ir mais fundo:** com o provedor fora por horas, cada pedido ainda gasta 1,5 segundo para descobrir o que já se sabe. O disjuntor da 5.1 resolve: depois de algumas falhas seguidas, o gateway para de tentar e de tempos em tempos manda um pedido de teste. E ensaie: uma vez por trimestre, desligue a chave do principal em horário calmo e olhe a tela do paciente.

### orcamento-por-tenant

**Comece por:** a pergunta de previsão do marco.

**A ideia:** quem usa IA paga por uso, e o cliente paga mensalidade fixa. Um cliente com um robô em laço, ou um defeito seu, transforma isso em prejuízo num fim de semana. A OWASP chama de **consumo ilimitado**. São duas travas, e uma não substitui a outra. O **limite por minuto** segura a velocidade. O **orçamento do mês** segura o total. Quem gasta devagar o mês inteiro passa pela primeira e só para na segunda.

Conferir o orçamento parece fácil: se gastou menos que o teto, deixa passar. Só que o gasto só se conhece **depois** da resposta. Trinta pedidos que chegam juntos leem o mesmo "gastou zero", e todos passam.

**Mostre:** o que rodou no laboratório, com teto de 5.000. Cada resposta custa 294, e a Aurora já tinha gastado perto de 1.170 em quatro mensagens antes da rajada:

```
confere e depois chama     30 atendidos            gasto no mês 9.990     ← o dobro do teto
reserva e depois chama      2 atendidos, 28 × 402  gasto no mês 1.758     ← o outro cliente segue normal
```

**Reservar** é separar, antes de chamar, o máximo que o pedido pode custar: a entrada mais `max_tokens` de saída. Aqui são 1.908 por pedido: a primeira e a segunda reserva cabem no que sobrava, e a terceira não. Quando a resposta chega, a reserva vira o custo real, e a sobra volta. É o que o cartão faz no posto de gasolina.

Repare no preço: só 2 passaram, e pelo gasto real caberiam mais. A reserva supõe a resposta mais longa, então `max_tokens` folgado demais recusa quem poderia entrar. Do outro lado está o **teto mole**, que confere no começo e aceita passar um pouco. É assim que o AI Gateway da Vercel descreve o dele (08/12/2026). Para um teto de US$ 20 por cliente, com poucos pedidos por vez, o teto mole basta. Com rajada, robô ou plano grátis, reserve.

Agora o **cache de resposta**, que devolve a mesma resposta sem chamar o modelo. O **exato** só vale para pedido idêntico. A chave dele precisa dizer **de quem** é e **com quais instruções** foi feito:

```
chave = pergunta                                "Qual é o horário?" → o Salão recebe o horário da Aurora
chave = cliente + instruções + pergunta         cada um com o seu
```

O **cache semântico** vai além: devolve a resposta de uma pergunta **parecida**. "Posso tomar sol antes da sessão?" e "posso tomar sol depois da sessão?" são quase iguais para a máquina, e a resposta muda. Num sistema com vários clientes e dado de saúde, comece sem ele.

**Onde confunde:** cache de resposta não é cache de prompt. Aqui se pula o modelo inteiro. No da 7.7, o modelo responde de novo, e só a leitura do começo repetido sai mais barata.

**Se ele travar:** trinta pessoas com cópias do mesmo cartão, em trinta caixas, no mesmo segundo. Todas veem saldo. A reserva é o banco segurar o valor antes de aprovar.

**Para ir mais fundo:** o gasto e as reservas precisam morar num lugar comum a todas as cópias do gateway, um banco ou um Redis. Senão, cada cópia tem o seu teto. A documentação do LiteLLM diz isso da reserva dele: sem Redis, cada processo só vê a sua. No Cloudflare, a chave padrão do cache inclui o cabeçalho de autenticação e o corpo todo. Quem define uma chave própria passa a dividir a resposta com todos que mandarem a mesma chave, e o cliente precisa estar nela.

### Agora, depois, exagero

| Agora, de 1 a 5 pessoas | Quando crescer | Exagero |
|---|---|---|
| um módulo único no servidor; gasto por cliente numa tabela; limite de espera; modo sem IA escrito | gateway pronto, com chave virtual por cliente e secundário recebendo uma fração do tráfego | escrever o próprio gateway, ou manter cinco provedores |

**Sinal para mudar:** o segundo sistema que usa IA; a primeira conta que ninguém soube explicar; ou a primeira queda em que o cliente avisou antes de você.

## Marcos

`node .claude/scripts/trilha.js milestone 7.6 <id>`:

- `gateway`: ele desenha a porta única e diz duas coisas que ela cobra. Caça quem só lista vantagens e quem quer chamar o gateway pelo navegador.
- `roteamento-e-fallback`: ele separa erro nosso de erro do provedor e sabe que mudo é diferente de caído. *Conceito:* o provedor respondeu 400; por que mandar o mesmo pedido ao segundo provedor é pior que devolver o erro? Caça repetição em três camadas e o secundário que nunca recebeu um pedido.
- `modo-sem-ia`: ele escreve o que a pessoa lê e o que o sistema faz com o pedido dela. *Aplicação:* os dois provedores fora por quatro horas; o que cada recurso com IA do sistema dele entrega? Caça "erro, tente mais tarde" sem ninguém avisado.
- `orcamento-por-tenant`: ele explica por que conferir não basta e o que a reserva custa. *Previsão, antes de explicar:* teto de 5.000, nada gasto ainda, cada resposta custa uns 300, trinta pedidos juntos, e o código confere o gasto antes de cada chamada; quanto se gasta? (Uns 9.000: os trinta passam.) Caça cache sem o cliente na chave.

## Caso real

**OpenAI, 11 de dezembro de 2024.** A API ficou fora ou degradada das 15h16 às 19h38 no horário da Califórnia: no Brasil, das 20h16 à 0h38. ChatGPT e Sora caíram junto. A empresa publicou a causa: um serviço novo de monitoramento, ligado em todos os servidores, sobrecarregou o sistema que coordena esses servidores, e eles deixaram de se encontrar uns aos outros. O teste tinha passado, num ambiente pequeno demais para mostrar o problema.

Conte depois de `modo-sem-ia`, pelo lado de quem consome. Foram mais de quatro horas, no horário em que paciente manda mensagem. Outro modelo da **mesma** empresa não ajudaria. Pergunte: o que o Agendê teria mostrado naquela noite? E quem, no time dele, saberia que era o provedor, e não o próprio código?

## Laboratório

Opcional, de 35 a 45 minutos, no computador. Na pasta `oficina-arquitetura`: `node ../arquitetura/oficina-kit/kit.mjs preparar 7.6`, e siga o `LEIA.md` de `labs/7.6`. Ele prevê, roda `node ver.mjs`, muda `gateway.mjs` e `atendimento.mjs` e roda de novo.

Esperado antes de mexer: com o principal caído, 5 erros em 5; com ele mudo, nenhuma resposta; o Salão recebendo o horário da Aurora; perto de 10.000 gastos com teto de 5.000; e o paciente sem resposta. Esperado depois: 5 atendidos pelo secundário; o mudo resolvido em cerca de 1,7 segundo; cada um com o seu horário; 2 atendidos e 28 com status 402; e a mensagem esperando uma pessoa.

Se o gasto ainda passar do teto, a reserva está sendo feita depois da chamada. Se um cliente que gastou pouco receber 402, a reserva não está sendo devolvida, talvez só no caminho do erro. Se a conferência acusar o 400, o laço troca de provedor em qualquer erro. No fim, `conferir 7.6`.

O provedor e o gateway são pequenos e escritos ali. Em produção, use um pronto; as decisões são as mesmas.

## Para fixar

No fim, ele deveria conseguir dizer, sem olhar:

- Todo pedido ao modelo passa por uma porta só, no servidor. Ela conta, limita e troca, e também pode cair.
- Problema meu, eu devolvo; problema do provedor, eu troco; silêncio tem limite de espera.
- Um fallback que não recebe tráfego é uma aposta.
- Conferir o gasto não segura rajada; reservar segura.
- Quando a IA cair, no meu sistema a pessoa vai ler: "___".

Próxima: 7.7, Custo, latência, qualidade e escolha de modelo.
