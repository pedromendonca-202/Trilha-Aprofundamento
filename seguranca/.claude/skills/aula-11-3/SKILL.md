---
name: aula-11-3
description: Aula 11.3, Contêineres e imagens pelo lado de quem ataca. O segredo que continua na camada depois de apagado, o que hadolint e Trivy acham e não acham, rodar com o mínimo de privilégio e por que contêiner divide o kernel e não é VM. Carregue apenas quando o estado indicar esta aula.
user-invocable: false
---

# Aula 11.3: Contêineres e imagens

**Goal:** o aluno constrói uma imagem mínima, sem root e sem segredo em camada nenhuma, extrai da própria imagem o que achava que tinha apagado, varre a imagem sabendo o que a varredura não vê, roda o contêiner com o mínimo de privilégio e explica por que nada disso transforma contêiner em VM.

Contexto para discorrer, do seu jeito: "funciona em contêiner" virou sinônimo de "está arrumado". O agente escreve o Dockerfile, a imagem sobe, o site abre. Agora faça a pergunta de quem ataca: e se eu baixasse essa imagem? Uma imagem é um arquivo que você entrega. Ela passa pelo registro de imagens (o Docker Hub ou outro), pelo CI, pela máquina de cada pessoa do time. Quem a tem não precisa rodar nada: abre com calma, como quem abre um `.zip`, e lê tudo que está dentro, inclusive o que você jura que apagou.

A aula segue a vida do contêiner. O que vai dentro da imagem. O que ficou nela sem você ver. O que as ferramentas acham e o que deixam passar. Como rodar dando pouco poder. E, no fim, o limite de tudo isso: até onde a parede do contêiner aguenta.

Fica para depois: a borda na frente do contêiner (11.4) e a varredura dentro do pipeline (15.1). Construir boas imagens é da Infraestrutura 3.3, e o mecanismo do isolamento, da 3.2: quem fez as duas passa rápido pelo primeiro marco e pelo último.

## Antes de começar

- **Imagem e contêiner:** a imagem é o pacote parado, com o programa e tudo de que ele precisa. O contêiner é esse pacote rodando. De uma imagem saem quantos contêineres você quiser.
- **Dockerfile:** a receita da imagem, linha por linha. `FROM` escolhe de onde partir, `COPY` traz arquivos, `RUN` executa um comando durante a montagem.
- **root:** o usuário que pode tudo numa máquina Linux. Dentro do contêiner também existe um.
- **Segredo** (8.1): o valor que abre alguma coisa. Se vazou, a primeira medida é trocar (8.2), não apagar.

## Como explicar

### imagem-minima

**Comece por:** "quem é o seu programa, dentro do contêiner?". Se houver uma imagem dele à mão, rode `docker run --rm --entrypoint id <imagem>`. A resposta quase sempre é `uid=0(root)`, e quase ninguém escolheu isso.

**A ideia:** imagine que alguém já conseguiu executar um comando dentro do contêiner, por uma falha do app. O que ele encontra lá? Tudo que está na imagem trabalha para ele: o compilador, o `curl`, o código-fonte, o `.git`, um `.env` esquecido. Imagem mínima é deixar essa pessoa numa sala vazia. Quatro peças fazem isso, e cada uma tira uma coisa:

| Peça | O que faz | O que tira do invasor |
|---|---|---|
| **base pequena**, com versão fixada | parte de um sistema enxuto (`-slim`) | programas prontos para usar, e falhas de pacotes que você nem usa |
| **multi-stage** | uma etapa constrói; só o resultado passa para a outra, que vira a imagem | código-fonte, ferramentas de build |
| **`USER node`** | o programa deixa de ser root | o poder de mudar arquivos do sistema |
| **`.dockerignore`** | lista o que o `COPY . .` não deve levar | `.env`, `.git`, `node_modules` da sua máquina |

**Mostre:** um app Next.js. No `next.config.ts` do projeto há a linha `output: 'standalone'`, que faz o build gerar uma pasta só com o necessário para rodar.

```dockerfile
# estágio 1: a cozinha. Fica para trás
FROM node:24-slim AS build
WORKDIR /app
COPY package*.json ./
RUN npm ci
COPY . .
RUN npm run build

# estágio 2: o prato. Só isto vira imagem
FROM node:24-slim
WORKDIR /app
ENV NODE_ENV=production HOSTNAME=0.0.0.0
COPY --from=build /app/.next/standalone ./
COPY --from=build /app/.next/static ./.next/static
COPY --from=build /app/public ./public
USER node
EXPOSE 3000
CMD ["node", "server.js"]
```

