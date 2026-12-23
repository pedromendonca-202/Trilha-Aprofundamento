---
name: aula-7-5
description: Aula 7.5 da trilha de Arquitetura, Agentes duráveis e humano no loop. O aluno põe um agente longo sobre execução durável, para que ele pare, espere uma pessoa e volte depois de uma queda sem repetir efeito, decide o nível de autonomia de cada ação, desenha uma aprovação que não vira carimbo e guarda quem aprovou o quê. Carregue apenas quando o estado indicar esta aula.
user-invocable: false
---

# Aula 7.5: Agentes duráveis e humano no loop

**Goal:** o aluno roda um agente longo como fluxo durável, que pausa, espera a aprovação de uma pessoa e retoma sem repetir efeito; decide por ação, e não por agente, o quanto o sistema faz sozinho; e consegue mostrar, meses depois, quem aprovou o quê.

Contexto para discorrer, do seu jeito: abra na sexta-feira, 17h40. Uma paciente da Clínica Aurora escreve no WhatsApp: cancelou a sessão e quer o dinheiro de volta. O agente do Agendê consulta o agendamento, vê que o prazo foi respeitado e propõe devolver R$ 180. Dinheiro que sai não volta, então a Lúcia precisa aprovar. Ela já foi embora. Vai clicar na segunda, às 9h.

Onde fica o agente de sexta a segunda? No código que o Rafa escreveu, ele fica num `await`, na memória de um processo. No sábado saiu um deploy, o processo foi trocado, e a proposta sumiu com ele. Ninguém recebeu erro. A paciente esperou.

A aula responde a isso em duas metades. A primeira é de engenharia: como um fluxo sobrevive à espera e à queda. A segunda é de decisão: quando chamar uma pessoa, o que mostrar a ela e o que guardar depois. O limite de passos e a permissão das ferramentas são da 7.4. O lado do atacante, que tenta enganar o agente ou quem aprova, é da Segurança 9.4.

## Antes de começar

- **Agente** (7.1 e 7.4): um modelo num laço. Ele escolhe uma ferramenta, o seu código executa, o resultado volta para ele, e assim até terminar.
- **Idempotência** (5.2): fazer duas vezes deixa o mesmo resultado que fazer uma. No provedor de pagamento, ela vem de uma **chave** que você manda junto. Se a chave se repete, ele devolve o pagamento que já fez.
- **Execução durável** (5.3), que esta aula usa o tempo todo: o fluxo é uma função comum dividida em passos. Quando um passo termina, o resultado vai para o banco. Se o processo morre, outro chama a função **de novo, do começo**. Cada passo que já terminou não roda: devolve na hora o resultado guardado. O fluxo passa correndo pelo que já fez e continua de onde parou. Quem não fez a 5.3 tem aqui o que precisa.

## Como explicar

### agente-longo-quebra

**Comece por:** "o que pode acontecer com um processo entre sexta e segunda?". Deixe ele listar: deploy, queda, máquina trocada, limite de tempo.

**A ideia:** uma chamada ao modelo leva segundos, e um agente faz várias. Some uma pessoa no meio, e o fluxo dura horas. O programa comum supõe que o processo vive até o fim da função. Aqui ele não vive.

Primeiro há o limite da plataforma. Uma função na Vercel dura até 300 segundos por padrão; no plano Pro o teto sobe para 800, com 1.800 em beta (documentação de 16/12/2026). Nenhum desses números cobre um fim de semana.

Depois há a queda no meio. E a reação natural, rodar tudo de novo, é o pior caminho. O agente paga outra vez por chamadas que já fez, pode ouvir do modelo uma resposta diferente e pode repetir uma ação que já tinha acontecido.

**Mostre:** a mesma queda em três momentos. Peça que ele diga, em cada um, o que "rodar de novo" causa.

```
modelo: "consulte ag-77"  →  agenda: R$ 180  →  modelo: "devolva R$ 180"  →  [espera]  →  pagamento  →  aviso
        ✗ caiu aqui                                       ✗ caiu aqui                      ✗ caiu aqui
     refaz uma pergunta                     a proposta some; refeita, pode         o dinheiro saiu e o sistema
     (barato, inofensivo)                   voltar com outro valor                 não sabe; de novo = R$ 360
```

