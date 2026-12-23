---
name: aula-4-5
description: Aula 4.5, Cache, consistência, capacidade e degradação. O aluno decide quanto dado velho cada tela tolera e quem o invalida, escolhe a camada certa (inclusive o cache do Next.js), calcula se o banco aguenta sem o cache e desenha o que aparece quando ele cai. Carregue apenas quando o estado indicar esta aula.
user-invocable: false
---

# Aula 4.5: Cache: consistência, capacidade e degradação

**Goal:** o aluno escreve, para cada fluxo com cache, quanto dado velho se tolera, como ele sai de lá quando o dado muda e o que aparece quando o cache some; e sabe, por conta, se o banco dele fica de pé sozinho.

Contexto para discorrer, do seu jeito: o painel da clínica demorava. Alguém pôs um cache na frente, e virou instantâneo. O processador do banco caiu para 5%, e em março Rafa diminuiu o plano para economizar. Numa segunda de abril, o servidor de cache reiniciou. Era só o cache: nada se perdeu. Em dez segundos o painel não abria. Em vinte, **a recepção não conseguia marcar horário**, uma tela que nunca usou cache nenhum.

O cache tinha deixado de ser um acelerador e virado uma parede de sustentação, sem que ninguém decidisse isso. A aula trata das três perguntas que aquele "põe um cache" pulou: quanto dado velho posso mostrar, quem tira o velho de lá, e o que acontece no dia em que ele não estiver.

## Antes de começar

- **Dado derivado** (4.1): dá para refazer a partir da fonte. Todo cache é um. Se não dá para refazer, não é cache, é um banco sem backup.
- **Pool:** as poucas conexões com o banco que o app inteiro divide (4.2).
- **p95:** o tempo em que 95 de cada 100 pedidos terminam (1.1).
- **Chave:** o nome pelo qual se acha um valor guardado, como `painel:clinica-7:2027-03`.

## Como explicar

### revisao-padroes-cache

**Comece por:** "a tela pede o painel. Escreva em quatro passos o que o código faz, com um cache no meio." Quase todos inventam o padrão mais usado sem saber o nome.

**A ideia:** o padrão do dia a dia é o **cache-aside**: o app olha no cache; se está lá (*acerto*), usa; se não está (*falta*), vai ao banco, guarda com um prazo de validade e devolve. O prazo é o **TTL**.

Há outros, e a diferença é quem grava e quando. No *read-through*, o próprio cache busca no banco. No *write-through*, cada gravação passa pelo cache e pelo banco, na hora. No *write-behind*, o cache aceita a gravação e manda ao banco **depois**: rápido, e quem perder o cache perde dado. Para saldo e agenda, esse último não serve.

**Mostre:** o que acontece quando um valor muito pedido vence. A consulta leva 0,3 s e há 200 pedidos por segundo daquela chave:

```
10:00:00,000   o painel vence
10:00:00,005   pedido 1: falta → vai ao banco
10:00:00,010   pedido 2: falta (o 1 ainda não voltou) → vai ao banco
   ...
10:00:00,300   60 consultas iguais no banco, para obter a mesma resposta
```

É o **estouro de manada**. Três remédios, que se somam:

1. **Um vai, os outros esperam por ele** (*single flight*): o primeiro busca, e quem chega com a mesma chave aguarda a mesma resposta. Dez linhas de código.
2. **Vencer em horas diferentes:** TTL de 5 minutos mais um sorteio de até 1 minuto. Sem isso, o que foi carregado junto vence junto.
3. **Renovar antes de vencer:** passou de um certo ponto, alguém busca o novo em segundo plano enquanto os outros recebem o atual.

**Onde confunde:** o single flight dentro do programa vale por **instância**. Com 30 instâncias no ar, são até 30 consultas, e não uma. Costuma bastar; se não bastar, a combinação passa a ser no cache compartilhado.

**Se ele travar:** a pergunta feita por vinte alunos ao mesmo tempo. Um vai à secretaria e volta com a resposta para a sala.

**Para ir mais fundo:** guarde também o "não existe", por poucos segundos. Se cada busca por um código inexistente vai ao banco, alguém com um laço errado, ou com má intenção, atravessa o cache inteiro.

