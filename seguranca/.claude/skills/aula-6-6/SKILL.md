---
name: aula-6-6
description: Aula 6.6, Misconfiguração e o que o app publica sem querer. O que um app entrega sem ninguém pedir (debug, stack trace, .env, .git, source map, documentação interna, conta padrão), como achar com ZAP e nuclei, e o que nenhuma varredura acha. Carregue apenas quando o estado indicar esta aula.
user-invocable: false
---

# Aula 6.6: Misconfiguração e o que o app publica sem querer

**Goal:** o aluno lista o que um app em produção publica sem querer e de onde cada coisa vem (pasta pública, build, padrão de ferramenta, rota esquecida, conta de exemplo), faz o erro sair genérico com um identificador e o detalhe ir para o log, roda uma varredura passiva e um template próprio contra um alvo local, separa achado de ruído, e sabe dizer o que a ferramenta não tinha como achar.

Contexto para discorrer, do seu jeito: nas últimas aulas o atacante precisava ser esperto. Hoje ele só precisa pedir. Existe um robô que, neste momento, visita milhares de sites e faz a mesma pergunta em todos: `GET /.env`. Não sabe o nome do seu cliente, não leu o seu código, não vai insistir. Se vier "404", ele segue. Se vier o arquivo, ele tem o seu banco.

Isso é **misconfiguração**: uma falha que não está em nenhuma linha da lógica, está no que ficou ligado, publicado ou esquecido. O seu teste passa, a sua revisão de código passa, e o problema está na pasta que o build gerou. No Top 10:2025 da OWASP ela subiu do 5º para o 2º lugar (A02), e o relatório diz que *toda* aplicação testada tinha alguma forma dela. O fio da aula: o que sai sem você querer, o que não devia nem ter subido, as portas que vieram abertas de fábrica, o que o seu erro conta a um estranho, e até onde uma ferramenta acha tudo isso por você. Fica para depois: inventário de API e rota antiga (7.2), segredos e histórico do git (8.1), reconhecimento com fuzzing (12.1) e logs (13.1).

## Antes de começar

- **Build e bundle** (1.1): o build transforma o seu projeto nos arquivos que vão ao ar; o bundle é o JavaScript que todo visitante baixa, encolhido e com os nomes trocados.
- **Variável com prefixo público** (1.1): `NEXT_PUBLIC_` e `VITE_` avisam o build para copiar o valor para dentro do bundle.
- **Chave secreta do Supabase** (5.2): a `service_role` passa por cima da RLS. Quem a tem, tem o banco.
- **Falhar fechado** (1.2): na dúvida, o sistema nega. Hoje ele aparece no valor padrão de uma configuração.

## Como explicar

### publicado-sem-querer

**Comece por:** "o que o seu site entrega a quem pede? Não o que ele *mostra*: o que ele *entrega*".

**A ideia:** quem serve arquivo não sabe o que é segredo. Se o arquivo está na pasta servida e alguém acerta o nome, ele vai. Então a pergunta útil não é "eu publiquei isso?", é "**o que está na pasta?**". E há quatro caminhos para algo chegar lá sem convite:

1. **A pasta pública copia tudo.** O que está em `public/` vai para o ar como está, inclusive o `.env` que alguém deixou ali "só para testar".
2. **O servidor aponta para a pasta errada.** Numa máquina sua, com o servidor web apontado para a raiz do projeto, saem junto o `.env` e a pasta `.git`. Com o `.git`, o atacante remonta o repositório *e o histórico*, e acha a chave que você apagou três commits atrás.
3. **O build copia o que você mandou.** Variável com prefixo público está no bundle, por definição.
4. **O build gera um arquivo a mais.** O **source map** é um arquivo `.map` que traduz o bundle de volta para o código original, com nomes e comentários. Serve para depurar.

**Mostre:** um projeto Vite com três descuidos: um `.env` dentro de `public/`, o source map ligado e uma chave de LLM com prefixo público.

