---
name: aula-8-5
description: Aula 8.5 da trilha de Arquitetura, Caso, sistema herdado de cliente. O aluno recupera a arquitetura de verdade do código, do banco e do Git, acha onde dói pelo histórico, monta a tabela de riscos por pilar, severidade e esforço e entrega um plano de 30, 60 e 90 dias que diz também o que não será mexido. Com laboratório num repositório herdado. Carregue apenas quando o estado indicar esta aula.
user-invocable: false
---

# Aula 8.5: Caso: sistema herdado de cliente, avaliar e sanear

**Goal:** o aluno recebe um sistema que não fez, descobre como ele é de verdade, separa o que ameaça o negócio do que é só feio e entrega um plano em que vazamento entre clientes e perda de dado vêm primeiro, com prova de cada conserto.

Contexto para discorrer, do seu jeito: abra com o telefonema. Nara é dona do Prontinho, um sistema de agenda, lembrete e resumo por IA que atende três clínicas. Quem fez foi o Caio, com um agente e ajuda avulsa de duas pessoas, em oito meses. O Caio saiu. "Funciona. Só está lento de manhã. Dá para pôr mais uma funcionalidade até o fim do mês?" O Rafa abre o repositório, vê um arquivo de 39 linhas cheio de `if` com número de clínica e sente vontade de reescrever tudo.

As duas reações são ruins: fazer logo a funcionalidade e reescrever. A aula ensina a terceira, que é uma avaliação de poucos dias, com começo e fim. Se ele fez a Codebase 3.1, já sabe arrumar um módulo sem quebrar: foto do comportamento antes, commits separados, por que não recomeçar do zero. Aqui a escala é outra, o sistema inteiro, e há um cliente esperando resposta. É o fecho do módulo: quase todo defeito que aparece já teve a sua aula. O laboratório é o próprio Prontinho.

## Antes de começar

- **Diagrama de contêineres** (1.4): as partes que rodam e as setas entre elas.
- **RLS e barreira do banco** (6.1): a regra que o próprio Postgres aplica sobre quem vê cada linha.
- **RPO e restauração** (5.7): quanto se aceita perder; e backup só existe depois que alguém o voltou.
- **Opções e página para o cliente** (8.1): quem decide é a Nara, com custo, prazo e risco na mão.

## Como explicar

### recuperar-a-arquitetura

**Comece por:** o README do Prontinho, que diz: "as telas falam só com a nossa API", "todas as tabelas têm RLS", "backup automático toda semana", "a IA responde na hora". Pergunte: "em qual dessas quatro frases você confia?".

**A ideia:** documento conta a intenção de alguém num dia. O sistema é o que está rodando. **Recuperar a arquitetura** é fazer o caminho de volta, da realidade ao desenho, por quatro fontes que não têm opinião: o código, o banco, o histórico do Git e as contas nos provedores.

O agente de código é ótimo nisso, com uma condição: ele **lê e cita**, e você confere. Peça sempre arquivo e linha, e peça também o que ele não conseguiu confirmar.

**Mostre:** o que perguntar, e o que o Prontinho respondeu.

| Pergunta | Onde olhar | Achado |
|---|---|---|
| Quem importa quem? | `import` de cada arquivo | tudo passa por `banco.mjs` |
| Quem escreve em cada tabela? | `insert` e `update` no código | `pacientes` é escrita **pela tela** |
| Quem chega ao banco sem passar pela API? | endereços dentro das telas | o painel, direto |
| O que o banco protege sozinho? | o próprio banco | uma tabela sem RLS |
| Que segredos já existiram? | arquivos apagados no Git | um `.env`, removido em março |
| Que contas existem, e em nome de quem? | faturas e painéis | pergunte à Nara |

E o banco, perguntado direto (quatro das seis tabelas):

```
tabela       linhas  RLS   políticas  grant de leitura p/ anon
consultas    7       sim   1          sim
creditos     3       sim   1          sim
pacientes    7       não   0          sim
pagamentos   4       sim   0          sim
```

