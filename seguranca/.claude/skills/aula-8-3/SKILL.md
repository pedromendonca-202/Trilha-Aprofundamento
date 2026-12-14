---
name: aula-8-3
description: Aula 8.3, Dependências. Cada pacote como código de terceiro com os seus privilégios, os ataques à cadeia (typosquatting, dependency confusion, conta sequestrada, postinstall, worm, backdoor no tarball), as defesas do npm e do pnpm, SCA, SBOM e prazo de correção. Carregue apenas quando o estado indicar esta aula.
user-invocable: false
---

# Aula 8.3: Dependências: código de terceiros com seus privilégios

**Goal:** o aluno trata cada dependência, direta ou transitiva, como código de um estranho que roda com os privilégios dele, sabe onde cada ataque à cadeia entra, configura npm e pnpm para não executar script de instalação nem instalar versão recém-publicada, confere um pacote antes de adicioná-lo, e mantém SCA, SBOM e um prazo escrito para corrigir o que é vulnerável.

Contexto para discorrer, do seu jeito: abra pelo lockfile do aluno. Quantos pacotes há ali, e quantos ele escolheu? A diferença é gente que ele nunca viu, cujo código roda no notebook, no CI e em produção com acesso a tudo que esses lugares têm.

O mapa da cadeia: código próprio, dependências diretas e transitivas, registro (npm), build (CI), artefato, deploy, runtime. Cada elo é uma porta. No registro: typosquatting (nome parecido com um popular), dependency confusion (pacote público com o nome de um interno da empresa, que o instalador prefere se o escopo não estiver amarrado a um registro), conta de mantenedor sequestrada (o pacote legítimo, com versão nova maliciosa). No artefato: o código publicado não é o do repositório. No build e na publicação: a 8.6. O SLSA desenha essas ameaças por elo.

O script que roda sozinho. O npm executa `preinstall`, `install` e `postinstall` de cada dependência, transitivas incluídas, com o usuário de quem rodou: o script lê `~/.npmrc` (o token de publicação), as variáveis de ambiente, `~/.ssh`, as credenciais de nuvem e o `.env` do projeto. No CI, lê os segredos do job. Os padrões mudaram: o pnpm não roda script de build de dependência que não esteja aprovado (no 11, pela lista `allowBuilds`; com `strictDepBuilds`, a instalação falha); o npm 11, que vem com o Node LTS, ainda roda por padrão e lista o que não foi revisado; o npm 12 (julho de 2026) passou a bloquear por padrão, com a lista `allowScripts` no `package.json` e o comando `npm approve-scripts`. A armadilha: desligar o script muda o momento, não o risco. O código malicioso no módulo roda quando você importa, no `npm run dev`, no teste, no build. Script desligado tira o caminho mais barato e dá tempo para alguém detectar.

O worm. Com o token de publicação roubado, o payload lista os pacotes daquele mantenedor, injeta a si mesmo e publica versões novas: cada vítima que é mantenedora vira um novo ponto de partida. O combustível é o token de longa duração na máquina do dev e no CI. A defesa estrutural está na 8.6 (publicar sem token fixo) e na 10.1.

O backdoor paciente. No xz (março de 2024), alguém passou cerca de dois anos ganhando a confiança do projeto até virar co-mantenedor e pôs a porta dos fundos no tarball de release, não no git. Afetava o `sshd` pelo `liblzma` e foi achada por acaso por Andres Freund, que estranhou o login por SSH meio segundo mais lento. Cooldown não pegaria; o artefato precisa provar de onde veio (8.6).

Defesas do dia a dia. Lockfile commitado, com o hash de integridade de cada pacote, e `npm ci` (ou `pnpm install --frozen-lockfile`) no CI: instala exatamente o lockfile e falha se ele não bate com o `package.json`. Antes de adicionar: idade do pacote e da versão, mantenedores e desde quando, downloads, repositório que bate com o publicado, scripts (`npm view <pacote> time maintainers scripts`). Scripts desligados por padrão. Cooldown: não instalar versão publicada há menos de N dias, porque nos casos de 2025 as versões maliciosas foram detectadas e retiradas em horas ou dias. No pnpm, `minimumReleaseAge` em minutos (a doc atual dá 1440, um dia, como padrão); no npm, `min-release-age` em dias; no Dependabot, `cooldown` (que não segura as atualizações de segurança); no Renovate, `minimumReleaseAge`. A regra tem exceção escrita: correção de falha já explorada entra antes do prazo, só aquela versão (no pnpm, `minimumReleaseAgeExclude`), com o diff e os scripts lidos.

