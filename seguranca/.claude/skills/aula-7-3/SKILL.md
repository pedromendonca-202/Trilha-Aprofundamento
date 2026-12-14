---
name: aula-7-3
description: Aula 7.3, Consumo de recursos, rate limit, bots e fraude de SMS. O que custa caro numa API, ReDoS, o que limitar contra abuso e onde, fluxos abusáveis, SMS pumping e o que um captcha prova. Carregue apenas quando o estado indicar esta aula.
user-invocable: false
---

# Aula 7.3: Consumo de recursos, rate limit, bots e fraude de SMS

**Goal:** o aluno sabe o que cada rota dele consome (CPU, banco, banda e dinheiro: tokens de LLM, SMS, email) e põe teto de tamanho, de paginação e de tempo; reconhece e conserta uma regex que trava o servidor; decide o que limitar (IP, usuário, chave, custo), com que identificador e em que camada; trata conta falsa, crédito grátis e SMS como fluxos de negócio que o atacante automatiza; e sabe que captcha cobra custo, não prova identidade.

Contexto para discorrer, do seu jeito: toda requisição gasta alguma coisa, e no stack do aluno muitas gastam dinheiro. Em serverless a escala é automática, e a conta também: o ataque não derruba, cobra (denial of wallet, 9.9). A API4 é a lista dos tetos que faltam: paginação que aceita `?limit=100000`; o `select` aninhado do PostgREST (`*,pedidos(*,itens(*))`) que transforma uma linha em milhares (o PostgREST tem teto de linhas por resposta, confira o seu); corpo gigante (a Server Action tem 1 MB por padrão, o Route Handler lê o que vier, e a função da Vercel aceita até 4,5 MB por padrão); upload (6.4); timeout longo; e a rota do LLM sem teto de entrada, onde mais texto é mais token, que é mais real. Documente o que é caro: rota, recurso, custo, limite.

ReDoS é o caso extremo de uma requisição só. Motores de regex com retrocesso (o do V8, o PCRE) testam caminhos alternativos quando o casamento falha; quantificador aninhado sobre entrada sem teto, como `^(\d+)*$` ou `(a+)+b`, faz o número de caminhos crescer exponencialmente com o tamanho. No Node, que atende todo mundo numa thread, uma requisição de poucos KB congela a loja inteira: no laboratório do vulnerable-node, 24 dígitos levam 0,09 s, 28 levam 6,7 s, 31 levam 27 s. A regex perigosa mora no validador de email copiado, no `.regex()` do schema da 7.1, no parser de log. Defesa: teto de tamanho antes da regex, padrão sem quantificador aninhado, motor de tempo linear (RE2, que em troca não tem referência retroativa nem lookaround), worker com timeout, e nunca compilar padrão que o usuário manda.

Rate limit: os algoritmos (token bucket, janela deslizante) são da Arquitetura 5.6; aqui é a visão de quem abusa. Por IP é barato e grosso: no Brasil, operadora móvel com CGNAT põe muita gente atrás do mesmo IP, e o atacante troca de IP com proxy residencial. Por usuário só vale depois do login, e conta se cria (é o próximo marco). Por chave, para API de cliente. Por custo (reais ou tokens por usuário por dia) protege a fatura. O identificador vem de fonte confiável: o IP que a sua plataforma garante, nunca o primeiro valor de um `X-Forwarded-For` que o cliente escreve. O contador precisa ser compartilhado: um `Map` em memória numa função serverless conta por instância, não por usuário. Camadas: a borda corta volume por IP antes de custar; a aplicação sabe quem é o usuário e o plano; o banco é a última linha. Se o Redis do limite cai, rota paga falha fechada (6.7). Resposta 429 com `Retry-After`. O Supabase Auth tem limites próprios (por padrão, 30 SMS por hora no projeto, 30 cadastros ou logins por IP a cada 5 minutos, 60 s entre OTPs do mesmo usuário), e uma armadilha: se o seu servidor chama o Auth pelo usuário, todos chegam com o IP do servidor, a menos que o encaminhamento do IP do usuário esteja ligado, o que em projeto novo é explícito.