### camadas

**Comece por:** "o mesmo painel pode estar guardado em quantos lugares neste momento?". São cinco, e cada um envelhece sozinho.

**A ideia:** quanto mais perto da pessoa, mais rápido, e mais difícil de corrigir quando está errado.

| Camada | Guarda para quem | Some quando | Bom para |
|---|---|---|---|
| Navegador | uma pessoa | ela fecha, ou o prazo vence. **Você não alcança** | imagem, fonte, código com versão no nome |
| CDN (rede de entrega) | **todos** | prazo, ou você manda limpar | página pública |
| Memória do programa | quem cair naquela instância | a instância morre, ou há deploy | valor pequeno e muito lido |
| Cache compartilhado (Redis, Valkey) | todas as instâncias | prazo, falta de memória, reinício | painel, sessão, contagem |
| O próprio banco | todos | ele gerencia sozinho | as páginas mais lidas já ficam na memória |

A última linha explica muita coisa: um banco com memória suficiente **já é** um cache. Antes de pôr outro na frente, veja se a consulta tem índice (4.1). Cache em cima de consulta ruim esconde a consulta ruim até a segunda de abril.

**Mostre:** no Next.js 16, com *Cache Components*, a decisão cabe na função:

```ts
async function painelDoMes(clinicaId: number, mes: string) {
  'use cache'
  cacheLife('minutes')                      // por quanto tempo vale
  cacheTag(`painel-${clinicaId}`)           // por que nome eu mando esquecer
  return consultarPainel(clinicaId, mes)    // os argumentos entram na chave sozinhos
}
```

| Diretiva | Onde guarda | Escolha quando |
|---|---|---|
| `'use cache'` | na memória da instância | o conteúdo é igual para muita gente. Em função serverless a memória some cedo |
| `'use cache: remote'` | num depósito compartilhado e durável | a consulta é cara e a memória da instância não segura |
| `'use cache: private'` | só no navegador da pessoa | o conteúdo depende de cookie de quem está logado |

Este painel é caro e o Agendê roda na Vercel: pela tabela, ele pede a segunda linha.

**Onde confunde:** a chave. O `clinicaId` acima veio de **quem está logado, conferido no servidor**. Se ele não entrar na chave, a primeira clínica a abrir o painel deixa o resultado guardado para todas. É o defeito mais caro desta aula, e nenhum teste com um cliente só o encontra. A 6.1 põe o cliente em todas as camadas.

**Se ele travar:** comida pronta. Na mochila (navegador), na lanchonete da esquina (CDN), na sua geladeira (memória), na do prédio (compartilhado). Quem estragou na mochila, ninguém recolhe.

**Para ir mais fundo:** sem configurar `cacheLife`, o perfil padrão do Next renova a cada 15 minutos e não expira nunca. É um número escolhido por outra pessoa para o seu dado. E o que está na memória, com `'use cache'`, zera a cada deploy: o deploy das 10h é, para o banco, uma pequena queda de cache.

### consistencia-e-invalidacao

**Comece por:** a tabela, só com a primeira coluna. Peça o número antes de mostrar.

**A ideia:** todo cache mostra dado velho; a decisão é **quanto**. E quem decide não é o programador, é a consequência.

| Tela | Velho aceitável | Quem tira de lá |
|---|---|---|
| Preços na página pública | 1 hora | tempo, e a marca quando alguém edita |
| Painel do mês | 15 minutos, com a hora na tela | tempo |
| Agenda do dia, na recepção | poucos segundos, e zero para quem marcou | a gravação |
| "Este horário está livre?", ao confirmar | **nenhum: não passa pelo cache** | o banco responde (4.2) |
| Saldo de créditos, ao gastar | **nenhum** | idem |

As duas últimas são a regra que não se negocia: **mostrar pode usar cache; decidir, não.**