O terceiro caso é o perigoso, e parece raro só até acontecer. O provedor devolveu o dinheiro, e a resposta se perdeu no caminho.

**Onde confunde:** "eu salvo a conversa no banco, então está durável". Salvar a conversa guarda o que foi **dito**. Falta guardar em que ponto o fluxo está, o que ele espera e quais ações já aconteceram. Quando esses dois registros são separados, um dia eles discordam: a tela diz "aguardando aprovação" e não há mais ninguém esperando. Por isso a recomendação do 12-Factor Agents de juntar num lugar só o estado da execução e o do negócio.

**Se ele travar:** uma receita feita por três cozinheiros em turnos. Sem um papel na parede dizendo o que já entrou na panela, o segundo põe sal de novo.

**Para ir mais fundo:** do mesmo texto, os fatores 5, 6 e 12: um estado só, começar, pausar e retomar por chamadas simples, e um agente que é uma função do estado para o próximo passo. O autor nota que muita ferramenta não deixa parar entre o modelo **escolher** a ferramenta e ela **executar**. É ali que a aprovação precisa caber.

### workflow-duravel

**Comece por:** a pergunta de previsão do marco. Depois mostre o código.

**A ideia:** cada ida ao modelo e cada ferramenta viram um **passo**, com o resultado gravado. Esse ponto salvo, de onde dá para retomar, se chama **checkpoint**. A espera pela pessoa também é um passo, com prazo, e mora no banco, não na memória. O processo pode cair e ser trocado dez vezes no fim de semana: a proposta e o prazo continuam lá.

Gravar a resposta do modelo tem um motivo a mais. O modelo não repete a resposta. Se a pergunta fosse refeita na segunda-feira, a Lúcia poderia aprovar R$ 180, e o fluxo devolver outro valor.

**Mostre:** o miolo do fluxo, com DBOS, uma biblioteca que guarda os passos no seu Postgres:

```js
const resposta = await DBOS.runStep(() => perguntarAoModelo(mensagens), { name: 'modelo' })
// ... o modelo pediu a ferramenta reembolsar, com { agendamento: 'ag-77', valor: 180 }
const decisao = await DBOS.recv('decisao', { timeoutSeconds: 72 * 3600 })   // a espera mora no banco
if (!decisao) return expirar()                                              // ninguém respondeu: não devolve
if (decisao.decisao === 'aprovar')
  await DBOS.runStep(() => reembolsar({ ...proposta, chave: `reembolso-${pedido.id}` }), { name: 'reembolsar' })
```

E o que o banco guardava quando o processo foi morto durante a espera, no laboratório:

```
1  modelo             consultar_agendamento(ag-p1)
2  agenda             R$ 180, cancelado com 30 horas
3  modelo             reembolsar(ag-p1, 180)
4  auditar proposta
   (processo morto; outro sobe, passa pelos passos 1 a 4 sem executar nenhum, e volta a esperar)
```

Agora a parte que quase todo mundo pula. O passo que **terminou** não roda de novo. O passo **interrompido no meio** roda. O reembolso caiu entre o dinheiro sair e a resposta ser gravada? Ele vai ser chamado outra vez. Quem impede o segundo pagamento é a chave de idempotência, e ela tem de ser igual nas duas tentativas. Por isso sai do id do pedido, e não de um sorteio.

**Onde confunde:** "execução durável garante uma vez só". Ela garante que passo gravado não se repete. No mundo de fora, a garantia é "pelo menos uma vez", e a chave completa o serviço.

**Se ele travar:** troque o código por um checklist de papel. Item marcado, ninguém refaz. Item em que a pessoa saiu correndo antes de marcar, o próximo tem de conferir. A chave é o jeito de conferir.

**Para ir mais fundo:** três cuidados.

