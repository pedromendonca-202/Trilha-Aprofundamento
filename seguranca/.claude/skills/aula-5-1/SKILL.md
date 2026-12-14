---
name: aula-5-1
description: Aula 5.1, Autorização. Os três níveis (objeto, função, propriedade), a matriz de autorização como oráculo, RBAC, ABAC e ReBAC, onde a checagem mora no Next.js e o que a plataforma não garante. Carregue apenas quando o estado indicar esta aula.
user-invocable: false
---

# Aula 5.1: Autorização: modelos, IDOR e onde decidir

**Goal:** o aluno separa autenticação de autorização, reconhece falha por objeto, por função e por propriedade, escreve a matriz de autorização de um sistema e a usa como oráculo de teste, escolhe entre RBAC, ABAC e ReBAC pelo formato da regra, e sabe que no Next.js cada Server Action e cada Route Handler é uma porta pública que checa sozinha, perto do dado.

Contexto para discorrer, do seu jeito: o M4 respondeu quem é o usuário; autorização é o que ele pode fazer com cada coisa, e é onde mais se erra. O controle de acesso quebrado segue em primeiro no OWASP Top 10:2025, achado de alguma forma em 100% das aplicações testadas. São três níveis. **Objeto** (IDOR, que a API Top 10 chama de BOLA, API1): a rota confere que há sessão e não confere de quem é o recurso; o ID pode estar na URL, no corpo, num cabeçalho, num campo escondido. É o ataque horizontal, de usuário para usuário do mesmo papel. **Função** (BFLA, API5): a rota de admin ou a action de "promover" existe para todos, só o botão some; é o ataque vertical. **Propriedade** (BOPLA, API3): o objeto é dele, mas um campo não é, para ler (o `select *` que devolve `stripe_customer_id`) ou para escrever (`role` ou `loja_id` aceitos no corpo); a 7.1 aprofunda. UUID não é controle de acesso: dificulta adivinhar, mas vaza em link compartilhado, log, e-mail e na resposta de outra rota, e a OWASP trata ID opaco como defesa contra enumeração, nunca como autorização. Quando a resposta for negar, 404 em vez de 403 não conta ao atacante que o objeto existe em outro tenant. A **matriz** é papel × recurso × ação, com uma coluna para campos sensíveis e outra para "anônimo"; o ASVS 5.0 a pede já no nível 1 (8.1.1, regras por função e por dado; a 8.1.2, por campo, é nível 2). Sem ela, "acesso indevido" é opinião; com ela, cada célula vira um caso de teste com dois usuários. Os **modelos** saem do formato da regra: ACL é lista por objeto; RBAC, papel dá permissão, e basta quando a regra cabe em "atendente pode X"; ABAC decide por atributo (loja do pedido, status, horário), e é o que "só pedidos da própria loja, e só se não estiver faturado" exige; ReBAC decide pela relação (dono da pasta, membro do time, compartilhado com), o modelo do Zanzibar do Google (USENIX ATC 2019, trilhões de listas de acesso, milhões de checagens por segundo), base do OpenFGA. A folha de Autorização da OWASP recomenda preferir ABAC e ReBAC a RBAC puro no código de aplicação. Política fora do código (Cerbos, OpenFGA) é opção quando a regra muda mais que o código; onde a decisão mora quando o sistema cresce é da Arquitetura 6.2. **Onde decidir:** no servidor, perto do dado, negando por padrão, em toda requisição (mediação completa). No Next.js, a documentação diz com todas as letras que uma Server Action exportada é alcançável por POST direto, mesmo sem ser importada em lugar nenhum, e que a checagem da página não se estende às actions definidas nela. Route Handler idem. O `middleware`, que no Next.js 16 virou `proxy`, não é barreira única: um matcher que muda tira a cobertura sem aviso, e em março de 2025 o CVE-2025-29927 mostrou que um cabeçalho interno (`x-middleware-subrequest`) pulava o middleware inteiro. O padrão é a camada de acesso a dados (DAL): um módulo `server-only` que é o único a falar com o banco e que confere sessão e permissão sobre o objeto pedido antes de devolver só os campos que a tela precisa. Por fim, **segurança emprestada**: a plataforma entrega autenticação e uma API, não a sua matriz. Em julho de 2025 a Wiz achou no Base44 endpoints de cadastro e verificação, listados num Swagger público, que aceitavam só o `app_id` (visível na URL de cada app) e criavam conta verificada em app privado com SSO; a Wix corrigiu em menos de 24 h. Pergunte sempre o que a plataforma garante e o que fica com você.

