---
name: aula-6-3
description: Aula 6.3, SSRF, o servidor que busca uma URL escolhida pelo atacante, das funcionalidades que buscam URL ao serviço de metadados da nuvem, por que filtro de string falha e a defesa por allowlist, IP resolvido e sem redirecionamento. Carregue apenas quando o estado indicar esta aula.
user-invocable: false
---

# Aula 6.3: SSRF

**Goal:** o aluno aponta no próprio sistema todo lugar em que o servidor busca uma URL vinda de fora (importar por URL, preview de link, webhook de saída, imagem remota, gerar PDF de HTML, ferramenta "fetch" de agente, nó HTTP de automação), explora um SSRF até um serviço de metadados simulado, explica por que validar a string da URL não valida o destino e implementa a defesa que funciona: allowlist quando der, senão DNS resolvido, IP conferido contra faixas internas, conexão nesse IP e nenhum redirecionamento seguido.

Contexto para discorrer, do seu jeito: o servidor está dentro da rede, e o atacante não. SSRF é convencer o servidor a fazer a requisição por ele, e o servidor alcança o que o atacante não alcança: `localhost` (o painel interno, o Redis, a porta de debug), a rede privada (os outros serviços do mesmo projeto no Railway, os contêineres do compose) e, numa VM de nuvem, o serviço de metadados em `169.254.169.254`, que entrega à máquina as credenciais do papel IAM dela. É o que a 9.4 vai chamar de deputado confuso: o servidor usa o poder dele a pedido de quem não tem esse poder. Na lista da OWASP, o SSRF deixou de ser categoria própria em 2025 e entrou na A01, controle de acesso, e é isso que ele é.

Metadados. No IMDSv1 da AWS, um GET simples devolve as credenciais; foi o que o caso da Capital One usou. O IMDSv2 (anunciado em novembro de 2019, meses depois do caso) exige antes um `PUT` que gera um token, com cabeçalho próprio, e o token vai em outro cabeçalho; o SSRF típico só faz GET sem cabeçalho escolhido, e para. A AWS ainda recusa o `PUT` que traz `X-Forwarded-For` (sinal de proxy no caminho) e limita o salto da resposta, para ela não sair da máquina. Google e Azure exigem cabeçalho fixo nas requisições de metadados. Mas IMDSv2 protege as credenciais da máquina, não a rede interna: o painel em `localhost` continua alcançável.

Onde mora no stack. Importar catálogo por URL; preview de link (o servidor baixa a página para ler título e imagem); webhook que o cliente cadastra (SSRF cega: a resposta não volta, mas tempo e código de status mapeiam portas internas); otimização de imagem remota (`next/image` com `remotePatterns` amplo demais deixa qualquer um escolher o que `/_next/image?url=` busca; em geral é SSRF cega, porque a rota só devolve a resposta se ela for imagem); gerar PDF a partir de HTML com navegador headless (um `<iframe>` no HTML é uma requisição); XXE (6.2); a ferramenta de agente que navega (9.x) e o nó HTTP do n8n (7.5). E o framework: no Next.js auto-hospedado, Server Actions com redirecionamento relativo confiavam no cabeçalho `Host`, e um `Host` forjado fazia o servidor buscar onde o atacante quisesse (CVE-2024-34351, corrigido no 14.1.1).

Por que filtro de string falha. O atacante tem muitas grafias para o mesmo destino: `127.1`, `2130706433` (decimal), `0x7f.1`, `0177.0.0.1` (octal), `[::1]`, `[::ffff:127.0.0.1]` (que o `new URL` reescreve como `[::ffff:7f00:1]`, e um teste por `127.` não pega), `0.0.0.0`, `http://permitido.com@127.0.0.1/` (o que vem antes do `@` é usuário), ou um domínio dele cujo DNS aponta para `127.0.0.1`. Validador e cliente HTTP podem discordar sobre qual é o host (Orange Tsai, 2017: divergência entre parsers). Redirecionamento: a URL validada é pública e responde 302 para o interno, e o `fetch` segue redirecionamento por padrão. DNS rebinding: o nome resolve para um IP público na checagem e para um interno no uso, porque são duas consultas. E SSRF "cega" nem sempre fica cega: em 2025, Shubham Shah mostrou um laço de redirecionamentos que fazia uma aplicação devolver a resposta inteira dos metadados.

