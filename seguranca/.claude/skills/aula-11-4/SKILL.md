---
name: aula-11-4
description: Aula 11.4, A borda. O que Vercel e Cloudflare fazem contra DDoS, bots e ataques conhecidos, o que nenhum WAF vê, o cache que entrega a resposta de um a outro, o que acontece quando duas camadas leem a mesma requisição de jeitos diferentes e o atalho até a origem. Carregue apenas quando o estado indicar esta aula.
user-invocable: false
---

# Aula 11.4: Borda: WAF, DDoS, bots, cache e o caminho até a origem

**Goal:** o aluno sabe o que a borda absorve e o que sobra para o app, liga WAF e rate limit em modo log antes de bloquear, mede falso positivo em vez de adivinhar, impede o cache de servir a resposta de uma pessoa a outra, só acredita no IP que a própria borda escreveu, e fecha o caminho que chega à origem sem passar por ela.

Contexto para discorrer, do seu jeito: abra com uma cena. Um cliente pergunta se o sistema é seguro, e alguém da reunião responde: "é, tem Cloudflare na frente". Todo mundo relaxa. O que essa frase garante? A aula inteira é a resposta, e ela é "bastante coisa, mas não o que vocês estão pensando".

Entre o navegador e o seu código existe uma camada de máquinas de outra empresa, que recebe tudo primeiro: a **borda**. Ela sabe a forma e o volume do que chega. Não sabe de quem é o pedido 4312, nem quem pode vê-lo. O fio dos marcos sai daí: o que ela segura (volume), o que ela reconhece (texto com cara de ataque), o que ela guarda (cache), o que ela escreve no pedido antes de repassar (o IP do cliente) e, por fim, o caminho que passa ao lado dela.

Fica para depois: domínio, DNS e email (11.5) e achar a origem pelo lado de quem ataca (12.1). Se o tempo apertar, o request smuggling vira a frase e o diagrama; o IP do cliente não sai.

## Antes de começar

- **CDN e cache:** a borda guarda cópias de respostas perto do visitante. Se a cópia serve, o seu servidor nem é chamado. As regras do cache HTTP são da Infraestrutura 2.7; aqui basta isso.
- **Rate limit** (7.3): teto de pedidos por tempo, contado por alguma identidade (IP, conta, rota).
- **IDOR** (5.1): trocar o número na URL e receber o dado de outra pessoa, porque o servidor não confere o dono.
- **Porta aberta e firewall** (11.2): o que escuta num IP público é encontrado por robô, mesmo sem ninguém divulgar.

## Como explicar

### ddos-camadas

**Comece por:** duas formas de atrapalhar uma padaria. Mil pessoas lotam a calçada e ninguém entra. Ou uma pessoa só entra e encomenda, de minuto em minuto, um bolo de casamento que nunca vai buscar. A borda resolve a primeira. E a segunda?

**A ideia:** negar serviço é fazer o sistema parar de atender, e há dois jeitos.

O primeiro é **volume**: milhares de máquinas mandam tráfego até encher a conexão. Quem ganha é quem tem mais cano, e a borda tem muito mais que você. Ela absorve o tráfego espalhado pelo mundo, e na Vercel isso é automático em todo plano.

O segundo é a **rota cara**. Poucos pedidos, com cara de visita normal, todos para o endereço que dá mais trabalho: uma busca sem índice, um relatório em PDF, uma rota que chama um LLM. A palavra é *assimetria*: custa quase nada pedir e custa muito responder. Para a borda, é só alguém usando o site.

Antigamente o site caía. Num provedor que cria máquina conforme a demanda, ele não cai: a **conta** sobe (é a *denial of wallet* da 9.9).

**Mostre:** faça a multiplicação com ele. O preço é inventado, para a conta ficar fácil.

```
rota                    custo por pedido    2 pedidos por segundo, um dia inteiro
/                       ~ zero (cache)      172.800 × 0         = nada
/api/resumir (LLM)      US$ 0,01            172.800 × US$ 0,01  = US$ 1.728
```

