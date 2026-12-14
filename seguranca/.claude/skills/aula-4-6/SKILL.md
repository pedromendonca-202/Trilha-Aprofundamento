---
name: aula-4-6
description: Aula 4.6, Recuperação de conta e account takeover; por que o "esqueci minha senha" manda na conta, token de reset aleatório, único, curto e guardado como hash, o link envenenado pelo Host, o parâmetro que aceita uma lista de emails, troca de senha, email e MFA, e o mapa de todos os caminhos de account takeover. Carregue apenas quando o estado indicar esta aula.
user-invocable: false
---

# Aula 4.6: Recuperação de conta e account takeover

**Goal:** o aluno desenha reset de senha, código de ativação e troca de email e de MFA que não viram porta dos fundos (token aleatório, de uso único, curto, guardado como hash, link com domínio fixo, página que não vaza `Referer`), reconhece o envenenamento pelo `Host` e o parâmetro que aceita mais do que devia, e fecha o módulo com o mapa de account takeover do próprio sistema.

Contexto para discorrer, do seu jeito: a recuperação existe para quem perdeu tudo, então ela ignora, por desenho, os outros fatores. A conta vale o que vale o "esqueci minha senha". Na maioria dos sistemas, quem controla a caixa de email do usuário controla a conta, e a segurança dela é a do provedor de email dele. Por isso o reset não pode pular o MFA que o usuário ligou: no caso do GitLab, quem tinha 2FA teve a senha trocada, mas não perdeu a conta. A NIST reconhece quatro jeitos de recuperar (códigos de recuperação guardados, código enviado a um endereço já verificado, contato de recuperação e nova prova de identidade) e manda notificar o titular em toda recuperação.

O token de reset e o código de ativação seguem a mesma receita. Saem de gerador criptográfico, com 128 bits ou mais (o mínimo do Copenhagen Book é 112). São de uso único: a leitura apaga, numa transação. Expiram em minutos (15 é a escolha do Balcão corrigido; a NIST aceita até 24 horas no código de recuperação enviado por email; no Supabase local, o OTP de email vale uma hora por padrão, em `auth.email.otp_expiry`). São guardados como hash, porque um backup vazado com tokens em claro é uma lista de resets prontos. Usar um token invalida os outros e, na troca de senha, oferece derrubar as sessões (4.2).

O link é onde o token mais vaza. Se o servidor monta a URL a partir do `Host` (ou do `X-Forwarded-Host`) da requisição, o atacante pede o reset da vítima mandando o domínio dele nesse cabeçalho. O email sai do servidor legítimo, para a caixa legítima, com um link que aponta para o atacante. Basta um clique da vítima, e às vezes nem isso: filtros de email abrem os links para checar se são seguros, e a demonstração do IppSec mostra um robô entregando o token. A correção é URL base fixa, vinda da configuração, ou lista de domínios permitidos. O reset do próprio Supabase faz isso: o `site_url` e a lista exata de `additional_redirect_urls` limitam para onde o link pode mandar; o risco mora no reset que você escreve à mão, como o do painel admin do Balcão. Na página que o link abre, `Referrer-Policy: no-referrer`, porque token na URL vaza pelo `Referer` para qualquer recurso de terceiro da página, e pelos logs.

O parâmetro que aceita mais do que devia é o caso do GitLab (CVE-2023-7028, nota 10,0): do 16.1.0, em maio de 2023, até as correções de janeiro de 2024, o reset aceitava uma lista de emails no lugar de um só e mandava o link também para um endereço não verificado. A pista de exploração que o próprio GitLab publicou: o parâmetro `email` chegando como array JSON com vários endereços. Nenhuma interação da vítima. A lição é de schema: o campo que é um email aceita um email, e o resto é recusado (a 7.1 volta nisso).

