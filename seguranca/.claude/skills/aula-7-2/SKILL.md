---
name: aula-7-2
description: Aula 7.2, API: inventário, GraphQL e consumo de terceiros. A rota esquecida, a documentação exposta, GraphQL com introspecção, profundidade e batching, e a resposta de terceiro e de LLM tratada como entrada. Carregue apenas quando o estado indicar esta aula.
user-invocable: false
---

# Aula 7.2: API: inventário, GraphQL e consumo de terceiros

**Goal:** o aluno mantém a lista do que a API dele expõe (rotas, versões, ambientes, documentação, com dono e estado), sabe por que a documentação exposta e a versão antiga são o mapa do atacante, protege GraphQL contra introspecção pública, consulta cara e batching, trata a resposta de API de terceiro, de webhook e de LLM como entrada não confiável, e escreve quem fala com quem no sistema dele.

Contexto para discorrer, do seu jeito: comece pedindo um número. Quantos endereços o sistema dele tem no ar, agora, que aceitam um pedido? Quase todo mundo responde contando as telas. O número de verdade costuma ser várias vezes maior, e a diferença entre os dois é o assunto da aula. Você defende o app que conhece. O atacante ataca o que está no ar.

Na 7.1 ele fechou uma rota campo a campo. Isso só vale para a rota de que ele se lembrou. O fio de hoje é a fronteira inteira, dos dois lados. Para fora: as portas que existem, a planta que conta onde elas ficam, e um tipo de API em que uma porta só dá acesso a tudo. Para dentro: as respostas que o servidor dele recebe de outras empresas e engole sem olhar. No fim, uma lista de quem fala com quem. Fica para depois: quanto cada porta custa (7.3), provar que o webhook é legítimo (7.4), a saída do modelo a fundo (9.3) e achar rotas com ferramenta (12.1).

## Antes de começar

Pergunte se ele fez o laboratório da 6.6. Se a correção dele tirou do ar a documentação esquecida do Balcão, ótimo: a rota que ela citava pode continuar lá, e isso vira exemplo. Se não fez, siga igual.

- **Toda porta é pública** (5.1): cada Route Handler e cada Server Action exportada aceita um pedido escrito à mão.
- **O que o build publica sem querer** (6.6): o JavaScript que o navegador baixa traz o endereço das rotas que ele chama.
- **SSRF** (6.3): quando o seu servidor busca uma URL escolhida por outra pessoa, ele pode ser levado a buscar dentro da sua rede.
- **Schema** (7.1): a descrição da forma que um dado pode ter. `z.strictObject` recusa campo a mais; `z.object` descarta.

## Como explicar

### inventario

**Comece por:** o número que ele deu na abertura. Conte com ele, no sistema dele, e veja crescer.

**A ideia:** uma rota existe porque o servidor responde nela, não porque alguma tela aponta para ela. Quando a tela some, a rota fica. Ninguém decide mantê-la; só que ninguém decide apagá-la. É a API9 da lista da OWASP, gestão de inventário.

A rota esquecida é perigosa por um motivo simples: ela parou no tempo. As correções foram para a rota nova. E as duas falam com o mesmo banco. Um exemplo da própria OWASP: uma rede social pôs um limite de tentativas na frente da API principal, para ninguém adivinhar o código de seis dígitos da troca de senha. Um pesquisador achou um segundo endereço, o da versão beta, com a mesma API e sem o limite. Bastou tentar ali. A tranca nova estava numa porta, e a porta ao lado dava para a mesma sala.

De onde vêm as portas que ele não contou:

- **versões e ambientes:** a API que o app antigo ainda usa; o *staging* que aponta para o banco de produção, ou que divide a mesma chave com ela; o preview da Vercel com dado real;
- **o framework:** cada Server Action exportada é um endereço que aceita POST;
- **o Supabase:** cada tabela, view e função de um schema exposto é uma rota pronta, e há ainda as Edge Functions e os buckets;
- **o "só para testar":** `/api/teste`, `/api/debug`, a tarefa agendada que qualquer um pode chamar.

