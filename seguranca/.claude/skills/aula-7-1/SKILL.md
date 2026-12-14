---
name: aula-7-1
description: Aula 7.1, API: BOPLA e schema estrito. O mapa do API Top 10 2023, mass assignment, exposição excessiva e validação por schema que recusa campo a mais e documenta a regra. Carregue apenas quando o estado indicar esta aula.
user-invocable: false
---

# Aula 7.1: API: BOPLA e schema estrito

**Goal:** o aluno lê uma API pelo OWASP API Security Top 10 2023, acha nela o campo que o cliente grava sem poder (mass assignment) e a coluna que sai sem dever (exposição excessiva), e fecha as duas com um formato explícito de entrada por rota e por papel, validado por um schema estrito no servidor, e um formato explícito de saída; e trata o schema como a documentação escrita das regras de validação.

Contexto para discorrer, do seu jeito: abra numa tela de perfil que só tem um campo, o nome, e um botão de salvar. O cliente troca o nome, e o app funciona. Agora olhe o mesmo clique pelo Burp. O pedido leva `{"nome":"Ana"}`, e a resposta volta com o nome e mais cinco coisas, entre elas `"plano":"gratis"`. Quem ataca não lê a tela, lê isto. E faz a experiência mais barata que existe: copia a linha `plano` da resposta, troca por `pro` e manda de volta.

Se o servidor aceitar, ninguém invadiu nada. A pessoa está logada, o perfil é dela, e ela editou o próprio perfil. O que faltou foi alguém escrever *quais campos* do perfil ela edita. Quem constrói com IA cai aqui o tempo todo, porque o código que copia o corpo inteiro para o banco é o mais curto, e funciona na demonstração.

O fio dos marcos: um mapa, para saber onde esta falha mora entre as dez mais comuns; o campo a mais que entra; a coluna a mais que sai; a ferramenta que recusa o que não foi combinado; e o dia em que essa ferramenta vira a documentação da regra. Fica para depois: saber quais rotas existem, GraphQL e resposta de terceiro (7.2), quanto cada rota custa (7.3) e as regras do negócio (7.6).

## Antes de começar

- **Os três níveis da autorização** (5.1): o objeto é seu? alguém como você pode chamar esta função? e este *campo*, é para você? Hoje é a terceira pergunta.
- **RLS** (5.2): a policy escolhe as *linhas* que a pessoa lê ou muda. O grant diz quais operações a role pode fazer, e pode ir até a coluna.
- **Toda porta é pública** (5.1): cada Route Handler e cada Server Action exportada aceita um pedido escrito à mão, com qualquer campo no corpo.

## Como explicar

### api-top10

**Comece por:** "o seu app tem API?". Muita gente diz que não, porque nunca pensou em criar uma. Toda Server Action, todo arquivo `route.ts` e, no Supabase, toda tabela de um schema exposto é uma. API é o app sem a tela.

**A ideia:** a OWASP mantém uma lista dos dez riscos mais comuns em API; a edição em uso é a de 2023. Não é para decorar. Serve como o mapa do metrô: você acha a estação em que está. As dez cabem em quatro perguntas que o servidor esqueceu de fazer.

**Mostre:** percorra a tabela perguntando "esta você já viu?". Cinco ele já viu, e a de hoje apareceu de passagem na 5.1.

| O servidor esqueceu de perguntar | Itens da lista | Onde está na trilha |
|---|---|---|
| **Quem é você, e pode?** | API1 o objeto é de outro (BOLA), API2 autenticação, API5 a função não é para você (BFLA) | 5.1, módulo 4, 5.1 |
| | **API3 o campo não é para você (BOPLA)** | **hoje** |
| **Quanto?** | API4 consumo sem teto, API6 fluxo do negócio usado por robô | 7.3 |
| **Em quem eu confio?** | API7 o servidor busca a URL de um estranho (SSRF), API10 a resposta de um terceiro | 6.3, 7.2 |
| **O que está ligado?** | API8 configuração, API9 rota esquecida | 6.6, 7.2 |

A API3 se chama BOPLA, de *Broken Object Property Level Authorization*: autorização quebrada no nível da propriedade. Propriedade é só o nome técnico de campo.