```bash
$ npm run build && ls -A dist dist/assets
dist:          .env   assets   index.html          # o .env de public/ foi junto
dist/assets:   index-Bv1QE2n2.js   index-Bv1QE2n2.js.map

$ grep -rnoE 'sk-[A-Za-z0-9-]{8,}' dist            # procurar formato de chave no que vai ao ar
dist/assets/index-Bv1QE2n2.js:1:sk-exemplo-falso-123
```

E dentro do `.map`, o original:

```ts
// TODO: mover esta chamada para o servidor antes de lançar
const CHAVE_LLM = import.meta.env.VITE_CHAVE_LLM
```

Pare aqui e pergunte: **em qual dos dois arquivos está a chave?** No `.js`. O mapa tem só o nome da variável. Apagar o mapa não tira segredo nenhum do ar; tira a legenda.

A conferência é essa mesma, no projeto dele: gerar o build e **olhar a pasta**, em vez de confiar no que ele acha que ela tem.

**Onde confunde:** tratar o source map como *o* vazamento. Num site de vitrine, um mapa sozinho é coisa pequena. O grave é o que já estava no bundle e o mapa só deixou fácil de ler: uma chave, uma rota interna, uma regra de preço que só o servidor devia conhecer. E "está minificado, ninguém entende": minificar é economizar bytes, não esconder.

**Se ele travar:** a mudança. Você chamou o caminhão e disse "leva tudo que está na sala". O carregador não vai perguntar se o envelope em cima da mesa era para ir.

**Para ir mais fundo:**

- No Next.js e no Vite, o source map do navegador vem desligado no build de produção. Quem liga é uma opção (`productionBrowserSourceMaps`, `build.sourcemap`) que alguém ativou para caçar um erro e esqueceu.
- Precisa do mapa para o seu monitor de erros? Gere, envie ao monitor e apague da pasta antes de publicar.
- Na Vercel, projeto novo já nasce com os arquivos `.map` fechados para quem não tem acesso ao projeto (*Protected Source Maps*): os outros recebem 404. Em projeto antigo, a opção precisa ser ligada. Antes de decidir se um mapa é grave, peça o `.map` numa janela anônima.
- Arquivo que começa com ponto: cada servidor trata de um jeito. Confira pedindo (`curl -i https://seu-site/.env`), não supondo. Cópias também contam: `backup.zip`, `banco.sql`, `config.old`.
- No ASVS 5.0, o 13.4.1 (nível 1) é só sobre isso: nada de `.git` no ar.

### so-o-necessario

**Comece por:** "quais rotas do seu app existem só por sua causa?". A de teste, a de debug, a que popula o banco.

**A ideia:** tudo que está no ar é porta, use-se ou não. E o que existe por conveniência de quem desenvolve costuma ser a porta mais fraca: foi escrita às pressas, sem login, por alguém que pensou "depois eu tiro". Para cada coisa publicada, uma pergunta: **quem precisa disto em produção?** Três respostas, três destinos:

- *Ninguém.* Sai do build.
- *Só nós.* Fica atrás de login, ou numa rede que só o time alcança.
- *Todo mundo.* Então é produto, e recebe o mesmo cuidado que o resto.

**Mostre:**

```ts
// app/api/debug/route.ts: nasceu numa tarde de bug
export function GET() {
  return Response.json(process.env)        // todas as chaves do servidor, para quem pedir
}
```

| No ar por engano | Para quem serve | Destino |
|---|---|---|
| rota de teste ou de debug | ninguém | apagar |
| "está vivo?" que devolve versão, variáveis e endereços internos | o monitor | responder só `ok` |
| documentação da API interna (Swagger, OpenAPI) | o time | login; ela é o mapa do tesouro |
| painel administrativo | o time | login forte e, se der, rede restrita |
| lista de arquivos de uma pasta | ninguém | desligar no servidor web |
| deploy de preview com cópia do banco real | o time | proteger, e usar dado inventado |

Demore na última linha, que é a mais comum no stack dele. O preview parece rascunho, e tem um endereço de verdade na internet. Se usa dado de verdade, é produção sem tranca.

**Onde confunde:** "ninguém sabe o endereço". Sabe: ele aparece no JavaScript, no histórico do navegador de alguém, num print, na lista de nomes que o robô tenta. Endereço difícil não é tranca. E "está com `if (process.env.NODE_ENV !== 'production')`": melhor do que nada, mas depende de uma variável estar certa. Código que não está lá não falha.

