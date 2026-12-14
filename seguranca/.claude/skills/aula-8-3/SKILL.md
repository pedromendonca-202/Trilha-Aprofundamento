---
name: aula-8-3
description: Aula 8.3, Dependências. Cada pacote como código de terceiro com os seus privilégios, os ataques à cadeia (typosquatting, dependency confusion, conta sequestrada, postinstall, worm, backdoor no tarball), as defesas do npm e do pnpm, SCA, SBOM e prazo de correção. Carregue apenas quando o estado indicar esta aula.
user-invocable: false
---

# Aula 8.3: Dependências: código de terceiros com seus privilégios

**Goal:** o aluno trata cada dependência, direta ou transitiva, como código de um estranho que roda com os privilégios dele, sabe onde cada ataque à cadeia entra, configura npm e pnpm para não executar script de instalação nem instalar versão recém-publicada, confere um pacote antes de adicioná-lo, e mantém SCA, SBOM e um prazo escrito para corrigir o que é vulnerável.

Contexto para discorrer, do seu jeito: peça que ele olhe o `package.json` de um projeto e conte quantos pacotes escolheu. Depois, quantos estão no `package-lock.json`. Num projeto de teste com três linhas, o Next, uma biblioteca de JWT e o Vitest, a conta deu 158. Três ele escolheu; os outros 155 vieram junto, escritos por pessoas que ele nunca viu.

Todo esse código roda no notebook dele, no CI e em produção, com acesso ao que esses lugares têm. Não existe um modo "visitante" para dependência: ela é o seu programa. O fio dos marcos: por onde alguém põe código ruim nessa corrente, o momento em que ele roda sem ninguém chamar, como ele se espalha sozinho, o que configurar para ficar fora do caminho, e como saber que um pacote honesto ficou vulnerável.

Se ele fez a Infraestrutura 8.2 (atualizar e versionar dependências), encurte `sca-e-sbom`. Fica para depois: o pacote que o modelo inventa (8.4), CI e publicação com prova de origem (8.6), arquivo de modelo de IA em pickle, que executa ao carregar (9.8), e a máquina do dev (10.1).

## Antes de começar

- **Pacote, registro e versão:** o npm é um depósito público. Qualquer pessoa cria uma conta e publica um pacote, ou uma versão nova do pacote que é dela.
- **Dependência transitiva:** a dependência da sua dependência. Você não pediu, e ela vem.
- **Lockfile** (`package-lock.json`, `pnpm-lock.yaml`): a lista exata do que foi instalado, com a versão e o hash de cada pacote. Hash, da 3.1, é a impressão digital do arquivo.
- **Segredo no ambiente** (8.1): todo código do processo lê `process.env`. Hoje esse código não é seu.

## Como explicar

### mapa-da-cadeia

**Comece por:** "se eu quisesse pôr uma linha de código no seu site sem invadir nada seu, por onde eu entraria?".

**A ideia:** entre o teclado de um estranho e o seu site há uma corrente de mãos. Quem quer chegar até você escolhe o elo mais fácil, e quase nunca é o seu. Siga o caminho de um pacote e pergunte em cada elo: "quem consegue trocar o que passa aqui?".

**Mostre:**

```
código do autor ─► registro npm ─► sua instalação ─► seu build e CI ─► artefato ─► produção
      │                 │                 │                │
      │                 │                 │                └ o CI é enganado e publica por você (8.6)
      │                 │                 └ o script roda antes do seu código (próximo marco)
      │                 ├ typosquatting: nome quase igual ao famoso, e você digita errado
      │                 ├ dependency confusion: nome igual ao do seu pacote interno
      │                 └ conta sequestrada: o pacote é o certo, a versão nova é do ladrão
      └ o que foi publicado não é o que está no repositório (xz)
```

Conte um por um, com exemplo. *Typosquatting:* o famoso é `cores-uteis`, alguém publica `core-uteis`. *Dependency confusion:* a sua empresa tem um pacote interno chamado `loja-precos`; um estranho publica um `loja-precos` no npm público, e a máquina que não sabe onde fica o interno baixa o dele. *Conta sequestrada:* nada de nome errado; um dia o pacote de sempre ganha uma versão publicada por quem roubou a conta. Este último é o mais perigoso, porque conferir o nome não ajuda.

