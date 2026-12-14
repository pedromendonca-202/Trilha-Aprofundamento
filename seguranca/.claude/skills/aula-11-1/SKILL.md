---
name: aula-11-1
description: Aula 11.1, Nuvem pelo lado de quem ataca. O que Vercel, Supabase, Railway e AWS protegem e o que fica com o dev, a política de IAM lida pelo estrago possível, papel e credencial temporária no lugar de chave longa, e os três erros que mais vazam (storage aberto, metadados de instância, link de acesso amplo). Carregue apenas quando o estado indicar esta aula.
user-invocable: false
---

# Aula 11.1: Nuvem: responsabilidade compartilhada, IAM e storage

**Goal:** o aluno separa o que Vercel, Supabase, Railway e AWS protegem do que continua com ele, lê uma política de IAM perguntando "o que eu faço com isto se a chave vazar?", troca chave de longa duração por papel com credencial temporária, e reconhece e corrige os três erros que mais vazam dado em nuvem: storage aberto, metadados de instância e link de acesso amplo.

Contexto para discorrer, do seu jeito: abra com a frase que todo cliente diz e que muito dev repete: "está na nuvem, então a segurança é deles". Meia verdade. O provedor cuida do prédio: ninguém vai entrar no datacenter e levar o disco. Só que quase nenhum vazamento em nuvem começa pelo prédio. Começa por uma chave que abria tudo, um depósito de arquivos aberto ou um link que nunca venceu. Essas três coisas foram configuradas por alguém como ele.

O fio da aula é uma pergunta, repetida em cinco lugares: **"se alguém tiver isto na mão, o que consegue fazer?"**. Primeiro, quem cuida do quê. Depois a chave, o arquivo, a máquina que entrega chaves sozinha e, por fim, como olhar a conta inteira antes que outro olhe. Os exemplos são da AWS, porque é onde os nomes nasceram e onde os incidentes estão contados; quem só usa Vercel e Supabase tem as mesmas perguntas com outros botões.

Fica para depois: montar a conta e escrever as políticas (Infraestrutura 11.1), endurecer um servidor (11.2), registro de quem fez o quê (13.1).

## Antes de começar

- **Menor privilégio** (1.2): cada coisa recebe só o poder de que precisa para o próprio trabalho. Hoje isso vira um arquivo de configuração.
- **SSRF** (6.3): convencer o servidor a buscar um endereço escolhido pelo atacante. O servidor está dentro da rede, e o atacante não.
- **Serviço de metadados** (6.3): o endereço `169.254.169.254`, que entrega à VM a credencial dela. A versão nova, IMDSv2, exige primeiro um pedido `PUT`, que devolve um token; depois, o pedido da credencial leva esse token num **cabeçalho**, uma linha extra do pedido HTTP.
- **Credencial curta por OIDC** (8.2): em vez de guardar uma chave, o programa prova quem é e recebe uma credencial que vence logo.
- **URL assinada** (6.4): um link temporário que já traz a permissão dentro dele. Quem tem o link entra, sem login.

Se ele não usa AWS, avise que três palavras bastam: **S3** é o depósito de arquivos, **EC2** é a máquina virtual e **IAM** é o sistema que decide quem pode o quê.

## Como explicar

### responsabilidade

**Comece por:** a pergunta de aplicação do marco. O cliente diz: "o SaaS roda na Vercel com Supabase, então a segurança é deles, certo?". Deixe ele responder antes de mostrar a tabela.

**A ideia:** todo provedor divide o trabalho em dois, e publica a divisão numa página chamada **modelo de responsabilidade compartilhada**. Ele protege a nuvem; você protege o que põe nela. Do lado dele ficam prédio, máquinas, rede e o programa que executa o seu código. Do seu lado ficam sempre quatro coisas, em qualquer provedor: **quem entra** (contas, time, chaves), **a configuração**, **os dados** e **o código**.

A linha anda conforme o serviço. Numa máquina virtual, até atualizar o sistema operacional é seu. Na Vercel, não há servidor para você cuidar. O que nunca anda são as quatro coisas acima.

**Mostre:** o stack dele, linha por linha. A terceira coluna é a que interessa.

