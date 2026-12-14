---
name: aula-5-1
description: Aula 5.1, Autorização. Os três níveis (objeto, função, propriedade), a matriz de autorização como oráculo, RBAC, ABAC e ReBAC, onde a checagem mora no Next.js e o que a plataforma não garante. Carregue apenas quando o estado indicar esta aula.
user-invocable: false
---

# Aula 5.1: Autorização: modelos, IDOR e onde decidir

**Goal:** o aluno separa autenticação de autorização, reconhece falha por objeto, por função e por propriedade, escreve a matriz de autorização de um sistema e a usa como oráculo de teste, escolhe entre RBAC, ABAC e ReBAC pelo formato da regra, e sabe que no Next.js cada Server Action e cada Route Handler é uma porta pública que checa sozinha, perto do dado.

Contexto para discorrer, do seu jeito: abra num hotel. Na recepção, pedem o seu documento e entregam um cartão. Isso responde *quem é você*. Agora imagine que o cartão abre todos os quartos. Ninguém invadiu nada, o seu documento é verdadeiro, e mesmo assim você está no quarto de um estranho. O Módulo 4 inteiro cuidou da recepção. Este módulo cuida das portas.

É aqui que mais se erra, e é onde o código feito com IA erra em silêncio: o agente põe login em tudo, a tela mostra só o que é do usuário, e ninguém perguntou ao servidor "e se este usuário logado pedir a coisa de outro?". O controle de acesso quebrado é o primeiro lugar do OWASP Top 10:2025, que o encontrou, de alguma forma, em 100% das aplicações testadas.

O fio dos marcos: os três jeitos de a porta estar aberta; como escrever quem pode o quê, para "acesso indevido" deixar de ser opinião; como a regra vira código; onde esse código mora; e o que a plataforma não faz por você. Fica para depois: a barreira dentro do banco (5.2), as armadilhas do Supabase (5.3), o isolamento entre clientes (5.4) e os campos do corpo da requisição a fundo (7.1).

## Antes de começar

- **Sessão** (4.2): depois do login, o navegador apresenta um token a cada pedido, e o servidor confere com `getClaims` de quem ele é. Hoje essa parte já está resolvida; a pergunta é a próxima.
- **A requisição é só texto** (2.1): o usuário pode mudar qualquer parte dela no Burp, inclusive o que a tela não deixa mudar.
- **Mediação completa e negar por padrão** (1.2): conferir a permissão em todo acesso, e recusar quando nenhuma regra autoriza.

## Como explicar

### tres-niveis

**Comece por:** a pergunta de previsão do marco, a da clínica. Deixe ele se comprometer.

**A ideia:** **autenticação** é saber quem pede. **Autorização** é decidir se essa pessoa pode fazer isso com aquela coisa. A segunda se esquece fácil, porque o app funciona perfeitamente sem ela. E ela falha em três lugares diferentes. Dê um por vez, sempre com a pergunta que o servidor deixou de fazer:

1. **Objeto: "este pedido é seu?"** A rota confere que há sessão e não confere de quem é o recurso. Trocar o identificador basta. É a falha mais comum, e se chama **IDOR** (referência direta insegura a objeto); a lista de APIs da OWASP usa outro nome para a mesma coisa, BOLA. O atacante tem o mesmo papel da vítima: é um ataque *horizontal*, de cliente para cliente.
2. **Função: "alguém como você pode fazer isso?"** A ação de administrador existe para todos, e só o botão foi escondido. É o ataque *vertical*, de baixo para cima (BFLA, na lista da OWASP).
3. **Propriedade: "este campo é para você?"** O objeto é dele, mas um pedaço não é. Vale para ler, quando a resposta traz uma coluna interna, e para escrever, quando o corpo aceita `"papel": "dono"` (BOPLA). A 7.1 aprofunda.

As três siglas são os nomes da lista da OWASP, *Broken Object*, *Function* e *Object Property Level Authorization*: autorização quebrada no nível do objeto, da função e da propriedade. Ele não precisa decorar; precisa saber qual das três perguntas faltou.

**Mostre:** as três no mesmo sistema, com uma atendente da loja A, logada de verdade.