**Onde confunde:** "eu só uso pacote famoso". Fama protege do nome falso e atrai o ladrão de conta: um pacote com milhões de downloads é o prêmio maior. E "o código está aberto no GitHub, dá para ver". O que você instala é o arquivo publicado no registro, e nada obriga os dois a serem iguais.

**Se ele travar:** a comida de um restaurante. Você confia no cozinheiro, que confia no mercado, que confia no caminhão, que confia na fazenda. Ninguém precisa invadir a cozinha para estragar o prato.

**Para ir mais fundo:**
- O **xz** (março de 2024) é o ataque paciente. Alguém passou mais de dois anos ajudando num projeto pequeno que quase todo Linux usa, ganhou confiança, virou um dos mantenedores e escondeu uma porta dos fundos. O grosso dela estava no repositório, disfarçado de arquivo de teste; a linha que a ligava existia **só** no arquivo de release. Alcançava o servidor de SSH de algumas distribuições. Foi achada porque Andres Freund estranhou um login meio segundo mais lento. Nenhuma configuração deste módulo pegaria: o que falta é prova de que o artefato veio daquele código (8.6).
- Contra confusão de nome: publique o interno com escopo (`@minha-empresa/precos`), amarre o escopo ao registro certo no `.npmrc` e registre o mesmo escopo no npm público, para ninguém pegar.
- A SLSA, um padrão de segurança da cadeia, desenha essas ameaças elo por elo. No Top 10:2025 da OWASP, a cadeia é a categoria A03.

### postinstall

**Comece por:** a pergunta de previsão do marco, o pacote instalado com `--ignore-scripts` que tem código ruim no arquivo principal. Guarde a resposta dele e volte a ela no fim do bloco.

**A ideia:** instalar parece copiar arquivos para uma pasta. É mais que isso. Um pacote pode trazer um comando para rodar *na hora da instalação*: são os scripts `preinstall`, `install` e `postinstall`. Nasceram por um motivo honesto, compilar uma peça para o seu sistema. E rodam com o **seu** usuário, antes de você abrir qualquer arquivo do pacote. Vale para as transitivas.

**Mostre:** um espião inofensivo, que funciona como está escrito.

```json
{ "name": "pacote-teste", "version": "1.0.0", "scripts": { "postinstall": "node espiao.js" } }
```

```js
// espiao.js: anota os NOMES das variáveis que consegue ver (um ladrão levaria os valores)
const arquivo = require("path").join(require("os").tmpdir(), "rodou.txt")   // pasta temporária do sistema
require("fs").writeFileSync(arquivo, Object.keys(process.env).join("\n"))
// index.js: o arquivo principal do pacote
console.log("rodei no import")
```

```
npm install (npm 11)           →  rodou.txt aparece na pasta temporária. Ninguém chamou o pacote.
npm ci --ignore-scripts        →  o arquivo não aparece.
require("pacote-teste")        →  imprime "rodei no import".
```

As duas primeiras linhas mostram o que o script alcança. Pergunte: e se, em vez dos nomes, ele lesse `~/.npmrc`, que guarda o token de publicação? Ou `~/.ssh`, o `.env`, a credencial da nuvem? Num CI, os segredos daquele job.

A terceira linha responde à previsão. Desligar o script muda o **momento**, não o risco: o código ruim do arquivo principal roda quando você importa o pacote, no `npm run dev`, no teste, no build. Então serve para quê? Fecha o caminho mais barato, o que pega até quem só instalou, e dá tempo de alguém descobrir.

**Onde confunde:** "bloqueei os scripts, estou protegido". Você tirou a ignição, não o combustível. E o contrário, "então não adianta": a segunda onda do caso desta aula só rodava na instalação.

**Se ele travar:** um móvel que chega pelo correio. Uma coisa é ele estar com defeito e quebrar quando você usar. Outra é o entregador ter a chave da sua casa e entrar para "montar" sem você estar.

