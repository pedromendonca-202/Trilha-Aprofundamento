---
name: aula-2-3
description: Aula 2.3, O estilo padrão, monólito modular na plataforma serverless. O aluno organiza o sistema num programa só com fronteiras que uma ferramenta confere, decide o que sai da requisição para uma fila e o que pode ser guardado na borda. Carregue apenas quando o estado indicar esta aula.
user-invocable: false
---

# Aula 2.3: O estilo padrão: monólito modular na plataforma serverless

**Goal:** o aluno sai com o desenho padrão de um sistema de time pequeno, sabendo por que é o padrão: um programa só, dividido por assunto, com a fronteira conferida por ferramenta; o trabalho longo fora da requisição; e a cópia guardada na borda só do que é igual para todos.

Contexto para discorrer, do seu jeito: numa terça, o Agendê tem três problemas que parecem sem relação. Rafa mudou um detalhe do módulo de IA, e a fatura da Clínica Aurora saiu quarenta reais mais barata, sem erro nenhum. A rede Bem Viver pediu o relatório do mês das 40 clínicas, e a tela girou por cinco minutos até dar erro. E a recepção do Salão da Praça abriu a agenda e viu, por alguns segundos, as consultas da Clínica Aurora.

Os três têm a mesma origem: uma fronteira que todo mundo supunha existir e que nada garantia. Entre dois módulos, entre a requisição e o trabalho pesado, entre a resposta de um cliente e a do outro. A aula monta as três, em cinco marcos de uns dez minutos.

Se ele fez a Codebase, já conhece pastas por assunto (1.2), a máquina que cobra as setas de import (1.4) e o que cabe em função e em processo (2.1). Aqui isso vira decisão de arquitetura. Fica para depois: quando separar em serviços (2.4), repetir sem duplicar (5.2), execução durável (5.3), cache por dentro (4.5). E há uma quarta fronteira, entre o teste e a produção: qual banco, qual chave e qual provedor o preview usa. Ela tem uma aula só dela, a 2.5; se ele perguntar agora, diga isso, e que até lá ninguém clica em nada destrutivo num preview.

## Antes de começar

- **Módulo e interface** (2.1): um pedaço com um assunto e uma porta pequena.
- **Função serverless** (1.1): código que liga quando chega um pedido e pode ser desligado depois; não lembra de nada.
- **Fila e worker** (1.1): uma lista de trabalhos para depois, e o programa que os faz.

## Como explicar

### monolito-modular

**Comece por:** "se o Agendê fosse começar hoje, com duas pessoas, quantos programas ele teria?". Muita gente diz quatro, um para cada módulo.

**A ideia:** **monólito** é um sistema publicado como uma unidade só. A palavra virou xingamento por causa do monólito em que tudo mexe em tudo. O problema ali não é ser um só; é não ter divisão por dentro. **Monólito modular** é um programa só, dividido por assunto do negócio, em que cada módulo tem uma porta, os próprios dados e um interior em que ninguém mexe.

O que se ganha por ser um só: uma chamada entre módulos é chamada de função, que não demora e não cai. Uma mudança que atravessa dois módulos é um commit. E uma transação do banco pode cobrir os dois, coisa que entre serviços não existe.

O jeito mais comum de dividir é por **camada**: uma pasta de telas, uma de serviços, uma de banco. Ela separa por tipo de código, e o negócio muda por assunto. O modular separa por assunto, e as camadas ficam dentro de cada módulo.

**Mostre:** o pedido "cobrar multa de quem falta", nas duas organizações.

```
por camada                          por módulo
  components/  Fatura.tsx  ← muda     agenda/    index.ts       ← ganha um fato: "faltou"
  services/    fatura.ts   ← muda                interno/...
               agenda.ts   ← muda     cobranca/  index.ts
  repos/       faturas.ts  ← muda                interno/       ← muda aqui
               consultas.ts ← muda    ia/        nada
  types/       index.ts    ← muda     atendimento/ nada
```

O que custa: um erro grave num módulo derruba todos; a máquina cresce para todos, mesmo se só um precisa; e a fronteira só existe se alguém a vigia, que é o próximo marco.

**Onde confunde:** "monólito é provisório, a gente começa assim e depois faz direito". Ele é um destino legítimo. Martin Fowler observou que quase todas as histórias de sucesso com microsserviços que ouviu começaram num monólito que ficou grande demais, e quase todo sistema que nasceu em microsserviços acabou em apuros. A saída é começar por aqui, com as fronteiras prontas para o dia em que uma delas precise virar serviço.