| Serviço | A plataforma cuida | Continua com você | Se alguém tiver isto... |
|---|---|---|---|
| Vercel | máquinas, rede, isolamento entre clientes | cada rota de API é pública; variáveis de ambiente; quem está no time | token do time: publica código que roda com as suas variáveis |
| Supabase | máquina e atualização do Postgres | RLS, chaves, buckets, quem entra no painel (M5) | `service_role` ou chave secreta: lê e altera tudo, ignorando a RLS |
| Railway | máquinas e rede entre os serviços | o que ganha endereço público; variáveis | token do projeto: muda os serviços e lê as variáveis |
| AWS (EC2) | prédio, hardware, virtualização | sistema operacional, firewall, papéis, dados | a chave: depende da política. É o próximo marco |

Peça que ele preencha a última coluna para uma credencial que existe hoje no computador dele.

**Onde confunde:** "não tenho servidor, então não tenho o que proteger". O *serverless* tirou o SSH e a atualização do sistema. Não tirou a rota sem checagem de dono (5.1), nem a tabela sem RLS, nem o ex-prestador que ainda está no time.

**Se ele travar:** um apartamento alugado. O condomínio cuida do portão, do elevador e da estrutura. Trancar a sua porta, escolher quem tem cópia da chave e fechar a janela é com você. Se um ladrão entra pela porta que você deixou aberta, o condomínio não falhou.

**Para ir mais fundo:**
- A página da Vercel põe do lado do cliente até o **custo do tráfego malicioso** que passar da proteção padrão, e a tarefa de ligar o limite de gasto.
- Cópia de segurança também tem letra miúda. No Supabase, o plano Pro acessa as cópias diárias dos últimos 7 dias; para o gratuito, a doc recomenda que você mesmo exporte os dados. E a cópia do banco **não inclui os arquivos do Storage**.
- No Railway, os serviços do mesmo ambiente se falam pela rede privada, em nomes como `api.railway.internal`. Um serviço fica público de dois jeitos: quando você gera um domínio ou quando liga o **TCP Proxy**, que é o usado para expor banco. Vale conferir se o banco dele tem um.

### iam-minimo

**Comece por:** "a chave do seu deploy apareceu num log público às 3 da manhã. Às 3h05 alguém a testou. O que essa pessoa consegue?". A resposta não está na chave. Está num texto que alguém escreveu meses antes e nunca mais leu.

**A ideia:** na AWS, uma chave diz *quem* você é. O que você *pode* está em outro lugar, a **política**: um texto em JSON com frases do tipo "permitir esta **ação** neste **recurso**". Ler uma política como atacante é trocar a pergunta. Em vez de "isso basta para o meu deploy funcionar?", pergunte "o que mais isso permite?".

**Mostre:** duas políticas para o mesmo trabalho, que é gravar arquivos de uma versão nova do site.

```json
{ "Effect": "Allow", "Action": "s3:*", "Resource": "*" }
```

```json
{ "Effect": "Allow", "Action": "s3:PutObject",
  "Resource": "arn:aws:s3:::loja-builds/releases/*" }
```

O deploy funciona com as duas. Agora, os cinco minutos do atacante, com cada uma:

```
$ aws sts get-caller-identity        ← "quem sou eu?". Responde mesmo sem permissão nenhuma
{ "UserId": "AIDA...", "Account": "111122223333",
  "Arn": "arn:aws:iam::111122223333:user/deploy" }

$ aws s3 ls                          ← "que depósitos existem?"
política 1:  loja-builds   loja-clientes   loja-backup-banco
política 2:  An error occurred (AccessDenied) ...
```

Com a primeira, ele baixa o backup do banco e, se quiser, apaga tudo. Com a segunda, grava arquivos numa pasta. Ainda é ruim, porque ele pode trocar um arquivo do site, mas o dano tem tamanho. O `*` é a palavra que tira o teto.

(Os dois trechos são só a frase que importa. Para a AWS aceitar, o arquivo completo tem em volta `"Version": "2012-10-17"` e `"Statement": [ ... ]`.)

