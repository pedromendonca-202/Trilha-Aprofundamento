---
name: aula-12-1
description: Aula 12.1, Metodologia e reconhecimento. As fases de um teste com o WSTG como roteiro, o reconhecimento passivo e o ativo, o mapa de superfície que vira plano de teste e o scanner como apoio, com template nuclei próprio. Carregue apenas quando o estado indicar esta aula.
user-invocable: false
---

# Aula 12.1: Metodologia e reconhecimento

**Goal:** o aluno conduz um teste com método (escopo, reconhecimento, mapeamento, teste por categoria, prova mínima, relatório, reteste), sabe o que se descobre de um sistema sem tocar nele e o que se descobre tocando, monta o mapa de superfície de um alvo próprio antes do primeiro payload e usa scanner sabendo o que ele não vê.

Contexto para discorrer, do seu jeito: abra com um pedido. "Amanhã o seu sistema vai ao ar. Você tem uma tarde para procurar falhas nele. Qual é a primeira coisa que você faz?" Quase todo mundo responde com um ataque: testar SQL injection, colar um `<script>` num campo. Ele ataca desde a 2.1, mas até aqui a aula sempre dizia qual era a classe e em que parte do sistema. Sem esse bilhete, quem começa pelo ataque testa a tela que conhece e nunca fica sabendo da rota que esqueceu no ar.

Quem faz isso para viver começa perguntando o que existe. Esta aula é essa primeira metade do trabalho: as fases de um teste, o que se aprende do alvo sem encostar nele, o que se aprende encostando, como a lista do que existe vira um plano, e o que dá para deixar com um scanner. Nenhum payload hoje.

Fica para depois: executar o teste e provar (12.2), testar sem pista (12.3), relatório (12.4) e automatizar no deploy (15.1).

## Antes de começar

- **Escopo por escrito** (1.4): a lista do que se pode tocar, em que horário e o que é proibido. Sem ela, a mesma técnica muda de nome e vira crime. Tudo nesta aula é contra alvo próprio.
- **Superfície de ataque** (1.1): todo lugar em que o sistema aceita algo de fora. Hoje ele aprende a listar a dele em vez de lembrar dela.
- **Matriz de autorização** (5.1): a tabela de quem pode fazer o quê. Ela volta no marco `mapa`, lida por quem ataca.
- **O que o build publica** (6.6) e **inventário de API** (7.2): ele já procurou `.env`, `.git`, source map e rota antiga uma vez. A diferença de hoje é fazer isso com método e sem saber o que há para achar.
- **Template do nuclei** (6.6): o arquivo curto que diz "faça este pedido; se a resposta tiver esta cara, é um achado". Ele já escreveu um, para o `/.env`.

## Como explicar

### fases

**Comece por:** "dois amigos testaram o seu sistema por uma tarde. Um diz 'não achei nada'. O outro entrega uma lista do que testou, do que não testou e do que achou. Qual dos dois te ajudou?"

**A ideia:** método não é burocracia. Ele compra três coisas que o talento sozinho não dá:

- **Cobertura:** você sabe o que foi testado e, mais importante, o que não foi.
- **Reprodução:** outra pessoa segue os seus passos e chega ao mesmo lugar.
- **Parada:** você sabe quando o impacto está provado e é hora de parar.

As fases saem daí, e cada uma responde a uma pergunta e deixa algo no papel. Percorra uma por vez:

| Fase | A pergunta | O que fica no papel |
|---|---|---|
| 1. Escopo | O que eu posso tocar, e até quando? | alvos, janela, proibições, contato |
| 2. Reconhecimento | O que existe? | lista de endereços, rotas, arquivos |
| 3. Mapeamento | Quem usa o quê, e onde está o valor? | o mapa de superfície |
| 4. Teste por categoria | Onde a regra não vale? | passou, falhou, não se aplica, não testado |
| 5. Prova mínima | Como mostro sem estragar? | a requisição e a resposta |
| 6. Relatório | Quem corrige entende? | passos, impacto, correção |
| 7. Reteste | A correção funcionou? | o mesmo ataque, agora barrado |