E como um estranho as acha? Lendo o que o app já publicou (o bundle, o source map), pedindo a documentação pelo nome de costume, tentando o vizinho (existe `v2`? tente `v1`), consultando o arquivo histórico da internet, ou testando uma lista de palavras. Nada disso exige entrar em lugar nenhum.

**Mostre:** primeiro a busca, que ele pode rodar no próprio projeto:

```bash
$ npm run build                                              # o Next.js lista as rotas no fim
$ grep -rhoE '/api/[a-zA-Z0-9/_-]+' .next/static | sort -u   # as que o navegador conhece
/api/pedidos
/api/relatorio-antigo                                        ← alguém lembra disto?
$ grep -rln "use server" app src                             # os arquivos com Server Actions
```

As duas primeiras buscas não mostram Server Action; por isso a terceira. Ajuste as pastas ao projeto.

No Supabase, a pergunta se faz ao banco: quem de fora alcança o quê?

```sql
select table_name, grantee, string_agg(privilege_type, ', ')
from information_schema.role_table_grants
where table_schema = 'public' and grantee in ('anon', 'authenticated')
group by 1, 2 order by 1, 2;
```

A consulta cobre tabelas e views, e só a permissão dada na tabela inteira. Depois do `grant update (nome)` da 7.1, `perfis` aparece aqui sem UPDATE, embora o nome ainda possa ser alterado: permissão por coluna fica em outra lista, `information_schema.column_privileges`. Funções, Edge Functions e buckets se conferem no painel.

Depois o resultado, que é uma tabela simples:

| Rota | Quem chama | Quem confere a permissão | Ambiente | Dono | Estado |
|---|---|---|---|---|---|
| `GET /api/pedidos` | painel da loja | DAL, vínculo com a loja | produção | Ana | ativa |
| `POST` action `promover` | tela da equipe | DAL, papel de dono | produção | Ana | ativa |
| tabela `cupons` (Supabase) | ninguém | RLS | produção | ? | **tirar o grant** |
| `GET /api/relatorio-antigo` | ninguém | **nada** | produção | **?** | **remover** |

A coluna que mais trabalha é "dono". Rota sem dono sai do ar.

**Onde confunde:** "ninguém sabe que ela existe". Isso é esperança, não controle. E "vou deixar por garantia": sem data para morrer, a rota provisória vira permanente. O estado "depreciada" só vale com um dia escrito ao lado.

**Se ele travar:** quem se muda para uma casa antiga recebe a chave da frente e sai feliz. Quantas cópias existem? Há uma porta no fundo, um portão na garagem? Inventário é dar a volta na casa antes de trocar a fechadura da frente.

**Para ir mais fundo:** na Vercel, quem decide se o preview é público é a Deployment Protection, por projeto. Projeto novo nasce com a opção que protege tudo, menos os domínios de produção; projeto antigo pode estar sem. Confira. Nem ela resolve dado real em preview: quem é da equipe entra. A regra da OWASP é não usar dado de produção fora de produção ou, se não houver como evitar, dar a esse ambiente a mesma proteção.

### docs-expostas

**Comece por:** "eu tenho o endereço do seu app. O que aparece se eu puser `/docs`, `/api-docs`, `/swagger` ou `/openapi.json` no fim?". Se ele não sabe, é a primeira coisa a testar hoje.

**A ideia:** o **OpenAPI** é um arquivo que descreve uma API inteira para uma máquina ler: cada rota, cada parâmetro, cada resposta. O **Swagger UI** é uma página que desenha esse arquivo e ainda põe um botão de "executar" em cada rota. Para a equipe, é uma maravilha. Para um estranho, é a planta da casa, com as portas de serviço marcadas.

Ninguém decide publicar a planta. Ela vem ligada. O FastAPI, muito usado em backend de IA, serve `/docs` e `/openapi.json` sem ninguém pedir. O GraphQL tem a própria versão dessa página, o GraphiQL.

**Mostre:** uma API de treino, o VAmPI. A busca pela documentação e, dentro dela, uma linha que nenhuma tela mostraria:

```bash
$ curl -s http://alvo:5000/openapi.json | jq -r '.paths | keys[]'
/books/v1
/users/v1
/users/v1/_debug        ← ninguém acharia isto adivinhando
/users/v1/login
...

$ curl -s http://alvo:5000/users/v1/_debug
{"users": [ ..., {"admin": true, "email": "admin@mail.com", "password": "pass1", "username": "admin"} ]}
```

Agora faça a pergunta que fecha o marco: alguém apaga o `openapi.json`. O que acontece com `/users/v1/_debug`? Nada. Continua respondendo.

**Onde confunde:** achar que tirar a planta tranca a porta. Tirar a documentação interna do ar é certo, e atrasa o atacante. O conserto é a rota pedir autorização, ou deixar de existir. O contrário também confunde: API feita para terceiros *deve* ter documentação pública. O problema é publicar sem querer, ou publicar junto as rotas internas.

**Se ele travar:** o mapa do shopping na parede ajuda todo mundo. Só que, neste, alguém deixou marcado "porta do cofre, sem chave". Você arranca o mapa, e a porta continua sem chave.

**Para ir mais fundo:** no FastAPI, `docs_url=None` e `redoc_url=None` desligam as páginas; `openapi_url=None` desliga o arquivo e, com ele, as duas. Uma solução melhor que desligar para todos é exigir login de equipe. No ASVS, 13.4.5 (nível 2): documentação interna e monitoramento não ficam expostos, a não ser de propósito.

### graphql

**Comece por:** pergunte se ele já usou GraphQL. Se nunca usou, dê um minuto de base, com o vídeo curto da referência se ele quiser; sem isso, o resto não gruda.

**A ideia:** numa API comum, cada rota tem uma resposta pronta, decidida pelo servidor. No GraphQL há um endereço só, e é o *cliente* que escreve o que quer receber, campo por campo, seguindo as ligações entre as coisas. É um restaurante em que, em vez de escolher um prato do cardápio, você entra na cozinha e diz o que montar.

Isso é ótimo para quem faz telas, e muda três coisas para quem defende. Dê uma por vez.

1. **O cardápio se descreve.** Uma pergunta especial, a **introspecção**, faz a API listar todos os tipos e campos que tem. É a documentação da seção anterior, embutida.
2. **O tamanho da resposta é escolha de quem pede.** As ligações se multiplicam: 100 lojas, com 100 pedidos cada, com 100 itens cada, dá um milhão de linhas numa requisição de uma linha e meia.
3. **Cabem muitas operações numa requisição.** O nome é **batching**, e ele quebra qualquer limite que conte requisições.

**Mostre:** as três, em consultas de verdade.

```graphql
{ __schema { types { name fields { name } } } }      # 1. me diga tudo o que você tem

{ lojas(first: 100) {                                # 2. 100 × 100 × 100
    pedidos(first: 100) { itens(first: 100) { nome } } } }

mutation {                                           # 3. três senhas, uma requisição
  a: entrar(email: "ana@x.test", senha: "123456")    { ok }
  b: entrar(email: "ana@x.test", senha: "praia2024") { ok }
  c: entrar(email: "ana@x.test", senha: "flamengo")  { ok }
}
```

Explique `a:`, `b:` e `c:`. São **aliases**, apelidos: o GraphQL os criou para pedir a mesma coisa duas vezes sem que as respostas tenham o mesmo nome. Faça aqui a pergunta de conceito do marco, e pare nela: este é o marco mais carregado da aula. Só siga quando ele conseguir dizer o que é um alias.

Depois da resposta, o lugar de cada defesa:

| Problema | Onde se resolve |
|---|---|
| Introspecção | desligada em produção, se a API não é para terceiros |
| Consulta que explode | teto de profundidade e de quantidade por lista, ou cálculo de custo antes de executar; a mais forte é só aceitar as consultas que o seu front usa |
| Muitas operações juntas | contar **operações**, não requisições; no login, contar tentativas **por conta**, dentro da função de login |
| Campo que não é para você | autorização em **cada campo**, no código que o resolve (o *resolver*); é a BOPLA da 7.1 |

