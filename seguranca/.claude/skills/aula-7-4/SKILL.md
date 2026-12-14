---
name: aula-7-4
description: Aula 7.4, Webhooks. Receber webhook verificando HMAC sobre o corpo cru, em tempo constante, com janela de timestamp e idempotência por ID, reconsultar o valor que importa, e enviar webhook sem abrir SSRF. Carregue apenas quando o estado indicar esta aula.
user-invocable: false
---

# Aula 7.4: Webhooks

**Goal:** o aluno sabe por que uma URL de webhook sem verificação é um botão público de "pagamento aprovado", verifica a assinatura HMAC sobre os bytes exatos que chegaram, compara em tempo constante, recusa evento velho e não processa o mesmo evento duas vezes, reconsulta no provedor o valor que importa, e, quando é ele quem envia webhook para a URL do cliente, assina, limita e não deixa a URL alcançar a rede interna.

Contexto para discorrer, do seu jeito: webhook é o provedor chamando o seu servidor quando algo acontece. A URL é pública por definição (o provedor precisa alcançá-la) e não é segredo: está no código, no log, no painel, e `/api/webhooks/pagamento` se adivinha. Sem verificação, qualquer `curl` com `{"status":"aprovado"}` libera o pedido; a Stripe diz isso com todas as letras. Opções, da mais fraca à mais forte: segredo na URL (vaza em log), token fixo no cabeçalho (vaza uma vez, vale para sempre), allowlist de IP (a Stripe recomenda como complemento, não substituto), HMAC com segredo compartilhado, e assinatura assimétrica, que o Standard Webhooks prefere quando quem envia e quem recebe não são a mesma equipe. HMAC é a 3.1 aplicada: só quem tem a chave produz a tag, então ela prova origem e integridade do que foi assinado. E não `sha256(segredo + corpo)`: com SHA-256, esse formato aceita extensão de comprimento; o HMAC existe para isso.

"Do que foi assinado" é a frase que importa. Assina-se **bytes**. Se o handler faz `await req.json()` e depois `JSON.stringify` para verificar, espaço, ordem de chave, escape de unicode e formato de número mudam, e o evento legítimo falha; quem não entende desliga a verificação "para funcionar". No App Router, `const cru = await req.text()` antes de tudo, verifica, e só então `JSON.parse(cru)`; no Pages Router, `bodyParser: false`; no Express, `express.raw` só nessa rota. E saiba o que o seu provedor assina: a Stripe assina `timestamp.corpo` (cabeçalho `Stripe-Signature`, `t=` e `v1=`); o Standard Webhooks assina `id.timestamp.corpo`; o GitHub assina o corpo (`X-Hub-Signature-256`, sem timestamp); o Mercado Pago assina um manifesto com o `data.id`, o `x-request-id` e o `ts`, não o corpo. Onde o corpo não é assinado, nada do corpo é confiável, e o pagamento é reconsultado pela API.

Comparar com `===` para no primeiro byte diferente; medindo o tempo de resposta muitas vezes, o atacante descobre a assinatura byte a byte, e o seu endpoint vira um oráculo que assina o que ele quiser (é o aviso do Standard Webhooks). O ruído da rede atrapalha, mas a defesa custa uma linha: `crypto.timingSafeEqual` sobre `Buffer`s. Ele lança erro se os tamanhos diferem, então confira o tamanho antes (tamanho não é segredo) e compare bytes decodificados, não strings hex que podem diferir em caixa.

Assinatura válida não impede replay: o evento capturado continua válido. O timestamp dentro do conteúdo assinado fecha a janela: as bibliotecas da Stripe toleram 5 minutos por padrão, avisam que tolerância 0 desliga a checagem, e pedem relógio sincronizado por NTP. Dentro da janela, a idempotência fecha o resto: o provedor reentrega (a Stripe tenta por até três dias, com assinatura e timestamp novos a cada tentativa, o mesmo ID de evento, e não garante ordem), então registre o ID num `INSERT ... ON CONFLICT DO NOTHING` na mesma transação do efeito, e só aja se a linha entrou. Fila, deduplicação e ordem são da Arquitetura 3.3 e 5.2; aqui é a parte que o atacante usa. Não confie no conteúdo: valor que importa (pagamento, plano) é reconsultado na API do provedor e conferido contra o pedido (valor, moeda, a qual pedido pertence). Responda 2xx rápido e processe depois. Segredo por endpoint e por ambiente, com rotação: o Standard Webhooks manda várias assinaturas separadas por espaço; a Stripe deixa o segredo velho valer por até 7 dias.