**Onde confunde:** API1 e API3 parecem a mesma coisa. Na API1, o registro é de outra pessoa. Na API3, o registro é seu, e um pedaço dele não. Você pode editar o seu perfil; não pode editar o `plano` do seu perfil.

**Se ele travar:** a conta de luz é sua, vem no seu nome e você atualiza o telefone nela quando quiser. O valor a pagar também está na sua conta, e esse você não edita.

**Para ir mais fundo:** em 2019 eram dois itens separados, exposição excessiva e atribuição em massa. A edição de 2023 juntou os dois porque a causa é a mesma: a autorização foi decidida para o objeto e esquecida para cada campo. O Top 10 é lista de alerta, não de conferência; para conferir, use o ASVS (os itens desta aula estão no fim de cada bloco).

### mass-assignment

**Comece por:** a pergunta de previsão do marco, antes de explicar. Deixe ele se comprometer.

**A ideia:** o navegador manda um objeto, e o código entrega o objeto inteiro ao banco. O banco não sabe o que a tela mostrava; ele grava cada campo que reconhece. O servidor atribuiu tudo de uma vez, e daí o nome *mass assignment*, atribuição em massa. O programador pensou "salvar o nome" e escreveu "salvar o que vier".

A cópia se esconde em formas diferentes, e vale ele reconhecer as quatro:

- direta: `.update(body)`;
- espalhada: `{ ...body, atualizado_em: agora }`;
- no ORM: `data: body`;
- aninhada: um `body` que traz `loja: { connect: { id: "outra" } }` e liga o registro à loja de outra pessoa.

A defesa é inverter a frase. Em vez de "tudo, menos o que eu lembrar de proibir", escreva "nada, só estes campos".

**Mostre:** o ataque. Ana está logada e edita a própria linha; depois de gravar, a rota lê a linha e a devolve como ficou.

```http
PATCH /api/perfil
{"nome": "Ana", "plano": "pro"}

200
{"nome": "Ana", "email": "ana@x.test", "plano": "pro", "is_admin": false}
```

```ts
// ERRADO: o corpo decide quais colunas mudam
await supabase.from('perfis').update(body).eq('id', usuario.id)

// CERTO: o código decide
await supabase.from('perfis').update({ nome: dados.nome }).eq('id', usuario.id)
```

Volte à previsão. A policy fez o trabalho dela: conferiu que a linha é de Ana. Ninguém perguntou a ela sobre a coluna.

Agora a segunda metade, que quase todo mundo pula. A rota foi corrigida. Ana pode falar com o banco sem passar por ela? No Supabase, pode: a URL do projeto e a chave publicável estão no JavaScript da página, e o token é dela.

```http
PATCH https://<projeto>.supabase.co/rest/v1/perfis?id=eq.<id da Ana>
apikey: <chave publicável>
Authorization: Bearer <token da Ana>
Content-Type: application/json

{"plano": "pro"}
```

Repare que não há nada secreto aí: são a chave que está na página e a sessão dela.

Enquanto a role dela puder escrever naquela coluna, a correção na rota é uma porta trancada ao lado de uma janela aberta. Feche no banco também. O Supabase recomenda pôr o dado sensível (plano, papel, créditos) numa **tabela separada**, que o usuário só lê. A outra saída é o grant por coluna:

```sql
revoke update on perfis from authenticated;
grant update (nome) on perfis to authenticated;
-- agora o mesmo PATCH com "plano" volta 403, permission denied
```

**Onde confunde:** três enganos, um de cada vez.

- "A tela não tem esse campo." O pedido não sai da tela, sai de quem o escreve.
- "Eu apago o `plano` do corpo antes de gravar." Isso é lista de proibidos, e ela envelhece: no mês que vem alguém cria a coluna `creditos`, e ela já nasce aberta.
- "Eu ponho o meu valor por cima." `{ ...body, user_id: sessao.id }` protege o `user_id`, porque o último vence, e deixa passar todo o resto. Com a ordem trocada, `{ user_id: sessao.id, ...body }`, nem o `user_id` está salvo.

