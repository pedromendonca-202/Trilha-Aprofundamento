---
name: aula-13-3
description: Aula 13.3, Backup, recuperação e ransomware. O backup como alvo do atacante, a cópia fora da conta que a credencial de produção não apaga, a chave longe do backup, restaurar no ponto anterior ao comprometimento sem trazer a porta dos fundos de volta, e por que backup não resolve extorsão por vazamento. Carregue apenas quando o estado indicar esta aula.
user-invocable: false
---

# Aula 13.3: Backup, recuperação e ransomware

**Goal:** o aluno trata o backup como alvo: mantém uma cópia cifrada fora da conta e das credenciais de produção, que nem quem invade o app nem quem rouba a chave da nuvem apaga; restaura no ponto anterior à invasão, confere que a porta dos fundos não voltou junto, e sabe o que o backup não resolve.

Contexto para discorrer, do seu jeito: quase todo mundo pensa em backup contra acidente. O disco que morre, o `DROP` digitado na janela errada. Contra acidente, qualquer cópia serve, porque o acidente não tem vontade própria. Agora troque o acidente por uma pessoa. Ela quer que você pague, e você só paga se não tiver saída. Então, antes de aparecer, ela procura o seu backup.

Comece pela pergunta que resume a aula: **quem, hoje, consegue apagar ao mesmo tempo o banco e todas as cópias dele?** Se a resposta é "a minha conta do Supabase" ou "a chave de administrador da nuvem", ele tem uma cópia só, guardada em vários lugares. O fio: onde a cópia precisa morar, por quanto tempo, quem consegue lê-la, como voltar sem trazer o invasor junto, e o que nenhuma cópia conserta.

Sala e oficina; o laboratório leva cerca de uma hora e meia, fora do relógio, com o roteiro em `material.md`. RPO e RTO são da Arquitetura 5.7, e a regra 3-2-1 e o ensaio do sistema inteiro, da Infraestrutura 9.2: quem as fez passa rápido por `rpo-rto`. Fica para depois: apagar uma pessoa também dos backups (14.2).

## Antes de começar

- **Dump:** um arquivo com o banco escrito por extenso, a estrutura e as linhas. Quem tem o arquivo tem o banco, sem login e sem RLS.
- **Cifra e par de chaves** (3.1, 8.2): com uma senha só, quem cifra também abre. Com par de chaves, a pública só cifra e a privada só abre.
- **Trilha de auditoria** (13.1) e **prova antes da limpeza** (13.2): é com elas que se descobre a hora em que a invasão começou.

## Como explicar

### backup-como-alvo

**Comece por:** a pergunta de previsão do marco, a das vans. Deixe ele dar um número.

**A ideia:** existe uma regra conhecida, a 3-2-1: três cópias, em dois tipos de lugar, uma delas fora. Contra incêndio, "fora" quer dizer outra cidade. Contra ladrão, quer dizer outra coisa: **outra autoridade**. Outra conta, com outra senha e outro segundo fator, que a credencial roubada não alcança.

**Mostre:**

```
conta da nuvem  ← uma chave de administrador
 ├─ banco de produção
 ├─ backup em São Paulo
 ├─ backup na Virgínia
 └─ backup na Irlanda          roubou a chave: somem os quatro

conta do cofre  ← outra senha, outro MFA
 └─ cópia que só aceita acréscimo      a chave de cima não abre esta porta
```

Conte linhas com ele: quatro lugares na primeira conta, uma autoridade. No Supabase é parecido. Os backups diários ficam junto do projeto, e apagar o projeto apaga os dois. Quem toma a conta de dono leva o banco e o backup num clique.

Falta um detalhe. O programa que faz o backup precisa de uma credencial para gravar no cofre, e ela também pode ser roubada. Por isso o cofre recebe cópia e não deixa apagar. Há duas formas:

- **Só de acréscimo** (*append-only*): o servidor aceita gravar e ler, e recusa apagar. É o `rest-server --append-only` do restic, a ferramenta do laboratório.
- **Imutável com prazo** (o *backup imutável*): o arquivo entra com uma data, e até lá ninguém apaga. É o Object Lock do S3. No modo *compliance*, nem o usuário raiz da conta consegue; no modo *governance*, quem tem uma permissão especial consegue.

```
$ restic forget 4f3c21ab          (com a credencial que faz o backup)
... unexpected HTTP response (403): 403 Forbidden
$ restic snapshots                a cópia 4f3c21ab continua na lista
```

**Onde confunde:** "está em três regiões, está seguro". Região protege de enchente. Outro engano é acreditar em "backup automático": automático diz quem faz, não quem apaga.