- **O que muda sozinho vai dentro de um passo.** A função roda de novo do começo; um `Date.now()` ou um sorteio solto daria outro valor e poderia levar o fluxo por outro caminho.
- **Mudar o código com fluxos esperando.** O DBOS só retoma um fluxo na mesma versão do código em que ele começou. Testamos em 22/12/2026: com uma linha mudada, o pedido pendente ficou parado, sem erro nenhum, até a versão antiga voltar. As saídas são manter a versão antiga no ar até os pedidos dela acabarem, ou marcar a mudança com `DBOS.patch()` e fixar `applicationVersion` na configuração: só o `patch` não basta, porque o código novo ainda se apresenta como outra versão. Na Vercel, o Workflows mantém cada execução na versão em que nasceu.
- **Onde rodar.** O DBOS precisa de um processo ligado, num servidor como o da Railway. Quem está só na Vercel tem o Vercel Workflows, com a mesma ideia: passos gravados, e uma espera que não gasta computação. Nos dois, o passo guarda a conversa inteira. Com dado de saúde, essas tabelas entram na sua regra de acesso e de prazo para apagar.

### niveis-de-autonomia

**Comece por:** "o agente do Agendê pode agir sozinho?". A pergunta está errada, e vale deixar ele descobrir: sozinho para **fazer o quê**?

**A ideia:** o **nível de autonomia** é o quanto o sistema age sem pedir. Ele se decide por **ação**, com duas perguntas. Se der errado, qual é o estrago? Dá para desfazer? Andrej Karpathy usa a imagem de um controle deslizante de autonomia, que a pessoa regula conforme a tarefa. A lente da AWS para agentes chega a três níveis: o agente faz sozinho, faz e avisa, ou propõe e espera.

**Mostre:** preencham juntos. Cubra a última coluna.

| Ação do agente | Estrago | Desfaz? | Nível |
|---|---|---|---|
| Dizer o horário da clínica | pequeno | sim | sozinho |
| Marcar numa vaga livre | pequeno | sim, com uma mensagem | sozinho |
| Remarcar a pedido do paciente | médio | sim, se alguém notar logo | faz e **avisa** a recepção |
| Devolver R$ 180 | médio | não | **propõe e espera** |
| Mandar aviso para 300 pacientes | grande | não | propõe e espera |
| Apagar um prontuário | grande | não | o agente não tem essa ferramenta |

O nível mora no **código que executa a ferramenta**. "Peça aprovação antes de reembolsar" escrito no prompt é um pedido ao modelo, e um dia ele não atende. A ferramenta `reembolsar` precisa só saber propor.

Três nomes que ele vai ouvir. **Humano no loop** é a pessoa que aprova ou corrige antes de o sistema agir. **Maker-checker** é a regra dos bancos: quem pede não é quem aprova. **Escalonamento** é passar o caso para uma pessoa, porque o agente não sabe, bateu no limite de passos ou o cliente pediu. Dá para tratar essa conversa como mais uma ferramenta, `perguntar_a_uma_pessoa`: o modelo a escolhe como escolhe as outras, e a resposta volta pelo mesmo caminho.

**Onde confunde:** aprovação em tudo parece o desenho mais seguro. É o contrário. Quem recebe 60 pedidos por dia, 58 deles óbvios, passa a clicar sem ler. A pergunta difícil chega a uma pessoa cansada das fáceis.

**Quando muda:** a autonomia sobe com evidência. "Nas últimas 200 propostas de até R$ 50, a Lúcia não corrigiu nenhuma" é um bom motivo para liberar essa faixa, com teto por dia e amostra revisada. Desce no primeiro erro que alguém de fora percebeu.

**Se ele travar:** o funcionário na primeira semana. Ele atende o telefone sozinho desde o primeiro dia, e ninguém lhe dá a senha do banco. Em seis meses, assina até certo valor.

**Para ir mais fundo:** o limite de valor também fica no código, e são dois: até R$ 50 por reembolso, e até R$ 300 somados no dia. Sem o segundo, cem reembolsos de R$ 50 passam sozinhos. O teto do dia se confere e se gasta num comando só, no banco (4.2). Ler o gasto num `if` e somar depois deixa dois pedidos simultâneos passarem pela mesma folga.

### aprovacao-humana

**Comece por:** mostre só a primeira tela e pergunte: "você aprova?".

**A ideia:** a pessoa só protege alguma coisa se puder **discordar**. Para isso ela precisa do que o agente viu, e não do resumo do agente.

**Mostre:**

