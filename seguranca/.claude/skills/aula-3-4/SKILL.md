---
name: aula-3-4
description: Aula 3.4, JWT e tokens autocontidos: a carga é pública, as armadilhas em que o atacante escolhe o algoritmo ou a chave, segredo HMAC fraco, por que JWT não se revoga e não é sessão, e como validar com jose e com o Supabase. Carregue apenas quando o estado indicar esta aula.
user-invocable: false
---

# Aula 3.4: JWT e tokens autocontidos

**Goal:** o aluno valida JWT do jeito certo (algoritmo fixo, `iss`, `aud`, `exp`, tipo, chave de fonte fixa), reconhece e explora em laboratório as armadilhas clássicas, e sabe por que um JWT não se desfaz antes de expirar e por que não é sessão.

Contexto para discorrer, do seu jeito: JWT é cabeçalho, carga e assinatura, cada parte em base64url separada por ponto. Base64 não é cifra: qualquer um que tenha o token lê a carga, então nada de segredo, CPF ou dado de saúde ali. O comum é JWS (assinado: prova quem emitiu e que não mudou); JWE (cifrado) é raro. Os claims que importam: `iss` (quem emitiu), `sub` (sobre quem), `aud` (para quem), `exp`, `nbf`, `iat` e `jti`. Decodificar não é verificar: `decodeJwt` lê qualquer coisa, inclusive um token que alguém escreveu à mão. A ideia central da RFC 8725 é que o token é entrada do atacante, inclusive o cabeçalho. Se o verificador deixa o cabeçalho escolher o algoritmo, nascem duas falhas antigas: `alg: none`, que bibliotecas aceitavam como assinatura válida (a divulgação de 2015 atingiu várias), e a confusão RS256→HS256: o servidor verifica com a chave pública, o atacante manda `HS256` e assina um HMAC usando essa mesma chave pública como segredo, que todo mundo tem. A `jose` tipa as chaves e recusa os dois casos, mas não protege de quem passa o PEM da chave pública como bytes e esquece `algorithms`: aí o token forjado em HS256 passa, e o RS256 verdadeiro é que dá erro de tipo de chave. Segredo HMAC fraco cai offline: um único token válido basta para testar candidatos sem tocar no servidor, então segredo de HS256 é 256 bits de CSPRNG, nunca uma frase. Cabeçalhos que dizem onde achar a chave (`kid`, `jku`, `x5u`) também são entrada: `kid` usado em caminho de arquivo ou consulta vira injeção, e `jku` seguido sem lista fixa deixa o atacante servir a própria chave. Sem conferir `aud` e `iss`, um token válido de outro sistema ou do ambiente de teste (mesmo segredo em staging e produção) entra; sem conferir o tipo, um ID token do OIDC passa como access token: tipo explícito (`typ: at+jwt`, RFC 9068) e regras de validação que um tipo não satisfaz pelo outro. Revogação: o token é autocontido e vale até `exp`, mesmo depois de logout, troca de senha ou conta desativada. A saída é token de acesso curto (5 a 15 minutos), refresh token com rotação (o reuso de um refresh velho denuncia roubo e derruba a família), e lista de revogação por `jti` ou por sessão só onde precisa. Por isso JWT não é sessão: sessão é estado no servidor que se apaga; o JWT carrega uma foto dos claims, que fica velha até o próximo refresh (o papel removido continua no token). No Supabase: chaves de assinatura assimétricas (ES256 é a recomendada; HS256 não é recomendado em produção; a P-256 da ES256 é uma das curvas de 256 bits de que a 3.1 falou, então o algoritmo aceito fica numa linha de configuração, fácil de trocar), `aud` é `authenticated`, `iss` é a URL do Auth do projeto, e `getClaims` verifica a assinatura localmente pelo JWKS quando a chave é assimétrica, chamando o servidor quando é HS256. Validar certo com `jose`: `jwtVerify(token, JWKS, { algorithms: ['ES256'], issuer, audience, typ, requiredClaims: ['exp', 'sub'] })`, com o JWKS de uma URL fixa na configuração (`createRemoteJWKSet`), nunca de um campo do token. Sem `requiredClaims`, token sem `exp` vale para sempre.

