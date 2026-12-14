---
name: aula-8-5
description: Aula 8.5, Revisar código como auditor. Por que a revisão manual acha o que o SAST não acha, seguir a entrada da fonte ao sink, onde olhar num projeto Next.js + Supabase, ler um diff procurando também o que sumiu, e o método de hipótese e prova. Carregue apenas quando o estado indicar esta aula.
user-invocable: false
---

# Aula 8.5: Revisar código como auditor

**Goal:** o aluno revisa um PR, inclusive o que o agente escreveu, com olhar de atacante: segue cada entrada não confiável até onde ela vira efeito, sabe onde olhar primeiro num projeto Next.js + Supabase, lê um diff perguntando o que mudou de fronteira e o que foi apagado, escreve hipóteses e só aceita um achado com prova, e acha as falhas de autorização e de lógica que o SAST da 8.4 não acha.

Contexto para discorrer, do seu jeito: o agente terminou e abriu um PR com 400 linhas. O código está bem formatado, os nomes são bons, os testes passam, e a descrição diz "as checagens de permissão foram mantidas". O aluno rola a tela, não vê nada estranho e aprova. O que ele acabou de fazer não foi revisar, foi ler. E a descrição do PR é uma afirmação do autor, não uma prova.

Revisar é ir ao código com perguntas. Ninguém precisa entender as 400 linhas com a mesma atenção; é preciso saber quais perguntas fazer e onde as respostas costumam morar. É uma habilidade que se aprende, e hoje ela tem cinco partes: por que só uma pessoa acha certas falhas, como seguir um dado até onde ele faz estrago, por onde começar num projeto que nunca se viu, como ler o que foi apagado, e como não se enganar com o próprio palpite.

A conta com as aulas anteriores: a 8.4 mostrou onde as ferramentas param, e esta começa ali. Fica para depois: os workflows do CI como alvo (8.6), prompts e ferramentas do agente (módulo 9) e o processo de revisão no dia a dia do time (15.1).

## Antes de começar

- **Autenticação não é autorização** (5.1): a primeira diz quem é; a segunda, se esta pessoa pode mexer *nesta* linha.
- **Chave secreta do Supabase** (5.2): com ela o RLS não decide nada. Se o código não conferir o dono, ninguém confere.
- **Diff e PR:** diff é a lista do que mudou, com linhas verdes (entraram) e vermelhas (saíram). PR (*pull request*) é o pedido para juntar aquele diff ao código principal.
- **SAST** (8.4): reconhece formas conhecidas e segue dados até certo ponto. Não sabe as regras do negócio.

## Como explicar

### por-que-manual

**Comece por:** as duas linhas do exemplo. "Uma delas é uma falha grave, a outra não vaza nada. Qual?" Não diga nada além disso.

**Mostre:**

```ts
// admin: cliente criado com a chave secreta. Com ele, o RLS não decide nada

// rota 1
const { categoriaId } = await request.json()
const { data } = await admin.from('produtos').select('nome, preco').eq('categoria_id', categoriaId)

// rota 2
const { lojaId } = await request.json()
const { data } = await admin.from('pedidos').select('cliente, total').eq('loja_id', lojaId)
```

**A ideia:** as duas têm a mesma forma: um valor vem do corpo, entra num filtro, a lista volta. A primeira não vaza nada, porque catálogo é público e qualquer um pode ver qualquer categoria. (Ela nem precisaria da chave secreta; está aqui para as duas ficarem iguais.) A segunda entrega os pedidos de todas as lojas a quem trocar um número. O que separa uma da outra **não está escrito no código**: "pedido é de uma loja, e só a equipe dela pode ver".

Uma ferramenta lê a forma, e a forma é igual. Quem sabe a intenção é quem conhece o negócio. Por isso três famílias de falha sobram para gente:

- **Autorização:** quem pode ver ou mudar o quê.
- **Lógica:** a regra do negócio que dá para dobrar (o desconto de 100%, o convite usado duas vezes).
- **Ausência:** a checagem que nunca existiu ou que foi apagada. Não há linha errada para apontar.

O código do agente é o mais traiçoeiro de revisar, porque os sinais que usamos para desconfiar sumiram. Código ruim de gente costuma *parecer* ruim: nome torto, comentário de desculpa, coisa pela metade. O do agente parece bom sempre, inclusive quando está errado.