Falta a segunda dimensão, o **tempo**. Uma chave de usuário vale até alguém apagá-la, às vezes por anos. Para isso existe o **papel** (*role*): uma identidade sem senha e sem chave própria, que alguém autorizado veste por um período. Quem veste recebe uma credencial que vence sozinha, em geral em horas. É o que a 8.2 fez com OIDC: o CI prova que é o CI do seu repositório, veste o papel, trabalha e devolve. O app na Vercel pode fazer o mesmo: a plataforma dá a ele um token OIDC, e a AWS o troca por uma credencial curta. Assim não sobra chave da AWS nas variáveis de ambiente.

| | Alcança pouco | Alcança tudo |
|---|---|---|
| **Vence logo** | papel com política estreita: o alvo | estrago grande, janela curta |
| **Vale para sempre** | estrago pequeno, sem data para acabar | o caso que vira notícia |

Guarde as duas perguntas: **quanto alcança e por quanto tempo vale**. São independentes, e as duas precisam de resposta.

**Onde confunde:** achar que o problema foi "a chave ter vazado". Chaves vazam; a 8.1 mostrou de quantos jeitos. O que você decide antes é quanto vale uma chave vazada. Trocar a chave a cada 90 dias encurta o prazo, mas o ladrão precisa de minutos, e o alcance continua igual. Guardá-la num cofre diminui a chance de vazar, e não o que ela abre depois de vazada.

**Se ele travar:** um hotel. A chave de usuário é uma chave de metal, que abre até trocarem a fechadura. O papel é o cartão magnético: abre o seu quarto e a academia, e para de funcionar na hora do *check-out*. A política é a lista de portas gravada no cartão. Ninguém grava "todas as portas" no cartão do hóspede.

**Para ir mais fundo:**
- As regras da casa, pela doc da AWS: a conta **raiz** (a do email que abriu a conta) sem chave de acesso e com MFA; pessoas entram por login federado, com credencial temporária; programas usam papel, seja da VM, da função ou da tarefa; MFA para gente.
- Algumas permissões parecem pequenas e são **escada**. `iam:CreateAccessKey` sobre outro usuário cria uma chave em nome de alguém mais forte. `iam:AttachUserPolicy` deixa a pessoa se dar a política de administrador. `iam:PassRole` é a menos óbvia: permite entregar um papel a um serviço. Junto com criar uma função Lambda (um programa que a AWS roda para você, sem servidor) ou uma VM, o atacante sobe um programa dele vestido com um papel mais forte que o dele.
- O começo da chave conta a história: `AKIA` é chave de longa duração, `ASIA` é temporária. Se achar `AKIA` num `.env`, há uma conversa a ter.
- Política estreita exige combinar com a ferramenta: `aws s3 cp` grava só com `PutObject`, e `aws s3 sync` também precisa listar o bucket.
- O **Access Analyzer** valida a política que você escreveu e gera uma a partir do que a identidade usou de verdade, lendo os registros do CloudTrail. É um bom jeito de sair do `*` sem adivinhar. Uma política também aceita **condição**, como "só a partir deste repositório".

### storage-publico

**Comece por:** "você quer mandar um contrato de 40 MB para um cliente. Como faz?". Quase toda resposta é um link. Então: quem mais consegue abrir esse link? Até quando? Só esse arquivo?

**A ideia:** arquivo em nuvem vaza de três jeitos, e cada um nasce de uma frase mal entendida.

1. **O depósito aberto.** "Público" parece querer dizer "o meu site consegue ler", e quer dizer "qualquer pessoa consegue". Há dois graus: baixar um arquivo de que se sabe o endereço e, pior, **listar** todos os nomes. Quem lista não precisa adivinhar nada.
2. **O "autenticado" que é todo mundo.** O S3 tem um grupo chamado *Authenticated Users*, que telas antigas mostravam como "Any Authenticated AWS User". Parece "os usuários da minha conta". É **qualquer conta da AWS no mundo**, e criar uma é grátis.
3. **O link com poder demais.** Um link assinado é uma credencial escrita numa URL. Ele tem três botões: **escopo** (que arquivos), **permissão** (ler? apagar?) e **validade** (até quando). Quem não mexe neles pode entregar a conta inteira.

**Mostre:** dois links. Peça que ele leia o primeiro em voz alta, pedaço por pedaço.