Trocar a senha pede a senha atual. Trocar o email pede reautenticação (4.2), confirmação no endereço novo, aviso ao antigo e uma janela para desfazer; no Supabase, a confirmação nos dois endereços é o padrão (`double_confirm_changes`). Trocar ou recuperar o MFA pede prova do mesmo nível do cadastro, e o suporte humano é vetor: "perdi o celular" dito com convicção é engenharia social, e o atendimento precisa de roteiro com verificação.

Feche com o mapa do account takeover, que junta o módulo: senha (stuffing, 4.1), sessão (roubo de cookie e conta desativada, 4.2), OAuth (`redirect_uri` e `state`, 4.3), vinculação (4.4), MFA fraco (AitM e fallback, 4.5) e recuperação (hoje). Para cada caminho, onde o sistema dele corta. É uma entrada do `modelo-de-ameacas.md`, da 1.3.

Sala e oficina. A 1.3 (modelo de ameaças), a 2.1 (Repeater) e as aulas 4.1 a 4.5 já foram dadas: referencie. Fica para depois: schema estrito (7.1), email transacional e domínio (11.5), alerta de reset suspeito (13.1).

## Marcos

`node .claude/scripts/trilha.js milestone 4.6 <id>`:

- `elo-fraco`: ele sabe que a recuperação ignora os outros fatores, que o email é a conta, e que reset não pula o MFA ligado.
- `token-de-reset`: ele desenha o token de reset e de ativação. *Conceito:* o banco guarda o token de reset em claro e um backup vaza; o que o atacante faz com ele, e o que muda se fosse o hash? Caça quem acha que token temporário dispensa hash.
- `host-header`: ele explica o envenenamento do link e as duas correções. *Previsão, antes:* o servidor monta o link de reset com o endereço que veio na requisição; o atacante pede o reset da dona mandando o domínio dele nesse campo; o email sai de qual servidor, para quem, e com qual link? Caça quem acha que o atacante precisa invadir a caixa de email.
- `troca-de-email`: ele sabe o que trocar senha, email e MFA exigem, e o suporte como vetor.
- `mapa-ato`: ele monta o mapa de account takeover do sistema dele. *Aplicação:* para cada caminho do mapa, onde o seu sistema corta hoje, e qual está aberto? Caça quem lista os caminhos e não aponta o corte.

## Caso real

GitLab, CVE-2023-7028 (release de segurança 16.7.2, 11/01/2024): o reset de senha aceitava uma lista de emails e entregava o link também a um endereço não verificado, o do atacante. Era account takeover sem interação, com nota 10,0, presente desde o 16.1.0. Contas com 2FA tiveram a senha redefinida, mas não foram tomadas. Duas lições numa falha: o parâmetro que aceita mais do que devia, e o segundo fator que o reset não pula.

## Laboratório

Na oficina, contra o Balcão, com o servidor de escuta (`./balcao escuta`) e a caixa de email local do kit (Mailpit). A classe é envenenamento do link de reset; a funcionalidade é o "esqueci minha senha" do painel admin.
1. Peça um reset para a sua conta de admin de teste, abra o email na caixa local e veja como o link é montado.
2. No Burp, repita o pedido para a conta da dona, mudando o cabeçalho que o servidor usa para montar o link, de modo que aponte para o servidor de escuta. O robô que lê a caixa da dona abre o link. Capture o token na escuta e use-o.
3. Corrija: URL base fixa, token aleatório de 32 bytes guardado como SHA-256, uso único, 15 minutos, invalidação dos outros, `Referrer-Policy: no-referrer` na página do link.
4. Repita o ataque. Depois use um token legítimo e tente usá-lo de novo.

Passa se o token chega à escuta antes da correção e não depois, e o token já usado é recusado. Ele traz o diff e a linha do mapa de ATO que esta correção fecha; `./balcao conferir 4.6` confirma de fora.

Próxima: Q4, Quiz do Módulo 4. Gancho: o módulo inteiro em cenários; depois dele, a 5.1 sai de quem é o usuário para o que ele pode fazer.