**Se ele travar:** um formulário de papel para trocar o endereço. O cliente preenche e escreve à mão, na margem: "e conceder 100% de desconto". Um atendente que digita tudo o que está na folha concede o desconto. O certo é digitar só o campo "endereço".

**Para ir mais fundo:**
- Por que não resolver no `WITH CHECK`? Ele só enxerga a linha nova, não a antiga. "Plano tem de ser grátis" barraria o salto, e barraria também o cliente pago que só quer trocar o nome. Comparar antes e depois pede um trigger.
- Quando o grant falta, a API do Supabase manda junto a dica `GRANT UPDATE ON public.perfis TO authenticated`. É o conselho que um agente segue sem pensar, e ele reabre tudo.
- No ASVS, é o 15.3.3 (nível 2): limitar os campos permitidos por ação.

### exposicao

**Comece por:** peça que ele imagine (ou abra) o DevTools na tela de perfil do próprio app. A tela mostra nome e foto. Quantos campos vieram na resposta?

**A ideia:** é a mesma falha, virada ao contrário. Antes, o servidor gravava tudo o que chegava; agora, devolve tudo o que tem. A resposta é pública para quem a recebe, e a tela é só um jeito de olhar para ela. Esconder um campo na tela não o tira da resposta.

A causa costuma ser `select('*')` devolvido direto. O asterisco quer dizer "tudo o que esta tabela tiver", e a tabela cresce. A coluna `anotacao_interna`, criada no mês que vem, sai sozinha, sem ninguém tocar na rota. A defesa é um **DTO** (*data transfer object*), que é um nome pomposo para uma lista escrita dos campos que entram ou saem de uma rota. Aqui, dos que saem.

**Mostre:**

```ts
// ERRADO: devolve a linha, e a linha só cresce
const { data } = await supabase.from('perfis').select('*').eq('id', usuario.id).single()
return Response.json(data)
// {"id":"a1…","nome":"Ana","plano":"gratis","is_admin":false,"stripe_customer_id":"cus_123"}

// CERTO: a lista do que sai
const { data } = await supabase.from('perfis')
  .select('id, nome, plano').eq('id', usuario.id).single()
return Response.json({ id: data.id, nome: data.nome, plano: data.plano })
```

Há um lugar em que isso acontece sem nenhuma rota. No Next.js, `<Cabecalho usuario={usuario} />`, com `Cabecalho` marcado `"use client"`, manda o objeto inteiro para o navegador, escrito dentro da página. O componente usa só `usuario.nome`, e o resto foi junto. Passe `nome={usuario.nome}`. O retorno de uma Server Action também viaja inteiro.

E a mesma janela do marco anterior: se a pessoa fala direto com o Supabase, é *ela* quem escreve o `select`. A policy que deixa ler a linha deixa ler todas as colunas dela. O que nem o dono do registro pode ver precisa estar em outra tabela, ou fora do grant de leitura.

**Onde confunde:** "mas é o dado dele". Nem tudo na linha dele é para ele: o identificador no provedor de pagamento, a marca de administrador, a nota "cliente difícil" que o atendente deixou. E isso ainda ensina o ataque: foi vendo `plano` e `is_admin` na resposta que o atacante soube o que tentar no PATCH.

**Se ele travar:** você pede ao banco o seu extrato, e o atendente entrega a pasta inteira do gerente: "o senhor só leia a primeira folha".

**Para ir mais fundo:** depois de um `insert`, `.select()` sem nada dentro devolve a linha toda; escreva as colunas. Se tirar a coluna do grant de leitura, o `select('*')` daquela role passa a dar erro, e cada consulta precisa listar colunas; por isso o Supabase chama o recurso de avançado e prefere a tabela separada. No ASVS, 15.3.1 (nível 1) pede devolver só os campos necessários, e 8.2.3 (nível 2), acesso por campo.

### schema-estrito

**Comece por:** o mesmo corpo, duas respostas. Peça que ele diga qual prefere receber em produção.

**A ideia:** até aqui a lista de campos estava espalhada pelo código. Um **schema** é essa lista num lugar só: a descrição da forma que a entrada pode ter. Validar é comparar o que chegou com a descrição, na primeira linha da rota, antes de tocar em banco, LLM ou pagamento. No stack dele, a biblioteca comum é o zod.