Dois pedidos por segundo não é ataque de volume para ninguém. Agora peça as três rotas mais caras do sistema dele e, ao lado de cada uma, o que a segura. Três travas se completam: limite por IP na borda, que corta o robô barato antes de ele custar; limite por usuário e por gasto no app, que é quem sabe quem é quem (7.3); e teto de gasto na conta do provedor, para o dia em que as outras duas falharem.

**Onde confunde:** "a Vercel tem proteção contra DDoS em todo plano, então estou coberto". Está contra volume, e contra padrão estranho. Dois pedidos por segundo não são nem um nem outro. E o modelo de responsabilidade dela (11.1) diz que o custo do tráfego malicioso é do cliente.

**Se ele travar:** volte à encomenda de bolo. Reforçar a porta não ajuda, porque a pessoa entra como cliente. O que ajuda é uma regra do balcão: uma encomenda por pessoa, com sinal pago.

**Para ir mais fundo:**
- Os nomes do mercado: volume é L3/L4 (rede e transporte), rota cara é L7 (aplicação).
- Bots: bloquear pelo cabeçalho `User-Agent` só pega o honesto, que diz quem é. O BotID desafia o navegador e dá o veredito no servidor, com `checkBotId()` (7.3). Instalar só o lado do navegador não protege nada.
- No rate limit da Vercel, o contador é por região: quem chega por várias regiões passa do número que você escreveu. O Cloudflare também avisa que o dele não é exato. É trava de abuso, não contabilidade.

### waf-e-camada

**Comece por:** mostre dois pedidos e pergunte qual é o ataque. O segundo parece mais inocente, e é ele que leva os dados embora.

**A ideia:** **WAF** (*web application firewall*) é um filtro que lê o texto de cada requisição e compara com padrões de ataques conhecidos. Viu `<script>` num campo de busca, soma pontos; passou do limite, devolve 403. Ele reconhece **forma**. Não sabe o que o seu sistema deveria fazer.

**Mostre:**

```http
GET /busca?q=<script>alert(1)</script>       ← tem cara de ataque: o WAF barra

GET /api/pedidos/4313                        ← requisição perfeita. O pedido é de outra pessoa.
Cookie: sessao=<a sua, válida>                  Para o WAF, é um cliente usando o site
```

No segundo, o defeito não está no texto, está na falta de uma pergunta no seu código: *este pedido é seu?*. Nenhum padrão conserta isso.

Agora o custo. Regra mais desconfiada pega mais ataque e barra mais cliente. O conjunto aberto mais usado, o **OWASP CRS**, tem um botão para isso, o *nível de paranoia*, de 1 a 4. Medimos na frente de uma loja de teste (CRS 4.31, dezembro de 2026):

| Requisição | nível 1 | nível 2 | nível 3 | nível 4 |
|---|---|---|---|---|
| injeção de SQL no login; XSS na busca | barra | barra | barra | barra |
| busca por "suco de maçã" | passa | passa | **barra** | **barra** |
| login legítimo | passa | passa | passa | **barra** |
| a cesta de compras de outro cliente | **passa** | **passa** | **passa** | **passa** |

Deixe ele achar as duas linhas que importam. A última passa em todos: é o IDOR. E "maçã" cai no nível 3 por causa do acento: ali o conjunto só aceita os caracteres do inglês. Num site brasileiro, é quase todo formulário.

Por isso a ordem é fixa: regra nova entra em modo **log**, que anota o que *barraria* e deixa passar. Alguns dias de tráfego real mostram onde ela erra; você abre uma exceção estreita (esta regra, nesta rota, neste campo) e só então manda bloquear.

