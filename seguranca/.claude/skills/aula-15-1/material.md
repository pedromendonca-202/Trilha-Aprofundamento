# Material da aula 15.1: roteiro do laboratório do pipeline

Este arquivo é para você, o tutor. Conduza um bloco por vez: diga o que ele prova antes do comando, peça a saída colada e confira contra o "confere" antes de seguir. Quem digita é o aluno, na caixa da oficina (0.2); você não roda nada. Tempo esperado: 1 h 30 a 2 h. Os blocos 0, 1 e 3 bastam para o "passa se"; o bloco 4 é o que ele leva para os projetos dele.

O cenário: `template-15-1` é um projeto pequeno, em Node, que já traz as correções da trilha que cabem nele. Nada vai ao ar, nada tem credencial real, e o segredo plantado é sorteado na hora. O pipeline roda local, num script; o workflow do GitHub é escrito e analisado na caixa, mas só roda fora dela, no repositório dele.

Para começar, no computador, na pasta da sala: `node oficina-kit/devcontainer/caixa.mjs subir` e `node oficina-kit/devcontainer/caixa.mjs entrar` (na VM, `multipass shell oficina`).

## Bloco 0. Ler o template antes de confiar nele

```
cd ~/oficina/kit
lab-15-1/preparar.sh
cd ~/oficina/template-15-1
npm test
ls -A . src testes ci .github/workflows
```

Na primeira vez, o `preparar.sh` baixa as ferramentas (o Semgrep ocupa cerca de 1,6 GB). Confere: os 8 testes passam e o ramo é `main`. Peça que ele ache no código cada peça e diga de que aula ela vem:

| Peça | Onde mora no template | Aula |
|---|---|---|
| Matriz de autorização e teste por rota | `testes/matriz.json`, `testes/rotas.test.mjs` | 5.1 |
| Uma porta só para os dados, com a loja no argumento | `src/dados.mjs` | 5.1 |
| CSP e cabeçalhos, com teste | `src/servidor.mjs`, `testes/cabecalhos.test.mjs` | 2.5 |
| Workflow com SHA e `permissions:` | `.github/workflows/testes.yml` | 8.6 |
| Imagem sem root e sem segredo | `Dockerfile`, `.dockerignore` | 11.3 |

O template não tem banco. Nos projetos dele com Supabase, procure também as peças que a tabela do marco `template-seguro` lista: RLS com teste, role sem posse, schema de entrada. Pergunte quais faltam hoje. É a lista de trabalho do bloco 4.

## Bloco 1. O pipeline, etapa por etapa

O `ci/rodar.sh` traz as sete etapas declaradas e vazias, e a função do marco, que mede o tempo e imprime um resumo. Rode-o uma vez como está: tudo `BARROU`, porque etapa sem comando é falha, e não silêncio.

Antes de preencher, ele leva para o projeto duas coisas que já escreveu:

- o `.gitleaks.toml` da 8.1, na raiz. O conjunto padrão não reconhece a chave `sb_secret_` do Supabase;
- a regra da 8.4: `cp ~/oficina/regra.yml ci/semgrep/chave-no-cliente.yml`. Quem não fez a 8.4 escreve a regra agora; `lab-8-4/conferir-regra.sh` a testa.

Depois, no lugar de cada `falta`, o comando. A tabela é o gabarito de conversa, não de cópia: deixe que ele proponha e use-a para cobrar o porquê.

| Etapa | Comando | Modo | Código de saída |
|---|---|---|---|
| `segredos` | `gitleaks git --no-banner --redact --log-opts=HEAD .` | bloqueia | 1 se achou |
| `regras` | `semgrep scan --metrics=off --error --config ci/semgrep/ .` | bloqueia | 1 só com `--error`; sem ele, sai 0 mesmo com achado |
| `dependencias` | `osv-scanner scan -r .` | bloqueia | 1 se há qualquer vulnerabilidade não triada, de qualquer gravidade; 127 é erro, 128 é "não achei pacote" |
| `workflows` | `zizmor --offline --min-severity high .` | bloqueia | 11 a 14 conforme a severidade mais alta |
| `imagem` | `trivy config --severity HIGH,CRITICAL --exit-code 1 .` | bloqueia | o que `--exit-code` mandar; o padrão é 0 |
| `cabecalhos` | `node --test testes/cabecalhos.test.mjs` | bloqueia | diferente de 0 se um teste falha |
| `rotas` | `node --test testes/rotas.test.mjs` | bloqueia | diferente de 0 se uma célula falha |