Diante de um campo que não está na lista, um schema pode fazer duas coisas, e o zod tem um nome para cada:

```ts
const corpo = { nome: 'Ana', plano: 'pro' }

z.object({ nome: z.string() }).parse(corpo)         // { nome: 'Ana' }   descartou, em silêncio
z.strictObject({ nome: z.string() }).parse(corpo)   // erro: Unrecognized key: "plano"
```

Faça aqui a pergunta de conceito do marco.

**Mostre:** depois da resposta dele, a linha em que o descarte não protege nada.

```ts
// ERRADO: validou uma coisa e gravou outra
Perfil.parse(body)                                   // o resultado limpo foi jogado fora
await supabase.from('perfis').update(body)...        // este é o original, com "plano"

// CERTO: daqui para baixo, "body" não existe mais
const r = Perfil.safeParse(await request.json().catch(() => null))   // nem JSON é? vira null
if (!r.success) return Response.json({ erro: 'Dados inválidos.' }, { status: 400 })
await supabase.from('perfis').update({ nome: r.data.nome })...
```

O `catch` está ali porque `request.json()` lança erro quando o corpo não é JSON, e a rota responderia 500, como se a falha fosse sua. Com `null`, o schema recusa, e a resposta é 400.

Feche o porquê da recusa. Ninguém legítimo manda `plano` pela sua tela. Quem manda é um ataque ou um bug seu. Descartando, você responde 200, e os dois passam sem deixar rastro. Recusando, o 400 é ao mesmo tempo a defesa e o aviso no log.

Recusar campo a mais é só o começo. Um bom schema responde também "de que tipo?", "até quanto?", "quais valores?" e "faz sentido junto?":

```ts
const Pedido = z.strictObject({
  itens: z.array(z.strictObject({
    produto_id: z.uuid(),
    quantidade: z.int().min(1).max(50),              // faixa: -3 não passa
  })).min(1).max(100),                               // tamanho da lista
  entrega: z.enum(['retirada', 'motoboy']),          // valores possíveis, não texto livre
  endereco: z.string().max(200).optional(),          // todo texto tem teto
}).refine((p) => p.entrega !== 'motoboy' || p.endereco,
  'Entrega por motoboy precisa de endereço')         // combinação que faz sentido
```

**Onde confunde:** "já valido no formulário". A validação no navegador é gentileza: avisa do erro antes do envio. Quem ataca não abre o formulário. A que vale roda no servidor. E strict não desce sozinho: um `z.object` dentro de um `z.strictObject` continua descartando calado no nível de dentro.

**Se ele travar:** a lista na porta de uma festa. Um porteiro vê um nome que não está nela e finge que não viu a pessoa; o outro diz "o senhor não está na lista" e avisa o dono. Nenhum dos dois deixou entrar. Só um sabe que alguém tentou.

**Para ir mais fundo:**
- O mesmo parâmetro repetido na URL se chama *HTTP parameter pollution*, e cada leitor entende uma coisa. Com `?status=pago&status=cancelado`, o `searchParams.get` devolve `pago`, o `Object.fromEntries(searchParams)` devolve `cancelado`, e o Express e o `searchParams` de página do Next.js entregam a lista `['pago','cancelado']`. O ataque está na diferença: a camada que confere lê um valor, a que age lê outro. Leia uma vez só e use esse valor até o fim. Se a lista chega ao schema, quem espera texto a recusa. Com `get` ou `Object.fromEntries`, chega um texto só, e o schema não percebe nada; para recusar, confira antes se `searchParams.getAll('status').length` passa de 1.
- O terceiro comportamento do zod, `z.looseObject`, deixa o campo passar. Sobre entrada de usuário, é o que não se quer.
- `.strict()` no fim de um `z.object` é a forma antiga; no zod 4, use `z.strictObject`.

### schema-e-documento

**Comece por:** "quem pode mudar o nome da loja: o dono ou o atendente? Onde isso está escrito?". Se a resposta é "no código, em algum `if`", ninguém consegue conferir.

