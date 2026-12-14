---
name: aula-4-4
description: Aula 4.4, Login social, vinculação de contas, BFF e SSO corporativo; o takeover por vinculação de email não verificado, todos os caminhos de login documentados, onde ficam os tokens num app de navegador (RFC 10017), as duas sessões do login federado e o que responder quando um cliente empresa pede SAML e SCIM. Carregue apenas quando o estado indicar esta aula.
user-invocable: false
---

# Aula 4.4: Login social, vinculação de contas, BFF e SSO corporativo

**Goal:** o aluno nunca vincula contas por email não verificado, lista todos os caminhos de login do sistema com os controles de cada um, decide onde ficam os tokens num app de navegador sabendo o que cada padrão da RFC 10017 expõe, separa a sessão do app da sessão do provedor e responde a um cliente empresa que pede SSO com um provedor de SAML ou OIDC e SCIM, nunca com SAML feito à mão.

Contexto para discorrer, do seu jeito: o fluxo da 4.3 pode estar perfeito e a conta cair mesmo assim, na hora de decidir **a quem** a identidade que chegou pertence. Vincular pelo email é a armadilha. Se o provedor afirma um email que não verificou, quem cria lá uma conta com o email da vítima entra na conta dela no seu app. O *pre-account takeover* é o inverso: o atacante se cadastra primeiro no seu app, por senha, com o email da vítima e sem confirmar; semanas depois ela entra com o Google, o app vincula a identidade nova à conta que já existia, e o atacante continua com a senha dele, dentro. O Supabase vincula automaticamente identidades com o mesmo email, cita o pre-account takeover na própria doc e, para evitar, remove as identidades não confirmadas da conta no momento de vincular; contas de SSO por SAML ele não vincula nunca, e a doc avisa que o email deixa de ser único. Com vários provedores, dois podem afirmar o mesmo email para pessoas diferentes, e um `sub` só é único dentro do emissor dele. Por isso o usuário é o UUID (ou `sub` mais emissor, da 4.3), não o email.

Todo caminho de login vale tanto quanto o principal: senha, magic link, OTP por email ou SMS, cada login social, SSO, passkey. Um caminho esquecido, sem limite de tentativa, sem MFA ou com vinculação frouxa, é a porta que o atacante escolhe. Por isso todos ficam escritos, com o que cada um verifica e o que cada um vincula. É a fluência de hoje.

Onde ficam os tokens num app de navegador é a RFC 10017 (agosto de 2026, BCP 212, de Parecki, De Ryck e Waite). O inimigo modelado é JavaScript malicioso rodando na sua origem: XSS (2.4) ou dependência comprometida (8.3). Três padrões. No **BFF**, o servidor é o cliente OAuth confidencial, os tokens nunca chegam ao navegador e a sessão é um cookie `HttpOnly`. No **backend mediador de tokens**, o servidor faz o fluxo e entrega o access token ao navegador. No **cliente só no navegador**, tudo mora no JS. Contra o código malicioso, o cliente no navegador perde tudo: o script lê os tokens ou simplesmente inicia um fluxo novo e silencioso e pega um par fresco, e a rotação do refresh token não salva (é a demonstração da palestra do De Ryck). Com BFF, o script ainda consegue mandar requisições pela sessão da vítima enquanto ela está na página, e a RFC diz que nada impede isso a não ser não executar o código malicioso; o que ele perde é levar os tokens embora e usar por dias. DPoP (RFC 9449) prende o token a uma chave do cliente: token copiado sem a chave não serve, mas o script que roda na página usa a chave dali. A decisão BFF ou não é a da 2.2, agora com o nome do padrão, e é o caminho B do painel admin do Balcão.

Sessão federada são duas sessões: a do seu app e a do provedor. Sair do app não sai do Google, e o próximo "Entrar com Google" volta sem perguntar nada; ação sensível pede reautenticação no provedor (OIDC `prompt=login` ou `max_age`, conferindo o `auth_time` que volta). E a sessão do app nasce de uma ação do usuário, não de uma resposta que chegou sem ser pedida: a doc de SAML do Supabase explica que o fluxo iniciado pelo provedor não funciona com PKCE, porque chega sem o `verifier`, e recomenda que o atalho do provedor aponte para uma rota do app que inicia o fluxo.