O escopo vem primeiro por um motivo prático: ele decide quais resultados da fase 2 você pode usar. O reconhecimento quase sempre acha coisa a mais, como o servidor de um fornecedor, e quem não escreveu o limite antes passa dele sem notar.

**Mostre:** o roteiro que a trilha usa é o **WSTG**, o guia de teste web da OWASP. Ele quebra o trabalho em casos, e cada caso tem um identificador:

```
WSTG-INFO-05
 │    │    └── o quinto caso da categoria
 │    └─────── a categoria: Information Gathering, coleta de informação
 └──────────── o guia

No relatório:  "WSTG-INFO-05: falhou. O source map do painel está público."
               "WSTG-ATHZ-04: não testado. Faltou uma segunda conta."
```

O identificador economiza discussão: quem lê sabe exatamente qual teste foi feito e onde está a explicação dele.

**Onde confunde:** tratar o WSTG como receita, do primeiro ao último caso. Ele é a lista de conferência do piloto: garante que nada foi esquecido, não diz por onde começar. A ordem que rende é assunto da 12.2. E as fases não são uma via de mão única: achou um subdomínio novo na fase 4, volta para a 2.

**Se ele travar:** uma vistoria de imóvel. Antes de testar torneira, o vistoriador confere o endereço no contrato (escopo), anda pela casa inteira (reconhecimento) e faz a planta com os cômodos (mapa). Quem começa pela torneira da cozinha não descobre que existe um porão.

**Para ir mais fundo:** a versão estável é a 4.2; a página do projeto diz que a 5.0 está em desenvolvimento. O capítulo 4 tem 12 categorias, de 4.1 a 4.12: coleta de informação (INFO), configuração (CONF), identidade (IDNT), autenticação (ATHN), autorização (ATHZ), sessão (SESS), validação de entrada (INPV), tratamento de erro (ERRH), criptografia (CRYP), lógica de negócio (BUSL), cliente (CLNT) e API (APIT). O capítulo 5 trata do relatório.

### recon-passivo

**Comece por:** a pergunta de previsão do marco, antes de qualquer explicação: o `admin-staging` com certificado próprio e sem link em lugar nenhum. Quem fica sabendo que ele existe?

**A ideia:** o seu sistema deixa rastro em lugares que não são seus. **Reconhecimento passivo** é ler esse rastro: você pergunta a terceiros, e o alvo não recebe nenhuma requisição. Não há o que aparecer no log do dono, porque ninguém bateu na porta dele.

Quatro lugares rendem quase tudo:

1. **Os registros de certificado.** Todo certificado que o navegador aceita vai para um registro público, os logs de Certificate Transparency (3.2). Criou um subdomínio com certificado próprio, o nome dele está publicado no mesmo dia. É a resposta da previsão: todo mundo fica sabendo.
2. **Quem já juntou tudo.** O `subfinder` consulta várias dessas fontes e devolve uma lista só de subdomínios.
3. **A memória da web.** A Wayback Machine guarda cópias antigas do site, com rotas e arquivos JavaScript que hoje ninguém linka, mas que talvez ainda respondam.
4. **O GitHub do alvo.** Código, arquivos de automação e, no histórico, o segredo que alguém apagou num commit seguinte (8.1).

Um degrau acima está o que você lê **visitando o site como qualquer pessoa**. Já há tráfego, mas ele é igual ao de um visitante. O que o site entrega a todos:

- **o JavaScript da página**, que traz os endereços das rotas, a URL do Supabase e a chave publicável (que identifica o projeto e não é segredo, 5.2);
- **o source map**, quando alguém o publicou: a última linha do arquivo JavaScript diz onde ele está, e ele devolve o código original (6.6);
- **`/robots.txt`**, em que o dono pede aos robôs que não visitem certas páginas e, com isso, lista o que preferia esconder;
- **`/.well-known/`**, uma pasta de endereços combinados, como o `security.txt` e a configuração de login (4.3).

**Mostre:** o que se sabe da Padaria Aurora, fictícia, sem um único ataque:

```
Sem tocar no alvo
  crt.sh, busca por %.padaria-aurora.example
     padaria-aurora.example
     www.padaria-aurora.example
     admin-staging.padaria-aurora.example        ← ninguém linkou; o certificado contou

Visitando como qualquer pessoa
  GET /robots.txt        Disallow: /painel-interno            ← o dono apontou
  GET /assets/app.js     fetch("/api/pedidos")                ← rota
                         fetch("/api/admin/exportar")         ← rota de admin, no JS de todos
                         //# sourceMappingURL=app.js.map      ← o código original
```

Pergunte o que ele faria primeiro com essa lista. Cada linha já é uma pergunta de teste: o painel interno pede login? A exportação confere o papel no servidor?

**Onde confunde:** achar que "ninguém sabe o endereço" protege alguma coisa. O endereço é público no dia em que nasce; quem protege é a checagem de acesso. E achar que passivo quer dizer "liberado com qualquer um": nesta trilha, só sobre o domínio dele. Sobre o domínio de um cliente, só com a autorização por escrito da 1.4 na mão, e nunca neste laboratório.

**Se ele travar:** imagine descobrir tudo sobre uma casa sem passar na rua dela: o registro no cartório, a foto antiga no jornal, o anúncio de quando foi alugada. Depois, passar na calçada e olhar a fachada, como todo mundo. Só então tocar a campainha, que é o próximo marco.

**Para ir mais fundo:** o certificado curinga (`*.dominio`) esconde os nomes do registro, porque o log guarda só o asterisco; isso atrasa a descoberta e não protege nada. No `crt.sh`, o `%` quer dizer "qualquer coisa": `%.dominio` lista os subdomínios, e o serviço costuma ser lento. O `subfinder` roda sem cadastro, mas algumas fontes pedem chave de API. No Next.js, o source map do navegador vem desligado em produção; é a opção `productionBrowserSourceMaps` que alguém liga para caçar um erro e esquece.

### recon-ativo

**Comece por:** "você tem a lista do que o site aponta. Como acha o que o site **não** aponta?"

**A ideia:** agora você toca o alvo, e há dois jeitos de procurar. Um não substitui o outro.

**Crawling** é seguir caminhos. Um robô abre a página inicial, segue cada link, lê cada arquivo e anota os endereços que encontra. É um visitante com paciência infinita. O limite está na definição: ele só acha aquilo para o que alguma coisa aponta.

**Fuzzing** é adivinhar em massa. Você pega uma lista de milhares de nomes que costumam existir (`.env`, `backup`, `openapi.json`), pede um por um e vê quais respondem. É assim que se acha o esquecido, porque o esquecido não tem link. O limite também está na definição: só acha o que está na lista.

**Mostre:** uma loja de teste, feita para esta aula, com rota, pasta e documentação esquecidas de propósito. As duas ferramentas contra ela:

```bash
$ katana -u http://loja:3000 -silent                      # crawler, só links e arquivos
http://loja:3000
http://loja:3000/produtos
http://loja:3000/assets/app.js

$ katana -u http://loja:3000 -jc -kf robotstxt -duf -silent    # -jc lê o JavaScript; -kf, o robots.txt
  ... as três de cima, e mais:
http://loja:3000/painel-interno                           ← estava no robots.txt
http://loja:3000/api/pedidos                              ← estava dentro do app.js
http://loja:3000/api/admin/exportar                       ← também

$ ffuf -u http://loja:3000/FUZZ -w common.txt             # troca FUZZ por cada linha da lista
.git/HEAD      [Status: 200, Size: 21, ...]
.git/config    [Status: 200, Size: 36, ...]
robots.txt     [Status: 200, Size: 40, ...]
```

Pare no `-duf`. Sem ele, o katana mostra só **uma** das duas rotas `/api`, e a cada rodada pode ser outra. Ele leu as duas no arquivo, mas, por padrão, esconde endereço com resposta repetida. As duas pedem login, então respondem ao anônimo o mesmo "faça login", e a segunda é tratada como cópia da primeira. Num sistema com quarenta rotas fechadas, some quase tudo, sem aviso. O `-duf` desliga esse filtro.