**Se ele travar:** a chave reserva de casa. Três cópias no mesmo chaveiro, em três bolsos da mesma calça, ainda são uma perda só.

**Para ir mais fundo:** e as cópias velhas, quem limpa? Outra máquina, com outra credencial. Mesmo assim há um truque: o invasor não apaga nada, mas **acrescenta** cópias vazias com data escolhida. Se a regra da limpeza é "guarde a última de cada semana", as dele ficam e as boas saem. Com `--keep-within 60d`, que guarda tudo o que tem menos de 60 dias, as boas ficam também, e a lista estranha denuncia o ataque. Só que a proteção dura esses 60 dias: se ninguém olhar a lista até lá, as boas vencem e saem.

### rpo-rto

**Comece por:** "o sistema do seu cliente some agora. Quantas horas de trabalho ele aceita redigitar? E quanto tempo aguenta parado?". São dois números, e quem responde é o cliente, não o programador.

**A ideia:** o primeiro se chama **RPO**: quanto dado se aceita perder, medido em tempo. Quem decide o RPO é a frequência da cópia. O segundo é o **RTO**: quanto tempo se aceita ficar fora do ar. Ele depende do ensaio.

Há um terceiro número, e é o de segurança. Invasão costuma ser descoberta tarde. Se a sua cópia mais antiga é mais nova que a invasão, **todas as suas cópias já têm o invasor dentro**. Então a retenção, por quantos dias você guarda, precisa ser maior que o tempo que você levaria para perceber.

**Mostre:**

```
RPO e RTO     03:00 backup ────────── 17:00 desastre ──── 20:00 no ar
                    └─ 14 h de pedidos perdidos ─┘└─ 3 h parado ─┘

retenção      dia 1        dia 5                              dia 40
              cópia limpa  INVASÃO                            descoberta
guarda 7 dias                               [cópias do dia 33 ao 40] → todas com ele
guarda diárias por 60 dias  [...dia 1, 2, 3, 4...]            → há cópia limpa
```

Confira o seu plano contra essa linha. No Supabase (dezembro de 2026), o Free não tem backup automático. O Pro guarda 7 dias, o Team 14 e o Enterprise até 30. Há um adicional pago, o **PITR**, que volta para qualquer instante e perde no pior caso uns 2 minutos; a janela dele também tem dias contados. Para a invasão de 35 dias atrás do desenho, nada disso basta. O costume é guardar diárias por semanas e mensais por meses, no seu cofre.

**Onde confunde:** "tenho PITR, estou coberto". O PITR cobre muito bem o erro de hoje de manhã. Contra uma invasão antiga, o que conta é até que dia ele alcança.

**Se ele travar:** câmera de segurança que grava por cima a cada 7 dias. O furto que você nota no décimo já não está na fita.

**Para ir mais fundo:** quanto tempo é "tarde"? Na Coinbase (13.2) não houve restauração nenhuma, mas a data serve de régua: da violação à descoberta do tamanho passaram mais de quatro meses. O Supabase não faz diária quando o PITR está ligado: um substitui o outro.

### cifrar-backup

**Comece por:** "o que é mais fácil roubar: o seu banco, com senha, RLS e log, ou o arquivo com uma cópia dele inteiro?".

**A ideia:** o backup é o banco sem nenhuma das proteções do banco. Por isso vai sempre cifrado, e aí o problema muda de lugar: onde fica a chave? Há dois erros, um para cada lado.

- **Chave ao lado do backup:** quem pega um pega o outro. É o mesmo que não cifrar.
- **Chave só na produção:** a produção some, e a chave vai junto. O backup existe e ninguém abre.

Ela fica, então, em **dois lugares fora da conta de produção**, como o seu gerenciador de senhas e o de um sócio.

Sobra uma armadilha. O restic guarda as cópias numa pasta cifrada, que ele chama de **repositório**. A senha é uma só, e a mesma que grava também lê. Quem toma a máquina do backup não consegue apagar as cópias antigas, se o cofre é só de acréscimo. Mas lê todas.

**Mostre:**

```bash
# na produção: só a chave pública. Ela fecha e não abre
tar -cz dump/ | age -r "$CHAVE_PUBLICA" > copia.tar.gz.age

# fora da produção, no dia do desastre: a chave privada
age -d -i chave-privada.txt copia.tar.gz.age | tar -xz
```

| Quem invadiu a máquina do backup | Apaga as antigas? | Lê as antigas? |
|---|---|---|
| restic num disco comum | sim | sim |
| restic em cofre só de acréscimo | não | **sim** |
| `age` com chave pública, em cofre só de acréscimo | não | não |