**Se ele travar:** uma casa com quartos e portas. O contrário não é ter uma casa para cada pessoa; é o galpão sem paredes.

**Para ir mais fundo:** quando a regra não vale: times diferentes que se atrapalham para publicar, uma parte com exigência de máquina ou de disponibilidade muito diferente, uma linguagem obrigatória (um modelo em Python). São os critérios da 2.4. Um parente do modular é o **microkernel**: um centro pequeno e extensões que se encaixam nele. Serve quando cada cliente pede uma variação da mesma coisa, como integrações com dez convênios: o centro conhece a forma do encaixe, e nenhum convênio.

### fronteira-executavel

**Comece por:** a fatura que saiu mais barata. O `cobranca` importava, de dentro da `ia`, o histórico das conversas para somar os tokens. Rafa parou de guardar o texto das conversas, por ser dado de saúde, e a soma mudou. Pergunte quem errou.

**A ideia:** ninguém, porque nada proibia. "Não importe o interno do outro módulo" estava combinado de boca. Combinação falha com gente cansada, com gente nova e com agente, que encontra a função mais próxima do que precisa e importa. **Uma fronteira que nada verifica não é uma fronteira, é um desejo.**

Fronteira executável é a regra escrita para um programa conferir, rodando na verificação de todo PR. Três regras cobrem quase tudo: ninguém importa o interior de outro módulo; não há volta de imports (A precisa de B, que precisa de A); e as setas que o negócio não quer são proibidas pelo nome. Uma verificação automática de uma regra de arquitetura se chama **fitness function**; a 9.1 faz outras.

**Mostre:** a regra que vale para todo módulo, inclusive o que ainda não existe, e a saída de verdade do laboratório.

```js
{ name: 'so-pela-porta', severity: 'error',
  from: { path: '^src/(modulos/[^/]+|rotas)/' },                    // quem importa: guarda o nome
  to:   { path: '^src/modulos/[^/]+/interno/', pathNot: '^src/$1/' } }   // o interno de outro que não o próprio
```

```
error so-pela-porta: src/modulos/cobranca/interno/uso.ts → src/modulos/ia/interno/historico.ts
```

Agora a parte que ensina. A correção óbvia é a porta da `ia` exportar a função, e o `cobranca` importar da porta. A ferramenta reclama de novo, de outra coisa: a `ia` já importa o `cobranca`, para saber o plano do cliente. Formou-se uma volta.

```
antes:   cobranca ──► interno da ia            a cobrança conhece as conversas
ingênua: cobranca ──► ia ──► cobranca          uma volta: nenhum dos dois se entende sozinho
certa:   ia ──► cobranca                       a IA avisa "gastei 340 tokens"; a cobrança soma
```

O que resolve é a **direção**. A cobrança não precisa do histórico, precisa de um número. Quem sabe o número, na hora em que ele nasce, é a `ia`. Então ela avisa, por uma função da porta da cobrança. A seta aponta para quem muda menos.

**Onde confunde:** ferramenta verde não é fronteira certa. Ela só vê `import`. Uma consulta SQL na tabela do outro módulo passa por ela sem ser vista, e uma regra com o caminho escrito errado fica verde para sempre. Por isso, ao criar uma regra, quebre-a de propósito e veja o vermelho.

**Se ele travar:** o crachá da porta. A placa "só funcionários" é a combinação; a catraca é a regra na CI.

**Para ir mais fundo:** num projeto com o atalho `@/`, o dependency-cruiser só enxerga os imports se a opção `tsConfig` apontar para o `tsconfig.json`; sem isso, eles somem da conta, e o resultado é um verde falso. Num sistema que já tem cem violações, não se corrige tudo: grava-se a lista do que existe e proíbe-se violação nova. Para o banco, a versão da regra é dar a cada módulo o seu esquema no Postgres (`agenda.consultas`, `cobranca.faturas`) e procurar, na CI, SQL que cite o esquema do vizinho.

### limites-da-plataforma

**Comece por:** o relatório da Bem Viver. "O que decide que esse relatório não pode ser feito enquanto a pessoa espera?" Não é gosto; é um número na documentação.

**A ideia:** a plataforma vem com limites, e eles já tomaram algumas decisões de arquitetura por você. Não peça que ele decore os números; peça a coluna da direita.

**Mostre:** documentação da Vercel de 11/12/2026 e do Supabase, lidas em 22/12/2026.