Agora conte o que cada um perdeu. O crawler não viu o `.git`, porque nada aponta para ele. O `ffuf` não viu `/painel-interno`, que não está na lista. E nenhum dos dois achou o `/openapi.json`, a documentação esquecida: ninguém aponta para ela, e esse nome não está na `common.txt`. Está em outra lista, que entra no laboratório.

E há o que nenhuma das duas saídas conta. Abra o `app.js`:

```js
fetch("/api/pedidos")
fetch("/api/admin/exportar", {
  method: "POST",
  body: JSON.stringify({ lojaId, formato: "csv" }),
})
//# sourceMappingURL=app.js.map
```

O katana deu o endereço. O arquivo diz que a exportação é um `POST`, que o navegador manda o `lojaId` (e se eu mandar o de outra loja?) e onde está o código original. Ferramenta junta volume; a leitura continua sendo sua.

Agora a armadilha. Faça a pergunta de aplicação do marco (a das 4 mil palavras) **antes** de mostrar o que segue.

Muitos sites modernos respondem a qualquer endereço com a mesma página e status 200, e deixam o JavaScript decidir o que desenhar. Para o `ffuf`, isso é um "achei" para cada palavra. Contra uma versão da loja que faz isso:

```bash
$ ffuf -u http://loja:3001/FUZZ -w quickhits.txt          # 2.571 palavras, 2.571 "achados"
.AppleDesktop   [Status: 200, Size: 131, Words: 6, Lines: 1]
.bash_profile   [Status: 200, Size: 131, Words: 6, Lines: 1]    ← tudo do mesmo tamanho
...

$ ffuf -u http://loja:3001/FUZZ -w quickhits.txt -fs 131  # esconda a resposta-padrão
.git/HEAD       [Status: 200, Size: 21, Words: 2, Lines: 2]
.git/config     [Status: 200, Size: 36, Words: 3, Lines: 3]
```

Isso se chama **calibrar**: descobrir como é a resposta de "não existe" naquele site e escondê-la. O `-fs` filtra por tamanho; o `-ac` manda a ferramenta calibrar sozinha.

**Onde confunde:** ler o status como a resposta. 200 quer dizer "o servidor respondeu", não "a rota existe". E 401 ou 403 **pode** ser algo fechado, ou só a resposta-padrão do site: um app que nega por padrão responde isso para qualquer caminho, exista ou não. Compare com a de um endereço inventado: se for igual, não diz nada. O que conta é a resposta que destoa das outras.

**Se ele travar:** crawling é andar pela loja abrindo as portas que têm placa. Fuzzing é ter o molho com as quatro mil chaves mais comuns e testar uma por uma na parede. Se toda chave "abre", o problema é a parede: ela diz sim para tudo.

**Para ir mais fundo:**
- O spider do ZAP faz o papel do crawler. O `httpx` serve antes de tudo isso: recebe a lista de subdomínios e diz quais respondem, com status, título e tecnologia.
- As listas são do SecLists, em `Discovery/Web-Content/`: `quickhits.txt` (curta, já traz `.env` e `.git/config`), `common.txt` e `api/api-endpoints.txt` (traz `openapi.json` e variações de Swagger).
- A calibração automática ajuda e não resolve tudo. Num Juice Shop, o `-ac` derruba a lista de 2.570 para 11, e a maioria dos 11 ainda é ruído: qualquer nome começado por `api` ou `rest` devolve erro 500 ali, exista ou não.
- Parâmetro também se adivinha: ponha o `FUZZ` no nome, como em `ffuf -u 'http://loja:3000/produtos?FUZZ=1' -w burp-parameter-names.txt -ac` (lista da mesma pasta do SecLists). Quando a página muda de tamanho, aquele nome é lido pelo servidor. É assim que aparece um `debug` esquecido.
- Achados típicos no stack dele: `/.git/`, que permite remontar o repositório; `/.env`; documentação Swagger ou OpenAPI esquecida; rota de debug; preview com dado real (6.6 e 7.2).

### mapa

**Comece por:** "você tem quarenta endereços numa lista. Qual você testa primeiro?" Com a lista crua, não dá para responder, e é disso que o marco trata.

