---
name: aula-10-1
description: Aula 10.1, Contas, tokens e a máquina do dev. As contas que dão poder de produção, MFA que resiste a phishing e à fadiga, tokens mínimos, a máquina contra infostealer e iscas que avisam quando algo vaza. Carregue apenas quando o estado indicar esta aula.
user-invocable: false
---

# Aula 10.1: Contas, tokens e a máquina do dev

**Goal:** o aluno inventaria as contas e credenciais que dão poder de produção, as dele e as dos clientes, sabe por que o email é a conta-mestra, põe MFA resistente a phishing onde mais importa, reduz cada token ao escopo e à validade mínimos, protege a máquina contra infostealer sabendo o que cada defesa cobre, e planta iscas que avisam quando algo vaza.

Contexto para discorrer, do seu jeito: abra com uma cena. São dez da noite, e um freelancer baixa um conversor de vídeo "grátis" para terminar uma entrega. O programa funciona. Enquanto converte, copia o que encontra: as senhas salvas no navegador, os cookies, os arquivos `.env` de três clientes. Leva menos de um minuto. Nenhum dos três sistemas tinha falha: o RLS estava certo, os segredos estavam fora do repositório, o servidor estava atualizado. E os três acabaram de ser invadidos, pela mesma porta.

Até aqui a trilha defendeu o sistema. Neste módulo o alvo é quem o constrói. Depois de investigar uma onda de roubos em 2024, a Mandiant escreveu quase a mesma cena: um único notebook de prestador de serviço, infectado, pode dar acesso a várias organizações ao mesmo tempo. O aluno é esse prestador. O fio dos marcos segue o atacante: que contas ele quer, como passa pelo login, que tokens dispensam o login, o que leva quando já está na máquina, e quem mais tem a chave dos clientes.

A aula é de sala. A fluência trabalha nas contas reais dele, fora da oficina, que não tem credencial de propósito. Fica para depois: o agente de código (10.2), repositório malicioso e servidor em localhost (10.3), DNS e registrador por dentro (11.5), alertas e resposta a incidente (13.1 e 13.2).

## Antes de começar

Diga a regra da aula: nenhum valor de senha, token, chave ou código de recuperação entra no chat, nem em print. Só nomes, alcances e datas. E você não decide o que ele revoga nem onde põe passkey: pergunta, aponta o estrago possível e deixa a decisão com ele.

- **Phishing em tempo real** (4.5): a página falsa repassa na hora, ao site verdadeiro, tudo o que a vítima digita.
- **Passkey** (4.5): uma chave guardada no aparelho assina o login, e o navegador só a usa no site em que foi criada.
- **Cookie de sessão** (2.2 e 4.2): o valor que prova "já fiz login". Quem tem uma cópia é atendido como o dono.
- **Token e rotação** (8.1 e 8.2): token é um texto que vale por um login; rotacionar é criar um novo e matar o velho.

## Como explicar

### contas-mestras

**Comece por:** "você esqueceu a senha do GitHub, da Vercel e do Supabase. Para onde vão os três links de recuperação?". Para o mesmo lugar.

**A ideia:** nem toda conta vale igual. Algumas abrem um sistema. Outras abrem *contas*. Uma **conta-mestra** é a que consegue recuperar, trocar ou controlar as demais, e quase todo mundo tem três.

A primeira é o **email**. O "esqueci minha senha" das outras cai nele (4.6); quem lê a sua caixa de entrada troca as senhas uma a uma. A segunda é o **gerenciador de senhas**, que guarda todas. A terceira costuma ser esquecida: o **registrador do domínio**, onde fica o DNS, a lista que diz para onde vai o site e para onde vai o email da empresa. Quem muda essa lista passa a receber o email do domínio, e ainda consegue um certificado HTTPS válido para o site falso. E quem recebe o email volta à primeira.

Depois vêm as contas que abrem produção: GitHub (o código, as automações e os segredos delas), Vercel (variáveis de produção e domínios), Supabase (a chave secreta, que ignora o RLS), Railway, Stripe, o provedor de LLM (uma conta a pagar e os dados que passam por ela).