| Limite | Número | O que ele decide |
|---|---|---|
| duração da função | 300 s por padrão; no Pro, até 800 s (1.800 s em beta). No Hobby, 300 s é o máximo | o que pode passar disso vai para fila |
| corpo do pedido e da resposta | 4,5 MB (20 MiB em beta para o pedido; resposta em *streaming* não entra na conta) | arquivo sobe direto do navegador para o Storage, e a função recebe só o endereço |
| conexões abertas por cópia | 1.024 arquivos e conexões, somados | a função não abre conexão à vontade: usa o pooler |
| memória da cópia | some sem aviso | nada que precise existir amanhã mora nela |
| região da função | `iad1`, na Virgínia, se ninguém escolher | a função vai para a região do banco; São Paulo é `gru1` |

O terceiro limite tem uma segunda metade, do lado do banco. Cada conexão com o Postgres custa memória dele, e são poucas. Cem cópias da função, com uma conexão cada, esgotam um banco pequeno. O **pooler** é um programa entre os dois que tem poucas conexões de verdade e as empresta. No **modo transação**, empresta só enquanto a transação dura.

```ts
import postgres from 'postgres'
// porta 6543: o pooler em modo transação. Criado uma vez por cópia, fora da função que atende.
export const sql = postgres(process.env.DATABASE_URL!, { max: 1, prepare: false, ssl: 'require' })
```

**Onde confunde:** o erro de conexão esgotada aparece no banco, e a pessoa aumenta o banco. O que estava errado era a porta: 5432, que prende a conexão enquanto a cópia viver, em vez de 6543.

**Se ele travar:** a mesa do restaurante. O pooler em modo transação devolve a mesa assim que a pessoa termina de comer. A conexão direta deixa a mesa reservada para quem está no estacionamento.

**Para ir mais fundo:** no modo transação, cada transação pode cair numa conexão diferente, então some tudo o que vive na conexão: `set` de sessão, `listen/notify`, trava de sessão, tabela temporária. Com o pooler compartilhado do Supabase, somem também os *prepared statements*, e daí o `prepare: false`; o pooler dedicado, do plano Pro em diante, aceita. Migration e backup vão pela conexão direta, na 5432; de uma rede sem IPv6, ela não abre, e se usa o pooler em modo sessão. O `max: 1` é ponto de partida: se a mesma cópia atende muitos pedidos ao mesmo tempo, eles fazem fila nessa conexão, e aí se sobe medindo. Sobre custo: a CPU ativa não conta enquanto a função espera o LLM, mas a memória reservada conta pelo tempo todo.

### web-queue-worker

**Comece por:** a pergunta de aplicação do marco, ou esta: "o relatório leva seis minutos. O que a tela deve dizer no segundo dois?".

**A ideia:** separe **aceitar** o trabalho de **fazer** o trabalho. A função confere o pedido, anota o trabalho numa fila e responde logo. Outro programa pega da fila e faz, no tempo que precisar. Esse desenho se chama **Web-Queue-Worker**: a web, a fila e o trabalhador.

Sobra a pergunta: como a tela fica sabendo? A resposta é o **Asynchronous Request-Reply**. A função responde com o status `Accepted`, que quer dizer "aceitei, ainda não fiz", e um endereço onde se acompanha. A tela pergunta ali de tempos em tempos.

**Mostre:**

```
POST /relatorios                         →  HTTP 202 Accepted
{ "clinicas": "todas", "mes": "2026-11" }   Location: /relatorios/r_81
                                            Retry-After: 5

GET /relatorios/r_81                     →  HTTP 200   { "situacao": "fazendo", "prontas": 17, "de": 40 }
GET /relatorios/r_81                     →  HTTP 303   Location: /arquivos/r_81.pdf
```

O que vai para a fila? Três testes; um sim basta:

1. Pode passar do limite de duração, mesmo que só no pior caso?
2. Depende de um terceiro lento, e a pessoa não precisa do resultado para seguir?
3. É muita coisa pequena, como mil lembretes?

E o que **não** vai: o que a pessoa precisa saber agora para decidir. "Este horário está livre?" se responde na hora. Fila ali só troca uma espera por outra, com mais peças.

**Onde confunde:** achar que "fazer depois" é não usar `await` na chamada. Sem fila gravada, o trabalho vive na memória da função, que pode ser desligada assim que a resposta sai. O trabalho some, e ninguém fica sabendo.

**Se ele travar:** a lavanderia. Você deixa a roupa, recebe um papel com um número e vai embora. Ninguém espera em pé na frente da máquina.