Sala e oficina. A 1.3 (modelo de ameaças), a 2.1 (Burp) e a 4.2 (sessão no servidor, `getClaims`) já foram dadas: referencie. Fica para depois: RLS e quem fura (5.2), armadilhas do Supabase (5.3), isolamento entre clientes (5.4), BOPLA e schema estrito (7.1).

## Marcos

`node .claude/scripts/trilha.js milestone 5.1 <id>`:

- `tres-niveis`: ele separa objeto, função e propriedade, sabe que UUID não autoriza e por que 404 pode ser melhor que 403. *Previsão, antes:* uma clínica de fisioterapia agenda online; a rota `/api/consultas/[id]` usa UUID aleatório e confere só se há sessão. Um paciente de outra clínica, logado, consegue abrir a consulta de alguém? Caça quem acha que ID impossível de adivinhar é controle de acesso.
- `matriz`: ele escreve papel × recurso × ação, com campos e anônimo, e sabe que cada célula é um teste com dois usuários.
- `modelos`: ele escolhe o modelo pelo formato da regra. *Conceito:* num escritório de contabilidade, cada contador vê só os clientes que atende, a sócia vê todos e um documento pode ser compartilhado com um cliente específico; papel resolve? Caça quem tenta expressar relação com papel e acaba com um papel por cliente.
- `onde-decidir`: ele sabe que cada action e cada handler checa sozinho, no DAL, negando por padrão, e que middleware não é barreira. *Aplicação:* o layout de `/admin` redireciona quem não é admin, e a Server Action `excluirLoja` mora no mesmo arquivo; o que acontece quando um atendente a chama por POST? Caça quem acha que a checagem da página protege as actions dela.
- `plataforma`: ele diz o que o Supabase ou o gerador de app garante e o que é dele, com o Base44 como exemplo.

## Caso real

First American Financial, maio de 2019. O link de um documento de uma compra de imóvel trazia um número de nove dígitos; mudando o número, apareciam documentos de outras pessoas, sem login. O Krebs confirmou cerca de 885 milhões de arquivos desde 2003, com extratos e comprovantes de transferência. Causa: IDOR puro, nenhuma checagem de dono. Lição: "de quem é este objeto, e quem pede?" em toda requisição; o ID sequencial só tornou a enumeração trivial.

## Laboratório

Na oficina, contra o Balcão local, com o Burp. O tutor dá a classe e a funcionalidade, nunca a rota.

1. Com `./balcao contas`, pegue as credenciais semeadas: dono e atendente da loja A, dono da loja B e o admin.
2. Escreva `matriz.md` e a versão `matriz.json` (papéis dono, atendente, admin e anônimo; recursos loja, pedido, documento, crédito; ações ler, criar, alterar, apagar; campos sensíveis à parte). Mostre ao tutor antes de atacar.
3. Navegue como dono de A pelo Burp, nos pedidos e na gestão da equipe. Repita as requisições com a sessão do dono de B e do atendente de A. Ache ao menos um acesso por objeto e um por função que a matriz proíbe e o Balcão permite.
4. Escreva um teste automatizado que percorre `matriz.json` e, para cada célula, faz a requisição com o usuário certo e espera permitido ou 403/404. Rode: ele falha onde você achou a brecha.
5. Corrija num DAL `server-only`: uma função que confere sessão, membership e papel sobre o objeto pedido, chamada por toda rota e action que recebe ID. Rode o teste de novo.

Passa se os acessos indevidos funcionam antes e voltam 403/404 depois, e o teste gerado da matriz fica verde. Ele mostra `matriz.md`, as duas saídas do teste e o diff do DAL. Extra: o lab 01 do vulnerable-node e a cesta alheia do Juice Shop.

Próxima: 5.2, RLS por dentro, e quem fura o RLS. Gancho: a rota do pedido consultava com a chave secreta, então nada embaixo do DAL protegia; na próxima, a barreira desce para o banco, e a primeira pergunta é o que um estranho faz só com a chave que está no seu JavaScript.