```
https://contaficticia.blob.core.windows.net/?sv=2022-11-02&ss=b&srt=sco&sp=rwdlc&se=2051-10-06T00:00:00Z&sig=...
    srt=sco     serviço, contêineres e objetos: tudo que há na conta
    sp=rwdlc    ler, gravar, apagar, listar, criar
    se=2051     vence em 2051
```

```ts
// Supabase Storage: um arquivo, só leitura, cinco minutos
const { data, error } = await supabase.storage
  .from('contratos')
  .createSignedUrl('loja-12/contrato.pdf', 300)
```

Os dois "são só um link". O primeiro é a chave da conta disfarçada. Guarde-o: ele volta no caso real.

A regra que sai daqui: bucket nasce privado, o servidor decide quem pode, e só então gera um link para **um** arquivo, por **minutos**.

**Onde confunde:** "se vazar, eu cancelo o link". Em geral não dá para cancelar um só. No Supabase, a saída é apagar, mover ou renomear o arquivo, ou trocar a chave que assina todos os links do projeto. Por isso a validade curta não é capricho: ela **é** o cancelamento, agendado desde o começo.

**Se ele travar:** o endereço de uma casa contra a cópia da chave. Saber onde fica o arquivo não devia bastar para abrir. Link assinado é cópia da chave com data de validade: pense para quem você faria uma que vence em 2051.

**Para ir mais fundo:**
- No S3, bucket novo nasce com o **Block Public Access** ligado, e entre a trava da conta e a do bucket vale sempre a mais restritiva. Nasce também com as ACLs (listas de acesso antigas, uma por arquivo) desligadas, que é onde morava o *Authenticated Users*. O risco hoje está em conta antiga, em script antigo e em quem desliga a trava "para testar".
- No S3, um link assinado dura no máximo 7 dias pela linha de comando e morre antes se a credencial que o assinou vencer.
- No Supabase, o bucket público entrega qualquer arquivo a quem tiver a URL, sem consultar policy. Ele não precisa de policy de leitura, e criar uma larga, como `bucket_id = 'avatars'`, faz um estrago a mais: deixa qualquer cliente **listar** todos os arquivos. O Security Advisor aponta isso. Nos privados, quem manda são as policies em `storage.objects` (5.3).

### imds

**Comece por:** a pergunta de previsão do marco, que está na lista de marcos. Antes dela, só o mínimo: "uma VM da AWS precisa ler um bucket e ninguém quer deixar uma chave no disco. De onde o programa tira a credencial?". Ele acertou se lembrar do serviço de metadados, ou se disser "de um lugar que só a máquina alcança". E uma frase sobre a rede, porque a pergunta usa a palavra: **rede bridge** é a rede própria que o Docker dá aos contêineres; o que entra nela ou sai dela é repassado pela máquina, e cada repasse conta um **salto**.

**A ideia:** dentro de toda VM da AWS, o `169.254.169.254` responde a perguntas sobre a própria máquina, e uma delas é "qual é a minha credencial?". O nome dele é **IMDS**, a sigla em inglês de serviço de metadados da instância. Ele não pede senha, porque confia na posição: quem pergunta já está dentro da máquina.

Essa confiança é o buraco. No SSRF, o atacante está fora e faz o servidor perguntar por ele. Na primeira versão (IMDSv1), um `GET` simples bastava, e o SSRF típico sabe fazer `GET`. A segunda versão (IMDSv2) acrescenta um passo que o SSRF típico não sabe dar.

**Mostre:**

```
IMDSv1
  GET http://169.254.169.254/latest/meta-data/iam/security-credentials/papel-da-loja
  → { "AccessKeyId": "ASIA...", "SecretAccessKey": "...", "Token": "...", "Expiration": "..." }

IMDSv2
  o mesmo GET                                          → 401
  1. PUT /latest/api/token
     X-aws-ec2-metadata-token-ttl-seconds: 60          → um token de sessão
  2. GET .../papel-da-loja
     X-aws-ec2-metadata-token: <o token>               → a credencial
```