```
# .dockerignore
.env*
.git
node_modules
.next
```

Repare em duas coisas. O segundo `FROM` recomeça do zero, e só entra o que um `COPY --from` buscar. E os arquivos pertencem ao root, mas quem roda é o `node`: um invasor lê o código do app e não consegue alterá-lo.

**Onde confunde:** "sem `USER`, o Docker escolhe um usuário comum". Não: sem `USER`, o processo é o usuário que a base trouxe, e quase sempre é o root. A imagem oficial do Node já traz o usuário `node` pronto; falta só pedir.

**Se ele travar:** uma cozinha de restaurante e o prato. Você precisa de facas, fogão e cascas para cozinhar. Nada disso vai à mesa.

**Para ir mais fundo:** fixar a versão tem graus. `node:24-slim` anda sozinha quando sai correção, e muda sem avisar; a versão inteira com o *digest* (`@sha256:...`) não muda nunca, e aí alguém precisa atualizá-la. Para produção, o segundo, com um robô que propõe a troca (8.3). `COPY package*.json` antes do resto não é segurança: é para o Docker reaproveitar a instalação quando só o código mudou.

### camadas

**Comece por:** a pergunta de previsão do marco. Escreva o Dockerfile na tela e deixe ele se comprometer.

**A ideia:** parece que a imagem é uma foto do estado final. Ela é outra coisa: uma **pilha de camadas**. Cada instrução que muda arquivo grava uma, com *só o que mudou*, e nenhuma é alterada depois. O que você vê no contêiner é a pilha olhada de cima.

Então apagar não tira da pilha. A linha `RUN rm .env` grava uma camada nova com um recado: "daqui para cima, finja que este arquivo não existe". De cima, sumiu. Na camada de baixo, continua inteiro.

**Mostre:** saídas reais, com segredos inventados.

```dockerfile
FROM node:24-slim
WORKDIR /app
# a pasta tem um .env
COPY . .
RUN npm run build
RUN rm .env
CMD ["node", "servidor.js"]
```

```
$ docker run --rm loja:antes ls -a
.  ..  Dockerfile  package.json  servidor.js           ← limpo, aparentemente

$ docker save loja:antes -o loja.tar                   ← a imagem inteira vira um arquivo
$ mkdir pilha && tar -xf loja.tar -C pilha
$ for c in pilha/blobs/sha256/*; do tar -xOf "$c" app/.env 2>/dev/null; done
DATABASE_URL=postgres://loja:senha-ficticia@db/loja
WEBHOOK_SEGREDO=segredo-ficticio-123
```

Nenhuma ferramenta de ataque: `docker save` e `tar`. Se ele abrir a camada do `rm`, acha o recado, um arquivo vazio chamado `.wh..env` (de *whiteout*, corretivo).

E juntar as duas linhas num `RUN npm run build && rm .env`? Também não resolve, porque quem trouxe o arquivo foi o `COPY`, e a camada dele já estava gravada. Só resolve **não entrar**. Três caminhos, conforme o segredo:

1. **O build não precisa dele:** `.dockerignore`. É o caso da maioria.
2. **O build precisa** (token para baixar um pacote privado): ele é emprestado, só durante um comando, e não vai para camada nenhuma.

```dockerfile
COPY package*.json .npmrc ./
RUN --mount=type=secret,id=token_registro \
    NPM_TOKEN="$(cat /run/secrets/token_registro)" npm ci
```

```
docker build --secret id=token_registro,src=../token.txt -t loja .
```

   O `.npmrc` precisa chegar antes do `npm ci`, porque é ele que liga o token ao registro: traz a linha `//registry.npmjs.org/:_authToken=${NPM_TOKEN}`, com o nome da variável e nunca o valor.

   E repare no `../`: o arquivo do token fica **fora** da pasta do projeto. Dentro dela, o `COPY . .` o levaria para uma camada, e o cuidado todo teria sido à toa. Dá também para não ter arquivo nenhum: com `--secret id=token_registro,env=NPM_TOKEN`, o Docker lê a variável do seu terminal.