Peça que ele leia a linha de `pacientes` em voz alta. Qualquer um com a chave pública, que está na tela, lê e altera todos os pacientes de todas as clínicas. E `pagamentos`, com RLS e nenhuma política? Está fechada para a tela; só a API entra. Falta de política fecha; falta de RLS abre.

O desenho verdadeiro cabe em cinco linhas:

```
navegador ──► app ──► banco (usuário que ignora RLS)
    └───────────────► API de dados ──► banco: pacientes        ← não está no README
provedor de pagamento ──► app
app ──► API do modelo   (e espera, com a tela parada)
backup: um arquivo de 20/03, feito à mão                       ← o README diz "toda semana"
```

**Onde confunde:** apagar um segredo do repositório parece resolver. Ele continua no histórico, para quem clonar. Chave que passou por ali se **troca** no provedor.

**Se ele travar:** a casa comprada de um desconhecido. A planta ajuda. Mas antes de furar a parede, você procura onde o cano passa de verdade.

**Para ir mais fundo:** em Supabase, até 2026, toda tabela criada em `public` já nascia visível na API de dados, e só a RLS a protegia. Projetos criados desde 30/05/2026 não expõem mais tabela nova por padrão, e desde 30/10/2026 isso vale para os antigos também. Só que a mudança não alcança tabela que **já existia**. Num sistema herdado, é justamente o caso. Confira no projeto, e não na data.

### hotspots

**Comece por:** a previsão do marco. "Dois arquivos feios. Um muda toda quinzena, o outro nunca mudou. Qual você arruma?"

**A ideia:** feiura não custa nada enquanto ninguém precisa mexer. Um **hotspot** é o arquivo complicado **e** que muda muito: é ali que cada pedido demora e que o próximo defeito nasce. O Git já tem a informação, porque guarda o que mudou em cada commit. Basta contar as mudanças e cruzar com o tamanho, uma medida grosseira de complexidade que funciona bem para escolher por onde olhar.

A segunda leitura é a mais reveladora: que arquivos mudam **no mesmo commit**? Isso é **acoplamento de mudança**. Nenhum `import` o mostra.

**Mostre:** a saída no Prontinho.

```
22 commits

mudanças  linhas  produto  arquivo
14        39      546      src/lembretes.mjs
4         44      176      app.mjs
7         9       63       src/textos.mjs

Mudam juntos (vezes juntos, e quanto isso é das mudanças do que muda menos)
7    100%  src/lembretes.mjs + src/textos.mjs
```

O número aponta; quem explica são os títulos dos commits. "Texto formal para a Vila Nova", "Espaço Movimento pediu um texto curto", "Vila Nova quer o nome completo". O arquivo muda porque **cada clínica nova pede um `if`**. O conserto não é deixá-lo bonito. É tirar dali o que é de cada cliente e pôr numa tabela de configuração (6.1).

Enquanto isso, `src/datas.mjs` tem funções chamadas `f`, `h` e `s`, e mudou uma vez, no dia em que nasceu. Está certo e ninguém mexe. Vai para a lista do que não tocar.

**Onde confunde:** tratar o primeiro da lista como o mais urgente. Hotspot diz onde o trabalho **custa caro**. O pior risco do Prontinho está em `pacientes`, uma migration que nunca mais mudou. As duas listas se completam.

**Se ele travar:** a rua com mais acidentes não é a mais esburacada. É a esburacada em que passa muito carro.

**Para ir mais fundo:** o **code-maat**, de Adam Tornhill, faz essa conta em repositório grande e pede Java. Sem instalar nada, `git log --format= --name-only | sort | uniq -c | sort -rn | head` (no Git Bash) já mostra os que mais mudam. Descarte o que engana: arquivo gerado, `package-lock.json`, o commit que formatou tudo.

### tabela-de-riscos

**Comece por:** "você achou nove problemas. A Nara tem dinheiro para três. Como ela escolhe?".