Um SSRF que só escolhe a URL não manda `PUT` nem cabeçalho. Um mais poderoso, que escolhe método e cabeçalhos, ainda manda. Para esse caso existe uma segunda trava, o **limite de saltos**: a resposta do `PUT` sai com um contador que diminui cada vez que o pacote é repassado de uma rede para outra. Com limite 1, ela chega a um programa da própria VM e morre antes de entrar num contêiner, porque a rede *bridge* do contêiner é um salto a mais.

```
                         limite de saltos 1                limite 2
programa direto na VM    recebe o token                    recebe
contêiner em bridge      a resposta morre no caminho       recebe
```

Não conte com o 1: ele não é sempre o que vem de fábrica. Se ninguém escolher, a VM criada de uma imagem marcada para IMDSv2 sobe com limite **2**, e aí o contêiner recebe. Confira o valor na sua.

Agora volte à previsão e corrija com a tabela: no contêiner, com limite 1, o atacante não leva a credencial; direto na VM, leva.

E então a pergunta que importa mais: se ele levar, **o que leva?** O papel daquela máquina. No caso Capital One (6.3), o papel do firewall de aplicação podia listar e ler os buckets, e foi isso que virou cerca de 100 milhões de pessoas. Com um papel que só gravasse log, o mesmo ataque renderia quase nada.

**Onde confunde:** "IMDSv2 ligado, SSRF resolvido". Ele protege uma coisa, a credencial da máquina. O servidor continua alcançando `localhost`, o painel interno e o banco da rede privada, e o papel amplo continua lá, à espera da próxima falha.

**Se ele travar:** uma recepção que entrega a chave-mestra a quem ligar de um ramal interno. O SSRF é pedir a um funcionário que ligue por você. O IMDSv2 exige que quem ligou vá buscar uma senha antes. Boa medida. Mas por que a recepção guarda uma chave que abre o prédio todo?

**Para ir mais fundo:**
- O IMDSv2 recusa o `PUT` que traz `X-Forwarded-For`, sinal de que passou por um proxy. Google e Azure resolvem com um cabeçalho obrigatório.
- Para VM que roda contêineres que precisam da credencial, a AWS sugere limite 2. É uma troca: a comodidade do contêiner legítimo é também a do contêiner invadido. Melhor o contêiner não precisar da credencial da VM.
- Contêiner na rede do host (`--network host`) não tem o salto a mais.
- O mesmo endereço entrega o *user-data*, o script de inicialização da VM, e há quem escreva senha ali.

### auditar-conta

**Comece por:** "quantas chaves de nuvem existem hoje em seu nome, e quando cada uma foi usada pela última vez?". O silêncio é a resposta de quase todo mundo.

**A ideia:** tudo que vimos até aqui são erros que ficam parados, sem dar sintoma. O bucket aberto funciona perfeitamente. A chave esquecida não reclama. Só se acha procurando, e há ferramenta que procura por você. São perguntas diferentes:

| Pergunta | Quem responde |
|---|---|
| A minha conta segue as configurações básicas de segurança? | **Prowler**, de código aberto: centenas de checagens, muitas delas do *CIS Benchmark*, uma lista pública de boas configurações |
| O que é meu e está acessível a alguém de fora da conta? | **Access Analyzer**, acesso externo |
| Que permissões e chaves ninguém usa? | **Access Analyzer**, acesso sem uso (cobrado por papel e usuário analisado) |

**Mostre:** a menor auditoria possível, para uma chave.

```
$ aws iam get-access-key-last-used --access-key-id AKIAEXEMPLOFICTICIO1
{ "UserName": "deploy",
  "AccessKeyLastUsed": { "LastUsedDate": "2024-02-11T18:20:00Z", "ServiceName": "s3", "Region": "us-east-1" } }
```

Dezembro de 2026 e ninguém a usa desde fevereiro de 2024. Desative, espere uns dias, apague. Nada quebra, e some uma porta.

Por que isso é urgente para quem constrói com IA? Porque uma chave de nuvem hoje também compra modelo. Em 2024, a Sysdig descreveu um ataque que chamou de **LLMjacking** (9.9): alguém explorou um Laravel desatualizado, achou credenciais de nuvem no servidor e as usou para consumir modelos de linguagem na conta da vítima. Ninguém precisou roubar dado nenhum. A vítima descobre na fatura.

