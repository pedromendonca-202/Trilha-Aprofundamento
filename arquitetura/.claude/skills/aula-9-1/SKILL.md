---
name: aula-9-1
description: Aula 9.1, Arquitetura evolutiva. O aluno transforma as decisões de arquitetura em guardiões automáticos (fitness functions) que ele já viu reprovar, libera mudança aos poucos com flags que têm dono e data para morrer, e registra dívida técnica com o juro medido e o sinal para pagar. Carregue apenas quando o estado indicar esta aula.
user-invocable: false
---

# Aula 9.1: Arquitetura evolutiva: fitness functions, entrega progressiva e dívida

**Goal:** o aluno escolhe as poucas características do sistema dele que não podem se perder, escreve para cada uma uma verificação que reprova o PR e prova que ela reprova; separa colocar no ar de liberar para o cliente, sem deixar flag eterna; e decide, com número, que dívida pagar e que dívida deixar.

Contexto para discorrer, do seu jeito: abra com o Agendê três meses depois de um bom desenho. A regra era clara: a cobrança não conhece a IA. Está no ADR, está no CLAUDE.md, todos concordaram. Rafa abre o código para uma mudança pequena e acha a cobrança importando um arquivo de dentro da IA. Quem fez? Um agente, num PR de sexta à tarde que a Lúcia aprovou. O PR funcionava. Ninguém decidiu abandonar a regra; ela só deixou de ser verdade.

É assim que arquitetura morre: não numa decisão ruim, e sim em trinta mudanças pequenas que ninguém percebeu como decisão. A aula vai de por que o desenho escorre, para as máquinas que seguram, para como mudar sem apostar tudo, e termina no que fica devendo. Fica para depois: escrever e revisar o documento de arquitetura (9.2) e o que cada camada de teste prova (9.3).

## Antes de começar

- **Característica de arquitetura** (1.3): uma qualidade que se mede, como isolamento entre clientes, latência ou custo por mensagem.
- **Código de saída:** o número com que um programa termina. Zero é "siga", qualquer outro é "pare". O CI não lê a tela; olha só esse número.
- **CI e regra na `main`:** a máquina que roda as conferências em cada PR, e a configuração do GitHub que faz o vermelho impedir o merge. Se fez a Codebase 1.4, ele já separa pedir, avisar e impedir; lá a máquina cobrava o código, aqui cobra o desenho.
- **RLS:** a regra do Postgres que decide que linhas cada usuário enxerga. Tabela exposta sem ela fica aberta a quem tiver a chave pública.

## Como explicar

### arquitetura-evolutiva

**Comece por:** "que regra do seu sistema todo mundo conhece e ninguém confere?". Quase sempre há uma, e quase sempre já foi quebrada.

**A ideia:** há dois jeitos de errar com mudança. Um é congelar: nada muda sem o arquiteto, e o time para. O outro é deixar correr. **Arquitetura evolutiva** é o caminho do meio: aceitar que o sistema vai mudar sempre, em passos pequenos, e proteger por escrito executável só o que não pode se perder no caminho.

São três hábitos. Primeiro, passo pequeno: cada mudança entra sozinha e dá para voltar. Segundo, decisão que se desfaz: entre duas opções parecidas, prefira a que fecha menos portas (1.2). Terceiro, guardião: para cada qualidade importante, algo que avisa quando ela começou a se perder, no dia em que isso acontece.

O terceiro ficou mais necessário com agentes. Um agente escreve em uma hora o que uma pessoa revisaria em uma tarde, e segue o exemplo que encontra. Se achar um import errado, faz mais três iguais. Pedir no CLAUDE.md ajuda e não garante; o que garante é a máquina do outro lado, e o agente conserta sozinho o que um comando reprova.

**Mostre:** a mesma fronteira, PR a PR.

```
PR 41  a cobrança importa um tipo da IA              "é só um tipo"
PR 47  importa também a função que conta tokens      "já importava de lá"
PR 58  a IA importa o preço da cobrança              agora é um círculo
PR 63  trocar de provedor de LLM quebra a fatura     alguém pergunta: "mas não eram separados?"
```

Pergunte em qual PR a arquitetura mudou. Nenhum revisor barraria o 41 com convicção, e no 63 já custa uma semana. O guardião serve para o 41 virar uma conversa de cinco minutos.