**Onde confunde:** "desliguei a introspecção, então o schema está escondido". Muitos servidores ajudam demais quando se erra um nome: `Cannot query field "pedido" on type "Loja". Did you mean "pedidos"?`. Com uma lista de palavras, remonta-se o schema aos poucos, e há ferramenta que automatiza isso. Desligar poupa trabalho ao defensor; não substitui autorização.

**Se ele travar:** o rodízio com uma ficha por visita ao balcão. O garçom conta fichas, e você vai uma vez só e pede cem pratos. Quem quer limitar comida conta pratos.

**Para ir mais fundo:**
- No Supabase, o GraphQL é a extensão `pg_graphql`, em `/graphql/v1`. Desde a versão 1.6.0 a introspecção vem desligada e se liga por schema, com um `comment on schema`. O que aparece ali é o que a role alcança por grant, e as policies valem; para tirar uma tabela, tire o grant. A 5.3 já disse: se não usa, desligue.
- Batching também vem em lista: um corpo `[{"query": …}, {"query": …}]`. Desligue se o front não usa.
- No ASVS, nível 2: 4.3.1 (lista de consultas aceitas, profundidade, quantidade ou custo) e 4.3.2 (introspecção fora de produção).

### api10

**Comece por:** "em quem o seu servidor confia sem conferir?". Ele valida o formulário do cliente. Valida a resposta da API de frete? Do gateway? Do LLM?

**A ideia:** até aqui, o perigo chegava batendo na porta. Agora o servidor dele é quem sai, pergunta a outra empresa e traz a resposta para dentro. Como a resposta vem de um nome conhecido, passa direto. A OWASP pôs isso na lista como API10: confiamos mais no parceiro do que no usuário, e o atacante que alcança o parceiro entra por essa confiança.

Nem é preciso invadir o parceiro. Basta que ele aceite texto de qualquer um: um nome de empresa cadastrado num serviço de mapas, uma avaliação, o título de uma página. O texto do estranho chega à sua casa com o crachá do parceiro. E a saída de um LLM é o mesmo caso: ela foi escrita a partir de textos que você não controla. O corpo de um webhook também: mesmo depois de provar quem mandou (7.4), o que veio dentro passa pelas mesmas perguntas de forma e tamanho.

Então a resposta de terceiro é **entrada**, e passa por quatro perguntas:

- **Que forma tem?** Schema, e só se usa o resultado validado.
- **Que tamanho?** Um teto de bytes.
- **Quanto tempo?** Um prazo, senão um parceiro lento segura o seu servidor.
- **Para onde me mandaram?** Não seguir redirecionamento às cegas.

**Mostre:** a última é a menos óbvia. Uma clínica envia um exame a um parceiro, e o parceiro foi comprometido:

```http
POST https://api.parceiro.example/exames        {"cpf": "000.000.000-00", "exame": "..."}
308 Permanent Redirect
Location: https://atacante.example/
```

O 308 quer dizer "repita o mesmo pedido neste outro endereço", e o `fetch` obedece por padrão. O exame vai inteiro para o atacante, e o cabeçalho `x-api-key` também: quando muda de origem, o `fetch` retira o `Authorization`, mas não conhece o seu cabeçalho próprio. As quatro perguntas, em código:

```ts
const Frete = z.object({ valor: z.number().min(0).max(5000), prazo_dias: z.int().min(0).max(90) })

const r = await fetch(url, {
  redirect: 'error',                       // não vai para onde mandarem
  signal: AbortSignal.timeout(5000),       // desiste em 5 segundos, mesmo no meio da resposta
})
if (!r.ok) throw new Error('frete respondeu ' + r.status)
const frete = Frete.parse(JSON.parse(await lerAte(r, 50_000)))

async function lerAte(r: Response, max: number) {       // para de ler quando passa do teto
  const partes: Uint8Array[] = []
  let total = 0
  for await (const p of r.body!) {
    total += p.length
    if (total > max) throw new Error('resposta grande demais')
    partes.push(p)
  }
  return Buffer.concat(partes).toString('utf8')
}
```

Um frete de `-500` agora é um erro, e não um desconto de R$ 500 no carrinho. Faça aqui a pergunta de aplicação do marco.