**A ideia:** a regra de validação precisa estar escrita em algum lugar que o dono do negócio leia, que o agente receba e que o teste confira. Um documento à parte envelhece no primeiro dia, porque nada o obriga a acompanhar o código. O schema não tem esse problema: ele é o texto da regra *e* é quem a aplica. Se mudou um, mudou o outro.

Para isso funcionar, é um schema por rota e por papel, e não um schema genérico com exceções dentro.

**Mostre:**

```ts
const nome = z.string().trim().min(2).max(80)
const horario = z.string().max(120)

const EDITAR_LOJA: Partial<Record<string, z.ZodObject>> = {   // nem todo papel tem schema
  dono:      z.strictObject({ nome, horario }).partial(),
  atendente: z.strictObject({ horario }).partial(),
}
const schema = EDITAR_LOJA[vinculo.papel]   // o papel vem do banco, nunca do corpo
if (!schema) return new Response(null, { status: 403 })   // cliente e papel novo: nada
```

Leia em voz alta: "o dono muda nome e horário; o atendente, só o horário". É a matriz da 5.1, agora no nível do campo. E a mesma linha vira documento para outra ferramenta:

```ts
z.toJSONSchema(EDITAR_LOJA.atendente!)
// { "type": "object",
//   "properties": { "horario": { "type": "string", "maxLength": 120 } },
//   "additionalProperties": false }
```

Esse formato, o JSON Schema, é o que o OpenAPI usa para descrever uma API. `additionalProperties: false` é o "estrito" escrito para qualquer linguagem.

**Onde confunde:** "documentação é burocracia". Aqui ela é a resposta para "isto foi um ataque ou um uso normal?". Sem regra escrita, `plano` no corpo é só um campo estranho.

**Se ele travar:** pergunte o que ele mandaria ao agente para criar a próxima rota. "Crie a rota de editar loja" deixa o agente inventar os campos. Colar o schema de cada papel não deixa.

**Para ir mais fundo:** o `refine` não vai para o JSON Schema. O `z.toJSONSchema` o omite sem avisar, então a regra de combinação precisa de uma linha de texto ao lado. No ASVS: 2.1.1 (nível 1) pede as regras de validação documentadas, 2.2.1 e 2.2.2 (nível 1) pedem que sejam aplicadas, e no servidor, 2.2.3 (nível 2) cobre as combinações, e 15.3.7 (nível 2), o parâmetro repetido.

## Marcos

`node .claude/scripts/trilha.js milestone 7.1 <id>`:

- `api-top10`: ele situa os dez itens no que já viu e no que vem, e sabe que API3 é autorização por propriedade.
- `mass-assignment`: ele sabe de onde vem o campo a mais (cópia do corpo, spread, ORM, policy que não olha coluna), que a defesa é lista explícita do que entra, e que corrigir só a rota deixa a API do Supabase aberta. *Previsão, antes:* um app de clube do livro salva o perfil, com o cliente do Supabase da sessão da pessoa, em `supabase.from('perfis').update(body).eq('id', usuario.id)`; a policy de UPDATE confere `auth.uid() = id`. O que acontece com um PATCH que traz `"plano":"pro"`? Caça quem acha que o RLS protege a coluna.
- `exposicao`: ele sabe que a resposta é pública para quem a recebe e que a saída precisa de formato explícito, inclusive a prop que vai do servidor para o cliente.
- `schema-estrito`: ele escreve um schema que recusa campo desconhecido, limita tipo e tamanho e usa só o resultado validado. *Conceito:* `z.object` já descarta o campo extra; por que preferir o que recusa, e em que linha o descarte não protege nada? Caça quem valida o corpo e grava o original.
- `schema-e-documento`: ele sabe que o schema por rota e por papel é a regra de validação escrita, e que dela sai a documentação.

## Caso real

GitHub, março de 2012. Conte depois do marco `mass-assignment`. Em 1º de março, um programador, Egor Homakov, abriu no repositório do Rails uma discussão: o framework aceitava qualquer atributo que viesse no formulário, a menos que o desenvolvedor listasse os permitidos e, segundo ele, quase ninguém listava. Nos comentários, disse ter achado a falha em sites grandes, o GitHub entre eles. Um mantenedor respondeu que proteger a aplicação é responsabilidade de quem a escreve.