**Onde confunde:** "então revisão manual é melhor que ferramenta". São trabalhos diferentes. A ferramenta lê todas as linhas, toda vez, sem cansar, e acha o que tem forma. Deixe isso com ela, para gastar a atenção, que é pouca, no que só ele sabe.

**Se ele travar:** peça uma regra do sistema dele que um funcionário novo não adivinharia lendo as telas. Essa é a regra que nenhuma ferramenta conhece.

**Para ir mais fundo:** a revisão de segurança tem um guia clássico, o *Code Review Guide* da OWASP (v2, de 2017). Os exemplos envelheceram; as perguntas, não.

### fonte-ao-sink

**Comece por:** "se você pudesse fazer uma pergunta só a cada rota, qual seria?". A resposta desta aula: *o que entra aqui que eu não controlo, e onde isso vai parar?*

**A ideia:** todo estrago tem dois pontos e um caminho entre eles.

**Fonte** (*source*) é onde entra algo que o atacante escolhe. O formulário é a fonte óbvia. As esquecidas: o `[id]` na pasta da rota, que é só um pedaço da URL; os cabeçalhos, inclusive `Host` e `X-Forwarded-*`; os cookies; o corpo de um webhook; o arquivo enviado; a resposta de um LLM; e o dado que **outro usuário gravou ontem** e hoje sai do seu próprio banco.

**Destino** (*sink*) é onde aquilo vira efeito: uma consulta, um HTML, um comando, um caminho de arquivo, uma URL que o servidor busca, um redirecionamento, um valor em dinheiro. E o destino que mais se esquece, a **decisão de acesso**: o `if` que deixa passar.

Revisar é pegar cada fonte e andar com ela, salto por salto, até os destinos. Em cada salto, duas perguntas: *alguém conferiu este valor, e com que regra?* E: *dá para chegar ao destino por outro caminho, que pule essa conferência?*

**Mostre:** uma rota que imprime o comprovante de um pedido. Deixe ele achar as fontes antes de mostrar a tabela.

```ts
// app/api/pedidos/[id]/comprovante/route.ts
export async function GET(request: Request, { params }: { params: Promise<{ id: string }> }) {
  await exigirUsuario()                                                // sem sessão, recusa
  const { id } = await params
  const modelo = new URL(request.url).searchParams.get('modelo') ?? 'simples.html'

  const { data: pedido } = await admin.from('pedidos').select('*').eq('id', id).single()
  const pagina = await readFile(`modelos/${modelo}`, 'utf8')
  return new Response(pagina.replace('{{obs}}', pedido.observacao), {
    headers: { 'content-type': 'text/html' },
  })
}
```

| Fonte | Vai para | Quem conferiu | O que dá para fazer |
|---|---|---|---|
| `id`, da URL | a consulta, com a chave secreta | só a sessão; ninguém perguntou se o pedido é dele | ver o pedido de qualquer um (5.1) |
| `modelo`, da URL | um caminho de arquivo | ninguém | `?modelo=../.env.local` (6.2) |
| `pedido.observacao`, que o cliente escreveu | HTML | ninguém | script na tela do atendente (2.4) |

Três fontes, três falhas, e uma única checagem no começo que dá a sensação de que a rota "tem segurança". Pare nisso: `exigirUsuario()` respondeu *quem é*. Nenhuma das três perguntas era essa.

**Onde confunde:** "veio do meu banco, então é confiável". O banco guarda o que foi posto nele. Se um usuário escreveu, é fonte, mesmo que meses depois. E "está tipado como `string`": o tipo descreve a forma, não diz quem escolheu o valor.

**Se ele travar:** pense em água. A fonte é a nascente, o destino é o copo. Você não analisa o encanamento inteiro da cidade; segue um cano e pergunta em que ponto há filtro, e se existe um cano lateral que passa por fora dele.

**Para ir mais fundo:** dá para andar nos dois sentidos. Da fonte para o destino serve para revisar um PR pequeno. Do destino para trás serve num projeto grande: liste todo uso da chave secreta, todo `readFile`, todo `dangerouslySetInnerHTML`, e pergunte de onde veio cada argumento. O vocabulário é o mesmo da análise de *taint* da 8.4; *sanitizador* é o salto que limpa ou confere o valor.