**Quando não vale:** protótipo que vai para o lixo em um mês não precisa de guardião. E guardião demais congela tanto quanto comitê. O sinal de exagero é o time contornar regra toda semana.

**Onde confunde:** "evolutiva" não é "a gente vê depois". O que se protege é decidido cedo; o que fica solto também.

**Se ele travar:** a trilha no parque. Ninguém fiscaliza cada passo, mas há uma cerca no barranco. A analogia quebra num ponto: aqui o barranco muda de lugar, e a cerca precisa ser revista.

### fitness-functions

**Comece por:** a previsão do marco, com o código abaixo na tela.

**A ideia:** o nome técnico do guardião é **fitness function** (função de aptidão): uma verificação objetiva de uma característica de arquitetura. "O código está limpo?" não serve, porque é opinião. "Existe tabela exposta sem RLS?" serve, porque a resposta é sim ou não. Serve também um número com limite: custo por mensagem até tanto.

Quatro famílias cobrem quase todo sistema como o dele:

| Guardião | O que protege | A pergunta |
|---|---|---|
| estrutura | mudar uma parte sem mexer nas outras | algum módulo entrou no interno de outro? (2.3) |
| banco | isolamento entre clientes | há tabela exposta sem RLS? |
| contrato | quem já usa a API | algo publicado sumiu, mudou de tipo ou passou a ser exigido? (3.2) |
| IA | qualidade e margem | os casos de eval ainda passam, dentro do teto de custo? (7.2) |

Agora a parte que quase todo mundo pula. Um guardião também tem defeito, e o defeito dele é silencioso: fica verde. **Guardião que você nunca viu vermelho não protege; decora.** Então, ao criar um, plante a violação de propósito, veja reprovar, desfaça.

**Mostre:** o guardião de RLS do Agendê, verde há três meses.

```js
const TABELAS = ['clinicas', 'membros', 'pacientes', 'agendamentos']   // lista à mão
const problemas = TABELAS.filter((t) => !sql.includes(`alter table public.${t} enable row level security`))
```

Ontem o agente criou `prontuarios`, sem RLS. O que sai? Verde. A lista não conhece a tabela nova, que é justo a que precisava ser olhada. O conserto é parar de perguntar a uma cópia e perguntar à fonte: aplicar as migrações num banco vazio e consultar o catálogo do próprio Postgres.

```sql
select relname from pg_class
where relnamespace = 'public'::regnamespace
  and relkind in ('r', 'p')          -- tabela comum e particionada
  and not relrowsecurity;            -- uma linha aqui já reprova
```

Cada um dos quatro tem o seu jeito de mentir, e vale mostrar os outros três: a regra de import que existe como `warn`, que escreve o aviso e termina em zero; o de contrato que confere se o endereço existe e não vê o campo que mudou de nome; o de evals que imprime o custo e não compara com nada.

Um bom guardião tem ainda duas qualidades. A mensagem diz o que fazer ("importe da porta do módulo; se falta algo nela, exporte"). E ele fica calado diante de mudança boa: alarme falso ensina o time a ignorar o alarme.

**Quando a regra não vale:** vai aparecer o caso legítimo. A saída não é desligar o guardião, é uma exceção com nome, motivo e prazo, no arquivo da regra, aprovada no PR. Três exceções iguais querem dizer que a regra envelheceu: mude a regra e escreva o ADR.

**Onde confunde:** "se está verde, está seguro". Verde responde só à pergunta feita. RLS ligado com uma policy que libera tudo passa nesse guardião; quem pega isso é o teste com dois usuários (9.3).

**Se ele travar:** o detector de fumaça. Tem um botão de teste por um motivo: na parede, o que funciona e o que está sem pilha são iguais.

**Para ir mais fundo:** o termo vem do livro *Building Evolutionary Architectures*. Ele separa a verificação **atômica**, que olha uma coisa só, da **holística**, que olha a combinação (o cache que melhora a latência não abriu o dado de um cliente para outro?). E a **disparada**, que roda no PR, da **contínua**, que roda em produção. Latência costuma ser contínua: a máquina do CI varia demais, e o orçamento de p95 se vigia no sistema real. Para produção há ferramenta pronta: `dependency-cruiser`; `supabase issues --fail-on critical`, que cobra a falta de RLS e outras (olha o banco local; com `--remote`, o do projeto; o antigo `db advisors` está de saída); `oasdiff breaking --fail-on ERR`, para contrato OpenAPI.

