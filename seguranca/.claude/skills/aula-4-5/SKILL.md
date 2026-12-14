---
name: aula-4-5
description: Aula 4.5, MFA e passkeys; por que TOTP, SMS e push caem num proxy de phishing, como a passkey amarra a credencial à origem, o que acontece no registro e no login WebAuthn, e como desenhar códigos, OTP e fallback sem abrir uma porta dos fundos. Carregue apenas quando o estado indicar esta aula.
user-invocable: false
---

# Aula 4.5: MFA e passkeys

**Goal:** o aluno sabe por que só passkey e chave física resistem a phishing, explica o que o navegador e o servidor conferem numa cerimônia WebAuthn, escolhe o MFA certo para cada tipo de conta, exige o segundo fator no servidor e desenha códigos de recuperação, OTP e fallback que não viram a porta mais fraca.

Contexto para discorrer, do seu jeito: comece pelo que a 4.1 deixou. O par vazado passa por qualquer política de senha, e o segundo fator é o que corta. Só que nem todo segundo fator corta o mesmo ataque. TOTP é um código de seis dígitos tirado de um segredo compartilhado e do relógio. SMS depende da operadora: troca de chip e portabilidade entregam o número a outro, e a NIST trata a rede telefônica como autenticador "restrito" e manda olhar sinais de troca de SIM antes de mandar código. Push cai na fadiga: o atacante dispara pedidos até alguém aprovar, e a NIST pede limite de envios. Os três têm o mesmo defeito: o código ou a aprovação sai da cabeça ou da mão da pessoa, e ela entrega para quem estiver pedindo. A NIST diz isso sem rodeio: autenticador de digitação manual não é resistente a phishing, porque nada amarra a saída à sessão que está sendo autenticada.

O ataque que explora isso é o AitM: um proxy reverso no meio, num domínio parecido, que mostra o site real à vítima e repassa tudo em tempo real. Ela digita senha e TOTP, o proxy usa os dois no site de verdade em segundos, e o prêmio é o cookie de sessão que volta, com o MFA já cumprido: daí em diante é a 4.2. O código de 30 segundos não atrapalha nada, porque o repasse leva menos que isso.

A passkey resiste porque quem decide a origem é o navegador, não a pessoa. A credencial WebAuthn é um par de chaves criado para um RP ID, o domínio do site. No login, o servidor manda um desafio; o navegador põe a origem real da página no `clientDataJSON`, o autenticador assina o desafio junto com o hash do RP ID, e o servidor confere desafio, origem, RP ID e assinatura. A página em `clinica-login.com` não consegue pedir a credencial de `clinica.com.br`: o navegador recusa antes de perguntar qualquer coisa. E se um proxy repassar a cerimônia, a origem assinada é a falsa, e o servidor recusa. É o que a NIST chama de amarração ao nome do verificador. A pessoa não precisa perceber o site falso.

Registro e login são duas cerimônias. No registro (`create()`, a resposta de *attestation*), o autenticador cria o par e o servidor guarda a chave pública e o identificador da credencial; a attestation pode provar o modelo do autenticador, o que raramente importa fora de ambiente corporativo. No login (`get()`, a *assertion*), o desafio é assinado e conferido. A passkey pode ficar presa ao dispositivo ou ser sincronizada pelo gerenciador de senhas ou pela plataforma. A NIST 800-63B-4 aceita a sincronizável no AAL2 e não no AAL3, porque a chave é exportável, e no AAL2 manda que exista uma opção resistente a phishing. O WebAuthn Level 3 virou Recomendação do W3C em agosto de 2026. No stack dele, o Supabase tem login por passkey ainda experimental; a doc avisa que trocar o RP ID invalida todas as passkeys cadastradas, então o domínio se escolhe antes do primeiro usuário.