**Para ir mais fundo:** o agente pode propor o `after` do Next.js. Ele segura a função viva depois da resposta, dentro do mesmo limite de tempo e sem registro: serve para gravar um log, e não para o relatório. Onde roda o worker, em 22/12/2026: na própria Vercel há o Queues (beta, em todos os planos), o Workflows, para processos de vários passos, e os Daemons, processos contínuos (beta pública, que não rodam no preview). Fora dela, um processo no Railway lendo uma fila no Postgres (`pg-boss`) é simples e não prende a ninguém. Seja qual for, a fila pode entregar o mesmo trabalho duas vezes, e o worker precisa aguentar isso (5.2). E há um buraco clássico: a função grava no banco e cai antes de enfileirar. O conserto é o outbox, na 5.3.

### renderizacao-e-borda

**Comece por:** "a página de horários do Salão da Praça é igual para todo mundo; a agenda da recepção, não. Por que as duas deveriam sair do mesmo lugar?".

**A ideia:** cada pedaço de uma página pode ser montado em três lugares: no **navegador**, na **borda** (as máquinas da CDN, perto da pessoa) ou na **função** (perto do banco). A pergunta que decide é uma só: *para quem esta resposta é igual?*

- Igual para todos: pode ser montada antes e guardada na borda. É a mais rápida e a mais barata.
- Igual para todos de uma clínica: pode ser guardada no servidor, depois de conferir quem pede, e desde que a clínica faça parte da **chave**, o nome sob o qual a cópia é guardada.
- Só desta pessoa: montada na hora, na função, na região do banco.

**Mostre:** o defeito mais perigoso deste assunto cabe em uma linha.

```ts
export async function GET() {
  const clinica = await clinicaDaSessao()                      // vem do cookie
  return Response.json(await agenda.doDia(clinica), {
    headers: { 'Cache-Control': 'public, s-maxage=60' },       // guarda na borda por 60 s
  })
}
```

```
08:00:00  a Aurora pede /api/agenda  → a função responde com a agenda da Aurora, e a borda guarda sob "/api/agenda"
08:00:20  a Praça pede  /api/agenda  → a borda entrega a cópia: a agenda da Aurora
```

A consulta está certa; o cabeçalho, não. No segundo pedido, a função nem chegou a rodar. O cookie não faz parte da chave. Num sistema com dado de saúde, isso é um vazamento, e nenhum teste de uma pessoa só o encontra.

**Onde confunde:** a regra não é "nunca guarde dado de usuário". É: o que muda a resposta tem de estar na chave, e cópia compartilhada, na borda, só para o que é público. Na dúvida, `private, no-store`.

**Se ele travar:** o mural do prédio e a caixa de correio. O aviso da piscina vai no mural. A conta do apartamento 12, não, nem por um minuto.

**Para ir mais fundo:** o Next.js atual mistura os três numa página: entrega pronta a parte igual para todos e transmite, em seguida, o que depende de quem pediu. O nome disso é **Partial Prerendering**. Com `use cache`, ele ajuda: os argumentos entram na chave, e ler cookie lá dentro é erro. A memória dessa cópia, por padrão, é a da função, e some com ela. Outra consequência de rodar no servidor: uma Server Action parece uma função comum, e é um endereço público. Qualquer um pode chamá-la sem passar pela tela, e por isso a conferência de quem é e do que pode fica dentro dela, e não na página (6.4).

### Agora, depois, exagero

| | |
|---|---|
| **Agora** (1 a 5 pessoas) | um programa, módulos com porta, três regras na CI; fila para o que passa do limite; função na região do banco; nada de um cliente em cache compartilhado |
| **Depois** | esquema do Postgres por módulo, com a CI procurando SQL que cite o do vizinho; um worker separado para cada tipo de trabalho longo |
| **Exagero** | um serviço por módulo; fila para o que responde em meio segundo |

## Marcos

`node .claude/scripts/trilha.js milestone 2.3 <id>`:

- `monolito-modular`: ele explica por que um programa só, dividido por assunto, é o padrão, e diz um caso em que não é. Caça quem confunde monólito com bagunça, ou camada com módulo.
- `fronteira-executavel`: ele sabe que a regra precisa rodar na CI, o que ela não enxerga, e que a correção de uma dependência errada costuma ser virar a seta. Caça quem resolve exportando mais coisas pela porta.
- `limites-da-plataforma`: ele liga cada limite a uma decisão, sem decorar número. Caça quem aumenta o banco quando o erro é de conexão.
- `web-queue-worker`: ele separa aceitar de fazer, e sabe como a tela acompanha. *Aplicação:* uma escola quer três coisas no app: (a) conferir se o cupom de matrícula vale; (b) gerar 600 boletins em PDF; (c) transcrever um áudio de até 40 minutos. Quais vão para a fila, e o que a tela mostra em cada uma? Caça quem manda o cupom para a fila por padrão, e quem põe o áudio na requisição porque "quase sempre é curto".
- `renderizacao-e-borda`: ele decide pela pergunta "igual para quem?" e reconhece a resposta de uma pessoa guardada sob uma chave que não a inclui. Caça quem acha que o cookie separa as cópias sozinho.

