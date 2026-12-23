---
name: aula-4-4
description: Aula 4.4, Particionamento e os limites do Postgres único. O aluno sabe tudo o que vem antes de dividir um banco, escolhe a chave de partição de um SaaS desde o primeiro dia, reconhece o cliente que desequilibra a divisão e escreve, com números, quando o assunto passa a existir. Carregue apenas quando o estado indicar esta aula.
user-invocable: false
---

# Aula 4.4: Particionamento e os limites do Postgres único

**Goal:** o aluno põe a futura chave de partição em toda tabela, sabe o que essa chave deixa barato e o que deixa caro, conhece a escada inteira antes de dividir o banco, e tem três gatilhos numéricos escritos, para nunca mais discutir o assunto por sensação.

Contexto para discorrer, do seu jeito: a Bem Viver assinou, com 40 clínicas. Na reunião, alguém pergunta: "e se vierem dez redes dessas? O banco aguenta? Não seria melhor já nascer distribuído?". O agente, animado, propõe um banco por região, com roteador e tudo. Rafa fica com medo de dizer não.

Há duas maneiras de errar aqui. Uma é construir hoje, com duas pessoas, o que o Figma construiu com um time inteiro e anos de trabalho. A outra é não fazer nada, e descobrir em 2029 que as tabelas não dizem de que cliente é cada linha. A saída cabe numa coluna e em três números. A parte trabalhosa desta aula é saber **não** fazer, com argumento.

## Antes de começar

- **Índice** e **páginas lidas** (4.1): boa parte do "o banco não aguenta" é um índice que falta.
- **Réplica** (4.3): divide leitura. Não divide gravação, porque cada réplica repete todas.
- **Tenant:** o cliente do SaaS, com os dados dele separados dos outros. No Agendê, a clínica ou a rede. A 6.1 aprofunda.
- **Vacuum:** a faxina do Postgres, que recolhe as versões velhas das linhas (4.2). Em tabela gigante, ela demora, e isso vira um limite.

## Como explicar

### antes-de-particionar

**Comece por:** a previsão do marco, a do banco em 80%. Depois: "com o que já temos, quantas vezes dá para crescer sem mudar o desenho?". Quase todo mundo chuta baixo.

**A ideia:** dividir o banco é o último degrau de uma escada, e cada degrau antes dele custa muito menos.

| Degrau | Resolve | Custa |
|---|---|---|
| 1. Índice certo, consulta arrumada | quase toda lentidão do começo | uma tarde |
| 2. Tirar do banco o que não é dele: arquivos, logs, eventos antigos | tamanho | dias |
| 3. **Máquina maior** | processador, memória, conexões | dinheiro, e uma parada curta |
| 4. Relatório em outro lugar: de madrugada, ou numa réplica | a disputa com a recepção | dias |
| 5. Réplica para listas (4.3) | leitura | cuidar do atraso |
| 6. **Particionar a tabela dentro do mesmo banco** | faxina, apagar o que é velho | semanas |
| 7. Tirar um grupo de tabelas para outro banco (*vertical*) | escrita de um assunto | meses, e o fim dos `join` entre eles |
| 8. **Dividir a mesma tabela por vários bancos** (*horizontal*, *sharding*) | escrita e tamanho sem teto | anos |

O degrau 3 é subestimado. Preços do Supabase em dezembro de 2026, só da máquina do banco:

```
Micro    1 GB de memória      60 conexões    ~US$    10 por mês
Large    8 GB                160             ~US$   110
2XL     32 GB                380             ~US$   410
16XL   256 GB                500             ~US$ 3.730
```

Da primeira à última linha há 256 vezes mais memória, e nenhuma linha de código muda. A troca costuma parar o banco por menos de dois minutos.

**Mostre:** o degrau 6, porque o nome confunde. **Particionar** é cortar uma tabela em pedaços; o Postgres faz isso sozinho, no mesmo servidor, e para o seu código continua sendo uma tabela só. (Não tem a ver com a partição de rede da 4.3, que é um cabo cortado.)

```sql
create table eventos (clinica_id int not null, quando timestamptz not null, tipo text)
  partition by range (quando);
create table eventos_2027_01 partition of eventos for values from ('2027-01-01') to ('2027-02-01');
```

Para que serve? Para jogar fora o que é velho. Com 500 mil linhas de um mês:

```
delete das 500 mil linhas    650 a 1.250 ms, e a tabela continua ocupando 25 MB
drop da partição                70 a 110 ms, e o espaço volta na hora
```

Com 500 mil linhas a diferença é pequena. Com 500 milhões, o `delete` leva por volta de mil vezes mais e deixa trabalho para a faxina; o `drop` quase não muda. A documentação do Postgres sugere pensar em partição quando a tabela passa da **memória do servidor**.

