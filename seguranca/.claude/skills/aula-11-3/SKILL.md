---
name: aula-11-3
description: Aula 11.3, Contêineres e imagens pelo lado de quem ataca. O segredo que continua na camada depois de apagado, o que hadolint e Trivy acham e não acham, rodar com o mínimo de privilégio e por que contêiner divide o kernel e não é VM. Carregue apenas quando o estado indicar esta aula.
user-invocable: false
---

# Aula 11.3: Contêineres e imagens

**Goal:** o aluno constrói uma imagem mínima, sem root e sem segredo em camada nenhuma, extrai da própria imagem o que achava que tinha apagado, varre a imagem sabendo o que a varredura não vê, roda o contêiner com o mínimo de privilégio e explica por que nada disso transforma contêiner em VM.

Contexto para discorrer, do seu jeito: a imagem é um pacote que você entrega. Trate toda imagem como publicada: quem lê o registro abre tudo com calma.

Revisão curta (a dona é a Infraestrutura 3.3; quem fez, pula). Base pequena e com versão fixada. Multi-stage: um estágio constrói, e só o resultado é copiado para o final, o único que vai na imagem. `USER node`, porque sem `USER` o processo é root. `.dockerignore` com `.env*`, `.git` e `node_modules`, porque `COPY . .` copia o que estiver na pasta. No Next.js, `output: 'standalone'` gera a pasta mínima para rodar.

A camada guarda tudo. Cada instrução que muda arquivo grava uma camada, e camada é arquivo `.tar` imutável. `COPY .env .` numa linha e `RUN rm .env` na outra não apaga: a segunda só registra "este nome sumiu". Dentro do contêiner, `ls` não mostra nada; na imagem, a camada anterior continua lá. Quem ataca roda `docker save`, abre os `.tar` e lê. O dive mostra o que entrou e saiu em cada camada, e `docker history --no-trunc`, os comandos, com o valor de um `ARG` usado num `RUN`. Por isso segredo não entra em `ENV`, `ARG` nem `COPY`. Segredo de **build** (token do registro privado, credencial para baixar algo) entra por `RUN --mount=type=secret,id=...`: o arquivo existe só durante aquele comando e não vai para camada nenhuma. Segredo de **execução** entra quando o contêiner sobe, pela plataforma ou pelo cofre (8.1). Multi-stage ajuda, desde que o `COPY --from` não traga o segredo junto e ninguém publique o estágio de build. E chave que já foi numa imagem publicada é chave vazada: rotaciona primeiro (8.2).

Varrer. O hadolint lê o Dockerfile e o shell dentro dele. Ele não reclama se você nunca escreveu `USER`. O `trivy config` reclama (regra DS-0002). O `trivy image` abre a imagem pronta e cruza pacotes do sistema e do `node_modules` com bases de vulnerabilidades, e procura segredos em todas as camadas, inclusive em arquivo que uma camada posterior apagou. Só que procura por formato conhecido: acha uma chave da AWS, passa direto por `WEBHOOK_SEGREDO=...` e por uma senha de banco na URL. Silêncio da ferramenta não é prova. Achado sem correção disponível: `--ignore-unfixed` não quebra o CI por ele, mas alguém decide (é alcançável? uma base menor resolve?) e escreve até quando espera. Correção só entra quando você reconstrói e sobe de novo. E scanner também é dependência com acesso às suas chaves. Em 19/03/2026, credenciais roubadas do próprio projeto Trivy serviram para publicar a versão 0.69.4 com ladrão de credenciais e reapontar quase todas as tags da `trivy-action`. Fixe por SHA (8.6).

Rodar com pouco. Root no contêiner já nasce reduzido: o Docker dá só alguns dos pedaços do poder de root, as *capabilities*. Um app web em porta alta não usa nenhuma: `--cap-drop ALL`. `no-new-privileges` impede ganhar privilégio por binário setuid. `--read-only` com `--tmpfs /tmp` tira do invasor o lugar de gravar a ferramenta dele (o Next.js grava cache em `.next/cache`; se o app usa, dê um tmpfs ali também). Limite de memória, CPU e processos. Rede interna quando ele não precisa de saída: invasor sem saída não manda o dado para fora. Nada disso evita a falha; encolhe o que ela rende.