## Caso real

**Shopify, de 2017 em diante.** O sistema central deles era um monólito em Ruby com milhões de linhas, em que mexer num canto quebrava outro. A equipe avaliou microsserviços e escolheu dividir por dentro. Primeiro, puseram cerca de 6.000 classes numa planilha e decidiram a que assunto cada uma pertencia. Depois mudaram os arquivos de lugar, num PR grande, feito por um programa. Aí veio a parte difícil: em 2020 contaram que, quando desenharam o grafo de dependências, cada componente dependia de mais da metade dos outros, e havia muitas voltas. Pastas novas não tinham criado fronteiras.

Escreveram então uma ferramenta, o Packwerk, que confere duas coisas: quem pode depender de quem, e quem está mexendo no que é privado do outro. Naquele ano eram 37 componentes, e a ferramenta valia em cerca de um terço. Conte depois de `fronteira-executavel` e deixe ele tirar as duas lições: mover arquivo não é criar fronteira; e, num sistema que já existe, a regra entra aos poucos.

## Laboratório

Na oficina, de 30 a 40 minutos. Opcional para concluir a aula. É a cena da fatura: um Agendê pequeno, em TypeScript, com quatro módulos e uma quebra de fronteira escondida. Da pasta `oficina-arquitetura`:

```
node ../arquitetura/oficina-kit/kit.mjs preparar 2.3
```

O `LEIA.md` da pasta `labs/2.3` tem cada passo. O caminho:

1. **Prever:** a IA vai parar de guardar o texto das conversas, e só um arquivo muda. O que mais muda? *Esperado:* ele escreve antes de rodar.
2. **Ver:** `npm run ver` e `node pedido-da-terca.mjs`. *Esperado:* a fatura da Clínica Aurora cai de R$ 195,80 para R$ 156,20, sem erro nenhum. E `npm run arch` está verde, porque não há regra.
3. **Escrever as três regras** em `regras.cjs`. *Esperado:* `2 dependency violations`, as duas no mesmo import. Se continuar verde, a expressão não casa com caminho nenhum.
4. **Corrigir.** A primeira ideia, exportar pela porta da `ia`, dá `3 dependency violations`, agora com uma volta. *Esperado, depois de virar a seta:* verde, a mesma fatura de antes, e o pedido de terça sem efeito nela.
5. **Quebrar de propósito**, ver o vermelho, desfazer e fazer o commit.

Quando ele travar no passo 4, não entregue: pergunte o que a cobrança precisa saber, e quem sabe isso primeiro. No fim, `node ../arquitetura/oficina-kit/kit.mjs conferir 2.3`, e ele cola o resultado aqui. Uma solução pela metade aparece assim:

```
FALTA  O código de agora passa nas regras, e npm run arch confirma
         ainda há 3 violações: src/modulos/cobranca/interno/uso.ts importa src/modulos/ia/index.ts (regra cobranca-nao-importa-ia)
ok     A regra 1 pega uma volta
FALTA  A IA muda por dentro e a fatura não percebe
```

A ferramenta do laboratório é a mesma que se usa em produção, o dependency-cruiser; o que falta é chamar `npm run arch` na verificação dos PRs.

## Para fixar

- Um programa só, dividido por assunto, é o meu padrão; o que eu exijo é que as divisões sejam conferidas.
- Regra que ninguém confere é desejo. A correção de uma dependência errada costuma ser virar a seta.
- O que pode passar do limite vai para a fila; a tela recebe "aceitei" e um endereço para acompanhar.
- Só guardo na borda o que é igual para todos; o que muda a resposta entra na chave.
- No meu sistema, o módulo que mais invade os outros é ___, e o trabalho que deveria estar numa fila é ___.

Próxima: 2.4, Distribuir quando se paga: microsserviços e eventos. Gancho: hoje tudo coube num programa; na próxima, ele vê quanto custa cada pedaço que sai, e aprende a dizer quando vale.