**A ideia:** lista diz o que existe; **mapa** diz o que importa. Para cada entrada, você responde quatro perguntas, e as respostas viram o plano de teste:

1. **Quem deveria poder?** Os papéis: anônimo, cliente, atendente, dono, admin.
2. **O que eu controlo no pedido?** Os parâmetros. Dois merecem marca: todo identificador (posso trocar pelo de outro?) e todo campo que o servidor deveria calcular sozinho, como preço, papel ou dono.
3. **Aqui corre valor?** Checkout, crédito de IA, cupom, troca de plano.
4. **Onde a autorização é decidida?** No `proxy.ts` do Next (antes, `middleware`), na camada de acesso a dados, na policy do banco (5.1). Se a resposta for "não sei", o teste já está escolhido.

É a matriz da 5.1 lida do outro lado. Lá, cada célula era uma regra a garantir; aqui, cada célula é uma regra a tentar quebrar.

**Mostre:** três linhas do mapa de um sistema de agenda para clínica veterinária, fictício:

| Entrada | Quem deveria | O que eu controlo | Valor | Quem decide | Teste que sai daqui |
|---|---|---|---|---|---|
| `GET /api/consultas/:id` | o tutor do animal | `id` | prontuário | camada de dados | conta A pede a consulta da conta B |
| Server Action `agendar()` | cliente logado | `horario`, `valor` | pagamento | ? | mando `valor: 1` |
| tabela `animais`, direto no PostgREST | o tutor do animal | filtro e colunas | dado pessoal | policy do banco | conta A lista a tabela sem filtro |

Peça que ele diga qual testaria primeiro e por quê. A segunda linha tem dinheiro e um "?", o que é um bom motivo.

**Onde confunde:** mapear as telas. O que se mapeia são as entradas, e várias não têm tela: Server Action, tabela e função expostas pela API do Supabase, bucket, canal de Realtime, webhook. Se o mapa tem só o que aparece no menu, ele está pela metade.

**Se ele travar:** volte a uma rota só do sistema dele e preencha as colunas juntos, em voz alta. Onde ele hesitar é o que ele não sabe do próprio sistema.

**Para ir mais fundo:** o caso WSTG-INFO-06 é a versão do guia para isso: percorrer o app com o Burp ligado, anotando cada método, parâmetro e cabeçalho fora do comum. No sistema dele, o mapa é o inventário da 7.2 com duas colunas a mais, valor e quem decide.

### scanner-apoio

**Comece por:** a pergunta de conceito do marco: o nuclei rodou com todos os templates da comunidade e não achou nada no sistema de uma clínica. O que isso permite dizer?

**A ideia:** o scanner compara respostas com uma lista do que ele já conhece. No **nuclei**, essa lista são os **templates** da 6.6. Por isso ele é ótimo no que se repete no mundo inteiro: versão com falha conhecida, painel de administração exposto, arquivo publicado por engano.

O que ele não conhece é o **seu** negócio. Para o nuclei e para o ZAP, "pedido 42, status 200" é um pedido que funcionou. Só quem sabe que o 42 é da loja B, e que quem pediu foi a loja A, vê a falha. É por isso que autorização e lógica não saem de scanner, e o relatório limpo permite dizer uma coisa só: nada do que estava naquela lista apareceu.

Onde o scanner brilha é no caminho contrário. Você achou um problema à mão; escreva um template para ele. Dali em diante, a cada publicação, uma máquina confere se ele voltou.

**Mostre:** um template inteiro, para documentação de API aberta sem login. O formato é o da 6.6; o que é novo hoje vem depois dele, nas duas rodadas:

```yaml
id: openapi-publico

info:
  name: Documentacao OpenAPI aberta sem login
  author: aluno
  severity: low

http:
  - method: GET
    path:
      - "{{BaseURL}}/openapi.json"

    matchers-condition: and      # as duas condições, juntas
    matchers:
      - type: status
        status:
          - 200
      - type: word
        part: body
        words:
          - '"openapi"'
          - '"paths"'
        condition: and           # as duas palavras, juntas
```