API6 e a taxonomia OAT do OWASP: o abuso usa o fluxo como foi desenhado, só que em escala. Cadastro grátis que dá crédito de IA vira fazenda de contas (OAT-019); catálogo vira scraping (OAT-011); reserva sem pagamento vira estoque bloqueado (OAT-021). A defesa começa no desenho: que valor o fluxo entrega, quanto custa repetir, que métrica mostra o abuso. SMS pumping é o mesmo raciocínio com conta de telefone: o atacante dispara o seu OTP para faixas de números de uma operadora que divide a receita com ele, e você paga cada SMS. Sinais (Twilio): pico para números vizinhos e OTP nunca confirmado. Defesa: só os países que você atende, limite por número e por prefixo, desafio antes de enviar, e acompanhar a taxa de conversão do OTP. O teto de 30 SMS por hora do Supabase segura a conta e, no mesmo ataque, derruba o login dos clientes reais. Captcha prova que alguém pagou um custo, não quem é: há resolução por IA e por fazenda humana (OAT-009). O Turnstile emite token de uso único, válido por 5 minutos, e só protege se o servidor validar no Siteverify; o BotID é invisível e também decide no servidor (`checkBotId`). Camada, não muro.

Sala e oficina. A 4.1 (limite do login), a 6.4 (upload), a 6.7 (falhar fechado) e a 7.1 já foram dadas: referencie. Fica para depois: controle de carga (Arquitetura 5.6), lógica de negócio (7.6), custo do LLM (9.9), borda (11.4).

## Marcos

`node .claude/scripts/trilha.js milestone 7.3 <id>`:

- `api4`: ele lista o que cada rota consome e onde falta teto (paginação, corpo, aninhamento, tempo, dinheiro).
- `redos`: ele reconhece o padrão que retrocede e sabe as quatro defesas. *Previsão, antes:* o cadastro valida o email com uma regex que tem `([a-z0-9]+)*` e a entrada não tem teto de tamanho; o que acontece com o site quando alguém manda um email de 40 caracteres bem escolhidos? Caça quem acha que regex lenta afeta só quem mandou.
- `rate-limit`: ele decide o identificador, a camada e o que acontece quando o limitador falha. *Aplicação:* a rota "gerar descrição com IA" de uma loja de cosméticos tem limite de 20 por minuto por IP num `Map` em memória, na Vercel; diga por que isso não segura um atacante nem protege a fatura, e o que você poria no lugar. Caça quem confia em contador por instância e em IP como identidade.
- `fluxos-abusaveis`: ele enxerga o fluxo de negócio como alvo (conta falsa, crédito grátis, SMS) e sabe ler os sinais. *Conceito:* por que limite por IP não basta contra SMS pumping, e que número diz primeiro que está acontecendo? Caça quem trata fraude de SMS como problema de volume.
- `captcha`: ele sabe o que um desafio prova, que ele só vale validado no servidor, e por que é camada.

## Caso real

Cloudflare, 2 de julho de 2019. Uma regra nova do WAF levava uma regex que retrocedia demais; publicada na rede inteira em segundos, levou a CPU que servia HTTP e HTTPS a quase 100% e derrubou o proxy, a CDN e o WAF por 27 minutos. O post-mortem mostra a cadeia: a regex, uma proteção de CPU removida por engano semanas antes, um motor (PCRE) sem limite para expressão descontrolada e a publicação global imediata. Conte depois do marco `redos`: ReDoS não é exótico, e nunca é causa única.

## Laboratório

Na oficina (`../oficina-seguranca`), em outra janela.

1. **vulnerable-node, lab 14** (`./oficina subir vulnerable-node`). Meça o tempo com 24, 28 e 31 dígitos e prove que o catálogo trava junto. Corrija (teto e RE2, ou worker com timeout).
2. **Balcão.** Ache, sem ler o código, a funcionalidade que gasta dinheiro a cada chamada e não tem limite. Dispare chamadas em massa por script e veja o custo simulado com `./balcao custo`.
3. **Correção.** Limite por usuário e por IP com janela deslizante, contador compartilhado (Redis da oficina ou o limitador em memória do kit, para o lab), teto de tamanho de entrada, 429 com `Retry-After`. Rode `./balcao verificar 7.3`.

Passa se: depois do limite as chamadas recebem 429; entrada acima do teto é recusada antes de chegar ao modelo; a regex corrigida responde em tempo proporcional à entrada (31 dígitos e 10 mil caracteres sem travar o catálogo); e o `verificar` passa.

Fechamento da `tutor`. Gancho: hoje o atacante chamava a sua rota mil vezes; na próxima ele chama uma só, a rota que recebe "pagamento aprovado" de fora, e o seu servidor acredita.

Próxima: 7.4, Webhooks.