SCA, SBOM e prazo. SCA cruza o lockfile com bases de vulnerabilidades conhecidas: `npm audit` usa a base de advisories do GitHub; o osv-scanner usa o OSV. CVE é o identificador universal; GHSA, o advisory do GitHub, com pacote e faixa de versões; OSV, um formato aberto e uma base que agrega fontes com as versões afetadas legíveis por máquina. Achado pede triagem: a função vulnerável é chamada? Em produção ou só em desenvolvimento? SBOM é a lista dos componentes do que você entrega, em CycloneDX ou SPDX, gerada pelo Syft; cliente corporativo pede, e no dia do CVE crítico ela responde "estamos afetados?" em minutos. O prazo é escrito por severidade e cumprido (um começo: crítica com exploração conhecida em dias, alta em semanas). O dia do CVE crítico tem roteiro (inventário, exposição, atualizar ou mitigar, conferir, registrar), como na 6.5.

Modelos também são código: arquivo de modelo em pickle executa ao carregar (9.8).

Sala e oficina. A 6.5 e a 8.1 já foram dadas: referencie. Revisão curta: atualizar e versionar dependências é da Infraestrutura 8.2. Fica para depois: pacote alucinado (8.4), CI e publicação com proveniência (8.6), a máquina do dev (10.1).

## Marcos

`node .claude/scripts/trilha.js milestone 8.3 <id>`:

- `mapa-da-cadeia`: ele desenha a cadeia do sistema dele e diz em que elo entra cada ataque.
- `postinstall`: ele sabe o que um script de instalação lê e o que desligá-lo resolve e não resolve. *Previsão, antes:* você instala um pacote com `--ignore-scripts` e ele tem código malicioso no arquivo principal. Em que momento o código roda? Caça quem acha que sem script não há execução.
- `worm`: ele explica como o token de publicação transforma uma vítima em transmissor.
- `defesas-npm`: ele configura lockfile, `npm ci`, scripts desligados e cooldown, e confere o pacote antes de adicionar. *Aplicação:* seu cooldown é de três dias. Saiu há quatro horas a versão que corrige uma falha crítica, já explorada, num pacote que o seu app usa em produção. O que você faz com a regra? Caça quem espera os três dias com a falha aberta, e quem desliga o cooldown para tudo em vez de ler e liberar uma versão.
- `sca-e-sbom`: ele triagem achados de SCA com prazo, gera SBOM e sabe a diferença entre CVE, GHSA e OSV. *Conceito:* o osv-scanner aponta uma vulnerabilidade crítica num pacote que só aparece em `devDependencies`. É crítico para você? Caça quem copia a severidade do relatório sem perguntar onde o código roda.

## Caso real

Shai-Hulud (setembro de 2025): o primeiro worm do npm. Comprometeu mais de 500 pacotes, procurava tokens do GitHub e chaves de AWS, GCP e Azure na máquina e no CI, publicava o que achava num repositório público chamado "Shai-Hulud" e se propagava publicando versões infectadas com a conta do próprio mantenedor; a CISA mandou rotacionar todas as credenciais de quem foi afetado. Em novembro, a segunda onda rodava no `preinstall`, expôs dados em mais de 25 mil repositórios e registrava a máquina como runner auto-hospedado do GitHub, para voltar depois. Lição: token de longa duração é o combustível; script de instalação ligado, a ignição.

## Laboratório

Na oficina, outra janela. É ★. O pacote do kit é inofensivo: só escreve um arquivo.

1. Suba o registro local do kit (`~/oficina/kit/lab-8-3/subir.sh`): um Verdaccio com o pacote `cores-utilitarias`, cujo `postinstall` grava `~/oficina/evidencias/postinstall-rodou.txt` com a hora, o usuário e os nomes (não os valores) das variáveis de ambiente que conseguiria ler.
2. No projeto `app/` do kit, `npm install`: leia o arquivo criado. Apague-o e `node_modules`, e rode `npm ci --ignore-scripts`: o arquivo não volta.
3. Com o pnpm do kit, `pnpm install` no mesmo projeto: leia a recusa. Ponha `minimumReleaseAge` no `pnpm-workspace.yaml` e tente adicionar a versão que o kit acabou de publicar (`./subir.sh publicar`).
4. Leve o lockfile de um projeto seu (bundle, como na 8.1), rode `osv-scanner scan source -r .` e o Syft (`syft . -o cyclonedx-json=...` para `~/oficina/evidencias/`).

Ele mostra: o arquivo do passo 2 e a ausência dele com scripts desligados, a recusa do pnpm, e a triagem do osv-scanner, item por item: corrigir, aceitar com motivo ou falso positivo, com prazo. Passa se o arquivo só aparece no primeiro caso e cada achado tem decisão e prazo.

Próxima: 8.4, Código gerado por IA, slopsquatting e SAST.
