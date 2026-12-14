# Referências, aula 8.4

Formato dos itens: bullet de três linhas, título, link, por que vale. É esse formato que o `REFERENCIAS.md` da raiz lê. A prosa fora dos bullets é instrução para você, o tutor, e não chega ao aluno.

Tudo aqui é em inglês, menos o que você explicar. Os números do estudo de pacotes alucinados foram conferidos no texto do artigo (resumo e seção de persistência): use estes e não arredonde para "20%" sem dizer que é a média dos modelos abertos. Os modelos testados são de 2024; diga que modelos novos podem errar menos, e que o ataque continua valendo enquanto o erro não for zero.

## Citadas

Link solto no parágrafo em que o assunto aparece. Sem convite, sem cerimônia, sem parar a aula.

**marco `pacote-alucinado`**

- **Spracklen et al., *We Have a Package for You! A Comprehensive Analysis of Package Hallucinations by Code Generating LLMs*** — USENIX Security 2025 · ~5 min no resumo; ~10 min na seção de persistência (RQ3)
  https://www.usenix.org/conference/usenixsecurity25/presentation/spracklen
  A página do artigo no congresso: 16 modelos, 576 mil trechos, 5,2% e 21,7% de pacotes inexistentes, 205.474 nomes inventados.

- **arXiv 2406.10279 (a versão aberta do mesmo artigo)** — arxiv.org, revisão de 02/03/2025 · leitura longa
  https://arxiv.org/abs/2406.10279
  Onde estão os números de repetição: 43% das invenções voltam em 10 de 10 pedidos, 58% voltam mais de uma vez, 81% são de um modelo só; e as mitigações testadas.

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

**marco `regra-propria`**

- **Semgrep Docs, *Rule syntax*** — semgrep.dev · ~15 min de leitura; ~5 min em `pattern-inside`, `pattern-either` e `pattern-regex`
  https://semgrep.dev/docs/writing-rules/rule-syntax
  Os operadores que a regra do laboratório usa e como eles se combinam.

- **Next.js Docs, *How to think about data security*, seção "Preventing client-side execution of server-only code"** — nextjs.org · ~2 min (a seção)
  https://nextjs.org/docs/app/guides/data-security
  O `import 'server-only'` que faz o build falhar quando um componente de cliente importa o módulo: a segunda camada, que pega o que a regra de um arquivo só não vê.

A regra do laboratório foi testada na construção da aula com a imagem oficial do Semgrep: `pattern-inside` com a diretiva seguida de `...`, mais um `pattern-either` com os nomes das variáveis e um `pattern-regex`, dispara no arquivo de cliente e não no de servidor, com ou sem ponto e vírgula depois da diretiva. Não entregue a regra pronta; dê os operadores se ele travar.

**marco `ia-revisa-ia`**

- **anthropics/claude-code-security-review** — GitHub, README · ~8 min
  https://github.com/anthropics/claude-code-security-review
  A Action de revisão por IA e o `/security-review` do Claude Code; leia com ele a seção de considerações de segurança: não é endurecida contra injeção de prompt e só deve revisar PR confiável, com aprovação para colaborador externo.

## Caso real

O caso real desta aula é o próprio artigo (marco `pacote-alucinado`).

## Sugeridas

**fechamento**

- **Tanya Janca, *OWASP Top 10, Vibe Coding, and What Developers Miss*** — YouTube, The Secure Disclosure · 38:14
  https://www.youtube.com/watch?v=LSYkD-MKdmk&hl=en&persist_hl=1
  Uma educadora de AppSec conhecida discutindo o que o código gerado por IA deixa passar à luz do Top 10; conversa, não aula, para o fim da semana.