```http
GET /api/pedidos/7f3a-da-loja-B                        ← objeto
200 {"cliente": "Rita", "total": 310}                     o pedido é de outra loja

POST /api/equipe/promover   {"usuario": "eu-mesma"}    ← função
200 {"papel": "dono"}                                     só um dono poderia chamar isto

GET /api/perfil                                        ← propriedade
200 {"nome": "Bia", "stripe_customer_id": "cus_..."}      o perfil é dela, o campo não é para ela
```

Nas três, a sessão é válida. Conferir a sessão não teria barrado nenhuma.

**Onde confunde:** "meu ID é um UUID, ninguém adivinha". É verdade que ninguém adivinha, e não é disso que se trata: o identificador vaza. Ele vai num link compartilhado, num e-mail, num log, na resposta de outra rota, e quem o recebe entra. O ID difícil atrapalha quem tenta em série; não responde se quem pediu pode. Também não olhe só para a URL: o identificador pode estar no corpo, num cabeçalho, num campo escondido do formulário ou no nome de um arquivo.

**Se ele travar:** volte ao hotel. Objeto: seu cartão abre o quarto do vizinho. Função: seu cartão abre a sala do gerente. Propriedade: o quarto é seu, mas deixaram na gaveta a ficha com o limite de crédito que o hotel lhe deu.

**Para ir mais fundo:** na hora de negar, existe uma escolha. `403` diz "existe, e você não pode"; `404` diz "não achei". Quando a própria existência é informação (um paciente, um pedido de outra loja), responda 404 nos dois casos, o inexistente e o proibido, para quem sonda não distinguir um do outro. A folha de prevenção de IDOR da OWASP recomenda isso, e recomenda também o ID aleatório, como camada extra e nunca como autorização.

### matriz

**Comece por:** "a atendente da loja A consegue cancelar um pedido. Isso é uma falha?". Ele não tem como saber, e esse é o ponto: depende de uma regra que ninguém escreveu.

**A ideia:** antes de testar autorização, é preciso dizer o que é certo. A **matriz de autorização** é uma tabela com papel, recurso e ação. Cada célula diz sim, não, ou sim com uma condição. Ela serve a três leitores ao mesmo tempo: o dono do negócio, que confirma a regra; o agente, que recebe a regra em vez de adivinhá-la; e o teste, que compara o sistema com ela. Um documento que decide se um resultado está certo se chama **oráculo** de teste.

**Mostre:** parta do vazio e preencha com ele, se possível com o sistema dele.

| Recurso e ação | Dono | Atendente | Anônimo |
|---|---|---|---|
| Pedido: ler | da própria loja | da própria loja | não |
| Pedido: cancelar | da própria loja | **não** | não |
| Equipe: promover | da própria loja | **não** | não |
| Loja: ler nome e horário | sim | sim | sim |
| Loja: ler `stripe_customer_id` | **não** | **não** | não |

Três detalhes da tabela valem uma pausa. "Da própria loja" é uma condição: ela pede dois usuários de lojas diferentes para ser testada. A coluna "anônimo" existe porque o esquecimento mais caro é a rota que nem login pede. E a última linha é um campo, não um objeto: o dono pode ler a loja e não pode ler aquela coluna.

Agora cada célula vira um teste. O mesmo pedido, três pessoas, três respostas esperadas:

```js
import { test } from 'node:test'
import assert from 'node:assert'

const base = 'http://localhost:3000'
const sessoes = {                      // o Cookie de cada conta de teste, copiado do Burp
  'dono-a': 'cole o Cookie do dono A',
  'dono-b': 'cole o Cookie do dono B',
  anonimo: '',
}

const casos = [
  // quem      método  rota                  esperado
  ['dono-a',  'GET', '/api/pedidos/7f3a', 200],
  ['dono-b',  'GET', '/api/pedidos/7f3a', 404],   // se vier 200, é IDOR
  ['anonimo', 'GET', '/api/pedidos/7f3a', 404],
]
for (const [quem, method, rota, esperado] of casos)
  test(`${quem} ${method} ${rota} dá ${esperado}`, async () => {
    const r = await fetch(base + rota, { method, headers: { cookie: sessoes[quem] } })
    assert.equal(r.status, esperado)
  })
```

