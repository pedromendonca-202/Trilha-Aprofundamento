---
name: aula-4-4
description: Aula 4.4, Login social, vinculação de contas, BFF e SSO corporativo; o takeover por vinculação de email não verificado, todos os caminhos de login documentados, onde ficam os tokens num app de navegador (RFC 10017), as duas sessões do login federado e o que responder quando um cliente empresa pede SAML e SCIM. Carregue apenas quando o estado indicar esta aula.
user-invocable: false
---

# Aula 4.4: Login social, vinculação de contas, BFF e SSO corporativo

**Goal:** o aluno nunca vincula contas por email não verificado, lista todos os caminhos de login do sistema com os controles de cada um, decide onde ficam os tokens num app de navegador sabendo o que cada padrão da RFC 10017 expõe, separa a sessão do app da sessão do provedor e responde a um cliente empresa que pede SSO com um provedor de SAML ou OIDC e SCIM, nunca com SAML feito à mão.

Contexto para discorrer, do seu jeito: na 4.3 o fluxo ficou certo, pacote por pacote. O Google respondeu "esta pessoa é o usuário 1076..., e o email dela é `ana@clinica.com.br`". Agora o app consulta o banco e acha uma conta com esse email. É a mesma Ana? A resposta parece óbvia, e é aí que a conta dela cai. O protocolo pode estar perfeito: a falha está na decisão que o app toma depois, e essa decisão quase sempre foi escrita em três linhas, por um agente, sem ninguém pensar nela.

A aula segue a vida do login depois da resposta do provedor. De quem é a conta? Quantas outras portas abrem essa mesma conta? Onde fica guardado o que o provedor entregou? O que acontece quando a pessoa sai? E, no fim, a pergunta que chega numa reunião de venda: "vocês têm SSO?".

Sala, com fluência em texto; reserve uns quinze minutos para ela. Se o tempo apertar, o `sessao-federada` pode ser mais curto. Fica para depois: MFA em todos os caminhos (4.5), recuperação (4.6), dependência comprometida (8.3), MCP (9.7).

## Antes de começar

- **Provedor de identidade** (4.3): quem confere a senha no lugar do seu app e devolve um documento assinado, o ID token. Google, Entra ID e Okta são provedores.
- **`sub` e emissor** (4.3): o `sub` é o número do usuário dentro daquele provedor; o emissor (`iss`) diz qual é o provedor. Os dois juntos identificam uma pessoa. O email é só um dado que veio junto.
- **Caminhos A e B** (2.2): no A, o JavaScript da página consegue ler o token; no B, o token fica no servidor e o navegador tem só um cookie `HttpOnly`.
- **Código malicioso na sua página** (2.4): pode vir de um XSS ou de um pacote npm comprometido. Para o navegador, ele é o seu app.

Pergunte quais botões de login o sistema dele mostra. A resposta vira o exemplo da aula e a matéria-prima da fluência.

## Como explicar

### vincular-por-email

**Comece por:** a pergunta de previsão do marco. Deixe ele se comprometer antes de qualquer explicação.

**A ideia:** quando alguém entra pelo Google pela primeira vez, o app precisa decidir: conta nova, ou mais uma forma de entrar numa conta que já existe? Ligar as duas coisas se chama **vincular contas**. Quase todo código faz isso pelo email, porque é o dado que os dois lados têm em comum.

Só que "mesmo email" só significa "mesma pessoa" se **os dois lados** provaram que a pessoa controla aquela caixa. Provar é simples: mandar um link para o endereço e esperar o clique. Sem isso, o email é só um texto que alguém digitou. E a prova pode faltar de qualquer um dos lados:

- **Falta do lado do provedor.** O atacante abre, num provedor que não confere, uma conta com o email da vítima, e entra no seu app. O app confia, vincula, e ele está dentro da conta dela.
- **Falta do lado do seu app.** O atacante chega antes. Cria no seu app uma conta com o email da vítima e uma senha dele, sem confirmar. Semanas depois a vítima entra pelo Google, e o app junta as duas. Isso se chama **pre-account takeover**: a conta foi tomada antes de a dona existir no sistema.

**Mostre:** o segundo caso, no banco. É o menos intuitivo.

```
03/03  atacante se cadastra: ana@clinica.com.br + senha dele, e não confirma o email
       usuarios     id=u_71   email=ana@clinica.com.br   confirmado=não
       formas       u_71 → senha (do atacante)

04/04  Ana clica em "Entrar com Google" (o Google conferiu o email dela)
       código do app:  achou alguém com este email? então vincula
       formas       u_71 → senha (do atacante)      ← continua valendo
                    u_71 → google, sub=1076...

05/04  Ana cadastra os pacientes. O atacante entra com a senha dele e lê tudo.
```