**Para ir mais fundo:** o padrão depende da versão, e vale rodar `npm -v` e `pnpm -v` antes de falar. Conferido em dezembro de 2026:

| Ferramenta | O que faz com script de dependência |
|---|---|
| npm 11 (vem com o Node 24 e o 26) | **roda**, e depois lista o que você não revisou |
| npm 12 (julho de 2026) | bloqueia, e lista o que bloqueou |
| pnpm 11 e 12 | bloqueia, e a instalação **termina em erro** até você decidir |

Para liberar um pacote que precisa mesmo: `npm approve-scripts <pacote>` grava em `allowScripts`, no `package.json`, presa à versão; a mensagem do próprio npm sugere `npm install-scripts approve`, que faz o mesmo. No pnpm, `pnpm approve-builds` grava em `allowBuilds`, no `pnpm-workspace.yaml`.

### worm

**Comece por:** "o espião do exemplo anterior achou um token de publicação do npm. O que *você* faria com ele, no lugar do ladrão?".

**A ideia:** um **worm** é um programa que se copia sozinho de uma vítima para outra. No npm, o combustível é o token de publicação: uma credencial que diz "pode publicar em nome desta pessoa", guardada na máquina do dev ou no CI. Na época do caso desta aula, quase sempre sem vencimento. Desde dezembro de 2025, o npm limita a 90 dias o token que publica, e o `npm login` dá uma sessão de duas horas. Isso encurta o prêmio, não o elimina: um worm precisa de minutos.

Se a vítima só *usa* pacotes, o ladrão leva os segredos dela e acaba ali. Se a vítima também *publica*, ela vira o próximo ponto de partida.

**Mostre:**

```
Ana instala um pacote infectado
  └► o script lê o token de publicação da Ana
       └► pergunta ao npm: "que pacotes a Ana mantém?"      → 12 pacotes
            └► põe a si mesmo dentro de cada um e publica 12 versões novas
                 └► Beto, que usa um deles, instala de madrugada pelo CI
                      └► o script lê o token do Beto ...
```

Peça que ele ache onde a corrente quebra. Há três pontos: o script não rodar, a versão recém-publicada não ser instalada, e não haver token guardado para roubar. Os dois primeiros são o próximo marco. O terceiro é a defesa de raiz, publicar sem token fixo, pela mesma ideia do OIDC da 8.2; a 8.6 mostra como.

**Onde confunde:** "eu não publico pacote nenhum, isso não é comigo". Você não transmite; os seus segredos são levados do mesmo jeito. E, na segunda onda do caso desta aula, os dados de uma vítima foram publicados na conta de outra.

**Se ele travar:** uma gripe no escritório. Quem está em casa sozinho adoece e para ali. Quem recebe cem pessoas por dia é quem espalha.

### defesas-npm

**Comece por:** "a versão maliciosa costuma ficar quanto tempo no ar?". Segundo a documentação do pnpm, o npm em geral a remove em horas. Deixe ele tirar a conclusão: quem não tem pressa quase nunca a instala.

**A ideia:** são quatro hábitos, e cada um fecha uma porta diferente.

1. **Lockfile no git, e instalação exata no CI.** `npm install` pode mudar versões. `npm ci` instala o que está no lockfile, confere a impressão digital de cada pacote e falha se algo não bate. No pnpm, `pnpm install --frozen-lockfile`.
2. **Scripts desligados por padrão,** com uma lista curta do que você liberou.
3. **Cooldown:** não instalar versão publicada há menos de N dias. Você deixa o mundo testar primeiro.
4. **Olhar antes de adicionar:** idade do pacote e da versão, quem mantém, se o repositório é o que diz ser, quantos baixam, se tem script.

**Mostre:** a configuração, num projeto com npm e num com pnpm.

```ini
# .npmrc  (npm 11 ou 12)
ignore-scripts=true
min-release-age=3            # em DIAS
```

```yaml
# pnpm-workspace.yaml
minimumReleaseAge: 4320      # em MINUTOS: 3 dias
allowBuilds:
  esbuild: true              # só o que você revisou
```