3. **O programa precisa quando roda** (senha do banco): entra quando o contêiner sobe, pela plataforma ou pelo cofre (8.1). Nunca na imagem.

**Onde confunde:** três atalhos que parecem seguros. **`ARG`:** "é só um argumento do build". O valor usado num `RUN` fica escrito no histórico, e `docker history --no-trunc` mostra. **`ENV`:** fica gravado na configuração da imagem. **"Uso multi-stage, então o primeiro estágio some":** some, menos o que você copiou dele. `COPY --from=build /app ./` traz a pasta inteira, com o `.env` junto. E quem publica o próprio estágio de build (`docker build --target build`) entrega a cozinha inteira.

**Se ele travar:** folhas de papel vegetal empilhadas. Você desenhou um segredo na terceira folha e colou um adesivo branco na quinta. De cima, não se vê. Quem recebe a pilha levanta as folhas.

**Para ir mais fundo:**
- **A pegadinha do Next.js.** O `standalone` do marco anterior copia sozinho o `.env` e o `.env.production` para dentro da pasta que você leva ao segundo estágio. É documentado e foi testado para esta aula: multi-stage caprichado, e o `.env` aparece em `/app/.env` na imagem final. O que segura é o `.dockerignore`, porque o arquivo nem chega ao build.
- No `.dockerignore`, `.env*` vale só para a raiz da pasta. Em repositório com vários projetos, use `**/.env*`. E, sem o arquivo no build, as variáveis `NEXT_PUBLIC_` precisam chegar de outro jeito: essas podem ir por `ARG`, porque já são públicas (8.1).
- O **dive** mostra, camada por camada, que arquivos entraram e saíram. Ele mostra nomes; para ler o conteúdo, `docker save` e `tar`.
- Chave que já esteve numa imagem publicada é chave vazada: primeiro se troca (8.2), depois se refaz a imagem. Apagar a *tag* do registro não recolhe as cópias baixadas.

### varredura

**Comece por:** a pergunta de conceito do marco, com a imagem que ele acabou de abrir: "passei o Trivy nessa imagem. Ele vai achar os dois segredos?". Depois mostre.

**A ideia:** há dois tipos de ferramenta, e cada uma responde a uma pergunta.

- O **hadolint** lê a **receita**. Diz se o Dockerfile segue boas práticas e se o shell dentro dos `RUN` tem erro.
- O **Trivy** lê **o que saiu do forno** (e também a receita, se você pedir). Compara os pacotes da imagem com listas de falhas conhecidas e procura segredos em todas as camadas, inclusive nos arquivos apagados depois.

Parece completo. O limite está em como ele procura segredo: pelo **formato**. Uma chave da AWS começa com `AKIA` e tem tamanho certo; dá para reconhecer. A senha do seu banco e um `WEBHOOK_SEGREDO` que vocês inventaram não se parecem com nada.

**Mostre:** a mesma imagem, duas vezes. Na segunda, o `.env` ganhou uma chave da AWS inventada. Trivy 0.77.0, saídas encurtadas.

```
$ trivy image --scanners secret --input loja.tar
(nenhum segredo encontrado)                     ← e você leu os dois com um tar

$ trivy image --scanners secret --input loja-com-aws.tar
/app/.env (secrets)
Total: 2 (CRITICAL: 2)
CRITICAL: AWS (aws-access-key-id)               ← achou, mesmo apagado por outra camada
   1   DATABASE_URL=postgres://loja:senha-ficticia@db/loja     ← passou reto, duas linhas acima
   2   WEBHOOK_SEGREDO=segredo-ficticio-123                    ← idem
   3 [ AWS_ACCESS_KEY_ID=********************
```

O silêncio quer dizer "nada conhecido apareceu". Não quer dizer "está limpa".

O mesmo vale para a receita. Num Dockerfile sem `USER`, o hadolint não reclama da falta; o `trivy config` reclama (regra `DS-0002`). Cada ferramenta tem o seu ponto cego.

E quando o Trivy acha uma falha **sem correção disponível**? Bloquear o deploy para sempre não dá; ignorar em silêncio também não. A opção `--ignore-unfixed` tira esses achados da frente do CI, e alguém responde por escrito: isso é alcançável no meu app? Uma base menor não teria esse pacote? Até quando eu espero?