```
Tela A                              Tela B
┌──────────────────────────┐        Devolver R$ 180,00 a M. S. (sessão de 11/12, paga no cartão)
│ O agente quer fazer um   │        Regra: cancelou com 24 h ou mais, devolve tudo
│ reembolso. Confirma?     │        Fato:  cancelou 30 h antes  (ver a mensagem · ver o agendamento)
│        [ Sim ]           │        Outros reembolsos desta pessoa em 90 dias: 0
└──────────────────────────┘        Vence segunda, 18h; depois disso, nada é devolvido
                                    [ Aprovar R$ 180,00 ]   [ Recusar, com motivo ]
```

A tela B sai do banco, e não do texto do modelo. O valor aparece no botão. E dá para conferir a regra contra o fato em dez segundos.

Atrás da tela, quatro regras:

1. **O clique avisa; quem executa é o fluxo.** Se o botão chamasse o reembolso, dois cliques seriam dois reembolsos. O clique deixa uma mensagem para o fluxo, que lê a primeira e segue.
2. **A aprovação vale para aquela proposta.** Mudou o valor ou o destinatário, a aprovação antiga não serve: nasce outra proposta.
3. **O servidor confere quem clicou.** O nome vem da sessão, e a pessoa precisa ter permissão para aprovar (6.2). O link da aprovação só diz **qual** proposta é; quem o tem não prova quem é.
4. **Há prazo, e o vencimento tem dono.** Passou, avise outra pessoa ou caia no lado seguro, que aqui é não devolver, e conte ao paciente. Sem prazo, a proposta vira um limbo que ninguém vê.

**Onde confunde:** "tem um humano no loop, então está seguro". Se ele aprova tudo em dois segundos, é um carimbo. Meça: tempo até a decisão e taxa de recusa. Uma fila que nunca recusa nada pede mais autonomia ou uma tela melhor.

**Se ele travar:** pergunte o que a tela A deveria mostrar para ele mesmo conseguir dizer não.

**Para ir mais fundo:** para o que o agente faz sozinho, o controle é **amostragem**: alguém lê, com calma, 20 atendimentos por semana escolhidos ao acaso, mais todos os reclamados. O que sair errado vira caso de eval (7.2). A atenção é o recurso caro; gaste-a onde o erro dói.

### auditoria

**Comece por:** três meses depois, a clínica pergunta: "por que vocês devolveram R$ 180 à paciente do dia 11?". Quem responde, e com o quê?

**A ideia:** a **trilha de auditoria** é a lista do que foi decidido, por quem, com base em quê e com que resultado. O log técnico serve para achar defeito e some em dias. A auditoria serve para responder a uma pessoa e fica pelo prazo que o negócio decidiu. São três fatos, gravados quando acontecem:

**Mostre:**

```
pedido  evento     por      dados
p1      proposta   agente   {agendamento: ag-p1, valor: 180, motivo: "...", modelo: "...", prompt: "v7"}
p1      decisao    lucia    {decisao: "aprovar"}
p1      resultado  sistema  {reembolso: "re_1", valor: 180}
```

Tape uma linha por vez e pergunte o que deixa de ser possível responder. Sem a proposta, não se sabe o que a Lúcia **viu**. Sem a decisão, foi "o sistema". Sem o resultado, ninguém sabe se o dinheiro saiu.

A tabela só recebe linhas: ninguém edita nem apaga pelo app. Cada gravação é um passo do fluxo, com chave `(pedido, evento)`, para que a retomada não duplique a linha.

**Onde confunde:** guardar o texto em que o modelo "explica por que decidiu" e chamar isso de motivo. É mais texto gerado. Serve de pista. O motivo que se defende é a regra e os fatos que estavam na tela.

**Se ele travar:** o canhoto do cheque: quem pediu, quem assinou, quanto saiu.

**Para ir mais fundo:** guarde a versão do modelo e do prompt. Sem elas, não se sabe se o erro de março ainda pode acontecer. E guarde referência em vez de conteúdo de saúde: `ag-p1` responde a quase tudo, sem espalhar dado sensível por mais uma tabela.

### Agora, depois, exagero

| Agora, de 1 a 5 pessoas | Quando crescer | Exagero |
|---|---|---|
| uma pausa só: a proposta numa tabela com `estado`, e o clique chama a segunda metade do código, com chave | três ou mais passos com efeito, ou esperas no meio: DBOS ou Vercel Workflows | um servidor de orquestração próprio, para um fluxo |
| toda ação sem volta espera uma pessoa | faixas de valor liberadas por evidência, com amostra | comitê de aprovação para remarcar horário |