### entrega-progressiva

**Comece por:** o fluxo novo de marcação está pronto. Um colega quer ligar para todos na segunda às oito, quando a Bem Viver abre as 40 clínicas. O que ele acharia de ligar primeiro para o Salão da Praça?

**A ideia:** colocar código no ar e liberar para o cliente são dois atos, e dá para separá-los. O código sobe apagado; depois, você acende para um grupo, olha os números e vai aumentando. Se der errado, apaga em segundos, sem novo deploy.

Três nomes para três usos. **Feature flag** é a chave que liga e desliga um caminho do código sem deploy. **Canário** é mandar uma fração do tráfego para a versão nova inteira. **Dark launch** é rodar o caminho novo sem mostrar o resultado, só para comparar com o antigo.

A flag parece de graça e não é. Enquanto existe, há dois sistemas em um, e os dois precisam funcionar. Com três flags já são oito combinações, e ninguém testa as oito. Pior é a que sobra: seis meses depois, ninguém sabe se dá para apagar o caminho velho, e ele fica lá, sem uso, sem teste, a uma chave de distância de voltar.

Por isso flag nasce com dono e data de remoção, e o nome de uma flag morta nunca é reaproveitado.

**Mostre:** o registro e o guardião que cobra a data. É uma fitness function, para dívida.

```js
const flags = [
  { nome: 'confirmacao-por-audio', dono: 'Lúcia', removerAte: '2027-02-15' },
  { nome: 'agenda-nova', dono: 'Rafa', removerAte: '2026-11-30' },
]
const hoje = new Date().toISOString().slice(0, 10)
const vencidas = flags.filter((f) => !f.dono || !f.removerAte || f.removerAte < hoje)
for (const f of vencidas) console.log(`a flag ${f.nome} venceu em ${f.removerAte}: ${f.dono} remove, ou renova a data neste PR dizendo por quê`)
process.exitCode = vencidas.length ? 1 : 0
```

```
a flag agenda-nova venceu em 2026-11-30: Rafa remove, ou renova a data neste PR dizendo por quê
```

**O que se ganha e se perde:** ganha-se um erro que atinge um salão em vez de quarenta clínicas, e a volta em segundos. Perde-se simplicidade: dois caminhos e uma limpeza a fazer. Correção de texto e tela interna não pagam isso. Mudança que toca dinheiro, agenda ou a resposta da IA paga quase sempre.

**Onde confunde:** a flag não desfaz dado. Se o caminho novo gravou num formato que o velho não lê, apagar a flag não resolve; aí vale o expandir, migrar, contrair (Codebase 2.5).

**Se ele travar:** se cada reforma deixar mais um interruptor na parede, um dia ninguém sabe o que cada um liga, e alguém aperta para descobrir.

**Para ir mais fundo:** nem toda flag é temporária. A de lançamento dura semanas; a de permissão (quem tem o plano X) e a de emergência, que desliga uma função em incidente, ficam anos, marcadas como permanentes. A de emergência precisa ser acionada de vez em quando: em 5 de dezembro de 2025, a Cloudflare usou a chave de desligar regras num tipo em que nunca a tinha usado. Havia ali um erro de anos, e a falha, de uns 25 minutos, atingiu clientes que somam cerca de 28% do tráfego HTTP dela. Para guardar flags, comece por uma tabela ou variável de ambiente. Na Vercel, em dezembro de 2026, há flags no painel, com limpeza assistida em beta, e o canário chama-se *Rolling Releases*, nos planos Pro (um projeto) e Enterprise. O **OpenFeature** é uma interface comum para trocar de fornecedor sem mexer no código. Configuração fora do código, num lugar só, chama-se *External Configuration Store* no catálogo da Azure.

### divida-tecnica

**Comece por:** "aponte uma dívida técnica do seu sistema". Depois: "quanto ela custou no mês passado?". A segunda pergunta costuma ficar sem resposta, e é ela que decide.

**A ideia:** quem criou a metáfora, Ward Cunningham, não falava de código malfeito. Falava de lançar com o entendimento que se tem hoje, aprender com o uso e depois voltar ao programa para que ele reflita o que se aprendeu. O empréstimo é lançar antes de entender tudo. O **juro** é o tempo a mais que cada mudança custa enquanto o código ainda conta a história antiga. E ele avisa: só dá para pagar se o código foi escrito com clareza suficiente para ser refeito.