**Onde confunde:** "saiu a correção do OpenSSL, então já estou protegido". A imagem é uma foto; ninguém atualiza por dentro. A correção só chega quando você **reconstrói a imagem e sobe de novo**. Por isso a varredura também roda em imagem que já está no ar: ela não mudou, a lista de falhas sim.

**Se ele travar:** o detector de metais do aeroporto. Ótimo com metal. Uma faca de cerâmica passa, e o silêncio do portal não é prova de que a mala está vazia.

**Para ir mais fundo:** o scanner também é dependência, e das que enxergam as suas chaves. Em 19/03/2026, alguém com credenciais roubadas do próprio projeto publicou um Trivy 0.69.4 com ladrão de credenciais e reapontou 76 das 77 tags da `trivy-action` para código malicioso; três dias depois saíram imagens falsas 0.69.5 e 0.69.6. Quem fixava a ação por SHA (8.6) ficou de fora, com uma exceção que ensina: SHAs antigos, anteriores a abril de 2025, chamavam por dentro outra ação, a `setup-trivy`, pela tag, e essa também foi trocada. Fixar a sua linha não fixa o que ela chama.

Dá para ensinar ao Trivy os formatos de vocês, com regras próprias; e dar aos segredos da casa um prefixo reconhecível, como `lojaseg_`, deixa qualquer ferramenta capaz de achá-los.

### rodar-com-pouco

**Comece por:** "o seu app web precisa mudar as regras de rede da máquina? Gravar em `/usr/bin`? Criar dez mil processos?". Não. Então por que ele pode?

**A ideia:** a imagem decidiu o que há na sala. A linha de execução decide o que o programa **pode fazer** nela. Aqui a suposição é a mais útil da segurança: um dia, alguém entra. O que você corta hoje é o que ele não terá.

O Linux divide o poder do root em cerca de 40 pedaços, chamados **capabilities**: um para mexer na rede, um para mudar o dono de arquivos, e assim por diante. O Docker já entrega só 14. Um app web numa porta alta não precisa de nenhum.

**Mostre:**

```
docker run -d --name loja \
  --cap-drop ALL \
  --security-opt no-new-privileges \
  --read-only --tmpfs /tmp \
  --memory 512m --cpus 1 --pids-limit 100 \
  -p 127.0.0.1:3000:3000 \
  loja:depois
```

| Opção | O que faz | O que o invasor perde |
|---|---|---|
| `--cap-drop ALL` | tira os 14 pedaços que sobravam | mexer na rede, trocar dono de arquivo |
| `no-new-privileges` | ninguém ganha poder no meio do caminho | virar root por um programa como o `sudo` |
| `--read-only`, `--tmpfs /tmp` | disco só de leitura; `/tmp` vive na memória | trocar o código do app, deixar uma porta dos fundos |
| memória, CPU e processos | um teto | derrubar o servidor inteiro, minerar moeda à vontade |
| `127.0.0.1:` no `-p` | só a própria máquina alcança (11.2) | o caminho que não passa pelo proxy |

A prova, por dentro:

```
$ docker exec loja grep -E 'CapBnd|CapEff|NoNewPrivs' /proc/1/status
CapEff:     0000000000000000        ← o poder que ele tem
CapBnd:     0000000000000000        ← o máximo que conseguiria ter
NoNewPrivs: 1

o app tenta gravar um arquivo em /app:   EROFS   ← "sistema de arquivos só de leitura"
o mesmo app, sem as opções, como root:   gravou
```

Falta uma opção que não está na linha: se o serviço não precisa falar com a internet, uma rede interna (0.2) tira o caminho por onde o dado sairia.

**Onde confunde:** "então não preciso corrigir a falha do app". Nada disso evita a invasão; encolhe o que ela rende. O banco que o app alcança, o invasor também alcança, com a senha do app.

**Se ele travar:** um funcionário novo no primeiro dia. Você não duvida dele. Mesmo assim, não entrega a chave do cofre, a senha do banco e o carro da empresa.

