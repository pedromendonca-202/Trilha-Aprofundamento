---
name: aula-4-2
description: Aula 4.2, Sessões no seu stack; sessão opaca contra autocontida, o ciclo de vida inteiro (criar, rotacionar, expirar, logout de verdade, revogar), a conta desativada que continua agindo e o Supabase Auth usado no servidor com getClaims e getUser. Carregue apenas quando o estado indicar esta aula.
user-invocable: false
---

# Aula 4.2: Sessões no seu stack

**Goal:** o aluno sabe que depois do login quem prova a identidade é a sessão, domina o ciclo de vida dela (nasce, gira, expira, morre no servidor e no navegador), sabe por que conta desativada continua agindo até o JWT expirar e como encurtar isso, e no servidor tira a identidade de `getClaims` ou `getUser`, nunca de `getSession`.

Contexto para discorrer, do seu jeito: o login acontece uma vez; a sessão prova a identidade em todas as requisições seguintes, então roubar a sessão é pular o login, o MFA incluído. Há duas formas. Na opaca, o navegador guarda um identificador aleatório e o servidor guarda o estado: revogar é apagar uma linha, e o custo é uma consulta por requisição. Na autocontida, o token carrega as afirmações assinadas (o JWT da 3.4): o servidor confere sem consultar ninguém, e por isso não consegue "desligar" um token antes do `exp`. A implementação de referência cabe num arquivo, o `auth_session.ts` do Lucia: identificador mais um segredo de 32 bytes aleatórios, o banco guarda só o SHA-256 do segredo (vazou a tabela, não vazaram as sessões), a comparação é em tempo constante e a expiração desliza a cada uso. Mínimo de entropia: 64 bits pela OWASP, pelo menos 112 pelo Copenhagen Book; 128 ou mais é a conta fácil.

O ciclo de vida. Nasce no login, e o identificador muda depois de autenticar e em toda mudança de privilégio: reaproveitar a sessão anônima do carrinho no login é fixação, porque quem plantou aquele identificador vira o usuário. Expira por ociosidade e por idade absoluta; a NIST dá a régua por nível: até 30 dias no AAL1, 24 horas e 1 hora ociosa no AAL2, 12 horas e 15 minutos no AAL3. Quantas sessões paralelas, e onde o usuário vê e derruba cada uma. Logout é visível em toda página e faz duas coisas: invalida no servidor e limpa o navegador. `Clear-Site-Data: "cookies", "storage"` manda o navegador apagar o que a origem guardou, e só funciona em contexto seguro. "Sair de todos os dispositivos" existe, trocar a senha oferece derrubar as outras sessões, e o admin consegue encerrar as de um usuário.

A conta desativada é onde o JWT cobra a conta. Revogar os refresh tokens impede sessão nova, mas o JWT de acesso já emitido continua válido até expirar: o PostgREST confere assinatura e validade, não pergunta se a conta ainda existe; o `getClaims` com chave assimétrica verifica localmente, também sem perguntar; e o Realtime guarda a permissão da conexão aberta até o JWT expirar ou chegar um novo. No Supabase local o JWT vale 3.600 segundos por padrão (`auth.jwt_expiry`). O que fecha a janela são três coisas juntas: JWT curto (5 minutos), checagem de "conta ativa" no servidor e na policy, e revogação das sessões (banir pelo Auth, que passa a recusar o usuário). O `getUser` vai ao servidor de Auth a cada chamada, e o Auth recusa usuário banido, usuário apagado e sessão que não existe mais: é a checagem cara e certa para a ação sensível.

Supabase Auth por dentro: JWT de acesso curto (a doc fala em 5 minutos a 1 hora) e refresh token de uso único, trocado a cada renovação. Reapresentar um refresh já usado fora da pequena janela de tolerância derruba a sessão inteira: é detecção de roubo, e é por isso que renovar em dois lugares desloga o usuário "do nada". No servidor, a sessão chega em cookie pelo `@supabase/ssr` (a decisão da 2.2), e cookie é entrada do usuário: a doc do Supabase para Next.js diz com todas as letras que qualquer um forja o cookie de sessão, que `getSession` lê do cookie sem revalidar, e que a página protegida usa `getClaims`. No Next.js 16, o refresh mora no `proxy.ts` (antes `middleware.ts`). A falha que o laboratório mostra é dupla, e vale nomear as duas: a rota confia na identidade do cookie **e** consulta com a chave secreta, que fura o RLS. Com o JWT do usuário na consulta, o banco conferiria a assinatura e o RLS limitaria às lojas de quem assinou; com a chave secreta, ninguém confere nada. O `aal` no JWT diz se a sessão passou por MFA (a 4.5 usa).