A defesa que funciona. Primeiro, allowlist de destinos quando a funcionalidade permite (o importador aceita só os provedores de catálogo que você integra). Quando a URL precisa ser livre (preview de link): só `https`; resolver o DNS e conferir **todos** os IPs contra as faixas proibidas (loopback, privadas, link-local `169.254/16` e `fe80::/10`, `0.0.0.0/8`, CGNAT `100.64/10`, `fc00::/7`, IPv4 embutido em IPv6); conectar **nesse** IP, sem resolver de novo (no Node, `lookup` próprio no agente HTTP), o que mata o rebinding; `redirect: 'manual'`, ou revalidar cada salto; timeout e teto de tamanho; devolver ao usuário só o que a funcionalidade precisa (título, imagem), nunca a resposta crua. Em volta: egress por allowlist onde você controla a rede (VPS, contêiner), IMDSv2 obrigatório e papel IAM mínimo (11.1).

Sala e oficina. A 1.2 (menor privilégio), a 2.1 (HTTP cru) e a 6.2 (XXE) já foram dadas: referencie. Fica para depois: nó HTTP de automação (7.5), ferramenta fetch de agente e MCP (9.4, 9.7), DNS rebinding contra o `localhost` do dev (10.3), IAM e metadados pelo lado da nuvem (11.1).

## Marcos

`node .claude/scripts/trilha.js milestone 6.3 <id>`:

- `servidor-proxy`: ele explica o que o servidor alcança e o atacante não, e por que isso é controle de acesso.
- `onde-mora`: ele lista as funcionalidades do próprio sistema que buscam URL vinda de usuário, de automação ou de LLM.
- `metadados`: ele sabe o que o `169.254.169.254` entrega e o que o IMDSv2 muda. *Conceito:* o app roda numa VM com IMDSv2 obrigatório e o SSRF é um GET sem cabeçalho; o atacante leva as credenciais? E o painel interno em `localhost:3001`? Caça quem trata IMDSv2 como correção do SSRF.
- `filtro-falha`: ele sabe por que a string da URL não diz o destino. *Previsão, antes:* o preview de link recusa host `localhost`, `127.0.0.1` ou começando com `10.`, `192.168.` ou `169.254.`; quais passam: `http://2130706433/`, um domínio cujo DNS aponta para `127.0.0.1`, uma URL pública que responde 302 para `http://169.254.169.254/`? Caça quem acha que validar o texto valida o destino.
- `ip-resolvido`: ele implementa a checagem do IP resolvido sem redirecionamento. *Aplicação:* a função resolve o DNS, confere o IP e depois chama `fetch(url)`; onde ainda fura, e o que muda no código? Caça quem resolve para checar e deixa o cliente HTTP resolver de novo e seguir redirecionamento.

## Caso real

Capital One (2019). Em 19/07/2019 o banco determinou que uma pessoa de fora tinha obtido dados de clientes e candidatos a cartão: cerca de 100 milhões de pessoas nos EUA e 6 milhões no Canadá (página oficial). Segundo a apuração da KrebsOnSecurity, um WAF de código aberto mal configurado foi levado por SSRF a falar com o serviço de metadados da EC2; as credenciais do papel do WAF tinham permissão para listar e ler os buckets S3. Lição: o SSRF abriu a porta, o IMDSv1 entregou a chave e o IAM amplo decidiu o tamanho do estrago; a 11.1 volta ao caso pelo lado do IAM.

## Laboratório

Na oficina, outra janela, alvos locais. Opcional, recomendado (★).

1. vulnerable-node, lab 02: pela ferramenta de buscar URL, leia o IMDS simulado, pegue o token e troque no cofre pelo segredo. Tudo na rede interna do compose.
2. Balcão: ache a funcionalidade que busca uma URL mandada pelo usuário e alcance com ela o serviço interno de teste da oficina e o IMDS simulado. Não há rota dada: é a funcionalidade que você procura.
3. Implemente no Balcão a defesa: só `https` (ou `http` na oficina, se o kit pedir), DNS resolvido, todos os IPs conferidos contra as faixas, conexão no IP conferido, sem redirecionamento, timeout. A URL "pública" do kit fica em `198.51.100.0/24`, faixa reservada para documentação: se a biblioteca de IP do aluno a recusar (o `ipaddr.js` a classifica como `reserved`), libere essa faixa só na oficina, por configuração.
4. Teste com a bateria: `http://127.0.0.1`, `http://2130706433`, `http://[::ffff:127.0.0.1]`, o nome interno do serviço, e a URL do redirecionador do kit que manda para o interno; depois a URL pública permitida do kit.

Passa se: os quatro primeiros são recusados antes de qualquer conexão sair; no redirecionador, o app conecta no host público, recebe o 302 e não o segue, e o log do serviço interno não ganha nenhum acesso; a URL permitida funciona; e ele mostra no código onde o IP é conferido e onde a conexão usa esse mesmo IP.

Próxima: 6.4, Upload e armazenamento de arquivos.