Quando é você quem envia (o lojista cadastra a URL que recebe "pedido novo"), a URL é entrada do usuário e o seu servidor faz a requisição: é a SSRF da 6.3. Resolva o DNS e recuse faixa privada, loopback e metadados na hora de conectar, não só no cadastro; não siga redirecionamento (o Standard Webhooks trata 3xx como falha); timeout entre 15 e 30 s; envio por um worker ou proxy isolado da rede interna; assine o que envia; retry com backoff e jitter; pare quando o destino responde 410.

Sala e oficina. A 3.1 (HMAC), a 6.3 (SSRF) e a 6.7 (falhar fechado) já foram dadas: referencie. Fica para depois: automações no-code e o webhook do n8n (7.5), o pagamento como lógica de negócio (7.6), corrida no crédito (7.7). Se ele fez a Arquitetura 3.3, a confiabilidade já é conhecida: fique na verificação.

## Marcos

`node .claude/scripts/trilha.js milestone 7.4 <id>`:

- `url-publica`: ele sabe que a URL não é segredo e que, sem verificação, o webhook é um botão público.
- `hmac-corpo-cru`: ele verifica sobre os bytes recebidos e sabe o que o provedor dele assina. *Previsão, antes:* o handler faz `const evento = await req.json()` e verifica a assinatura sobre `JSON.stringify(evento)`; o que acontece com o evento legítimo, e o que o dev costuma fazer em seguida? Caça quem acha que JSON é JSON.
- `tempo-constante`: ele sabe por que `===` vaza e como usar `timingSafeEqual` sem que ele lance erro.
- `replay-e-idempotencia`: ele sabe o que o timestamp fecha e o que só o ID fecha. *Conceito:* com tolerância de 5 minutos, o que alguém que capturou um evento legítimo ainda consegue, e o que impede? Caça quem acha que timestamp resolve replay.
- `saida`: ele trata a URL cadastrada pelo cliente como SSRF. *Aplicação:* uma plataforma de cardápio digital deixa o restaurante cadastrar a URL de notificação; ele cadastra um domínio próprio que resolve para `10.0.0.5`. Onde você recusa, e por que conferir a string no cadastro não basta? Caça quem valida o texto da URL e não o IP no momento da conexão.

## Laboratório

★ Recomendado. Na oficina (`../oficina-seguranca`), em outra janela.

1. **Descobrir.** Ache, sem ler o código, a rota que recebe a confirmação de pagamento do Balcão e o que ela aceita. Forje com `curl` um "pagamento aprovado" para um pedido seu e veja o crédito entrar.
2. **Verificar.** No Route Handler: corpo cru, HMAC-SHA256 no formato do Standard Webhooks com o segredo da oficina, `timingSafeEqual`, tolerância de 5 minutos e uma tabela de IDs processados na mesma transação do crédito. Reconsulte o pagamento no provedor falso do kit.
3. **Atacar de novo.** Com o provedor falso: `./balcao pagamento enviar` (legítimo), `--repetir <id>` (replay) e `--velho` (timestamp de 10 minutos atrás). Repita o `curl` forjado. Rode `./balcao verificar 7.4`.

Passa se: o forjado e o velho recebem 401; o replay responde 2xx sem creditar de novo; o legítimo credita uma vez; e o `verificar` passa.

Fechamento da `tutor`. Gancho: o webhook de hoje está no seu código; na próxima, ele mora numa automação no-code que guarda as chaves do seu cliente, e a URL pública vem sem autenticação de fábrica.

Próxima: 7.5, Automações no-code: n8n, Make e Zapier como superfície.