**Mostre:** o caminho de um email perdido.

```
email principal ──► "esqueci a senha" do GitHub  ──► código e segredos do cliente A e do B
                ├─► "esqueci a senha" da Vercel  ──► variáveis de produção do A, do B e do C
                └─► "esqueci a senha" do registrador ──► DNS ──► email de todos no domínio
```

Agora o inventário dele, com a pergunta da 1.1: *se esta conta cair hoje, o que o atacante faz amanhã, e em quantos clientes?* Preencha a primeira linha com ele e deixe as outras.

| Conta | O que ela abre | Produção de quem |
|---|---|---|
| email principal | a recuperação de todas as outras | de todo mundo |
| GitHub | código, deploy, segredos das automações | clientes A e B |
| provedor de LLM | gasto no cartão; dados enviados ao modelo | os dele |

**Onde confunde:** achar que a conta perigosa é a do servidor. O servidor é um sistema; o email é a porta de todos. E "o meu email não tem nada importante": não precisa ter, basta receber o link.

**Se ele travar:** o chaveiro do prédio. Você pode ter a melhor fechadura no apartamento; quem convence o chaveiro de que é você recebe uma chave nova.

**Para ir mais fundo:** procure o círculo. Se a conta do registrador usa um email do próprio domínio, perder o domínio é perder também o meio de recuperá-lo; use ali um email de fora. Olhe o que recupera o próprio email (telefone, email reserva): eles são mestres também. E confira regras de encaminhamento desconhecidas, um jeito discreto de alguém continuar lendo depois que a senha mudou.

### mfa-phishing

**Comece por:** a pergunta de previsão do marco. Deixe ele se comprometer com as duas respostas.

**A ideia:** o segundo fator enfrenta dois golpes diferentes, e é comum resolver um achando que resolveu os dois.

1. **A página falsa.** A vítima digita a senha e o código num site igual ao verdadeiro. O atacante usa os dois em seguida. O código de seis dígitos estava certo, e foi justamente isso que o ajudou.
2. **O cansaço.** O atacante já tem a senha e fica pedindo. O celular mostra "foi você?" uma vez, dez vezes, às onze da noite. Uma hora alguém aperta "sim" para parar. É a **fadiga de MFA**.

A passkey e a chave física escapam dos dois pelo mesmo motivo: **não há nada para a pessoa entregar**. Não existe código para digitar nem botão para aprovar um login iniciado por outro. O navegador confere o endereço, e no site falso não há chave para usar. A segurança deixou de depender de a pessoa estar atenta.

Falta a metade que quase todo mundo esquece. O atacante escolhe por onde entrar. Se a conta tem passkey *e* aceita SMS, a página falsa diz "a passkey falhou, use o código". **A conta vale o fator mais fraco que ela aceita.**

**Mostre:**

| A conta aceita | Página falsa | Cansaço |
|---|---|---|
| senha e SMS, ou código do aplicativo | entra | não se aplica |
| senha e aprovação no celular | entra, se a vítima aprovar | entra, se ela aprovar uma vez |
| passkey, com SMS como alternativa | entra, pelo SMS | não se aplica |
| **só passkey ou chave física** | **para** | **para** |

E a aprovação que pede para digitar no celular o número que está na tela? Ela esfria o cansaço: quem não está fazendo login não vê número nenhum. Não resolve a página falsa, que mostra o número também.

Na prática: duas passkeys ou chaves por conta-mestra, em aparelhos diferentes, para a perda de um não trancar ninguém. Depois, remover SMS e código das alternativas, quando o serviço deixa. E os códigos de recuperação fora do notebook, porque um programa malicioso lê o arquivo `codigos.txt` como lê qualquer outro. Papel numa gaveta serve.

**Onde confunde:** "código de aplicativo não dá para roubar, ele muda a cada trinta segundos". O repasse leva dois. O código protege contra quem só tem a senha, e isso já vale muito; não protege contra quem está no meio.