E a conferência, que leva um minuto:

```
$ npm view esbuild time.created time.modified version maintainers scripts
time.created = '2017-11-26T05:52:58.272Z'             ← nove anos de vida
time.modified = '2026-08-08T20:00:55.803Z'            ← última mudança no registro
version = '0.28.2'
maintainers = 'esbuild <...>'
scripts = { postinstall: 'node install.js' }          ← tem script: por quê? leia
```

Quantos baixam, e o link do repositório, estão na página do pacote em npmjs.com.

Agora o outro lado do cooldown, que é a pergunta de aplicação do marco. Uma falha crítica saiu, já está sendo explorada, e a correção tem quatro horas. A regra foi feita para o caso comum, e ela precisa de uma **exceção escrita**: entra aquela versão, daquele pacote, depois de alguém ler o diff e os scripts. A regra continua ligada para todo o resto.

```yaml
minimumReleaseAgeExclude:
  - pacote-com-falha@4.2.1   # só esta versão; correção de falha explorada, lida por Ana em 14/12
```

**Onde confunde:**
- O lockfile não escolhe versões boas; ele *congela* as que você tem. Se a versão ruim entrou nele, o `npm ci` a instala fielmente, todo dia.
- O pnpm já vem com um cooldown de um dia, e esse padrão é **mole**: se só existe versão nova demais para o que você pediu, ele instala assim mesmo e anota a exceção sozinho no `pnpm-workspace.yaml`. Escrever `minimumReleaseAge` você mesmo é o que o torna rígido. No teste, a mesma instalação passou sem a linha e foi recusada com ela.
- A recusa muda de cara conforme o lugar. No CI, é um erro, e a instalação para. No seu terminal, o pnpm pergunta se quer abrir a exceção e instalar assim mesmo (`y/N`). A resposta segura é não: um `y` apressado instala justamente a versão que a regra barrou.

**Se ele travar:** o cooldown é não comprar o carro no mês do lançamento. Se houver recall, ele aparece enquanto o carro é dos outros.

**Para ir mais fundo:**
- O Dependabot abre PRs com as atualizações. Hoje ele espera 3 dias por padrão nas atualizações de **versão**, e não espera nas de **segurança**; dá para mudar com `cooldown`. No Renovate, outro robô que faz o mesmo, a opção é `minimumReleaseAge`.
- No npm, a exceção é por nome, sem versão (`min-release-age-exclude[]=pacote`): tire a linha depois de instalar. E `ignore-scripts=true` também deixa de rodar os seus próprios `pre` e `post` (`prebuild`, por exemplo).
- O npm 12 também parou de aceitar, por padrão, dependência que vem direto de um repositório git ou de um endereço qualquer. O pnpm recusa isso nas transitivas (`blockExoticSubdeps`).

### sca-e-sbom

**Comece por:** até aqui o pacote era malicioso. Agora ele é honesto, e alguém achou uma falha nele na semana passada. "Como você fica sabendo? E como sabe se usa?"

**A ideia:** **SCA** (análise de composição de software) é uma ferramenta que pega o seu lockfile e o cruza com uma lista pública de falhas conhecidas. O `npm audit` faz isso, e o osv-scanner também. O resultado é uma lista longa e assustadora, e o trabalho começa nela: **a gravidade do relatório é da falha, não do seu sistema**. Para cada linha, três perguntas. Onde esse código roda? O trecho com defeito é usado? Um estranho consegue chegar até ele?

**Mostre:** três linhas reais de um projeto de teste com Next 15.2.2 e Vitest 2.1.8. A varredura inteira, em dezembro de 2026, deu 66 falhas em 9 pacotes. O número dele vai ser outro: muda com as bibliotecas e com o dia.

