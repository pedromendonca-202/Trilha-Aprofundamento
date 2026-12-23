---
name: aula-7-1
description: Aula 7.1 da trilha de Arquitetura, O LLM como componente e a escada de complexidade. O aluno trata o modelo como dependência lenta, cara e que erra com HTTP 200, escolhe o degrau mais baixo que resolve (chamada, workflow, agente) e desenha saída estruturada com validação no código. Com fluência no caderno. Carregue apenas quando o estado indicar esta aula.
user-invocable: false
---

# Aula 7.1: O LLM como componente e a escada de complexidade

**Goal:** o aluno desenha uma feature de IA como desenharia qualquer dependência que falha: diz onde o modelo entra, escolhe o degrau mais baixo que resolve, define o formato da saída e escreve o que o código faz quando o formato está certo e o conteúdo está errado.

Contexto para discorrer, do seu jeito: abra com uma mensagem que chegou ao WhatsApp da Clínica Aurora: "oi, queria limpeza de pele quinta às 3". Rafa tinha feito um agente para isso, com cinco ferramentas e um prompt de duas páginas. Funcionou na demonstração. Na primeira semana, ele marcou uma sessão às 3 da manhã, demorou nove segundos para responder "oi" e, numa conversa, consultou a agenda onze vezes. Nenhum desses casos gerou erro no log. Para o servidor, deu tudo certo.

Ele trabalha com IA todo dia, então não explique o que é um modelo. O que falta é a pergunta de arquiteto: **que tipo de peça é esta, e quanta liberdade ela precisa ter aqui?** O fio: as propriedades da peça, as camadas em volta dela, a escada que vai da chamada simples até vários agentes, os desenhos do meio da escada, e o contrato de saída. Medir se está bom é da 7.2; buscar documentos, da 7.3; agente por dentro, da 7.4; trocar de provedor quando ele cai, da 7.6; as contas de custo, da 7.7.

## Antes de começar

- **Dependência e falha parcial** (5.1): uma peça de fora pode demorar, falhar ou responder pela metade, e o desenho precisa dizer o que acontece em cada caso.
- **Fila** (2.3): trabalho demorado sai do caminho do pedido; a pessoa recebe um "estou fazendo" e o resultado vem depois.
- **Contrato** (3.2): o acordo sobre o formato do que passa entre duas partes.
- **Token:** o pedaço de texto que o modelo lê e escreve, e a unidade em que ele é cobrado. Só confirme.

## Como explicar

### llm-como-dependencia

**Comece por:** "se um fornecedor de pagamento respondesse em 2 ou em 20 segundos, cobrasse por palavra, desse respostas diferentes para o mesmo pedido e às vezes errasse com cara de certeza, o que você poria em volta dele?". Deixe ele listar. A lista é a aula.

**A ideia:** o LLM é uma dependência externa com quatro propriedades que as outras quase nunca juntam.

- **Lenta, e em dois tempos.** Primeiro o modelo lê a entrada inteira; depois escreve, um token de cada vez. A espera até a primeira palavra se chama **TTFT** (*time to first token*). Entrada grande aumenta o TTFT; resposta comprida aumenta o resto.
- **Paga por uso.** Cobra-se o que entra e o que sai, e a saída custa mais por token. O histórico da conversa é reenviado a cada mensagem, então uma conversa longa fica mais cara a cada volta.
- **Varia.** A mesma entrada pode dar saídas diferentes. A documentação da Anthropic avisa que nem com a temperatura em zero o resultado era totalmente igual, e a versão mais nova da API dela nem aceita mais esse parâmetro. Não dá para configurar a variação para fora: o desenho tem de aguentá-la.
- **Falha em silêncio.** Esta é a que mais machuca. A chamada volta com HTTP 200, em português perfeito, com a data errada. Chame de **falha suave**: nenhum alarme de infraestrutura toca.

**Mostre:** o que se faz com cada uma:

| Propriedade | O que o desenho põe em volta |
|---|---|
| lenta | prazo máximo, resposta aos poucos na tela, fila para o que demora |
| paga por uso | limite de tamanho da entrada e da saída, teto por cliente |
| varia | validar cada resposta; medir com repetição (7.2) |
| falha em silêncio | conferir o conteúdo no código; medir a qualidade, e não só o erro |
| muda de versão | versão escrita na configuração e trocada como um deploy |

