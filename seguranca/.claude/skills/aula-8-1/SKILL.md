---
name: aula-8-1
description: Aula 8.1, Segredos. O que é segredo e o que é público por desenho, por onde segredo vaza num app Next.js + Supabase + LLM, onde deve morar, o que as chaves novas do Supabase mudam e a varredura com gitleaks e push protection. Carregue apenas quando o estado indicar esta aula.
user-invocable: false
---

# Aula 8.1: Segredos: o que é, onde mora, como vaza

**Goal:** o aluno separa o que é segredo do que é público por desenho, conhece todos os caminhos por onde um segredo sai de um app Next.js + Supabase + LLM, sabe onde ele deve morar e por que variável de ambiente não é cofre, entende o que as chaves novas do Supabase mudam para quem vaza, e acha segredos no próprio bundle e no histórico do próprio git.

Contexto para discorrer, do seu jeito: segredo é o valor que dá poder a quem o tem: quem segura, age. A chave publicável do Supabase identifica o projeto e não dá nada que o RLS não permita (a 5.2 mostrou); a publicável do Stripe também. São públicas por desenho: o sistema foi construído supondo que todos as têm. Segredo: a chave secreta do Supabase (`sb_secret_...` ou a legada `service_role`), que ignora o RLS; a chave do provedor de LLM, que gasta o seu dinheiro; o segredo do webhook (7.4), que forja pagamento; a `DATABASE_URL`, que fala com o Postgres sem passar por nada; a chave que assina JWT, que fabrica qualquer usuário (3.4). A regra do Next.js é mecânica: só variável com `NEXT_PUBLIC_` vai para o navegador, copiada como texto no build; no Vite, `VITE_`. O erro clássico do agente: a variável dá `undefined` no componente de cliente, ele renomeia para `NEXT_PUBLIC_SUPABASE_SERVICE_KEY`, o erro some e a chave vai a todo visitante.

Como vaza, do mais comum ao mais esquecido. Bundle e source map (6.6). Histórico do git: apagar o `.env` num commit novo não tira nada, o valor está a um `git log -p` de distância; e no GitHub, um commit que existiu num fork continua acessível pela rede de forks mesmo depois de o fork ser apagado (a Truffle Security chamou de *Cross Fork Object Reference*; o GitHub diz que é por desenho). Logs de build e de runtime: o `console.log(process.env)`, o erro que imprime a URL do banco. A Vercel mascara no log de build o valor de variável do tipo Secret com 32 caracteres ou mais; abaixo disso, ou no log de runtime, não. Imagem Docker: o `COPY . .` que leva o `.env`, a camada intermediária (11.3). HAR, print, issue. Prompt e configuração de agente: chave colada no chat, no `CLAUDE.md`, na configuração de um MCP; vai ao provedor e pode sair na resposta (9.x). APK: o binário é público.

Onde mora (revisão curta; a operação, com ambientes e entrega ao runtime, é da Infraestrutura 8.3, quem fez pula). Na plataforma: na Vercel, o tipo Secret é só escrita depois de salvo (ninguém lê de volta pelo painel; troca-se por um valor novo). Cofre (Infisical, Doppler, AWS Secrets Manager) quando há vários serviços: um lugar, com registro de quem leu. Supabase Vault para segredo usado dentro do banco. Variável de ambiente não é cofre: o 12factor a recomenda para tirar configuração do código, mas qualquer código do processo a lê, inclusive a dependência maliciosa da 8.3, e ela aparece em dump de erro. A doc do Next.js manda só a camada de acesso a dados tocar em `process.env`.

As chaves novas do Supabase (a migração é da Infraestrutura 4.2; aqui, o que muda para quem vaza). Publicável (`sb_publishable_`) e secreta (`sb_secret_`) são strings curtas, não JWTs. A secreta é recusada com 401 quando a requisição chega com `User-Agent` de navegador: proteção contra o erro mais comum, não fronteira (um `curl` não manda esse cabeçalho). Dá para ter uma secreta por componente. As legadas `anon` e `service_role` são JWTs assinados por um segredo compartilhado, e o Supabase anunciou a descontinuação delas no início de 2027. A armadilha: criar as novas não revoga as velhas; os dois sistemas funcionam juntos até alguém desligar as legadas. Quem migrou e não desligou continua com a `service_role` antiga valendo.

