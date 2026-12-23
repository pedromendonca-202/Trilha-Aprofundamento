---
name: aula-1-2
description: Aula 1.2, O que é arquitetura (e por que tudo é trade-off). O aluno separa decisão cara de mudar de detalhe de código, sabe completar um "depende", reconhece porta de mão única, compara opções numa tabela que mostra o que se perde e decide o que o agente de código pode escolher sozinho. Carregue apenas quando o estado indicar esta aula.
user-invocable: false
---

# Aula 1.2: O que é arquitetura (e por que tudo é trade-off)

**Goal:** o aluno olha uma lista de escolhas do sistema dele e diz quais são de arquitetura, pelo custo de voltar atrás; compara duas ou três opções dizendo o que cada uma cobra; e deixa por escrito, onde o agente lê e onde a máquina impede, as decisões que não são do agente.

Contexto para discorrer, do seu jeito: abra com duas conversas na mesma tarde. De manhã, Rafa e Lúcia discutem uma hora e meia sobre a biblioteca de botões do Agendê. À tarde, Rafa pede ao agente "crie o cadastro de clínicas", o agente cria, a tela funciona, e ninguém repara que cada paciente ficou ligado a *um profissional*, e não a uma clínica. Oito meses depois, a rede Bem Viver quer entrar com quarenta unidades e pacientes que circulam entre elas. A biblioteca de botões se troca em uma semana. O outro detalhe, que ninguém discutiu, custa dois meses.

Gastar atenção no lugar errado é o problema que esta aula resolve. Arquitetura não é desenho bonito nem nome de padrão: é saber quais escolhas vão cobrar caro depois, e fazê-las de olhos abertos. Com agente de código isso ficou mais urgente, porque ele escolhe por você dezenas de vezes por dia, sem avisar. Fica para depois: dizer com número o que o sistema precisa (1.3), escrever a decisão (1.4) e cortar o sistema em partes (módulo 2).

## Antes de começar

- **O caminho de uma requisição** (1.1): navegador, função, fila, banco, serviço de terceiro. Os exemplos de hoje são escolhas sobre esse desenho.
- **Fila e worker** (1.1): quem recebe o pedido anota e responde logo; outro programa faz o trabalho depois.
- **Falha parcial** (1.1): sem resposta não quer dizer que não aconteceu. Aqui ela aparece como risco numa coluna de tabela.

## Como explicar

### definicao

**Comece por:** a história da abertura, e a pergunta: "das duas escolhas, qual era de arquitetura? Como você saberia *no dia*, sem ver o futuro?".

**A ideia:** a definição mais útil é a de Martin Fowler, tirada de uma conversa com Ralph Johnson: arquitetura são as coisas que as pessoas percebem como **difíceis de mudar**. Ela não fala de tamanho nem de tecnologia. Fala de custo de voltar atrás. Então, no dia da escolha, pergunta-se: *se daqui a um ano isto estiver errado, o que eu vou ter de mexer junto?* Quatro coisas encarecem a volta:

- **Dado gravado.** Código se troca; dado de cliente se migra, com o sistema no ar.
- **Gente de fora dependendo.** Um link já enviado, uma API que o cliente usa, um contrato assinado.
- **Espalhamento.** A escolha aparece em um arquivo ou em trezentos?
- **Costume.** O time e o cliente montaram a rotina em cima dela.

**Mostre:** cubra a última coluna e peça que ele decida.

| Escolha no Agendê | Para desfazer em um ano | Arquitetura? |
|---|---|---|
| Biblioteca de botões | trocar tela por tela, sem parar nada | não: chato e local |
| Todas as clínicas no mesmo banco, separadas por `clinica_id` | migrar o dado de cada cliente | **sim** |
| Região do banco | criar outro projeto e mudar tudo de lugar | **sim** |
| Qual LLM, chamado de dentro de uma função só | mudar um arquivo e testar as respostas de novo | não |
| Qual LLM, chamado direto em 40 lugares | mudar 40 lugares, cada um com o seu formato | **sim, e sem querer** |
| O link de confirmação que o paciente recebe no WhatsApp | os antigos continuam por aí, e param de abrir | **sim**, e parece detalhe |

As linhas quatro e cinco são a mesma escolha. O que muda é onde ela foi posta. Metade do trabalho de arquitetura é isto: não acertar a escolha, e sim deixá-la barata de trocar.