**Se ele travar:** a senha dita ao telefone contra a chave que só gira numa fechadura. A primeira funciona na boca de qualquer um. A segunda você pode até tentar usar na porta errada: ela não entra.

**Para ir mais fundo:** a NIST 800-63B-4 define resistência a phishing como impedir que o segredo chegue a um impostor *sem depender da vigilância de quem faz login*, e escreve com todas as letras que o código de uso único não resiste; o mesmo vale para SMS e aprovação no celular, que ela chama de autenticação fora de banda. Se um serviço importante não oferece passkey, ele escolhe o código do aplicativo em vez do SMS e escreve o que compensa: entrar por uma conta que tem passkey, se houver login único, ou tirar dali o que não precisa estar.

### tokens-minimos

**Comece por:** "você tem passkey em tudo. Amanhã de manhã, o seu script de deploy roda sozinho no servidor. Ele usou a sua passkey?". Não. Usou um token.

**A ideia:** token é um login já resolvido. Quem apresenta o texto entra: sem senha, sem passkey, sem aviso no celular. Ele existe para programas, e por isso a pergunta de MFA não serve para ele. As perguntas são outras duas: **o que ele alcança** (escopo) e **até quando vale** (validade).

O GitHub mostra bem a diferença, porque tem dois tipos de token pessoal, o PAT. O **clássico** herda o seu alcance: com o escopo `repo`, lê e escreve em todo repositório que a sua conta alcança, os seus e os de cada cliente. O **fine-grained** começa do zero: você escolhe os repositórios, depois a permissão em cada assunto, depois a data em que ele morre. É o que o GitHub recomenda, com expiração.

E há um caso em que você não cria token nenhum. Dentro do GitHub Actions, o GitHub cria um para cada job, o `GITHUB_TOKEN` (8.6). Ele só alcança o repositório do workflow e expira quando o job acaba. Para outro repositório ele não serve: aí, sim, um fine-grained.

**Mostre:** o mesmo trabalho, ler um repositório para gerar documentação, e o que acontece quando o token vaza.

```
clássico, escopo repo, sem data
  vazou → lê e escreve nos 23 repositórios que você alcança, de 4 clientes, para sempre

fine-grained, loja-docs, Contents: read, expira em 90 dias
  vazou → lê 1 repositório, por no máximo 90 dias
```

Agora a pergunta que surpreende: onde estão os tokens que ele *não* criou à mão? Cada CLI em que ele fez login guardou um.

| Ferramenta | Onde o login costuma ficar |
|---|---|
| `gh` | no cofre de credenciais do sistema; sem cofre, em arquivo de texto |
| `vercel` | no arquivo `auth.json`, na pasta de dados da CLI |
| `supabase` | no cofre do sistema; sem cofre, em `~/.supabase/access-token` |
| `npm` | no `~/.npmrc` |

O cofre ajuda contra quem copia arquivos. Contra um programa rodando como ele, ajuda pouco: `gh auth token` imprime o token para quem pedir. Em agosto de 2025, versões adulteradas do pacote Nx fizeram isso em máquinas de desenvolvedores: um `postinstall` (8.3) procurava `.env` e chaves SSH e colhia a saída de `gh auth token` e o `.npmrc`.

Complete a lista com o que dá acesso sem parecer token: aplicativos autorizados na conta ("entrar com GitHub" em alguma ferramenta de 2022), chaves SSH, *deploy keys* (chaves presas a um repositório) e sessões abertas em aparelhos antigos. O registro de segurança da conta mostra o que mudou, quando e de onde.

**Onde confunde:** "só leitura não faz mal". Leitura leva o código, e o que esqueceram dentro dele. E "criei com login de passkey, então é forte": a passkey protegeu o momento da criação. O texto que saiu dali vale para quem o tiver.

**Se ele travar:** a chave-mestra do hotel e o cartão de um quarto que vence no dia da saída. Perder qualquer um dos dois é chato. A diferença é quantos quartos você vai ter de verificar.