Varredura. gitleaks procura por regex e entropia (aleatoriedade: `a8F!kQ2z...` tem mais que `password123`) no diretório ou no histórico, como pre-commit e no CI. trufflehog vai além: testa a credencial no provedor e diz se ela está viva; só nas suas, porque testar credencial alheia é usá-la (1.4). O GitHub tem secret scanning e push protection: para pessoas, ligada por padrão contra push com segredo reconhecido em repositório público; por repositório, desligada por padrão e dependente do GitHub Secret Protection. Ela só reconhece padrões conhecidos de provedor (e os genéricos e personalizados, se ligados): segredo seu sem formato de provedor passa.

Sala e oficina. A 2.1, a 3.4, a 5.2, a 6.6 e a 7.4 já foram dadas: referencie. Fica para depois: rotação (8.2), o postinstall que lê o ambiente (8.3), a regra de SAST (8.4), o agente lendo `.env` (10.2), camada de imagem (11.3).

## Marcos

`node .claude/scripts/trilha.js milestone 8.1 <id>`:

- `segredo-x-publico`: ele classifica cada chave do sistema dele pelo que ela faz sozinha e sabe que o prefixo `NEXT_PUBLIC_`/`VITE_` publica. *Conceito:* a chave publicável do Supabase está no JavaScript de qualquer visitante; por que isso não é vazamento, e o que transformaria em vazamento? Caça quem acha que "pública" quer dizer "inofensiva sempre", esquecendo que ela vale exatamente o que o RLS deixa.
- `como-vaza`: ele lista bundle, histórico e forks, logs, imagem, prompt e binário, e sabe que apagar não desfaz. *Previsão, antes:* você commitou o `.env`, percebeu em dez minutos e fez outro commit apagando. O repositório é público. O que um estranho consegue? Caça quem acha que o commit seguinte apaga o anterior.
- `onde-mora`: ele sabe o papel da plataforma, do cofre e do Vault, e por que variável de ambiente não é cofre.
- `chaves-supabase`: ele sabe o que a secreta nova tem de diferente e que criar as novas não revoga as legadas. *Aplicação:* um cliente seu migrou para as chaves novas em outubro e a `service_role` antiga estava num repositório que já foi público. Ele está seguro? O que você confere no painel? Caça quem acha que migrar é revogar.
- `varredura`: ele roda gitleaks no histórico e sabe o que a push protection pega e o que deixa passar.

## Caso real

Truffle Security, fevereiro de 2025: no arquivo de dezembro de 2024 do Common Crawl (2,67 bilhões de páginas, base de treino de LLMs), 11.908 segredos que ainda autenticavam, de 219 tipos, escritos em HTML e JavaScript de front-end; o mais comum, cerca de 1.500 chaves do Mailchimp. Segredo no front-end não vazou para "quem abrir o DevTools": foi arquivado e entrou no treino de modelos. Não há como apagar; o remédio é rotacionar (8.2).

## Laboratório

Na oficina, outra janela. É ★. Nada de segredo real no chat nem na evidência.

1. **WrongSecrets.** Suba pelo kit (`~/oficina/kit/wrongsecrets`, imagem `jeroenwillemsen/wrongsecrets` na variante sem vault, versão fixada pelo kit) e abra no navegador do Burp. Resolva três desafios que rodam sem nuvem: segredo no código, no contêiner e no que o navegador recebe.
2. **Histórico.** No vulnerable-node (`~/alvos`), faça o lab 12: ache o token que um commit "apagou".
3. **Seus repositórios.** No host, `git bundle create <nome>.bundle --all` para cada um; leve com `multipass transfer` e clone do bundle na caixa, sem token. Rode o gitleaks (imagem do kit) com `git`, `--redact` e `--report-path` em `~/oficina/evidencias/`. Para saber se algo está vivo, trufflehog com `--results=verified`, só nos seus.
4. **Bundle.** Suba o Balcão em modo de produção (`./balcao subir --producao`) e rode `~/oficina/kit/lab-8-1/varrer-bundle.sh` contra ele e contra o seu app publicado: ele baixa os chunks de JavaScript e procura `sk-`, `sb_secret_`, `service_role` e `eyJ`. Todo `eyJ` é um JWT: leia o `role` no meio; `anon` é público por desenho. No Balcão há uma chave que não devia estar lá: ache a origem, corrija e rode `./balcao verificar 8.1`.

Ele mostra: os três desafios, a lista do gitleaks com a decisão de cada item (falso positivo, rotacionar, remover; com motivo), a varredura do bundle e o `conferir`. Passa se cada item tem decisão, nenhum valor real é "removido" sem ser rotacionado antes, e o bundle do Balcão fica limpo.

Próxima: 8.2, Vazou: rotação, gestão de chaves e inventário criptográfico.
