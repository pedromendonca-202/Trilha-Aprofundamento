# Referências, aula 11.3

Formato dos itens: bullet de três linhas, título, link, por que vale. É esse formato
que o `REFERENCIAS.md` da raiz lê. A prosa fora dos bullets é instrução para você,
o tutor, e não chega ao aluno.

Todas as URLs foram conferidas em 14/12/2026. Os comportamentos do hadolint (não reclama de `USER` ausente), do `trivy config` (regra DS-0002) e do `trivy image` (acha chave da AWS em arquivo apagado por camada posterior, não acha segredo de formato próprio) foram testados em 13 e 14/12/2026 com o Trivy 0.77.0; nesse segundo dia também foram rodados o Dockerfile do marco `imagem-minima` (Next.js 16.5.1), a cópia do `.env` pelo `standalone`, a leitura das camadas com `tar`, a linha de execução de `rodar-com-pouco` e o socket montado com `:ro`. Versão nova pode mudar: se o laboratório mostrar outra coisa, vale o laboratório.

## Citadas

Link solto no parágrafo em que o assunto aparece. Sem convite, sem cerimônia, sem parar a aula.

**marco `imagem-minima`**

- **Docker, *Multi-stage builds*** — Docker Docs · ~6 min de leitura
  https://docs.docker.com/build/building/multi-stage/
  O mecanismo em dois exemplos: só o último estágio vai na imagem, e `COPY --from` escolhe o que passa.

- **Next.js, *output*, seções "Automatically Copying Traced Files" e "Environment variable files"** — documentação oficial · ~4 min (as seções)
  https://nextjs.org/docs/app/api-reference/config/next-config-js/output
  O `standalone`: a pasta mínima para rodar, o que ele não copia sozinho (`public` e `.next/static`) e o que copia sem avisar, o `.env` e o `.env.production`. Vale de novo no marco `camadas`.

**marco `camadas`**

- **Docker, *Build secrets*** — Docker Docs · ~8 min de leitura
  https://docs.docker.com/build/building/secrets/
  A frase que decide: argumento de build e variável de ambiente são inadequados para segredo. E o `--mount=type=secret`, com os dois passos (passar no comando, usar no `RUN`).

- **wagoodman/dive** — GitHub, licença MIT · ~3 min no README
  https://github.com/wagoodman/dive
  O visor de camadas do laboratório. Ele mostra nomes de arquivo, não o conteúdo: para ler, `docker save` e `tar`.

- **Docker, *docker image save*** — Docker Docs · 1 min
  https://docs.docker.com/reference/cli/docker/image/save/
  O comando do ataque da aula é um comando comum: grava a imagem inteira, com todas as camadas, num `.tar`.

**marco `varredura`**

- **hadolint/hadolint** — GitHub, licença GPL-3.0 · ~3 min no README
  https://github.com/hadolint/hadolint
  O lint do Dockerfile, com o ShellCheck dentro dos `RUN`; a tabela de regras diz o que ele olha, e por ausência o que não olha.

- **Trivy, *Secret scanning*** — trivy.dev · ~5 min de leitura
  https://trivy.dev/docs/latest/guide/scanner/secret/
  Como a busca por segredo funciona (regras por formato, com as suas próprias regras como opção): é o que explica o relatório limpo com segredo dentro.

- **Trivy, *Filtering*** — trivy.dev · ~6 min de leitura
  https://trivy.dev/latest/docs/configuration/filtering/
  Severidade, `--ignore-unfixed`, arquivo de exceções e VEX: o jeito de aceitar um achado por escrito em vez de desligar o scanner.

- **Aqua Security, *GHSA-69fq-xp46-6x23*** — GitHub Security Advisory do Trivy, mar/2026 · ~6 min de leitura
  https://github.com/aquasecurity/trivy/security/advisories/GHSA-69fq-xp46-6x23
  O scanner como vítima de cadeia de suprimentos: as versões maliciosas (0.69.4 a 0.69.6), as tags reapontadas, quem não foi afetado por fixar o SHA e a exceção dos SHAs anteriores a 09/04/2025.

**marco `rodar-com-pouco`**

- **OWASP, *Docker Security Cheat Sheet*, regras 2, 3, 4, 7 e 8** — OWASP Cheat Sheet Series · ~10 min (as cinco regras)
  https://cheatsheetseries.owasp.org/cheatsheets/Docker_Security_Cheat_Sheet.html
  Usuário, capabilities, `no-new-privileges`, limites e disco só de leitura, cada uma com o equivalente no compose e no Kubernetes.