No dia 4, às 8h49 da manhã no horário do Pacífico, um usuário explorou o formulário de chave pública do GitHub, pôs a própria chave na organização `rails` e enviou um arquivo ao projeto. A correção saiu às 9h53. O comunicado diz que três contas foram comprometidas e dá a causa com todas as letras: falha em conferir os parâmetros do formulário, um problema conhecido como *mass assignment*.

A lição não depende de quem tinha razão na discussão. "O framework cuida" não é uma lista de campos.

## Laboratório

**O que dá para fazer hoje.** Os passos 1 e 2 valem como estão: o VAmPI não vem no kit, mas os comandos abaixo o baixam direto, dentro da caixa (a rede `lab` é a da 0.2). Os passos 3 e 4 usam o Balcão, que ainda não foi publicado, e o crAPI também não está no kit. No lugar deles, ele usa a tela de perfil de um projeto dele, em `localhost`.

- **Conferir:** a resposta do perfil traz campo que a tela não mostra? Mandando um campo a mais na gravação, como `plano`, o valor muda no banco?
- **Corrigir:** entrada com `z.strictObject`, só com os campos editáveis, e saída com a lista escrita dos campos.
- **Como saber que ficou certo:** o campo a mais recebe 400 e o banco não muda, o nome continua editável, e a resposta não traz coluna interna.

**Corrigir o que atacou.** O campo a mais do VAmPI ele corrige em dois lugares: primeiro escolhe, depois escreve.

- **Escolher:** o desafio de código *Admin Registration*, do Juice Shop. Depois de `cd ~/oficina/kit && ./oficina subir juice-shop`, abra `http://127.0.0.1:3080/#/coding-challenge/registerAdminChallenge` (na VM, `http://<IP-DA-VM>:3000` e o mesmo final). Abre direto, mesmo sem ter feito o ataque. A página é em inglês, e o aviso de cookies cobre o botão Submit: feche-o antes. As correções saem em ordem sorteada; leia o que muda, não o número. **Procure** (*Find It*) a linha que abre o trecho que roda antes de gravar um usuário novo: ele cria a carteira da pessoa e ignora o papel que veio no pedido. **Escolha** (*Fix It*) a que escreve `role = 'customer'` por cima de qualquer valor. Duas enganam bem. Uma só usa `customer` quando o campo não veio, e quem ataca manda o campo. A outra tira `role` da **resposta**: isso é o marco `exposicao`, e a entrada continua aberta.
- **Escrever:** o lab 04 do vulnerable-node (`~/alvos/vulnerable-node/docs/labs/04-mass-assignment.md`). A tela Account, como `alice` / `alice123`, mostra até os campos Role e Balance; ele põe `admin` em Role, salva, e vira administrador. Em `routes/account.js`, no lugar das duas linhas que gravam o corpo inteiro e copiam o `role` para a sessão:

  ```js
  const EDITAVEIS = ["username", "email"];
  if (Object.keys(req.body).some((c) => !EDITAVEIS.includes(c))) return res.status(400).send("campo não permitido");
  await db.updateProfile(req.session.userId, req.body);
  ```

  É o `z.strictObject` escrito à mão. Tire também os dois campos de `views/account.ejs` e rode `./oficina refazer vulnerable-node`. *Esperado:* a tela continua salvando nome e email; o mesmo pedido com `role=admin`, pelo Repeater, recebe 400, e o papel não muda.
- **Entendeu se** ele diz por que recusar é melhor que descartar calado, e acha sozinho a segunda rota com a mesma falha: o cadastro, em `routes/auth.js`.

