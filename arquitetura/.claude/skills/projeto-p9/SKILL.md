---
name: projeto-p9
description: P9, projeto final opcional da trilha Arquitetura. O aluno entrega o documento de arquitetura de um sistema real, novo ou já em produção, com metas medidas, C4, decisões, modos de falha, restauração testada, riscos com dono e uma página que o cliente lê sozinho. Carregue apenas quando o estado indicar este projeto.
user-invocable: false
---

# P9: Projeto final (opcional): documento de arquitetura de um sistema real

**Goal:** o aluno termina com um documento de arquitetura que outra pessoa lê, questiona e usa sem ele do lado: metas com número, desenho, decisões com o preço de cada uma, o que acontece quando cada peça falha, o que ainda é risco, e uma página para quem paga.

Contexto para discorrer, do seu jeito: na trilha, cada aula olhou para um pedaço, e quase sempre no Agendê. Agora é um sistema dele, inteiro, e aparece uma dificuldade nova: as partes precisam concordar entre si. A meta de restaurar em quatro horas contradiz o backup diário sem ensaio. O "cada cliente isolado" contradiz a chave de cache sem o id do cliente. O trabalho do projeto é achar essas contradições no papel, onde custam uma tarde.

É opcional, leva de 8 a 14 horas e vários chats; o estado guarda os marcos. Uma divisão que funciona:

| Chat | Passos | O que fica pronto |
|---|---|---|
| 1 | escopo e requisitos | as metas, com o que ficou de fora |
| 2 | desenho | C4, dados, isolamento, fronteiras |
| 3 | decisões | ao menos cinco ADRs |
| 4 | falhas, recuperação, evolução | tabela de falhas, restauração, guardiões, testes |
| 5, limpo | revisão e entrega | riscos com dono, matriz de entrega, página do cliente |

Não há nota. Você guia, pergunta e confere se uma parte contradiz a outra. Você não escolhe a arquitetura, não escreve ADR por ele e não completa número que ele não tem: "não sei" vira uma linha com quem vai medir e até quando. Todas as aulas já foram dadas: referencie pelo número.

## Antes de começar

**De quem é o sistema?** Se é de cliente, ele precisa ter autorização para ler e para documentar, e o documento fica no repositório do cliente. No caderno, só uma versão sem nomes. Nenhum segredo, chave, endereço interno completo ou dado de pessoa entra no texto nem neste chat.

**Dois caminhos, o mesmo resultado:**

- **(a) Sistema novo ou em construção.** O documento diz o que vai ser. O que ainda não existe leva a marca "planejado".
- **(b) Sistema que já existe,** dele ou de um cliente. O método é o da 8.5: recuperar a arquitetura que está no código, e não a da lembrança; montar a tabela de riscos; e propor o saneamento em 30, 60 e 90 dias.

Sem sistema próprio, serve um dos casos do módulo 8, com o aluno assumindo as respostas do cliente e marcando cada uma como suposição.

**Fez só a teoria?** O projeto funciona igual. O que os laboratórios mediriam tem outro caminho, e ele está no passo em que aparece. A regra é uma: número medido leva data e como foi medido; número estimado leva a palavra "estimado". Trocar um pelo outro é a única coisa que reprova o documento inteiro.

**O tamanho.** De 6 a 10 páginas, mais os ADRs. Se o sistema é grande, o escopo é a parte que guarda dado de cliente ou mexe com dinheiro, e o resto aparece no diagrama de contexto como vizinho.

## Passo a passo

### escopo

**Faça:** meia página, no topo de `docs/arquitetura.md`.

1. O sistema em duas frases, sem tecnologia: para quem é, e o que a pessoa consegue fazer.
2. Caminho (a) ou (b).
3. Dentro e fora do escopo, com o motivo de cada coisa que ficou fora.
4. Os leitores: quem vai decidir algo lendo isto, e o quê.
5. O volume de hoje e o de daqui a um ano: clientes, usuários no pico, mensagens de IA por dia.

Depois, crie os títulos do documento e cole o que já existe no caderno:

| Parte do documento | O que já está no caderno |
|---|---|
| metas, restrições, qualidade | `01-requisitos.md` |
| contexto, partes, implantação | `c4.md` |
| domínio, módulos e glossário | `02-acoplamento.md`, `03-dominio.md` |
| comunicação e contratos | `04-comunicacao.md`, `04b-contratos.md` |
| dados | `05-dados.md`, `05b-particao.md` |
| isolamento, autorização, contas | `06-tenancy.md`, `06b-autorizacao.md`, `07-plano-de-controle.md` |
| dado sensível | `07b-dados-sensiveis.md` |
| IA e agentes | `08-ia.md`, `09-agente.md` |
| decisões | `adr/` |
| riscos, evolução, testes | `10-revisao.md`, `11-evolucao.md`, `12-testes.md` |

**Esperado:** o esqueleto com metade das partes já começadas. **Se o caderno fala do Agendê, e não do sistema dele,** use como modelo de formato e refaça o conteúdo; copiar a resposta do Agendê é o erro mais fácil deste projeto.

### requisitos

**Faça:** de quatro a seis características, em ordem de importância (1.3). Cada uma com meta, valor de hoje e como se mede. Três são obrigatórias: disponibilidade, recuperação (RPO, quanto dado se aceita perder, e RTO, em quanto tempo se volta) e custo por cliente.

```
Característica   Meta                                     Hoje                      Como se mede
agendar rápido   95% das marcações em até 800 ms          1,1 s (medido, 12/01)     tempo no servidor, 7 dias
recuperação      perder até 1 h, voltar em até 4 h        perde até 24 h; volta: ?  restauração ensaiada
custo            até 8% da mensalidade em IA, por cliente  6% (estimado)            tokens por cliente x preço
```

Escreva também as restrições (prazo, orçamento, lei, o que o cliente já usa) e o que **não** é meta.

**Esperado:** ao menos uma meta que o sistema não cumpre hoje. **Se todas estão cumpridas,** elas foram escritas olhando para o sistema, e não para o cliente. Pergunte de onde veio cada número: quem reclama se ele não for cumprido?

### desenho

**Faça:** nesta ordem, porque cada item confere o anterior.

1. **C4 contexto e contêiner** (1.4), com protocolo em cada seta.
2. **Implantação:** onde cada parte roda, em que conta e em que região.
3. **Dados** (4.1): as entidades principais, a dona de cada uma e o caminho de acesso que mais roda.
4. **Isolamento entre clientes** (6.1), camada por camada:

```
Camada               Como separa                        Quem confere
banco                clinica_id e RLS                   guardião e teste com dois clientes
worker               filtro obrigatório, sem RLS        teste com dois clientes no worker
cache                clinica_id na chave                revisão de PR
arquivos             pasta por clínica e policy         teste com dois clientes
busca da IA          filtro antes da busca              eval com pergunta de outro cliente
fila, logs e rastro  clinica_id no trabalho e no log    ninguém ainda: risco R4
```

5. **Inventário de dado pessoal** (6.5): o que é, se é sensível, onde fica, para onde vai, quando some.
6. **Fronteiras de confiança** (6.4), desenhadas no C4.
7. **IA** (7.1 a 7.7), se houver: o que entra no contexto, que ferramentas ela tem, o que ela nunca faz sozinha, como se avalia e quanto custa.

**Esperado:** a tabela do item 4 sem linha em branco; "ninguém ainda" é resposta, e vai para os riscos. **No caminho (b),** confira o desenho com o código e as contas: todo endereço externo e toda variável de ambiente aponta para uma caixa do diagrama? O que sobrar é uma dependência que ninguém lembrava. **Se o fornecedor de LLM não está no inventário,** ele esqueceu para onde vai o texto do paciente.

### decisoes

**Faça:** ao menos cinco ADRs (1.4). Escolha pelas decisões caras de desfazer (1.2), e não pelas interessantes. Boas candidatas: como separar clientes; um sistema ou vários (2.4); o que vai para a fila; onde mora o dado e em que região; qual modelo, e o que acontece se ele sair do ar.

Cada um tem contexto, alternativas de verdade, decisão, o que se ganha, **o que se perde** e o sinal que faria rever. O teste da alternativa: alguém sensato a escolheria? "Não fazer nada" quase sempre merece estar ali.