A última linha surpreende. O modelo é uma dependência com versão, como uma biblioteca. Só que ele é aposentado: a Anthropic avisa com pelo menos 60 dias, e depois disso a chamada passa a falhar. Quem não sabe onde cada versão está escrita descobre por incidente.

**Onde confunde:** "a janela agora é de um milhão de tokens, então ponho tudo". Caber não é o mesmo que ser bem usado. A própria documentação diz que mais contexto não é automaticamente melhor: conforme ele cresce, a precisão cai, e isso tem nome, ***context rot***. Além disso, você paga e espera por cada token.

**Se ele travar:** o estagiário brilhante de outra cidade. Escreve bem, cobra por palavra, às vezes demora, nunca diz "não sei" se você não pedir, e um dia é trocado por outro. Você não deixaria ele gravar direto na agenda sem conferir. A analogia quebra num ponto: o estagiário aprende com o erro de ontem; o modelo só sabe o que você manda agora.

**Para ir mais fundo:** a leitura da entrada se chama *prefill* e a escrita, *decode*. A leitura é feita em paralelo; a escrita é em série. Por isso cortar a resposta pela metade costuma reduzir mais o tempo total do que cortar a entrada pela metade.

### arquitetura-em-camadas

**Comece por:** "seu app chama o modelo direto da rota. Onde entraria um filtro de dado pessoal? E um cache? E a troca de provedor?". Se a resposta é "em cada rota", falta uma arquitetura.

**A ideia:** Chip Huyen descreveu, em 2024, a ordem em que as plataformas de IA costumam crescer. Vale como mapa, e a ordem é a parte útil: cada camada só entra quando a dor dela aparece.

**Mostre:**

```
pedido
  │ 1. contexto      juntar o que o modelo precisa saber (documento, dado do cliente)
  │ 2. proteções     o que não pode entrar e o que não pode sair
  │ 3. gateway       uma porta só para os modelos: chave, limite, troca de provedor
  │ 4. cache         não pagar duas vezes pela mesma resposta
  │ 5. ações         o modelo passa a gravar, enviar, cobrar
  ▼
resposta            em todas elas: registro do que entrou, do que saiu, do custo e do tempo
```

A maior parte do ganho está na 1: um modelo mediano com a informação certa costuma vencer um excelente que está adivinhando. A maior parte do risco está na 5: até ali, um erro é uma frase ruim; dali em diante, é uma consulta marcada ou um dinheiro devolvido.

Para dar a informação ou a habilidade que falta, há quatro caminhos, e eles resolvem problemas **diferentes**:

| Falta ao modelo | Use | No Agendê |
|---|---|---|
| entender o que você quer | um **prompt** melhor, com exemplos | "às 3" quer dizer 15h |
| um fato que está nos seus textos | **RAG**: buscar o trecho e pôr na entrada (7.3) | a política de cancelamento |
| um fato de agora, ou uma ação | uma **ferramenta**: uma função sua que ele pede para chamar (7.4) | os horários livres de quinta |
| um jeito de responder que o prompt não consegue fixar | ***fine-tuning***: treinar o modelo com exemplos seus | raro neste tamanho |

**Onde confunde:** usar *fine-tuning* para ensinar fatos. Ele ajusta comportamento; a política nova de cancelamento exigiria treinar de novo, e ninguém saberia dizer de onde veio a resposta. E ele prende: nem todo provedor oferece, e a API da Anthropic hoje não oferece.

**Se ele travar:** pegue uma resposta ruim que ele viu esta semana e pergunte: uma pessoa inteligente, com **só** o que estava na entrada, acertaria? Se não, falta contexto, e trocar de modelo não resolve.

### escada-de-complexidade

**Comece por:** a pergunta de previsão do marco, com três pedidos do Agendê.

**A ideia:** existem quatro degraus. O que muda de um para o outro é **quem decide o próximo passo**.

