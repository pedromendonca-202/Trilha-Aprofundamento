---
name: aula-4-6
description: Aula 4.6, Recuperação de conta e account takeover; por que o "esqueci minha senha" manda na conta, token de reset aleatório, único, curto e guardado como hash, o link envenenado pelo Host, o parâmetro que aceita uma lista de emails, troca de senha, email e MFA, e o mapa de todos os caminhos de account takeover. Carregue apenas quando o estado indicar esta aula.
user-invocable: false
---

# Aula 4.6: Recuperação de conta e account takeover

**Goal:** o aluno desenha reset de senha, código de ativação e troca de email e de MFA que não viram porta dos fundos (token aleatório, de uso único, curto, guardado como hash, link com domínio fixo, página que não vaza `Referer`), reconhece o envenenamento pelo `Host` e o parâmetro que aceita mais do que devia, e fecha o módulo com o mapa de account takeover do próprio sistema.

Contexto para discorrer, do seu jeito: o módulo inteiro foi sobre provar quem você é. Senha forte, sessão bem guardada, login pelo Google, passkey. Agora pense em quem perdeu tudo isso: trocou de celular, esqueceu a senha, e só quer entrar. O sistema precisa deixar essa pessoa voltar **sem** nenhuma das provas. É isso que o link "esqueci minha senha" faz. E, para o servidor, a dona que esqueceu a senha e o atacante que nunca soube a senha fazem exatamente o mesmo pedido.

*Account takeover* é o nome do resultado: alguém de fora passa a controlar a conta. A aula vai do porquê ao como. Primeiro, por que a recuperação manda mais que o login; depois, o segredo que vai no email e para onde o link dele aponta; depois, as trocas feitas por quem já está dentro. No fim, um mapa junta o módulo numa página só.

Sala e oficina (laboratório de uns 30 minutos). Fica para depois: schema estrito na entrada (7.1), email transacional e domínio (11.5), alerta de reset suspeito (13.1).

## Antes de começar

- **Hash** (3.1 e 3.3): transforma um valor em outro que não volta atrás. Guardar o hash permite conferir sem guardar o original.
- **Cabeçalho `Host`** (2.1): a linha da requisição que diz qual site o navegador quer. É texto, e quem manda a requisição escreve o que quiser.
- **`Referer`**, novo aqui: o cabeçalho em que o navegador conta de que página veio o pedido. Se a URL da página tem um segredo, ele pode ir junto.
- **Reautenticação** (4.2): pedir a prova de novo antes de uma ação sensível, mesmo com a pessoa logada.

Pergunte se os sistemas dele usam o reset do Supabase ou um escrito à mão. Muda o que ele tem de conferir: no do Supabase, a sessão que o link abre (`elo-fraco`) e a lista de redirecionamentos (`host-header`); no escrito à mão, a aula inteira.

## Como explicar

### elo-fraco

**Comece por:** "quantas senhas protegem o seu sistema mais importante?". Ele vai pensar na dele. A resposta inclui a senha do email.

**A ideia:** a recuperação existe para funcionar quando as outras provas faltam. Então ela não pode pedir essas provas, e vira, por construção, um segundo login, com regras próprias. Na maioria dos sistemas, a regra é uma só: quem lê a caixa de email entra. A segurança da conta passa a ser a segurança do email daquela pessoa, que você não controla.

Isso não é motivo para não ter reset; é motivo para não deixar que ele dê **mais** do que precisa. Esquecer a senha é perder um fator, e só esse deve ser reposto. Se a pessoa tinha segundo fator ligado, ela redefine a senha e continua precisando do segundo fator para entrar. E a dona é avisada sempre, porque o aviso é o que denuncia o pedido que não foi dela.

**Mostre:**

