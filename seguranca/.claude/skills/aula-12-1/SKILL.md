---
name: aula-12-1
description: Aula 12.1, Metodologia e reconhecimento. As fases de um teste com o WSTG como roteiro, o reconhecimento passivo e o ativo, o mapa de superfície que vira plano de teste e o scanner como apoio, com template nuclei próprio. Carregue apenas quando o estado indicar esta aula.
user-invocable: false
---

# Aula 12.1: Metodologia e reconhecimento

**Goal:** o aluno conduz um teste com método (escopo, reconhecimento, mapeamento, teste por categoria, prova mínima, relatório, reteste), sabe o que se descobre de um sistema sem tocar nele e o que se descobre tocando, monta o mapa de superfície de um alvo próprio antes do primeiro payload e usa scanner sabendo o que ele não vê.

Contexto para discorrer, do seu jeito: ele ataca desde a 2.1, sempre com a classe anunciada; agora isso vira método, que serve para três coisas: cobertura (saber o que foi e o que não foi testado), reprodução (outra pessoa refaz cada passo) e parada (saber quando o impacto está provado). As fases: escopo e autorização por escrito (1.4) → reconhecimento → mapeamento → teste por categoria → exploração com prova mínima → relatório → reteste depois da correção. O roteiro é o OWASP WSTG v4.2, a versão estável (a 5.0 está em desenvolvimento): o capítulo 4 tem 12 categorias, de 4.1 Information Gathering (INFO) a 4.12 API Testing (APIT), e cada caso de teste tem um ID (`WSTG-INFO-05`) que o relatório cita. É checklist de cobertura, não ordem obrigatória (a 12.2 discute a ordem que rende).

Reconhecimento passivo é perguntar a terceiros, sem mandar tráfego ao alvo. Certificate Transparency: toda CA pública registra cada certificado que emite em logs públicos, e o crt.sh pesquisa esses logs por domínio (`%.dominio.com.br`). O `admin-staging` que ninguém linkou aparece ali no dia em que ganhou certificado próprio; certificado curinga (`*.dominio`) esconde o nome. O subfinder junta fontes passivas numa lista de subdomínios; o arquivo da web (Wayback Machine) guarda rotas e JS antigos; o GitHub do alvo entrega código, workflows e segredo apagado no histórico (8.1). Um degrau acima, já com tráfego mas indistinguível de visita: o JS do front é público por definição e traz strings de rota, a URL do Supabase e a chave publicável (identificação, não segredo: 5.2); o comentário `//# sourceMappingURL=` no fim de um arquivo aponta o source map, que devolve o código original (6.6); `robots.txt` é a lista do que o dono não quer indexado, ou seja, do que interessa; `/.well-known/` tem `security.txt`, configuração de OIDC e companhia. Tudo isso só sobre domínio dele; sobre domínio de cliente, só com a autorização por escrito da 1.4 na mão, e nunca no laboratório desta aula.

Reconhecimento ativo é tocar o alvo. Crawling segue links e lê o JS: o katana com `-jc` extrai endpoints de dentro dos arquivos JS, o spider do ZAP faz o equivalente. Crawler só acha o que algo aponta. Fuzzing acha o resto: o ffuf troca a palavra `FUZZ` da URL por cada linha de uma lista (as do SecLists em `Discovery/Web-Content/`, como `quickhits.txt`, que já traz `.env` e `.git/config`) e filtra por status, tamanho ou palavras. A armadilha: SPA ou rota curinga que devolve a mesma página com 200 para qualquer caminho, e o ffuf "acha" milhares de rotas; calibra-se pelo tamanho da resposta-padrão (`-fs`) ou com `-ac`. O httpx sonda hosts e diz status, título e tecnologia. No stack do aluno, os achados típicos: `/.git/` (reconstrói o repositório inteiro), `/.env`, Swagger ou OpenAPI esquecido, rota de debug, preview com dado real (6.6 e 7.2).

Mapear é transformar o achado em plano de teste: papéis (anônimo, cliente, atendente, dono, admin), pontos de entrada (páginas, Route Handlers, Server Actions, tabelas e funções expostas pelo PostgREST, buckets, canais Realtime), parâmetros (todo ID, todo campo que o servidor pode confiar demais), onde está o dinheiro (checkout, créditos, cupom, plano) e onde a autorização é decidida (proxy, DAL, RLS). É a matriz da 5.1 vista por quem ataca: cada célula vira um teste.

Scanner é apoio. O nuclei roda templates em YAML (requisição e `matchers` que caracterizam o achado) e acha o que algum template descreve: CVE conhecido por versão, painel exposto, arquivo publicado. O ZAP acha configuração e parte das injeções. Nenhum dos dois sabe que o pedido 42 é da loja B, então autorização e lógica nunca saem deles. Template próprio vale ouro: transforma um achado seu numa regressão que roda a cada deploy (15.1).