```bash
$ nuclei -t openapi-publico.yaml -u http://loja:3001      # com a exposição
[openapi-publico] [http] [low] http://loja:3001/openapi.json

$ nuclei -t openapi-publico.yaml -u http://loja:3003      # depois de corrigir
[INF] Scan completed in 45.620407ms. No results found.
```

Primeiro, peça que ele lembre por que são duas condições: o que acontece se o template olhar só o status, nessa loja que responde 200 para tudo? Ele dispara sempre, inclusive depois da correção. É a armadilha do marco anterior, agora dentro do scanner.

O segundo `and`, o de dentro, vale para as palavras. Sem ele, basta **uma** das duas aparecer, e uma página qualquer que tivesse `"paths"` no corpo já seria achado.

Agora olhe as duas rodadas. Um template só está pronto quando você viu **os dois** lados: dispara no vulnerável e se cala no corrigido. Se nunca disparou, pode estar com o endereço errado. Se nunca calou, não testa nada.

**Onde confunde:** dois enganos opostos. "Scanner limpo, app seguro" já foi respondido. O outro é desprezar o scanner: ele não substitui você, mas libera a sua tarde para o que só você vê.

**Se ele travar:** o detector de fumaça. Ele é excelente em fumaça e não sabe se a pessoa que entrou na sala tem a chave ou arrombou a porta.

**Para ir mais fundo:** o ZAP passeia pelo app e acha configuração e parte das injeções; o full scan dele ataca de verdade, e a 12.2 trata disso. Os templates da comunidade do nuclei também fazem mais do que olhar em alguns casos: só contra o que é seu. O template próprio entra no pipeline da 15.1.

## Marcos

`node .claude/scripts/trilha.js milestone 12.1 <id>`:

- `fases`: ele diz as sete fases, por que o escopo vem antes de tudo e para que servem o WSTG e os IDs no relatório.
- `recon-passivo`: ele sabe o que se descobre sem tocar o alvo (registros de certificado, subfinder, arquivo da web, GitHub) e o que já é tráfego com cara de visita (JS, source map, `robots.txt`, `/.well-known/`). *Previsão, antes:* você cria `admin-staging.minhaloja.com.br` com certificado próprio do Let's Encrypt e não linka de lugar nenhum; quem fica sabendo que ele existe? Caça quem acha que subdomínio sem link é segredo.
- `recon-ativo`: ele usa crawling e fuzzing, sabe por que um não substitui o outro e calibra o ruído. *Aplicação:* o ffuf devolve 200 para todas as 4 mil palavras da lista no site de um estúdio de tatuagem; o que aconteceu, e o que você faz? Caça quem lê 200 como rota achada.
- `mapa`: ele monta papéis, pontos de entrada, parâmetros, dinheiro e decisões de autorização num mapa que vira plano de teste.
- `scanner-apoio`: ele sabe o que nuclei e ZAP acham, o que nunca acham, e como se escreve um template próprio. *Conceito:* o nuclei rodou com todos os templates da comunidade e não achou nada no SaaS de uma clínica; o que isso permite dizer? Caça quem lê scanner limpo como app seguro.

## Caso real

Opcional, para depois do `recon-ativo`. É o relatório 2383486 do HackerOne, divulgado em março de 2024, sobre um projeto de infográficos da Mozilla Foundation.

Os arquivos ficavam num bucket, um depósito de arquivos na nuvem. A listagem estava fechada: pedir o índice não mostrava nada. Mas uma extensão de navegador, a DotGit, avisou ao pesquisador que o endereço `/.git` respondia. Ele rodou uma ferramenta, a GitDump, e baixou a pasta inteira.

Pergunte como se baixa uma pasta sem poder listar o que há nela. A resposta é a lição técnica: o Git guarda nomes previsíveis. O arquivo `HEAD` sempre existe e diz qual é o ramo; o ramo aponta para um commit; o commit aponta para os próximos arquivos. Puxa-se o fio até o fim. Fechar a listagem esconde o índice, não os arquivos. E a causa é banal: quem publica a pasta inteira do projeto publica o `.git` junto.