A outra saída, sem trocar de ferramenta, é o backup rodar numa máquina que não é o app. Quem invade o app, então, não encontra senha nenhuma de cofre.

**Onde confunde:** ler "não apaga" como "está seguro". São duas proteções diferentes: uma garante que a cópia **exista**, a outra que ninguém a **leia**.

**Se ele travar:** caixa de correio. Qualquer um põe carta pela fenda; só quem tem a chave abre. É a chave pública: a produção é o carteiro.

**Para ir mais fundo:** o dump leva menos do que parece. Ficam de fora os arquivos do Storage (só vai a lista deles), as Edge Functions, as variáveis de ambiente, a configuração do Auth e a chave raiz do Vault; sem ela, o que o Vault cifrou volta ilegível. O backup diário também não guarda a senha das roles que você criou. E leva algo que você esqueceu: o segredo que o app guardou numa tabela (8.2). Se a senha do repositório restic vazar, trocá-la não basta, porque a chave interna continua a mesma: a documentação manda cifrar o repositório inteiro de novo.

### restaurar-apos-invasao

**Comece por:** "o backup de ontem tem os dados mais novos. O que mais ele tem?".

**A ideia:** depois de um erro, você quer a cópia mais recente. Depois de uma invasão, a mais recente é a pior escolha: ela traz o usuário, a função e a policy que o invasor plantou, guardados com carinho. O ponto certo é **antes de ele entrar**. Daí a ordem:

1. **Guarde a prova.** Um dump do banco como está (13.2).
2. **Ache o começo.** Pela auditoria e pelos logs: quando ele *entrou*, não quando você *percebeu*.
3. **Escolha a cópia anterior** a essa hora.
4. **Restaure num lugar novo.** Por cima, você apaga a prova e perde a chance de comparar.
5. **Compare** o novo com o invadido. Serve para duas coisas: ver o que ele plantou e trazer só o que é legítimo do intervalo.
6. **Troque todas as credenciais e feche o buraco.** A senha que ele usou já existia na cópia antiga.
7. **Religue.**

**Mostre:** a comparação do passo 5, entre a estrutura da cópia do dia 7 e a do dia 8.

```
$ diff dia7/schema.sql dia8/schema.sql
> CREATE FUNCTION "public"."ajuste_interno"() ... SECURITY DEFINER ...
> CREATE POLICY "leitura" ON "public"."clientes" FOR SELECT USING (true);
```

Duas linhas, e nenhuma delas é de ninguém do time. A função roda com os poderes do dono (5.3). A policy abre a tabela de clientes para qualquer um (5.2). Quem tivesse restaurado o dia 8 estaria publicando as duas de novo.

O `diff` da estrutura pega função, trigger e policy, mas só dos **seus** schemas, as divisões do banco em que ficam as suas tabelas. O `supabase db dump` deixa de fora `auth` e `storage`, que são do Supabase, e o invasor pode ter mexido lá: um trigger em `auth.users` roda a cada cadastro, e uma policy em `storage.objects` abre os arquivos. Tire um dump só desses dois e compare também:

```
supabase db dump -f gerenciados.sql --schema auth,storage
```

A mesma ausência vale para o que é seu. Os triggers e as policies que *você* pôs em `auth` e `storage` não voltam com a restauração. Reaplique-os a partir das suas migrations, que o invasor não editou, e nunca a partir da cópia.

Conta nova e papel trocado são **dados**: compare a tabela de usuários e a de membros. E olhe as roles com login e as tarefas agendadas do `pg_cron`.

Os pedidos feitos entre a cópia e o desastre voltam como dados conferidos, linha por linha ou por regra, e nunca como a tabela inteira. Uma segunda fonte ajuda: o provedor de pagamento sabe quais foram pagos.

**Onde confunde:** tomar o primeiro sinal como o começo. O administrador estranho criado na terça mostra que na terça ele já estava dentro; pode ter entrado na segunda. Procure como aquela conta foi criada antes de escolher. E nenhuma restauração de banco desfaz o que ele fez fora do banco: um token na Vercel, um membro a mais no GitHub, um webhook.

**Se ele travar:** você salvou um trabalho todo dia, e descobriu que alguém trocou um parágrafo na quarta. Abrir o de sexta não resolve. Você abre o de terça e traz de volta, conferindo, o que *você* escreveu depois.