Ele traz para a sala: as duas respostas do `/me`, o pedido com o campo a mais antes e depois, e o schema. Sem projeto, o lab gratuito [Exploiting a mass assignment vulnerability](https://portswigger.net/web-security/api-testing/lab-exploiting-mass-assignment-vulnerability), da PortSwigger, nível Practitioner (o médio), trata da mesma falha. O laboratório é opcional e não segura a aula.

★ Recomendado. Na oficina, outra janela, cerca de uma hora e meia fora do relógio da aula. Ninguém ataca nada fora da caixa.

1. **A mesma API, com e sem a falha.** O VAmPI é uma API pequena feita para ser atacada, com um interruptor. Suba as duas versões na rede interna da oficina:

   ```bash
   IMG=erev0s/vampi@sha256:d3d562f8fc1660767228018cc9f48a26782321a3f142f319b13592061284bd71
   docker run -d --name vampi-falha  --network lab -e vulnerable=1 -e tokentimetolive=3600 $IMG
   docker run -d --name vampi-segura --network lab -e vulnerable=0 -e tokentimetolive=3600 $IMG
   alvo() { echo "http://$(docker inspect -f '{{.NetworkSettings.Networks.lab.IPAddress}}' $1):5000"; }
   curl -s $(alvo vampi-falha)/createdb; curl -s $(alvo vampi-segura)/createdb
   ```

   *Esperado:* duas vezes `Database populated.` Se não responder, espere cinco segundos: o servidor ainda está subindo.
2. **O campo a mais.** Cadastre-se nas duas com um campo que a documentação não cita, entre e pergunte quem você é:

   ```bash
   A=$(alvo vampi-falha)      # no mesmo terminal; depois repita com vampi-segura
   curl -s -H 'Content-Type: application/json' $A/users/v1/register \
     -d '{"username":"ana","password":"senha-do-lab","email":"ana@x.test","admin":true}'
   curl -s -H 'Content-Type: application/json' $A/users/v1/login \
     -d '{"username":"ana","password":"senha-do-lab"}'
   curl -s -H "Authorization: Bearer <o auth_token da resposta>" $A/me
   ```

   *Esperado:* o cadastro diz sucesso nas duas. No `/me`, `"admin": true` na primeira e `false` na segunda. Pergunta para ele trazer respondida: a segunda está segura, mas o dono dela tem como saber que alguém tentou? (Não: ela descartou calada. É o `z.object`.)
3. **Balcão, sem ler o código.** Com o Burp, na tela de conta, ache a rota de perfil que grava um campo que o cliente não deveria controlar e a que devolve dado interno da conta. Prove as duas no Repeater. *Esperado:* a resposta do PATCH, ou um GET logo depois, mostra o campo alterado. *Se nada mudar:* o nome do campo está na resposta do GET; copie dali.
4. **Correção.** Entrada com `z.strictObject`, só com os campos que a pessoa edita, usando o resultado validado; saída por DTO. *Esperado:* o PATCH com campo extra recebe 400 e o valor no banco não muda; o PATCH só com o nome continua funcionando; a resposta não traz coluna interna.

Ele traz: as duas respostas do `/me`, as requisições do Balcão antes e depois, e o schema, explicando uma linha dele. Passa se tudo isso bate com o esperado; `./balcao verificar 7.1` confirma de fora. No fim, `docker rm -f vampi-falha vampi-segura`.

Sem o Balcão à mão, os passos 3 e 4 valem na tela de perfil de um app dele em `localhost`. Quem quiser mais usa o crAPI, o alvo da OWASP para este Top 10, bem maior (vários contêineres): três desafios, um de exposição (4 ou 5), o 8, "item de graça", e o 9 ou o 10.

## Para fixar

No fim, ele deveria conseguir dizer, sem olhar:

- Poder editar o registro não é poder editar todo campo dele, e a policy do RLS escolhe linha, não coluna.
- Entrada: escrevo os campos que entram. Saída: escrevo os campos que saem. Nunca `body` inteiro, nunca a linha inteira.
- Prefiro recusar a descartar, porque a recusa deixa rastro; e, validado o corpo, só uso o resultado.
- O schema de cada papel é a regra escrita, e é a mesma coisa que a aplica.
- No meu sistema, a tabela em que o usuário edita a própria linha e há uma coluna que ele não deveria tocar é ___.

Onde isso entra: hoje mesmo, ele procura por `select('*')`, `...body` e `update(body)` no próprio projeto. E o próximo pedido ao agente já leva o schema da rota junto.

Próxima: 7.2, API: inventário, GraphQL e consumo de terceiros. Gancho: o schema de hoje diz o que cada rota aceita; mas quem sabe quais rotas existem? Na próxima, a rota que ninguém lembra e a documentação que conta tudo.