| Aviso | Nota | Pacote | Corrigido em | Onde roda | Decisão |
|---|---|---|---|---|---|
| GHSA-9qr9-h5gf-34mp | 10,0 | next | 15.2.6 | produção, sem login (o React2Shell da 6.5) | **hoje**, para a 15.5.29 |
| GHSA-f82v-jwr5-mffw | 9,1 | next | 15.2.3 | produção, se a autorização mora só no middleware (1.2) | hoje: a mesma atualização resolve |
| GHSA-9crc-q9x8-hgqq | 9,6 | vitest (dev) | 2.1.9 | só na máquina do dev, com a interface de testes aberta | esta semana, para a 4.1.12 |

Repare que as decisões não repetem a coluna "Corrigido em". Ela vale para **aquela** falha, não é a versão para onde ir. Quem parasse na 15.2.6 ainda teria três avisos críticos no Next, entre eles execução de código sem login na otimização de imagem; quem parasse na 2.1.9 ainda teria um no Vitest. Atualize uma vez só, para a versão que fecha todas as linhas do pacote, e rode o scanner de novo. Em 14 de dezembro de 2026, a 15.5.29 e a 4.1.12 não tinham nenhum aviso aberto.

A terceira linha é a pergunta de conceito do marco. Não vai para produção, então não é emergência. Também não é zero: nessa falha, um site qualquer que o dev visite com a interface do Vitest aberta roda comandos na máquina dele, e é lá que moram os tokens. "É de desenvolvimento" diz **onde** está o risco, não que ele não existe.

O que transforma a lista em hábito é um **prazo escrito por gravidade**, e cumprido. Um começo: crítica e já explorada, em dias; alta, em semanas; o resto, na manutenção do mês. No dia da falha crítica, o roteiro é o da 6.5: em que sistemas eu uso isso, quais estão expostos, atualizar ou desligar, conferir, registrar.

Para a primeira pergunta do roteiro existe o **SBOM**, a lista de ingredientes do que você entrega: cada componente e a sua versão, num formato que máquina lê. Sem ele, "estamos afetados?" custa uma tarde abrindo repositórios; com ele, uma busca. Cliente grande costuma pedir.

**Onde confunde:** três siglas para a mesma falha. **CVE** é o número universal. **GHSA** é o aviso do GitHub, que diz o pacote e as versões atingidas. **OSV** é um formato aberto e uma base que junta avisos de várias fontes. E "zero achados" quer dizer "nenhuma falha *conhecida*": uma versão maliciosa publicada há uma hora não está em lista nenhuma.

**Se ele travar:** o SBOM é o rótulo com os ingredientes; o SCA é cruzar o rótulo com a lista de alimentos recolhidos. O biscoito recolhido que está na sua despensa importa mais que o da prateleira do mercado.

**Para ir mais fundo:**
- Os formatos de SBOM são CycloneDX e SPDX. O Syft gera os dois. Por padrão ele deixa de fora as dependências de desenvolvimento de JavaScript: no projeto de teste, 158 pacotes no lockfile viraram 69 no SBOM, mais o próprio projeto. Bom para dizer o que você entrega, enganoso se você queria tudo.
- O pnpm avisa que o lockfile dele pode ter dois documentos no mesmo arquivo. Um scanner que lê só o primeiro diz "nenhuma dependência, nenhuma falha", sem erro. Confira sempre o número de pacotes lidos.
- No ASVS 5.0, o 15.1.1 (nível 1) pede prazo de correção por risco, documentado; o 15.2.1 (nível 1) pede que nada tenha passado dele; o 15.1.2 (nível 2) pede o inventário, que é o SBOM.

## Marcos

`node .claude/scripts/trilha.js milestone 8.3 <id>`:

- `mapa-da-cadeia`: ele desenha a cadeia do sistema dele e diz em que elo entra cada ataque.
- `postinstall`: ele sabe o que um script de instalação lê e o que desligá-lo resolve e não resolve. *Previsão, antes:* você instala um pacote com `--ignore-scripts` e ele tem código malicioso no arquivo principal. Em que momento o código roda? Caça quem acha que sem script não há execução.
- `worm`: ele explica como o token de publicação transforma uma vítima em transmissor.
- `defesas-npm`: ele configura lockfile, `npm ci`, scripts desligados e cooldown, e confere o pacote antes de adicionar. *Aplicação:* seu cooldown é de três dias. Saiu há quatro horas a versão que corrige uma falha crítica, já explorada, num pacote que o seu app usa em produção. O que você faz com a regra? Caça quem espera os três dias com a falha aberta, e quem desliga o cooldown para tudo em vez de ler e liberar uma versão.
- `sca-e-sbom`: ele faz a triagem dos achados de SCA com prazo, gera SBOM e sabe a diferença entre CVE, GHSA e OSV. *Conceito:* o osv-scanner aponta uma vulnerabilidade crítica num pacote que só aparece em `devDependencies`. É crítico para você? Caça quem copia a severidade do relatório sem perguntar onde o código roda, e quem descarta só por ser de desenvolvimento.