Desenho. Código de recuperação: aleatório, a NIST pede pelo menos 64 bits, de uso único e guardado como hash, como senha. OTP por email ou SMS: vida curta, preso ao pedido que o gerou e com limite de tentativas; pela NIST, gerar código novo não zera o contador de falhas (seis dígitos são um milhão de combinações; 100 tentativas dão uma chance em dez mil). O fallback é onde o MFA morre escondido: "perdi a passkey" que manda um código por SMS que entra direto rebaixa a conta inteira ao SMS. A força da conta é a do fator mais fraco que o sistema aceita. E MFA se exige no servidor, não na tela: no Supabase, a sessão que passou pelo segundo fator carrega `aal2` no JWT, e a policy e a rota conferem esse valor. Tela que pede o código e API que aceita `aal1` é MFA de enfeite. Para o painel admin e para contas com poder sobre dados de clientes, passkey ou chave física.

Sala e oficina (laboratório opcional). A 4.1 (stuffing), a 4.2 (sessão, `aal`) e a 3.1 (assinatura) já foram dadas: referencie. Fica para depois: recuperação de conta (4.6), MFA nas contas do próprio dev (10.1).

## Marcos

`node .claude/scripts/trilha.js milestone 4.5 <id>`:

- `fatores-phishaveis`: ele sabe o ataque típico de TOTP, SMS e push, e por que digitar o código é o defeito comum.
- `aitm`: ele explica o proxy que repassa em tempo real e o que ele leva. *Previsão, antes:* o painel exige senha e TOTP; a dona cai num site idêntico que repassa tudo ao site real; o que o atacante leva para casa? Caça quem acha que o código de 30 segundos protege, ou esquece o cookie.
- `origem-amarrada`: ele explica por que a passkey resiste e quem recusa. *Conceito:* a mesma página falsa pede a passkey da dona; em que ponto exato o ataque morre, e quem o mata? Caça quem acha que é a pessoa que percebe o site falso.
- `registro-e-login`: ele distingue attestation de assertion, o que o servidor guarda e confere, e sincronizada de presa ao dispositivo.
- `fallback`: ele desenha códigos, OTP e fallback, e exige `aal2` no servidor. *Aplicação:* você liga passkey obrigatória no painel admin, e "perdi minha passkey" manda um código por SMS que entra direto; o que você fez com a segurança do painel? Caça quem esquece que o fator mais fraco aceito define a força.

## Caso real

Twilio e Cloudflare, julho e agosto de 2022: a mesma campanha de SMS levou funcionários das duas empresas a páginas falsas de login. Na Twilio, funcionários entregaram as credenciais numa campanha que colhia senha e código, e os atacantes chegaram a dados de 163 clientes; depois, a empresa distribuiu chaves FIDO2 a todos. Na Cloudflare, ao menos 76 funcionários receberam a mensagem em menos de um minuto, três digitaram as credenciais, e nada aconteceu: todo funcionário usa chave FIDO2, amarrada à origem, e a página falsa, que repassava em tempo real e pedia TOTP, não tinha o que pedir. Mesmo ataque, mesmas pessoas caindo, desfechos opostos: a diferença foi o fator.

## Laboratório

Opcional, na oficina, com o exemplo do SimpleWebAuthn (versão fixada pelo kit) e o navegador de laboratório. WebAuthn só funciona em contexto seguro, e `localhost` conta: no host, abra o túnel do kit até a porta 8000 da caixa e acesse por `http://localhost:8000`.
1. Nas ferramentas de desenvolvedor, ligue um autenticador virtual (painel WebAuthn), para não criar passkey de verdade. Registre e faça login.
2. Abra o mesmo servidor por `http://127.0.0.1:8000` e tente o login. Anote o erro e quem o deu.
3. No código do exemplo, ache onde `expectedOrigin` e `expectedRPID` são conferidos. Troque `expectedOrigin` por outra origem, reinicie e tente o login de novo. Desfaça.

Passa se as duas recusas aparecem e ele explica qual camada recusou cada uma (navegador no passo 2, servidor no passo 3) e por quê.

Próxima: 4.6, Recuperação de conta e account takeover. Gancho: a passkey fecha a porta da frente; agora, o que acontece quando alguém clica em "esqueci minha senha" no lugar da dona.