**Onde confunde:** tratar o relatório como prova. A ferramenta conhece configurações ruins conhecidas. Ela não sabe que aquele bucket privado guarda documentos que já deviam ter sido apagados, nem que a política "correta" é larga demais para o seu caso. E uma lista de 300 achados paralisa: comece por raiz sem MFA, chave antiga e coisa pública.

**Se ele travar:** a vistoria de um carro usado. A ferramenta confere os itens da lista; quem decide o que consertar primeiro, e se aquele carro serve para a viagem, é você.

**Para ir mais fundo:** os "mais de 46 mil dólares por dia" da Sysdig são a estimativa do pior caso, com a cota esgotada em várias regiões, não uma fatura que alguém recebeu. E o atacante foi discreto: mandou um pedido inválido de propósito, só para ver se o erro era "parâmetro errado" (tenho acesso) ou "acesso negado" (não tenho). Quem registra as chamadas (13.1) vê essa batida na porta.

## Marcos

`node .claude/scripts/trilha.js milestone 11.1 <id>`:

- `responsabilidade`: ele diz, para cada plataforma do próprio stack, o que é dela e o que é dele. *Aplicação:* o cliente pergunta "o SaaS roda na Vercel com Supabase, então a segurança é deles, certo?"; quais três coisas continuam com você mesmo sem servidor? Servem três quaisquer entre quem entra, configuração, dados e código, com um exemplo do sistema dele em cada. Caça quem acha que gerenciado transfere identidade e configuração.
- `iam-minimo`: ele lê uma política pelo estrago possível e troca chave longa por papel temporário. *Conceito:* a chave do job de deploy vazou num log público; a política é `s3:*` em `*`. O que o atacante faz, e o que muda se fosse `s3:PutObject` em `arn:aws:s3:::loja-builds/releases/*` com o CI entrando por OIDC? Resposta: com a primeira, lê, altera e apaga todos os buckets até alguém perceber; com a segunda, só grava naquela pasta, e só até a credencial vencer. Caça quem acha que o problema foi só a chave vazar, e não o tamanho e a duração dela.
- `storage-publico`: ele sabe por que "Any Authenticated AWS User" não é "meus usuários", e que link assinado é credencial com escopo, permissão e validade.
- `imds`: ele sabe o que o `169.254.169.254` entrega e o que o IMDSv2 muda. *Previsão, antes:* a VM exige IMDSv2 com limite de saltos 1, ou seja, a resposta com o token não atravessa mais de uma rede; o app roda em contêiner em rede bridge e tem um SSRF que manda `PUT` com cabeçalho escolhido. O atacante leva as credenciais do papel? E se o app rodasse direto na VM? Caça quem trata IMDSv2 como blindagem e esquece que o papel continua sendo o tamanho do dano.
- `auditar-conta`: ele sabe o que Prowler e Access Analyzer mostram e por que chave de nuvem esquecida vira fatura (LLMjacking).

## Caso real

Microsoft AI Research (Wiz, 18/09/2023). Conte depois do marco `storage-publico`, e mostre de novo o primeiro link. Se o relógio apertar, bastam os três botões e a lição. Pesquisadores da Microsoft publicaram no GitHub modelos de reconhecimento de imagem, e o texto do repositório mandava baixá-los por uma URL do Azure Storage. A URL trazia um **token SAS**, o link assinado do Azure.

Os três botões estavam errados. *Escopo:* valia para a conta de armazenamento inteira, não para os modelos. *Permissão:* controle total, e não leitura; um estranho podia trocar os modelos que outros baixavam. *Validade:* o token entrou no repositório em julho de 2020, vencia em outubro de 2021 e foi renovado até outubro de 2051.

Na mesma conta havia mais 38 TB, entre eles o backup das estações de trabalho de dois funcionários, com senhas, chaves e mais de 30 mil mensagens internas do Teams. E, para quem olhasse o painel, a conta era privada. Esse tipo de token é assinado no computador de quem o cria, com a chave da conta: o Azure não fica sabendo que ele existe. Para cancelá-lo, é preciso trocar a chave da conta, o que derruba todos os outros links junto. Lição: link é credencial.

## Laboratório