**Onde confunde:** testar só com a própria conta. Com um usuário, tudo que volta é dele e tudo parece certo; a falha só aparece quando o segundo usuário pede a coisa do primeiro. E testar só as proibições também engana: um sistema fora do ar recusa tudo. Por isso o caso `200` fica na lista.

**Se ele travar:** escolha uma tela só do sistema dele, com um botão, e pergunte: quem pode apertar? Quem com certeza não pode? Essas duas respostas já são duas células.

**Para ir mais fundo:** a matriz é o primeiro requisito do capítulo de autorização do ASVS 5.0. O 8.1.1 (nível 1) pede as regras por função e por dado escritas; o 8.1.2 (nível 2) pede também por campo, para leitura e escrita. A OWASP tem uma folha inteira sobre guardar a matriz num arquivo que o teste lê, que é o que o laboratório faz: mudou a regra, mudou o teste.

### modelos

**Comece por:** uma regra que cresce. Na semana 1, "atendente vê pedidos". Na semana 2, "só o dono cancela, só na própria loja, e só se não foi faturado". Deixe ele dizer em que ponto o `if` de papel para de servir.

**A ideia:** há nomes para as formas de escrever a regra, e a forma certa sai da própria frase da regra. Leia a frase em voz alta e procure do que ela depende.

- "**Atendente** pode ver pedidos." Depende só do papel: **RBAC** (controle por papel). Simples, e basta enquanto a frase couber em "fulano do tipo X pode Y".
- "Só pedidos **da própria loja**, e só cancela **se não foi faturado**." Agora depende de características da pessoa e do objeto: a loja dela, a loja do pedido, o status. É **ABAC** (controle por atributo).
- "O professor vê os boletins **das turmas em que leciona**, e quem mais **recebeu o compartilhamento**." Depende de ligações entre pessoas e coisas: **ReBAC** (controle por relação).

Antes dos três existe a **ACL**, uma lista em cada objeto com os nomes de quem entra. É o compartilhamento de um arquivo por e-mail: ótima para exceções, cansativa quando a empresa tem mil arquivos e troca de funcionário.

**Mostre:** as duas semanas do sistema de pedidos e, depois, uma regra de outro sistema, o de uma escola.

```ts
// semana 1, papel
const podeVer = u.papel === 'atendente'

// semana 2, papel e atributos
const podeCancelar = u.papel === 'dono'
  && u.lojaId === pedido.lojaId && pedido.status !== 'faturado'
```

```
escola, relações: cada linha é um fato guardado
  bruno          leciona      turma-7b
  boletim-da-lia pertence-a   turma-7b
  rita           lê           boletim-da-lia

Bruno pode ler boletim-da-lia?   bruno → leciona → turma-7b ← pertence-a ← boletim-da-lia   sim
```

Ninguém escreveu "Bruno pode ler o boletim da Lia": isso saiu do caminho entre os fatos. Quando Bruno deixar a turma, apaga-se uma linha e todos os boletins dela se fecham para ele. Rita, a mãe, tem uma ligação direta com um boletim só.

**Onde confunde:** achar que escolher um modelo é adotar um produto. São formas de pensar; uma tabela `leciona (professor_id, turma_id)` no Postgres já é uma relação. E eles convivem: quase todo sistema real usa papel *e* loja.

**Se ele travar:** peça a regra do sistema dele em uma frase e sublinhe as palavras de que ela depende. Só um cargo? Papel. Um "da própria", "se", "até as 18h"? Atributo. Um "que ele atende", "do time dele", "compartilhado com"? Relação.

**Para ir mais fundo:** a folha de Autorização da OWASP recomenda preferir ABAC e ReBAC a RBAC puro em aplicação, porque papel sozinho não sabe dizer "só os dele". O ReBAC ficou conhecido com o Zanzibar, o sistema do Google por trás de Drive, YouTube e Calendar (USENIX ATC 2019): trilhões de listas de acesso, milhões de checagens por segundo. Ele inspirou o OpenFGA, que é aberto. Tirar a política do código e pôr num motor (OpenFGA, Cerbos) compensa quando a regra muda mais que o código; onde a decisão mora quando o sistema cresce é da Arquitetura 6.2.

### onde-decidir