**Para ir mais fundo:** no fine-grained, um token tem um só conjunto de permissões, que vale para todos os repositórios escolhidos; leitura num e escrita noutro pedem dois tokens. Ele também só alcança repositórios de um dono, uma pessoa ou uma organização: quatro clientes, quatro tokens. O fine-grained ainda tem buracos: não funciona em repositório de organização em que a pessoa é só colaborador externo. Nesse caso, peça ao cliente uma *deploy key* ou um GitHub App, ou entre como membro, antes de cair no clássico. O GitHub também apaga sozinho o token sem uso há um ano, o que não substitui a data.

### infostealer

**Comece por:** a cena da abertura. "O conversor rodou por um minuto. Faça a lista do que ele levou. E agora: o que disso a sua passkey protege?"

**A ideia:** *infostealer* é o programa malicioso que não quebra nada. Ele entra, copia e vai embora. Leva as senhas salvas no navegador, os **cookies de sessão**, carteiras de criptomoeda e arquivos com cara de segredo, como `.env` e chaves.

O cookie é o mais valioso. Ele é a prova de que o login *já aconteceu*, com o segundo fator incluído. Quem o copia não precisa entrar; ele continua de onde a pessoa estava. **MFA protege a porta. A sessão aberta já está do lado de dentro.**

Foi assim no CircleCI, em dezembro de 2022. Um programa malicioso, que o antivírus não detectou, roubou do notebook de um engenheiro uma sessão já autenticada com dois fatores. O atacante a usou de outro lugar e chegou à produção. E a senha roubada também dura: em 2024, credenciais colhidas por infostealers, algumas de 2020, abriram contas de clientes da Snowflake que não tinham MFA. Cerca de 165 organizações foram avisadas.

**Mostre:** o que cada defesa cobre. Esconda a terceira coluna e peça que ele a preencha.

| Defesa | Ajuda contra | Não ajuda contra |
|---|---|---|
| sistema, navegador e antimalware atualizados | a infecção comum | a amostra nova, como a do CircleCI |
| nada de programa pirata; só extensão com motivo | a porta de entrada preferida | um pacote npm adulterado |
| gerenciador de senhas, nenhuma senha salva no navegador | a cópia em massa das senhas | o roubo dos cookies |
| um perfil de navegador por cliente | extensão ou clique errado que alcança a conta errada | um programa que lê o disco, e lê todos os perfis |
| disco cifrado (BitLocker no Windows, FileVault no macOS) | o notebook roubado, desligado | o notebook infectado, ligado |
| passkey | a senha roubada | a sessão já aberta |

Nenhuma linha fecha tudo. Por isso existe a última peça, que não impede nada e avisa. Um **canarytoken** é uma credencial falsa que só existe para ser roubada:

```
# ~/projetos/backup-cliente-2024/.env        ← isca, gerada em canarytokens.org
AWS_ACCESS_KEY_ID=AKIAIOSFODNN7EXAMPLE
AWS_SECRET_ACCESS_KEY=wJalrXUtnFEMI/K7MDENG/bPxRfiCYEXAMPLEKEY
```

A chave não abre nada. Ninguém honesto a usaria. Quando alguém a testa, chega um email. O alerta diz uma coisa muito específica: *alguém tem uma cópia do que estava nesta pasta*. Se a falsa saiu, trate as verdadeiras ao lado dela como vazadas: rotacione (8.2) e responda como incidente (13.2).

Há também a isca em forma de configuração de MCP. O arquivo parece dar a um agente acesso a infraestrutura, e avisa quando um cliente se conecta ou chama uma ferramenta, conforme a escolha na criação.

**Onde confunde:** "removi o vírus, estou seguro". Remover apaga o programa, não a cópia que já viajou. De uma máquina limpa, o trabalho é encerrar todas as sessões, revogar os tokens e trocar as chaves. E a isca avisa no *uso*, não na leitura: silêncio não prova que ninguém copiou.

**Se ele travar:** a pulseira da festa. O segurança pediu documento e conferiu a lista, na entrada. Lá dentro, quem está com a pulseira circula. O infostealer não engana o segurança; ele tira uma cópia da pulseira.