**Onde confunde:** "arquitetura é decisão grande e técnica". O formato de um link é pequeno e é arquitetura. O framework de CSS é enorme e não é.

**Se ele travar:** uma reforma. Cor da parede, no sábado você troca. Lugar do banheiro, você quebra piso, muda cano e pede licença ao prédio. O que separa os dois não é o tamanho do cômodo; é o que está preso por trás.

**Para ir mais fundo:**

- Arquitetura e *design* são duas pontas de uma régua, e não duas caixas. Mark Richards e Neal Ford descrevem a arquitetura de um sistema por quatro lados: a estrutura (as partes), as características (rápido, seguro, barato), as decisões e os princípios.
- Separe a arquitetura **lógica** (quais partes existem e quem fala com quem) da **física** (onde cada uma roda). O Agendê tem quatro módulos: `agenda`, `cobranca`, `atendimento` e `ia`. Isso é lógica. Os quatro num só deploy, ou cada um num servidor, é física, e uma não obriga a outra.

### leis

**Comece por:** a previsão do marco, com o caso do Prime Video. Só depois conte o que aconteceu.

**A ideia:** Richards e Ford resumem o ofício em duas leis. A primeira: **em arquitetura, tudo é troca** (*trade-off*): o que melhora uma característica piora outra. Se uma opção parece só ter vantagem, você ainda não achou o preço dela. A segunda: **o porquê importa mais que o como**. O *como* está no código, qualquer um lê. O porquê some com quem decidiu.

Da primeira lei sai a resposta mais famosa e mais inútil da área: "depende". Ela só vale quando vem completa: depende **de quê**, e para que lado cada coisa empurra.

**Mostre:** a mesma pergunta, dois clientes, respostas opostas.

```
Pergunta: as mensagens dos pacientes devem passar por uma fila?

ruim       "Depende."

completa   "Depende de quanto custa perder uma mensagem e de quantas chegam juntas.
            Salão da Praça: 60 por dia; se uma falhar, a dona vê e responde.
              → sem fila. Um pedaço a menos para quebrar.
            Rede Bem Viver: 14 mil por dia, um pico às 8h; ninguém percebe a que sumiu.
              → com fila. O preço é mais um programa para vigiar."
```

A resposta completa tem uma qualidade: dá para discordar dela. Alguém pode dizer "são mil, e não 14 mil", e a decisão muda. De "depende" ninguém consegue discordar.

**Onde confunde:** "boa prática" como argumento. Prática boa é boa em alguma situação. A pergunta é qual era a situação de quem a escreveu, e se é a dele.

**Se ele travar:** morar perto do trabalho ou numa casa maior. Ninguém chama uma de certa. Quem tem criança pequena e trabalha em casa pesa diferente de quem sai às seis da manhã. Arquitetura é essa conversa, com planilha.

**Para ir mais fundo:** na segunda edição do livro (2025) há uma terceira lei: a maioria das decisões não é sim ou não, é um ponto numa régua. "Fila ou sem fila" esconde meio-termos: gravar a mensagem no banco e responder na hora, com uma rotina que recolhe o que ficou sem resposta.

### reversivel-irreversivel

**Comece por:** "qual foi a última decisão técnica que você demorou a tomar? Quanto custaria desfazer?". Muitas vezes a resposta é "uma tarde", e a demora custou mais que o erro.

**A ideia:** Jeff Bezos deu nome a isso na carta de 2015 aos acionistas da Amazon. Há **portas de mão dupla**: você entra, não gosta, volta. E **portas de mão única**: depois que passou, voltar é muito caro ou impossível. O erro comum tem dois sentidos: tratar tudo como mão única, e travar; ou tratar tudo como mão dupla, e descobrir tarde.

Diante de uma de mão única, há três movimentos, nesta ordem:

1. **Transformar em mão dupla.** Pôr a escolha atrás de uma função sua, num lugar só. Foi a diferença entre as linhas quatro e cinco da tabela.
2. **Adiar.** Decidir quando houver mais informação, até o **último momento responsável**: o ponto em que não decidir já elimina uma boa opção. Adiar é escolha com data; esquecer não é adiar.
3. **Decidir devagar.** Alternativas, consequências, outra pessoa olhando, por escrito.

**Mostre:**

