---
name: aula-1-4
description: Aula 1.4, Registrar e desenhar, ADR e C4. O aluno escreve uma decisão em MADR com alternativas defendidas de verdade, consequência ruim e o jeito de conferir se ela está sendo cumprida, e desenha o sistema em dois níveis do C4 como texto em Mermaid, legível sem o autor do lado. Carregue apenas quando o estado indicar esta aula.
user-invocable: false
---

# Aula 1.4: Registrar e desenhar: ADR e C4

**Goal:** o aluno escreve um ADR em que quem perdeu a discussão se reconhece, com o que ficou pior e como se confere que a decisão continua valendo; sabe o que não merece ADR; e desenha o contexto e os contêineres do sistema dele em Mermaid, com legenda, tecnologia e protocolo, no mesmo repositório do código.

Contexto para discorrer, do seu jeito: abra com o agente bem-intencionado. O Agendê grava cada mensagem de paciente no banco e só depois um worker responde. Foi decidido na 1.2, depois de uma boa conversa. Quatro meses mais tarde, Lúcia pede: "o módulo de atendimento está complicado, simplifica". O agente lê o código, vê uma tabela, um worker e três estados para mandar uma mensagem, e faz o que qualquer pessoa inteligente faria: junta tudo numa função. Oitenta linhas a menos, testes verdes. Na segunda-feira seguinte, às oito, onze mensagens somem.

O agente não errou o código. Ele desfez uma decisão que não estava escrita em lugar nenhum. Uma decisão tem duas metades que o código não mostra: **por que é assim** e **como as peças se encaixam no todo**. A primeira vira um ADR, uma página. A segunda vira dois desenhos. A aula faz os dois, do tamanho que duas pessoas conseguem manter. Fica para depois: a regra que a máquina cobra (2.3 e 9.1) e a revisão do desenho por outras pessoas (9.2).

## Antes de começar

- **Porta de mão única** (1.2): decisão muito cara de desfazer. É a candidata a virar registro.
- **Tabela de troca** (1.2): opções defensáveis, consequências, o que se perde, o sinal para rever. O ADR é essa conversa, passada a limpo.
- **Cenário com medida** (1.3): "nenhuma mensagem sem resposta depois de uma hora". Ele aparece no ADR como motivo.
- **ADR, em uma frase:** *architecture decision record*, o registro curto de uma decisão e do porquê. Se ele fez a Codebase 1.5, já escreveu um, com contexto, opções, decisão, consequências e "rever se". Aqui a base é retomada em um minuto, e o esforço vai para o que lá não coube: defender a opção que perdeu, dizer como se confere, e desenhar.

## Como explicar

### anatomia-do-adr

**Comece por:** "daqui a um ano alguém quer mudar isto. O que essa pessoa precisa ler, em dois minutos, para não repetir a discussão nem desfazer a decisão sem querer?".

**A ideia:** quem chega a uma decisão sem explicação, escreveu Michael Nygard em 2011, tem duas saídas ruins: aceitar às cegas ou mudar às cegas. A proposta dele foi um texto de uma ou duas páginas, guardado com o código: título, contexto, decisão, situação e consequências. O modelo mais usado hoje, o **MADR** (versão 4.0, de 2024), acrescenta duas partes, e são elas que separam um registro útil de uma ata.

- **Opções consideradas.** Com a opção que perdeu escrita *por quem gostava dela*. O teste é mostrar a essa pessoa: se ela disser "não era isso que eu defendia", falta reescrever.
- **Confirmação.** Como alguém descobre, no futuro, que a decisão continua sendo cumprida: um teste, um alerta, uma pergunta na revisão. Sem isso, o registro envelhece e ninguém nota.

As consequências vêm nos dois sentidos. Uma decisão só com consequência boa não foi uma decisão (é a primeira lei da 1.2).

**Mostre:** o registro que teria parado o agente.