Pergunte em que linha a Ana errou. Em nenhuma. A regra que conserta: **só vincula quando o email está verificado dos dois lados; se a conta antiga nunca confirmou o email, a senha dela é descartada e as sessões abertas são encerradas antes de vincular.** As sessões entram na regra porque este app deixa usar a conta sem confirmar: o atacante pode estar logado desde março, e apagar a senha não o tira de lá. Com dúvida, peça à pessoa que entre primeiro pelo jeito antigo e vincule de dentro, já logada.

A segunda metade da regra é sobre guardar. Na sua tabela, o usuário é o seu próprio UUID, e cada forma de entrar aponta para ele pelo par emissor mais `sub`. O email fica como dado de contato: ele muda, e dois provedores podem afirmar o mesmo email para pessoas diferentes.

**Onde confunde:** "mas o Google verificou o email". Verificou, e o ataque funcionou assim mesmo, porque o lado que não verificou foi o seu. A verificação do provedor protege a entrada da Ana; não diz nada sobre quem criou a conta que já estava lá.

O mesmo engano aparece no Supabase com outra roupa. Ele faz a vinculação certa sozinho: descarta o que não foi confirmado. Mas há uma opção no painel, *Confirm email*, que muita gente desliga para o cadastro ficar mais rápido. Desligada, o Supabase faz mais do que deixar de conferir: passa a **marcar todo email como confirmado** no banco. A defesa procura contas não confirmadas, e não existe mais nenhuma. Peça que ele veja como está o projeto dele, e nos dois ambientes: no Supabase local, a confirmação vem desligada (`auth.email.enable_confirmations`).

**Se ele travar:** um hotel reserva o quarto 12 "em nome de Ana" por telefone, sem pedir documento, e entrega uma chave a quem ligou. No dia seguinte a Ana verdadeira chega com a identidade na mão e recebe outra chave do mesmo quarto. Conferir o documento dela não recolhe a primeira chave, nem tira do quarto quem já entrou.

**Para ir mais fundo:** o Supabase vincula automaticamente identidades com o mesmo email, cita o pre-account takeover na doc e, para evitá-lo, remove as identidades não confirmadas da conta no momento de vincular. Conta que entra por SAML ele não vincula nunca; por isso a doc avisa que o email deixa de ser único e manda usar o UUID. O primeiro caso também é real: em 2023, a Descope mostrou que no Azure AD (hoje Entra ID) o administrador de qualquer tenant (a organização de um cliente dentro do Entra ID) escrevia o email que quisesse na conta, sem verificação, e apps que confiavam nesse campo caíam (nOAuth). O segundo foi medido em 2022: de 75 serviços populares, pelo menos 35 aceitavam alguma forma de sequestro antes do cadastro. No ASVS, é o 6.8.1.

### caminhos-de-login

**Comece por:** "de quantos jeitos diferentes alguém consegue acabar logado no seu sistema?". Espere a lista dele e conte os que faltaram.

**A ideia:** a conta é uma só, e cada forma de entrar é uma porta para ela. Quem ataca testa todas e fica com a mais fraca. Não adianta a porta da senha ter limite de tentativas e segundo fator se a do código por SMS não tem nenhum dos dois.

As portas esquecidas não são descuido bobo; elas aparecem quando alguém liga um recurso e não liga os controles junto: o magic link habilitado para testar, o login antigo que ficou para dois clientes, o código por email do app mobile. Por isso a defesa começa com papel: uma lista, e em cada linha o que se confere **antes de criar sessão** e **antes de vincular**.

**Mostre:** a lista de um sistema de clínicas. Peça que ele ache a porta do atacante.

| Caminho | Prova pedida | Limite de tentativas | Segundo fator | Vincula a conta existente? |
|---|---|---|---|---|
| Senha | senha | por conta e IP | pede | não se aplica |
| Google | ID token | do Google | pede | só com email verificado dos dois lados |
| Magic link | clique no email | por email | **não pede** | é o próprio email |
| Código por SMS | 6 dígitos | **nenhum** | **não pede** | pelo telefone |

O atacante esquece a senha e o Google. Vai no código por SMS: seis dígitos, sem limite, é tentar até acertar. A tabela é o produto do marco, e a fluência de hoje é fazer a dele.

**Onde confunde:** "o segundo fator está ligado". Ligado onde? MFA é uma exigência de cada porta, não uma propriedade da conta. E o "esqueci minha senha" também é um caminho de login (4.6).