**Onde confunde:** "particionar deixa a consulta rápida". Só a consulta que diz de qual pedaço quer. As outras ficam um pouco piores, porque visitam todos.

**Se ele travar:** a loja está cheia. Antes de abrir filial: arrumar a prateleira, mandar o estoque morto embora, alugar um ponto maior.

**Para ir mais fundo:** há um limite duro que surpreende: cada tabela do Postgres vai até 32 TB. Quase ninguém chega lá. O que costuma parar antes é a faxina que não termina, e foi ela que empurrou o Notion. E um cuidado em produção: o `drop` de uma partição trava a tabela inteira por um instante. Solte o pedaço antes, com `alter table eventos detach partition eventos_2027_01 concurrently`, e apague depois.

### chave-e-hot-spot

**Comece por:** "tenho 4 bancos e 200 clínicas. Chega um agendamento. Para qual ele vai?". Deixe ele inventar a regra: ela é o assunto.

**A ideia:** a **chave de partição** é a coluna que decide onde a linha mora. Há dois jeitos de usá-la.

| | Por faixa | Por *hash* |
|---|---|---|
| Como | janeiro aqui, fevereiro ali | embaralha a chave e tira o resto da divisão |
| Bom para | apagar o velho, ler um período | espalhar por igual |
| Ruim em | **tudo que é novo cai no mesmo lugar** | ler um período: está em todos |

O pedaço que recebe trabalho demais é o **hot spot**. A chave errada cria um de propósito. Faça aqui a pergunta do marco.

**Mostre:** 200 mil agendamentos em 4 pedaços, por hash da clínica, com uma clínica bem maior que as outras:

```
pedaço 0     28.500
pedaço 1     25.500
pedaço 2    128.000     ← a clínica 77 mora aqui, com mais de 100 mil
pedaço 3     18.000
```

O hash espalha **chaves**, e não trabalho. Uma chave enorme continua inteira num lugar. Agora, duas consultas:

```
where clinica_id = 7 and inicio ...      abre 1 pedaço, pelo índice                0,2 ms
where cliente = 'c500'                   abre os 4, e lê 200 mil linhas           20   ms
```

Quando os pedaços são bancos em máquinas diferentes, a segunda pergunta vai a todos, espera o mais lento e junta as respostas. Chama-se *scatter-gather*, e quanto mais bancos, pior ela fica.

Dois preços vêm com a chave, e o próprio Postgres avisa:

```
create unique index on agendamentos (cliente)
ERRO: unique constraint on partitioned table must include all partitioning columns
```

Não repetir no sistema **inteiro** deixa de ser algo que o banco garante. Não repetir **dentro da clínica** continua. O mesmo vale para a restrição de horários da 4.2, que passa a precisar de `clinica_id with =` na lista. Ali não se perde nada, porque o profissional é de uma clínica.

E o número de bancos vai mudar. Se a regra é "resto da divisão por 4", ir para 5 bancos muda de lugar **80%** das clínicas. O truque é dividir em duas etapas:

```
clínica → hash → um de 480 pedaços lógicos → tabela "pedaço → máquina" → 32 máquinas
```

O número de **shards lógicos** nunca muda. Para crescer, move-se um pedaço inteiro e troca-se uma linha na tabela. Isso é **rebalancear** sem recalcular nada. O 480 do Notion não é à toa: divide por 32, 40, 48, 60, 80, 96, 120.

**Onde confunde:** partição de tabela, réplica e shard. Réplica: os **mesmos** dados, várias vezes. Partição: dados **diferentes**, no mesmo servidor. Shard: dados diferentes, em servidores diferentes.

**Se ele travar:** fichário de consultório em ordem alfabética. A gaveta do S vive aberta e a do X, nunca. Por número sorteado de paciente, as gavetas enchem por igual, mas "todos os Souza" exige abrir todas.

**Para ir mais fundo:** o Postgres não divide entre servidores sozinho. Isso vem de extensão (Citus), de um intermediário que entende SQL e escolhe o banco, ou do seu próprio código.

### tenant-como-chave

**Comece por:** liste dez consultas do sistema dele e pergunte em quantas aparece "deste cliente". Num SaaS, quase todas.

**A ideia:** em software para empresas, a chave natural é o **tenant**. A clínica Aurora nunca consulta a agenda do Salão da Praça. Então tudo que é de um cliente mora junto, e a tela dele abre um pedaço só. O mesmo `clinica_id` ainda serve à regra de acesso no banco (Segurança 5.2), a cobrar por uso e a apagar um cliente que saiu.

O que fazer **hoje** cabe em uma frase: **a chave está em toda tabela, inclusive nas que dariam para descobrir por ligação.**

**Mostre:**

