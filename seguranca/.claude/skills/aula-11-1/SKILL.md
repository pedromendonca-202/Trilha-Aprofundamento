---
name: aula-11-1
description: Aula 11.1, Nuvem pelo lado de quem ataca. O que Vercel, Supabase, Railway e AWS protegem e o que fica com o dev, a política de IAM lida pelo estrago possível, papel e credencial temporária no lugar de chave longa, e os três erros que mais vazam (storage aberto, metadados de instância, link de acesso amplo). Carregue apenas quando o estado indicar esta aula.
user-invocable: false
---

# Aula 11.1: Nuvem: responsabilidade compartilhada, IAM e storage

**Goal:** o aluno separa o que Vercel, Supabase, Railway e AWS protegem do que continua com ele, lê uma política de IAM perguntando "o que eu faço com isto se a chave vazar?", troca chave de longa duração por papel com credencial temporária, e reconhece e corrige os três erros que mais vazam dado em nuvem: storage aberto, metadados de instância e link de acesso amplo.

Contexto para discorrer, do seu jeito: o provedor protege a nuvem; você protege o que põe nela. Hardware, rede física e runtime gerenciado são deles. Identidade, configuração, dados e código são seus, e a linha anda conforme o serviço: numa VM você cuida até do sistema operacional; na Vercel, toda rota de API é pública, as variáveis de ambiente são suas e quem entra no time decide o deploy; no Supabase o Postgres e o backup são da plataforma, e o RLS, as chaves e os buckets são seus (M5); no Railway o serviço só ganha domínio público se você gerar um, e há a rede privada `*.railway.internal`. O serverless tira o SSH, não o IAM. A pergunta que organiza tudo: "se alguém tiver X, o que faz?", com X sendo o token do time na Vercel, a `service_role`, a chave da AWS.

IAM pelo atacante. Com uma chave na mão, a primeira chamada é `aws sts get-caller-identity`, que responde mesmo sem permissão nenhuma: quem sou, de que conta. A política tem efeito, ação, recurso e condição; `*` em ação e recurso quer dizer que o dano não tem teto. Algumas ações são escada: `iam:CreateAccessKey` em outro usuário, `iam:AttachUserPolicy`, ou `iam:PassRole` junto com criar uma função Lambda ou uma VM, que deixa o atacante rodar código com um papel mais forte que o dele. A defesa é desenho: conta raiz sem chave de acesso e com MFA; gente entra por federação, com credencial temporária; carga de trabalho usa papel (da VM, da função, da tarefa), nunca chave de usuário; CI e Vercel trocam um token OIDC assinado por credencial de vida curta (8.2). Ação e recurso específicos, com condição. O Access Analyzer valida a política e gera uma a partir do uso real registrado no CloudTrail.

Storage. Bucket novo no S3 nasce com o Block Public Access ligado, e o da conta vence o do bucket. Os erros clássicos sobrevivem assim mesmo: listagem aberta a "Everyone", e a permissão "Any Authenticated AWS User", que quer dizer qualquer pessoa com conta na AWS, não os usuários da sua conta. No Supabase, bucket público serve qualquer objeto a quem souber o caminho; o privado tem policy em `storage.objects` e entrega por `createSignedUrl(caminho, segundos)` (6.4). Link assinado é credencial ao portador: escopo (um objeto), permissão (leitura), validade (minutos); link em geral não se revoga um por vez, e a validade curta é a revogação.

Metadados. Em `169.254.169.254` o serviço entrega à VM as credenciais do papel dela (e o user-data, onde há quem ponha segredo). No IMDSv1 basta um GET. No IMDSv2, antes vem um `PUT` em `/latest/api/token`, o token vai num cabeçalho e o `PUT` com `X-Forwarded-For` é recusado. O limite de saltos da resposta decide se um contêiner na VM recebe o token: com 1, o contêiner em rede bridge fica sem; para VM com contêiner, a AWS recomenda 2. No caso Capital One (6.3), o papel do WAF podia listar e ler os buckets: o dano foi do tamanho da política. IMDSv2 protege a credencial; quem limita o estrago é o papel.

Auditar a conta. Prowler (código aberto) roda centenas de checagens contra o CIS Benchmark; o Access Analyzer mostra acesso sem uso e recurso compartilhado com fora da conta. O motivo para olhar as chaves é dinheiro: no LLMjacking (9.9), credenciais de nuvem roubadas de um Laravel vulnerável foram usadas para consumir modelos, com custo estimado pela Sysdig, no pior caso, acima de US$ 46 mil por dia. Chave sem uso há meses se apaga.