**Para ir mais fundo:** extensão de navegador lê as páginas em que tem permissão, então um perfil sem extensões para os painéis de produção vale mais do que parece. O CircleCI passou a pedir autenticação extra para quem chega à produção, justamente para o dia em que a sessão for roubada (a reautenticação da 4.2).

### equipe-e-cliente

**Comece por:** "o projeto terminou há seis meses. Se eu abrir o seu notebook agora, ainda consigo publicar no site daquele cliente?".

**A ideia:** duas perguntas resolvem quase tudo: **de quem é a conta** e **o que acontece quando alguém sai**.

A conta de produção é do cliente, criada com o email dele, com duas pessoas dele como donas, as duas com MFA forte. O dev entra como *convidado*, com a conta pessoal dele e o menor papel que serve. Parece burocracia, e é o que faz a saída ser um clique em "remover". Na versão improvisada, o dev criou tudo no nome dele, ou todos usam a mesma senha; aí sair quer dizer migrar o sistema inteiro.

Sair tem duas partes, e a segunda é a que falta. Remover o acesso tira a pessoa. Não tira o que ela *copiou*: a chave do banco continua no `.env` do notebook. Por isso, saiu alguém, **rotaciona-se todo segredo que passou pela máquina dela**. Inclusive quando quem sai é ele.

**Mostre:** a lista de entrega, do jeito que ele pode usar.

```
Entrega do projeto Loja da Ana
[ ] Ana e o sócio são donos na Vercel, no Supabase, no GitHub e no registrador, com MFA forte
[ ] meu usuário foi removido dos quatro
[ ] tokens e deploy keys que criei: revogados (docs-bot, deploy-loja)
[ ] chave secreta do Supabase, chave do LLM e segredo do webhook: rotacionados pela Ana
[ ] .env da loja apagado do meu notebook
```

Mais duas portas moram aqui. A primeira são os **previews**: cada push na Vercel publica uma versão de teste num endereço próprio. Preview com dado real e sem proteção é vazamento. A opção recomendada, a *Standard Protection*, exige login em tudo, menos nos domínios de produção. A segunda é **a conversa**, o ataque mais barato de todos: o "suporte da plataforma" que pede um código, o "recrutador" que manda um projeto para rodar (10.3). Suporte de verdade não pede senha nem código. Na dúvida, desligue e procure a empresa pelo canal oficial.

**Onde confunde:** "removi o acesso dele, acabou". Acabou para a conta. Para a chave que ele copiou, nada mudou.

**Se ele travar:** devolver a chave do apartamento ao sair é remover o acesso. Trocar a fechadura é rotacionar. Você faz o segundo porque não sabe quantas cópias da chave foram feitas.

**Para ir mais fundo:** a Vercel oferece um segredo que deixa automações passarem pela proteção dos previews. Ele vale em todos os deployments do projeto até ser revogado: é mais um token, e entra no inventário com dono e motivo. A operação da entrega ao cliente está na Infraestrutura 13.2.

## Marcos

`node .claude/scripts/trilha.js milestone 10.1 <id>`:

- `contas-mestras`: ele lista as contas que alcançam produção, a de quem e de quantos clientes, e sabe por que o email e o registrador recuperam as outras.
- `mfa-phishing`: ele sabe por que passkey e chave física resistem e código e aprovação não, e que o fator mais fraco cadastrado decide. *Previsão, antes:* ele tem código de aplicativo no GitHub e cai num site idêntico ao login, que pede senha e código. O atacante entra? E se fosse passkey? Caça quem acha que qualquer segundo fator para phishing.
- `tokens-minimos`: ele sabe ler escopo e validade de um token e onde as CLIs guardam o login. *Aplicação:* um workflow de deploy roda no repositório do app, precisa ler o código dele e escrever releases em outro repositório; que credencial cada parte usa, e com que validade? (Para ler o próprio repositório, o `GITHUB_TOKEN`, que o GitHub cria e que expira com o job; para o outro, um fine-grained só dele, com escrita em Contents e data de expiração.) Caça quem cria PAT clássico sem expiração "porque funciona em tudo".
- `infostealer`: ele sabe o que o infostealer leva, por que o cookie de sessão dispensa o MFA, o que cada defesa cobre e o que o alerta da isca quer dizer. *Conceito:* ele tem passkey em tudo e o notebook é infectado; o que o atacante consegue mesmo assim? Caça quem acha que MFA forte protege a sessão já aberta.
- `equipe-e-cliente`: ele sabe de quem é cada conta de cliente, como entra e como sai, por que a saída rotaciona segredos, e o que a proteção de previews cobre.

