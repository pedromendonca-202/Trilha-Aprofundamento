---
name: aula-11-4
description: Aula 11.4, A borda. O que Vercel e Cloudflare fazem contra DDoS, bots e ataques conhecidos, o que nenhum WAF vê, o cache que entrega a resposta de um a outro, o que acontece quando duas camadas leem a mesma requisição de jeitos diferentes e o atalho até a origem. Carregue apenas quando o estado indicar esta aula.
user-invocable: false
---

# Aula 11.4: Borda: WAF, DDoS, bots, cache e o caminho até a origem

**Goal:** o aluno sabe o que a borda absorve e o que sobra para o app, liga WAF e rate limit em modo log antes de bloquear, mede falso positivo em vez de adivinhar, impede o cache de servir a resposta de uma pessoa a outra, só acredita no IP que a própria borda escreveu, e fecha o caminho que chega à origem sem passar por ela.

Contexto para discorrer, do seu jeito: a borda recebe tudo primeiro. Reconhece forma e volume; não sabe de quem é o pedido 4312.

DDoS em camadas. O ataque de volume (rede e transporte, L3/L4) tenta encher o cano; a borda tem mais cano que o atacante e absorve. Na Vercel isso é automático em todo plano. O de aplicação (L7) manda pouco, com cara de visita, para a rota que custa: busca sem índice, PDF, a que chama um LLM. Com autoscaling o site não cai, a fatura sobe (9.9), e a Vercel diz, no modelo de responsabilidade, que esse custo é do cliente. Defesa: limite por IP na borda, por usuário e custo no app (7.3), teto de gasto na conta. Bots: regra por cabeçalho pega o honesto; o BotID desafia o navegador e decide no servidor (7.3).

WAF. Padrões sobre a requisição. O OWASP CRS, conjunto aberto, soma pontos por regra que casa e bloqueia quando a soma passa do limiar (5 por padrão). O nível de paranoia, de 1 a 4, liga regras mais desconfiadas: mais ataque pego, mais cliente barrado. Com o CRS 4.31 na frente de uma loja de teste, o nível 1 barra as injeções de manual e também recusa todo `PUT`, porque o padrão só aceita GET, HEAD, POST e OPTIONS; no 3, uma busca por "copo d'água" vira 403; no 4, cai até o login legítimo. E a cesta de outra pessoa, pedida pelo número na URL, passa nos quatro níveis: é uma requisição perfeita. O WAF não vê autorização (5.1), lógica (7.6), o ataque novo, o conhecido escrito de outro jeito e o que vem depois do pedaço do corpo que ele lê. Regra nova fica dias em log com tráfego real, ganha exceções e só então bloqueia. Serve para ganhar horas até o patch e barrar varredura; nenhuma falha se fecha nele. E há o que nem passa por ele: se o navegador fala direto com `*.supabase.co`, o firewall da Vercel nunca viu aquela requisição; ali a barreira é o RLS (5.2).

Cache. A semântica (`Cache-Control`, `Vary`, chave) é da Infraestrutura 2.7; aqui, os dois ataques. **Engano** (web cache deception): o cache guarda "o que termina em `.css`"; o app, tolerante, responde `/conta/x.css` com a página `/conta`. A vítima logada abre esse link, a página dela vai para o cache, e o atacante a busca sem login. **Envenenamento**: um cabeçalho muda a resposta e não entra na chave; o atacante o manda torto, e a resposta estragada serve a todos. O Next.js teve o seu: no CVE-2024-46982, um cabeçalho fazia páginas SSR do pages router serem guardadas como estáticas (corrigido no 13.5.7 e no 14.2.10; na Vercel não afetava). O acidente comum dispensa atacante: alguém põe `s-maxage=60` numa rota que lê o cookie. A CDN da Vercel não guarda resposta com `Set-Cookie`, `private` ou `no-store`, nem requisição com `Authorization`; **cookie na requisição não está nessa lista**. O primeiro a pedir define o que os outros veem. Regra: resposta que depende de quem pede sai com `private, no-store`, e a CDN respeita o cabeçalho em vez da extensão.