```
                               barato de desfazer      caro de desfazer
dá para esperar                qualquer hora           ADIE, com data e motivo
                                                       ("banco separado por cliente?
                                                        decidimos se a Bem Viver assinar")

precisa decidir já             escolha e siga          DECIDA DEVAGAR
                               (a cor do botão)        ("o formato do link que vai
                                                        no WhatsApp do paciente")
```

Há decisões que são de mão única *de propósito*. Um **estilo** de arquitetura é um pacote de proibições que se aceita em troca de uma propriedade. "Nenhum módulo lê a tabela de outro" é uma proibição incômoda, e o que ela compra é poder trocar a cobrança inteira sem tocar na agenda. Repare que a propriedade existe enquanto todos obedecem: um único atalho, numa sexta à noite, e ela acabou, sem aviso.

**Onde confunde:** "vamos deixar flexível para o futuro". Flexibilidade também custa: mais camadas, mais configuração, mais lugar para errar. Pague por ela só nas portas de mão única que você tem motivo para achar que vai reabrir.

**Se ele travar:** tatuagem e corte de cabelo. Ninguém marca três reuniões para cortar o cabelo.

**Para ir mais fundo:** Fowler diz que uma das tarefas mais importantes de um arquiteto é *remover* arquitetura: achar meios de tornar reversível o que não era. É por isso que a AWS, no guia de novembro de 2026, põe "torne as decisões reversíveis onde for possível" no alto da lista de arquitetura que evolui.

### analise-de-tradeoff

**Comece por:** o desenho da 1.1 mostrava uma fila entre a mensagem da paciente e o LLM. "Alguém escolheu isso. O que essa pessoa perdeu?"

**A ideia:** uma análise de troca cabe numa tabela, e a qualidade dela está em cinco cuidados:

1. **Uma pergunta só**, com contexto: quem é o cliente, quantos são, o que dói.
2. **Duas ou três opções que alguém defenderia.** Opção posta para perder é teatro. "Não mudar nada" costuma ser uma delas.
3. **Três ou quatro características que importam aqui.** Doze colunas escondem a decisão.
4. **Consequências, e não adjetivos.** "Escalável" não diz nada. "Com 200 mensagens no mesmo minuto, a última espera dez minutos" diz.
5. **Risco, custo e o que se perde são linhas da tabela**, com o mesmo peso das outras.

**Mostre:** a pergunta do Agendê, hoje com 30 clínicas: *onde a mensagem da paciente é respondida?* O LLM leva uns cinco segundos ou mais, e o provedor de WhatsApp costuma reenviar o aviso se a função demora a responder.

| | A. Na hora, na própria função que recebeu | B. Grava no banco, um worker responde | C. Um serviço pronto de tarefas duráveis |
|---|---|---|---|
| Se cair no meio | some, ou o provedor reenvia e a paciente recebe duas respostas | está gravada; outra tentativa retoma | retoma do passo em que parou |
| Pico às 8h | todas as conversas disputam o LLM ao mesmo tempo | faz fila, e atrasa em ordem | idem, com limite configurável |
| O que a dupla passa a cuidar | nada novo | um worker, tentativas, mensagem encalhada | um fornecedor, e o jeito dele de escrever código |
| Custo por mês | nenhum a mais | poucos dólares: o Postgres é o mesmo, e o worker precisa de um lugar para rodar | assinatura ou preço por uso |
| O maior risco | perder mensagem em silêncio | o worker parar em silêncio | sair dele depois |

Decisão: B. Perder mensagem de paciente é o que faz a clínica cancelar, e a dupla já cuida de um Postgres. **O que se perde:** simplicidade; agora há um programa que pode parar sem ninguém notar, e por isso o alerta "há mensagem esperando há mais de dois minutos" entra junto. **O sinal para rever:** o atendimento passar a ter muitos passos, com esperas de horas no meio; aí C começa a se pagar.

E quando A é a certa? No primeiro mês, com duas clínicas amigas e Rafa olhando as conversas. A tabela é a mesma; muda o peso das linhas.

**Onde confunde:** dar nota de 1 a 5 e somar. A soma parece ciência e esconde a conversa: um 2 em "perde mensagem" não se compensa com um 5 em "fácil de fazer". Primeiro corte o que é inaceitável; depois compare o que sobrou.