**Comece por:** "quantas portas tem a sua página de pedidos?". Ele vai dizer uma. A página é uma; a rota de API que ela chama é outra (no Next.js, um *Route Handler*, o arquivo `route.ts`); cada Server Action é mais uma. O atacante escolhe.

**A ideia:** a decisão só vale se for tomada no servidor e em toda porta. A forma mais segura de garantir isso é não confiar que cada porta vai lembrar: é juntar o acesso ao banco num lugar só, que sempre pergunta antes de devolver. O nome desse lugar é **camada de acesso a dados**, ou DAL (*data access layer*): um módulo que só roda no servidor e é o único que fala com o banco.

```
página ─────────┐
Route Handler ──┼──►  DAL: quem pede? de quem é? pode?  ──►  banco
Server Action ──┘
```

**Mostre:** a rota do pedido, errada e certa.

```ts
// ERRADO: confere que há alguém, não de quem é o pedido
const { data } = await supabase.auth.getClaims()
if (!data) return new Response(null, { status: 401 })
return Response.json(await buscarPedido(id))      // qualquer id, de qualquer loja
```

```ts
// src/dal/pedidos.ts
import 'server-only'                              // o build quebra se a tela importar isto
import { createClient } from '@/lib/supabase/server'

export async function lerPedido(id: string) {
  const supabase = await createClient()
  const { data: sessao } = await supabase.auth.getClaims()          // quem pede?
  if (!sessao) return null

  const { data: pedido } = await supabase.from('pedidos')           // qual é o objeto?
    .select('id, loja_id, status, total').eq('id', id).maybeSingle()
  if (!pedido) return null

  const { data: vinculo } = await supabase.from('membros_loja')     // é da loja desse pedido?
    .select('papel').eq('loja_id', pedido.loja_id)
    .eq('user_id', sessao.claims.sub).maybeSingle()
  if (!vinculo) return null

  return { id: pedido.id, status: pedido.status, total: pedido.total }   // só o que a tela usa
}
```

A rota fica com duas linhas: chama `lerPedido` e responde 404 quando volta `null`. Leia a função com ele em voz alta: ela nega em três pontos e só libera no fim. Isso é negar por padrão. O papel volta no `vinculo`; a função que cancela um pedido confere também se ele é de dono.

Agora a Server Action. Ela parece uma função chamada por um botão, e é um endereço público que aceita `POST`. Faça aqui a pergunta de aplicação do marco. Depois da resposta dele, mostre o que o atendente manda:

```http
POST /admin HTTP/1.1
Cookie: <a sessão do atendente>
Next-Action: 40d1908f...            ← o identificador da action, no código que o navegador baixa
Content-Type: text/plain;charset=UTF-8

["loja-13"]
```

O atendente que tenta *abrir* `/admin` é redirecionado. O que manda esse `POST` recebe 200, e a loja some. O layout decide o que aparece; a action roda sem passar por essa decisão. A documentação do Next.js diz as duas coisas com todas as letras: a action aceita um `POST` direto, e a checagem da página não se estende às actions definidas nela.

A action certa pergunta antes de agir:

```ts
'use server'
export async function excluirLoja(id: string) {
  if (!(await ehAdmin())) return null      // função do DAL: confere a sessão e o papel, como em lerPedido
  await apagarLoja(id)                     // também do DAL
}
```

Agora o mesmo `POST` do atendente não apaga nada. Repare que ele **ainda recebe 200**: a action terminou bem, devolvendo `null`. Em action, a recusa se vê no efeito, não no status.

**Onde confunde:** tratar o `middleware` (chamado `proxy` desde o Next.js 16) como a barreira. Ele é bom para mandar visitante para o login. Como única checagem, falha calado: a lista de caminhos que ele cobre, o `matcher`, não acompanha quando alguém move uma rota ou uma action de lugar, e nada avisa.

**Se ele travar:** o porteiro do prédio e a fechadura do apartamento. O porteiro é útil, e você tranca a sua porta mesmo assim, porque existe garagem, existe entrada de serviço e existe dia de folga do porteiro.