### onde-olhar

**Comece por:** "um cliente te passa um projeto Next.js com Supabase que você nunca viu, e você tem duas horas. Qual é o primeiro arquivo que você abre?". Quase todo mundo diz `page.tsx`, ou o README.

**A ideia:** não comece pelas telas. Comece pelos lugares onde uma decisão de acesso é tomada ou furada. São quatro paradas, nesta ordem:

1. **As portas.** Por onde alguém de fora entra:
   - cada `route.ts`;
   - cada função com `"use server"`, no topo do arquivo ou dentro de um componente: ela é alcançável por POST direto, com ou sem botão;
   - cada `page.tsx` que lê `params` ou `searchParams`: a tela em si não interessa, a busca que ela faz no servidor sim. `/pedidos/[id]` sem checagem de dono é a falha da 5.1, e o que está entre colchetes é entrada do usuário;
   - o `proxy.ts` (até o Next.js 15 se chamava `middleware.ts`);
   - as funções do banco que a API do Supabase publica.
2. **As chaves que furam o RLS.** Todo lugar que cria o cliente com a chave secreta, e toda conexão direta com a `DATABASE_URL`. Em cada um, a pergunta é: se o RLS não decide aqui, quem decide?
3. **As regras do banco.** Nas *migrations*: tabela sem RLS, policy com `using (true)` ou `with check (true)`, função `security definer` sem `search_path` fixo, view sem `security_invoker`, `grant` para `anon`.
4. **As bordas.** Arquivos `"use client"` que recebem dado privado nas *props*, `next.config` (cabeçalhos e `allowedOrigins`, da 2.3; curinga nas origens de imagem, da 6.3), os workflows do GitHub Actions (8.6), e os prompts e ferramentas do agente (módulo 9).

**Mostre:** cinco linhas de comando que viram o mapa em um minuto. Rodam na raiz do projeto; ajuste `src` se o código estiver em outra pasta.

```bash
find src -name route.ts; grep -rlE "^[[:space:]]*['\"]use server" src          # 1. portas
grep -rlE "params|searchParams" src --include=page.tsx                         # 1. páginas que leem a URL
grep -rnE "SERVICE_ROLE|SUPABASE_SECRET_KEY|DATABASE_URL" src                  # 2. quem fura o RLS
grep -rniE "security definer|\(true\)|to anon|disable row level" supabase/migrations   # 3. regras
grep -rlE "^['\"]use client" src | xargs grep -lE "email|cpf|token"             # 4. borda: dado privado na tela
```

Nenhum resultado é uma falha. Cada linha é um lugar para abrir e perguntar. Um `security definer` com `set search_path = ''` e uma checagem dentro está certo; o `grep` só disse onde olhar.

Duas leituras que o mapa pede. Na parada 2, se a chave aparece num arquivo só (`lib/admin.ts`, como na 8.4), procure quem **importa** esse arquivo: a pergunta vale para cada um deles. E o `grep` da parada 3 só acha o que está escrito. Tabela criada sem RLS e view sem `security_invoker` são ausências; para elas, use o Security Advisor do Supabase (5.3).

Em cada porta, as mesmas cinco perguntas, que vêm da lista de auditoria da doc do Next.js: os argumentos são **validados**? A função **confere de novo** quem está chamando, ou confia na tela? Confere o **dono** do recurso, e não só a sessão? **Devolve** só o necessário? E o acesso ao banco passa por **um lugar só** (a camada de acesso a dados), ou cada rota faz do seu jeito?

**Onde confunde:** tratar a função `"use server"` como função interna. Ela tem cara de chamada comum, e é um endereço público. Outro engano: achar que, se o `proxy.ts` protege `/painel`, as rotas de `/api` usadas pelo painel também estão protegidas.

**Se ele travar:** uma casa. Antes de olhar a pintura, o ladrão procura as portas, depois quem tem cópia da chave, depois se a tranca funciona. A ordem dele é a sua.

**Para ir mais fundo:** a mesma lista do Next.js recomenda tempo extra em `proxy.ts` e `route.ts`, e pede para conferir que o pacote do banco e as variáveis de ambiente não são importados fora da camada de acesso a dados: só ela deveria ler `process.env`. Uma função `security definer` roda com os poderes de quem a criou; sem `search_path` fixo, o chamador pode influenciar qual tabela ela encontra (5.3).