**Se ele travar:** comece só pela última linha da tabela, o maior risco de cada opção. Qual dos três ele prefere explicar ao cliente?

**Para ir mais fundo:** escolher a opção mais simples agora e anotar o sinal de troca não é gambiarra. É a decisão. Gambiarra é a mesma escolha sem o sinal escrito.

### arquitetura-com-agentes

**Comece por:** o pedido "adicione lembrete de consulta por WhatsApp". O agente entrega em dez minutos, com teste passando. Pergunte: "quantas decisões ele tomou por você?".

**A ideia:** o agente não pergunta, preenche. Onde o pedido não diz, ele escolhe o mais comum no que aprendeu, que pode ser ótimo e não ser o seu caso. Ele não sabe que a clínica cancela se perder mensagem, que o orçamento é de R$ 300 por mês, nem o que você prometeu à Bem Viver. O resultado de muitos pedidos assim tem nome: **arquitetura por implicação**, a que ninguém decidiu; só aconteceu.

A divisão que funciona: fronteiras, dados, falhas e custo são decisões de gente. O agente ajuda a pensar nelas (listar opções, achar o furo, estimar) e depois escreve o código dentro delas. Para isso, a decisão precisa existir fora da sua cabeça, em dois lugares:

- **Texto que o agente lê:** `CLAUDE.md` para a regra curta, `docs/adr/` para o porquê (1.4). Isso *pede*. A documentação do Claude Code diz com todas as letras que o `CLAUDE.md` é contexto, e não configuração imposta.
- **Regra que a máquina cobra:** um teste, uma checagem no CI. Isso *impede*.

**Mostre:** as decisões escondidas no lembrete, e uma delas virando as duas coisas.

```
"adicione lembrete de consulta por WhatsApp"     o agente decidiu sozinho:
  quem dispara?            um agendamento que roda a cada minuto
  e se o envio falhar?     registra no log e segue               ← a paciente falta
  e se rodar duas vezes?   manda duas vezes
  onde fica o texto?       fixo no código, igual para as 30 clínicas
  quem pode desligar?      ninguém
```

```markdown
<!-- CLAUDE.md -->
- O módulo `cobranca` nunca importa `ia`. O porquê está em docs/adr/0003-cobranca-nao-conhece-a-ia.md.
```

```js
// tests/fronteiras.test.mjs    (rode com: node --test)
import test from 'node:test'
import assert from 'node:assert/strict'
import { readdirSync, readFileSync } from 'node:fs'

test('o módulo cobranca não importa ia', () => {
  const arquivos = readdirSync('src/modulos/cobranca', { recursive: true }).filter((f) => /\.tsx?$/.test(f))
  const culpados = arquivos.filter((f) => /from ['"].*\/ia[/'"]/.test(readFileSync(`src/modulos/cobranca/${f}`, 'utf8')))
  assert.deepEqual(culpados, [])
})
```

E a frase que muda a conversa com o agente, antes de qualquer pedido que mexa em dado, dinheiro ou terceiro: *"Antes de escrever código, liste as decisões que este pedido embute, com duas alternativas e o custo de desfazer cada uma. Não escolha por mim."*

**Onde confunde:** "vou pedir ao agente que escolha a melhor arquitetura". Ele responde, bem escrito e com segurança, e a resposta é a média do que se faz por aí. Dê o contexto e peça o argumento *contra* a opção de que você gosta; é aí que ele ajuda mais.

**Se ele travar:** o agente é um pedreiro muito rápido e educado. Se a planta não diz onde fica a porta, ele faz a porta. E não comenta.

**Para ir mais fundo:** o mesmo vale para times de gente. O guia da AWS de novembro de 2026 descreve a passagem do arquiteto central, que aprova tudo, para uma capacidade espalhada pelos times, sustentada por duas coisas: práticas (padrões comuns, registros leves de decisão) e mecanismos (checagens automáticas). Texto que pede, máquina que impede. A versão completa da segunda metade é a 2.3 e a 9.1.

## Marcos

`node .claude/scripts/trilha.js milestone 1.2 <id>`:

- `definicao`: ele classifica uma escolha pelo custo de voltar atrás, e dá o motivo (dado, gente de fora, espalhamento, costume). Caça quem classifica pelo tamanho ou por ser "técnica".
- `leis`: ele completa um "depende" com o quê e para que lado. *Previsão, antes:* uma equipe do Prime Video tinha uma ferramenta feita de muitas funções pequenas na nuvem, cada uma podendo crescer sozinha, e juntou tudo num programa só. O custo subiu ou caiu? E o que ela perdeu com isso? Caça quem acha que um dos dois desenhos é "o moderno", e quem não acha perda nenhuma.
- `reversivel-irreversivel`: ele separa mão única de mão dupla e sabe transformar, adiar com data ou decidir devagar. *Conceito:* Lúcia quer decidir hoje duas coisas: o nome do módulo que fala com o LLM, e o endereço do link que vai no WhatsApp de cada paciente. Qual merece a tarde, e o que tornaria a outra barata se der errado? Caça quem responde "o LLM", por ser a parte difícil.
- `analise-de-tradeoff`: ele monta ou critica uma tabela com opções defensáveis, consequências concretas, o que se perde e o sinal para rever. Caça a opção de palha e a tabela só com qualidades.
- `arquitetura-com-agentes`: ele acha as decisões escondidas num pedido e diz o que vira texto e o que vira regra. *Aplicação:* escolha com ele o próximo pedido que ele faria ao agente no sistema dele. Quais três decisões estão escondidas ali, e qual delas ele não quer que o agente tome? Caça quem lista detalhe de tela e esquece dado, falha e custo.

## Caso real

Prime Video, 2023. A equipe tinha uma ferramenta que assistia às transmissões procurando defeito de imagem e de som. A primeira versão era distribuída: funções da AWS, um serviço de orquestração entre elas e os quadros do vídeo guardados em arquivos para passar de uma à outra. Foi uma boa escolha para sair rápido. Ao crescer, bateu no teto com uns 5% da carga esperada, e o caro era justamente o que ligava as partes: cada passo da orquestração e cada leitura de arquivo eram cobrados. Puseram tudo num processo só, com os quadros passando pela memória. O custo de infraestrutura caiu mais de 90%.

A perda está no mesmo texto, e quase ninguém a conta: antes, cada detector crescia sozinho; depois, todos dividiam a mesma máquina, e logo não couberam. A solução foi rodar várias cópias, cada uma com uma parte dos detectores. Conte como fecho da previsão do marco `leis`. A lição não é "monólito (tudo num programa só) é melhor": a própria equipe escreve que se decide caso a caso. É que o preço de um desenho aparece quando a carga muda, e quem sabe qual era o preço acha logo onde mexer.

## Fluência

No caderno, em `caderno/00-decisoes.md`, uns 25 minutos.

1. Liste **cinco decisões** que já existem no sistema-âncora, tomadas por ele, pelo agente ou por ninguém. Para cada uma: cara ou barata de desfazer, e o motivo em uma linha (dado, gente de fora, espalhamento ou costume).
2. Para a **mais cara**, uma tabela com duas ou três opções (a atual é uma delas) e três características que importam nesse sistema, escritas como consequência.
3. Duas linhas no fim: o que se perde com a opção escolhida, e o sinal que faria mudar de ideia.

**Passa se:** (1) ao menos uma das cinco é identificada, com motivo, como *não* sendo de arquitetura; (2) a tabela tem opções que alguém defenderia e fala em consequências, e não em adjetivos; (3) está escrito o que se perde com a escolhida, e não só o que se ganha.

Registre com `fluencia 1.2 passou|nao-passou <tentativas>` e o motivo.

## Para fixar

No fim, ele deveria conseguir dizer, sem olhar:

- Arquitetura é o que custa caro mudar, e o que encarece é dado gravado, gente de fora, espalhamento e costume.
- Se uma opção só tem vantagem, eu ainda não achei o preço dela.
- Mão dupla, decido e sigo; mão única, tento transformar, adio com data ou decido devagar.
- O que o meu pedido não diz, o agente decide. Dado, falha, fronteira e custo quem decide sou eu, por escrito.
- A decisão mais cara do meu sistema hoje é ___, e com ela eu abri mão de ___.

Próxima: 1.3, Requisitos e atributos de qualidade mensuráveis. Gancho: a tabela de hoje falou em "perder mensagem" e "pico às 8h"; quantas mensagens, quanto de demora, quanto por mês? Sem número, cada um lê a tabela do jeito que quer.