SSO corporativo é pergunta de venda: a rede de clínicas quer entrar pelo Entra ID ou pelo Okta dela (SAML ou OIDC) e quer SCIM, o padrão para o diretório criar e remover usuários no seu app. A resposta é usar um provedor (o SAML do Supabase, do plano Pro para cima; WorkOS; Keycloak), nunca implementar SAML. O SAML depende de assinatura XML e de parser, e o caso ruby-saml mostra o preço. A asserção vale uma vez só. E o SCIM é o que tira o acesso do ex-funcionário do cliente no dia em que ele sai do diretório, desde que a remoção derrube também as sessões abertas (4.2). A Arquitetura 6.3 trata o SSO como requisito de produto; aqui é a segurança dele.

Por fim, servidor MCP remoto com OAuth é o mesmo fluxo: o servidor MCP é servidor de recurso OAuth 2.1 (especificação de 2026-07-28), com `aud`, PKCE e `iss` da 4.3. A 9.7 aprofunda.

Sala, com fluência em texto. A 2.2 (decisão de sessão, caminhos A e B), a 2.4 (XSS) e a 4.3 já foram dadas: referencie. Fica para depois: MFA em todos os caminhos (4.5), recuperação (4.6), dependência comprometida (8.3), MCP (9.7).

## Marcos

`node .claude/scripts/trilha.js milestone 4.4 <id>`:

- `vincular-por-email`: ele explica o takeover por vinculação e o pre-account takeover, e por que o usuário é o UUID. *Previsão, antes:* o app aceita cadastro por senha sem confirmar o email e também "Entrar com Google", e vincula pelo email. Um atacante cadastra `ana@clinica.com.br` com a senha dele; um mês depois a Ana entra com o Google. O que acontece? Caça quem acha que o Google ter verificado o email resolve.
- `caminhos-de-login`: ele sabe que todo caminho vale o principal e tem de estar documentado com os seus controles.
- `bff-e-tokens`: ele compara os três padrões da RFC 10017 pelo que o código malicioso consegue em cada um. *Conceito:* com BFF, um XSS na página ainda consegue o quê, e o que deixa de conseguir? Caça quem acha que BFF neutraliza XSS.
- `sessao-federada`: ele separa a sessão do app da do provedor, sabe pedir reautenticação no provedor e por que a sessão nasce de ação do usuário.
- `sso-corporativo`: ele propõe provedor com SAML ou OIDC e SCIM, e sabe por que não implementar SAML. *Aplicação:* a rede de clínicas exige que quem sai da empresa perca o acesso no mesmo dia; o que você propõe, e o que ainda fica aberto depois do SCIM? Caça quem esquece as sessões já abertas.

## Caso real

ruby-saml, CVE-2025-25291 e CVE-2025-25292 (GitHub Security Lab, 12/03/2025): a biblioteca usava dois parsers XML, REXML e Nokogiri, no caminho da verificação de assinatura, e os dois liam o mesmo documento de jeitos diferentes. Quem tivesse uma única assinatura válida da organização-alvo montava asserções de qualquer usuário: login como qualquer um. Afetava até a 1.17.0, corrigido na 1.18.0, e o GitHub achou uma instância explorável no GitLab. A lição é a da aula: SAML é assinatura XML mais parser, e isso não se escreve à mão.

## Fluência

Sobre o sistema dele (ou o Balcão, se ele não tiver um): ele lista todos os caminhos de login (senha, magic link, OTP, cada social, SSO, passkey), e para cada um o que verifica antes de criar sessão e antes de vincular a uma conta existente. Depois escreve a decisão BFF ou não para o sistema, com o custo, em poucas linhas. Opcional, depois: o lab "Forced OAuth profile linking" da PortSwigger, se ainda não fez na 4.3. Passa se nenhum caminho vincula por email não verificado, se a lista tem todos os caminhos que o sistema oferece (inclusive o que ele esqueceu e você perguntou), e se a decisão cita o que o navegador guarda em cada opção. Registre com `fluencia 4.4 passou|nao-passou <tentativas>`.

Próxima: 4.5, MFA e passkeys. Gancho: todos os caminhos estão no papel; agora, por que um segundo fator que a pessoa digita cai num site falso e uma passkey não.