## Caso real

Uber, setembro de 2022. Um prestador de serviço tinha o dispositivo pessoal infectado por um programa malicioso, e a senha corporativa dele foi, segundo a empresa, provavelmente comprada depois disso. O atacante tentou entrar várias vezes. Cada tentativa gerou um pedido de aprovação no celular do prestador. Ele não aprovou; depois, aprovou um. Dali o atacante chegou a contas de outros funcionários, ao G-Suite, ao Slack e ao painel em que a empresa recebe relatos de falhas. A Uber atribuiu o ataque a um grupo ligado ao Lapsus$. Conte depois de `infostealer`, porque junta os dois golpes da aula: o programa malicioso entregou a senha, e o cansaço entregou o segundo fator. Com passkey, não haveria pedido para aprovar.

## Fluência

Nas contas reais dele, fora da oficina. Uns 40 minutos, mais a espera do alerta.

1. Ele escreve o `contas-e-tokens.md`, fora de qualquer repositório e de pasta sincronizada com terceiros. Para cada conta: a produção de quem ela alcança, o tipo de MFA, os tokens e aplicativos autorizados com escopo e validade, e quem mais tem acesso. Cola aqui só a estrutura e os nomes, sem valores.
2. Ativa passkey ou chave física nas contas-mestras que oferecem, e tira as alternativas fracas onde dá.
3. Revoga ou reduz o que não reconhece ou não usa. *Se algo parar de funcionar*, isso é informação: aquele token tinha um dono; ele recria com escopo e data, e anota.
4. Cria dois canarytokens, uma chave AWS num `.env` de isca no notebook e uma configuração de MCP, e dispara cada um uma vez. Para a chave AWS, dentro da oficina:

   ```
   docker run --rm -e AWS_ACCESS_KEY_ID=<id da isca> -e AWS_SECRET_ACCESS_KEY=<segredo da isca> \
     -e AWS_DEFAULT_REGION=us-east-1 amazon/aws-cli sts get-caller-identity
   ```

   *Esperado:* uma resposta da AWS, com identidade ou com erro de permissão, e o email em 2 a 30 minutos. *Se vier `InvalidClientTokenId`*, o id foi copiado errado; *se vier `SignatureDoesNotMatch`*, foi o segredo. Para a de MCP, o `referencias.md` diz como.

**Passa se:** toda conta-mestra tem MFA resistente a phishing, ou o motivo escrito de por que não dá e o que compensa; nenhum token fica sem expiração sem motivo escrito; ao menos um acesso foi revogado ou reduzido; os dois alertas chegaram. Registre com `fluencia 10.1 passou|nao-passou <tentativas>`.

## Para fixar

No fim, ele deveria conseguir dizer, sem olhar:

- Quem tem o meu email tem todas as contas que se recuperam por ele.
- A minha conta vale o fator mais fraco que ela aceita, não o mais forte que eu cadastrei.
- Um token se mede pelo estrago de ele vazar: o que alcança e até quando.
- MFA protege o login. Quem copiou a minha sessão não faz login.
- Se a isca disparou, as chaves verdadeiras ao lado dela também saíram.

Onde isso entra: na próxima proposta, uma linha dizendo que as contas são do cliente e ele entra como convidado; na próxima entrega, a lista de saída preenchida.

Próxima: 10.2, O agente de código como superfície. Gancho: hoje as chaves ganharam escopo, data e isca; na próxima, o funcionário que roda comandos com todas elas na mão é o agente de código.