**Esperado:** em cada ADR, uma consequência ruim que ele preferia não escrever. **No caminho (b),** decisão antiga se registra com data de hoje e a frase "recuperada do código; motivo confirmado com fulano", ou "motivo desconhecido". Inventar o porquê é pior que deixar em branco.

### riscos-recuperacao-e-evolucao

**Faça:** cinco peças curtas.

**1. Modos de falha** (5.1 a 5.3). Uma linha por dependência, e cada falha aponta para um mecanismo que existe, ou para um risco:

```
Se falhar            O usuário vê                       Mecanismo                         Existe?
LLM fora do ar       "vou confirmar com a clínica"      prazo de 8 s, disjuntor, recado   sim
WhatsApp fora        nada; a mensagem atrasa            fila com nova tentativa           sim
banco                página de aviso                    restaurar o backup                risco R2
```

**2. Recuperação, com a restauração testada** (5.7). Restaure num lugar separado, nunca por cima de produção, e cronometre até "conferi que os dados estão certos". O relógio começa quando o sistema parou, e não quando alguém clicou em restaurar: some o tempo que vocês levam para perceber e decidir. Escreva o RPO e o RTO medidos ao lado dos prometidos.

- *Supabase em plano pago:* o painel restaura um backup num projeto novo, que é cobrado enquanto existir. Antes, veja o que o banco dispara sozinho: tarefas agendadas (`pg_cron`) e chamadas para fora (`pg_net`) começam a rodar na cópia assim que ela sobe, e podem escrever para cliente de verdade. Se houver, não use esse caminho: faça a restauração lógica, a partir de um dump, e tire as tarefas antes. A cópia tem dado real: mesmo cuidado de acesso, e apague no fim.
- *Plano gratuito:* não há backup automático do provedor para restaurar. Isso é um risco alto, com dono e data. A primeira ação é um dump periódico, guardado fora do projeto.
- *Arquivos enviados pelos clientes* não vêm no backup do banco. Diga onde está a cópia deles.
- *Fez só a teoria, ou o sistema ainda não existe:* o laboratório da 5.7 pode ser feito agora, na oficina (`kit.mjs preparar 5.7`), e ensina o procedimento. O tempo de lá não é o do sistema dele. No documento, a linha fica "restauração **não testada**", com RTO estimado, dono e data do ensaio, e entra nos riscos altos.

**3. Observabilidade** (5.5): os três ou quatro sinais que avisam antes do cliente, e quem recebe.

**4. Guardiões e testes** (9.1, 9.3): que regras o CI impede de quebrar e em que camada cada regra cara se prova. Marque os que já rodam e os planejados.

**5. Dívidas e evolução** (9.1): até cinco dívidas, com juro e sinal; e o que muda com dez vezes mais clientes. No caminho (b), aqui entra o plano de 30, 60 e 90 dias: primeiro o que evita perda, depois o que destrava o time, por último o resto.

**Esperado:** a coluna "Existe?" com pelo menos um "risco". **Se tudo está "sim",** escolha uma linha e pergunte quando foi a última vez que aquilo aconteceu de verdade ou em ensaio.

### entrega-e-apresentacao

**Faça:**

1. **Mini revisão Well-Architected** (9.2), sobre o documento pronto: duas perguntas por pilar, e duas de uma lente de IA, se houver.
2. **Revisão adversarial, num chat limpo.** Abra outra conversa, sem o histórico, com acesso só ao documento e aos ADRs, e cole:

```
Você vai revisar este documento de arquitetura como alguém que terá de operar o sistema.
Não elogie e não reescreva. Procure: partes que se contradizem; meta sem medida; falha sem
mecanismo; lugar onde o dado de um cliente pode chegar a outro; dado sensível sem destino;
promessa sem prova. Para cada achado: o trecho exato, o que acontece se der errado, quem
perde. Separe risco de preferência. Se não souber, pergunte em vez de supor.
```

   Ele julga cada achado: aceito e corrigido, aceito como risco, ou recusado com motivo. Uma pessoa do ofício vale mais que o chat; se houver uma, peça a ela.

3. **Matriz de entrega:** o que o cliente precisa para não depender dele.

