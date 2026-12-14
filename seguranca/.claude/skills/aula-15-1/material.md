# Material da aula 15.1: roteiro do laboratório do pipeline

Este arquivo é para você, o tutor. Conduza um bloco por vez: diga o que ele prova antes do comando, peça a saída colada e confira contra o "confere" antes de seguir. Quem digita é o aluno, na oficina (a VM `oficina` da 0.2); você não roda nada. Tempo esperado: 1 h 30 a 2 h. Os blocos 0 a 3 bastam para o "passa se"; o bloco 4 é o que ele leva para os projetos dele.

O cenário: `template-seguro` é um projeto novo, pequeno, que já traz as correções da trilha. Nada nele vai ao ar, nada tem credencial real, e os segredos plantados são falsos. O pipeline roda local, num script; o workflow do GitHub é escrito e analisado na caixa, mas só roda fora dela, no repositório dele.

## Bloco 0. Ler o template antes de confiar nele

```
./oficina subir template-seguro
cd ~/oficina/template-seguro
git log --oneline
ls supabase/migrations supabase/tests testes/rotas src ci .github/workflows
```

Confere: o projeto sobe, os testes de banco passam com `supabase test db` e o ramo é `main`. Peça que ele ache no código cada peça e diga de que aula ela vem:

| Peça | Onde mora no template | Aula |
|---|---|---|
| Matriz de autorização, DAL e teste por rota | `docs/matriz.md`, `src/dal/`, `testes/rotas/` | 5.1 |
| RLS por comando e teste que lê o catálogo | `supabase/migrations/`, `supabase/tests/` | 5.2 a 5.4 |
| Role do app sem posse e sem `BYPASSRLS`, `verify-full` | migração e `src/db.ts` | 5.2, 3.2 |
| Decisão de sessão registrada | `docs/decisoes/sessao.md` | 2.2, 4.2 |
| CSP com nonce e cabeçalhos | `src/proxy.ts`, `next.config.ts` | 2.5 |
| Schema estrito e DTO de saída | `src/schemas/` | 7.1 |
| Rate limit e webhook verificado | `src/lib/` | 7.3, 7.4 |

Pergunte qual dessas peças os projetos dele não têm hoje. É a lista de trabalho do bloco 4.

## Bloco 1. O pipeline, etapa por etapa

O kit traz `ci/rodar.sh` com as etapas declaradas e vazias, e a função que mede o tempo e imprime `etapa | modo | resultado | segundos`. Ele preenche comando e modo. A tabela é o gabarito de conversa, não de cópia: deixe que ele proponha e use-a para cobrar o porquê.

| Etapa | Comando (a essência) | Modo sugerido | Código de saída |
|---|---|---|---|
| segredos | `gitleaks git --redact .` | bloqueia | 1 se achou |
| regras do projeto | `semgrep scan --config ci/semgrep/ --error` | bloqueia | 1 só com `--error`; sem ele, sai 0 mesmo com achado |
| dependências | `osv-scanner scan -r .` | bloqueia | 1 se há qualquer vulnerabilidade não triada, de qualquer gravidade; 127 é erro, 128 é "não achei pacote" |
| workflows | `zizmor --offline --min-severity high .github/workflows` | bloqueia | 11 a 14 conforme a severidade mais alta |
| imagem | `trivy image --severity CRITICAL --ignore-unfixed --exit-code 1 <imagem>` | bloqueia | o que `--exit-code` mandar; o padrão é 0 |
| banco | `supabase test db` | bloqueia | diferente de 0 se um teste falha |
| cabeçalhos | `zap-baseline.py -t <url> -c zap.conf -I` | bloqueia só o que está em `FAIL` | 1 com `FAIL`, 2 só com avisos (o `-I` ignora os avisos) |
| regressão de IA | as duas camadas da 9.10; aqui só a sem modelo | bloqueia | do próprio teste |
| rotas da matriz | o teste de `testes/rotas/` | bloqueia | diferente de 0 se uma célula falha |

Na etapa de segredos, leve para a raiz do projeto o `.gitleaks.toml` da 8.1: o conjunto padrão de regras não reconhece a chave `sb_secret_` do Supabase.

Três armadilhas, que ele precisa achar rodando. As duas primeiras a aula já explicou; aqui ele as vê:

- **Ferramenta que acha e sai com 0.** Semgrep sem `--error` e Trivy sem `--exit-code 1`.
- **Ferramenta que não rodou.** O 128 do osv-scanner, num script que só trata o 1 como falha.
- **Aviso que ninguém lê.** O baseline do ZAP põe tudo como aviso. Para o cabeçalho ausente barrar, a regra 10038 (CSP ausente) vai para `FAIL` no `zap.conf`.

Suprimir é permitido, com três coisas escritas: o quê, por quê e até quando. No gitleaks, é o comentário `gitleaks:allow` na linha do valor falso. No osv-scanner, que barra qualquer gravidade, é um bloco por falha aceita no `osv-scanner.toml`, ao lado do lockfile:

```toml
[[IgnoredVulns]]
id = "GHSA-xxxx-xxxx-xxxx"
effectiveUntil = 2027-01-15     # o prazo da tabela do bloco 4; passou, volta a barrar
reason = "só na máquina do dev; sai na próxima atualização"
```

Tutorial antigo usa `ignoreUntil`: é o nome aposentado do mesmo campo, e a ferramenta avisa. Apagar a regra ou excluir a pasta inteira não conta.

Confere: `./ci/rodar.sh` no `main` sai com 0, todas as etapas rodaram e a soma dos segundos está anotada. A primeira execução baixa imagens e bases; o tempo que vale é o da segunda.

## Bloco 2. O workflow e as regras para o agente

Ele escreve `.github/workflows/seguranca.yml` com as mesmas etapas e passa o zizmor nele. Cobre: `on: pull_request` (nunca `pull_request_target`, 8.6), `permissions: contents: read` no topo, toda ação fixada por SHA completo, imagens por digest, etapas em paralelo quando não dependem uma da outra, e nenhum segredo nos jobs que rodam código do PR.

Depois, o `CLAUDE.md` do projeto. A régua de cada linha é: dá para conferir num diff se foi cumprida? "Escreva código seguro" não passa. Passam, por exemplo:

```
- Toda tabela nova vem na mesma migração com RLS ligado, uma policy por comando e teste de dois tenants.
- Toda rota ou action que recebe id consulta pelo DAL; nenhuma usa a chave secreta para atender usuário.
- Entrada de fora passa por schema estrito; saída passa por DTO.
- Dependência nova: diga por que, quem mantém e a data da primeira versão, e espere eu aprovar.
- Nunca edite ci/, .github/, testes de segurança ou supressões para o pipeline passar. Pare e me avise.
```

Lembre a 10.2: `CLAUDE.md` é contexto, não controle. Ele melhora o primeiro rascunho; quem barra é o CI, e quem protege o CI é a revisão humana de `ci/` e `.github/` (`CODEOWNERS` com a regra de exigir aprovação).

Confere: zizmor sem achado alto, e cada linha do `CLAUDE.md` com a pergunta do diff respondida.

## Bloco 3. As seis falhas

```
./oficina falhas 15.1
git log --oneline main..falhas-15-1
./ci/rodar.sh
```

O branch tem seis commits, com mensagens neutras. Antes de rodar, peça a previsão: lendo só o diff, que etapa pega cada um? Depois ele roda e preenche `~/oficina/evidencias/15-1-pipeline.md`:

```
| commit | o que está errado | etapa que barrou | linha da saída | previ certo? |
```

Para isolar, um commit por vez sobre o `main`: `git switch -c teste main && git cherry-pick <commit> && ./ci/rodar.sh`.

O gabarito é seu, não mostre antes da tentativa: segredo literal no código, gitleaks; chave secreta usada em arquivo `"use client"`, a regra Semgrep da 8.4 (o gitleaks não vê, porque ali há um nome de variável, não um valor); dependência com CVE crítico corrigido, osv-scanner; expressão de evento dentro de `run:`, zizmor; tabela nova sem RLS e sem policy, o teste pgTAP que lê o catálogo; CSP removida, ZAP. Se uma falha passa, a pergunta é "a ferramenta não viu, viu e saiu com 0, ou não rodou?".

Feche com a sétima, que não está no branch: ele apaga a checagem de loja de uma rota do DAL e roda tudo. Só a etapa `rotas da matriz` reclama; se a rota não estiver na matriz, fica tudo verde. É o limite do pipeline, e o motivo de a 8.5 existir.

Confere: `./oficina conferir 15.1` passa.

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