**Onde confunde:** "é a empresa X, ela é enorme". O tamanho fala do cuidado dela com o sistema dela, não do texto que um estranho digitou lá dentro. E um detalhe que pega quem veio da 7.1: aqui se usa `z.object`, não o estrito. O parceiro pode acrescentar um campo amanhã, sem maldade, e um schema estrito derrubaria o seu app. Recuse campo a mais de quem *escreve* para você; descarte de quem você *lê*.

**Se ele travar:** o porteiro revista as visitas e deixa passar sem olhar tudo o que chega com a caixa de uma transportadora famosa. Quem quer entrar com alguma coisa a manda pelo correio.

**Para ir mais fundo:** a URL que vem dentro da resposta (a foto do produto, o "próximo" da paginação) é o caso mais sério: se o servidor a busca, é a SSRF da 6.3, e vale a defesa de lá. Conferência de certificado TLS fica sempre ligada; `rejectUnauthorized: false` "para funcionar" aceita qualquer um no lugar do parceiro. E texto de terceiro que vai para a tela, para o SQL ou para o prompt continua precisando da defesa de cada lugar (2.4, 6.1, 9.1): o schema confere a forma, não a intenção.

### comunicacoes

**Comece por:** "se amanhã o seu provedor de email anunciar que foi invadido, o que dos seus clientes estava lá?". Quem responde em cinco minutos tem esta lista. Os outros passam o dia procurando.

**A ideia:** o inventário de rotas diz quem entra. Falta o outro: com quem o sistema *fala*. É o desenho da 1.3, com o nome e o endereço de cada serviço. Para cada um, quatro respostas: para quê, o que recebe, com que credencial, e quem responde por ele.

**Mostre:** a tabela de uma loja pequena, e depois a dele.

| Serviço | Para quê | O que recebe | Credencial | Dono |
|---|---|---|---|---|
| Supabase | banco e login | tudo | chave secreta, só no servidor | Ana |
| Provedor de LLM | assistente | a pergunta do cliente e o histórico dele | chave de API com teto de gasto | Ana |
| Provedor de email | avisos | nome, email, resumo do pedido | chave só de envio | Ana |
| Monitor de erros | depuração | o erro e o que estiver junto, **até o corpo do pedido** | chave pública do projeto | ? |
| Chat de atendimento | suporte | o que o script dele conseguir ler na página | nenhuma, é um `<script>` | ? |

As duas últimas linhas são as que faltam em quase toda lista. O monitor de erros recebe dado pessoal sem ninguém ter decidido isso. E o script de terceiro não sai do servidor: fala direto do navegador do cliente.

**Onde confunde:** achar que o `package.json` é a lista. Ele diz quais bibliotecas você usa, não para quem os dados vão.

**Se ele travar:** abra o arquivo de variáveis de ambiente e leia só os **nomes**. Cada chave de API é um serviço, e cada linha vira uma linha da tabela.

**Para ir mais fundo:** o ASVS 13.1.1 (nível 2) pede essa lista e também os casos em que é o *usuário* quem escolhe para onde o app se conecta (importar por URL, webhook do cliente): são os candidatos a SSRF. A mesma tabela, com contrato e base legal, vira o inventário de provedores da LGPD na 14.1.

## Marcos

`node .claude/scripts/trilha.js milestone 7.2 <id>`:

- `inventario`: ele sabe que a superfície é o que está no ar, não o que está no código atual, e o que uma linha de inventário precisa ter. *Aplicação:* o app de agendamento de um estúdio de pilates lançou a `/v2` com checagem de estúdio; a `/v1` segue no ar porque o app de celular antigo usa. O que um atacante faz, e o que o inventário teria mudado? Caça quem acha que rota não linkada é rota invisível.
- `docs-expostas`: ele sabe que Swagger, OpenAPI e GraphiQL públicos são o mapa, e que tirar a documentação não tira a rota.
- `graphql`: ele sabe o que introspecção, profundidade e batching fazem e onde cada limite mora. *Conceito:* o login GraphQL tem limite de 10 requisições por minuto por IP; como alguém testa mil senhas no mesmo minuto? (Dez requisições com cem aliases cada.) Caça quem conta requisição HTTP em vez de operação.
- `api10`: ele trata resposta de terceiro, corpo de webhook e saída de LLM como entrada: schema, teto, timeout, sem redirecionamento cego. *Aplicação:* o modelo devolve a URL da foto do produto e o servidor baixa para gerar a miniatura; o que pode dar errado, e onde se fecha? (É SSRF, e uma imagem enorme; fecha-se como na 6.3, com o IP conferido, sem redirecionamento, com teto e prazo.) Caça quem confia no provedor porque é grande.
- `comunicacoes`: ele escreveu (ou sabe escrever) a lista de quem o sistema chama, o que manda e com que credencial.

## Caso real

Base44, julho de 2025. Conte depois do marco `docs-expostas`. Ele viu o caso na 5.1, pelo lado da permissão; hoje a pergunta é outra: *como* os pesquisadores acharam a porta?

A Wiz olhou os endereços públicos da plataforma, um gerador de apps com IA. Nada parecia interessante, até aparecerem duas páginas de Swagger abertas. Lá estavam, entre todas as rotas, a de cadastro e a de confirmação por código, que não constavam na documentação do produto. Elas pediam só o `app_id`, que aparece no endereço de qualquer app feito ali. Com isso, os pesquisadores criaram uma conta confirmada num app privado, passando por fora até do login único da empresa. A correção saiu em menos de 24 horas, e a Wix, dona da plataforma, disse não ter achado sinal de abuso.

Foi exatamente isso: a planta mostrou a porta, e a porta não tinha tranca. Cada falha sozinha seria menor.

## Laboratório

