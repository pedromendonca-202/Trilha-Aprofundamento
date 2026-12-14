---
name: aula-4-5
description: Aula 4.5, MFA e passkeys; por que TOTP, SMS e push caem num proxy de phishing, como a passkey amarra a credencial à origem, o que acontece no registro e no login WebAuthn, e como desenhar códigos, OTP e fallback sem abrir uma porta dos fundos. Carregue apenas quando o estado indicar esta aula.
user-invocable: false
---

# Aula 4.5: MFA e passkeys

**Goal:** o aluno sabe por que só passkey e chave física resistem a phishing, explica o que o navegador e o servidor conferem numa cerimônia WebAuthn, escolhe o MFA certo para cada tipo de conta, exige o segundo fator no servidor e desenha códigos de recuperação, OTP e fallback que não viram a porta mais fraca.

Contexto para discorrer, do seu jeito: em 2022, a mesma campanha de SMS falso atingiu duas empresas de tecnologia. Nas duas, funcionários clicaram e digitaram a senha numa página idêntica à verdadeira. Numa, os atacantes chegaram a dados de clientes. Na outra, não entraram em nada. As pessoas erraram igual; o que mudou foi o segundo fator. Não conte ainda quais eram as empresas nem qual era o fator: é o caso real, e fica melhor depois do `origem-amarrada`.

A maioria das pessoas pensa em segundo fator como uma chave de liga e desliga: tem ou não tem. Esta aula troca a pergunta: **contra qual ataque este fator funciona?** O caminho é ver por que os códigos caem, ver o ataque que os derruba, entender por que a passkey não cai, abrir o mecanismo, e terminar onde quase todo sistema estraga tudo: no botão "não consigo acessar meu segundo fator".

Sala e oficina (laboratório opcional, uns 25 minutos). Fica para depois: recuperação de conta (4.6), MFA nas contas do próprio dev (10.1).

## Antes de começar

- **Fator** (4.1): um tipo de prova. Algo que você sabe, algo que você tem, algo que você é. Duas senhas são um fator só.
- **Sessão** (4.2): depois do login, quem vale é o cookie. Quem tem o cookie entra sem senha e sem segundo fator, porque os dois já foram cumpridos.
- **Assinatura digital** (3.1): a chave privada assina, a pública confere. Quem tem só a pública consegue conferir, e não consegue assinar.
- **Origem** (2.2): esquema, host e porta da página. O navegador sempre sabe a verdadeira; a pessoa, só se olhar com atenção.

Pergunte que segundo fator ele usa nas contas dele e qual oferece nos sistemas que faz.

## Como explicar

### fatores-phishaveis

**Comece por:** "se eu ligasse agora para você, dizendo ser do seu banco, e pedisse o código que acabou de chegar, o que impede você de me dizer?". Só a desconfiança dele.

**A ideia:** os três segundos fatores mais comuns provam que a pessoa *tem* alguma coisa, mas fazem isso por meio de um dado ou de um gesto que ela entrega a quem pedir.

- **TOTP**, o código do aplicativo. O celular e o servidor guardam o mesmo segredo e fazem a mesma conta com o relógio; a cada 30 segundos sai outro número. Ninguém precisa mandar nada pela rede, o que é ótimo. Mas o número aparece na tela para ser digitado.
- **SMS.** O servidor sorteia o código e manda para um número de telefone. O número é da operadora, e não da pessoa: um atacante que convence a operadora a passar o número para outro chip (troca de chip, ou *SIM swap*) recebe os códigos.
- **Push**, o "foi você? toque para aprovar". Quem já tem a senha dispara pedidos até a pessoa aprovar por cansaço ou engano. É a **fadiga de push**.

O defeito comum: o código não sabe para quem está sendo entregue. `492817` é igual digitado no site certo e no site errado. A palavra para isso é **phishável**: dá para obter enganando a pessoa.

**Mostre:**

```
TOTP    código = conta(segredo, hora atual ÷ 30 s)      → 492817
SMS     código = sorteio do servidor                    → 492817
Push    "Aprovar login?"                                → [Sim]

Em nenhuma das três respostas está escrito PARA QUAL SITE a pessoa respondeu.
```

**Onde confunde:** concluir que "então não serve para nada". Serve muito: segura o credential stuffing da 4.1, em que o robô tem a senha e não tem a pessoa do outro lado para enganar. Qualquer segundo fator é melhor do que nenhum; o que muda é contra quem.