Há três jeitos de tirar o velho. **Tempo**: simples, erra por no máximo o TTL. **Evento**: a gravação apaga a chave; quase sem atraso, e alguém vai esquecer de apagar em alguma rota. **Marca** (*tag*): a gravação diz "esqueça tudo de `painel-7`", sem saber quantas chaves há. O bom desenho usa dois juntos: evento ou marca para o dia comum, e um TTL como rede de segurança para o dia do esquecimento.

**Mostre:** a ordem importa. Grave no banco e **depois apague** a chave, em vez de escrever nela o valor novo; apagar duas vezes não faz mal, e a próxima leitura busca o certo. Mesmo assim sobra uma fresta:

```
 leitura (sessão A)                         gravação (sessão B)
 falta no cache
 lê do banco: 3 consultas
                                            grava a 4ª consulta, commit
                                            apaga a chave
 guarda no cache: 3                         ← o velho entrou DEPOIS da limpeza
```

É raro, e sem TTL dura para sempre. Com TTL de 60 segundos, dura 60 segundos. Esse é o motivo de a rede de segurança existir.

A mesma fresta fica larga com réplica (4.3): apagou a chave, a leitura seguinte foi à réplica atrasada, e o valor velho voltou para o cache. **Quem refaz o cache depois de uma gravação lê do primário.**

No Next.js:

```ts
updateTag('painel-7')              // na Server Action de quem gravou: a próxima leitura já é nova
revalidateTag('painel-7', 'max')   // para os outros: serve o velho agora e busca o novo por trás
```

**Onde confunde:** "baixo o TTL para 1 segundo e resolve". Para uma chave muito lida, 1 segundo já tira quase todo o peso do banco, e pode ser ótimo. Para duzentas chaves lidas uma vez por minuto, não há acerto nenhum: só trabalho a mais.

**Se ele travar:** o cardápio na parede. O preço mudou: ou alguém troca o cartaz, ou há uma data de validade nele. No caixa, porém, vale o preço do sistema.

**Para ir mais fundo:** quando nem a fresta serve, guarda-se a versão junto (o número da última mudança) e o cache recusa valor mais velho que o que já viu. O Facebook fez algo parecido no memcached com os *leases*: quem teve a falta ganha uma autorização de escrita, e a limpeza a cancela.

### cache-vira-capacidade

**Comece por:** a previsão do marco, com a conta no papel.

**A ideia:** o cache **esconde** do banco a maior parte dos pedidos. Com 95% de acerto, o banco vê 5 de cada 100. Se o cache some, ele não recebe um pouco mais. Recebe **20 vezes** mais, num segundo. E a queda não precisa ser queda: um reinício, um deploy, uma troca de formato da chave fazem o mesmo.

**Mostre:** a conta. São 120 painéis por segundo, cada consulta leva 0,3 s, e há 20 conexões.

```
o banco consegue:     20 conexões ÷ 0,3 s   =  66 painéis por segundo
chegam:                                       120 por segundo
sobram:                                        54 por segundo, na fila, que só cresce
```

E o que se mediu, no laboratório desta aula, com 6 segundos de cada situação, num computador comum (tempos em ms):

```
                             painel p95    marcar horário p95    consultas pesadas ao mesmo tempo
com o cache                          33                    16                                   0
o cache caiu                       2916                  2652                                  20
o cache caiu, com limite de 8       330                    19                                   8
```

Marcar horário é um `insert` de milésimos. Ele esperou mais de dois segundos e meio **na fila das conexões**, atrás de painéis. É assim que uma peça opcional derruba uma essencial.

A terceira linha é o conserto principal: um **limite de concorrência** no caminho até o banco. No máximo 8 consultas de painel por vez; quem passar disso ouve "agora não" na hora. O painel piora, a agenda vive. Você escolheu quem cai.

Os outros três cuidados:

- **Saber a resposta.** Fora do horário, num ambiente de teste com volume parecido, desligue o cache e veja. "O banco aguenta?" é uma pergunta com data de validade: refaça quando o uso dobrar ou quando alguém reduzir o plano.
- **Aquecer.** Antes de mandar gente para um cache vazio, carregue o que é mais pedido, poucos por vez. O aquecimento sem limite é a própria manada.
- **Voltar aos poucos.** Religar tudo de uma vez, com o cache vazio, é a segunda queda. Há sistemas que ficam presos nela mesmo depois de a causa sumir (5.6).