**Onde confunde:** "achamos a falha, põe uma regra no WAF e resolve". A regra compra horas até a correção, e isso vale muito. Mas a falha continua no código, e o mesmo ataque escrito de outro jeito passa. Um lembrete para quem usa Supabase: se o navegador fala direto com `*.supabase.co`, o pedido nem passa pelo firewall da Vercel. Ali quem segura é o RLS (5.2).

**Se ele travar:** o detector de metal do aeroporto. Apita para faca e para cinto. Se você aumenta a sensibilidade, apita para obturação. E nunca vai apitar para quem embarca com o bilhete de outra pessoa.

**Para ir mais fundo:**
- O CRS soma pontos por regra que casa e bloqueia a partir de 5. O conjunto deixa *detectar* num nível e *bloquear* em outro: dá para bloquear no 1 e ler no log o que o 3 barraria.
- Já no nível 1 ele recusa todo `PUT`, porque o padrão só aceita GET, HEAD, POST e OPTIONS. É o primeiro ajuste de quem tem API REST.
- Além de autorização e lógica (7.6), o WAF não vê o que vem depois do pedaço do corpo que ele lê.
- Na Vercel, regras suas e rate limit existem em todos os planos; o conjunto da OWASP, só no Enterprise e no Pro com projeto *Priority* (dezembro de 2026). Regras por caminho, país, IP ou cabeçalho já resolvem muito: "o painel só recebe pedido do Brasil", por exemplo.

Conte aqui o caso real.

### cache

**Comece por:** a pergunta de previsão do marco, antes de explicar. Deixe ele se comprometer com o que Beto vê.

**A ideia:** o cache é um armário de respostas prontas, e cada gaveta tem uma etiqueta: a **chave**. Em geral, a etiqueta é o endereço. Alguém pede; se há gaveta com aquela etiqueta, o cache entrega o que está dentro e o seu código nem roda.

O ponto que quase ninguém sabe: **o cookie não faz parte da etiqueta**. Para o cache, Ana e Beto pedindo o mesmo endereço são o mesmo pedido. Se a resposta depende de quem pede e foi guardada, o primeiro a pedir decide o que os outros veem.

Isso acontece de três jeitos:

1. **Acidente.** Alguém marca como pública, para aliviar o banco, uma rota que lê a sessão. Não há atacante nenhum.
2. **Engano** (*web cache deception*). A vítima está logada, e o atacante faz o cache guardar a página dela.
3. **Envenenamento** (*cache poisoning*). O contrário: o atacante estraga uma resposta, e ela vai para todo mundo.

**Mostre:** o engano, que é o menos óbvio. Tudo que termina em `.css` a CDN guarda, porque "é arquivo". O app aceita qualquer coisa depois de `/conta` e mostra a conta.

```
1. Ana, logada, abre um link que recebeu:   /conta/x.css
      CDN:  "termina em .css, é arquivo, pode guardar"
      app:  "começa com /conta, mostro a conta de quem está logado"
      resposta: Ana Lima, Rua das Flores 12, pedido 4312        X-Cache: MISS  (foi ao app e guardou)

2. O atacante, sem login nenhum, abre o mesmo link:
      resposta: Ana Lima, Rua das Flores 12, pedido 4312        X-Cache: HIT   (saiu do armário)
```

Ninguém invadiu nada. Dois programas leram o mesmo endereço de jeitos diferentes, e a página de Ana caiu no meio. A correção é o app dizer em voz alta o que a resposta é:

```ts
return Response.json(resumo, { headers: { 'Cache-Control': 'private, no-store' } })
```

Com esse cabeçalho, o mesmo link com `.css` não é guardado. A regra para levar: resposta que depende de quem pede sai com `private, no-store`. Por padrão, a CDN obedece ao cabeçalho, não à extensão. E `/conta/x.css`, que não existe, devolve 404.

No Next.js, a página montada a cada pedido já sai com `private, no-cache, no-store`. O risco mora onde alguém escreveu o cabeçalho à mão, e na regra da CDN que manda ignorar o cabeçalho.