**Se ele travar:** abram juntos o painel do provedor de autenticação dele. Cada método habilitado é uma porta, mesmo que a tela não mostre o botão: a API continua aceitando.

**Para ir mais fundo:** o ASVS pede as duas metades no nível 2: todos os caminhos documentados com controles e força (6.1.3), e nenhum caminho fora do documento (6.3.4).

### bff-e-tokens

**Comece por:** "um pacote que o seu app usa foi comprometido, e agora roda um script malicioso na sua página. O que ele leva?". A resposta depende de onde o token mora, e é a decisão da 2.2 com OAuth no meio.

**A ideia:** a RFC 10017 (agosto de 2026) trata exatamente deste cenário e descreve três jeitos de montar um app de navegador. A diferença entre eles é **quem conversa com o provedor e quem segura os tokens**.

Comece pelo mais comum, o **cliente só no navegador**: o JavaScript faz o login e guarda os tokens. O script malicioso lê e manda embora. "Então eu escondo bem o token", responde todo mundo, e aqui está a ideia do marco: **ele não precisa do seu token**. O script roda na sua origem, e para o provedor ele *é* o seu app. Ele abre um login novo, escondido num iframe invisível (uma página dentro da página); a pessoa já tem sessão no provedor, que responde sem perguntar nada; e o script fica com tokens novos, só dele. Memória em vez de `localStorage`, token curto, rotação do refresh token: nada disso alcança um par que o atacante pediu por conta própria.

O que muda o jogo é tirar do navegador a capacidade de completar o login. No **BFF** (*backend for frontend*), quem faz o login é o seu servidor, que tem um segredo próprio para se identificar ao provedor. Mesmo que o script consiga um código de autorização, não consegue trocá-lo por token, porque não tem o segredo. O navegador só recebe um cookie `HttpOnly`. O terceiro padrão fica no meio: no **backend mediador**, o servidor faz o login e guarda o refresh token, mas entrega o access token ao JavaScript.

**Mostre:**

| Com código malicioso na página, ele consegue... | Só no navegador | Backend mediador | BFF |
|---|---|---|---|
| levar o refresh token | sim | não | não |
| levar o access token | sim | **sim** | não |
| pedir tokens novos, só dele | **sim** | não | não |
| agir como a pessoa enquanto a página está aberta | sim | sim | **sim** |

Leia a última linha em voz alta: ela é "sim" em todas. A RFC diz que nada impede isso, a não ser não executar o código malicioso. O BFF não neutraliza o XSS; ele reduz "usar a conta por dias, de outra máquina" a "agir enquanto a aba estiver aberta".

O preço: um servidor a mais no caminho de toda chamada. A RFC recomenda fortemente o BFF para aplicações de negócio, sensíveis ou com dado pessoal. É o caminho B, o do painel admin do Balcão.

**Onde confunde:** "guardo na memória e ligo a rotação, então estou seguro". As duas só dificultam o roubo do token que *você* pediu. O ataque que importa pede outro.

**Se ele travar:** pense no crachá de um prédio. Esconder o seu crachá não ajuda se a pessoa consegue ir à portaria, dizer que é você e sair com um crachá novo. No BFF, a portaria só atende o seu servidor, que leva uma senha própria.

**Para ir mais fundo:** o DPoP (RFC 9449) prende o token a um par de chaves do cliente, então um token copiado não funciona sem a chave. Ajuda contra a cópia, e não contra o login novo: o atacante usa um par de chaves dele e recebe tokens presos à chave dele. A RFC também mostra por que a rotação falha mesmo contra o roubo simples: o script manda cada refresh token novo para o servidor do atacante, que espera o app parar de renovar (a aba fechou) e usa o último, sem que ninguém perceba reuso.

### sessao-federada

**Comece por:** "você clica em Sair no seu app, num computador de recepção, e vai embora. A próxima pessoa clica em Entrar com Google. O que aparece?".

**A ideia:** quem entra por um provedor fica com **duas sessões**: uma no seu app e outra no provedor. O botão Sair do seu app encerra a sua. A do Google continua, e por isso o próximo "Entrar com Google" pode passar direto, sem senha. Não é defeito, é o que torna o login único cômodo; só não dá para supor que "entrou agora" significa "provou agora quem é".