**Para ir mais fundo:**
- O CVE-2025-29927, de março de 2025, mostrou o limite do middleware: um cabeçalho interno (`x-middleware-subrequest`), mandado de fora, fazia o Next.js pular o middleware inteiro. Atingia quem hospedava por conta própria (`next start`, `standalone`); foi corrigido nas versões 14.2.25 e 15.2.3.
- Uma action que nenhuma parte do código usa é removida no `next build` e não vira endereço. O identificador muda entre builds e é difícil de adivinhar, mas está no código que o navegador baixa: não é segredo. No Next.js 16.5.1, ele é aceito até num `POST` para outra página do site, então um `matcher` em `/admin` não cobre a action.
- Layout engana por outro motivo: ele não roda de novo a cada navegação. A doc de autenticação do Next.js pede a checagem perto do dado.
- No ASVS, o 8.3.1 (nível 1) pede a regra numa camada confiável do servidor, e o 8.2.1 e o 8.2.2 (nível 1) pedem acesso restrito por função e por dado.

### plataforma

**Comece por:** "o Supabase cuida da segurança do seu app?". A resposta honesta tem duas colunas.

**A ideia:** a plataforma entrega peças: login, tokens, uma API pronta, um lugar para escrever regras. Nenhuma delas conhece o seu negócio. Ela não tem como saber que atendente não cancela pedido. É **segurança emprestada**: o que ela garante é dela, a matriz é sua. E o que ela garante também pode falhar, porque é software de alguém.

**Mostre:**

| Pergunta | O Supabase faz | Fica com você |
|---|---|---|
| Quem é o usuário? | login, token assinado | conferir o token no servidor (4.2) |
| Quais linhas ele vê? | o mecanismo de regras no banco | escrever cada regra (5.2) |
| O que a chave secreta alcança? | tudo, por desenho | em que código ela entra |
| Atendente cancela pedido? | não sabe que existe atendente | a matriz inteira |

E um caso em que falhou o lado da plataforma. Em julho de 2025, a Wiz examinou o Base44, um gerador de apps. Um app podia ser privado, só para quem entrasse pelo login único da empresa (SSO). Mas a documentação da API estava aberta e listava dois endereços, o de cadastro e o de confirmação de e-mail, que pediam só o `app_id`. E o `app_id` aparece no endereço de qualquer app.

```
1. Lê o app_id no endereço do app privado
2. Cadastra o próprio e-mail:  POST .../apps/<app_id>/auth/register
3. Confirma o código que chegou por e-mail:  POST .../auth/verify-otp
4. Entra no app privado de uma empresa que não conhece
```

É o marco 1 de novo, no nível da função: a tela não oferecia cadastro, e o endereço do cadastro aceitava qualquer um. A Wix, dona do Base44, corrigiu em menos de 24 horas e disse não ter achado sinal de abuso.

**Onde confunde:** "uso plataforma grande, então estou coberto". Ela cobre a parte dela. Ninguém da plataforma leu a sua matriz, e quase sempre é porque ela não está escrita.

**Se ele travar:** um cofre alugado. A empresa garante o aço e a fechadura. Quem recebe cópia da chave é decisão sua, e nenhum aço corrige isso.

**Para ir mais fundo:** três perguntas para qualquer plataforma, antes de pôr dado de cliente: o que ela deixa aberto se eu não configurar nada? Qual credencial passa por cima das regras, e onde ela está no meu código? Que endereços ela cria além dos que a tela mostra? No caso Lovable, o caso real da 5.2, o fornecedor responde oficialmente que proteger os dados é responsabilidade de cada cliente.

## Marcos

`node .claude/scripts/trilha.js milestone 5.1 <id>`:

- `tres-niveis`: ele separa objeto, função e propriedade, sabe que UUID não autoriza e por que 404 pode ser melhor que 403. *Previsão, antes:* uma clínica de fisioterapia agenda online; a rota `/api/consultas/[id]` usa UUID aleatório e confere só se há sessão. Um paciente de outra clínica, logado, consegue abrir a consulta de alguém? Caça quem acha que ID impossível de adivinhar é controle de acesso.
- `matriz`: ele escreve papel × recurso × ação, com campos e anônimo, e sabe que cada célula é um teste, e que "da própria loja" pede dois usuários.
- `modelos`: ele escolhe o modelo pelo formato da regra. *Conceito:* num escritório de contabilidade, cada contador vê só os clientes que atende, a sócia vê todos e um documento pode ser compartilhado com um cliente específico; papel resolve? Papel resolve a sócia; o contador e o compartilhamento são relações. Caça quem tenta expressar relação com papel e acaba com um papel por cliente.
- `onde-decidir`: ele sabe que cada action e cada handler checa sozinho, no DAL, negando por padrão, e que middleware não é barreira. *Aplicação:* o layout de `/admin` redireciona quem não é admin, e a página tem um botão que chama a Server Action `excluirLoja`, sem checagem dentro; o que acontece quando um atendente a chama por POST? Caça quem acha que a checagem da página protege as actions dela.
- `plataforma`: ele diz o que o Supabase ou o gerador de app garante e o que é dele, com o Base44 como exemplo.

