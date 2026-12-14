# Referências, aula 8.4

Formato dos itens: bullet de três linhas, título, link, por que vale. É esse formato que o `REFERENCIAS.md` da raiz lê. A prosa fora dos bullets é instrução para você, o tutor, e não chega ao aluno.

Tudo aqui é em inglês, menos o que você explicar. Os números do estudo de pacotes alucinados foram conferidos no texto do artigo (resumo e seção de persistência): use estes e não arredonde para "20%" sem dizer que é a média dos modelos abertos. Os 43%, 39% e 58% são sobre pedidos que já tinham gerado um nome inventado, refeitos dez vezes, e não sobre pedidos quaisquer. Os modelos testados são de 2024; diga que modelos novos podem errar menos, e que o ataque continua valendo enquanto o erro não for zero.

## Citadas

Link solto no parágrafo em que o assunto aparece. Sem convite, sem cerimônia, sem parar a aula.

**marco `pacote-alucinado`**

- **Spracklen et al., *We Have a Package for You! A Comprehensive Analysis of Package Hallucinations by Code Generating LLMs*** — USENIX Security 2025 · ~5 min no resumo; ~10 min na seção de persistência (RQ3)
  https://www.usenix.org/conference/usenixsecurity25/presentation/spracklen
  A página do artigo no congresso: 16 modelos, 576 mil trechos, 5,2% e 21,7% de pacotes inexistentes, 205.474 nomes inventados.

- **arXiv 2406.10279 (a versão aberta do mesmo artigo)** — arxiv.org, revisão de 02/03/2025 · leitura longa
  https://arxiv.org/abs/2406.10279
  Onde estão os números de repetição: 43% das invenções voltam em 10 de 10 pedidos, 39% não voltam nenhuma vez, 58% voltam mais de uma vez, 81% são de um modelo só; e as mitigações testadas.

- **OSV, *MAL-2025-48781: Malicious code in unused-imports (npm)*** — osv.dev, publicado em 27/10/2025 · ~2 min
  https://osv.dev/vulnerability/MAL-2025-48781
  O registro do pacote do exemplo: a instalação trazia um programa que roubava tokens de npm, de git e de CI. O `npm view unused-imports` mostra hoje o nome trancado pelo npm.

- **Aikido, *What is Slopsquatting? The AI Package Hallucination Attack Already Happening*** — aikido.dev, 20/02/2026 · ~8 min de leitura
  https://www.aikido.dev/blog/slopsquatting-ai-package-hallucination-attacks
  O `unused-imports`, com a ressalva de que a intenção de quem escolheu o nome não se prova, e o `react-codeshift`, um nome inventado que se espalhou por 237 repositórios.

**marco `erros-frequentes`**

- **Next.js Docs, *How to think about data security*, seção "Mutating Data"** — nextjs.org · ~8 min (a seção)
  https://nextjs.org/docs/app/guides/data-security
  A Server Action é alcançável por POST direto mesmo que nenhuma tela a use, a checagem da página não vale para a action, e autenticação não é autorização: três dos erros que o agente mais comete, na voz do framework.

**marco `sast`**

- **Semgrep Docs** — semgrep.dev · ~10 min na introdução
  https://semgrep.dev/docs/
  Como rodar e os conjuntos de regras do registro. A página do motor pago (docs.semgrep.dev, "Semgrep Pro engine") diz que a versão aberta só analisa dentro de uma função; entre funções e arquivos, é o motor pago.

- **CodeQL Docs** — codeql.github.com · ~10 min na introdução
  https://codeql.github.com/docs/
  O código como banco de dados consultável e as consultas de fluxo de dados; no GitHub, é o code scanning.

- **Trail of Bits, *Testing Handbook*, capítulo Semgrep** — appsec.guide · ~20 min no capítulo; ~5 min em "when to use"
  https://appsec.guide/docs/static-analysis/semgrep/
  Como uma empresa de auditoria usa o Semgrep de verdade: quando ele serve, quando não, e como ligar no CI sem afogar o time em ruído.