**Se ele travar:** uma senha de guarda-volumes dita em voz alta. Ela prova que você guardou a mala, e serve igual na boca de quem a ouviu.

**Para ir mais fundo:** a NIST 800-63B-4 trata a rede telefônica como autenticador **restrito**: pode, mas exige alternativa, aviso ao usuário, e olhar sinais de troca de chip antes de enviar. Código por email ela não aceita como segundo fator, porque quem tem a caixa de email costuma precisar só de uma senha. Para push, pede limite de envios, e deixou de aceitar o formato em que a pessoa só compara dois códigos e aprova, justamente pela fadiga; digitar no celular o número que aparece na tela do login continua valendo.

### aitm

**Comece por:** a pergunta de previsão do marco. Anote a resposta dele e volte a ela no fim.

**A ideia:** o phishing antigo era uma página falsa que guardava a senha para usar depois. Contra ele, um código que vale 30 segundos funciona. O atual não guarda nada. O site falso é um **repassador**: fica no meio, recebe o que a vítima manda, entrega ao site verdadeiro e devolve a resposta dela. A vítima está usando o sistema real, através do atacante. O nome é AitM, *adversary in the middle*.

Daí sai a consequência que muita gente esquece. O atacante não precisa guardar a senha nem o código. Ele espera o login terminar e fica com o que o site verdadeiro entrega no final: o cookie de sessão, com o segundo fator já cumprido.

**Mostre:**

```
 vítima                  painel-clinica.help (atacante)            painel.clinica.com.br
   │ email + senha ──────────►│ email + senha ────────────────────────►│ confere
   │◄──── "digite o código" ──│◄──────────────────── "digite o código" │
   │ 492817 ─────────────────►│ 492817 (2 segundos depois) ───────────►│ confere, está certo
   │                          │◄──────────── Set-Cookie: sessao=abc ───│
   │◄── o painel, de verdade  │  guarda abc  ← é isto que ele veio buscar
```

Peça que ele aponte onde os 30 segundos do código atrapalhariam. Em lugar nenhum: o repasse leva dois.

**Onde confunde:** "eu veria o endereço errado". Às vezes. A defesa que depende de a pessoa nunca errar, numa sexta à noite, no celular, não é defesa. E "tem cadeado": tem, porque o atacante pegou um certificado válido para o domínio *dele* (3.2).

**Se ele travar:** alguém sentado entre você e o caixa do banco, passando os bilhetes dos dois. Você recebe o serviço, o caixa vê tudo certo, e o do meio leu tudo e ficou com o cartão na saída.

**Para ir mais fundo:** a NIST diz isso na norma: autenticador em que a pessoa digita a saída não é resistente a phishing, porque nada amarra essa saída à sessão que está sendo autenticada. Daqui em diante é a 4.2: sessão curta e reautenticação para ação sensível limitam o que o cookie roubado rende.

### origem-amarrada

**Comece por:** "o navegador sabe que está em `painel-clinica.help`. A pessoa não percebeu. E se a resposta saísse do navegador, e não da pessoa?".

**A ideia:** a passkey é um par de chaves criado **para um site**. O padrão da web por trás dela se chama **WebAuthn**. A chave física, aquela de USB, usa o mesmo mecanismo; por isso as duas resistem igual. (FIDO2, o nome que aparece nas caixas e no caso real, é o conjunto de padrões de que o WebAuthn faz parte.)

A chave privada fica no aparelho (ou no gerenciador de senhas), e a ficha dela diz a que domínio pertence: o **RP ID**, por exemplo `clinica.com.br`. Na hora do login há duas travas, e vale separar, porque cada uma tem um dono.

1. **O navegador, antes.** A página diz de qual RP ID quer a credencial. O navegador compara com o endereço em que está de verdade. `painel-clinica.help` não pode pedir a chave de `clinica.com.br`: o pedido é recusado antes de qualquer tela aparecer. E se pedir a do próprio domínio, não existe nenhuma.
2. **O servidor, depois.** A resposta assinada traz a origem onde tudo aconteceu, escrita pelo navegador. O servidor confere se é a dele. Se um dia a primeira trava falhar, a resposta repassada chega com `painel-clinica.help` dentro, e mexer nela estraga a assinatura.

A pessoa pode estar completamente enganada, e o ataque morre assim mesmo. É isso que a NIST chama de **resistente a phishing**: não depende da atenção de quem está logando.