**Onde confunde:** fila no lugar de recusa. Parece mais gentil. Mas quem espera 20 segundos já recarregou a página três vezes, e agora há quatro pedidos por pessoa. A recusa rápida, com "tente em instantes", é a que deixa o sistema respirar.

**Se ele travar:** a barragem. Vista de baixo, o rio é um riacho manso, e constroem casas na margem.

**Para ir mais fundo:** o limite do programa vale por instância: 8 vezes 30 instâncias são 240. Com muitas, o teto de verdade fica num lugar só: um pool separado para o que é pesado, ou um papel do banco com `connection limit`. Separar para que um não afunde o outro chama-se *bulkhead*, e a 5.1 trata disso.

### cache-como-degradacao

**Comece por:** "o banco está fora. Na tela da recepção, o que é melhor: um erro, ou a agenda como estava há quatro minutos?". Quase todos escolhem a segunda. "E se eu não disser que é de quatro minutos atrás?"

**A ideia:** a mesma cópia que acelera pode **segurar a tela** quando a origem falha. Bastam dois prazos no lugar de um: até aqui está fresco; depois disso, e até ali, serve se não houver coisa melhor; passou do segundo, some.

```
 0 ─────────── 5 min ─────────────────────── 60 min ─────────→
   fresco: usa      velho: tenta o novo;          velho demais:
                    se falhar, mostra com aviso   melhor dizer que não sei
```

**Mostre:** a ordem das tentativas, que é o que o laboratório constrói.

```js
async function ler(clinicaId) {
  // 1. o cache respondeu? use
  // 2. não respondeu: há vaga entre as 8? comece a buscar o novo, sem esperar
  // 3. tenho a última cópia, dentro do prazo? devolva marcada: { de: 'velho', lidoEm }
  // 4. não tenho cópia, mas a busca começou? espere por ela
  // 5. nada disso: 'ocupado' → HTTP 503, com Retry-After
}
```

Com isso, na mesma manhã sem cache, os 721 pedidos de painel foram atendidos com a última cópia, sem uma recusa. Já um programa recém-ligado, sem cópia nenhuma, recusou mais da metade. A degradação depende do que você guardou **antes**.

Servir velho é decisão de produto, e se escreve em três partes: **qual** tela, **até quanto**, e **o que aparece**. "Atualizado às 9h12. Estamos com lentidão" basta. Sem aviso, você trocou um erro visível por um invisível, e alguém vai decidir com ele.

E há onde não vale. Saldo, vaga, preço na hora de pagar, permissão retirada: se não dá para confirmar, recuse (é a folha de "recusa ou arrisca" da 4.3).

**Onde confunde:** contar a idade desde que saiu do **cache**. Se o valor já tinha 8 minutos quando chegou, a pessoa vê "atualizado agora" num dado de 8 minutos. Guarde a hora em que ele saiu do banco, junto do valor.

**Se ele travar:** jornal de ontem. Serve para muita coisa, desde que a data esteja no alto da página.

**Para ir mais fundo:** em HTTP isso já tem nome: `Cache-Control: s-maxage=300, stale-if-error=3600`. A CDN pode usar a resposta vencida por até uma hora se a origem der erro; a da Vercel faz isso (dezembro de 2026). É para página pública: na agenda de uma clínica, a CDN guardaria a de uma e mostraria a todas.

### Agora, depois, exagero

| Agora, de uma a cinco pessoas | Quando crescer | Exagero |
|---|---|---|
| índice antes de cache; cache do framework nas telas públicas | Redis ou Valkey para o que é caro e compartilhado | três camadas para uma tela de 40 ms |
| TTL em tudo, marca no que se edita | aquecimento e volta gradual | invalidação perfeita, sem TTL |
| limite nas duas consultas mais pesadas | pool separado por tipo de trabalho | cache distribuído com réplica para 30 clínicas |

## Marcos

`node .claude/scripts/trilha.js milestone 4.5 <id>`:

- `revisao-padroes-cache`: ele descreve o cache-aside e o que acontece quando uma chave muito pedida vence, com um remédio. Caça quem guarda no cache algo que não dá para refazer.
- `camadas`: ele diz onde cada coisa ficaria e o que some num deploy. *Aplicação:* uma tela do sistema dele: qual camada, qual chave, e o cliente está na chave? Caça cache antes do índice e dado de um cliente em cache de todos.
- `consistencia-e-invalidacao`: para cada fluxo, ele diz quanto velho e quem invalida. *Conceito:* a clínica reclama de um painel errado desde ontem; a gravação apaga a chave e não há TTL. Como o valor velho pode ter ficado, e o que você acrescenta? Caça decidir com dado de cache, e "a invalidação nunca falha".
- `cache-vira-capacidade`: ele faz a conta com os números dele. *Previsão, antes:* 95% de acerto, 200 pedidos por segundo. O cache reinicia. Quanto o banco passa a receber, e por que a tela de marcar horário, que não usa cache, para junto? Caça fila no lugar de limite, e religar tudo de uma vez.
- `cache-como-degradacao`: ele escolhe uma tela que serve velho, com prazo e frase, e uma que não serve. Caça velho sem aviso.

## Caso real

Slack, 22 de fevereiro de 2022. Uma atualização de rotina, em etapas de 25% das máquinas, tirava servidores de cache do ar por um instante. Um programa de controle, vendo o servidor sumir, punha outro no lugar: **vazio**. No horário de pico, a taxa de acerto caiu, e as faltas foram para o banco. Uma das consultas, a dos participantes de conversas em grupo, precisava perguntar a **todos** os pedaços do banco (o *scatter-gather* da 4.4). O banco saturou, as consultas começaram a falhar, e o que falha não volta para o cache. Sem cache, mais carga; com mais carga, menos cache. O sistema ficou preso ali, mesmo sem a causa inicial.

A saída foi a desta aula: limitar a entrada de clientes, para o banco respirar; mudar a consulta para ler só o que faltava, e de réplicas; e subir o limite aos poucos. Numa das vezes subiram demais, e tiveram de recuar.

Pergunte: qual das três medidas ele já teria pronta hoje? E que peça cada uma protege?

## Laboratório

O laboratório 4.5 leva de 35 a 45 minutos, no computador. É opcional para concluir a aula, e é nele que a ideia assenta. Na pasta `oficina-arquitetura`:

```
node ../arquitetura/oficina-kit/kit.mjs preparar 4.5
```

Ele abre `labs/4.5/LEIA.md` e segue os passos com o Claude da oficina. Há um Postgres de verdade, um cache num programa à parte e um app com duas rotas: ver o painel, pesada, e marcar horário, leve. Ele faz a conta antes, derruba o cache e vê a rota leve parar junto. Depois põe o limite, e mede; e então faz o app mostrar a última cópia, com prazo.

```
node ../arquitetura/oficina-kit/kit.mjs conferir 4.5
```

A conferência conta consultas simultâneas, confere se o velho vem marcado e dentro do prazo, e testa o caso difícil: programa recém-ligado, sem cache e sem cópia. As decisões por fluxo vão para `caderno/05-dados.md`, na parte `## Cache`. Quando ele voltar, pergunte: o banco do seu sistema aguenta sem o cache, e como você sabe? Em produção, o cache é um Redis ou um Valkey, e a operação dele é assunto da trilha de Infraestrutura. Pelo celular, faça com ele a conta do quarto marco, com os números do sistema dele.

## Para fixar

No fim, ele deveria conseguir dizer, sem olhar:

- Mostrar pode usar cache. Decidir, não.
- Cada fluxo com cache tem um número de quanto velho aceita, um jeito de tirar de lá e um TTL de segurança.
- Se o cache some, o banco recebe tudo de uma vez. No meu sistema isso dá ___ pedidos por segundo, e ele aguenta ___.
- O limite até o banco protege quem não usa cache nenhum.
- Velho com data é informação. Velho sem data é erro escondido.

Próxima: Q4, Quiz do módulo 4. Gancho: oito cenários curtos, de outros negócios, que misturam as cinco aulas; sem nota.