Martin Fowler acrescentou duas perguntas. Foi de propósito? Foi prudente? Dá quatro casos:

| | Prudente | Imprudente |
|---|---|---|
| **De propósito** | "lançamos assim, e sabemos o que falta" | "não temos tempo para pensar nisso" |
| **Sem querer** | "agora entendemos como deveria ter sido" | "o que é um módulo?" |

O de baixo, à esquerda, acontece com time bom, sempre: é aprendizado. Já o código de agente que funciona e ninguém entendeu mora na coluna da direita, e o juro aparece no primeiro defeito.

Agora a decisão. Dívida não se paga por feiura. Juro só existe onde o código muda; num arquivo parado há dois anos, ele é zero.

**Mostre:** as dívidas do Agendê, com a conta à mostra.

| Dívida | Juro | Custo de pagar | Decisão |
|---|---|---|---|
| dois cálculos de crédito, um na tela e um no servidor | 1,5 dia por mês, e uma cobrança errada | 4 dias | pagar já: em três meses se paga |
| relatório antigo, código horrível | zero: não muda desde março | 6 dias | deixar, e escrever por quê |
| backup sem restauração testada | zero, até o dia em que é o negócio inteiro | 1 dia | pagar já: isto é risco, e não juro |

A terceira linha é a armadilha. Algumas dívidas não cobram por mês; cobram tudo de uma vez. Meça essas por probabilidade e estrago.

O registro cabe em cinco linhas, na parte de riscos e dívidas do documento (9.2): o que é, por que aceitamos, juro observado, sinal que faz pagar, dono.

**Onde confunde:** a lista com oitenta itens, que ninguém lê. Fique com as cinco que cobram juro ou carregam risco.

**Se ele travar:** o cartão e o financiamento da casa. Os dois são dívida; um deles está comendo o seu salário. Qual você paga primeiro?

**Para ir mais fundo:** dívida **de código** se paga num arquivo; **de arquitetura** atravessa vários módulos (chave de cliente que falta em metade das tabelas) e fica mais cara a cada mês de uso. Para achar onde o juro mora, cruze o que muda muito com o que é difícil de mudar (8.5). Sobre código de agente, as medições ainda não contam uma história só. Um estudo de 2026 analisou 302,6 mil commits feitos com IA em 6.299 repositórios: 22,7% dos problemas que eles introduziram continuavam lá na versão mais recente. Quase nove em dez eram sinais de código difícil de manter, e não defeitos. Outro, com 2.794 PRs, não viu o código de agente ser mexido mais cedo que o humano. Os dois olham projetos abertos.

### Agora, depois, exagero

| Agora, de 1 a 5 pessoas | Quando crescer | Exagero |
|---|---|---|
| quatro guardiões num comando só, exigidos na `main` | um por característica do ADR, com dono | trinta regras que ninguém sabe explicar |
| flag numa tabela, com dono e data | ferramenta de flags, canário por porcentagem | flag em toda função nova |
| cinco dívidas, com juro e sinal | revisão das dívidas a cada trimestre | "mês da dívida", com o produto parado |

## Marcos

`node .claude/scripts/trilha.js milestone 9.1 <id>`:

- `arquitetura-evolutiva`: ele explica por que um desenho bom escorre sem que ninguém decida, e diz quais qualidades do sistema dele merecem guardião e quais ficam soltas de propósito. Caça quem quer proteger tudo, e quem acha que o CLAUDE.md já protege.
- `fitness-functions`: ele transforma uma decisão numa pergunta de sim ou não que reprova o PR, e sabe que guardião se testa plantando a violação. *Previsão, antes:* o guardião com a lista de quatro tabelas roda no PR que cria `prontuarios` sem RLS; vermelho ou verde? Caça quem confia no verde sem nunca ter visto o vermelho.
- `entrega-progressiva`: ele separa colocar no ar de liberar, e sabe que flag custa e morre com data. *Aplicação:* o novo fluxo grava o agendamento em outro formato; no terceiro dia dá problema e alguém diz "é só desligar a flag". O que você pergunta antes? Caça quem acha que a flag desfaz o dado gravado.
- `divida-tecnica`: ele define dívida pelo entendimento que mudou, mede o juro e decide o que não pagar. *Conceito:* um arquivo feio, sem teste, que ninguém abre há dois anos: é dívida, e você paga? Caça quem prioriza pelo mais feio, e quem esquece a dívida que cobra tudo de uma vez.