**Se ele travar:** a obra entregue. O morador recebeu a chave, e a escada do pedreiro continua encostada na janela do segundo andar. Ninguém invadiu pela porta que você reforçou.

**Para ir mais fundo:** na Vercel, projeto novo já nasce com os endereços de preview exigindo login na plataforma (a *Standard Protection*); projetos antigos e exceções, confira nas configurações. Entram na mesma lista o CORS aberto a qualquer origem (2.3), os cabeçalhos ausentes (2.5) e o método `TRACE`, que devolve a requisição inteira como resposta. No ASVS, o 15.2.3 e o 13.4.5 (nível 2).

### contas-padrao

**Comece por:** "quando você instala uma ferramenta, quem mais sabe a senha que veio nela?". Todo mundo que leu o manual.

**A ideia:** ferramenta precisa funcionar no primeiro minuto, então vem com um valor de exemplo: `admin`/`admin`, um segredo no `.env.example`, um banco que aceita qualquer conexão. O valor existe para ser trocado, só que tudo funciona sem trocar, e funcionar é justamente o que faz ninguém lembrar. Não é uma senha fraca. É uma senha **publicada**.

**Mostre:** o `.env.example` do Supabase para quem hospeda por conta própria.

```bash
# YOU MUST CHANGE ALL THE DEFAULT VALUES BELOW BEFORE STARTING
JWT_SECRET=your-super-secret-jwt-token-with-at-least-32-characters-long
SERVICE_ROLE_KEY=eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9…      # um crachá já carimbado
DASHBOARD_USERNAME=supabase
DASHBOARD_PASSWORD=this_password_is_insecure_and_should_be_updated
```

O `JWT_SECRET` é o carimbo que faz um crachá valer (3.4). Quem copiou este arquivo e subiu usa o mesmo carimbo que está no GitHub. Então o atacante:

```
1. escreve um crachá:   {"role": "service_role"}
2. carimba com o segredo do exemplo
3. apresenta à API      → o servidor confere o carimbo, e ele bate
4. lê e escreve tudo, porque service_role ignora a RLS
```

Nem precisa dos dois primeiros passos: a `SERVICE_ROLE_KEY` do exemplo é esse crachá pronto, válido até janeiro de 2027. Depois disso, basta carimbar outro com o mesmo segredo. Ele não adivinhou nada, não quebrou nada. Por isso é tão grave quanto vazar a chave secreta: *é* a chave secreta.

A segunda metade do marco é o **valor que vale quando ninguém configurou**. Este é o código do vulnerable-node:

```js
debug: (process.env.DEBUG_ERRORS || "1") === "1"     // variável sumiu? o debug LIGA
debug: process.env.DEBUG_ERRORS === "1"              // variável sumiu? desligado
```

Na primeira linha, quem apaga a variável achando que desligou o debug acabou de ligá-lo. O padrão seguro é o que sobra quando alguém esquece, porque alguém esquece.

**Onde confunde:** "meu sistema é pequeno, ninguém sabe que existe". O robô não precisa saber: ele testa o segredo de exemplo em tudo que encontra. E "troquei a senha do painel": o segredo que assina não aparece em tela nenhuma, e é o que abre mais.

**Se ele travar:** cofre de hotel. Todos saem da fábrica com a mesma senha mestra, para o técnico poder abrir. Se o hotel não trocou, qualquer pessoa que leu o manual abre o seu.

**Para ir mais fundo:** o instalador automático do Supabase para Linux sorteia esses valores; o risco é de quem copia o `.env.example` à mão. Nas outras ferramentas, procure o equivalente no dia da instalação: o Grafana nasce com `admin`/`admin`, e banco e cache internos costumam vir sem senha, contando que ninguém de fora os alcance. Uma defesa barata: o sistema se recusa a iniciar se o segredo for igual ao do exemplo. ASVS 13.2.3 (nível 2).

### mensagens

**Comece por:** mostre só o JSON de baixo e pergunte: "isto apareceu na tela de um cliente. O que um atacante aprendeu?".