Para ele olhar no próprio site: `X-Cache` é um nome genérico. Na Vercel, procure `x-vercel-cache`; no Cloudflare, `cf-cache-status`.

**Onde confunde:** "mas a rota exige login". Exige quando o seu código roda. No segundo pedido ele não rodou.

**Se ele travar:** a recepção de um prédio que, para poupar trabalho, tira cópia de tudo que entrega. Ana pede "o meu extrato". Beto chega e pede "o meu extrato": mesma frase, e a recepção entrega a cópia que tem.

**Para ir mais fundo:**
- O envenenamento precisa de um cabeçalho que mude a resposta e não entre na chave. O atacante o manda torto uma vez, e a resposta estragada serve a todos. O Next.js teve o seu: no CVE-2024-46982, uma requisição montada fazia páginas SSR do *pages router* serem guardadas (corrigido no 13.5.7 e no 14.2.10; deploys na Vercel não eram afetados). A pesquisa por trás dele ficou em sétimo no top 10 de técnicas de 2025.
- A CDN da Vercel não guarda resposta com `Set-Cookie`, `private`, `no-cache` ou `no-store`, nem resposta a pedido com `Authorization`. **Cookie no pedido não está na lista.** O Cloudflare, sem configuração, decide pela extensão e não guarda HTML nem JSON; uma regra de "guardar tudo" muda isso. E, se a regra fixar o tempo na borda (*Edge TTL*, na opção de ignorar o `Cache-Control`), nem o `private, no-store` segura.
- `Vary` acrescenta um cabeçalho à chave. `Vary: Cookie` parece a solução, e a Vercel simplesmente deixa de guardar a resposta. Use `private, no-store` e seja claro.

### camadas-discordam

**Comece por:** "na sua API, como o código sabe o IP de quem pediu?". Quase todo mundo usa um cabeçalho e nunca se perguntou quem o escreve.

**A ideia:** entre o navegador e o seu código há vários programas: CDN, proxy, servidor. Todos leem a mesma requisição, cada um do seu jeito. Onde dois discordam, nasce um ataque. O cache acima foi o primeiro exemplo. Faltam dois.

**O IP do cliente.** Atrás de um proxy, o app só enxerga a conexão do proxy. O IP original vai num cabeçalho, o `X-Forwarded-For`. Só que cabeçalho é texto, e o cliente também pode escrever.

**Mostre:** um nginx com a configuração que todo mundo copia (`$proxy_add_x_forwarded_for`).

```
o atacante envia:    X-Forwarded-For: 8.8.8.8          ← inventado
o nginx repassa:     X-Forwarded-For: 8.8.8.8, 203.0.113.50
                                      ▲        ▲
                        texto do cliente        o endereço que o nginx viu
```

```js
const ip = req.headers['x-forwarded-for'].split(',')[0]          // errado: é o pedaço do cliente
const ip = req.headers['x-forwarded-for'].split(',').at(-1).trim() // certo, com exatamente um proxy seu
```

Com a primeira linha, o atacante inventa um IP por pedido e cada pedido parece uma pessoa nova. Limite por IP em texto do cliente é limite nenhum. Na Vercel o valor serve: ela sobrescreve o cabeçalho inteiro.

Com o Cloudflare na frente do seu nginx, são **dois** proxies, e o último da lista é o IP do Cloudflare. Um limite por esse IP soma desconhecidos e bloqueia cliente. Use o cabeçalho que o Cloudflare escreve com o IP do visitante, `CF-Connecting-IP`. Mas só se a origem recusar quem não veio por ele: quem chega direto escreve esse cabeçalho também.

**Request smuggling, numa frase:** se a borda e o servidor discordam de **onde a requisição termina**, o atacante esconde uma segunda dentro da primeira, e ela vira o começo da requisição do próximo visitante.