**O que dá para fazer hoje.** Os passos 1 e 5 valem como estão: o VAmPI é baixado pelo próprio comando, dentro da caixa, e os labs de GraphQL são gratuitos: [Accessing private GraphQL posts](https://portswigger.net/web-security/graphql/lab-graphql-reading-private-posts) (nível Apprentice, o mais fácil) e [Bypassing GraphQL brute force protections](https://portswigger.net/web-security/graphql/lab-graphql-brute-force-protection-bypass) (Practitioner, o médio). Os passos 2 a 4 usam o Balcão, que ainda não foi publicado. No lugar deles, o inventário de um projeto dele, que é o resultado mais útil da aula.

- **Conferir:** com as buscas do marco `inventario`, liste rotas, Server Actions e o que o Supabase expõe. Alguma rota não tem dono, ou a documentação da API abre sem login?
- **Corrigir:** remova o que ninguém usa e feche a documentação.
- **Como saber que ficou certo:** os endereços removidos dão 404, as telas continuam funcionando, e toda linha da tabela tem dono e decisão.

**Corrigir o que atacou.** O desafio de código *Web3 Sandbox*, do Juice Shop, é uma linha de inventário que ninguém escreveu: uma tela de teste dos desenvolvedores que foi ao ar junto com a loja.

- **Abra.** Depois de `cd ~/oficina/kit && ./oficina subir juice-shop`, abra `http://127.0.0.1:3080/#/coding-challenge/web3SandboxChallenge` (na VM, `http://<IP-DA-VM>:3000` e o mesmo final). Abre direto, mesmo sem ter feito o ataque. A página é em inglês, e o aviso de cookies cobre o botão Submit: feche-o antes. As correções saem em ordem sorteada; leia o que muda, não o número.
- **Procure** (*Find It*), na lista de rotas da loja, a que só servia a quem programava. A lista é longa: role até `web3-sandbox`.
- **Escolha** (*Fix It*) a que tira a rota. As outras duas pedem login ou administrador. Parecem prudentes, e deixam de pé uma porta que ninguém usa, com código que ninguém atualiza. Na coluna "estado" do inventário, é **remover**, e não "proteger".
- **Entendeu se** ele diz quando proteger seria a resposta certa (rota com dono e com uso), e o que essa correção não resolve: ela tira a tela, e as rotas de servidor que a tela chamava continuam respondendo até alguém olhar para elas.

Ele traz para a sala: o `inventario-api.md`, a resposta da rota do passo 1 e os labs resolvidos. Sem projeto, [Finding and exploiting an unused API endpoint](https://portswigger.net/web-security/api-testing/lab-exploiting-unused-api-endpoint), também da PortSwigger, nível Practitioner, treina achar a rota esquecida. O laboratório é opcional e não segura a aula.

Na oficina, outra janela, fora do relógio da aula. Os passos 1 a 4 levam cerca de uma hora; o 5, mais uns 40 minutos.

1. **A planta de uma API de treino.** Suba o VAmPI na rede interna, como na 7.1, e procure a documentação dele.

   ```bash
   docker run -d --name vampi --network lab -e vulnerable=0 \
     erev0s/vampi@sha256:d3d562f8fc1660767228018cc9f48a26782321a3f142f319b13592061284bd71
   A=http://$(docker inspect -f '{{.NetworkSettings.Networks.lab.IPAddress}}' vampi):5000
   curl -s $A/createdb
   curl -s $A/openapi.json | grep -oE '"/[^" ]*"' | sort -u
   ```

   *Esperado:* a lista das rotas, com uma que não devia estar em produção. Chame essa rota sem login: ela devolve todos os usuários, com senha. Repare que esta é a versão "segura" do VAmPI (`vulnerable=0`). O interruptor corrigiu as rotas conhecidas, e ninguém se lembrou desta.
2. **Balcão.** Sem ler o código, ache uma documentação de API que ficou publicada e uma rota de pedidos que o app atual não usa mais. *Se a 6.6 já tirou a documentação:* tente a versão vizinha da rota de pedidos que o Burp mostra. Prove no Repeater o que ela entrega, e a quem. *Esperado:* pedidos de uma loja, para quem não devia ver.
3. **Inventário.** Escreva `inventario-api.md` do Balcão: rotas, Server Actions e o que o Supabase expõe (a consulta SQL da aula ajuda), com quem chama, quem confere, dono e estado. *Esperado:* a rota do passo 2 está lá, com a decisão. Se a lista só tem o que aparece na tela, faltam as actions e as tabelas.
4. **Correção.** Remova a rota antiga e a documentação pública. *Esperado:* as duas dão 404, e a tela de pedidos continua funcionando.
5. **GraphQL, na PortSwigger Academy** (plataforma feita para ser atacada, conta gratuita): *Accessing private GraphQL posts* (introspecção) e *Bypassing GraphQL brute force protections* (aliases). *Esperado:* o aviso de "solved" em cada um. No segundo, a própria página dá um script que monta a consulta.

Ele traz: a resposta da rota do passo 1, a requisição do passo 2 antes e depois, o inventário e os dois labs. Passa se o inventário lista a rota escondida com dono e decisão, a rota antiga e a documentação estão fora do ar (`./balcao verificar 7.2` confirma) e os dois labs estão resolvidos. No fim, `docker rm -f vampi`.

Sem o Balcão à mão, os passos 2 a 4 valem num projeto dele: o inventário do próprio sistema é o resultado mais útil desta aula.

## Para fixar

No fim, ele deveria conseguir dizer, sem olhar:

- O que eu defendo é o que está no ar, e rota sem dono sai.
- Tirar a documentação não tira a rota; a rota se protege sozinha ou deixa de existir.
- Em GraphQL, quem pede escolhe o tamanho da conta; eu limito profundidade, quantidade e número de operações, não de requisições.
- Resposta de parceiro, webhook e saída de LLM são entrada: forma, tamanho, prazo e destino.
- Se o serviço ___ vazar amanhã, o que estava lá dos meus clientes é ___.

Onde isso entra: um arquivo no repositório com duas tabelas, as rotas e os serviços externos, revisto a cada rota nova. Serve também de contexto para o agente, que passa a saber o que já existe.

Próxima: 7.3, Consumo de recursos, rate limit, bots e fraude de SMS. Gancho: hoje a pergunta foi o que está exposto; na próxima é quanto cada coisa exposta custa, a quem, e quem paga quando um robô chama mil vezes.