Sala e oficina. A 3.1 (MAC contra assinatura, aleatoriedade) já foi dada: referencie. A 1.1 contou o caso da Microsoft pela cascata; aqui volta pela validação. Fica para depois: sessões do Supabase e `getSession` no servidor (4.2), ID token e access token no OAuth (4.3), chave de assinatura vazada e rotação (8.2).

## Marcos

`node .claude/scripts/trilha.js milestone 3.4 <id>`:

- `estrutura`: ele lê um JWT à mão e sabe o que é público nele. *Previsão, antes:* o app da Clínica Veterinária Patas põe no JWT o plano e o CPF do tutor, assinados com HS256; quem consegue ler o CPF? Caça quem acha que token assinado é token cifrado.
- `alg-none-e-confusao`: ele sabe por que o algoritmo e a chave nunca vêm do token. *Conceito:* o servidor verifica RS256 com uma chave que é pública; como alguém sem a chave privada faz um token aceito? Caça quem acha que chave pública não serve de arma.
- `segredo-fraco`: ele sabe que um token basta para atacar o segredo offline e como se gera um segredo de verdade.
- `revogacao`: ele sabe o que vale até `exp` e o que encurta o estrago. *Aplicação:* uma atendente é desligada às 10h, e o token de 60 minutos dela foi emitido às 9h55; o que ela ainda consegue fazer, e o que você muda? Caça quem acha que desativar a conta derruba o token.
- `validar-certo`: ele escreve a chamada `jwtVerify` com tudo fixo e sabe o que o `getClaims` do Supabase confere.

## Caso real

Microsoft, 2023 (relatório do CSRB): um grupo usou uma chave de assinatura de contas pessoais, de 2016, para forjar tokens. A chave devia valer só para contas de consumidor, mas um endpoint OIDC comum listava chaves dos dois sistemas, e os SDKs não separavam uma da outra: tokens assinados com a chave de consumidor entraram em e-mail corporativo, inclusive de órgãos do governo americano. A assinatura era válida; o erro era aceitar uma chave que não pertencia àquele emissor. Lição: validar é amarrar chave, emissor e público, não só conferir a matemática. Fonte no `referencias.md`.

## Laboratório

★ Recomendado. Primeiro, na PortSwigger Academy (plataforma que autoriza o ataque): os labs de JWT "unverified signature", "flawed signature verification" e "weak signing key".

Depois, na oficina (`../oficina-seguranca`): `./kit m3 jwt` sobe o serviço de teste em `http://$OFICINA_IP:4304` (publicado só no IP da VM, como todo alvo), com `POST /login` (usuário `ana`, papel `cliente`), a chave pública em `/chave-publica.pem` e quatro versões da mesma rota, `/v1/admin`, `/v2/admin`, `/v3/admin` e `/certo/admin`, que só respondem 200 para papel `admin`. Cada versão frouxa tem um erro diferente de validação; ele descobre qual é qual lendo as respostas. Com o jwt_tool (fixado pelo kit): `-X a` para `alg: none`, `-X k -pk chave-publica.pem` para a confusão, `-C -d` com a lista de segredos do kit para o segredo fraco, e `-I -pc papel -pv admin` para trocar o papel.

Passa se ele mostra um token forjado recebendo 200 em pelo menos uma versão frouxa, diz qual erro cada versão comete, e mostra `/certo/admin` recusando os três tokens forjados com 401; e escreve a chamada `jwtVerify` que o sistema dele deveria ter.

Próxima: Q3, Quiz do Módulo 3. Gancho: com as primitivas, o TLS, a senha e o token no lugar, o quiz mistura os quatro em situações em que a escolha errada parece razoável.