| Degrau | Quem decide o caminho | Paga com |
|---|---|---|
| **chamada**: uma entrada, uma saída | o seu código | quase nada; é fácil de testar |
| ***workflow***: várias chamadas em ordem escrita no código | o seu código | tempo e custo de cada passo |
| **agente**: o modelo escolhe ferramentas e repete até terminar | o modelo | custo e tempo que variam; erro que se acumula |
| **vários agentes** | os modelos, entre si | tudo isso, multiplicado, mais a coordenação |

A regra, que a Anthropic e a Microsoft escrevem quase com as mesmas palavras: **use o degrau mais baixo que resolve com confiança, e só suba quando a melhora for medida**. O degrau de baixo é mais barato, mais rápido e, principalmente, mais fácil de consertar: quando erra, você sabe em qual passo.

A peça que se repete em todos os degraus tem nome: ***augmented LLM***, o modelo com acesso a busca, ferramentas e memória.

**Mostre:** a mensagem da abertura, nos dois desenhos:

```
Agente do Rafa                            Uma chamada
  modelo lê a mensagem                      modelo extrai { servico, data, hora }
  modelo decide consultar a agenda          código valida
  modelo decide consultar de novo           código consulta a agenda
  modelo decide gravar                      código grava, ou pergunta o que falta
  de 3 a 11 chamadas ao modelo              1 chamada
```

O caminho de um agendamento é conhecido: ler, validar, consultar, gravar. Se você consegue desenhar o fluxograma, escreva o fluxograma em código e use o modelo só onde há linguagem para entender. O agente se paga quando **não dá para saber os passos antes**: "por que a paciente não recebeu o lembrete?" pode exigir olhar a agenda, depois o log de envio, depois o cadastro, e o que se acha num lugar decide o próximo.

**Onde confunde:** achar que o agente é a versão moderna e a chamada é a versão pobre. A Microsoft considera um agente com ferramentas um bom ponto de partida para muito caso de empresa, com limite de passos. Isso vale quando os pedidos são variados. Não vale quando todos seguem a mesma receita.

**Se ele travar:** "se este pedido chegasse a uma pessoa nova na recepção, você daria um formulário, um passo a passo ou um 'resolva'?". São os três primeiros degraus.

**Para ir mais fundo:** erro se acumula. Se cada passo acerta 95% das vezes e os erros são independentes, dez passos seguidos acertam 0,95¹⁰, uns 60%. Por isso um agente que vai bem em três passos decepciona em quinze.

### padroes-de-workflow

**Comece por:** o segundo degrau é onde mora a maior parte dos sistemas bons, e quase todos são combinações de cinco desenhos. Não faça ele decorar: dê o problema e peça o desenho.

**A ideia:**

| Desenho | Como é | Quando serve | No Agendê |
|---|---|---|---|
| **encadear** | a saída de um passo é a entrada do outro, com conferência no meio | a tarefa se divide em etapas fixas | extrair, validar, escrever a resposta |
| **rotear** | o primeiro passo classifica e manda para o caminho certo | há tipos diferentes de pedido | marcar, remarcar, dúvida, reclamação |
| **paralelizar** | várias chamadas ao mesmo tempo, e o código junta | partes independentes, ou mais de uma opinião | resumir 30 conversas do dia |
| **orquestrador-trabalhadores** | um modelo divide a tarefa **na hora** e outros executam | não se sabe antes quantas partes haverá | preparar a migração de um cliente que chegou com planilhas de todo tipo |
| **avaliador-otimizador** | um gera, outro critica, e repete | há critério claro, e a crítica melhora o texto | mensagem delicada de cobrança |

**Mostre:** o roteador, que é o que mais rende:

```
mensagem → [classificar] ─ marcar ────► extrair → validar → agenda
                         ─ dúvida ────► buscar documento → responder
                         ─ reclamação ► pessoa
                         ─ não sei ───► pessoa
```

A linha "não sei" é a mais importante do desenho. Um roteador sem ela força toda mensagem para dentro de um caminho, e a paciente que escreveu "estou com falta de ar" vira um agendamento.

**Onde confunde:** paralelizar e orquestrar parecem iguais no desenho. Na paralelização, o **código** sabe quais são as partes. No orquestrador, o **modelo** inventa as partes, e por isso o custo não é conhecido antes: precisa de teto.