## Caso real

Knight Capital, uma corretora americana, 1º de agosto de 2012. Um código chamado Power Peg estava parado desde 2003 e continuava nos servidores, pronto para ser chamado. Em 2005 mexeram numa peça dele e não testaram de novo: ninguém usava. Em 2012, um recurso novo reaproveitou a mesma flag que antes ligava o Power Peg. O deploy foi feito em sete de oito servidores; no oitavo ficou o código velho. Na abertura do mercado, a flag ligou o recurso novo em sete máquinas e o morto em uma, que disparou milhões de ordens. Tentando conter, tiraram o código novo dos sete servidores certos, e aí os oito ficaram com o Power Peg. Foram cerca de 45 minutos e mais de 460 milhões de dólares.

Conte depois de `entrega-progressiva` e peça que ele ache, com os nomes da aula, os quatro erros: código morto que ficou, flag reaproveitada, deploy sem conferência em todas as máquinas, e volta que piorou porque ninguém a tinha ensaiado. O documento da SEC registra ainda 97 emails automáticos antes da abertura citando o erro. Eles não tinham sido feitos para ser alerta, e em geral ninguém os lia: guardião que fala onde ninguém ouve.

## Laboratório

Na oficina, de 35 a 45 minutos. `node ../arquitetura/oficina-kit/kit.mjs preparar 9.1` cria `labs/9.1`, um Agendê em miniatura com quatro módulos, migrações, contrato da API, dez casos de eval com respostas gravadas e quatro guardiões. Todos verdes. Não depende de laboratório anterior, e o `LEIA.md` traz os passos.

1. **Ver o verde.** `npm run guardioes`. *Esperado:* quatro `ok`.
2. **Prever e plantar.** Ele escreve quantas de cinco violações os guardiões pegam, e só então roda `npm run plantar`. *Esperado:* `Os guardiões pegaram 0 de 5 violações.`
3. **Consertar um por vez.** *Esperado:* `5 de 5`, e a sexta mudança, que é boa, continua passando. *Se a boa for barrada:* o guardião ficou estrito demais.
4. **Decidir sobre o prompt caprichado.** Ele acerta 10 de 10, contra 9 de 10, e custa US$ 0,00386 por mensagem, contra US$ 0,00062. O guardião barra. Entra ou não?
5. **O CI.** O passo termina com `|| true`. *Esperado:* ele explica que isso troca o código de saída por zero, e conserta.

As respostas do modelo são gravadas, então o laboratório prova o guardião, e não a qualidade de um modelo de verdade. Rodar no GitHub é opcional.

**Conferido se** `conferir 9.1` mostra 9 de 9. Ele usa violações parecidas, e não as mesmas. A decisão do passo 4 a máquina não julga: pergunte. As duas respostas valem, se ele disser quem decide e com que número (aqui, seis vezes o custo por um acerto a mais em dez casos, que é pouco caso para ter certeza).

**Fez só a teoria?** Leve para o caderno, em `caderno/11-evolucao.md`, o que a aula já deu: quatro linhas com característica, pergunta de sim ou não, a violação que ele plantaria e o que o guardião não pega; e até cinco dívidas, com juro, sinal e dono. O projeto final junta esse arquivo. Quem fez o laboratório escreve o mesmo, para o sistema dele.

## Para fixar

No fim, ele deveria conseguir dizer, sem olhar:

- Arquitetura se perde em mudanças pequenas que ninguém chamou de decisão; por isso a regra importante roda no CI e impede o merge.
- Guardião que eu nunca vi vermelho não conta. Ele pergunta à fonte, e não a uma lista minha.
- Flag tem dono e data; a flag que sobra é código morto a uma chave de voltar.
- Dívida se paga onde cobra juro ou onde carrega risco. O resto eu deixo, por escrito.
- No meu sistema, os guardiões protegem ___, e a dívida que vou pagar primeiro é ___ porque ___.

Próxima: 9.2, Documentar e revisar a arquitetura. Gancho: o guardião sabe se a regra foi quebrada, e não sabe explicar por que ela existe; isso ainda é trabalho de texto, e de conversa.