**A ideia:** uma mensagem de erro tem dois leitores, e eles precisam de coisas opostas. O **usuário** quer saber o que fazer agora. **Você** quer saber o que quebrou: a consulta, a linha, o valor. O descuido é mandar a segunda mensagem para o primeiro leitor, e ele repassa a quem quiser.

A saída é dividir em duas e amarrar com um número, o **ID de correlação**. O usuário recebe uma frase útil e o número. O log recebe o detalhe e o mesmo número. Quando o cliente liga dizendo "deu erro 7f3a", você acha a linha certa.

**Mostre:** a dona de uma loja cadastra um cliente com e-mail repetido.

```json
{ "code": "23505",
  "message": "duplicate key value violates unique constraint \"clientes_loja_id_email_key\"",
  "details": "Key (loja_id, email)=(12, ana@exemplo.com) already exists." }
```

O banco é Postgres, a tabela é `clientes`, as lojas se separam pela coluna `loja_id`, e a Ana é cliente da loja 12. Ninguém atacou nada.

```ts
// errado: entrega o erro do banco inteiro
if (error) return Response.json(error, { status: 500 })

// certo, parte 1: o erro que o usuário causou e pode consertar
if (error?.code === '23505') {
  return Response.json({ erro: 'Já existe um cliente com este e-mail na sua loja.' }, { status: 409 })
}
// certo, parte 2: o resto é erro seu. Duas mensagens, um número
if (error) {
  const id = crypto.randomUUID()
  console.error(JSON.stringify({ id, rota: 'POST /api/clientes', codigo: error.code, mensagem: error.message }))
  return Response.json({ erro: 'Não foi possível salvar. Se continuar, informe o código.', id }, { status: 500 })
}
```

O `23505` é o código do Postgres para valor repetido. Aqui dá para ser claro porque quem lê é a dona da loja, que já pode ver os clientes dela. Num cadastro aberto ao público, dizer que o e-mail existe entrega quem tem conta, e vale a regra da 4.1.

Para quem ataca, erro detalhado é reconhecimento de graça: diz qual banco, confirma que a aspa quebrou a consulta (a injeção da 6.1) e entrega nome de tabela para a próxima tentativa.

**Onde confunde:** achar que genérico é inútil. "O e-mail precisa ter @" é específico, ajuda e não conta nada do sistema: erro que o *usuário* causou e pode consertar deve ser claro. Genérico é para o erro *seu*. E "eu desliguei o debug": a chave costuma esconder o rastro da pilha e deixar a mensagem. No laboratório ele vê isso acontecer.

**Se ele travar:** o restaurante sem gás. O garçom diz "este prato não sai hoje, sugiro o peixe". Ele não traz o boleto atrasado da distribuidora para a mesa. A cozinha, essa, precisa saber do boleto.

**Para ir mais fundo:** o Next.js já faz isso nos Server Components em produção: troca a mensagem por uma genérica com um `digest`, que casa com o log do servidor. O vazamento comum é o código dele, no Route Handler que devolve `error.message` ou o erro inteiro. No objeto de erro do Supabase, o campo `hint` pode até trazer o `GRANT` que falta; é para você, não para a tela. E cuidado com o que vai para o log: o `details` acima tem o e-mail da Ana, por isso ficou de fora (13.1). ASVS 16.5.1 (nível 2).

### varredura

**Comece por:** a pergunta de previsão do marco. O `.env` está publicado e nenhuma página aponta para ele. Uma ferramenta que visita o site inteiro acha?

**A ideia:** testar o app rodando, de fora, sem ler o código, chama-se **DAST**. Há dois jeitos de fazer, e cada um é cego onde o outro enxerga.

O **ZAP**, no modo *baseline*, é um visitante atento. Entra pela página inicial, segue os links por um minuto e anota o que vê de errado nas respostas: cabeçalho que falta, cookie sem trava, mensagem que fala demais. Não ataca, e não adivinha endereço: se nada no site aponta para lá, ele não vai.

O **nuclei** é um fiscal com uma lista. Não passeia: cada item da lista, chamado de *template*, diz "peça este endereço, e se a resposta for assim, é problema". Acha o `.env` em um segundo. Só que não acha nada que não esteja na lista.