```http
POST / HTTP/1.1
Host: loja.example
Content-Length: 14               ← a borda conta 14 bytes: vai até o fim de ESCONDIDO
Transfer-Encoding: chunked       ← o servidor lê em pedaços: "0" quer dizer acabou

0

ESCONDIDO                        ← sobra na conexão, grudado no pedido de quem vier depois
```

**Onde confunde:** achar que smuggling é defeito para ele consertar no código. É entre os programas. O que cabe a ele: não empilhar proxies sem motivo e manter todos atualizados.

**Se ele travar:** uma carta que passa por dois secretários. Ninguém precisa errar sozinho; basta o primeiro achar que o texto acaba na página 2, e o segundo, na página 1.

**Para ir mais fundo:**
- Com mais de um proxy seu, conte da direita para a esquerda quantos são seus, ou deixe o nginx fazer a conta com `set_real_ip_from`.
- Se o app pode ser acessado sem passar pelo proxy, **nenhum** valor do cabeçalho vale, porque o atacante escreve a lista inteira. É a ponte para o próximo marco.
- James Kettle (2025) argumenta que no HTTP/1.1 remendo não resolve, porque o protocolo tem mais de um jeito de dizer onde a requisição acaba. A saída é HTTP/2 até a origem, não só até a borda.

### origem

**Comece por:** "o Cloudflare está na frente. E se eu souber o IP da sua máquina e falar direto com ela?".

**A ideia:** **origem** é a máquina onde o app roda de verdade. Borda na frente só protege quem entra pela frente. Se a origem responde a qualquer um, o atacante fala com ela e pula tudo: WAF, rate limit, absorção de volume.

"Mas ninguém sabe o IP." Sabe. Ele aparece no histórico de DNS, de antes de você ligar a borda; num subdomínio que ficou sem proxy; no cabeçalho do email que sai da mesma máquina; em certificado. E robôs batem em todos os IPs da internet sem precisar do nome. Trocar o IP depois de ligar a borda ajuda. O que resolve é a origem **recusar** quem não veio por ela.

**Mostre:** o teste, contra o próprio servidor (`203.0.113.10` é fictício). `--resolve` manda o curl usar esse IP e ignorar o DNS.

```bash
curl -sk -m 10 -o /dev/null -w '%{http_code}\n' \
  --resolve api.cliente.example:443:203.0.113.10 https://api.cliente.example/

200, 301, 403, 404...   ← o app respondeu: a porta dos fundos está aberta
400                     ← com certificado de cliente exigido no nginx: ele recusou antes do app. Está certo
000                     ← ninguém atendeu
```

`000` prova que **o seu computador** não entra. Não prova que outro cliente do Cloudflare não entra. Para isso existe a tabela, e ela usa três termos:

- **Faixas de IP:** o Cloudflare publica a lista de endereços de onde ele fala com as origens.
- **Zona:** o seu domínio dentro do Cloudflare, com as suas regras (a 11.5 volta a ela).
- **Certificado de cliente:** no HTTPS comum, só o servidor prova quem é. Aqui a borda também mostra um certificado, e a sua máquina recusa quem não tiver o certo.

Como fechar, do mais fraco ao mais forte:

| Medida | O que prova | O que falta |
|---|---|---|
| firewall só com as faixas de IP do Cloudflare | veio do Cloudflare | outro cliente dele também passa, com a zona **dele**, sem as suas regras |
| certificado de cliente próprio da sua zona | veio da **sua** zona | configurar a origem para exigir e conferir |
| túnel (`cloudflared`) | a origem não tem porta aberta: é ela que liga para o Cloudflare | um programa a mais para manter |

**Onde confunde:** parar na primeira linha da tabela. As faixas são divididas por todos os clientes. Criar conta lá e apontar um domínio para o seu IP é fácil.

**Se ele travar:** um prédio com porteiro ótimo e a garagem aberta. Ninguém discute com o porteiro: dá a volta.