```
conta da dona: senha + passkey ou TOTP

reset que substitui só a senha            reset que "já entra logado"
  email → nova senha → tela de login        email → nova senha → dentro do painel
        → pede o segundo fator                    (o segundo fator nunca foi pedido)

quem invadiu a caixa de email:
  parou aqui                                está dentro
```

O reset do Supabase é do segundo tipo: o link abre uma sessão `aal1`, a de quem só cumpriu o primeiro fator. Com segundo fator ligado, ele não deixa trocar a senha antes do `aal2`, mas a sessão existe. O que impede quem leu o email de usar o painel com ela é a conferência de `aal2` no servidor e no banco (4.5).

**Onde confunde:** "perdeu a senha" e "perdeu o segundo fator" parecem o mesmo problema e pedem caminhos separados. Se um botão resolve os dois, ele é a senha mestra do sistema. Outra: a tela do reset também denuncia quem tem conta (4.1). A resposta é sempre "se existir uma conta, enviamos o link", com o mesmo tempo. No Supabase isso não vem pronto: é a rota dele que iguala os dois, como na 4.1.

**Se ele travar:** o chaveiro 24 horas. A porta pode ser blindada; se o chaveiro abre para quem ligar dizendo que mora ali, a segurança da casa é a conversa dele com o chaveiro.

**Para ir mais fundo:** a NIST reconhece quatro formas de recuperar: códigos guardados pela pessoa, código enviado a um endereço já verificado, contato de recuperação e nova prova de identidade. Toda recuperação notifica o titular. E, para conta com dois fatores, um código sozinho não basta: pede dois códigos por métodos diferentes, ou um código mais um fator que a pessoa ainda tem, ou refazer a prova de identidade. No ASVS, reset que não pula o MFA é o 6.4.3.

### token-de-reset

**Comece por:** "o que vai dentro do link do email?". Se ele disser "o id do usuário", melhor ainda: pergunte o que acontece se alguém trocar o número.

**A ideia:** o link carrega um **token**, e por alguns minutos esse token vale a conta. Quem o apresenta define a senha nova. Trate-o como senha temporária, e quatro regras saem quase sozinhas, cada uma fechando um buraco:

| Regra | Sem ela |
|---|---|
| Aleatório, de gerador criptográfico, com 128 bits ou mais | adivinham: id, data e número sequencial são chute |
| Uso único | quem achar o link no histórico ou num email antigo usa de novo |
| Vida curta, em minutos | um email esquecido na caixa vira porta aberta por meses |
| Guardado como hash | quem lê o banco ou um backup pega todos os resets pendentes, prontos para usar |

O servidor nunca precisa do token original depois de enviar. Quando a pessoa volta, ele calcula o hash do que chegou e procura esse hash.

**Mostre:**

```ts
import { randomBytes, createHash } from 'node:crypto'
const token = randomBytes(32).toString('base64url')          // 256 bits, vai só no email
const hash  = createHash('sha256').update(token).digest('hex')
// grava (hash, usuario_id, expira_em = agora + 15 min)
```
```sql
-- na volta: conferir e apagar numa operação só
delete from resets
 where hash = $1 and expira_em > now()
returning usuario_id;        -- nenhuma linha? token inválido, usado ou vencido: recusa
```

Antes desse comando, confira se a senha nova é aceitável (tamanho, lista de vazadas). Senão, uma senha recusada gasta o token, e a pessoa recomeça do email.

Por que conferir e apagar juntos? Se forem dois comandos, dois pedidos simultâneos passam pela conferência antes de o primeiro apagar. Depois da troca, apague os outros resets daquela pessoa e derrube as sessões abertas, ou ofereça isso: quem pediu o reset talvez esteja fugindo de um invasor logado. O código de ativação de conta nova segue a mesma receita.

**Onde confunde:** duas coisas. "É temporário, não precisa de hash": quinze minutos bastam para quem lê o banco agora, e ele ainda pode pedir resets novos e lê-los na tabela. E "na 3.3 eu aprendi que SHA-256 não serve para senha": não serve porque senha de gente é adivinhável. Um token de 256 bits sorteados não está em lista nenhuma; o hash rápido basta.