**Mostre:** o navegador recusando. Ele pode repetir agora, no console de qualquer app dele em `localhost`:

```js
await navigator.credentials.get({ publicKey: {
  challenge: new Uint8Array(32), rpId: 'example.com'   // a credencial de OUTRO site
}})
// SecurityError: The relying party ID is not a registrable domain suffix of,
// nor equal to the current domain. ...
```

Nenhuma pergunta à pessoa, nenhum aparelho acionado. (O texto do erro muda um pouco de navegador para navegador.) E a segunda trava, o que o navegador escreve na resposta:

```json
{ "type": "webauthn.get", "challenge": "kX3v…", "origin": "https://painel.clinica.com.br" }
```

**Onde confunde:** dois enganos. "É por causa da digital": a digital só destrava a chave dentro do aparelho; ela não viaja nem protege de site falso. E "com passkey, ninguém rouba a minha conta": ela protege o *login*. Cookie levado por malware ou XSS continua valendo (4.2), e o caminho alternativo também (o `fallback`).

**Se ele travar:** volte ao bilhete do guarda-volumes. A passkey é um bilhete que só aparece no balcão certo. No balcão falso, o seu bolso está vazio: não há o que entregar, por mais convencido que você esteja.

**Para ir mais fundo:** o RP ID pode ser o host ou um domínio acima dele, desde que não seja um sufixo público: `painel.clinica.com.br` pode usar `clinica.com.br`, e não `com.br`. Há uma exceção à primeira trava: o dono do RP ID pode autorizar outros domínios dele numa lista publicada em `/.well-known/webauthn`, e o erro do navegador às vezes cita esse arquivo. Quem publica a lista é o dono do domínio, não o atacante, então o site falso continua barrado. Como a passkey é amarrada a ele, trocar o RP ID invalida todas as cadastradas; escolha o domínio antes do primeiro usuário. A NIST chama o método de amarração ao nome do verificador. O WebAuthn nível 3 é Recomendação do W3C desde agosto de 2026.

### registro-e-login

**Comece por:** "se o banco de passkeys do seu sistema vazar inteiro, o que o atacante faz com ele?". Compare com vazar uma tabela de senhas.

**A ideia:** são dois momentos, e o padrão chama cada um de **cerimônia**.

No **registro**, o aparelho cria o par de chaves, guarda a privada e entrega a pública ao servidor, que salva a chave pública e o identificador da credencial. Essa resposta é a *attestation*. No **login**, o servidor sorteia um **desafio**, um número que nunca se repete; o aparelho assina, e o servidor confere com a chave pública guardada. Essa resposta é a *assertion*. O desafio novo a cada vez é o que impede alguém de gravar um login e repetir amanhã.

Aí está a resposta da pergunta: chave pública não abre nada. O vazamento dessa tabela não dá login a ninguém.

**Mostre:**

| | Registro | Login |
|---|---|---|
| Chamada no navegador | `create()` | `get()` |
| Servidor manda | desafio, RP ID, usuário | desafio, RP ID |
| Aparelho devolve | chave pública nova (*attestation*) | desafio assinado (*assertion*) |
| Servidor confere | desafio, origem, RP ID | desafio, origem, RP ID **e a assinatura** |
| Servidor guarda | identificador e chave pública | nada novo; no máximo, atualiza um contador |

E onde mora a chave privada? Há dois tipos. **Sincronizada**: o gerenciador de senhas ou a plataforma copia para os outros aparelhos da pessoa; perder o celular não é tragédia. **Presa ao dispositivo**: nunca sai dali, como numa chave USB; mais segura, e se perde junto com o objeto. Para os clientes dele, a sincronizada é a escolha normal. Para quem administra dados de todos, a presa é melhor, com duas cadastradas.

**Onde confunde:** "o site recebe a minha digital". Não recebe. E "attestation é o registro": na conversa, sim; ao pé da letra, é a parte da resposta que pode provar o modelo do aparelho, que raramente importa fora de empresa.

**Se ele travar:** registro é entregar um cadeado aberto ao site e ficar com a chave. Login é o site trancar uma caixinha diferente por dia e você provar que abre. Quem roubar os cadeados não ganha nada. A analogia quebra no detalhe: aqui a chave assina, não destranca.