**Para ir mais fundo:** no painel do Supabase, "restaurar" troca o banco atual. O que você quer é **restaurar em um projeto novo**, nos planos pagos, que leva também a chave raiz do Vault. Cuidado: ele copia o banco inteiro, e as tarefas do `pg_cron` começam a rodar assim que termina. Se há dúvida sobre a cópia, a documentação manda fazer a restauração lógica, a do laboratório, em que dá para ler os arquivos antes. Na restauração lógica, permissão que você tinha tirado pode voltar, porque cada tabela nasce com as permissões padrão do banco novo; o `material.md` mostra como evitar. Por fim, backup que nunca voltou não existe. Na GitLab, em 2017, o `pg_dump` falhava havia tempo por causa de uma versão errada, o depósito estava vazio, e o email de erro era rejeitado no caminho. Restaure a cada trimestre, com cronômetro.

### extorsao

**Comece por:** o bilhete. "Seus dados estão conosco. Pague em 48 horas." Pergunte: "você tem backup de ontem, testado. Está resolvido?".

**A ideia:** são dois danos que chegam na mesma mensagem, e o backup só conserta um.

| | Sequestro | Vazamento |
|---|---|---|
| O que ele fez | tirou os dados de você | copiou os dados para ele |
| O que você perde | o sistema no ar | o segredo |
| Backup resolve? | sim | **não** |
| O que protege | cópia fora do alcance, ensaiada | o que foi feito antes: guardar menos, cifrar campo, perceber cedo |

Quando usam os dois juntos, chama-se **extorsão dupla**: "pague para voltar e pague para não publicar". Pagar a segunda parte compra a promessa de um criminoso; não há como conferir se ele apagou.

**Mostre:** como isso chega a um Postgres. No servidor clássico, um programa malicioso cifra o disco. No banco exposto, não há programa nenhum:

```
1. um robô varre a internet e acha a porta 5432 aberta
2. tenta postgres/postgres e outras senhas comuns
3. entra, copia uma amostra (ou diz que copiou tudo)
4. DROP DATABASE
5. cria a tabela README_TO_RECOVER, com o bilhete dentro
```

São comandos normais de banco, então nenhum antivírus acusa. Segundo a Wiz, em outubro de 2025, um banco recém-publicado pode ser tomado em horas, às vezes em minutos. Não é preciso ser alvo: é preciso estar aberto.

**Onde confunde:** "voltei do backup em uma hora, incidente encerrado". O sistema voltou; os dados das pessoas continuam com ele. Começa a 13.2: avaliar, avisar o cliente, contar o prazo. Ficar sem os dados também conta como incidente, mesmo que ninguém os tenha copiado.

**Se ele travar:** roubaram o álbum de família. A cópia que você guardou na casa da sua irmã devolve as fotos. Não impede o ladrão de olhar as dele.

**Para ir mais fundo:** o bilhete pode mentir sobre a cópia. Sem log de volume de saída, você não consegue desmentir, e é mais um motivo para a auditoria da 13.1. A Wiz recomenda ainda tratar o bilhete como começo de investigação: quem mandou `DROP` no banco pode ter passado dele para o servidor.

## Marcos

`node .claude/scripts/trilha.js milestone 13.3 <id>`:

- `backup-como-alvo`: ele diz quem apaga banco e cópias ao mesmo tempo no sistema dele, e o que muda isso. *Previsão, antes:* uma locadora de vans de Porto Alegre guarda dumps diários em três regiões, no mesmo bucket replicado da conta que hospeda tudo. Roubaram a chave de administrador: quantas cópias sobram? Caça quem conta regiões em vez de contar autoridades.
- `rpo-rto`: ele dá os dois números do sistema dele e compara a retenção com o tempo que levaria para perceber uma invasão.
- `cifrar-backup`: ele sabe quem consegue ler o backup e onde a chave mora. *Conceito:* o próprio app manda cópias, com o restic, para um repositório que só aceita acréscimo. Invadiram o app: o que o atacante ainda faz com os backups antigos? Boa resposta: lê todos, porque a senha que grava é a que abre; não apaga. Caça quem lê "não apaga" como "está seguro".
- `restaurar-apos-invasao`: ele escolhe o ponto, o lugar e a conferência. *Aplicação:* o banco de uma rede de óticas foi apagado na sexta; a auditoria mostra um admin estranho criado na terça. Há cópia de todo dia. Qual você restaura, e o que faz com os pedidos de terça a sexta? Boa resposta: a de segunda, se nada anterior à terça parecer suspeito; num banco novo, com credenciais trocadas; e os pedidos voltam conferidos, tirados da cópia de quinta. Caça quem pega a de quinta porque perde menos.
- `extorsao`: ele separa sequestro de vazamento e diz o que resolve cada um.