**Mostre:** um template inteiro, para a pasta `.git`.

```yaml
id: git-exposto
info:
  name: Pasta .git publicada
  author: aluno
  severity: high
http:
  - method: GET
    path:
      - "{{BaseURL}}/.git/HEAD"
    matchers-condition: and        # os dois precisam bater
    matchers:
      - type: status
        status: [200]
      - type: regex
        part: body
        regex: ["^ref: refs/heads/"]
```

Por que dois? Porque muito app de página única responde `200` para *qualquer* endereço, com a própria página inicial. Só com o status, o template gritaria em todos eles. O segundo confere que veio mesmo um arquivo do git.

E o relatório vem com ruído. Triar é dar a cada alerta um de três destinos, com o motivo escrito:

| Alerta do ZAP | Destino | Motivo |
|---|---|---|
| CSP não definida | **real** | falta mesmo; vale a correção da 2.5 |
| *Timestamp Disclosure* | **ruído** | é um número no JavaScript que parece data |
| cookie sem `HttpOnly` | **aceito** | é o cookie do tema claro ou escuro; não é sessão |

**Onde confunde:** "o scanner deu limpo, o app está limpo". Ele achou o que sabia procurar, nas páginas que viu. Nenhum dos dois sabe que a loja 12 não pode ver o pedido da loja 13 (módulo 5), que o cupom não devia valer duas vezes (7.6), ou que aquele número na tela é a margem do seu cliente. Para isso é preciso saber o que o sistema *deveria* fazer.

**Se ele travar:** o ZAP é quem passeia pela casa e repara na janela sem trinco. O nuclei é quem bate em dez portas de uma lista decorada. Nenhum dos dois sabe se a pessoa no sofá mora ali.

**Para ir mais fundo:** o baseline não ataca, e a documentação diz que serve até contra produção. O *full scan* do ZAP ataca de verdade: só na oficina. O nuclei tem milhares de templates prontos, e muitos fazem mais do que olhar. Rode só contra o que é seu: pedir `/.env` num site alheio "para ver" já é varredura sem autorização (1.4).

## Marcos

`node .claude/scripts/trilha.js milestone 6.6 <id>`:

- `publicado-sem-querer`: ele diz de onde vem cada vazamento (`public/`, build, `.git`, prefixo público) e confere o que o build entrega. *Aplicação:* uma confeitaria de Belo Horizonte tem o site em Vite na Vercel, e você descobre que o build de produção publica o source map. O que você confere antes de decidir se é grave? Caça quem trata o source map como o vazamento em si e esquece de procurar segredo no bundle.
- `so-o-necessario`: ele sabe o que não vai para produção (rota de teste, documentação interna, painel, preview com dado real) e como tirar.
- `contas-padrao`: ele reconhece credencial e chave de exemplo como porta aberta, e o padrão de configuração que falha aberto. *Conceito:* por que um `JWT_SECRET` de exemplo num Supabase auto-hospedado é tão grave quanto vazar a chave secreta? Caça quem acha que segredo padrão só importa se alguém souber que o sistema existe.
- `mensagens`: ele faz o erro sair genérico com identificador e o detalhe ir para o log.
- `varredura`: ele roda ZAP e nuclei, tria o relatório e lista o que a varredura não acha. *Previsão, antes:* o `.env` está publicado e nenhuma página aponta para ele; o baseline do ZAP acha? (Não: ele só visita o que alguma página aponta, e não ataca.) Caça quem acha que scanner limpo quer dizer app limpo.

## Caso real

Claude Code, a própria ferramenta que ele usa, em 31 de março de 2026. Conte depois do marco `publicado-sem-querer`. A versão 2.1.88 do pacote `@anthropic-ai/claude-code` foi publicada no npm com um source map que não devia estar lá. O mapa apontava para um arquivo compactado com o código TypeScript original, e qualquer um podia baixar: cerca de 1.900 arquivos. Um pesquisador avisou em público, e em horas havia cópias no GitHub.