**Para ir mais fundo:** a passkey costuma valer por dois fatores num gesto: o aparelho que você tem, mais a biometria ou o PIN que o destrava. O servidor só pode contar com isso se exigir a verificação da pessoa (*user verification*) e conferir a marca na resposta. A NIST tem três níveis de garantia: o AAL2 pede dois fatores, e o AAL3 exige uma chave que não sai do aparelho. A passkey sincronizada serve no AAL2 e não no AAL3, porque a chave pode ser copiada. No AAL2, a norma manda oferecer uma opção resistente a phishing. No Supabase, o login por passkey ainda é experimental (dezembro de 2026). Não implemente a verificação à mão: use uma biblioteca, como o SimpleWebAuthn.

### fallback

**Comece por:** a pergunta de aplicação do marco, ou a versão dela no sistema dele: "a dona perdeu o celular hoje de manhã. O que a tela oferece?".

**A ideia:** todo segundo fator precisa de um plano para quando ele se perde, e o atacante vai direto para o plano. Ele não quebra a passkey; ele clica em "perdi minha passkey". **A conta é tão forte quanto o jeito mais fraco de entrar nela.** Passkey com reserva por SMS é uma conta protegida por SMS.

Então o desenho da reserva é parte do desenho do fator:

- **Duas passkeys desde o começo**, em aparelhos diferentes. É a reserva que não enfraquece nada.
- **Códigos de recuperação:** uma lista curta, entregue ao ligar o MFA, para guardar fora do computador. Aleatórios, cada um vale uma vez, guardados como hash, como senha.
- **Código enviado na hora** (OTP): vida curta, preso ao pedido que o gerou e com limite de tentativas que **não zera** quando se pede um código novo.

Falta a outra porta dos fundos, a do servidor. A tela pede o código, e a API? Se ela aceita a sessão de quem só digitou a senha, o atacante pula a tela. No Supabase, o JWT diz em que nível a sessão está: `aal1`, só o primeiro fator; `aal2`, passou pelo segundo. Alguém precisa conferir isso fora da tela.

**Mostre:**

```ts
// de enfeite: só a página confere
if (nivel !== 'aal2') redirect('/mfa')      // quem chama a API direto nunca passa por aqui
```
```sql
-- o banco recusa todo pedido feito com o JWT da pessoa
create policy "exige segundo fator" on pacientes
  as restrictive to authenticated
  using ((select auth.jwt()->>'aal') = 'aal2');
```

Rota de servidor que usa a chave secreta passa por cima da RLS (4.2). Nela, quem confere o `aal` é o seu código, antes da consulta.

Mostre a palavra `restrictive`. Sem ela, a policy se soma às outras com "ou", e basta outra permitir. Com ela, é condição obrigatória.

Um aviso antes de ele copiar a policy: no Supabase, quem entra direto pela passkey, ainda experimental, fica em `aal1` (código do Auth, dezembro de 2026). Com esta regra, essa pessoa fica trancada do lado de fora.

**Onde confunde:** "seis dígitos é pouco". Com limite, não: são um milhão de combinações, e 100 tentativas dão uma chance em dez mil. Sem limite, ou com contador que zera a cada código novo, é só insistir.

**Se ele travar:** desenhe a lista de portas da 4.4 e risque a mais fraca. O que sobra é a força da conta. Vale riscar até sobrar só o que ele aceitaria para os dados da própria mãe.

**Para ir mais fundo:** a NIST pede pelo menos 64 bits no código de recuperação guardado, e 10 minutos como máximo para o código enviado. No Supabase, o `aal2` vem de um segundo fator depois do login, e o JWT traz também a claim `amr`, a lista dos métodos usados; o login direto por passkey aparece ali como `passkey`. Antes de escrever a regra, decodifique um token real e veja os dois campos.

## Marcos

`node .claude/scripts/trilha.js milestone 4.5 <id>`:

- `fatores-phishaveis`: ele sabe o ataque típico de TOTP, SMS e push, e por que entregar a resposta à mão é o defeito comum.
- `aitm`: ele explica o proxy que repassa em tempo real e o que ele leva. *Previsão, antes:* o painel exige senha e TOTP; a dona cai num site idêntico que repassa tudo ao site real; o que o atacante leva para casa? Caça quem acha que o código de 30 segundos protege, ou esquece o cookie.
- `origem-amarrada`: ele explica por que a passkey resiste e quem recusa. *Conceito:* a mesma página falsa pede a passkey da dona; em que ponto exato o ataque morre, e quem o mata? Caça quem acha que é a pessoa que percebe o site falso.
- `registro-e-login`: ele distingue attestation de assertion, o que o servidor guarda e confere, e sincronizada de presa ao dispositivo.
- `fallback`: ele desenha códigos, OTP e fallback, e exige `aal2` no servidor e no banco, sabendo que a RLS não alcança a chave secreta. *Aplicação:* você liga passkey obrigatória no painel admin, e "perdi minha passkey" manda um código por SMS que entra direto; o que você fez com a segurança do painel? Caça quem esquece que o fator mais fraco aceito define a força.