**Se ele travar:** encadear é linha de montagem; rotear é triagem; paralelizar é dividir a pilha; orquestrar é o mestre de obras; avaliar e otimizar é escritor e revisor.

**Para ir mais fundo:** o laço avaliador-otimizador precisa de uma condição de parada escrita no código, como "no máximo duas voltas". Sem ela, o crítico sempre acha algo e a conta não fecha.

### saida-estruturada

**Comece por:** a saída deste modelo vai para um `INSERT`. O que você exige dela antes?

**A ideia:** há dois tipos de saída. Texto para uma **pessoa** ler pode variar. Texto para **código** ler precisa de contrato, e o contrato se chama **saída estruturada**: você manda um *schema* (a descrição dos campos e tipos), e o provedor restringe a escrita do modelo para caber nele.

Isso resolveu um problema antigo. E deixou outro à vista: o schema garante o **formato**, e não o **conteúdo**.

**Mostre:**

```
{ "servico": "limpeza de pele", "data": "2025-06-12", "hora": "03:00" }

formato    ✓  três campos, tipos certos
conteúdo   ✗  a data já passou; a clínica está fechada às 3 da manhã
```

Por isso há dois portões, em ordem:

1. **Formato**, no provedor. Confira também o motivo da parada: se a resposta foi cortada pelo limite de tamanho ou se o modelo se recusou, o JSON pode não valer.
2. **Validação semântica**, no seu código: a data é futura? A clínica abre a essa hora? O serviço existe **nesta** clínica? São regras do domínio, e o modelo não responde por elas.

E todo portão precisa de uma saída para quem não passa. São quatro opções: perguntar à pessoa o que faltou; tentar mais uma vez, mandando o erro junto; seguir sem o campo; passar para um humano. "Lançar exceção" não é uma opção de produto.

Uma decisão de schema vale por muitas linhas de prompt: **dê ao modelo um jeito de dizer que não sabe**. Se `hora` é obrigatória e não pode ser vazia, e a mensagem não diz a hora, ele inventa uma. A documentação avisa exatamente isso e recomenda o campo obrigatório que aceita `null`.

Já o texto para gente ler tem outro truque, o ***streaming***: mostrar as palavras conforme saem. O tempo total é o mesmo, mas a pessoa espera só o TTFT. Serve para chat. Não serve para o `INSERT`, que precisa da resposta inteira. E o que passa de alguns segundos, como resumir 30 conversas, vai para a fila.

**Onde confunde:** "pus `minimum: 8` no schema, então a hora está garantida". Só parte do JSON Schema é aceita. Na Anthropic, hoje, limite numérico (`minimum`) devolve erro 400, e limite de tamanho de texto (`maxLength`) é aceito e **não é cumprido**. O segundo caso é pior, porque parece funcionar. Com Zod e o SDK, o erro nem aparece: o SDK tira esses limites do que envia e, no máximo, confere a resposta depois, do seu lado. Limite de valor é trabalho do seu código.

**Se ele travar:** o formulário de papel. Ele obriga a preencher o campo "data", e não impede ninguém de escrever 31 de fevereiro.

**Para ir mais fundo:** a primeira chamada com um schema novo é mais lenta, porque o provedor o prepara; e mudar o schema invalida o cache de prompt da conversa (7.7). Trate o schema como contrato: muda pouco, e com versão. E não ponha dado de paciente em nome de campo ou em lista de valores: a documentação pede que informação de saúde fique fora da definição do schema.

### Agora, depois, exagero

| Agora, de 1 a 5 pessoas | Quando crescer | Exagero |
|---|---|---|
| uma chamada ou um workflow curto; schema, validação e caminho para falha | agente nos pedidos em que o caminho varia, com limite de passos | vários agentes para preencher um formulário |
| uma função única no servidor por onde passa toda chamada ao modelo | gateway, quando houver mais de um provedor ou teto por cliente (7.6) | as cinco camadas antes do primeiro cliente |

**Sinal para subir de degrau:** o conjunto de testes da 7.2 mostra que o degrau atual parou de melhorar **e** que o de cima melhora o bastante para pagar o custo. **Sinal para descer:** o agente faz sempre os mesmos passos, na mesma ordem.

## Marcos

`node .claude/scripts/trilha.js milestone 7.1 <id>`:

- `llm-como-dependencia`: ele lista as propriedades e diz o que põe em volta de cada uma. *Conceito:* o painel mostra 0% de erro e a clínica reclama de horário errado; como as duas coisas podem ser verdade? Caça quem acha que HTTP 200 é sucesso.
- `arquitetura-em-camadas`: ele sabe o que cada camada resolve e escolhe entre prompt, RAG, ferramenta e *fine-tuning* pelo que falta ao modelo. Caça quem troca de modelo quando faltava informação.
- `escada-de-complexidade`: ele diz quem decide o próximo passo em cada degrau. *Previsão, antes de explicar:* que degrau para (a) extrair um pedido de horário, (b) responder marcação, dúvida e reclamação no mesmo número, (c) descobrir por que um lembrete não chegou? (Chamada; workflow com roteador; agente.) Caça quem começa pelo agente.
- `padroes-de-workflow`: diante de um problema, ele aponta o desenho e a condição de parada. Caça o roteador sem "não sei".
- `saida-estruturada`: ele separa formato de conteúdo e dá destino a quem não passa. *Aplicação:* a saída veio com `hora: null`; o que o seu sistema faz, passo a passo, até a pessoa ter uma resposta? Caça quem confia no schema para regra de negócio.

## Caso real

**LinkedIn, abril de 2024.** Ao lançar respostas com IA no feed, a equipe contou como foi. Chegou a 80% da experiência que queria no **primeiro mês**. Depois gastou **mais quatro meses** tentando passar de 95%, e cada ponto a mais custava mais que o anterior. Outra parte ensina sobre a saída: o modelo tinha de escrever num formato para o código ler, e cerca de 10% das respostas vinham malformadas. Eles escreveram um leitor tolerante que consertava os erros comuns, e a taxa caiu para uns 0,01%.

Conte depois de `saida-estruturada`. Hoje o provedor impõe o formato, e aquele leitor não seria escrito. O que continua valendo é a curva: a demonstração boa sai rápido, e o trabalho está no caminho entre 80% e 95%. Pergunte: na feature dele, como ele saberia se está em 80 ou em 95? Se a resposta é "parece bom", está aberta a porta da 7.2.

## Fluência

Texto, de 20 a 30 minutos, em `oficina-arquitetura/caderno/08-ia.md`. Pode ser feito agora com você ou depois; não trava a aula. Quem está sem sistema próprio usa o Agendê.

Escolha **três** features de IA do sistema. Uma delas é a extração do pedido de horário a partir de uma mensagem de WhatsApp, que volta na 7.2; se o sistema dele não tem isso, use a do Agendê. Para cada uma:

1. **Degrau** (chamada, workflow, agente) e por que o de baixo não basta.
2. **Fluxo**, em até seis linhas, marcando o que é código e o que é modelo.
3. **Schema de saída**: campos, tipos e quais aceitam `null`.
4. **Validação semântica**: pelo menos duas regras que o schema não garante.
5. **Quem não passa**: o que a pessoa vê e o que fica registrado.
6. **Para subir de degrau**, o que você mediria.

**Passa se:** ao menos uma feature desce de degrau em relação ao que ele faria antes da aula, com o motivo escrito, e toda saída lida por código tem schema e caminho para falha de validação.

Ao revisar, ataque com três mensagens: uma sem hora, uma com duas datas ("quinta não dá, pode ser sexta") e uma que não é agendamento. O desenho dele diz o que acontece com cada uma? Se alguma termina em "o modelo entende", falta um portão.

## Para fixar

No fim, ele deveria conseguir dizer, sem olhar:

- O modelo é uma dependência lenta, paga por uso, que varia e que erra com HTTP 200.
- Degrau é quem decide o próximo passo. Eu começo no mais baixo e só subo com medida.
- Se eu consigo desenhar o fluxograma, ele vai para o código.
- Schema garante formato; conteúdo é regra minha, e quem não passa tem para onde ir.
- A minha feature que está um degrau acima do necessário é ___.

Próxima: 7.2, Evals: medir antes de otimizar. Gancho: a extração está desenhada. Rafa tem um prompt "melhor" pronto para subir. Como ele prova que é melhor?