Não houve invasão. O build gerou o source map, e nada no processo de publicação conferia o que ia no pacote. A empresa chamou de erro humano de empacotamento e disse que não havia dado de cliente nem credencial. Note o que isso muda: o código encolhido já era público, dentro do pacote; o mapa entregou os nomes, os comentários e o que ainda não tinha sido lançado.

A lição serve ao site da confeitaria: o que vai a público é o que o seu build *gera*, não o que você pensa que ele gera. Confere-se com uma lista explícita do que entra (o `files` do `package.json`), com `npm pack --dry-run`, que mostra o pacote sem publicar, ou olhando a pasta de saída do build.

## Laboratório

**O que dá para fazer hoje.** Os passos 1 a 3 valem como estão: o vulnerable-node já está no kit (na caixa, `cd ~/oficina/kit && ./oficina subir vulnerable-node`). Os passos 4 a 6 usam o Balcão, que ainda não foi publicado. No lugar deles, ele revisa um projeto dele, em `localhost`, com o build de produção.

- **Conferir:** gere o build e olhe a pasta de saída e a pasta pública. Há arquivo `.map`, `.env`, cópia de segurança, rota de teste ou texto com formato de chave? Com o app no ar, o que respondem `/.env` e `/.git/HEAD`?
- **Corrigir:** tire do build o que não é do app, desligue a rota de teste e, se achou chave de verdade, troque a chave, não só o arquivo.
- **Como saber que ficou certo:** a mesma busca no build novo volta vazia, os dois endereços não entregam o arquivo, e o app funciona. Com o projeto rodando dentro da caixa, na porta 3000, os comandos do ZAP e do nuclei dos passos 4 e 5 também valem.

**Corrigir o que atacou.** Dois desafios de código do Juice Shop, para o que foi publicado sem querer: `./oficina subir juice-shop`, na pasta do kit. Abre direto, mesmo sem ter feito o ataque. A página é em inglês, e o aviso de cookies cobre o botão Submit: feche-o antes. As correções saem em ordem sorteada; leia o que muda, não o número.

- ***Confidential Document***, em `http://127.0.0.1:3080/#/coding-challenge/directoryListingChallenge` (na VM, `http://<IP-DA-VM>:3000` e o mesmo final). Antes, abra `/ftp` na loja e veja o que qualquer visitante lê. **Procure** (*Find It*) duas linhas: a que lista a pasta e a que entrega cada arquivo. **Escolha** (*Fix It*) a que tira a pasta inteira do ar. Uma das que enganam tira só a lista, e quem souber o nome do arquivo continua baixando; outra tira só os arquivos, e a lista segue contando o que existe.
- ***Exposed Metrics***, no mesmo endereço com `exposedMetricsChallenge`. **Procure** a rota `/metrics`, que conta o uso do sistema a quem perguntar. **Escolha** a que exige administrador. A que usa `denyAll()` fecha para todo mundo, até para quem precisa das métricas.
- **Entendeu se** ele diz por que as duas respostas são diferentes: a pasta não tinha motivo para estar no ar, e a métrica tem um uso, só que não é público. Depois ele aplica a pergunta a cada arquivo e rota que achou no próprio build: isto sai, ou isto fecha?