```markdown
  ---
  status: aceita
  date: 2026-12-22
  ---
  # 0002. Gravar a mensagem do paciente antes de responder

  ## Contexto e problema
  Hoje são 30 clínicas; a Bem Viver traz mais 40. O LLM leva cinco segundos ou mais, e às
  8h de segunda chegam centenas de mensagens juntas. Uma mensagem perdida ninguém vê, e é o
  que faz a clínica cancelar. Requisito: nenhuma sem resposta depois de uma hora.

  ## Opções consideradas
  * Responder na própria função que recebe a mensagem
  * Gravar no Postgres e responder num worker
  * Um serviço pronto de tarefas duráveis

  ## Decisão
  "Gravar no Postgres e responder num worker", porque é a única que não perde mensagem
  usando só o que a dupla já opera.

  ### Consequências
  * Bom: se o LLM ou a função cair, a mensagem está guardada, e outra tentativa retoma.
  * Ruim: há um programa a mais, que pode parar sem ninguém perceber.
  * Ruim: a mesma mensagem pode ser processada duas vezes; o worker precisa aguentar isso.

  ### Confirmação
  Um teste derruba o worker no meio e espera a resposta sair mesmo assim. Um alerta toca
  quando há mensagem esperando há mais de 2 minutos.

  ## Prós e contras das opções
  ### Responder na própria função
  * Bom: um arquivo, nada para vigiar, fácil de explicar. Com poucas clínicas, é a certa.
  * Ruim: a função que cai no meio leva a mensagem junto.
  ### Serviço de tarefas duráveis
  * Bom: tentativas, espera e histórico já vêm prontos.
  * Ruim: mais um fornecedor, e o código passa a ser escrito do jeito dele.

  ## Mais informações
  Rever se: o atendimento passar a ter esperas de horas no meio, ou mais de cinco passos.
```

Leia a parte "Responder na própria função": quem a defendia assinaria embaixo. E leia as duas consequências ruins; a segunda é um aviso para quem for mexer no worker.

**Onde confunde:** três confusões comuns. O ADR não é o manual ("como funciona o worker"), é o motivo. Não é a discussão inteira, que fica no PR. E não se edita depois de aceito: se mudou, escreve-se o 0009, e o 0002 ganha só a linha `status: substituída pela 0009`. O valor está em ver o que se sabia *naquele dia*.

**Se ele travar:** peça que conte em voz alta, como a um sócio que faltou na reunião: "a gente ficou entre isso e aquilo; escolhemos isso porque...; o chato é que...; se acontecer tal coisa, a gente muda". Transcreva. Está pronto.

**Para ir mais fundo:** no MADR, só três partes são obrigatórias: contexto e problema, opções consideradas e decisão. O resto se apaga sem culpa. O guia da Microsoft sugere anotar também o **grau de confiança**: "decidimos com pouca informação" é das frases mais úteis para quem reabrir o assunto.

### quando-escrever

**Comece por:** a previsão do marco. Depois dela, volte à cena da abertura.

**A ideia:** registro demais tem o mesmo efeito que nenhum: ninguém lê. Escreva quando as três respostas forem sim.

1. **Havia mais de uma opção de verdade?** Se só havia um caminho, não houve decisão.
2. **Desfazer custa mais que alguns dias?** Dado, gente de fora, espalhamento (1.2).
3. **Alguém vai estranhar?** O estranho é que será "consertado".

A terceira ficou mais importante com agentes. O agente chega ao projeto a cada sessão como alguém no primeiro dia, muito competente e sem memória da conversa. Código simples ele entende sozinho. Código com um motivo escondido ele melhora.

Escrever não basta: ele precisa encontrar. O `CLAUDE.md` entra inteiro em toda sessão; os arquivos de `docs/adr/` só são lidos se algo mandar abrir. Então a corrente tem três elos: uma linha no `CLAUDE.md` ("antes de mudar a estrutura de um módulo, leia os ADRs que o citam, em `docs/adr/`"), um comentário curto no lugar exato do código, e o registro.

**Mostre:**

```ts
// Grava antes de responder, de propósito: docs/adr/0002. Não junte com a chamada ao LLM.
await gravarMensagem(mensagem)
```