- **Semgrep Docs, *Taint analysis*** — semgrep.dev · ~10 min de leitura
  https://semgrep.dev/docs/writing-rules/data-flow/taint-mode/overview
  Fonte, destino e o alcance da análise: a regra do exemplo do marco é deste modo.

**marco `regra-propria`**

- **Semgrep Docs, *Rule syntax*** — semgrep.dev · ~15 min de leitura; ~5 min em `pattern-inside`, `pattern-either` e `pattern-regex`
  https://semgrep.dev/docs/writing-rules/rule-syntax
  Os operadores que a regra do laboratório usa e como eles se combinam.

- **Next.js Docs, *How to think about data security*, seção "Preventing client-side execution of server-only code"** — nextjs.org · ~2 min (a seção)
  https://nextjs.org/docs/app/guides/data-security
  O `import 'server-only'` que faz o build falhar quando um componente de cliente importa o módulo: a segunda camada, que pega o que a regra de um arquivo só não vê.

As regras desta aula foram testadas com a imagem oficial (Semgrep 1.188.0, dezembro de 2026). A do exemplo (`getSession` em arquivo `"use server"`) aponta o arquivo de servidor e não o de cliente. A de taint aponta a rota que concatena na mesma função e não a que concatena em outro arquivo. A do laboratório: `pattern-inside` com a diretiva seguida de `...`, mais um `pattern-either` com os nomes das variáveis e um `pattern-regex`, dispara no arquivo de cliente e não no de servidor, com ou sem ponto e vírgula depois da diretiva. Não entregue a regra pronta; dê os operadores se ele travar.

**marco `ia-revisa-ia`**

- **anthropics/claude-code-security-review** — GitHub, README · ~8 min
  https://github.com/anthropics/claude-code-security-review
  A Action de revisão por IA e o `/security-review` do Claude Code; leia com ele a seção de considerações de segurança: não é endurecida contra injeção de prompt e só deve revisar PR confiável, com aprovação para colaborador externo.

## Caso real

- **Lasso Security (Bar Lanyado), *Diving Deeper into AI Package Hallucinations*** — lasso.security, 28/03/2024 · ~8 min de leitura
  https://www.lasso.security/blog/ai-package-hallucinations
  O experimento do `huggingface-cli`: pacote vazio registrado com o nome que os modelos inventavam, mais de 30 mil downloads em três meses, e a instrução errada no README de um repositório de pesquisa da Alibaba.

O artigo de Spracklen et al. (marco `pacote-alucinado`) é a medida em escala do mesmo mecanismo.

## Sugeridas

**marco `pacote-alucinado`**

- **Tanya Janca, *What is 'SlopSquatting'?*** — YouTube, SheHacksPurple · 1:00
  https://www.youtube.com/watch?v=dvsXgAm3q7s&hl=en&persist_hl=1
  A definição em um minuto, na voz de uma educadora de AppSec: cabe no meio da aula, logo depois da explicação.

**marco `regra-propria`**

- **Semgrep, *How to write a rule using Semgrep*** — YouTube, semgrep · 4:26
  https://www.youtube.com/watch?v=swD6oJxMqpE&hl=en&persist_hl=1
  Os criadores da ferramenta mostrando como se escreve uma regra. É de 2020: se a tela do aluno for diferente, vale a doc. Bom antes do passo 3 do laboratório.

**fechamento**

- **Tanya Janca, *OWASP Top 10, Vibe Coding, and What Developers Miss*** — YouTube, The Secure Disclosure · 38:14
  https://www.youtube.com/watch?v=LSYkD-MKdmk&hl=en&persist_hl=1
  Uma educadora de AppSec conhecida discutindo o que o código gerado por IA deixa passar à luz do Top 10; conversa, não aula, para o fim da semana.