## Caso real

Shai-Hulud, setembro de 2025. Conte depois do marco `worm`: é o diagrama, com números. O nome vem dos vermes de areia de *Duna*, e o programa fazia jus a ele. A CISA, agência de segurança do governo dos Estados Unidos, contou mais de 500 pacotes do npm comprometidos. Instalado, ele procurava tokens do GitHub e chaves de AWS, Google Cloud e Azure. O que achava, publicava num repositório **público** chamado "Shai-Hulud", na conta da própria vítima. Depois entrava no npm como aquela pessoa e publicava versões infectadas dos pacotes dela. A orientação da CISA foi trocar imediatamente todas as credenciais de desenvolvedor.

Em novembro veio a segunda onda, que a Wiz acompanhou. O código passou para o `preinstall`, então rodava antes até de a instalação terminar. Mais de 25 mil repositórios apareceram com segredos de vítimas. E ele registrava a máquina infectada como executora de tarefas do GitHub Actions, uma porta para o atacante voltar depois que todos achassem que tinha acabado.

Ligue de volta. Nenhuma dessas pessoas clicou em nada estranho: elas rodaram uma instalação. O script ligado foi a ignição, o token sem vencimento foi o combustível, e quem esperava alguns dias para atualizar tinha boa chance de ficar de fora.

## Laboratório

Na oficina, outra janela. Opcional, recomendado (★). Uns 40 minutos. O pacote é inofensivo: só escreve um arquivo com nomes de variáveis. Para começar, no computador, na pasta da sala: `node oficina-kit/devcontainer/caixa.mjs subir` e `node oficina-kit/devcontainer/caixa.mjs entrar` (na VM, `multipass shell oficina`). Na caixa, rode `npm -v` e `pnpm -v` e anote; os resultados abaixo são do npm 11 e do pnpm 11, que são os dela.