| Decisão do Agendê | ADR? | Por quê |
|---|---|---|
| Todas as clínicas no mesmo banco | sim | três vezes sim |
| Trocar a biblioteca de datas | não | uma tarde para desfazer |
| Guardar horário com o fuso da clínica | sim | parece exagero, e alguém vai "simplificar" |
| Usar Postgres, que já vem no Supabase | não | não houve outra opção à mesa |
| **Não** oferecer app de celular este ano | sim | a pergunta volta todo mês |

A última linha surpreende: decidir *não fazer* também é decisão, e é a que mais se repete em reunião.

**Onde confunde:** esperar a decisão ficar certa para escrever. Escreva no PR que a põe em prática, com `status: proposta`; a revisão do PR é a revisão da decisão; ao entrar, vira `aceita`.

**Se ele travar:** procure no sistema dele uma coisa que faria um programador novo dizer "por que alguém fez isso?". Se ele sabe a resposta, já tem o primeiro ADR.

**Para ir mais fundo:** em sistema herdado, dá para escrever registros olhando para trás, com uma regra: só o que se *sabe*. "Encontramos assim e não descobrimos o motivo; antes de mudar, medir X" é um registro honesto e útil. Motivo inventado é pior que nenhum.

### niveis-c4

**Comece por:** pergunte o que ele desenharia para explicar o sistema a três pessoas: a diretora da Bem Viver, um programador que começa amanhã e quem vai mexer no worker hoje. "Dá para ser o mesmo desenho?"

**A ideia:** desenho de sistema costuma falhar por misturar distâncias: na mesma folha, a empresa inteira, uma tabela e uma função. O **C4**, de Simon Brown, resolve como um mapa na internet: quatro níveis de zoom, cada um com uma pergunta.

| Nível | Pergunta | Quem lê | Fazer? |
|---|---|---|---|
| 1. Contexto | Quem usa, e com que sistemas de fora ele fala? | qualquer pessoa | sempre |
| 2. Contêiner | Que programas e depósitos de dados existem, e como conversam? | quem constrói e opera | sempre |
| 3. Componente | Como um desses programas é dividido por dentro? | quem mexe nele | raramente |
| 4. Código | Que classes e funções há? | ninguém, por muito tempo | quase nunca: a ferramenta gera na hora |

A palavra que atrapalha é **contêiner**. Aqui ela não tem nada a ver com Docker. É cada coisa que **roda ou guarda dados por conta própria**: o site no navegador, o código no servidor, o worker, o banco, o balde de arquivos. O teste: *isto pode estar fora do ar enquanto o resto está de pé?* Se pode, é um contêiner. Um módulo do código não é; ele cai junto com os vizinhos.

**Mostre:** o mesmo Agendê, em três distâncias.

```
1. Contexto     [paciente] → (WhatsApp) → [ AGENDÊ ] → (LLM), (pagamento)
                                              │ abre a caixa
2. Contêineres  [site]  [servidor]  [worker]  [banco]  [arquivos]
                                       │ abre a caixa
3. Componentes  [ler a fila]  [montar o contexto]  [chamar o LLM]  [enviar]
```

**Onde confunde:** quantas caixas dá um Next.js? O programa que roda no navegador é um contêiner, e o que roda no servidor é outro, porque são máquinas diferentes, com uma fronteira de confiança no meio (1.1). Já as rotas da API saem todas do mesmo código e do mesmo deploy: uma caixa só, e não trinta.

**Se ele travar:** mapa. Para saber em que país fica a cidade, ninguém abre o mapa das ruas; para achar a farmácia, o do país não serve. Errado não é nenhum dos dois; errado é um papel com as fronteiras dos países e o nome de três ruas.

**Para ir mais fundo:** há desenhos de apoio, para quando a pergunta é outra. O **dinâmico** numera as setas de uma única história ("a paciente remarca"). O de **implantação** mostra onde cada contêiner roda: empresa, região, quantas cópias, e um para cada ambiente. O `00-caminho.md` da 1.1 é quase um dinâmico.

### contexto-e-conteiner

**Comece por:** peça que ele desenhe o contexto do sistema dele de cabeça, em dois minutos, em texto. Quase sempre faltam dois: o provedor de login e o de e-mail.