Duas consequências. A primeira: antes de uma ação sensível, pedir a prova de novo. No OIDC, o app manda `max_age` (idade máxima da autenticação, em segundos) e confere o `auth_time`, a hora em que a pessoa se autenticou, que volta no ID token. Há também o `prompt=login`, que pede a credencial de novo; com ele sozinho, o `auth_time` pode não vir. Pedir não basta: confira a resposta, porque a requisição passa pelo navegador, onde dá para editar. A segunda: a sessão do seu app só nasce de um login que **ele** começou, por um clique da pessoa. Resposta que chega sem ter sido pedida é recusada. Senão o atacante faz a pessoa entrar na conta **dele** sem perceber, como no `state` da 4.3, e o que ela cadastrar ali fica com ele.

**Mostre:**

```
14:00  entra com Google         app: sessão aberta      google: sessão aberta
14:30  clica em Sair            app: encerrada          google: ABERTA
14:31  outra pessoa clica       app: abre como Ana      google: "já conheço, pode passar"

ação sensível, reautenticação no provedor:
  pedido   ...&max_age=300
  volta    "auth_time": 1796911200      ← o app calcula: foi há menos de 5 minutos? senão, recusa
```

**Onde confunde:** achar que todo provedor obedece ao pedido. A lista de valores de `prompt` na doc do Google não tem `login`: tem `none`, `consent` e `select_account`, e mostrar a lista de contas não é pedir senha. O `auth_time` o Google só devolve se você pedir a claim e habilitar na configuração do projeto. No Entra ID, `prompt=login` força a digitar a credencial. Se o provedor não comprova, use uma prova do seu próprio app: uma passkey ou o segundo fator (4.5).

**Se ele travar:** faça com ele, agora: sair de um app em que ele entra pelo Google e entrar de novo, contando quantas vezes pediram senha.

**Para ir mais fundo:** em SAML existe o login que começa no provedor: o funcionário clica num ícone no portal da empresa e cai no seu app logado. É uma resposta não pedida. A doc do Supabase explica que esse fluxo não funciona com PKCE, porque chega sem o `verifier` que só existe quando o app inicia, e recomenda que o ícone aponte para uma rota do app que inicia o fluxo. No ASVS: 7.6.1, 7.6.2 e 6.8.4, que pede um plano documentado para quando o provedor não informa a idade do login.

### sso-corporativo

**Comece por:** o email do cliente: "Somos uma rede com 40 clínicas. Só contratamos com SSO pelo nosso Entra ID e com SCIM. Vocês atendem?". Pergunte o que ele responderia hoje.

**A ideia:** traduza o pedido. **SSO** quer dizer "os nossos funcionários entram com a conta da empresa, e quem manda na senha e no segundo fator somos nós". Isso chega ao seu app por um de dois protocolos: o OIDC, que ele já viu, ou o **SAML**, mais antigo, em que o provedor manda um documento XML assinado dizendo quem é a pessoa. Esse documento se chama **asserção**. **SCIM** é outra coisa: o canal pelo qual o diretório da empresa (a lista oficial de funcionários) avisa o seu app que alguém entrou, mudou de cargo ou saiu.

Os dois resolvem metades diferentes. Sem SCIM, o demitido não entra mais pelo SSO, mas a conta dele continua existindo no seu app, junto com a sessão aberta, a chave de API e a senha antiga, se houver. Com SCIM, o aviso chega e o seu app desliga a conta.

**Mostre:**

```
17:00  o RH desliga o Bruno no diretório da empresa
       SSO    → Bruno não consegue mais ENTRAR
17:20  SCIM   → seu app recebe "usuário bruno: inativo" e desativa a conta
17:21  a aba do Bruno, aberta desde cedo, ainda funciona?
       depende de você: desativar a conta tem de derrubar sessões e chaves (4.2)
```

Repare nos vinte minutos entre o desligamento e o aviso. O SCIM não é instantâneo: o Entra ID sincroniza a cada 40 minutos, mais ou menos. Cumpre "no mesmo dia", não "na mesma hora".

A resposta ao cliente é "sim, usando um provedor", e ele pediu as duas metades. O SAML do Supabase (do plano Pro para cima) resolve só a metade do SSO; em dezembro de 2026 a documentação dele não oferece SCIM. Para as duas: WorkOS, ou Keycloak hospedado por você. Nunca um SAML escrito por você ou pelo agente. Assinar XML é traiçoeiro, porque o mesmo arquivo pode ser lido de dois jeitos por dois programas: um confere a assinatura de um pedaço, e o outro usa outro pedaço. Conte o caso real aqui.

**Onde confunde:** tratar SSO e SCIM como sinônimos. SSO decide quem entra; SCIM decide quem deixa de existir.

**Se ele travar:** o ID token da 4.3 é um crachá em JSON; a asserção SAML é o mesmo crachá em XML. Muda o papel, e o papel de XML é muito mais fácil de conferir errado.