**marco `container-nao-e-vm`**

- **Docker, *Docker Engine security*** — Docker Docs · ~10 min de leitura
  https://docs.docker.com/engine/security/
  O que namespaces e capabilities garantem, e por que quem controla o daemon controla o host. A regra 1 da folha da OWASP completa: socket montado só para leitura continua sendo a API inteira.

- **Docker, *Rootless mode*** — Docker Docs · ~5 min de leitura
  https://docs.docker.com/engine/security/rootless/
  O daemon e os contêineres sem root no host, com os pré-requisitos.

- **Kubernetes, *Pod Security Standards*** — kubernetes.io · ~8 min de leitura
  https://kubernetes.io/docs/concepts/security/pod-security-standards/
  Os três níveis (Privileged, Baseline, Restricted). O Restricted é a linha de execução desta aula escrita como política de cluster.

- **Kubernetes, *Role Based Access Control Good Practices*** — kubernetes.io · ~8 min de leitura
  https://kubernetes.io/docs/concepts/security/rbac-good-practices/
  As outras duas perguntas do cluster: menor privilégio no RBAC e não montar token de ServiceAccount onde ninguém usa.

**Caso real**

- **Codecov, *Post-Mortem / Root Cause Analysis (April 2021)*** — about.codecov.io, 2021 · ~8 min de leitura
  https://about.codecov.io/apr-2021-post-mortem/
  A causa numa linha, escrita pela empresa: a chave HMAC saiu de uma camada intermediária da imagem pública. Leia também o que mudaram depois, na parte sobre "Docker Layer Attacks".

- **Codecov, *Bash Uploader Security Update*** — about.codecov.io, 15/04/2021 · ~8 min de leitura
  https://about.codecov.io/security-update/
  As datas, o que o script alterado mandava para fora e o cliente que conferiu o hash: a defesa da 6.5 funcionando.

- **Markus Dahlmanns e outros, *Secrets Revealed in Container Images: An Internet-wide Study on Occurrence and Impact*** — arXiv 2307.03958, jul/2023 · 3 min (o resumo)
  https://arxiv.org/abs/2307.03958
  De onde vem o 8,5%: 52.107 chaves privadas e 3.158 segredos de API em imagens que qualquer um baixava.

## Sugeridas

Regra do relógio: curto (até uns cinco minutos) pode pausar a aula colado ao marco; longo, um só, no fechamento.

**marco `camadas`**

- **Anthony Sottile, *docker: secrets at build time!*** — YouTube, canal anthonywritescode, 07/06/2023 · trecho de 2 min 56 s, de 0:46 a 3:42
  https://www.youtube.com/watch?v=aK6sJDOn2Hc&t=46&hl=en&persist_hl=1
  Os dois jeitos errados, `ARG` e `COPY`, mostrados na tela com o segredo aparecendo depois. O resto do vídeo (8 min 21 s no total) mostra o `--mount=type=secret`.

- **Depot, *What Are Docker Layers Anyway?*** — YouTube, 05/08/2024 · 6 min 35 s
  https://www.youtube.com/watch?v=tQgpBRfr5EY&hl=en&persist_hl=1
  Uma imagem aberta camada por camada, com o dive. Passa um pouco do relógio: para quem não visualizou a pilha só com a conversa.

**marco `container-nao-e-vm`**

- **PowerCert, *Virtual Machines vs Containers*** — YouTube, 28/12/2022 · 8 min 57 s
  https://www.youtube.com/watch?v=eyNBf1sqdBQ&hl=en&persist_hl=1
  Animação para quem está vendo a diferença pela primeira vez. É o mesmo vídeo da 0.2: se ele já viu, pule. Fica melhor depois da aula do que no meio.

**fechamento**

- **Liz Rice, *Containers From Scratch*, GOTO 2018** — YouTube, canal GOTO Conferences, 29/06/2018 · 42 min 53 s
  https://www.youtube.com/watch?v=8fi7uSYlOdc&hl=en&persist_hl=1
  Ela escreve um contêiner ao vivo em poucas linhas de Go. Depois disso, "contêiner é um processo do host com a visão recortada" deixa de ser frase.

A aula 2 do MIT 6.566, que está na 9.5, é a continuação para quem quer gVisor e máquinas virtuais no mesmo fôlego. Não ofereça as duas no mesmo dia.
