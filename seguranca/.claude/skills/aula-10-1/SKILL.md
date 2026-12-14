---
name: aula-10-1
description: Aula 10.1, Contas, tokens e a máquina do dev. As contas que dão poder de produção, MFA que resiste a phishing e à fadiga, tokens mínimos, a máquina contra infostealer e iscas que avisam quando algo vaza. Carregue apenas quando o estado indicar esta aula.
user-invocable: false
---

# Aula 10.1: Contas, tokens e a máquina do dev

**Goal:** o aluno inventaria as contas e credenciais que dão poder de produção, as dele e as dos clientes, sabe por que o email é a conta-mestra, põe MFA resistente a phishing onde mais importa, reduz cada token ao escopo e à validade mínimos, protege a máquina contra infostealer sabendo o que cada defesa cobre, e planta iscas que avisam quando algo vaza.

Contexto para discorrer, do seu jeito: abra pela conta, não pelo servidor. Quem entrega para vários clientes guarda num notebook o que um atacante levaria meses para conseguir: GitHub (código, Actions e os segredos delas), Vercel (variáveis de produção e domínios), Supabase (a chave secreta, que fura o RLS da 5.2), Railway, a chave do provedor de LLM (conta a pagar e dados que passam por ela), Stripe, registrador e DNS (quem muda o DNS recebe o email do domínio e emite certificado, 11.5), o gerenciador de senhas e o email principal. O email é a conta-mestra porque o "esqueci minha senha" de todas as outras cai nele (4.6). A pergunta de cada linha do inventário é a do atacante da 1.1: se esta conta cair hoje, o que ele faz amanhã, e em quantos clientes?

MFA: a 4.5 mostrou o proxy de phishing. Código TOTP e SMS são digitados pela vítima num site falso e repassados na hora; push é aprovado por cansaço. A NIST 800-63B-4 define resistência a phishing como proteger o segredo de um verificador impostor sem depender da vigilância do usuário, e diz com todas as letras que OTP não é resistente. Passkey e chave física são: a assinatura sai presa à origem, e no site falso não há o que assinar. O atacante escolhe o fator mais fraco que a conta aceita, então SMS ou TOTP ainda cadastrados como alternativa continuam sendo a porta. Duas chaves (uma de reserva) e códigos de recuperação fora do notebook, num lugar que um malware no disco não lê.

Tokens: o PAT clássico do GitHub alcança todo repositório que o dono alcança; o fine-grained escolhe repositórios, permissões por recurso e data de expiração, e é o que o GitHub recomenda, junto com expiração. As CLIs (`gh`, `vercel`, `supabase`) guardam o login no home ou no chaveiro do sistema, e é lá que o malware procura: o `postinstall` do Nx comprometido (ago/2025) colhia `gh auth token` e o `.npmrc` (8.3). Contam também os OAuth Apps e GitHub Apps autorizados (token que você não vê), as chaves SSH e deploy keys esquecidas e as sessões ativas; o log de segurança da conta mostra o que mudou e de onde.

Infostealer: malware que copia senhas salvas, cookies de sessão, carteiras e arquivos como `.env`. Cookie de sessão é MFA já feito. No CircleCI (dez/2022), um malware que o antivírus não detectou roubou do notebook de um engenheiro uma sessão de SSO com 2FA válida, e dali o atacante chegou à produção. Na Snowflake (2024), credenciais roubadas por infostealer, algumas antigas, entraram em contas de clientes sem MFA, e cerca de 165 organizações foram notificadas. Diga o que cada defesa cobre: sistema e navegador atualizados e antimalware ligado reduzem a infecção; nada de software pirata nem extensão sem motivo, porque extensão lê as páginas; perfil de navegador por cliente limita o que uma extensão ou um clique errado alcança, não o que um malware no disco lê; disco cifrado protege o notebook roubado, não o infectado; gerenciador de senhas no lugar de senha salva no navegador. Contra o que passar, a isca: um canarytoken é uma credencial falsa (chave AWS num `.env` de isca, configuração de MCP falsa) que avisa quando alguém a usa. Ninguém legítimo a usa, então o alerta é sinal forte, e alerta disparado é incidente: rotacionar (8.2) e responder (13.2).