Sala e oficina. A 1.4 (escopo), a 5.1 (matriz), a 6.6 (o que o app publica sem querer) e a 7.2 (inventário) já foram dadas: referencie. Fica para depois: teste por categoria e prova mínima (12.2), teste às cegas (12.3), relatório (12.4), pipeline com nuclei e ZAP (15.1).

## Marcos

`node .claude/scripts/trilha.js milestone 12.1 <id>`:

- `fases`: ele diz as sete fases, por que o escopo vem antes de tudo e para que servem o WSTG e os IDs no relatório.
- `recon-passivo`: ele sabe o que se descobre sem tocar o alvo (CT, subfinder, arquivo da web, GitHub) e o que já é tráfego disfarçado de visita (JS, source map, `robots.txt`, `/.well-known/`). *Previsão, antes:* você cria `admin-staging.minhaloja.com.br` com certificado próprio do Let's Encrypt e não linka de lugar nenhum; quem fica sabendo que ele existe? Caça quem acha que subdomínio sem link é segredo.
- `recon-ativo`: ele usa crawling e fuzzing, sabe por que um não substitui o outro e calibra o ruído. *Aplicação:* o ffuf devolve 200 para todas as 4 mil palavras da lista no site de um estúdio de tatuagem; o que aconteceu, e o que você faz? Caça quem lê 200 como rota achada.
- `mapa`: ele monta papéis, pontos de entrada, parâmetros, dinheiro e decisões de autorização num mapa que vira plano de teste.
- `scanner-apoio`: ele sabe o que nuclei e ZAP acham, o que nunca acham, e escreve um template próprio. *Conceito:* o nuclei rodou com todos os templates da comunidade e não achou nada no SaaS de uma clínica; o que isso permite dizer? Caça quem lê scanner limpo como app seguro.

## Caso real

Opcional, para `recon-ativo`. HackerOne, relatório 2383486 (Mozilla, 2024): num bucket S3 de um projeto da Mozilla Foundation, a listagem estava fechada, mas `/.git` respondia; a extensão DotGit avisou e o GitDump baixou o diretório inteiro. Resolvido, severidade baixa, e o próprio relatório aponta o repositório público do projeto no GitHub. Lições: publicar a pasta do projeto publica o `.git` junto, e exposição não é impacto: o peso depende do que o histórico contém (a 12.4 volta a isso).

## Laboratório

Na oficina (`../oficina-seguranca`), em outra janela. Ferramentas novas: katana, ffuf, httpx, nuclei e subfinder, nas versões que o kit fixa, e o SecLists em `~/alvos/SecLists`.

1. **Escopo.** `~/oficina/evidencias/escopo-12-1.md`: alvos (as duas cópias do Balcão e o Juice Shop, na rede `lab`; o domínio dele só para o passivo), janela, o que é proibido.
2. **Passivo, só no domínio dele** (se tiver): crt.sh e subfinder. Anote os nomes que ele tinha esquecido.
3. **Alvos.** `./balcao recon subir` sobe, em modo de produção, o Balcão como veio (sem as correções que ele já fez) e o Balcão com todas as correções de referência; `./balcao recon url` dá os endereços. O Balcão traz exposições do tipo das da 6.6; quantas e quais, ele descobre.
4. **Ativo.** katana com análise de JS, ffuf com `quickhits.txt` e `common.txt` (calibrado), um ffuf de rotas de API, httpx nos hosts. Leia o JS servido e o source map, se houver.
5. **Mapa.** `~/oficina/evidencias/mapa-superficie.md`: hosts, rotas (método, quem pode chamar), parâmetros, onde está o dinheiro, onde a autorização é decidida e cada exposição com a requisição que prova.
6. **Templates.** Dois templates nuclei próprios, em `~/oficina/evidencias/templates-12-1/`, para exposições que ele achou (o `.env` da 6.6 não conta). Rode contra as duas cópias.
7. **Juice Shop.** Crawl e fuzzing de novo; compare o que só o fuzzing achou.

Passa se `./balcao verificar 12.1` confirma que o mapa lista todas as exposições plantadas e que os dois templates disparam na cópia vulnerável e não na corrigida, e se o passivo ficou só no domínio dele. Ele mostra o mapa e a saída do nuclei.

Próxima: 12.2, Teste guiado, exploração com prova mínima e o agente como assistente. Gancho: hoje o mapa; na próxima, duas horas de teste com tempo marcado, e um agente de código ajudando sob uma regra: achado dele só entra se ele reproduzir à mão.