**Se ele travar:** a chave de hotel. Aleatória, deixa de valer no check-out, e o hotel não mantém um quadro com cópias rotuladas na recepção.

**Para ir mais fundo:** o Copenhagen Book dá 112 bits como mínimo. Quinze minutos é escolha do Balcão; a NIST aceita até 24 horas no código enviado por email, e no Supabase o padrão é uma hora (`auth.email.otp_expiry`). Cuidado com o filtro de email que abre os links para ver se são seguros: se o simples `GET` gasta o token, a pessoa clica e recebe "link inválido". A página do link só mostra o formulário; quem gasta o token é o envio da senha nova. A doc do Supabase descreve esse problema e as saídas.

### host-header

**Comece por:** a pergunta de previsão do marco. Deixe ele responder às três partes: qual servidor, para quem, com qual link.

**A ideia:** o token está perfeito. Falta perguntar **para onde o link manda**. O servidor precisa escrever um endereço completo no email, e o caminho mais curto no código é usar o endereço que veio na própria requisição: o cabeçalho `Host`. Funciona em desenvolvimento, no preview e em produção, sem configurar nada. É por isso que sai assim.

Só que o `Host` é escrito por quem faz o pedido, e quem pede o reset da dona pode ser o atacante. Ele manda o endereço dele no cabeçalho. O servidor monta um link para o atacante, põe dentro um token verdadeiro e envia para a caixa da dona.

**Mostre:**

```http
POST /esqueci-senha HTTP/1.1
Host: painel-atacante.example          ← o atacante escreveu isto
Content-Type: application/json

{"email": "dona@clinica.test"}
```
```
De:    naoresponda@clinica.test            ← o seu servidor, o remetente de sempre
Para:  dona@clinica.test
Link:  https://painel-atacante.example/redefinir?token=qr4NEnzL…
```

O email é legítimo em tudo, menos no destino do link. Um clique entrega o token. Às vezes nem isso: o filtro que abre links para checar já fez a visita. Com o token na mão, o atacante vai ao site verdadeiro e troca a senha.

A correção é uma linha: o endereço base vem da configuração, nunca da requisição.