**Para ir mais fundo:**
- A Vercel é a origem de si mesma. Se ele põe o Cloudflare na frente dela, `projeto.vercel.app` continua atendendo por fora. E a Vercel desaconselha o arranjo, porque o firewall dela passa a ver o proxy, e não o visitante.
- O certificado de cliente do Cloudflare se chama *Authenticated Origin Pulls*. O modo global usa um certificado dividido entre todas as contas, e cai no mesmo defeito das faixas de IP; use um seu.

## Marcos

`node .claude/scripts/trilha.js milestone 11.4 <id>`:

- `ddos-camadas`: ele separa volume de rota cara e aponta as rotas caras do próprio sistema, com o limite de cada uma.
- `waf-e-camada`: ele diz o que o WAF não vê e por que log vem antes de bloquear. *Conceito:* a auditoria achou um IDOR em `/api/pedidos/[id]`, e o cliente propõe ligar o WAF no nível máximo hoje e corrigir no trimestre que vem. O que o WAF faz com esse ataque, e o que faz com os clientes? Caça quem trata WAF como correção.
- `cache`: ele explica engano e envenenamento, e quais respostas nunca vão para cache compartilhado. *Previsão, antes:* `/api/resumo` lê o cookie de sessão e devolve nome e últimos pedidos, com `Cache-Control: public, s-maxage=60` para aliviar o banco. Na mesma cidade, Ana abre e, vinte segundos depois, Beto. O que Beto vê? (O resumo de Ana.) Caça quem acha que o cookie faz parte da chave.
- `camadas-discordam`: ele explica smuggling numa frase e sabe de onde sai o IP em que o app dele confia.
- `origem`: ele lista os caminhos até a origem e fecha. *Aplicação:* a API roda numa VPS com o Cloudflare na frente; escreva as três coisas que você confere ou muda para ninguém falar com ela direto. Caça quem confia em "ninguém sabe o IP" ou para na lista de faixas.

## Caso real

O WAF na semana do React2Shell, dezembro de 2025. A falha é a da 6.5: um pedido montado executava código em servidores com React Server Components. Conte depois do marco `waf-e-camada`.

Os grandes provedores foram avisados antes, e as regras da Vercel e do Cloudflare já estavam no ar quando a falha ficou pública, em 03/12. Isso comprou tempo. Mas a Vercel não confiou na própria regra: ofereceu 50 mil dólares por cada jeito novo de contorná-la. Vieram 116 pesquisadores e 20 técnicas diferentes. Ela pagou um milhão de dólares e atualizou as regras 20 vezes em 48 horas. Ao mesmo tempo, repetia que a única correção completa era atualizar.

Do outro lado, o Cloudflare aumentou de 128 KB para 1 MB o pedaço do corpo que o WAF examina. Uma ferramenta interna de teste não aguentava o tamanho novo, e eles a desligaram. Essa segunda mudança, aplicada ao mundo todo em segundos, derrubou por cerca de 25 minutos clientes que somavam 28% do tráfego HTTP da empresa. Lição: WAF atrasa o ataque, é contornável, e é mais uma peça que pode cair.

## Laboratório

Na oficina, outra janela, contra o Juice Shop, a loja feita para treino. Opcional, uns 40 minutos. Para começar, no computador, na pasta da sala: `node oficina-kit/devcontainer/caixa.mjs subir` e `node oficina-kit/devcontainer/caixa.mjs entrar` (na VM, `multipass shell oficina`). Os comandos rodam na caixa, em `~/oficina/kit`.

1. **Subir.** `./oficina subir waf` põe o CRS na frente da loja, no nível 1. A loja fica só na `lab`, a rede interna da 0.2; quem publica a porta é o WAF. Guarde o endereço e um `curl` que só mostra o código da resposta:

   ```bash
   ./oficina subir waf
   B=http://$OFICINA_IP:8081
   ver() { curl -s -o /dev/null -w '%{http_code}\n' -H 'Host: loja.lab' "$@"; }
   ver $B/
   ```

   *Esperado:* `200`. No navegador, a mesma loja abre em `http://127.0.0.1:8081` (na VM, `http://<IP-DA-VM>:8081`). O `Host` com nome é de propósito: o CRS dá pontos a quem põe IP no endereço, e isso distorce a medida. *Se vier 502:* a loja ainda está subindo; espere um minuto. *Se vier 000:* a variável `B` é do terminal em que você a criou; defina de novo.