```
Item                  Dono da conta    Quem tem acesso     Onde está escrito
domínio e DNS         cliente          cliente, Rafa       runbook, item 1
banco e backups       cliente          Rafa                runbook, item 3
chave do LLM          Agendê           só o servidor       contrato: custo por conta nossa
ambientes             teste, produção                      documento, implantação
atendimento           dias úteis, 9h às 18h; parada total em até 2 h     contrato
```

4. **A página para o cliente,** uma só, sem sigla: o que o sistema faz, o que prometemos com número, onde ficam os dados e quem os vê, o que acontece se algo parar, o que ainda é risco e quando resolvemos, o que custa. Um trecho no tom certo:

> Se o banco de dados for perdido, voltamos em até 4 horas, com perda de no máximo 1 hora de marcações. Ensaiamos isso em 12 de janeiro e levou 2 horas e 40 minutos.

**Esperado:** alguém que não é da área lê a página e consegue dizer, sem ajuda, o que foi prometido e qual é o maior risco. **Se a página promete algo que o documento chama de risco,** corrija a página.

## Marcos

`node .claude/scripts/trilha.js milestone P9 <id>`:

- `escopo`: sistema, caminho (a) ou (b), dentro e fora, leitores e volume escritos, e o esqueleto do documento criado. *Previsão, antes de seguir:* que parte ele aposta que está mais fraca? Anote; a revisão do fim volta a ela.
- `requisitos`: de quatro a seis características em ordem, cada uma com meta, valor de hoje e medida, marcada como medida ou estimada. Caça meta sem dono e "alta disponibilidade" sem número.
- `desenho`: C4 em três vistas, dados, isolamento em todas as camadas, inventário de dado pessoal, fronteiras e IA. *Aplicação:* siga o áudio de um paciente do celular até ser apagado; em que passo o desenho dele fica mudo?
- `decisoes`: ao menos cinco ADRs com alternativas reais, consequência ruim e sinal para rever. Pergunte qual deles ele mudaria primeiro se o cliente dobrasse de tamanho. Caça a alternativa de palha, posta só para perder.
- `riscos-recuperacao-e-evolucao`: falhas com mecanismo, restauração medida ou declarada não testada com data, sinais, guardiões, testes e dívidas. *Conceito:* por que o tempo de volta não começa em "cliquei em restaurar"? O que ele deixou de contar?
- `entrega-e-apresentacao`: revisão feita e respondida achado por achado, matriz de entrega e a página do cliente lida por alguém de fora. Peça a explicação do sistema em três minutos, para a dona da clínica, sem abrir o documento.

## Está pronto quando

Ele mesmo confere cada item; você pede para ver o trecho e, se faltar, diz o que falta, sem nota.

- Cada característica priorizada tem uma medida, e está claro o que foi medido e o que é estimativa.
- Cada ADR tem alternativas e ao menos uma consequência ruim.
- Cada falha listada aponta um mecanismo que existe, ou um risco com dono e data.
- A restauração foi testada e medida. Sem isso, o documento e a página do cliente dizem "não testada", com a data do ensaio, e o projeto fecha **com essa pendência escrita**.
- O isolamento entre clientes aparece em todas as camadas por onde o dado passa, inclusive cache, fila, log e IA.
- Todo dado sensível tem classificação, destino e prazo para sumir.
- A página para o cliente se sustenta sozinha.

## No fim

Pergunte três coisas, uma de cada vez: que contradição entre duas partes ele só viu ao juntar; qual ADR ele escreveria diferente do que teria escrito no começo da trilha; e que mudança no sistema faria este documento mentir primeiro. Essa última vai como gatilho no modelo de PR (9.2).

Se ele quer mostrar o documento num portfólio, lembre: com autorização do dono, sem nome de cliente, e sem os riscos ainda abertos.

Feche com `node .claude/scripts/trilha.js concluir P9`.

Esta é a última unidade: fim da trilha de Arquitetura. O que fica com ele é o documento, a pasta de decisões e o hábito de perguntar, diante de qualquer desenho: o que se perde, quem confere, e o que nos faria mudar de ideia?

Próxima: (fim da trilha).