## Caso real

Twilio e Cloudflare, julho e agosto de 2022: SMS em massa para funcionários, com link para uma página de login falsa. Na Cloudflare, pelo menos 76 pessoas receberam a mensagem em menos de um minuto, num domínio registrado menos de 40 minutos antes. Três digitaram a senha. A página mandava tudo ao atacante na hora e pedia em seguida o código TOTP, que ninguém ali usa: cada funcionário tem uma chave física FIDO2, amarrada à origem. O atacante tentou entrar com as senhas certas e parou na chave. Na Twilio, funcionários também digitaram as credenciais, e os atacantes chegaram a ferramentas internas: na conta final da empresa, 209 clientes e 93 usuários do Authy afetados. Entre as medidas depois do incidente, chaves FIDO2 para todos os funcionários. Nas duas houve quem caísse no golpe; o desfecho mudou por causa do fator.

## Laboratório

Opcional, na oficina, uns 25 minutos, com o exemplo do SimpleWebAuthn (versão fixada pelo kit) e o navegador de laboratório. Passkey só funciona em contexto seguro, e `localhost` conta como um. Na caixa, `cd ~/oficina/kit && ./oficina subir passkeys`; no navegador, `http://localhost:8000`. Quem usa a VM deixa aberto, no computador, `node oficina-kit/tunel.mjs`; com o Docker Desktop não precisa. O código do exemplo fica na caixa, em `~/alvos/SimpleWebAuthn/example`.

1. Nas ferramentas de desenvolvedor, ache o painel WebAuthn e ligue um autenticador virtual, para não criar passkey de verdade no seu aparelho. Registre e faça login. *Esperado:* "Authenticator registered!" e depois "User authenticated!". Se aparecer uma janela do sistema pedindo digital ou PIN, o autenticador virtual não está ligado nesta aba. Ignore o erro "(Autofill)" que o console mostra ao abrir a página, aqui e no passo 2: é o exemplo tentando preencher sozinho. O resultado que vale é o do botão.
2. Antes de rodar, preveja: o mesmo servidor, aberto por `http://127.0.0.1:8000`, aceita o login? Tente. *Esperado:* `SecurityError: 127.0.0.1 is an invalid domain`. Nada chegou à rota `/verify-authentication`: quem recusou foi o navegador.
3. Volte a `localhost`. No `index.ts` do exemplo, ache os lugares onde `expectedOrigin` e `expectedRPID` são passados. **Só no de `/verify-authentication`**, troque por `expectedOrigin: 'http://localhost:9999'`. O servidor reinicia e esquece as passkeys, que ficavam só na memória: registre de novo, e então faça login. *Esperado:* o registro passa, e o login volta com `Unexpected authentication response origin "http://localhost:8000", expected "http://localhost:9999"`. Agora quem recusou foi o servidor. Se aparecer `NotAllowedError` ou "not registered with this site", faltou registrar de novo depois do reinício. Desfaça a troca.

Ele traz as duas mensagens de erro. Passa se as duas recusas aparecem e ele explica qual camada recusou cada uma (navegador no passo 2, servidor no passo 3) e por quê. Sem o kit, o trecho de console do `origem-amarrada` mostra a primeira recusa em qualquer app local.

## Para fixar

No fim, ele deveria conseguir dizer, sem olhar:

- Código digitado não sabe para qual site está indo; por isso cai num proxy que repassa na hora, e o prêmio é o cookie.
- Na passkey, o navegador só oferece a credencial no domínio certo, e o servidor confere a origem assinada. Não depende da minha atenção.
- O servidor guarda só a chave pública; vazar essa tabela não dá login a ninguém.
- A conta vale o jeito mais fraco de entrar nela, e o segundo fator se confere no servidor e no banco.
- No meu sistema, quem administra dados de clientes entra com ___, e se perder o aparelho, ___.

Próxima: 4.6, Recuperação de conta e account takeover. Gancho: a passkey fecha a porta da frente; agora, o que acontece quando alguém clica em "esqueci minha senha" no lugar da dona.