```sql
-- "dá para saber a clínica pela conversa": hoje dá. Num banco dividido, é uma viagem a mais por linha
create table mensagens (
  id           uuid not null default uuidv7(),
  clinica_id   int  not null,                               -- repetida de propósito
  conversa_id  uuid not null,
  texto        text not null,
  primary key (clinica_id, id),
  foreign key (clinica_id, conversa_id) references conversas (clinica_id, id)
);
```

A chave estrangeira de duas colunas impede a mentira: uma mensagem com a clínica A apontando para uma conversa da clínica B. Com o banco pequeno, isso custa quatro bytes por linha. Acrescentar a coluna depois custa preencher bilhões de linhas com o sistema no ar.

E quem é o tenant do Agendê: a **clínica** ou a **rede**? A pergunta vale a aula.

| A chave é... | Fica barato | Fica caro |
|---|---|---|
| a clínica | espalhar: as 40 da Bem Viver caem em lugares diferentes | o painel da rede visita vários pedaços |
| a rede (ou a clínica avulsa) | o painel da rede num lugar só | a Bem Viver vira a **baleia**, inteira num pedaço |

Não há resposta de livro. Ajuda perguntar o que acontece mais vezes: a recepção abrindo a agenda, mil vezes por dia, ou a diretora abrindo o painel, uma vez. Na dúvida, guarde as **duas** colunas, `rede_id` e `clinica_id`; a escolha fica para o dia em que existir dado para medir.

As consultas que atravessam tenants não somem: "receita de todas as clínicas", "este telefone é paciente de quem?". Cada uma precisa de um caminho próprio: um resumo gravado de madrugada (o modelo de leitura da 2.4), uma cópia no banco de análise, uma tabela pequena e global de "telefone → clínica".

**Onde confunde:** "um banco por cliente resolve". Resolve o isolamento e traz outro trabalho: 300 bancos para migrar a cada mudança de tabela. Pode ser certo para três clientes que exigem e pagam. A 6.1 decide isso.

**Se ele travar:** prédio de consultórios. Cada um com o arquivo na própria sala. Procurar um paciente "no prédio" obriga a bater em todas as portas, então a portaria mantém uma lista.

**Para ir mais fundo:** a baleia tem três tratamentos, do barato ao caro. Limitar o que ela gasta por minuto (5.6). Dar a ela um pedaço só dela: com shards lógicos, é mudar uma linha na tabela de endereços. Dividir a própria baleia por uma segunda coluna, e aceitar o painel mais caro.

### sair-do-banco-unico

**Comece por:** "quanto tempo leva, e o que o cliente ganha enquanto isso?". Anos, e nada visível. Por isso a decisão precisa de número.

**A ideia:** quando a escada acaba, a ordem é **vertical antes de horizontal**. Vertical é levar um assunto inteiro (as mensagens de WhatsApp) para outro banco. Perde-se o `join` e a transação entre os dois lados, e o resto fica igual. Se o código já tem fronteira de módulo (2.2 e 2.3), esse corte tem por onde passar. Horizontal é cortar o próprio assunto entre bancos, e mexe em tudo.

**Mostre:** o que deixa de vir de graça.

| Com um banco | Dividido |
|---|---|
| `join` entre quaisquer tabelas | só dentro do mesmo pedaço |
| transação de tudo com tudo (4.2) | só dentro do pedaço; fora dele, a 5.3 |
| `unique` e chave estrangeira globais | só com a chave junto |
| uma migration | 32, e algumas falham no meio |
| um backup, um ponto no tempo | vários, que não são do mesmo instante |

É uma troca de verdade: compra-se capacidade com as garantias que tornam um banco fácil de usar. Por isso o gatilho se escreve antes, com número e com folga, porque o projeto leva muitos meses:

```
Sinal                                hoje        olhar com atenção       começar o projeto
maior tabela                         4 GB        memória do servidor     metade do limite escolhido (250 GB)
gravações por segundo, no pico       30          50% do que medi         70%, já na maior máquina que aceito pagar
conexões ativas, no pico             12          60% do limite           80%, com o pooler já ligado
faxina da maior tabela               segundos    mais de 1 hora          não termina entre um dia e outro
```

Os números são exemplo; os dele saem do painel do banco dele e da estimativa da 1.3. O valor está em haver uma linha escrita que diz "ainda não".

**Onde confunde:** trocar de banco no lugar de dividir: "vamos para um que já é distribuído". Pode ser certo, e a conta é a mesma: ele também pede uma chave, também cobra caro pela consulta que atravessa, e ainda há a mudança. O problema da chave não some, muda de dono.

**Se ele travar:** peça para ele achar no painel do banco o tamanho da maior tabela e a data em que o projeto começou. Divida. Em quantos anos ela chega ao limite? A resposta costuma encerrar a reunião.