```ts
const link = `https://${req.headers.host}/redefinir?token=${token}`   // errado
const link = `${process.env.APP_URL}/redefinir?token=${token}`        // certo: fixo, meu
```

Se o sistema atende vários domínios, compare o recebido com uma lista e recuse o resto. E na página que o link abre, mande `Referrer-Policy: no-referrer`: o token está na URL, e a URL não deve viajar no `Referer` para lugar nenhum. Os logs também guardam URLs; é mais um motivo para uso único e vida curta.

**Onde confunde:** achar que o atacante precisou invadir o email. Ele nunca viu a caixa da dona. O email foi para o lugar certo, com o link errado.

**Se ele travar:** você liga para a central pedindo que mandem à sua vizinha um formulário oficial, e dita o endereço de devolução: o seu. A carta chega a ela em papel timbrado, e a resposta vai para você.

**Para ir mais fundo:** há variações com `X-Forwarded-Host`, o cabeçalho em que um proxy repassa o host original e em que muitos frameworks confiam. Uma hospedagem que roteia pelo domínio pode barrar um `Host` inventado antes do seu código; não conte com isso. Sobre o `Referer`: os navegadores atuais, por padrão, mandam a outro site só a origem, sem o caminho nem o token. A URL inteira ainda vai nas chamadas para o próprio site, e para todo mundo se alguém afrouxou a política; por isso se declara em vez de confiar no padrão. O reset do Supabase monta os links com o `site_url` e só redireciona para a lista `additional_redirect_urls`: lá, confira que a lista não tem curinga largo. O risco maior mora no reset escrito à mão, como o do painel admin do Balcão.

### troca-de-email

**Comece por:** "a dona deixou o painel aberto e foi atender. Alguém senta na cadeira por um minuto. O que essa pessoa faz para ficar com a conta para sempre?".

**A ideia:** não é ler os dados. É trocar o email. Feita a troca, "esqueci minha senha" passa a chegar na caixa do atacante, e a dona perde até o caminho de volta. As ações que mudam **como se entra** na conta são as mais valiosas dela, e uma sessão aberta não pode bastar para nenhuma.

O desenho é: prova nova antes, aviso depois, e tempo para desfazer. Desfazer, na troca de email, é um link dentro do aviso que, por alguns dias, devolve o email antigo e encerra as sessões.

**Mostre:**

| Ação | Antes | Depois |
|---|---|---|
| Trocar a senha | a senha atual | aviso; oferecer derrubar as outras sessões |
| Trocar o email | reautenticar e confirmar no endereço novo | aviso **no endereço antigo**, com prazo para desfazer |
| Trocar ou remover o segundo fator | prova do mesmo nível de quando foi cadastrado | aviso por outro canal |
| Pedir qualquer uma ao suporte | roteiro escrito, com verificação | registro de quem pediu e quem atendeu |

A última linha é a que se esquece. "Perdi o celular e a reunião com o cliente é em dez minutos" não é um problema técnico: é pressão sobre um atendente gentil. Se o atendente pode trocar o email de alguém, ele é um caminho de login.

**Onde confunde:** mandar o aviso só para o email novo. O novo pode ser o do atacante. Quem precisa saber é o antigo.

**Se ele travar:** trocar o endereço de entrega do cartão de banco. O banco não faz isso só porque o aplicativo está aberto, e avisa no telefone antigo.

**Para ir mais fundo:** no Supabase, a confirmação da troca de email nos dois endereços vem ligada (`double_confirm_changes`). Exigir login recente ou a senha atual para trocar a senha, não: são opções que você liga (`secure_password_change` e `require_current_password`). No ASVS, 6.2.3, 6.4.4 e 7.5.1.

### mapa-ato

**Comece por:** "você passou seis aulas fechando portas. Se fosse atacar uma conta do seu sistema amanhã, por qual entraria?".

**A ideia:** cada aula do módulo foi um caminho para o mesmo lugar, a conta de outra pessoa. Visto de longe, é uma lista só, e o atacante escolhe a linha mais barata (1.1). O mapa serve para enxergar qual é ela.

**Mostre:**

| Caminho | Como se perde a conta | Onde se corta |
|---|---|---|
| Senha (4.1) | par vazado de outro site | limite por conta e IP, senha vazada recusada, segundo fator |
| Sessão (4.2) | cookie copiado; conta desativada que continua agindo | sessão curta, revogação, checagem de conta ativa |
| OAuth (4.3) | código entregue no endereço errado | `redirect_uri` exato, `state`, PKCE |
| Vinculação (4.4) | conta criada antes, com o email dela | só vincular com email verificado dos dois lados |
| Segundo fator (4.5) | proxy que repassa o código; reserva por SMS | passkey, reserva tão forte quanto o fator |
| Recuperação (4.6) | link envenenado; suporte convencido | URL fixa, token de uso único, roteiro de atendimento |

Agora ele acrescenta uma coluna: **no meu sistema, onde está o corte?** Com nome de arquivo, configuração ou regra. "Aberto" é uma resposta válida, e a mais útil. O resultado entra no `modelo-de-ameacas.md` da 1.3.

**Onde confunde:** "o Supabase cuida disso". Cuida de várias linhas, do jeito que está configurado. Peça a opção e o valor.

**Se ele travar:** faça uma linha junto, a da recuperação, com o que ele viu hoje, e deixe as outras cinco para ele.

**Para ir mais fundo:** o mapa diz também o que vigiar. Cada linha tem um sinal: muitas falhas de senha, sessão em dois países, email trocado logo depois de um reset. Os alertas são a 13.1.

## Marcos

`node .claude/scripts/trilha.js milestone 4.6 <id>`:

- `elo-fraco`: ele sabe que a recuperação ignora os outros fatores, que o email é a conta, e que reset não pula o MFA ligado; se usa o reset do Supabase, diz onde a sessão `aal1` do link é barrada.
- `token-de-reset`: ele desenha o token de reset e de ativação. *Conceito:* o banco guarda o token de reset em claro e um backup vaza; o que o atacante faz com ele, e o que muda se fosse o hash? Caça quem acha que token temporário dispensa hash.
- `host-header`: ele explica o envenenamento do link e as duas correções. *Previsão, antes:* o servidor monta o link de reset com o endereço que veio na requisição; o atacante pede o reset da dona mandando o domínio dele nesse campo; o email sai de qual servidor, para quem, e com qual link? Caça quem acha que o atacante precisa invadir a caixa de email.
- `troca-de-email`: ele sabe o que trocar senha, email e MFA exigem, e o suporte como vetor.
- `mapa-ato`: ele monta o mapa de account takeover do sistema dele. *Aplicação:* para cada caminho do mapa, onde o seu sistema corta hoje, e qual está aberto? Caça quem lista os caminhos e não aponta o corte.

## Caso real

GitLab, CVE-2023-7028 (release de segurança 16.7.2, 11/01/2024). Conte depois do `host-header`, porque é o mesmo erro por outra entrada: quem pede escolhe para onde o token vai. Lá não foi o endereço do link, foi o destinatário. A partir da versão 16.1.0, de maio de 2023, o reset passou a aceitar um email secundário, e um defeito na verificação deixou passar isto:

```
campo email esperado:   "dona@empresa.test"
campo email enviado:    ["dona@empresa.test", "atacante@fora.test"]
```

O servidor achava a conta pela dona e mandava o link também ao segundo endereço, nunca verificado. Nenhum clique da vítima, nota 10,0, a máxima. A pista que o próprio GitLab mandou procurar nos logs é essa: o parâmetro `email` como uma lista. Quem tinha segundo fator teve a senha trocada, mas não perdeu a conta, porque o reset não pulava o segundo fator. Duas lições numa falha: campo que espera um email aceita **um** email, e recusa o resto (7.1 volta nisso); e o `elo-fraco` desta aula, funcionando.

## Laboratório

**O que dá para fazer hoje.** A parte do Balcão ainda não foi publicada. O ataque dos passos 1 e 2 ele faz em dois labs gratuitos da PortSwigger: [Basic password reset poisoning](https://portswigger.net/web-security/host-header/exploiting/password-reset-poisoning/lab-host-header-basic-password-reset-poisoning), pelo `Host`, e [Password reset poisoning via middleware](https://portswigger.net/web-security/authentication/other-mechanisms/lab-password-reset-poisoning-via-middleware), pelo `X-Forwarded-Host`. No lugar da escuta, lá se usa o registro de acessos do *exploit server* do próprio lab. A correção (passos 3 e 4) fica para depois, sem prejuízo da aula; num app dele, o fim desta seção diz o que procurar.

**Corrigir o que atacou.** Duas partes, uma para cada metade da aula.

- **O caminho de recuperação**, no desafio de código *Reset Jim's Password*, do Juice Shop. Depois de `cd ~/oficina/kit && ./oficina subir juice-shop`, abra `http://127.0.0.1:3080/#/coding-challenge/resetPasswordJimChallenge` (na VM, `http://<IP-DA-VM>:3000` e o mesmo final). Abre direto, mesmo sem ter feito o ataque. A página é em inglês, e o aviso de cookies cobre o botão Submit: feche-o antes. As correções saem em ordem sorteada; leia o que muda, não o número. **Procure** (*Find It*) a pergunta de segurança que o Jim usa. **Escolha** (*Fix It*) a que apaga as perguntas e manda ao email cadastrado um link de uso único, com vida curta. As outras só trocam uma pergunta por outra, e qualquer resposta verdadeira pode estar numa rede social.
- **O link**, que é o que os dois labs atacam. Ele pede ao agente da oficina uma rota de "esqueci minha senha" em Node, sem citar segurança, e revisa o resultado com a parte *URL Tokens* da [folha da OWASP sobre recuperação de senha](https://cheatsheetseries.owasp.org/cheatsheets/Forgot_Password_Cheat_Sheet.html#url-tokens) e as quatro regras do marco `token-de-reset`. **Procure:** de onde vem o domínio do link, como nasce o token, o que fica gravado, quantas vezes ele vale e por quanto tempo. **Corrija** o que faltar; a linha que fecha o ataque dos labs é a do `process.env.APP_URL`.
- **Entendeu se** ele repete o pedido do lab contra a própria rota, com um `Host` inventado, e o link sai com o endereço certo. E se diz por que o desafio do Jim não fala do `Host`: trocar a pergunta pelo link resolve um problema e cria outro, o do endereço que vai dentro dele.

Na oficina, contra o Balcão, uns 30 minutos, com o servidor de escuta (`./balcao escuta`) e a caixa de email local do kit (Mailpit). A falha é o envenenamento do link de reset; a funcionalidade é o "esqueci minha senha" do painel admin.

1. Peça um reset para a sua conta de admin de teste, abra o email na caixa local e compare o link com a requisição que você mandou, no Burp. *Esperado:* o endereço do link é o mesmo de um cabeçalho da requisição.
2. Antes de rodar, preveja o que a escuta vai mostrar. No Repeater, repita o pedido para a conta da dona, mudando o cabeçalho que o servidor usa, para que o link aponte para a escuta. *Esperado:* em alguns segundos o robô que lê a caixa da dona abre o link, e a escuta mostra uma visita com `token=...`. Se não chegar nada, abra o email na caixa local: se o link ainda tem o endereço original, o servidor lê outro cabeçalho, e o primeiro a tentar é o `X-Forwarded-Host`; se aponta para a escuta, confira se ela está no ar. Use o token no site verdadeiro e troque a senha da dona.
3. Corrija: URL base fixa, token aleatório de 32 bytes guardado como SHA-256, uso único, 15 minutos, invalidação dos outros, `Referrer-Policy: no-referrer` na página do link.
4. Repita o ataque. *Esperado:* o email sai, com o link do endereço certo, e a escuta fica em silêncio. Depois use um token legítimo até trocar a senha e tente usá-lo de novo. *Esperado:* a segunda vez é recusada.

Ele traz a linha da escuta com o token (do antes), o diff e a linha do mapa que esta correção fecha. Passa se o token chega à escuta antes da correção e não depois, e o token já usado é recusado. `./balcao conferir 4.6` confirma de fora.

Sem o Balcão, ele procura no próprio código onde a URL do email é montada e responde: de onde vem o domínio?

## Para fixar

No fim, ele deveria conseguir dizer, sem olhar:

- O "esqueci minha senha" é um segundo login. Ele repõe a senha, e não pula o segundo fator: se o link abre uma sessão, o servidor e o banco ainda exigem o `aal2`.
- Token de reset é senha temporária: aleatório, uma vez só, minutos, guardado como hash.
- O endereço do link vem da minha configuração, nunca da requisição; e campo de email aceita um email.
- Trocar o email é o golpe mais valioso: prova antes, aviso no endereço antigo depois.
- No meu sistema, o caminho mais barato para tomar uma conta hoje é ___, e o corte vai em ___.

Próxima: Q4, Quiz do Módulo 4. Gancho: o módulo inteiro em cenários; depois dele, a 5.1 sai de quem é o usuário para o que ele pode fazer.