O caso foi resolvido e classificado como severidade **baixa**, e o próprio relatório aponta para o repositório público do projeto no GitHub. Daí a segunda lição: exposição não é impacto. Quanto vale um `.git` aberto depende do que o histórico contém; a 12.4 volta a essa conta. Não diga que vazou segredo: o relatório não diz.

## Laboratório

**O que dá para fazer hoje.** As duas cópias do Balcão (passo 3) e as ferramentas novas (katana, ffuf, httpx, subfinder e o SecLists) ainda não foram publicadas no kit. Valem hoje o passo 1 e o passo 2 pelo [crt.sh](https://crt.sh/), no navegador. No lugar dos passos 3 a 6, o mapa de um projeto dele, com o build de produção, rodando dentro da caixa na porta 3000:

- **Conferir:** liste as rotas que o build mostra, as que aparecem no JavaScript servido e as que respondem sem estar em tela nenhuma. Cada uma deveria existir?
- **Corrigir:** remova ou feche a que sobra e escreva um template do nuclei para ela (o comando com Docker está no passo 5 do laboratório da 6.6).
- **Como saber que ficou certo:** o template dispara antes da correção e se cala depois.

**Corrigir o que atacou.** Achar a rota esquecida é metade; a outra é propor a correção que a fecha de verdade. O desafio de código *Access Log*, do Juice Shop, treina isso com o registro de acessos da loja, publicado em `/support/logs`.

- **Abra.** Depois de `cd ~/oficina/kit && ./oficina subir juice-shop`, abra `http://127.0.0.1:3080/#/coding-challenge/accessLogDisclosureChallenge` (na VM, `http://<IP-DA-VM>:3000` e o mesmo final). Abre direto, mesmo sem ter feito o ataque. A página é em inglês, e o aviso de cookies cobre o botão Submit: feche-o antes. As correções saem em ordem sorteada; leia o que muda, não o número.
- **Procure** (*Find It*) as duas linhas que publicam o log: a que lista a pasta e a que entrega cada arquivo.
- **Escolha** (*Fix It*) a que tira as duas. Uma das que enganam só esconde os detalhes da lista. Outra tira a lista e deixa os arquivos: para quem só navega, sumiu; para quem usa fuzzing e conhece o formato do nome, continua lá. A terceira faz o contrário.
- **Entendeu se** ele diz como provaria a correção, no reteste, com um pedido para a pasta e outro para um arquivo que existia, e por que conferir só a pasta deixaria passar uma correção pela metade.

Ele traz para a sala: o escopo, o `mapa-superficie.md` e as duas saídas do nuclei. Sem projeto, ele faz o mapa do Juice Shop (`./oficina subir juice-shop`, na pasta do kit), só com o navegador e o Burp, e o lab gratuito [Source code disclosure via backup files](https://portswigger.net/web-security/information-disclosure/exploiting/lab-infoleak-via-backup-files), da PortSwigger, nível Apprentice (o mais fácil). O laboratório é opcional e não segura a aula.

Na oficina, em outra janela, só contra alvo local. Uns 90 minutos, fora do relógio da aula. Ferramentas novas: katana, ffuf, httpx, nuclei e subfinder, nas versões que o kit fixa, e o SecLists em `~/alvos/SecLists`.

1. **Escopo.** Escreva `~/oficina/evidencias/escopo-12-1.md`: os alvos (as duas cópias do Balcão e o Juice Shop; o domínio dele só para o passivo), a janela e o que é proibido. *Esperado:* cinco linhas. Se algum alvo não é dele nem da oficina, pare aqui.
2. **Passivo, só no domínio dele** (se tiver um): busque `%.<o-dominio>` no crt.sh e rode `subfinder -d <o-dominio>`. *Esperado:* ao menos o domínio principal. Marque cada nome com "deveria existir" ou "tinha esquecido". *Se vier só `*.`:* o certificado é curinga. *Se o crt.sh demorar ou der erro:* tente de novo mais tarde.
3. **Alvos.** `./balcao recon subir` sobe, em modo de produção, o Balcão como veio (sem as correções que ele já fez) e o Balcão com todas as correções; `./balcao recon url` mostra os dois endereços. O Balcão traz exposições do tipo das da 6.6. Quantas e quais, ele descobre; não conte.
4. **Ativo**, contra a cópia como veio:

   ```bash
   ALVO=http://...                                        # o endereço "vulneravel" do passo 3
   L=~/alvos/SecLists/Discovery/Web-Content
   httpx -u $ALVO,http://... -sc -title -td                # os dois endereços do passo 3
   katana -u $ALVO -jc -kf robotstxt -duf -silent
   curl -s -o /dev/null -w '%{http_code} %{size_download}\n' $ALVO/nao-existe-mesmo
   ffuf -u $ALVO/FUZZ -w $L/quickhits.txt -t 10 -ac
   ffuf -u $ALVO/FUZZ -w $L/common.txt -t 10 -ac
   ffuf -u $ALVO/FUZZ -w $L/api/api-endpoints.txt -t 10 -ac
   ```

   *Esperado:* o `httpx` mostra uma linha por cópia, com status, título e, se reconhecer, a tecnologia; se faltar uma, ela não subiu. O `katana` lista também as rotas que pedem login. O `curl` diz como é a resposta de "não existe" ali, com status e tamanho; as três listas devolvem poucas linhas. *Se devolverem centenas:* a calibração não pegou; troque `-ac` por `-fs` com o tamanho que o `curl` mostrou. *Se vierem respostas com `Size: 0` e vários segundos de duração:* o alvo está sufocado, não é achado; baixe para `-t 5`. Depois abra o JavaScript servido e leia; procure o source map.
5. **Mapa.** `~/oficina/evidencias/mapa-superficie.md`, com as colunas da aula e, para cada exposição, a requisição que prova. *Esperado:* ao menos uma entrada que não aparece em tela nenhuma.
6. **Templates.** Dois, em `~/oficina/evidencias/templates-12-1/`, para exposições que ele achou (o `.env`, que já fez na 6.6, não conta). Parta do exemplo da aula. *Esperado:* cada um dispara na cópia vulnerável e se cala na corrigida. *Se dispara nas duas:* ele está olhando só o status; acrescente uma palavra do corpo.
7. **Juice Shop.** Crawl e fuzzing com `common.txt`, e a comparação: o que só o fuzzing achou? *Esperado:* `/ftp` e `/robots.txt` entre os achados, e várias linhas com erro 500 que são ruído. O app é pesado; use `-t 5`.

Passa se `./balcao verificar 12.1` confirma que o mapa lista todas as exposições plantadas e que os dois templates disparam na cópia vulnerável e não na corrigida, e se o passivo ficou só no domínio dele. Ele mostra o mapa e a saída do nuclei.

Sem o Balcão à mão, os passos 4 a 6 valem com um projeto dele, rodando na máquina dele com o build de produção, e o passo 7 com o Juice Shop. É o uso que mais interessa: o mapa do próprio sistema.

## Para fixar

No fim, ele deveria conseguir dizer, sem olhar:

- Antes de atacar, eu pergunto o que existe; antes disso, o que eu posso tocar.
- Endereço sem link não é segredo: o registro de certificados, o JavaScript e o `robots.txt` contam.
- Crawler acha o que tem link ou está escrito no JavaScript; fuzzing acha o que está na lista; método, campos e source map, eu acho lendo.
- Status sozinho não prova nada: comparo com a resposta de um endereço inventado.
- O mapa diz quem deveria, o que eu controlo, onde há valor e quem decide. O "não sei" é o primeiro teste.
- Scanner limpo quer dizer que nada daquela lista apareceu. No meu sistema, o que ele nunca veria é ___.

Onde isso entra: antes de cada lançamento, ele faz o reconhecimento do próprio sistema (subdomínios, source map, `/.git`, `/.env`, rota de debug, documentação de API) e guarda cada achado como template.

Próxima: 12.2, Teste guiado, exploração com prova mínima e o agente como assistente. Gancho: hoje o mapa; na próxima, duas horas de teste com tempo marcado, e um agente de código ajudando sob uma regra: achado dele só entra se ele reproduzir à mão.