## Caso real

First American Financial, maio de 2019. Conte depois de `tres-niveis`. A empresa cuida de documentos de compra de imóvel nos Estados Unidos. Um incorporador de imóveis recebeu o link de um documento dele, com um número de nove dígitos. Trocou um dígito e abriu o documento de outra pessoa. Tentou avisar a empresa, não teve resposta e procurou o jornalista Brian Krebs, que confirmou: cerca de 885 milhões de arquivos, o mais antigo de 2003, com extratos bancários, comprovantes de transferência e número de seguro social. Sem login.

Foi exatamente isso: falha de objeto, na forma mais pura. Note o que não houve: nenhuma senha quebrada, nenhum código malicioso. E a lição não é "use UUID". O número em sequência só facilitou percorrer tudo; o que faltou foi a pergunta "de quem é este documento, e quem está pedindo?".

## Laboratório

**O que dá para fazer hoje.** A parte do Balcão ainda não foi publicada. O acesso por objeto do passo 3 ele faz hoje no lab 01 do vulnerable-node: na caixa, `cd ~/oficina/kit && ./oficina subir vulnerable-node` (`http://127.0.0.1:8888` no Docker Desktop); entre como `alice` / `alice123` e, no Repeater, peça `/orders/1`. *Esperado:* o pedido é do `bob`, com cartão e CVV. Para corrigir, o roteiro está em `~/alvos/vulnerable-node/docs/labs/01-bola-idor.md`, e depois vem `./oficina refazer vulnerable-node`. O acesso por função, no lab gratuito [User role controlled by request parameter](https://portswigger.net/web-security/access-control/lab-user-role-controlled-by-request-parameter), da PortSwigger. A matriz e o teste gerado dela (passos 2, 4 e 5) valem hoje num app dele, como diz o fim desta seção; no Balcão, ficam para depois, sem prejuízo da aula.

**Corrigir o que atacou.** O pedido do Bob ele corrige no código, no lab 01. Falta treinar a escolha nos outros casos, um por nível.

- **Objeto:** o desafio de código *Forged Review*, do Juice Shop. Depois de `./oficina subir juice-shop`, na pasta do kit, abra `http://127.0.0.1:3080/#/coding-challenge/forgedReviewChallenge` (na VM, `http://<IP-DA-VM>:3000` e o mesmo final). Abre direto, mesmo sem ter feito o ataque. A página é em inglês, e o aviso de cookies cobre o botão Submit: feche-o antes. As correções saem em ordem sorteada; leia o que muda, não o número. **Procure** (*Find It*) duas linhas: a que descobre quem está logado e nunca usa a resposta, e a que busca a avaliação só pelo `_id`. **Escolha** (*Fix It*) a que põe o dono no filtro: `{ _id: req.body.id, author: user.data.email }`. É o "da própria loja" da matriz, escrito na consulta. A que engana grava o autor certo por cima: a avaliação dos outros continua sendo editada, e ainda muda de dono.
- **Função:** leitura no NodeGoat, um app de treino da OWASP que deixa a correção em comentário ao lado da falha. Em [routes/index.js, linhas 54 a 60](https://github.com/OWASP/NodeGoat/blob/c5cb68a7084e4ae7dcc60e6a98768720a81841e8/app/routes/index.js#L54-L60), a página `/benefits` é do administrador, mas a rota só pede login. **Procure** o que falta nas duas linhas, a do `GET` e a do `POST`. **Corrija** com o `isAdmin` do comentário, e pergunte o que acontece se ele puser só no `GET`: a tela some, e a ação continua aberta.
- **Entendeu se** ele escreve, para cada caso, a célula da matriz que estava errada e o teste que a pegaria, com o usuário que deve passar e o que deve ser recusado.

Na oficina, contra o Balcão local, com o Burp. É a prática central desta aula e leva mais de uma hora; combine que ele faça fora do relógio. Você dá a classe e a funcionalidade, nunca a rota.

1. Com `./balcao contas`, pegue as contas semeadas: dono e atendente da loja A, dono da loja B e o admin. *Esperado:* ele entra com cada uma em um perfil de navegador ou janela separada. Se as sessões se misturarem, é o mesmo navegador guardando um cookie por cima do outro.
2. Escreva `matriz.md` e a versão `matriz.json` (papéis dono, atendente, admin e anônimo; recursos loja, pedido, documento e crédito; ações ler, criar, alterar e apagar; campos sensíveis à parte). *Esperado:* ele mostra a matriz a você **antes** de atacar. Se todas as células forem "sim" ou "não", falta o "da própria loja".
3. Navegue como dono de A pelo Burp, nos pedidos e na gestão da equipe. No Repeater, repita as requisições trocando só o `Cookie`: uma vez com a sessão do dono de B, outra com a do atendente de A. *Esperado:* ao menos um acesso por objeto e um por função que a matriz proíbe e o Balcão permite. Server Action aparece como `POST` com o cabeçalho `Next-Action`. Se tudo voltar 401, a sessão copiada expirou; entre de novo.
4. Escreva um teste automatizado que percorre `matriz.json` e, para cada célula, faz a requisição com o usuário certo e compara com o esperado.
   - Para rota, compare o status: no proibido, 403 ou 404 (para o anônimo, 401 também vale).
   - Para Server Action, o status não serve: a que recusa devolve 200, ou 500 se lançar erro. Compare o efeito: depois da chamada, o papel no banco mudou? Devolva o papel ao valor inicial antes de cada rodada.
   - O `Next-Action` muda a cada build; capture de novo se recompilou. Um identificador velho também não muda nada no banco e parece recusa. Por isso o dono, que deve conseguir promover, fica na lista.

   *Esperado:* ele falha exatamente onde o passo 3 achou as brechas. Se passar em tudo, o teste está usando a sessão errada ou só a célula permitida.
5. Corrija num DAL `server-only`: uma função que confere sessão, vínculo com a loja e papel sobre o objeto pedido, chamada por toda rota e action que recebe ID. *Esperado:* o teste fica verde, e o dono de A continua abrindo os próprios pedidos e promovendo a própria equipe.

Ele traz `matriz.md`, as duas saídas do teste (vermelha e verde) e o diff do DAL. Passa se os acessos indevidos funcionam antes e, depois, as rotas voltam 403 ou 404, a action proibida não muda nada no banco e o teste gerado da matriz fica verde; `./balcao conferir 5.1` confirma de fora. Peça que ele explique uma linha do DAL.

Sem o Balcão à mão, os passos 2 a 5 valem num app dele em `localhost`, com duas contas de teste em clientes diferentes. Extra, para repetir o ataque em outro alvo feito para isso: a cesta alheia do Juice Shop.

## Para fixar

No fim, ele deveria conseguir dizer, sem olhar:

- Login diz quem pede; autorização pergunta, a cada pedido, se essa pessoa pode fazer isso com aquele objeto.
- ID difícil de adivinhar não é permissão, porque ele vaza.
- Sem matriz escrita, "acesso indevido" é opinião; com ela, cada célula é um teste com dois usuários.
- Toda Server Action e toda rota é uma porta pública: checa dentro dela, ou no DAL que ela chama.
- No meu sistema, a rota que recebe ID e que eu ainda não testei com um segundo usuário é ___.

Onde isso entra: antes de pedir a próxima feature ao agente, ele escreve a linha da matriz e manda junto. E a primeira coisa a testar num sistema que já existe é a lista de rotas que recebem ID.

Próxima: 5.2, RLS por dentro, e quem fura o RLS. Gancho: hoje, se uma rota esquecer o DAL, nada embaixo dela segura; na próxima, a barreira desce para o banco, e a primeira pergunta é o que um estranho faz só com a chave que está no seu JavaScript.