## Caso real

Code Spaces, junho de 2014. Conte depois de `backup-como-alvo`.

Era uma empresa de hospedagem de código. O site prometia redundância completa, backup em tempo real em vários locais e um plano de recuperação "que comprovadamente funciona e é, de fato, praticado". Um dia veio um ataque de negação de serviço, aquele que entope o site de tráfego. Era a distração: alguém já estava dentro do painel da empresa na Amazon e queria dinheiro.

A empresa tentou retomar a conta. Só que ele já tinha criado outras contas para si, com poder de administrador. Percebeu e começou a apagar: cópias dos discos, depósitos de arquivos, imagens, máquinas. Em cerca de 12 horas, a maior parte dos dados, dos backups e até dos chamados "backups externos" tinha sido apagada, no todo ou em parte. A empresa anunciou que fechava. Como ele entrou, a matéria diz que não ficou claro.

Volte à pergunta do começo. O plano cobria a máquina que quebra; ninguém tinha perguntado o que acontece se a **conta** muda de dono. Todas as cópias obedeciam ao mesmo painel.

## Laboratório

Na oficina, contra o Postgres do Balcão, com dado inventado. Cerca de 1 h 30 min. O roteiro completo, com comandos e o que dizer em cada ponto, está em `material.md`: abra-o antes de começar.

1. **Cofre.** `./balcao cofre subir`; escreva o `backup.sh` (dump em quatro arquivos, depois restic) e rode: cópia 1. Anote as contagens. *Esperado:* a cópia aparece em `restic snapshots`, e o dump tem as contas do Auth.
2. **Vida e invasão.** `./balcao desastre plantar`: há uso normal, e alguém entra. Rode o `backup.sh` de novo. *Esperado:* duas cópias na lista.
3. **O ataque ao backup.** Com tudo o que o contêiner do app tem, tente alcançar e apagar o repositório. Depois, com a credencial do próprio `backup.sh`. *Esperado:* 401 na primeira, 403 na segunda, e a cópia 1 ainda na lista. Com a segunda, ele consegue **ler** tudo; peça que explique por quê. Se a cópia sumiu, o cofre não subiu em modo só de acréscimo.
4. **Desastre.** `./balcao desastre apagar`, cronômetro ligado. Guarde a prova, ache a hora do plantio, escolha a cópia, prepare um banco novo, restaure nele e reaplique o que é seu em `auth` e `storage`. *Esperado:* o `diff` das duas cópias mostra objetos que ninguém do time criou, e a restauração termina sem erro. Se parar em `permission denied for table buckets_vectors`, faltaram os dois `-x` no dump de dados.
5. **Conferência.** Contagens, o que foi plantado, credenciais trocadas, os pedidos legítimos do intervalo trazidos. No banco novo, crie uma conta, suba um logo e tente apagar a auditoria com a chave secreta. *Esperado:* os dois primeiros funcionam, o terceiro é recusado. Pare o cronômetro.

Passa se (`./balcao conferir 13.3`): nenhuma das duas credenciais apaga a cópia 1; o banco novo tem as contagens da cópia 1 mais os pedidos legítimos, sem nada do que foi plantado; e o tempo está anotado. Ele mostra a recusa do cofre, o `diff` que entregou o plantio e o RTO medido.

Sem o Balcão à mão: num app dele em `localhost`, com o Supabase local e dados inventados, ele faz um dump, cria à mão um usuário e uma função "estranha", faz o segundo dump, compara os dois com `diff` e restaura o primeiro num segundo projeto local: outra pasta, `supabase init` e outras portas no arquivo de configuração, para os dois não brigarem. Os comandos de dump e de volta são os das seções 1 e 4 do `material.md`. Os passos do cofre ficam para depois.

## Para fixar

No fim, ele deveria conseguir dizer, sem olhar:

- Cópia se conta por autoridade, não por lugar: quem apaga tudo de uma vez no meu sistema é ___.
- Guardo cópias por mais tempo do que eu levaria para perceber uma invasão.
- "Não apaga" e "não lê" são duas proteções; a chave mora em dois lugares, fora da produção.
- Depois de invasão, volto para antes da entrada, num banco novo, e troco as credenciais antes de religar.
- Backup desfaz sequestro; vazamento, nada desfaz.

Onde isso entra: hoje ainda, ele vê quantos dias de cópia o sistema dele tem e marca no calendário a primeira restauração de ensaio.

Próxima: 14.1, LGPD para quem constrói. Gancho: o melhor dado para vazar é o que você nunca guardou; na próxima, o que a lei deixa guardar, e por quê.