Equipe e cliente: a conta de produção é do cliente, com dois donos com MFA, e o dev entra como membro convidado com papel mínimo (a operação disso é da Infraestrutura 13.2). Sair do projeto é remover o próprio acesso e rotacionar todo segredo que passou pela sua máquina. Preview com dado real e sem proteção é vazamento: a Standard Protection da Vercel protege tudo menos os domínios de produção. E o ataque mais barato é a conversa: falso suporte pedindo código, falso recrutador (10.3).

Sala, sem oficina. A fluência é sobre as contas reais dele e roda fora da oficina, que não tem credencial de propósito; só o disparo de teste da isca pode rodar lá. Referencie 4.5, 4.2, 4.6, 8.1 e 8.2. Fica para depois: o agente de código (10.2), repositório malicioso e localhost (10.3), DNS e registrador (11.5), alertas e resposta (13.1 e 13.2).

## Antes de começar

Nenhum valor de token, senha, código de recuperação ou chave entra no chat, nem em print. O `contas-e-tokens.md` mora fora de qualquer repositório e de pasta sincronizada com terceiros, e só lista nomes, escopos e datas. Você não decide o que ele revoga nem em que conta põe passkey: pergunta, aponta o raio de explosão e deixa a decisão com ele.

## Marcos

`node .claude/scripts/trilha.js milestone 10.1 <id>`:

- `contas-mestras`: ele lista as contas que alcançam produção, a de quem e de quantos clientes, e sabe por que o email recupera todas.
- `mfa-phishing`: ele sabe por que passkey e chave física resistem e código e push não, e que o fator mais fraco cadastrado decide. *Previsão, antes:* ele tem TOTP no GitHub e cai num site idêntico ao login, que pede senha e código. O atacante entra? E se fosse passkey? Caça quem acha que qualquer segundo fator para phishing.
- `tokens-minimos`: ele sabe ler escopo e validade de um token e onde as CLIs guardam o login. *Aplicação:* um workflow de deploy precisa ler um repositório e escrever releases em outro; que token ele cria, e com que expiração? Caça quem cria PAT clássico sem expiração "porque funciona em tudo".
- `infostealer`: ele sabe o que o infostealer leva, por que cookie de sessão contorna o MFA e o que cada defesa da máquina cobre. *Conceito:* ele tem passkey em tudo e o notebook é infectado; o que o atacante consegue mesmo assim? Caça quem acha que MFA forte protege a sessão já aberta.
- `equipe-e-cliente`: ele sabe de quem é cada conta de cliente, como entra e como sai, e o que a Deployment Protection cobre.

## Caso real

Uber (set/2022): a senha corporativa de um prestador provavelmente foi comprada depois que malware infectou o dispositivo pessoal dele. O atacante tentou o login várias vezes, cada tentativa gerou um pedido de aprovação de 2FA, e um foi aceito. Dali chegou a outras contas, ao G-Suite, ao Slack e ao painel do HackerOne da empresa; a Uber atribuiu o ataque a um grupo ligado ao Lapsus$. Lição: o malware entregou a senha e o push entregou o segundo fator; passkey teria parado a segunda metade.

## Fluência

Ele escreve o `contas-e-tokens.md`: para cada conta, a produção de quem ela alcança, o tipo de MFA, tokens e apps autorizados com escopo e validade, quem mais tem acesso. Cola aqui só a estrutura e os nomes, sem valores. Depois ativa passkey ou chave física nas contas-mestras que oferecem, revoga ou reduz o que não reconhece e cria dois canarytokens (chave AWS num `.env` de isca no notebook e configuração de MCP), disparando cada um uma vez para ver o alerta chegar; o alerta da chave AWS pode levar até meia hora. **Passa se:** toda conta-mestra tem MFA resistente a phishing, ou o motivo escrito de por que não dá e o que compensa; nenhum token fica sem expiração sem motivo escrito; ao menos um acesso foi revogado ou reduzido; os dois alertas chegaram. Registre com `fluencia 10.1 passou|nao-passou <tentativas>`.

Próxima: 10.2, O agente de código como superfície. Gancho: hoje as chaves ficaram com escopo e com isca; na próxima, o funcionário que roda comandos com todas elas na mão é o agente de código.