**A ideia:** um bom diagrama se lê **sem o autor do lado**. Quatro regras cobrem quase tudo:

1. **Título** com o tipo e o assunto: "Contêineres do Agendê".
2. **Cada caixa** diz o nome, o que é, a tecnologia e, em poucas palavras, para que serve.
3. **Cada seta** tem um verbo no sentido da seta e, entre contêineres, o protocolo. "Usa" não diz nada; "lê e grava consultas, SQL" diz.
4. **Legenda** para toda cor e forma. Se a cor não significa nada, tire a cor.

**Mostre:** os dois, prontos para colar num arquivo `.md` do GitHub.

```mermaid
---
title: Contexto do Agendê
---
flowchart LR
  paciente(["Paciente"])
  recepcao(["Recepção da clínica"])
  agende["Agendê<br/>agenda e responde pacientes"]
  whats["Provedor de WhatsApp"]
  llm["API de LLM"]
  pag["Provedor de pagamento"]

  paciente -->|"pede para marcar ou remarcar"| whats
  whats <-->|"entrega e envia mensagens"| agende
  recepcao -->|"consulta e ajusta a agenda"| agende
  agende -->|"pede a interpretação da conversa"| llm
  agende -->|"cobra o sinal"| pag

  classDef nosso fill:#1168bd,color:#ffffff
  classDef fora fill:#666666,color:#ffffff
  class agende nosso
  class whats,llm,pag fora
```

```mermaid
---
title: Contêineres do Agendê
---
flowchart TB
  recepcao(["Recepção da clínica"])
  subgraph agende["Agendê"]
    site["Site<br/>React, no navegador<br/>mostra a agenda"]
    servidor["Servidor<br/>Next.js, funções na Vercel<br/>regras, login e avisos de fora"]
    worker["Worker de atendimento<br/>Node.js, sempre ligado<br/>responde as mensagens"]
    banco[("Banco<br/>Postgres, no Supabase<br/>consultas, mensagens e fila")]
  end
  whats["Provedor de WhatsApp"]
  llm["API de LLM"]
  pag["Provedor de pagamento"]

  recepcao -->|"abre a agenda, HTTPS"| site
  site -->|"pede e altera consultas, JSON sobre HTTPS"| servidor
  servidor -->|"lê e grava, SQL"| banco
  whats -->|"avisa que chegou mensagem, webhook HTTPS"| servidor
  worker -->|"pega mensagens e grava respostas, SQL"| banco
  worker -->|"pede a resposta, HTTPS"| llm
  worker -->|"envia a resposta, HTTPS"| whats
  servidor -->|"cobra o sinal, HTTPS"| pag

  classDef nosso fill:#1168bd,color:#ffffff
  classDef fora fill:#666666,color:#ffffff
  class site,servidor,worker,banco nosso
  class whats,llm,pag fora
```

*Legenda, escrita embaixo do desenho: azul, nosso; cinza, de outra empresa; cantos redondos, pessoa; cilindro, guarda dados; seta, quem começa a conversa.*

Agora faça o desenho trabalhar. Peça que ele responda olhando só o segundo: se o LLM cair, a recepção continua abrindo a agenda? (Sim: nenhuma seta do site ou do servidor passa por ele.) Para onde vai o texto que o paciente escreve? (Passa pelo provedor de WhatsApp e vai para o banco e para a empresa do LLM. É a pergunta que o cliente de saúde faz.) O que acontece se o worker parar? (As mensagens se acumulam no banco, em silêncio. Por isso o alerta do ADR.)

**Onde confunde:** desenhar o que se pretende e não o que existe. Os dois são úteis, e o título precisa dizer qual é: "hoje" ou "proposta".

**Se ele travar:** comece pelas contas que ele paga e pelas variáveis do `.env`. Cada chave ali é quase sempre uma caixa cinza.

**Para ir mais fundo:** a seta indica quem *começa* a conversa, e não para onde o dado vai: o worker busca trabalho no banco, então a seta sai do worker, embora a mensagem venha no sentido oposto. Qualquer convenção serve, desde que esteja na legenda.

### diagrama-como-codigo