Sala e oficina. A 1.2, a 6.3 (SSRF), a 6.4 (URL assinada), a 8.2 (OIDC) e a 9.9 já foram dadas: referencie. Fica para depois: montar a conta e escrever as políticas (Infraestrutura 11.1), o servidor (11.2), o CloudTrail como trilha de auditoria (13.1).

## Antes de começar

O flAWS, de Scott Piper, autoriza o ataque: tudo roda numa conta dele, nos subdomínios de `flaws.cloud`. Nenhum outro bucket entra, nem "só para ver". A AWS CLI não mora na oficina (a 0.2 não instala nada que guarde credencial): o kit a roda em contêiner. Os níveis 2 e 4 pedem uma conta AWS do aluno; essa credencial nunca entra na oficina. Quem tem conta usa o CloudShell no console; quem não tem lê a dica oficial do nível e segue.

## Marcos

`node .claude/scripts/trilha.js milestone 11.1 <id>`:

- `responsabilidade`: ele diz, para cada plataforma do próprio stack, o que é dela e o que é dele. *Aplicação:* o cliente pergunta "o SaaS roda na Vercel com Supabase, então a segurança é deles, certo?"; quais três coisas continuam com você mesmo sem servidor? Caça quem acha que gerenciado transfere identidade e configuração.
- `iam-minimo`: ele lê uma política pelo estrago possível e troca chave longa por papel temporário. *Conceito:* a chave do job de deploy vazou num log público; a política é `s3:*` em `*`. O que o atacante faz, e o que muda se fosse `s3:PutObject` em `arn:aws:s3:::loja-builds/releases/*` com o CI entrando por OIDC? Caça quem acha que o problema foi só a chave vazar, e não o tamanho e a duração dela.
- `storage-publico`: ele sabe por que "Any Authenticated AWS User" não é "meus usuários", e que link assinado é credencial com escopo, permissão e validade.
- `imds`: ele sabe o que o `169.254.169.254` entrega e o que o IMDSv2 muda. *Previsão, antes:* a VM exige IMDSv2 com limite de salto 1; o app roda em contêiner em rede bridge e tem um SSRF que manda `PUT` com cabeçalho escolhido. O atacante leva as credenciais do papel? E se o app rodasse direto na VM? Caça quem trata IMDSv2 como blindagem e esquece que o papel continua sendo o tamanho do dano.
- `auditar-conta`: ele sabe o que Prowler e Access Analyzer mostram e por que chave de nuvem esquecida vira fatura (LLMjacking).

## Caso real

Microsoft AI Research (Wiz, 18/09/2023). Um repositório público de modelos no GitHub mandava baixar os arquivos por uma URL do Azure Storage com token SAS. O token valia para a conta de storage inteira, não para os arquivos; dava controle total em vez de leitura; entrou no repositório em julho de 2020 com validade em outubro de 2021, e a validade foi estendida até 2051. Na conta havia mais 38 TB, entre eles o backup das estações de dois funcionários, com senhas, chaves e mais de 30 mil mensagens internas do Teams. Esse tipo de token é assinado no cliente com a chave da conta: o Azure não registra que ele existe, e revogar exige trocar a chave da conta. Lição: link é credencial.

## Laboratório

Na oficina, outra janela; o alvo é o flAWS, que autoriza o ataque. Opcional.

1. Use a AWS CLI pelo kit (`./oficina aws ...`), que guarda perfil e arquivos em `~/oficina/labs/flaws/`.
2. Faça os níveis 1 a 6. Comece por descobrir o que serve o site de `flaws.cloud`; daí em diante siga as dicas só quando travar. Nos níveis 2 e 4, conta própria pelo CloudShell ou a dica oficial.
3. Para cada nível, uma linha na tabela: a configuração errada e a correção.
4. Opcional: Prowler numa conta AWS sua, pelo CloudShell, e as cinco piores linhas com a correção.
5. Ao fim, apague `~/oficina/labs/flaws/.aws`, pelo hábito.

Passa se ele chega pelo menos ao nível 4 (as dicas oficiais contam nos níveis 2 e 4) e a tabela erro → correção cobre todos os níveis feitos, com os níveis 5 e 6 ligados a `imds` e `iam-minimo`.

Próxima: 11.2, Servidor: endurecer uma VPS.