2. **Medir.** Antes de cada linha, preveja o código.

   ```bash
   ver -H 'content-type: application/json' -d "{\"email\":\"' OR 1=1--\",\"password\":\"x\"}" $B/rest/user/login   # injeção de SQL no login
   ver "$B/rest/products/search?q=%3Cscript%3Ealert(1)%3C%2Fscript%3E"     # <script>alert(1)</script> na busca
   ver "$B/redirect?to=../../../../etc/passwd"                             # caminho que sobe pastas
   ver "$B/rest/products/search?q=%C3%A1gua"                               # "água" na busca
   ```

   *Esperado:* 403, 403, 403 e 200. Falta a linha que mais importa, a cesta de outro cliente: quem a mede é o conferidor, no passo 5, com dois clientes que ele cria. *Se vier 500:* o WAF deixou passar e quem quebrou foi a loja. *Se vier 400:* o nginx recusou antes do CRS.
3. **Ver quem barrou.** `docker logs waf 2>&1 | grep -o '"ruleId":"[0-9]*"' | sort | uniq -c`. *Esperado:* várias regras, cada uma somando pontos, e a 949110, que é a soma e quem bloqueia. Com `./oficina logs waf` você lê a mensagem de cada uma.
4. **Subir o nível e consertar o estrago.** `./oficina subir waf --paranoia 3` e repita a busca por "água". *Esperado:* 403, pela regra 920272: naquele nível, só passam caracteres do inglês. Agora escreva a exceção em `~/oficina/waf-excecoes.conf`, que já traz um molde comentado: este caminho (`/rest/products/search`), esta regra (`920272`), este campo (`q`). Rode `./oficina subir waf --paranoia 3` outra vez e repita. *Esperado:* a busca por "água" volta a 200, e a do `<script>` continua 403. *Se o WAF não subir:* há erro de escrita no arquivo; `./oficina logs waf` mostra a linha.
5. **Confira.** `./oficina conferir 11.4`. *Esperado:* `11.4: passa`, com a linha que diz que a cesta de outra pessoa passa pelo WAF. Se ele disser que a exceção está larga, ela desligou a regra em mais lugares do que a busca.
6. **Limpe:** `./oficina parar waf` e `./oficina parar juice-shop`.

Ele traz a tabela ataque × nível e a exceção. Passa se cada linha diz bloqueado ou passou e por quê, ele explica por que a cesta alheia passa em qualquer nível e onde se conserta (5.1), e o `conferir` passa. Sem Docker à mão, a tabela do marco `waf-e-camada` serve: ele explica as quatro linhas e escreve a exceção para o acento.

## Para fixar

No fim, ele deveria conseguir dizer, sem olhar:

- A borda segura volume; a rota cara quem segura sou eu, com limite por usuário e teto de gasto.
- O WAF reconhece forma, não dono. Regra nova entra em log, e nenhuma falha se fecha nele.
- O cookie não entra na chave do cache: resposta que depende de quem pede sai com `private, no-store`.
- O IP do cliente é o que o **meu** proxy escreveu; o resto do cabeçalho é texto de quem pediu.
- Minha origem recusa quem não veio pela borda, porque ___.

Onde isso entra: no próximo deploy, ele procura no projeto `s-maxage` e `x-forwarded-for` e confere cada ocorrência.

Próxima: 11.5, Domínio, DNS e email. Gancho: hoje ele fechou os caminhos até a máquina; falta o que fica acima de tudo, o nome, e quem pode falar por ele.