**Comece por:** "onde está o último desenho do seu sistema?". Na foto de um quadro branco, ou numa ferramenta em que só uma pessoa tem login.

**A ideia:** os desenhos acima são texto. Isso muda três coisas. Ficam no repositório, e o PR que cria um contêiner novo mostra a linha nova do desenho, para quem revisa cobrar. O agente lê, entende o todo antes de mexer numa parte, e atualiza quando você pede. E o histórico do Git guarda como o sistema era.

O preço: você não escolhe onde cada caixa fica. Para a maioria, é um bom negócio.

**Mostre:** as três ferramentas que valem conhecer.

| | O que é | Quando |
|---|---|---|
| **Mermaid** | texto dentro do Markdown; o GitHub desenha sozinho | agora: nada para instalar |
| **Structurizr** | descreve-se o *modelo* uma vez, e saem dele vários desenhos | quando o mesmo contêiner aparece em cinco diagramas e os nomes começam a divergir |
| **LikeC4** | mesma ideia, com desenhos navegáveis num site | idem, se o desenho for mostrado a muita gente |

Com o desenho na mão, use-o para achar risco. O *risk-storming*, também do Simon Brown, cabe em vinte minutos: cada pessoa, **em silêncio**, marca no diagrama o que pode dar errado; depois juntam. O silêncio importa, porque senão todos concordam com quem falou primeiro. Cada risco leva duas notas de 1 a 3, a chance e o estrago, multiplicadas; 6 ou 9 é vermelho.

```
worker para sem ninguém ver       chance 2 × estrago 3 = 6   vermelho → o alerta entra já
LLM fora por dez minutos          chance 3 × estrago 1 = 3   amarelo  → "já respondo" (1.3)
provedor de pagamento some        chance 1 × estrago 2 = 2   verde    → anotar e seguir
```

Quem trabalha sozinho usa o agente como a segunda pessoa, na ordem certa: primeiro escreve os seus riscos, e só depois pede os dele.

**Onde confunde:** "o agente gera o diagrama a partir do código, então não preciso manter". Ele gera um bom rascunho, com uma caixa por pasta e sem o que não está no código: o que é de outra empresa, o que é temporário, o que importa. Rascunho dele, decisão sua.

**Se ele travar:** só o Mermaid do contexto, com três caixas. Cole num arquivo do GitHub, veja aparecer, e acrescente.

**Para ir mais fundo:** o Mermaid tem uma sintaxe própria de C4 (`C4Context`, `C4Container`), que por enquanto não faz legenda e obriga a arrumar as caixas pela ordem das linhas; por isso o exemplo usa o fluxograma comum. No Structurizr, tutoriais antigos citam o *Lite* e o *CLI*: os dois repositórios foram arquivados, e tudo foi reunido em `structurizr/structurizr`.

### Agora, depois, exagero

| Agora, de uma a cinco pessoas | Quando crescer | Exagero |
|---|---|---|
| 1 ADR por decisão cara, no mesmo PR | índice por assunto, com um responsável por área | ADR para cada biblioteca |
| contexto e contêineres, em Mermaid | implantação por ambiente; dinâmico da jornada crítica | os quatro níveis de tudo |
| "mudou a estrutura, mudou o desenho", na revisão | o modelo em Structurizr ou LikeC4, conferido no CI | diagrama gerado a cada commit, que ninguém abre |

O sinal para a segunda coluna: alguém de fora do time precisou do desenho e não entendeu, ou dois desenhos se contradizem.

## Marcos

`node .claude/scripts/trilha.js milestone 1.4 <id>`:

- `anatomia-do-adr`: ele diz o que cada parte responde, escreve a opção que perdeu de modo que o defensor dela aceite, e dá uma confirmação que alguém consegue executar. Caça o registro só com consequência boa e a opção de palha.
- `quando-escrever`: ele aplica as três perguntas e sabe como o agente chega ao registro. *Previsão, antes:* quatro meses depois da decisão, alguém pede ao agente "simplifica o módulo de atendimento". Ele encontra uma tabela, um worker e três estados para enviar uma mensagem, e nenhum comentário. O que ele faz, e quem descobre o estrago? Caça quem confia que o agente "vai perceber", e quem quer registrar tudo.
- `niveis-c4`: ele liga cada nível a uma pergunta e a um leitor, e reconhece um contêiner pelo teste do "pode cair sozinho". *Conceito:* Rafa desenha os contêineres do Agendê com 34 caixas, uma por rota da API, e esquece o worker. O que está errado nas 34, e por que justamente a que falta é a mais importante? Caça quem associa contêiner a Docker e quem desenha pasta.
- `contexto-e-conteiner`: ele faz os dois desenhos do sistema dele, legíveis sem explicação. *Aplicação:* ele dita os contêineres do sistema-âncora, e você responde, só pelo que ele ditou, "se X cair, o que continua?". Onde você não conseguir responder, falta uma caixa ou uma seta. Caça seta escrita "usa" e serviço de fora esquecido.
- `diagrama-como-codigo`: ele sabe por que o desenho mora no repositório, quando sair do Mermaid, e marca três riscos no diagrama com chance e estrago. Caça quem escolhe a ferramenta antes de ter o desenho.

## Caso real

GitHub, 21 de outubro de 2018. Uma manutenção de rede cortou por **43 segundos** a ligação entre a central de rede da costa leste dos Estados Unidos e o data center principal, na mesma costa. Nesse intervalo, o programa que escolhe qual cópia do banco manda promoveu cópias da costa oeste. Quando a rede voltou, cada lado tinha gravações que o outro não tinha, e nenhuma podia ser jogada fora. A equipe decidiu, com o incidente em andamento, pôr a integridade dos dados acima da volta rápida do serviço, e restaurou a partir de backup. Foram **24 horas e 11 minutos** de serviço degradado.

A decisão foi boa. O que faltava era ela existir *antes*. O programa fez o que a configuração permitia, promover do outro lado do país, e uma das correções foi proibir isso. Conte depois do marco `quando-escrever` e faça com ele o exercício: qual seria o título do ADR que deveria existir em 2017, e quais as duas opções? Uma boa resposta: "Quando a costa leste some, paramos de gravar ou promovemos a oeste?", com o preço dos dois lados.

## Fluência

No caderno, uns 30 minutos. Aproveite a decisão mais cara que ele achou na 1.2 e os números da 1.3.

1. `caderno/adr/0001-*.md` e `caderno/adr/0002-*.md`: dois ADRs no formato do exemplo, sobre decisões que o sistema-âncora já tomou. Um deles pode ser "decidimos não fazer".
2. `caderno/c4.md`: o diagrama de contexto e o de contêineres, em Mermaid, com a legenda embaixo. Confira num arquivo do GitHub ou na visualização de Markdown do editor.
3. Embaixo do segundo desenho, três riscos com chance, estrago e o que fazer com o maior.

Se pedir ajuda ao agente da oficina para a sintaxe do Mermaid, tudo bem; as caixas, as setas e os motivos são dele.

**Passa se:** (1) cada ADR tem ao menos duas opções que alguém defenderia, uma consequência ruim e uma confirmação que dá para executar; (2) o diagrama de contêineres tem legenda, a tecnologia em cada contêiner e um verbo com protocolo em cada seta entre eles; (3) os dois desenhos aparecem renderizados, e todo serviço de terceiro do sistema está lá.

Registre com `fluencia 1.4 passou|nao-passou <tentativas>` e o motivo.

## Para fixar

No fim, ele deveria conseguir dizer, sem olhar:

- O código mostra o que foi feito; o ADR mostra o que foi recusado, e por quê.
- Se quem perdeu a discussão não se reconhece no texto, o ADR ainda não está pronto.
- O agente melhora o que parece estranho; então o que é estranho de propósito tem um comentário e um registro.
- Contexto responde quem e com quem; contêiner responde o que roda e o que guarda. Quase nunca preciso de mais.
- No meu sistema, a decisão que alguém "consertaria" sem saber é ___, e agora ela está em ___.

Próxima: Q1, Quiz do módulo 1. Gancho: oito cenários curtos, de outros negócios, que misturam as quatro aulas; sem nota.