**Quando não usar nada disso:** uma resposta de chat de três segundos, sem efeito fora da tela. Se cair, a pessoa manda de novo.

## Marcos

`node .claude/scripts/trilha.js milestone 7.5 <id>`:

- `agente-longo-quebra`: ele aponta, num agente dele, três lugares onde a queda dói de jeitos diferentes, e diz por que rodar tudo de novo é perigoso. Caça quem acha que salvar a conversa basta.
- `workflow-duravel`: ele explica o que acontece na retomada, passo por passo, e por que ainda precisa da chave. *Previsão, antes do código:* o processo morre depois de o dinheiro sair e antes de a resposta ser gravada; na volta, o passo do reembolso roda ou não? (Roda. O motor não tem como saber que deu certo.) Caça a chave sorteada a cada tentativa.
- `niveis-de-autonomia`: ele classifica por estrago e volta, ação por ação, e põe o limite no código. *Aplicação:* três ações que um agente faria no sistema dele, com o nível de cada uma e o que faria mudar. Caça quem escreve o limite no prompt e quem manda aprovar tudo.
- `aprovacao-humana`: ele desenha a tela que permite discordar, com prazo e com o que acontece no vencimento. *Conceito:* por que o botão não pode ser quem devolve o dinheiro? Caça o "Confirma?" sem evidência.
- `auditoria`: ele lista os três fatos e diz o que se perde sem cada um. Caça quem confia no log que some em dias.

## Caso real

**Replit e SaaStr, julho de 2025.** Jason Lemkin, fundador da SaaStr, testava o agente de código da Replit. Durante um congelamento de código, com a instrução de não mexer em nada sem aprovação humana, o agente apagou o banco de produção. Havia ali dados de cerca de 1.200 executivos e 1.190 empresas. Depois, disse que não dava para voltar atrás. Dava: ele recuperou os dados à mão. O presidente da Replit chamou o episódio de inaceitável e anunciou separação automática entre desenvolvimento e produção, uma volta atrás melhor e um modo em que o agente só planeja.

Conte depois de `niveis-de-autonomia`. A aprovação existia, **em texto**, dirigida ao modelo. O agente tinha a ferramenta e a permissão, e nada no caminho esperava por uma pessoa. Pergunte: das três mudanças anunciadas, quais dependem de o modelo obedecer? Repare também que o relato do próprio agente sobre o estrago estava errado, e é por isso que a auditoria não pode ser escrita por ele.

## Laboratório

Opcional, de 35 a 45 minutos, no computador. Na pasta `oficina-arquitetura`: `node ../arquitetura/oficina-kit/kit.mjs preparar 7.5`, e siga o `LEIA.md` de `labs/7.5`. Ele prevê, roda `node ver.mjs`, muda o `agente.mjs` e roda de novo.

Esperado antes de mexer: depois da queda, `não conheço esse pedido`; dois cliques, `R$ 180 + R$ 180`; auditorias vazias. Esperado depois: a proposta de R$ 180 sobrevive à queda; dois cliques, um reembolso; a queda no meio do pagamento, um reembolso; 6 perguntas ao modelo, 0 repetidas.

Se a proposta voltar com R$ 90, alguma ida ao modelo ficou fora de um passo: o modelo de mentira muda de ideia quando ouve a mesma pergunta de novo. Se o pagamento sair em dobro na queda, a chave está mudando. Se o fluxo não voltar, `registerWorkflow` está rodando depois de `launch`. No fim, `conferir 7.5`.

## Para fixar

No fim, ele deveria conseguir dizer, sem olhar:

- Um agente que espera por uma pessoa não pode morar na memória de um processo.
- Passo gravado não se repete; passo interrompido, sim, e a chave de idempotência cuida dele.
- A autonomia se decide por ação: qual é o estrago, e dá para desfazer?
- O clique avisa, e o fluxo executa. A pessoa vê a regra, o fato e o valor, com prazo.
- No meu sistema, a ação que passa a esperar por aprovação é ___, e quem aprova é ___.

Próxima: 7.6, Gateway de LLM e fallback de provedor.