**Para ir mais fundo:** quando chegar a hora, o roteiro é o da mudança em passos (Codebase 2.5), em grande: gravar nos dois lados, copiar o histórico, comparar leituras em silêncio, virar, manter a volta possível. O Notion levou uns três dias só copiando o histórico, com uma máquina enorme dedicada a isso.

### Agora, depois, exagero

| Agora, de uma a cinco pessoas | Quando crescer | Exagero |
|---|---|---|
| `clinica_id` em toda tabela, na chave e nos índices | partição por mês em eventos e logs | sharding com 40 clientes |
| três gatilhos escritos | um assunto em outro banco | um banco por módulo, no dia um |
| máquina maior, quando medir | shards lógicos, com endereço em tabela | roteador próprio, escrito por duas pessoas |

## Marcos

`node .claude/scripts/trilha.js milestone 4.4 <id>`:

- `antes-de-particionar`: ele conta a escada e sabe em que degrau está. *Previsão, antes:* o banco está em 80% de processador, numa máquina pequena, e a maior tabela tem 6 GB. O que ele faz nesta semana, e o que **não** faz? Caça quem pula para o degrau 8.
- `chave-e-hot-spot`: ele escolhe entre faixa e hash e diz onde vai esquentar. *Conceito:* uma tabela de mensagens dividida por mês, em doze servidores. O que acontece às oito da manhã de uma segunda? (Um servidor trabalhando e onze olhando.) Caça quem acha que hash resolve a chave gigante, e quem confunde réplica com shard.
- `tenant-como-chave`: ele aponta a chave do sistema dele, a baleia possível e três consultas que atravessam. Caça tabela filha sem a chave, com o argumento "dá para descobrir".
- `sair-do-banco-unico`: ele diz o que deixa de vir de graça e lê o próprio gatilho. *Aplicação:* com o crescimento de hoje, em quantos anos a maior tabela dele chega ao limite escolhido? Caça gatilho sem número.

## Caso real

**Notion, 2021.** Um Postgres só, cinco anos de crescimento. A faxina começou a travar, e com ela o risco de o banco parar de aceitar gravação para se proteger. Dividiram por *workspace*, em **480 pedaços lógicos sobre 32 bancos**, com limites escritos: 500 GB por tabela, 10 TB por banco. A virada pediu cinco minutos de manutenção. A lição que eles mesmos deram foi dividir mais cedo; e uma dor evitável, a chave não estava preenchida em todas as linhas. Depois foram para 96 máquinas, sem parada: os pedaços só mudaram de endereço.

**Figma, 2024.** O banco cresceu quase 100 vezes desde 2020. Primeiro o vertical: uma dúzia de bancos por assunto, que comprou tempo. Depois o horizontal, sobre o próprio Postgres, com um intermediário escrito por eles. A **primeira** tabela levou uns nove meses. Eles não têm uma chave só, porque ali um arquivo pertence a uma pessoa e a uma organização; usam três.

Pergunte: por que o Notion conseguiu uma chave única e o Figma não? (No Notion tudo cabe num workspace. A forma do produto decidiu.) E no sistema dele, tudo cabe em quê?

## Fluência

No caderno, de 20 a 30 minutos, em cima do `05-dados.md`. Crie `caderno/05b-particao.md`:

1. **A chave**: qual é, e por que essa. Confira tabela por tabela do modelo da 4.1, e marque onde ela falta.
2. **Três consultas que atravessariam** os pedaços, cada uma com a alternativa: resumo, cópia ou tabela global.
3. **A baleia**: qual cliente seria, quantas vezes maior que o do meio, e o que você faria primeiro.
4. **Três gatilhos com número**: tamanho da maior tabela, gravações por segundo no pico, conexões no pico. Ao lado, o valor de hoje.

Se o sistema dele não tem clientes separados, a chave costuma ser a conta da pessoa. O agente da oficina pode listar as tabelas sem a coluna e medir os tamanhos.

**Passa se:** (1) a chave está em toda tabela do modelo da 4.1, ou a falta está anotada com motivo; (2) cada consulta que atravessa tem alternativa; (3) os três gatilhos têm número e o valor de hoje.

Registre com `fluencia 4.4 passou|nao-passou <tentativas>` e o motivo.

## Para fixar

No fim, ele deveria conseguir dizer, sem olhar:

- Dividir o banco é o oitavo degrau. Eu estou no degrau ___.
- A chave do cliente está em toda tabela, mesmo onde daria para descobrir. Hoje custa quase nada.
- Hash espalha chaves, e não trabalho: um cliente gigante continua num lugar só.
- Dividir compra capacidade com `join`, transação e unicidade global.
- Meu gatilho é um número, e hoje estou em ___% dele.

Próxima: 4.5, Cache: consistência, capacidade e degradação.
