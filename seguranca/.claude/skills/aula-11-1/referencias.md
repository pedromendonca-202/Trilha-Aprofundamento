# Referências, aula 11.1

Formato dos itens: bullet de três linhas, título, link, por que vale. É esse formato
que o `REFERENCIAS.md` da raiz lê. A prosa fora dos bullets é instrução para você,
o tutor, e não chega ao aluno.

Todas as URLs foram conferidas em 13/12/2026. O flAWS e o flAWS2 só respondem em `http://`: é assim mesmo, são sites estáticos servidos direto do S3, e isso já é parte do desafio.

## Citadas

Link solto no parágrafo em que o assunto aparece. Sem convite, sem cerimônia, sem parar a aula.

**marco `responsabilidade`**

- **Vercel, *Shared Responsibility Model*** — Vercel Docs · ~5 min de leitura
  https://vercel.com/docs/security/shared-responsibility
  A lista do que fica com o cliente, escrita pelo provedor: dados, código, acesso do time, e até o custo de tráfego malicioso que passar da proteção padrão.

- **Supabase, *Shared Responsibility Model*** — Supabase Docs · ~5 min de leitura
  https://supabase.com/docs/guides/deployment/shared-responsibility-model
  Diz com todas as letras que o nível de acesso das tabelas, os segredos e as chaves de API são responsabilidade de quem usa, e que aplicar o que o Security Advisor aponta também é.

- **Railway, *Private Networking*** — Railway Docs · ~2 min de leitura
  https://docs.railway.com/networking/private-networking
  Os nomes `*.railway.internal` e o isolamento por ambiente: é por aqui que banco e worker conversam, sem domínio público.

**marco `iam-minimo`**

- **AWS, *Security best practices in IAM*** — IAM User Guide · ~10 min de leitura
  https://docs.aws.amazon.com/IAM/latest/UserGuide/best-practices.html
  A lista curta que a aula segue: gente por federação, carga de trabalho por papel, MFA, menor privilégio, condições, e apagar o que não se usa.

- **AWS, *GetCallerIdentity*** — AWS STS API Reference · 1 min
  https://docs.aws.amazon.com/STS/latest/APIReference/API_GetCallerIdentity.html
  A frase que surpreende: nenhuma permissão é necessária para chamar, e nem um deny explícito impede. Por isso é a primeira coisa que se faz com uma chave achada.

- **Rhino Security Labs, *AWS IAM Privilege Escalation – Methods and Mitigation*** — rhinosecuritylabs.com · ~20 min de leitura; ~4 min nos métodos 3, 4, 7 e 15
  https://rhinosecuritylabs.com/aws/aws-privilege-escalation-methods-mitigation/
  O catálogo das permissões que viram escada: `iam:CreateAccessKey`, `iam:AttachUserPolicy`, `iam:PassRole` com EC2 ou Lambda. Serve de lista de alarme ao ler uma política.

**marco `storage-publico`**

- **AWS, *Blocking public access to your Amazon S3 storage*** — Amazon S3 User Guide · ~10 min de leitura
  https://docs.aws.amazon.com/AmazonS3/latest/userguide/access-control-block-public-access.html
  Bucket novo nasce bloqueado, e entre conta e bucket vale sempre a configuração mais restritiva.

- **Supabase, *Storage Buckets*** — Supabase Docs · ~4 min de leitura
  https://supabase.com/docs/guides/storage/buckets/fundamentals
  Bucket é privado por padrão; no público, o Storage pula o controle de acesso ao servir o arquivo, e qualquer um com a URL baixa.

**marco `imds`**

- **AWS, *Use the Instance Metadata Service to access instance metadata*** — Amazon EC2 User Guide · ~10 min de leitura
  https://docs.aws.amazon.com/AWSEC2/latest/UserGuide/configuring-instance-metadata-service.html
  O `PUT` que gera o token, o cabeçalho que o leva e a recusa do `PUT` com `X-Forwarded-For`. A 6.3 já citou esta página; aqui, leia pelo lado de quem configura a VM.

- **AWS, *Configure the Instance Metadata Service options*** — Amazon EC2 User Guide · ~8 min de leitura
  https://docs.aws.amazon.com/AWSEC2/latest/UserGuide/configuring-instance-metadata-options.html
  O limite de saltos, de 1 a 64, com a recomendação de 2 para ambiente de contêiner, e qual configuração vence entre conta, imagem e lançamento. É a fonte da pergunta de previsão.

**marco `auditar-conta`**

- **prowler-cloud/prowler** — GitHub, licença Apache-2.0 · ~5 min no README
  https://github.com/prowler-cloud/prowler
  A auditoria em código aberto que a prática opcional usa, com checagens mapeadas ao CIS Benchmark.

- **AWS, *What is IAM Access Analyzer?*** — IAM User Guide · ~6 min de leitura
  https://docs.aws.amazon.com/IAM/latest/UserGuide/what-is-access-analyzer.html
  As três funções que a aula cita: recurso compartilhado com fora, acesso sem uso, e validar ou gerar política.

- **Alessandro Brucato (Sysdig TRT), *LLMjacking: Stolen Cloud Credentials Used in New AI Attack*** — Sysdig, 06/05/2024 · ~12 min de leitura
  https://www.sysdig.com/blog/llmjacking-stolen-cloud-credentials-used-in-new-ai-attack
  Do Laravel vulnerável à credencial de nuvem, e da credencial ao modelo: o "mais de 46 mil dólares por dia" é a estimativa do pior caso, não uma fatura recebida. Diga assim.

**Caso real**

- **Hillai Ben-Sasson e Ronny Greenberg (Wiz Research), *38TB of data accidentally exposed by Microsoft AI researchers*** — Wiz Blog, 18/09/2023 · ~10 min de leitura
  https://www.wiz.io/blog/38-terabytes-of-private-data-accidentally-exposed-by-microsoft-ai-researchers
  O caso inteiro, com a linha do tempo da validade do token (2020, 2021, 2051) e a explicação de por que o Azure não consegue listar nem revogar um Account SAS sozinho.

**Laboratório**

- **Scott Piper, *flAWS*** — flaws.cloud · de 1 h 30 min a 3 h para os seis níveis
  http://flaws.cloud/
  O alvo do laboratório. A própria página diz que tudo roda numa conta só, nos subdomínios dela, e que dá para avançar só pelas dicas. No começo de cada nível ela explica como evitar o erro do anterior: é dali que sai a tabela erro → correção.

## Sugeridas

Regra do relógio: curto (até uns cinco minutos) pode pausar a aula colado ao marco; longo, um só, no fechamento.

Não há vídeo curto nesta aula: os que existem sobre IAM são tutoriais de console, e montar a conta é da Infraestrutura 11.1.

**fechamento**

- **Scott Piper em entrevista, *The Complexities, Configurations, and Challenges in Cloud Security*, ASW #304** — YouTube, canal Security Weekly, 22/10/2024 · 38 min 52 s
  https://www.youtube.com/watch?v=ehK7A0c629g&hl=en&persist_hl=1
  O autor do flAWS sobre separar contas, sobre por que credencial de longa duração continua sendo o problema, e sobre apertar a configuração aos poucos em vez de tudo de uma vez.

- **Scott Piper, *flAWS 2*** — flaws2.cloud · de 2 h a 3 h
  http://flaws2.cloud/
  Para quem terminou o primeiro e gostou: um caminho de atacante, com Lambda e contêineres, e um de defensor, que lê os logs do ataque. O de defensor prepara a 13.1.