Contêiner não é VM. Uma VM tem kernel próprio sobre um hipervisor. Contêiner é um processo do host com a visão recortada por namespaces e o consumo limitado por cgroups (o mecanismo é da Infraestrutura 3.2): todos falam com o **mesmo** kernel, e uma falha do kernel atravessa a parede. Pior é quando a porta é dada: `-v /var/run/docker.sock` entrega o daemon, que sobe outro contêiner com o disco do host montado; montá-lo "só leitura" não muda nada, a API continua aceitando ordens. `--privileged` devolve tudo que você tirou. O modo rootless roda o daemon sem root no host. Para código que você não escreveu, o degrau é gVisor ou microVM (9.5). Num cluster, três perguntas bastam a quem decide: o pod roda no nível `restricted` dos Pod Security Standards? O token da ServiceAccount é montado em pod que nem fala com a API? O RBAC dá mais do que o serviço usa? (Operar é da Infraestrutura 12.)

Sala e oficina. A 8.1, a 8.2, a 8.3, a 8.6 e a 9.5 já foram dadas: referencie. Fica para depois: a borda na frente do contêiner (11.4), o pipeline com o Trivy dentro (15.1).

## Marcos

`node .claude/scripts/trilha.js milestone 11.3 <id>`:

- `imagem-minima`: ele diz o que cada peça (base, multi-stage, `USER`, `.dockerignore`) tira do alcance de quem invadir.
- `camadas`: ele explica por que apagar na linha seguinte não apaga, e por onde o segredo deveria ter entrado. *Previsão, antes:* o Dockerfile faz `COPY . .`, com um `.env` na pasta, depois `RUN npm run build` e `RUN rm .env`. Dentro do contêiner, `ls -a` não mostra o `.env`. Quem baixar a imagem consegue lê-lo? E se as duas últimas linhas fossem um `RUN` só? Caça quem acha que a imagem é a foto do último estado.
- `varredura`: ele sabe qual ferramenta responde o quê e o que fazer com achado sem correção. *Conceito:* o Trivy passou sem achar segredo e sem crítico; o que isso prova e o que não prova? Caça quem lê relatório limpo como imagem limpa.
- `rodar-com-pouco`: ele monta a linha de execução com o mínimo e sabe o que cada opção tira do invasor.
- `container-nao-e-vm`: ele explica o kernel dividido e o socket. *Aplicação:* um cliente quer, na mesma VPS, um painel que reinicia contêineres (e pede o socket do Docker) e um serviço que executa scripts que os usuários enviam. O que você aceita, o que recusa, e o que põe no lugar? Caça quem resolve os dois com "roda em contêiner, então está isolado".

## Caso real

Codecov (2021). A imagem pública da versão auto-hospedada guardava, numa camada intermediária, a chave de uma conta de serviço do Google Cloud Storage. Um atacante a extraiu e, de 31 de janeiro a 1º de abril, alterou várias vezes o Bash Uploader, o script que os clientes rodavam no CI, para mandar a um servidor dele as variáveis de ambiente de cada execução. Quem descobriu foi um cliente que conferiu o hash do script. A correção foi a desta aula: chave revogada e imagens refeitas com multi-stage ou *squash*. Não é raro: um estudo de 2023 sobre 337.171 imagens, do Docker Hub e de registros privados, achou segredo em 8,5%.

## Laboratório

Na oficina, outra janela, com o Dockerfile do Balcão. É ★. Dive, hadolint e Trivy rodam por imagem fixada pelo kit.

1. Construa como está (`./balcao imagem antes`) e ataque: no dive, ache a camada em que algo entrou e a em que sumiu; com `docker save` e `tar`, leia o conteúdo. Rode `docker run --rm <imagem> id`.
2. Rode hadolint no Dockerfile e Trivy na imagem (vulnerabilidade, segredo e configuração). Anote o que **você** achou e a ferramenta não.
3. Corrija: multi-stage, `.dockerignore`, segredo de build por `--mount=type=secret`, `USER node`. Reconstrua (`./balcao imagem depois`) e repita os passos 1 e 2.
4. Rode com `--cap-drop ALL`, `--security-opt no-new-privileges`, `--read-only` e os tmpfs que o erro pedir. Confira `CapEff` zerado em `/proc/1/status` e faça um pedido na loja.

Passa se a imagem nova roda sem root, nenhuma camada tem o segredo (no dive e no `tar`, não só no Trivy), o Trivy não aponta crítico com correção disponível e o app funciona com o disco só de leitura (`./balcao verificar 11.3`).

Próxima: 11.4, Borda: WAF, DDoS, bots, cache e o caminho até a origem.