### ler-o-diff

**Comece por:** a pergunta de previsão do marco: 400 linhas verdes, 3 vermelhas, onde está a falha que passa? Deixe ele responder antes de ver qualquer diff.

**A ideia:** no PR, a pergunta muda. Não é "este sistema é seguro?", é "**o que este PR tornou possível que antes não era?**". Quatro perguntas respondem, nesta ordem:

1. **Que porta nova abriu?** Rota, action, função do banco, campo aceito.
2. **Que dado novo entra, e de quem?**
3. **Que permissão nova existe, e para quem?**
4. **O que foi removido?**

A quarta é a mais difícil, porque o olho foi treinado para o outro lado. O verde é a novidade, tem cara de trabalho feito. O vermelho parece lixo que já foi embora. Só que uma checagem apagada não deixa nada errado no código que ficou: ele compila, passa nos testes e lê bem. O único lugar no mundo onde ela ainda aparece é **aquela linha vermelha**.

**Mostre:** um trecho de um PR que diz "extrai regras de preço para um módulo".

```diff
 export async function atualizarPreco(lojaId: string, produtoId: string, centavos: number) {
   const usuario = await exigirUsuario()
-  if (!(await podeEditarLoja(usuario.id, lojaId))) throw new Error('Acesso negado')
-  await db.from('produtos').update({ preco: centavos }).eq('id', produtoId).eq('loja_id', lojaId)
+  await precos.atualizar({ lojaId, produtoId, centavos })
+  await registrarHistorico('preco_alterado', { lojaId, produtoId, centavos, por: usuario.id })
 }
```

Peça que ele cubra as linhas vermelhas com a mão e leia o resto. Está ótimo: confere o usuário, usa o módulo novo, até registra histórico. Agora descubra o vermelho. O `podeEditarLoja` foi para o módulo `precos`, ou sumiu? Esse diff não responde, e é **essa a pergunta do revisor**: toda checagem que sai precisa ser encontrada em outro lugar, com arquivo e linha.

Duas ferramentas pequenas ajudam:

```bash
git diff main...pr-agente | grep '^-[^-]'       # só as linhas que saíram
git log -S 'podeEditarLoja' --oneline           # commits em que esse nome apareceu ou sumiu
```

Num projeto comum, `main` é o ramo de onde o PR saiu. No laboratório o ramo é outro, e o diff já vem gravado em `~/oficina/pr-agente/`: passe o mesmo `grep` nesse arquivo.

**Onde confunde:** "é só refatoração, não muda comportamento". É a frase que mais merece ler o vermelho, porque ninguém espera falha ali. Outro sinal: teste alterado no mesmo PR que muda a regra. Às vezes é certo; às vezes o teste reclamava, e calaram o teste.

**Se ele travar:** comparar duas fotos da sala, de antes e de depois. A poltrona nova salta aos olhos. Que o extintor sumiu, só vê quem tem a lista do que deveria estar lá.

**Para ir mais fundo:** `git log -S` acha os commits em que a *quantidade* de ocorrências do texto mudou; `-G` acha os que tocaram uma linha que casa com uma expressão regular. Com `-p`, mostram o diff de cada um.

### metodo

**Comece por:** "você leu o diff e desconfiou de uma linha. E agora?". Há dois jeitos ruins: escrever "acho que tem um problema aqui", e não escrever nada por não ter certeza.

**A ideia:** desconfiança é matéria-prima. O método a transforma em achado, ou a descarta, em três passos.

1. **Hipótese, escrita antes de rodar qualquer coisa.** Uma frase que pode dar errado: "um atendente da loja A consegue mudar o preço de um produto da loja B". Não "a segurança de preços está fraca", que ninguém consegue testar.
2. **Prova.** A requisição e a resposta, ou um teste que falha. Se a requisição volta 403, a hipótese caiu: anote também, porque é trabalho feito.
3. **Registro**, sempre no mesmo formato.

**Mostre:**