Sem kit: na conta de provedor que ele já usa, ou só com a documentação. Opcional, de 45 minutos a 1 h 15. Ele só olha e anota no painel; cada mudança é decisão dele, uma por vez. Nenhuma chave, email de cliente ou nome de projeto vai para o chat.

1. **Quem entra.** No provedor que mais importa para ele (Vercel, Supabase, Railway, Cloudflare ou AWS), abra a tela de membros e a de tokens. Escreva uma linha por pessoa e por token: de quem é, o que alcança, quando vence, último uso. *Esperado:* ao menos um "não lembro" ou um "não vence". Sem conta em provedor nenhum, faça com a do GitHub: em Settings, Applications e Developer settings mostram o mesmo. *Se a tela não mostrar o último uso:* anote "não sei"; isso também é achado.
2. **As quatro coisas que são dele.** Na tabela do marco `responsabilidade`, preencha para esse provedor: quem entra, configuração, dados e código. Ao lado de cada uma, onde se confere. *Esperado:* quatro linhas com um nome de tela ou de arquivo. Se uma ficar vazia, procure "shared responsibility" na documentação do provedor.
3. **Três políticas para consertar.** Ele reescreve cada uma, no papel ou num arquivo:

   ```json
   { "Effect": "Allow", "Action": "s3:*", "Resource": "*" }
   ```

   para um job que só grava em `loja-builds/releases/`;

   ```json
   { "Effect": "Allow", "Principal": "*", "Action": "s3:GetObject", "Resource": "arn:aws:s3:::loja-backup-banco/*" }
   ```

   para o bucket das cópias do banco;

   ```json
   { "Effect": "Allow", "Action": ["s3:GetObject", "iam:PassRole"], "Resource": "*" }
   ```

   para um programa que só lê fotos em `loja-fotos`. *Esperado:* a primeira vira `s3:PutObject` na pasta; a segunda perde o `*` de quem pode, e o acesso público do bucket é bloqueado na conta; a terceira perde o `iam:PassRole` e ganha `arn:aws:s3:::loja-fotos/*`. *Se ele só trocar o `Resource`:* leia em voz alta o que a ação ainda permite.
4. **O que um auditor veria.** Quem tem conta na AWS roda o Prowler no CloudShell, o terminal dentro do console, e traz as cinco piores linhas com a correção. Quem não tem lê as dicas oficiais do flAWS (`flaws.cloud`, o desafio público do Scott Piper, link no `referencias.md`): o próprio site mostra cada comando e o que ele devolve. Para cada um dos seis níveis, uma linha: a configuração errada e a correção. *Esperado:* os níveis 1, 2 e 4 são `storage-publico`; o 3 é segredo no git (8.1); o 5 é `imds`; o 6 é `iam-minimo`.
5. **Um conserto de verdade.** Da lista do passo 1, ele escolhe um: apagar um token sem dono, dar prazo a um que não vence, tirar quem saiu do time ou ligar o segundo fator. Antes de apagar um token, confira quem o usa. *Esperado:* a tela depois da mudança, e o deploy seguinte funcionando.

Ele traz: a lista do passo 1 sem nenhum valor de chave, as três políticas reescritas, a tabela do passo 4 e o conserto feito. Passa se todo acesso da lista tem dono e motivo, ou data para sair, e se ele explica, em cada política, o que o atacante deixaria de conseguir. A conferência é com o tutor.

## Para fixar

No fim, ele deveria conseguir dizer, sem olhar:

- O provedor protege a nuvem; quem entra, a configuração, os dados e o código são meus, mesmo sem servidor.
- Toda credencial tem duas medidas: quanto alcança e por quanto tempo vale. Eu escolho as duas antes de ela vazar.
- "Autenticado" no S3 antigo era o mundo inteiro, e um link assinado é uma chave com prazo.
- IMDSv2 protege a credencial da máquina; quem limita o estrago é o papel.
- No meu stack, a credencial que mais alcança hoje é ___, e ela vence em ___.

Onde isso entra: antes do próximo deploy, ele lista as credenciais do sistema com as duas medidas ao lado e corta a pior.

Próxima: 11.2, Servidor: endurecer uma VPS. Gancho: hoje quase tudo tinha um provedor por baixo; amanhã a máquina é dele, e o firewall que ele liga deixa uma porta passar.