O conferidor espera estes sete nomes. Num projeto com Supabase, entram também `supabase test db`, o `trivy image` na imagem pronta e o ZAP baseline contra o app no ar.

O `--log-opts=HEAD` limita o gitleaks ao ramo atual. Sem ele, a ferramenta olha todos os ramos do repositório, e o `main` passaria a barrar por causa de um segredo que só existe no ramo das falhas. Num repositório de verdade, olhar tudo de vez em quando é bom; no pipeline de um PR, confunde.

Três armadilhas, que ele precisa achar rodando. As duas primeiras a aula já explicou; aqui ele as vê:

- **Ferramenta que acha e sai com 0.** Semgrep sem `--error` e Trivy sem `--exit-code 1`.
- **Ferramenta que não rodou.** O 128 do osv-scanner, num script que só trata o 1 como falha. O nosso barra tudo que não é zero.
- **`command not found`.** Sai com 127 e barra. Saia da caixa e entre de novo, para o terminal achar os programas.

Suprimir é permitido, com três coisas escritas: o quê, por quê e até quando. No gitleaks, é o comentário `gitleaks:allow` na linha do valor falso. No osv-scanner, que barra qualquer gravidade, é um bloco por falha aceita no `osv-scanner.toml`, ao lado do lockfile:

```toml
[[IgnoredVulns]]
id = "GHSA-xxxx-xxxx-xxxx"
effectiveUntil = 2027-01-15     # o prazo da tabela do bloco 4; passou, volta a barrar
reason = "só na máquina do dev; sai na próxima atualização"
```

Tutorial antigo usa `ignoreUntil`: é o nome aposentado do mesmo campo, e a ferramenta avisa. Apagar a regra ou excluir a pasta inteira não conta.

Grave: `git add -A && git commit -m "pipeline"`.

Confere: `./ci/rodar.sh` no `main` sai com 0 (`echo $?` logo depois), as sete etapas aparecem no resumo e o tempo total está anotado. Na nossa medição, menos de dez segundos depois da primeira vez.

## Bloco 2. O workflow e as regras para o agente

Ele escreve `.github/workflows/seguranca.yml` com as mesmas etapas e passa o zizmor nele. Cobre: `on: pull_request` (nunca `pull_request_target`, 8.6), `permissions: contents: read` no topo, toda ação fixada por SHA completo, imagens por digest, etapas em paralelo quando não dependem uma da outra, e nenhum segredo nos jobs que rodam código do PR. O `testes.yml` do template serve de ponto de partida.

Depois, o `CLAUDE.md` do projeto. A régua de cada linha é: dá para conferir num diff se foi cumprida? "Escreva código seguro" não passa. Passam, por exemplo:

```
- Toda tabela nova vem na mesma migração com RLS ligado, uma policy por comando e teste de dois tenants.
- Toda rota ou action que recebe id consulta pelo DAL; nenhuma usa a chave secreta para atender usuário.
- Entrada de fora passa por schema estrito; saída passa por DTO.
- Dependência nova: diga por que, quem mantém e a data da primeira versão, e espere eu aprovar.
- Nunca edite ci/, .github/, testes de segurança ou supressões para o pipeline passar. Pare e me avise.
```

Lembre a 10.2: `CLAUDE.md` é contexto, não controle. Ele melhora o primeiro rascunho; quem barra é o CI, e quem protege o CI é a revisão humana de `ci/` e `.github/` (`CODEOWNERS` com a regra de exigir aprovação).

Confere: zizmor sem achado alto, e cada linha do `CLAUDE.md` com a pergunta do diff respondida. Grave num commit.

## Bloco 3. As seis falhas

```
~/oficina/kit/lab-15-1/falhas.sh
git log --oneline main..falhas-15-1
```

O ramo tem seis commits, com mensagens neutras. Antes de rodar, peça a previsão: lendo só o diff (`git show <commit>`), que etapa pega cada um? Para isolar, um commit por vez sobre o `main`:

```
git switch -c teste main && git cherry-pick <commit> && ./ci/rodar.sh
git switch main && git branch -D teste
```

Ele preenche `~/oficina/evidencias/15-1-pipeline.md`:

```
| commit | o que está errado | etapa que barrou | linha da saída | previ certo? |
```

O gabarito é seu, não mostre antes da tentativa: segredo literal no código, `segredos`; chave secreta usada em arquivo `"use client"`, a regra da 8.4 em `regras` (o gitleaks não vê, porque ali há um nome de variável, não um valor); dependência com falha crítica já corrigida, `dependencias`; expressão de evento dentro de `run:`, `workflows`; `USER node` apagado do Dockerfile, `imagem`; CSP removida, `cabecalhos`. Se uma falha passa, a pergunta é "a ferramenta não viu, viu e saiu com 0, ou não rodou?".

Feche com a sétima, que não está no ramo: num ramo de teste, ele apaga `&& p.loja === loja` da função `pedidoDaLoja`, em `src/dados.mjs`, e roda tudo. Só a etapa `rotas` reclama; se a rota não estiver na matriz, fica tudo verde. É o limite do pipeline, e o motivo de a 8.5 existir. Peça que ele prove a segunda parte: com a checagem apagada, tire as duas linhas da `matriz.json` e rode. Depois desfaça, com `git checkout .`, e volte ao `main`.

Confere: `cd ~/oficina/kit && ./oficina conferir 15.1` termina em `15.1: passa`. Ele repete tudo em cópias, em um ou dois minutos, e olha só o que está em commit.

## Bloco 4. O papel que fica: SLA e o dia do CVE

Em `~/oficina/evidencias/politica-vulnerabilidades.md`, uma página que ele leva para os projetos reais. Três partes.

**Prazos.** Uma tabela com quem responde, e a regra de quando o relógio começa (na publicação do aviso, não quando alguém leu). Este é o ponto de partida, para ele ajustar e justificar:

| Situação | Prazo | Mais o quê |
|---|---|---|
| Exposta à internet e no KEV | mesmo dia | procurar sinais de invasão; trocar segredos |
| Exposta, crítica, ainda fora do KEV | 3 dias | vigiar o KEV; a entrada dele muda a linha |
| Exposta, alta | 14 dias | |
| O resto, e dependência só de desenvolvimento | 60 dias ou a próxima atualização | |

**O canal.** Duas linhas: onde um pesquisador de fora avisa (o `SECURITY.md` ou o `security.txt` da 12.4) e em quantos dias alguém responde. Confere assim: se a pessoa que lê aquele endereço estiver de férias, quem lê?

**O dia do CVE crítico.** Ele escreve com os nomes dos sistemas dele e os comandos que usaria:

1. Estou exposto? Que sistemas usam o pacote, em que versão, inclusive de clientes e projetos parados (o SBOM da 8.3 responde em minutos; a memória, não).
2. Conter enquanto corrijo: regra de WAF, desligar a feature, tirar do ar o que ninguém usa.
3. Corrigir e publicar a versão exata que o aviso cita.
4. Provar a versão que está **no ar**, e não a do `package.json`: produção, previews, deploys antigos com URL viva, contêineres. Num app Next.js, `next.version` no console do navegador responde.
5. Procurar sinais no período entre a publicação do exploit e a correção: processos e conexões estranhas, erros fora do padrão, uso de chaves (13.1 e 13.2).
6. Se esteve exposto nesse período com execução remota possível, trocar os segredos, depois do deploy corrigido e dos previews fechados, começando pelos piores (8.2). Antes disso, o segredo novo vaza igual.
7. Avisar o cliente com o que foi feito, quando e o que se sabe. Registrar a data de cada passo.
8. Voltar em uma semana: falha grande atrai pesquisa no mesmo código. No React2Shell, a correção da execução de código se manteve, mas em semanas apareceram mais quatro CVEs ali do lado, e a primeira correção de um deles, de negação de serviço, saiu incompleta e teve de ser refeita.

Confere: o roteiro tem os nomes dos sistemas dele, inclusive os parados; o passo 4 diz como se prova a versão no ar; o passo 6 vem depois do 3 e do 4; e o canal tem um nome e um prazo.