Ele traz para a sala: as telas de erro dos passos 1 a 3 e a lista do que achou no build, sem colar chave. Para treinar o olhar, há o lab gratuito [Source code disclosure via backup files](https://portswigger.net/web-security/information-disclosure/exploiting/lab-infoleak-via-backup-files), da PortSwigger, nível Apprentice (o mais fácil). O laboratório é opcional e não segura a aula.

Na oficina, só contra os alvos dela. Uns 60 minutos, fora da sala.

1. **Debug, no vulnerable-node.** Se ele corrigiu a busca e a ordenação na 6.1, as duas não dão mais erro, e está certo. Para ver os três erros, guarde a correção com `git stash push model/db.js`, que volta o arquivo ao original, e reconstrua com `docker compose build web && docker compose up -d web`. Depois do passo 3, `git stash pop` traz a correção de volta; reconstrua outra vez. Se a correção já está num commit, o `stash` não tem o que guardar: siga só com o produto, que basta para ver o debug ligar e desligar.

   Provoque os três erros do lab 09: busca com uma aspa, ordenação inválida (precisa de login) e produto com identificador que não é número. *Esperado, com o `model/db.js` original:* a mensagem do Postgres aparece nos três, e nos dois últimos vem junto o rastro da pilha (*stack trace*), com caminhos e nomes de biblioteca.
2. **Desligue, e olhe de novo.** Ponha `DEBUG_ERRORS: "0"` no `docker-compose.yml`, suba outra vez com `docker compose up -d web` e repita. Preveja antes. *Esperado:* a ordenação inválida volta a listar os pedidos, o rastro da pilha some, e **a mensagem do Postgres continua** na busca e no produto. Ache a razão no tratador de erro do `server.js`. Agora **apague** a variável em vez de pôr `"0"`, suba e repita: o debug voltou, porque o padrão do `config.js` é `"1"`.
3. **Corrija os dois:** padrão desligado no `config.js`; e, no tratador, mensagem genérica com um identificador na tela e o detalhe no log com o mesmo identificador. Reconstrua com `docker compose build web && docker compose up -d web`. *Esperado:* com a variável apagada, nenhum dos erros mostra Postgres, e `docker compose logs web` traz a linha com o identificador da tela.
4. **Balcão em modo de produção** (`./balcao subir --producao`). Rode o baseline do ZAP pela imagem oficial, com relatório em HTML. O Balcão roda direto na oficina, não num contêiner, e só escuta no `localhost` dela; o `--network host` faz a ferramenta enxergar esse `localhost`. Triagem: cada alerta vira real, ruído ou aceito, com motivo.

   ```bash
   docker run --rm --network host -v "$PWD:/zap/wrk/:rw" -t ghcr.io/zaproxy/zaproxy:stable \
     zap-baseline.py -t http://localhost:3000 -r zap.html
   ```

5. **O seu template.** Escreva um que ache `/.env` publicado: status 200 **e** uma linha `NOME=valor` no corpo. Parta do template do `.git`. *Esperado:* uma linha de achado, com o nome do template e o endereço. As linhas `[ERR] Could not read nuclei-ignore file` são normais com a opção `-duc`, que desliga a atualização. *Se o achado não vier:* teste a expressão com `(?m)` na frente, para o `^` valer no começo de cada linha, e confira o endereço com `curl`.

   ```bash
   docker run --rm --network host -v "$PWD:/t" projectdiscovery/nuclei -duc -t /t/env-exposto.yaml -u http://localhost:3000
   ```

6. **À mão.** Com o navegador do Burp e o DevTools, procure o que o build de produção entrega além do app: arquivo de configuração, mapa do código, rota de depuração, documentação de API. Corrija no código do Balcão e rode o passo 5 de novo. *Esperado:* nenhum achado.

Ele traz: as telas de erro antes e depois, o relatório triado, o template com as duas saídas e a lista do que achou à mão. Passa se o template acha o `.env` antes e não acha depois; o relatório do ZAP está triado com motivo; e ele lista o que achou à mão e o ZAP não, dizendo por que a ferramenta não tinha como achar. `./balcao conferir 6.6` confirma as correções de fora.

Sem o kit à mão, o exercício mais valioso é no projeto dele, e local: gerar o build, listar a pasta de saída e procurar nela formato de chave.

## Para fixar

No fim, ele deveria conseguir dizer, sem olhar:

- Quem serve arquivo não sabe o que é segredo. Eu olho o que o build gerou, não o que eu acho que ele gera.
- O source map é a legenda; se há segredo, ele já estava no bundle.
- Valor de exemplo é valor publicado. E configuração que falta tem de cair no lado seguro.
- O usuário recebe uma frase útil e um código; o detalhe fica no log, com o mesmo código.
- O scanner acha o que sabe procurar. No meu sistema, o que ele nunca acharia é ___.

Onde isso entra: antes de cada lançamento, ele gera o build, lista a pasta, pede `/.env` e `/.git/HEAD` ao próprio site, e provoca um erro de propósito para ver o que aparece.

Próxima: 6.7, Falhar fechado: exceções e estado parcial. Gancho: hoje o erro falou demais; amanhã ele faz pior, e deixa passar.