```
Hipótese 3   um atendente da loja A muda o preço de um produto da loja B
Fonte        lojaId, argumento da Server Action (vem do navegador)
Caminho      precos/acoes.ts:4 → precos/modulo.ts:12, sem checagem de loja em nenhum dos dois
Sink         update em produtos, com a chave secreta
Prova        como atendente-a, lojaId da B: resposta 200, e o preço mudou na vitrine da B
Impacto      qualquer atendente altera o preço de qualquer loja
Correção     conferir a loja do usuário dentro do módulo; teste com as duas contas
```

Quem lê esse registro não precisa acreditar no aluno: repete e vê. É a diferença entre um achado e uma opinião.

Agora a pergunta de conceito do marco: por que escrever a hipótese *antes* de rodar a ferramenta? Porque a lista de achados da ferramenta ocupa a atenção. Quem começa por ela passa a tarde triando o que ela sabe ver e termina com a sensação de ter revisado tudo. A ferramenta entra **depois**, com uma pergunta sua. Achou um erro? "Onde mais fazem isso?" é uma busca de uma linha, com a mesma imagem do Semgrep da 8.4:

```bash
docker run --rm -v "$PWD:/src" semgrep/semgrep semgrep scan --metrics=off -e 'criarClienteSecreto(...)' --lang ts src
```

O mesmo engano quase nunca aparece uma vez só. Quem o cometeu, pessoa ou agente, tem o hábito.

**Onde confunde:** ter vergonha da hipótese descartada. Uma revisão que lista "testei estas cinco, duas eram reais" vale mais do que uma que lista as duas: diz o que já foi olhado.

**Se ele travar:** peça só a primeira frase, com este molde: "**quem** consegue **fazer o quê** que não deveria?".

**Para ir mais fundo:** o Testing Handbook da Trail of Bits, empresa de auditoria, ensina a configurar Semgrep, CodeQL e Burp para um projeto específico e traz uma metodologia repetível para aplicação web. Usar a ferramenta para confirmar ou ampliar uma hipótese sua é o método desta aula. O checklist bom é curto e do seu stack (as quatro paradas, as quatro perguntas), e não as 300 linhas de um guia genérico.

## Marcos

`node .claude/scripts/trilha.js milestone 8.5 <id>`:

- `por-que-manual`: ele sabe que classes a revisão pega e o SAST não, e por quê.
- `fonte-ao-sink`: ele segue uma entrada até o efeito e acha onde a validação pode ser pulada. *Aplicação:* a rota `POST /api/orcamentos/[id]/enviar` recebe `desconto` no corpo, confere a sessão e que o orçamento é da loja do usuário, grava o desconto e manda ao cliente um email com um link montado a partir do cabeçalho `Host`. Siga as três entradas, uma a uma: qual está conferida, e o que falta nas outras? Resposta: o `id` está; ao `desconto` falta a regra do negócio (limite, quem pode dar), conferida no servidor; o `Host` é escolhido por quem faz a requisição, e o link tem de sair de um endereço fixo da configuração (4.6). Caça quem vê a checagem de posse e dá a rota inteira por boa, e quem esquece que cabeçalho é entrada.
- `onde-olhar`: ele tem o mapa do Next.js + Supabase e sabe por onde começar num repositório que nunca viu.
- `ler-o-diff`: ele lê o que mudou de fronteira e o que foi apagado. *Previsão, antes:* um PR de 400 linhas verdes e 3 vermelhas. Onde está a falha mais provável de passar na revisão? Caça quem revisa só o código novo.
- `metodo`: ele escreve hipóteses antes de rodar, prova cada achado e registra fonte, sink e prova. *Conceito:* por que escrever a hipótese antes de rodar o Semgrep, e não depois? Caça quem deixa a ferramenta escolher o que procurar.

## Caso real

CVE-2025-29927, Next.js, março de 2025, CVSS 9.1. Ele já viu esta falha na 1.2, como lição de camadas. Conte de novo depois de `fonte-ao-sink`, agora do lado de quem revisa.

Dois pesquisadores liam uma versão antiga do código do Next.js e acharam um trecho curioso: o framework olhava um cabeçalho interno, `x-middleware-subrequest`, e, conforme o valor, pulava o middleware. Cabeçalho é fonte. E se esse viesse de fora? O servidor aceitava. Em apps hospedados por conta própria que decidiam acesso só no middleware, bastava mandar o cabeçalho para a decisão não acontecer. A correção saiu nas versões 12.3.5, 13.5.9, 14.2.25 e 15.2.3.