Quando as camadas discordam. CDN, proxy e servidor leem a mesma requisição, cada um com o seu leitor. Se discordam de onde ela termina, o atacante esconde uma segunda dentro da primeira, que vira o começo da requisição do próximo visitante: request smuggling. James Kettle (2025) argumenta que no HTTP/1.1 remendo não resolve, e a saída é HTTP/2 até a origem, não só até a borda. O que cabe a você: não empilhar proxies sem motivo e manter todos atualizados. O caso diário é o IP do cliente: `X-Forwarded-For` é texto que qualquer um manda. A Vercel o sobrescreve, e ali o valor vale. Atrás de um nginx com a configuração que todo mundo copia (`$proxy_add_x_forwarded_for`), o seu proxy só acrescenta no fim: o primeiro da lista é o que o cliente inventou. Limite por IP em cabeçalho forjável é limite nenhum.

Origem. Se a máquina responde direto, a borda é enfeite. O IP vaza no histórico de DNS, em subdomínio sem proxy, no email da mesma máquina, em certificado. Trocá-lo depois de ligar a borda ajuda; aceitar só quem vem dela resolve. Liberar no firewall as faixas do Cloudflare prova que veio do Cloudflare, não da **sua** zona: outro cliente dele também passa. Melhor um túnel, que não abre porta, ou certificado de cliente só da sua zona. E se você põe o Cloudflare na frente da Vercel, `projeto.vercel.app` continua atendendo por fora (ela desaconselha o arranjo, que cega o firewall dela).

Sala e oficina. A 5.1, a 7.3, a 9.9 e a 11.2 já foram dadas: referencie. Fica para depois: domínio e DNS (11.5), achar a origem como atacante (12.1).

## Marcos

`node .claude/scripts/trilha.js milestone 11.4 <id>`:

- `ddos-camadas`: ele separa volume de rota cara e aponta as rotas caras do próprio sistema, com o limite de cada uma.
- `waf-e-camada`: ele diz o que o WAF não vê e por que log vem antes de bloquear. *Conceito:* a auditoria achou um IDOR em `/api/pedidos/[id]`, e o cliente propõe ligar o WAF no nível máximo hoje e corrigir no trimestre que vem. O que o WAF faz com esse ataque, e o que faz com os clientes? Caça quem trata WAF como correção.
- `cache`: ele explica engano e envenenamento, e quais respostas nunca vão para cache compartilhado. *Previsão, antes:* `/api/resumo` lê o cookie de sessão e devolve nome e últimos pedidos, com `Cache-Control: public, s-maxage=60` para aliviar o banco. Na mesma cidade, Ana abre e, vinte segundos depois, Beto. O que Beto vê? Caça quem acha que o cookie faz parte da chave.
- `camadas-discordam`: ele explica smuggling numa frase e sabe de onde sai o IP em que o app dele confia.
- `origem`: ele lista os caminhos até a origem e fecha. *Aplicação:* a API roda numa VPS com o Cloudflare na frente; escreva as três coisas que você confere ou muda para ninguém falar com ela direto. Caça quem confia em "ninguém sabe o IP" ou para na lista de faixas.

## Caso real

O WAF na semana do React2Shell (dezembro de 2025; a falha é a da 6.5). As regras da Vercel e do Cloudflare já estavam no ar na divulgação, em 03/12, e compraram tempo. Mesmo assim, as duas mandaram atualizar na hora; a Vercel escreveu que o patch era a única correção completa, e pagou por cada contorno do próprio WAF: 116 pesquisadores, 20 técnicas diferentes, um milhão de dólares, 20 atualizações de regra em 48 horas. O Cloudflare, ao aumentar de 128 KB para 1 MB o pedaço do corpo que o WAF examina, desligou junto uma ferramenta interna e derrubou por cerca de 25 minutos sites que somavam 28% do tráfego HTTP dele. Lição: WAF atrasa o ataque, é contornável, e é mais uma peça que pode cair.

## Laboratório

Na oficina, outra janela, contra o Juice Shop. Opcional.

1. `./oficina subir waf` põe a imagem `owasp/modsecurity-crs` na frente do Juice Shop, no nível 1. Entre na loja por ele.
2. Dispare, com o Repeater: SQL injection no login e na busca, XSS na busca, um caminho com `../` e a cesta de outro usuário. Anote o código e, no log, as regras que casaram.
3. Repita com `./oficina subir waf --paranoia 3`. Depois navegue como cliente normal: cadastro, busca com apóstrofo, avaliação de produto com texto de gente.
4. Escolha um falso positivo e diga que exceção escreveria (regra, caminho, parâmetro).

Passa se ele entrega a tabela ataque × nível (bloqueado ou passou, e por quê), a cesta alheia passa em todos os níveis, e há pelo menos um falso positivo documentado.

Próxima: 11.5, Domínio, DNS e email.