**A ideia:** a lista vira decisão quando cada linha diz a mesma coisa: **o que acontece e com quem**, em que pilar, quão grave, quanto trabalho. O pilar (segurança, confiabilidade, custo, desempenho, operação) serve para conferir se você não olhou só para o que gosta. A severidade sai de duas perguntas. Quem perde, um cliente ou todos? E dá para desfazer? Dado que vazou não volta. Dado apagado sem cópia, também não. Tela lenta, amanhã melhora.

Os defeitos têm nome, porque se repetem. O catálogo de antipadrões da Azure e as aulas desta trilha servem de lista de conferência.

**Mostre:** a primeira linha pronta. As outras são dele: dê o achado e peça risco, pilar e severidade.

| Risco (o que acontece, com quem) | Onde | Pilar | Sev. | Esf. | Prazo |
|---|---|---|---|---|---|
| Qualquer pessoa com a chave que está na tela lê e altera pacientes de todas as clínicas | tabela `pacientes`, `painel.js` | segurança | alta | P | 30 |

Os outros cinco achados, para ele classificar:

1. O único backup é um arquivo de março. Restaurado num banco vazio, ele não tem `pacientes`, `creditos`, `pagamentos` nem `resumos`.
2. O saldo é lido, diminuído no JavaScript e gravado. Com 5 créditos e 20 pedidos ao mesmo tempo, os 20 passaram.
3. O mesmo aviso de pagamento, entregue 8 vezes, somou 80 créditos por uma compra de 10.
4. O resumo por IA segura a tela até o modelo terminar, uns 40 segundos.
5. Cada pedido abre uma conexão nova com o banco: 20 pedidos, 20 conexões.

Referência, para depois: 1 é confiabilidade, **alta**, esforço P. 2 e 3 são confiabilidade (e custo), alta, P, porque é dinheiro, e o 3 já aconteceu com um cliente. 4 é desempenho, média, M. 5 é desempenho, média, P. E olhe o que explica o "lento de manhã" da Nara: 4 e 5 juntos, com todo mundo chegando às oito. Cada resumo segura uma conexão aberta pelos 40 segundos, e o banco tem um limite delas. Por isso o 4 se conserta antes do 5, ou junto: com um pool de dez conexões (5.4), dez resumos ao mesmo tempo parariam a agenda. O sintoma que ela trouxe é real. Só não é o pior problema da casa.

Todo número dessa lista foi **medido**. "Acho que tem uma corrida" abre discussão; "20 aceitos com 5 créditos" encerra.

**Onde confunde:** tudo alta. Se seis de seis são altas, você devolveu a escolha à Nara sem ajuda. Force uma ordem: se só um pudesse ser consertado hoje, qual?

**Se ele travar:** imagine a ligação que a Nara recebe em cada caso. "A clínica do lado está vendo os meus pacientes" e "está demorando" não são a mesma ligação.

**Para ir mais fundo:** a tabela não é julgamento do Caio. O guia da AWS define a revisão de arquitetura como uma conversa construtiva sobre decisões, e não como auditoria. Escreva "o saldo aceita dois gastos ao mesmo tempo", e não "código amador". Muitas dessas decisões ninguém tomou: vieram prontas do gerador, e ninguém perguntou.

### plano-30-60-90

**Comece por:** "a Nara quer a funcionalidade até o fim do mês. O que você responde?".

**A ideia:** o **plano 30/60/90** diz o que muda no primeiro, no segundo e no terceiro mês, e a ordem segue o estrago. Primeiro o que não se desfaz: vazamento entre clientes e perda de dado. Depois o que dói todo dia. Por último o que encarece cada mudança. E uma quarta seção, que quase ninguém escreve: **o que não vamos mexer, e por quê**.

**Mostre:**

```
30 dias   Fechar pacientes no banco. Recuperação do banco ligada, com um teste de volta feito.
          Crédito e aviso de pagamento seguros. Trocar a chave que passou pelo Git.
60 dias   Resumo por IA sem segurar a tela. Conexões reaproveitadas. (A manhã melhora aqui.)
90 dias   Regra de cada clínica sai do código e vira configuração, uma clínica por vez.
Não mexer datas.mjs: feio, certo, sem pedido. O painel: some quando a tela nova existir.
```