O melhor da história é que o dono de um desses apps podia achar a falha **sem conhecer o CVE**. A checagem existia. Estava num lugar só. Bastava perguntar "o que acontece se o middleware não rodar?", que é a segunda pergunta do salto: dá para chegar ao destino por outro caminho? Quem conferia também na camada de dados ficou protegido antes de a falha ter nome.

## Laboratório

★ Recomendado. Uma hora, fora do relógio da aula. O alvo é um projeto dele, numa cópia local: nada aqui toca em produção. O PR preparado do Balcão ainda não foi publicado; o método é o mesmo, e onde a aula fala de `~/oficina/pr-agente/`, use o arquivo do passo 1.

1. **Escolher o PR.** No projeto, ache um commit ou PR grande que o agente escreveu, de preferência um que mexe em rota, login, permissão ou dinheiro. `git log --oneline --stat` mostra o tamanho de cada um. Guarde o diff e o que o agente disse que fez: `git show <commit> > ../pr-para-revisar.diff`. *Esperado:* um diff de 100 a 500 linhas. Se não houver um assim, junte vários: `git diff <commit antigo> <commit novo> > ../pr-para-revisar.diff`. Se ele não tem projeto com agente, peça ao agente, num ramo novo de um app de brinquedo, "adicione exportação de pedidos e convite de atendente", sem falar de segurança.
2. **Ler, sem rodar nada.** As linhas vermelhas primeiro, depois as quatro perguntas, depois cada fonte até o destino. Escreva `revisao.md` com as hipóteses, no molde "quem consegue fazer o quê que não deveria". *Esperado:* de quatro a oito hipóteses. Menos que isso, volte às quatro perguntas, uma de cada vez.
3. **Provar ou descartar.** Suba o projeto no computador, com banco local ou de teste, e crie duas contas de mentira, de clientes diferentes. Teste cada hipótese com uma requisição pelo Burp ou com um teste automático. *Esperado:* umas caem, outras viram achado. Se tudo volta 401, a sessão venceu; se tudo volta 403, confira se está no ar o código certo, com `git log -1`. Se tudo cai, escolha uma checagem de permissão do diff, apague-a na cópia local e veja se o seu teste percebe: teste que não percebe não prova nada.
4. **Só agora a ferramenta.** Leve o projeto à caixa por `git bundle`, como na 8.1, e rode o Semgrep da 8.4: `lab-8-4/semgrep.sh <pasta>` e `lab-8-4/semgrep.sh <pasta> ~/oficina/regra.yml`. Compare com a sua lista. *Esperado:* quase nada em comum. Escreva, achado por achado, o que ele teria de saber para apontar.

Ele traz: `revisao.md` com cada achado (fonte, caminho, sink, prova reproduzível, impacto, correção), as hipóteses descartadas e por quê, e a comparação com o Semgrep. Passa se cada hipótese terminou provada ou descartada com uma requisição ou um teste, e se ele explica, para cada achado, por que o Semgrep não o viu. Nenhum achado também passa, desde que o teste do passo 3 tenha percebido a checagem apagada. A conferência é com o tutor, não há script.

Se ele parar em uma hipótese só, pergunte qual das quatro perguntas do diff ele não fez.

## Para fixar

No fim, ele deveria conseguir dizer, sem olhar:

- A ferramenta lê a forma; a regra de quem pode ver o quê só existe na minha cabeça e no negócio.
- Para cada coisa que entra e eu não controlo, sigo até onde vira efeito e pergunto quem conferiu e se dá para contornar.
- Num projeto novo, começo pelas portas, depois pelas chaves que furam o RLS, depois pelas regras do banco.
- No diff, leio o vermelho primeiro. Checagem que saiu tem de ser encontrada em outro lugar.
- Escrevo a hipótese, provo ou descarto, e só então chamo a ferramenta.

Onde isso entra: todo PR que toca acesso, dinheiro, dado de cliente ou prompt passa por ele com essas perguntas, inclusive o PR que ele mesmo pediu ao agente.

Próxima: 8.6, CI/CD e GitHub Actions. Gancho: o PR revisado ainda nem foi aceito, e em muitos projetos um robô já executou o código dele, com as chaves da empresa na mão.