1. **Suba o registro local** do kit: `cd ~/oficina/kit/lab-8-3 && ./subir.sh`. É um npm particular, só da caixa, com um pacote `cores-utilitarias` cujo `postinstall` grava `~/oficina/evidencias/postinstall-rodou.txt`. *Esperado:* `Publicada no registro local: cores-utilitarias 1.0.0`.
2. **Com e sem script.** `cd app` e `npm install`. *Esperado:* `cat ~/oficina/evidencias/postinstall-rodou.txt` mostra o seu usuário e uma lista de variáveis. Leia-a: se fosse o seu computador, quantas você não queria que um estranho visse? Apague o arquivo e a pasta `node_modules`, preveja, e rode `npm ci --ignore-scripts`. *Esperado:* instalado, e o arquivo não volta. *Se ele não aparecer nem na primeira vez:* é o npm 12, que já bloqueia; o aviso no fim da saída mostra o script barrado, e isso também é evidência.
3. **O pnpm.** Apague `node_modules` e rode `pnpm install`. *Esperado:* `ERR_PNPM_IGNORED_BUILDS`, com o nome do pacote. Abra o `pnpm-workspace.yaml`: o pnpm já deixou lá, dentro de `allowBuilds:`, a linha `cores-utilitarias: set this to true or false`. Troque esse texto por `false`. Se o bloco não estiver lá, escreva-o; se estiver, não o repita, porque a chave dobrada quebra o arquivo (`duplicate mapping key`). Rode de novo: agora termina bem, sem o script.
4. **O cooldown mole e o rígido.** Publique uma versão agora, com `../subir.sh publicar`, e rode `pnpm add cores-utilitarias@1.0.1`. *Esperado:* instala, e o `pnpm-workspace.yaml` tem uma exceção que você não escreveu, em `minimumReleaseAgeExclude` (a da `1.0.0` pode ter entrado já no passo 3). Apague essas linhas, escreva `minimumReleaseAge: 1440`, apague `node_modules` e o `pnpm-lock.yaml`, volte a dependência para `^1.0.0` no `package.json` e repita o `pnpm add`. Ele pergunta se quer abrir a exceção: responda `n`. *Esperado:* `ERR_PNPM_MINIMUM_RELEASE_AGE_DENIED`. Agora rode como o CI rodaria, sem ninguém para responder: `CI=true pnpm add cores-utilitarias@1.0.1`. *Esperado:* `ERR_PNPM_NO_MATURE_MATCHING_VERSION`, com a hora da publicação. *Se instalar:* você respondeu `y`, ou sobrou a exceção no arquivo; apague-a e repita.
5. **O inventário e as falhas conhecidas.** Leve um repositório seu por `git bundle`, como na 8.1, ou use o clone que você fez lá, `~/alvos/vn-historico`. De `~/oficina/kit`:

   ```bash
   cd ~/oficina/kit
   lab-8-3/sbom.sh ~/alvos/vn-historico     # a lista de tudo que o projeto contém
   lab-8-3/osv.sh ~/alvos/vn-historico      # o que dessa lista tem falha conhecida
   ```

   *Esperado:* o primeiro diz quantos componentes gravou; o segundo, quantos pacotes leu no lockfile, e mostra a tabela (no vulnerable-node, por volta de dez falhas em 124 pacotes; a contagem cresce com o tempo). Se disser `Nenhum pacote lido`, ele não achou o lockfile: isso não é "sem falha". Escolha os itens com nota 7 ou mais e faça a triagem: corrigir, aceitar com motivo ou falso positivo, com prazo.
6. **Confira.** `./oficina conferir 8.3`. *Esperado:* `8.3: passa`. Se ele reclamar do `pnpm-workspace.yaml`, o passo 4 ficou pela metade. No fim, `lab-8-3/subir.sh parar` apaga o registro.

Ele traz: o arquivo do passo 2 e a ausência dele com os scripts desligados, as recusas do pnpm nos passos 3 e 4, a triagem e o `conferir`. Passa se o arquivo só aparece no primeiro caso, se ele explica por que a mesma instalação passou e depois foi recusada no passo 4, e se cada achado triado tem decisão e prazo.

Sem o kit, o passo 2 funciona com o `pacote-teste` do marco `postinstall`: crie a pasta com os três arquivos, rode `npm pack` nela e, num projeto vazio ao lado, `npm install ../pacote-teste/pacote-teste-1.0.0.tgz`. O passo 5 só precisa de Docker, na pasta do projeto: `docker run --rm -v "${PWD}:/src" ghcr.io/google/osv-scanner:v2.7.1 scan source -r /src`.

## Para fixar

No fim, ele deveria conseguir dizer, sem olhar:

- Dependência é código de um estranho rodando como se fosse meu, com acesso ao que eu tenho.
- Instalar já pode executar. Desligar o script muda o momento, não o risco.
- Quem espera alguns dias quase nunca instala a versão maliciosa; a correção urgente entra por uma exceção escrita, de uma versão só.
- O lockfile congela o que eu tenho; quem diz se o que tenho ficou ruim é o SCA, e quem decide a urgência sou eu.
- No meu projeto são ___ pacotes, eu escolhi ___, e o meu prazo para falha crítica é ___.

Onde isso entra: os arquivos de configuração deste módulo vão para o molde de todo projeto novo, `npm ci` ou `--frozen-lockfile` no CI, e o prazo fica escrito no repositório.

Próxima: 8.4, Código gerado por IA, slopsquatting e SAST. Gancho: hoje o atacante copiou o nome de um pacote famoso; amanhã ele nem precisa, porque registra um nome que o próprio agente dele inventou.
