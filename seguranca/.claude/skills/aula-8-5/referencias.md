# Referências, aula 8.5

Formato dos itens: bullet de três linhas, título, link, por que vale. É esse formato que o `REFERENCIAS.md` da raiz lê. A prosa fora dos bullets é instrução para você, o tutor, e não chega ao aluno.

Tudo aqui é em inglês. O guia de revisão de código da OWASP é de 2017 e conceitual: use-o pelo método (o que a revisão de segurança pergunta), não pelos exemplos de Java e .NET. A fonte prática do stack do aluno é a seção de auditoria da doc do Next.js. E a doc do Next.js 16 renomeou `middleware` para `proxy`: se ele tem um projeto antigo, o arquivo ainda se chama `middleware.ts`, e é o mesmo lugar. Os comandos da aula (`grep`, `git diff`, `git log -S`, o Semgrep com `-e`) foram executados em dezembro de 2026.

## Citadas

Link solto no parágrafo em que o assunto aparece. Sem convite, sem cerimônia, sem parar a aula.

**marco `por-que-manual`**

- **OWASP Code Review Guide** — owasp.org, página do projeto (v2, 2017; CC BY-SA 4.0) · ~5 min na página; o PDF é longo
  https://owasp.org/www-project-code-review-guide/
  O porquê da revisão manual de segurança: o que ela acha que teste e ferramenta não acham, e como encaixá-la no ciclo do time.

**marco `fonte-ao-sink`**

- **Semgrep Docs, *Taint analysis*** — semgrep.dev · ~10 min de leitura
  https://semgrep.dev/docs/writing-rules/data-flow/taint-mode/overview
  Fonte, sink, sanitizador e propagador como a ferramenta os define: o vocabulário da aula, e o mesmo raciocínio que a revisão manual faz quando a ferramenta não alcança.

**marco `onde-olhar`**

- **Next.js Docs, *How to think about data security*, seção "Auditing"** — nextjs.org · ~3 min (a seção)
  https://nextjs.org/docs/app/guides/data-security
  A lista de auditoria do próprio framework: camada de acesso a dados, arquivos `"use client"` e `"use server"`, pastas com colchetes ("são entrada do usuário"), `proxy.ts` e `route.ts`.

- **Next.js Docs, *proxy.js*** — nextjs.org · ~2 min na nota do topo
  https://nextjs.org/docs/app/api-reference/file-conventions/proxy
  A convenção `middleware` foi descontinuada e renomeada para `proxy`: o mesmo lugar, com outro nome, e o mesmo cuidado.

- **Supabase Docs, *Database Functions*, trecho sobre `security definer`** — supabase.com · ~3 min (o trecho)
  https://supabase.com/docs/guides/database/functions
  Prefira `security invoker`; com `security definer`, fixe o `search_path` vazio, porque a função roda com os privilégios de quem a criou e pode devolver linhas que o chamador não leria. É o que olhar numa migration.

**marco `ler-o-diff`**

- **Git, *git-log*, opções `-S` e `-G` (pickaxe)** — git-scm.com · ~3 min (as opções)
  https://git-scm.com/docs/git-log
  Achar o commit em que um texto apareceu ou sumiu: `git log -S 'isOwner' -p` mostra onde uma checagem foi removida.

**marco `metodo`**

- **Trail of Bits, *Testing Handbook*** — trailofbits.com · ~5 min na página; os capítulos são longos
  https://trailofbits.com/guides/testing-handbook/
  O guia das ferramentas que a Trail of Bits usa em auditorias reais (CC BY 4.0): como configurar Semgrep, CodeQL e Burp para um projeto, e uma metodologia repetível para aplicação web. "Hipótese antes da ferramenta" é o método desta aula, não uma citação do guia.

- **Trail of Bits, *Testing Handbook*, capítulo CodeQL** — appsec.guide · ~15 min no "Installation and first steps"
  https://appsec.guide/docs/static-analysis/codeql/
  Para quem quer confirmar uma hipótese de fluxo de dados com consulta: como montar o banco do código e rodar as consultas.

## Caso real

- **NVD, *CVE-2025-29927*** — nvd.nist.gov, publicado em 21/03/2025 · ~3 min
  https://nvd.nist.gov/vuln/detail/CVE-2025-29927
  A descrição oficial: autorização feita no middleware podia ser pulada; versões corrigidas 12.3.5, 13.5.9, 14.2.25 e 15.2.3; a mitigação de barrar o cabeçalho `x-middleware-subrequest` vindo de fora; CVSS 9.1.

- **zhero e inzo_, *Next.js and the corrupt middleware: the authorizing artifact*** — zhero-web-sec.github.io, mar/2025 · ~20 min de leitura
  https://zhero-web-sec.github.io/research-and-things/nextjs-and-the-corrupt-middleware
  A pesquisa original, contada do jeito que um auditor pensa: ler o código do framework, achar o cabeçalho interno e perguntar o que acontece se ele vier de fora.

## Sugeridas

**marco `fonte-ao-sink`**

- **LiveOverflow, *Sources and Sinks - Code Review Basics*** — YouTube, LiveOverflow · 7:52
  https://www.youtube.com/watch?v=ZaOtY4i5w_U&hl=en&persist_hl=1
  O básico de fonte e destino na revisão de código, explicado para quem está começando. É de 2018 e vale pelo raciocínio. Um pouco longo para o meio da aula: ofereça depois do exemplo do comprovante, ou no fechamento.

**fechamento**

A leitura longa do fim da semana é a pesquisa do zhero e do inzo_, no caso real. Ofereça-a inteira no fechamento, como exemplo do método da aula em texto corrido (hipótese, leitura do código do framework, prova mínima).