A resposta à Nara: "dá, se ela não passar por crédito nem por paciente antes do dia 15; ou entra no dia 31 sem essa ressalva". São opções (8.1), e ela escolhe.

Dois cuidados na execução. **Migration que já rodou não se edita**; cria-se outra. E o dado antigo é sujo: pôr `unique (evento_id)` em `pagamentos` falha no Prontinho, porque já há aviso repetido lá dentro. O erro é um achado: uma clínica recebeu crédito a mais em outubro. Apagar a linha some com a prova. Uma tabela nova de avisos recebidos resolve daqui para a frente, e o passado vira conversa com a Nara.

O item de 90 dias é maior, e não se faz de uma vez. No **strangler fig** (2.4), o novo cresce em volta do antigo: um ponto decide, por clínica, qual dos dois monta o lembrete. Os dois rodam lado a lado, comparam-se os textos, e uma clínica passa para o novo. Depois outra. No fim, apaga-se o velho **e** o desvio. Esse desvio é uma **arquitetura de transição**: peça feita para ser jogada fora, com data. Se o antigo fala uma língua estranha, uma camada de tradução (2.2) impede que ela contamine o novo.

Fatie por **resultado**, "a Girassol inteira no novo", e não por camada, "primeiro todo o banco". Camada pronta não serve a ninguém, e o projeto para no meio com dois sistemas.

**Onde confunde:** prometer que o novo fará **tudo** o que o velho faz. Parte disso ninguém usa mais. Pergunte antes de copiar.

**Se ele travar:** pronto-socorro. Primeiro o que mata, depois o que dói, depois o que incomoda. E ninguém opera uma pinta só porque é feia.

**Para ir mais fundo:** strangler fig pede um ponto por onde todo pedido passe. Sem ele, ou num sistema pequeno que se troca em uma semana, trocar direto é mais simples. Sobre dívida, o quadrante de Fowler ajuda a conversa: ela pode ser prudente ou imprudente, e assumida ou por descuido. O plano existe para que, daqui em diante, toda dívida seja assumida.

### Agora, depois, exagero

| Agora, de 1 a 5 pessoas | Quando crescer | Exagero |
|---|---|---|
| três dias de avaliação, uma tabela, uma página com o plano, dois consertos com prova | revisão por trimestre; hotspots no CI; donos por parte do sistema | seis meses de "fundação" sem entregar nada; reescrita total |

**Sinal para mudar o plano:** um risco alto novo aparece (aparece quase sempre na segunda semana); o cliente muda a prioridade; um conserto de esforço P já passou de uma semana.

## Marcos

`node .claude/scripts/trilha.js milestone 8.5 <id>`:

- `recuperar-a-arquitetura`: ele desenha o que roda, e não o que o README diz, com quem escreve em cada tabela, os caminhos que fogem da API, segredos e contas. *Conceito:* uma tabela com RLS e nenhuma política, e outra sem RLS: qual delas vaza, e por quê? Caça quem confia no README e quem acha que apagar o `.env` resolveu.
- `hotspots`: ele cruza mudança com tamanho, lê os títulos dos commits e diz por que o arquivo muda. *Previsão, antes da explicação:* de dois arquivos feios, um com 14 mudanças e outro com uma, qual entra no plano, e em que seção vai o outro? Caça quem ordena por feiura.
- `tabela-de-riscos`: ele classifica por pilar, severidade e esforço, e justifica a severidade por quem perde e se dá para desfazer. Caça a tabela em que tudo é alta e a linha sem evidência.
- `plano-30-60-90`: ele põe vazamento e perda de dado nos primeiros 30 dias, fatia o resto por resultado e escreve o que não mexer. *Aplicação:* a Nara aceita tudo, menos o backup: "nunca precisou". O que você responde, em duas frases, e o que registra se ela mantiver o não? Caça a reescrita disfarçada de plano.

## Caso real