**Para ir mais fundo:** a asserção vale uma vez só dentro da validade, senão quem a copia repete o login (ASVS 6.8.3); e assinatura ausente ou inválida é recusa (6.8.2). Quando o cliente traz o próprio provedor, ele afirma os emails que quiser: limite cada provedor à organização dele. No Keycloak, o SCIM não vem pronto: é preciso ligá-lo em cada realm. Servidor MCP remoto é o mesmo assunto com outro nome: ele é um servidor de recurso OAuth 2.1 (especificação de 2026-07-28), com `aud`, PKCE e `iss` da 4.3, e a 9.7 aprofunda.

## Marcos

`node .claude/scripts/trilha.js milestone 4.4 <id>`:

- `vincular-por-email`: ele explica o takeover por vinculação e o pre-account takeover, e por que o usuário é o UUID. *Previsão, antes:* o app aceita cadastro por senha sem confirmar o email e também "Entrar com Google", e vincula pelo email. Um atacante cadastra `ana@clinica.com.br` com a senha dele; um mês depois a Ana entra com o Google. O que acontece? Caça quem acha que o Google ter verificado o email resolve.
- `caminhos-de-login`: ele sabe que todo caminho vale o principal e tem de estar documentado com os seus controles.
- `bff-e-tokens`: ele compara os três padrões da RFC 10017 pelo que o código malicioso consegue em cada um. *Conceito:* com BFF, um XSS na página ainda consegue o quê, e o que deixa de conseguir? Caça quem acha que BFF neutraliza XSS.
- `sessao-federada`: ele separa a sessão do app da do provedor, sabe pedir e conferir a reautenticação no provedor e explica por que a sessão nasce de ação do usuário.
- `sso-corporativo`: ele propõe provedor com SAML ou OIDC e SCIM, e sabe por que não implementar SAML. *Aplicação:* a rede de clínicas exige que quem sai da empresa perca o acesso no mesmo dia; o que você propõe, e o que ainda fica aberto depois do SCIM? Caça quem esquece as sessões já abertas, e quem promete SCIM com o SAML do Supabase.

## Caso real

ruby-saml, CVE-2025-25291 e CVE-2025-25292 (GitHub Security Lab, 12/03/2025). É uma biblioteca pronta, usada por muita gente, que conferia a assinatura das asserções com dois leitores de XML diferentes, o REXML e o Nokogiri. Os dois liam o mesmo documento de jeitos diferentes, e dava para mostrar a um a assinatura verdadeira e ao outro o conteúdo forjado. Quem tivesse uma única assinatura válida da organização, a da própria conta sem privilégio, por exemplo, montava asserções em nome de qualquer usuário. Afetava até a 1.17.0, foi corrigido na 1.18.0, e o GitHub achou uma instância explorável no GitLab. Se quem mantém uma biblioteca dessas erra, o SAML que o agente escreve numa tarde também erra.

## Fluência

Sobre o sistema dele, ou o Balcão se ele não tiver um, em texto, aqui na sala:

1. A tabela dos caminhos de login: senha, magic link, código por SMS ou email, cada social, SSO, passkey. Em cada linha, o que se confere antes de criar sessão e antes de vincular a uma conta existente.
2. A decisão BFF ou não, em poucas linhas, com o custo.

Passa se nenhum caminho vincula por email não verificado, se a lista tem todos os caminhos que o sistema oferece (inclusive o que ele esqueceu e você perguntou), e se a decisão cita o que o navegador guarda em cada opção. Registre com `fluencia 4.4 passou|nao-passou <tentativas>`. Opcional, depois: o lab "Forced OAuth profile linking" da PortSwigger, se ainda não fez na 4.3.

## Para fixar

No fim, ele deveria conseguir dizer, sem olhar:

- Mesmo email só quer dizer mesma pessoa se os dois lados verificaram; no meu banco, o usuário é o UUID.
- Minha conta é tão forte quanto a porta mais fraca, e eu tenho a lista de todas as portas.
- Código malicioso na página não precisa roubar o meu token, ele pede um novo; com BFF, só age enquanto a aba está aberta.
- Sair do meu app não sai do Google; para ação sensível, peço prova de novo e confiro.
- SSO decide quem entra, SCIM decide quem sai, e SAML eu não escrevo. No meu sistema, a próxima porta a arrumar é ___.

Próxima: 4.5, MFA e passkeys. Gancho: todos os caminhos estão no papel; agora, por que um segundo fator que a pessoa digita cai num site falso e uma passkey não.