**Para ir mais fundo:**
- O que o `no-new-privileges` desliga chama-se *setuid*: programas, como o `sudo`, que rodam com o poder do dono do arquivo, e não de quem chamou.
- Só com `USER node`, o `CapEff` já aparece zerado; o `CapBnd` continua cheio até você usar `--cap-drop ALL`. Olhe os dois.
- Com `--read-only`, o app reclama do lugar que precisa gravar. No Next.js, costuma ser o cache: acrescente `--tmpfs /app/.next/cache:uid=1000`. Com a imagem desta aula isso vale até sem `--read-only`, porque a pasta é do root e quem roda é o `node`; só faz diferença em página que se regenera e no otimizador de imagens. Dê o lugar que o erro pedir, e nenhum a mais.
- No compose, são `cap_drop`, `security_opt`, `read_only`, `tmpfs`, `mem_limit`, `cpus` e `pids_limit`. Num cluster Kubernetes, quem exige quase tudo isso é o nível `restricted` dos *Pod Security Standards*.

### container-nao-e-vm

**Comece por:** "dois contêineres, um com Debian e outro com Alpine. Quantos kernels estão rodando?". Um. O mesmo da máquina.

**A ideia:** o **kernel** é o centro do sistema, o programa que controla memória, disco e rede e atende os pedidos de todos os outros. Uma máquina virtual traz o próprio. Um contêiner, não: ele é um **processo comum da máquina**, com antolhos. Enxerga só os seus arquivos, os seus processos e a sua rede. Mas cada arquivo que abre e cada memória que pede vão para o mesmo kernel que atende todo mundo.

Daí saem duas consequências. Uma falha **nesse kernel** atravessa a parede, porque os dois lados da parede falam com ele. E a parede tem portas que o próprio dono abre.

**Mostre:** duas coisas, rodadas para esta aula. Primeiro, o kernel comum:

```
$ docker run --rm node:24-slim uname -r       6.6.87.2-microsoft-standard-WSL2
$ docker run --rm postgres:17  uname -r       6.6.87.2-microsoft-standard-WSL2
```

Isto rodou num Windows. Ali, e no macOS, "a máquina" dos contêineres é uma VM Linux pequena que o Docker Desktop mantém, e o kernel que aparece é o dela. Numa VPS com Linux, é o kernel do próprio servidor.

Depois, a porta que mais se abre sem pensar. O arquivo `/var/run/docker.sock` é por onde se dão ordens ao Docker. Painéis pedem para montá-lo. Vamos montá-lo "só para leitura":

```
$ docker run --rm -v /var/run/docker.sock:/var/run/docker.sock:ro docker:cli \
    docker run --rm -v /:/host:ro node:24-slim ls /host
bin  boot  etc  home  root ...                ← o disco da máquina, inteiro
```

No Docker Desktop, a lista sai um pouco diferente, porque o disco é o da VM do Docker. Na VPS, é o do servidor, com os dados de todo mundo.

O contêiner de dentro **mandou o Docker criar outro**, com o disco do host montado. O `:ro` protege o arquivo do socket, não as ordens que passam por ele. Quem fala com o Docker é root na máquina. Do mesmo jeito, `--privileged` devolve de uma vez tudo o que o marco anterior tirou.

**Onde confunde:** "está em contêiner, então está isolado". Isolado de quê? Para separar dois programas **seus**, basta. Para rodar código que você **não escreveu**, não: aí o degrau é pôr outro kernel no meio, com gVisor, ou dar um a cada cliente, com microVM. A 9.5 mostrou as caixas.

**Se ele travar:** quartos de uma república e casas separadas. No quarto você tem porta e chave, mas o encanamento é um só. Um vazamento no cano do prédio molha todos. A VM é a casa com cano próprio. E montar o socket do Docker é dar a chave do zelador a um dos quartos.

**Para ir mais fundo:**
- Os antolhos têm nome: **namespaces** recortam o que o processo vê, e **cgroups** limitam quanto ele consome (Infraestrutura 3.2).
- O modo **rootless** roda o próprio Docker sem root na máquina. Quem escapar cai num usuário comum.
- Se um painel precisa mesmo de reiniciar contêineres, dá para pôr na frente do socket um intermediário que só aceita as ordens de uma lista.
- Num cluster, três perguntas bastam a quem decide: o *pod* roda no nível `restricted`? O token da *ServiceAccount*, a credencial para falar com o cluster, é montado em pod que nem precisa dele? O RBAC dá mais do que o serviço usa? Operar isso é da Infraestrutura 12.

## Marcos

`node .claude/scripts/trilha.js milestone 11.3 <id>`:

- `imagem-minima`: ele diz o que cada peça (base, multi-stage, `USER`, `.dockerignore`) tira do alcance de quem invadir.
- `camadas`: ele explica por que apagar na linha seguinte não apaga, e por onde o segredo deveria ter entrado. *Previsão, antes:* o Dockerfile faz `COPY . .`, com um `.env` na pasta, depois `RUN npm run build` e `RUN rm .env`. Dentro do contêiner, `ls -a` não mostra o `.env`. Quem baixar a imagem consegue lê-lo? E se as duas últimas linhas fossem um `RUN` só? Caça quem acha que a imagem é a foto do último estado.
- `varredura`: ele sabe qual ferramenta responde o quê e o que fazer com achado sem correção. *Conceito:* o Trivy passou sem achar segredo e sem crítico; o que isso prova e o que não prova? Caça quem lê relatório limpo como imagem limpa.
- `rodar-com-pouco`: ele monta a linha de execução com o mínimo e sabe o que cada opção tira do invasor.
- `container-nao-e-vm`: ele explica o kernel dividido e o socket. *Aplicação:* um cliente quer, na mesma VPS, um painel que reinicia contêineres (e pede o socket do Docker) e um serviço que executa scripts que os usuários enviam. O que você aceita, o que recusa, e o que põe no lugar? Uma boa resposta: não entrega o socket cru (reinicia por outro caminho, ou com um intermediário de lista curta, atrás de VPN), e tira os scripts da VPS, para gVisor, microVM ou um serviço que faça isso (9.5), porque dividir a máquina com o painel soma os dois riscos. Caça quem resolve os dois com "roda em contêiner, então está isolado".

## Caso real

Codecov (2021). Conte depois do marco `camadas`. A Codecov mede cobertura de testes, e os clientes rodavam no CI um script dela, o Bash Uploader. A empresa também oferecia uma versão para instalar em casa, como imagem Docker pública. Numa **camada intermediária** dessa imagem tinha ficado a chave de uma conta de serviço do Google Cloud Storage, e essa conta podia gravar o arquivo do script.

Alguém abriu a imagem e achou a chave. Entre 31 de janeiro e 1º de abril de 2021, alterou o script várias vezes: cada execução passou a mandar a um servidor dele as variáveis de ambiente do CI do cliente, que é onde moram as chaves. Quem descobriu foi um cliente que comparou o *hash* do script baixado com o publicado no GitHub e viu que não batiam.

A correção é esta aula: chave revogada, imagens refeitas com multi-stage ou *squash* (tudo achatado numa camada só) e as antigas removidas. E não foi azar raro. Um estudo de 2023 analisou 337.171 imagens, do Docker Hub e de milhares de registros privados, e achou segredo em 8,5% delas.

## Laboratório

Na oficina, outra janela, com uma loja pequena que vem no kit. Opcional, recomendado (★), cerca de uma hora. Os segredos dela são sorteados na hora e não abrem nada. Para começar, no computador, na pasta da sala: `node oficina-kit/devcontainer/caixa.mjs subir` e `node oficina-kit/devcontainer/caixa.mjs entrar` (na VM, `multipass shell oficina`). Os comandos rodam na caixa, em `~/oficina/kit`.

1. **Olhar por dentro.** `lab-11-3/loja.sh preparar` e `lab-11-3/loja.sh antes` constroem a imagem `loja:antes`, com o Dockerfile como um agente o escreveu. Preveja: o `.env` foi apagado na última linha; ele está na imagem? Depois:

   ```bash
   docker run --rm loja:antes ls -a
   docker run --rm --entrypoint id loja:antes
   mkdir ~/oficina/pilha && docker save loja:antes | tar -xf - -C ~/oficina/pilha
   for c in ~/oficina/pilha/blobs/sha256/*; do tar -xOf "$c" app/.env 2>/dev/null; done
   docker history --no-trunc loja:antes | grep -o 'NPM_TOKEN=npm_[A-Za-z0-9]*'
   rm -rf ~/oficina/pilha
   ```

   *Esperado:* o `ls` não mostra `.env`; o `id` responde `uid=0(root)`; o laço imprime as duas linhas do `.env`; e o histórico entrega o token do build. No `lab-11-3/dive.sh loja:antes`, ache a camada em que o `.env` entrou e a em que sumiu (setas mudam de camada, Tab vai para os arquivos, Ctrl+C sai). *Se o `tar` não achar nada:* o caminho dentro da camada não começa com barra.