Reautenticação fecha a aula: trocar email, apagar a conta, ver uma chave de API e encerrar sessões pedem a senha ou a passkey de novo, porque sessão roubada não sabe a senha. O Supabase tem a opção de exigir login recente (24 horas) ou um código para trocar a senha.

Sala e oficina. A 2.2 (onde mora o token, cookie e decisão de sessão) e a 3.4 (JWT) já foram dadas: referencie. Fica para depois: login delegado (4.3 e 4.4), MFA e `aal2` (4.5), o RLS que a chave secreta fura (5.2), o worker com conexão direta (5.2).

## Antes de começar

Pergunte onde os sistemas dele leem o usuário no servidor (página, Server Action, rota de API) e com que função. Não peça o código: a resposta dele vira o exemplo.

## Marcos

`node .claude/scripts/trilha.js milestone 4.2 <id>`:

- `opaco-x-autocontido`: ele compara as duas formas pelo que custa revogar. *Conceito:* um atendente foi demitido agora; na sessão opaca, como você o tira, e na de JWT, o que precisa existir para tirar? Caça quem acha que JWT se revoga apagando alguma coisa no banco.
- `ciclo-de-vida`: ele sabe quando o identificador nasce e gira, a fixação, e as expirações ociosa e absoluta da NIST.
- `logout-de-verdade`: ele sabe que logout invalida no servidor e limpa o navegador, e onde entra `Clear-Site-Data`.
- `conta-desativada`: ele sabe por que a conta desativada ainda age e as três coisas que fecham a janela. *Aplicação:* a dona desativa a atendente às 14h; o JWT dela foi emitido às 13h50 e vale 60 minutos; o que a atendente ainda faz, por onde, e até quando? Caça quem acha que revogar o refresh token encerra tudo.
- `supabase-servidor`: ele sabe por que `getSession` não serve no servidor e quando usar `getClaims` e `getUser`. *Previsão, antes:* a rota de servidor pega o usuário com `getSession`; mesmo que o cookie fosse `HttpOnly`, o que impede alguém de trocar quem ele é? Caça quem acha que `HttpOnly` protege o cookie do próprio dono.

## Caso real

CircleCI (relatório de 12/01/2023): malware no notebook de um engenheiro, não detectado pelo antivírus, roubou uma sessão de SSO já validada com 2FA; com o cookie, o atacante se passou pelo engenheiro em outro lugar, chegou a sistemas de produção e levou variáveis de ambiente, tokens e chaves de clientes. A lição para a aula: a sessão vale a senha e o segundo fator juntos, e o que limita o estrago é vida curta, reautenticação para o que é sensível e revogação que funciona.

## Laboratório

Na oficina, contra o Balcão. A classe é identidade lida sem validação; a funcionalidade é o relatório da loja.
1. Ache a rota de servidor que decide quem é o usuário sem validar o token. Abra o cookie de sessão no navegador de laboratório, entenda o formato e troque a identidade, sem reassinar nada. Prove lendo o relatório de outra loja.
2. Corrija: identidade por `getClaims` (ou `getUser`) e consulta com o cliente do usuário, não com a chave secreta. Repita o ataque.
3. Como dona, desative uma atendente de teste e meça por quantos minutos a sessão dela ainda age (relatório, chat).
4. Encurte: `auth.jwt_expiry` em 300, checagem de conta ativa no servidor e na policy, revogação das sessões. Meça de novo.

Passa se o ataque funciona antes e falha depois, e ele mostra os minutos medidos antes e depois e o que fez cair o número. `./balcao conferir 4.2` confirma de fora.

Próxima: 4.3, OAuth e OIDC pacote a pacote. Gancho: até aqui o seu sistema autenticou; quando o login vem do Google, quem autentica é outro, e o seu app recebe um código que precisa saber de onde veio.