**Lovable, CVE-2025-48757**, publicado em 29 de maio de 2025 (1.1). A Lovable gera aplicativos inteiros a partir de conversa, com a tela falando direto com o Supabase. O pesquisador Matt Palmer mostrou que muitos dos projetos gerados tinham RLS ausente ou insuficiente, e que dava para ler dado pessoal, chave de API e informação financeira de aplicativos de verdade. Conte depois de `recuperar-a-arquitetura`: é a linha de `pacientes`. Ninguém escolheu deixar aberto. A decisão existia, "quem protege esta tabela?", e ninguém a viu passar. É por isso que a primeira pergunta num sistema feito por IA não é "o código é bom?", e sim "que decisões ninguém tomou?".

## Laboratório

Opcional, uns 45 minutos, no computador. Na pasta `oficina-arquitetura`: `node ../arquitetura/oficina-kit/kit.mjs preparar 8.5`, e siga o `LEIA.md` de `labs/8.5`. O Prontinho inteiro está lá, com oito meses de Git. Não precisa de conta em lugar nenhum: banco, login e modelo de IA são de mentira, na máquina dele. Se ele já sabe que vai fazer, proponha os passos 1 a 3 **antes** de `hotspots` e `tabela-de-riscos`: a aula mostra os números, e a previsão só vale para quem ainda não os viu.

1. Marcar as promessas do README e conferir com `olhar-banco.mjs` e com o Claude da oficina em modo de leitura. *Esperado:* seis tabelas, uma sem RLS, e um caminho até o banco que não passa pela API.
2. Prever o arquivo que mais mudou e rodar `mexidas.mjs`. *Esperado:* a saída do marco `hotspots`.
3. Escrever as suspeitas **antes** de medir. Depois `restaurar.mjs` (quatro tabelas não existem no backup) e `experimentar.mjs`. *Esperado:* 7 pacientes de 3 clínicas com o login de uma; 20 pedidos aceitos com 5 créditos; 80 créditos por uma compra de 10; 4 segundos de espera; 20 conexões.
4. Preencher `caderno/casos/herdado.md`: a tabela, o plano, o que não mexer e três decisões.
5. Dois consertos: `pacientes`, obrigatório, e outro à escolha. *Esperado:* `experimentar.mjs` mostra 3 pacientes de 1 clínica, e o painel continua funcionando.

O backup entra no plano e não se conserta aqui: em produção, seria um plano com cópia automática, uma cópia fora daquela conta e uma volta ensaiada.

Se o painel ficar vazio, a RLS foi ligada sem política. Se a migration falhar com linha repetida, é o achado de que o plano fala. Se ele quiser consertar pela tela, pergunte quem mais consegue chamar aquele endereço. No fim, `conferir 8.5`, que usa o sistema por fora e leva até um minuto.

**Ele traz:** o antes e o depois dos dois consertos, e o `herdado.md`. Leia a tabela com ele e faça você as três perguntas da Nara, para ele responder no arquivo: "por que não a minha funcionalidade primeiro?"; "o que acontece se eu não fizer nada?"; "como eu sei que consertou?".

**Passa se:** pelo menos cinco dos seis defeitos estão na tabela com pilar, severidade e esforço; vazamento e perda de dado estão nos primeiros 30 dias; cada decisão diz o que recusou e o que piora; e o plano diz o que não será mexido.

## Para fixar

No fim, ele deveria conseguir dizer, sem olhar:

- O README é a intenção; o código, o banco e o Git são o sistema.
- Eu arrumo o que é complicado e muda, e deixo em paz o feio que ninguém toca.
- A severidade vem de quem perde e de dar ou não para desfazer.
- Primeiro vazamento e perda de dado; depois o que dói; por último o que encarece.
- No meu sistema mais antigo, a decisão que ninguém tomou foi ___.

Próxima: 9.1, Arquitetura evolutiva: fitness functions, entrega progressiva e dívida. Gancho: você limpou o Prontinho. Daqui a seis meses, com três pessoas e dois agentes escrevendo nele, o que impede uma nova tabela sem RLS de aparecer?