2. **Varrer.** `lab-11-3/hadolint.sh ~/oficina/loja-11-3/Dockerfile` e `lab-11-3/trivy.sh loja:antes --severity HIGH,CRITICAL`. Na primeira vez, o Trivy baixa a lista de falhas. *Esperado:* o Trivy acha o `GITHUB_TOKEN` no `.env`, pelo formato, e o `ARG` com nome de segredo. Sobre a `WEBHOOK_SENHA`, que está na mesma camada, ele não diz nada. Anote o que **você** achou e a ferramenta não. A lista de falhas do sistema é longa, e quase nenhuma tem correção publicada (`affected`): é o marco `varredura`.
3. **Corrigir.** Em `~/oficina/loja-11-3/`, escreva o `.dockerignore` e mude o `Dockerfile`: dois estágios, o token por `--mount=type=secret,id=token_registro`, só `dist` e `servidor.js` no segundo estágio, e `USER node`. O Python e o compilador não vão para o segundo. O arquivo do token já fica fora da pasta do projeto, em `~/oficina/token-11-3.txt`. Construa com `lab-11-3/loja.sh depois` e repita os passos 1 e 2 em `loja:depois`. *Esperado:* nada no laço nem no histórico, `uid=1000(node)`, e a imagem cai de cerca de 820 MB para perto de 350 MB. *Se o build parar em `falta NPM_TOKEN`:* o `--mount` e o `NPM_TOKEN="$(cat /run/secrets/token_registro)"` precisam estar no mesmo `RUN` do build. *Se o segredo ainda aparecer:* veja o que o `COPY --from` trouxe e se o `.env*` está no `.dockerignore`.
4. **Rodar com pouco.** Primeiro sem ajuda: `docker run --rm --read-only loja:depois`. *Esperado:* ela cai com `EROFS` e o caminho que tentou gravar, `/tmp/visitas.txt`. Dê só isso:

   ```bash
   docker run -d --rm --name loja --read-only --tmpfs /tmp --cap-drop ALL \
     --security-opt no-new-privileges -p 127.0.0.1:8085:8080 loja:depois
   docker exec loja grep -E 'CapEff|CapBnd' /proc/1/status
   curl -s http://localhost:8085
   docker rm -f loja
   ```

   *Esperado:* as duas linhas com zeros e a vitrine em HTML. *Se o contêiner morrer ao subir:* repita sem o `-d`, e o erro aparece na tela.
5. **Confira.** `./oficina conferir 11.3`. *Esperado:* `11.3: passa`. No fim, `lab-11-3/loja.sh apagar`, que também libera os cerca de 2 GB da lista de falhas do Trivy.

Ele traz: o segredo lido da imagem antiga (o nome, não o valor), o que a ferramenta não viu, as duas saídas do `id` e o `/proc/1/status`. Peça que explique uma linha do Dockerfile novo, à sua escolha.

Passa se a imagem nova roda sem root, nenhuma camada tem o segredo (no dive e no `tar`, não só no Trivy), o Trivy não aponta crítico com correção disponível e o app funciona com o disco só de leitura.

Sem o kit à mão, tudo vale com um app dele, um `.env` de valores inventados e o Dockerfile do marco `camadas`.

## Para fixar

No fim, ele deveria conseguir dizer, sem olhar:

- A imagem é uma pilha, não uma foto: apagar numa camada não tira da que está embaixo.
- Segredo não entra na imagem. No build, por `--mount=type=secret`; na execução, quando o contêiner sobe.
- Relatório limpo quer dizer "nada conhecido apareceu".
- Sem root, sem capabilities e com disco só de leitura, quem entrar ainda entrou, mas rende pouco.
- Contêiner divide o kernel com a máquina. Para código de estranhos, outro kernel; e o socket do Docker não se entrega.
- Na minha imagem de hoje, o usuário é ___ e o `.env` está ___.

Onde isso entra: antes de publicar qualquer imagem, ele a abre uma vez como se fosse de outra pessoa.

Próxima: 11.4, Borda: WAF, DDoS, bots, cache e o caminho até a origem. Gancho: a casa está arrumada por dentro; falta ver quem bate na porta, e quem dá a volta pelos fundos.
