# Referências, aula 1.1

Formato dos itens: bullet de três linhas, título, link, por que vale. É esse formato
que o `REFERENCIAS.md` da raiz lê. A prosa fora dos bullets é instrução para você,
o tutor, e não chega ao aluno.

Quase tudo aqui é em inglês; o livro do Marco Tulio Valente é em português e aberto. O melhor
para quem está começando é a seção curta do MIT, colada ao primeiro marco. Os projetos abertos
são para olhar com as cinco perguntas, e não para ler inteiros.

## Citadas

Link solto no parágrafo em que o assunto aparece. Sem convite, sem parar a aula.

**marco `baratear-a-mudanca`**

- **Titus Winters e outros, *Software Engineering at Google*, capítulo 1** — O'Reilly, 2020, leitura aberta · ~30 min
  https://abseil.io/resources/swe-book/html/ch01.html
  A origem de "engenharia é programação integrada no tempo" e da ideia de código sustentável: o time é capaz de mudar o que precisar, mesmo que escolha não mudar.

- **DORA, *State of AI-assisted Software Development*** — Google Cloud, 2025 · 3 min a página de apresentação
  https://dora.dev/research/2025/dora-report/
  A frase citada na aula: o papel principal da IA é o de amplificador, do que a organização tem de forte e de fraco.

- **Martin Fowler, *Is High Quality Software Worth the Cost?*** — martinfowler.com, 2019 · ~12 min
  https://martinfowler.com/articles/is-quality-worth-cost.html
  Por que deixar a qualidade interna de lado atrasa o próprio time, e em quanto tempo. É argumento de experiência, e o autor diz isso.

- **James Walden, *The Impact of a Major Security Event on an Open Source Project: The Case of OpenSSL*** — 2020 · consulta
  https://arxiv.org/abs/2005.14242
  O estudo do `## Caso real`: estilo, autores e vulnerabilidades antes e depois da falha, e o dinheiro que entrou no período.

- **PCWorld, *OpenSSL project publishes roadmap to counter criticism*** — jul/2014 · 3 min
  https://www.pcworld.com/article/440133/openssl-project-publishes-roadmap-to-counter-criticism.html
  A lista de problemas que o próprio projeto admitiu, noticiada na semana em que saiu.

**marco `ler-por-fora`**

- **Epic Stack** — repositório aberto, MIT · 10 min com o raio-x
  https://github.com/epicweb-dev/epic-stack
  O projeto aberto do laboratório: pequeno, legível, com cada decisão numa página numerada em `docs/decisions`. Copie o jeito, não a tecnologia.

- **DORA, *Code maintainability*** — dora.dev · ~6 min
  https://dora.dev/capabilities/code-maintainability/
  A mesma régua em outras palavras: achar exemplo, reaproveitar, mudar código de outro time, atualizar dependência sem quebrar.

**marco `o-que-nao-copiar`**

- **openstatus** — repositório aberto, no estado lido em dezembro de 2026 · 10 min
  https://github.com/openstatusHQ/openstatus/tree/0401ee0986c6e5accda9e49d63d0c0e9de9ca5d7
  O exemplo da tabela: produto de verdade, tocado quase por uma dupla, com agentes no dia a dia. Veja o `AGENTS.md` da raiz e o que não existe lá.

- **Next.js SaaS Starter** — repositório aberto, MIT, no estado lido em dezembro de 2026 · 5 min
  https://github.com/nextjs/saas-starter/tree/6e33e58b1e553a41fe22e6b941a7229a002de361
  O exercício inverso: pastas claras, e nenhum teste, linter ou CI. Um ponto de partida, e não um repositório de time.

- **GitHub Docs, *Como criar um arquivo padrão de integridade da comunidade*** — em português · consulta
  https://docs.github.com/pt/communities/setting-up-your-project-for-healthy-contributions/creating-a-default-community-health-file
  Os arquivos que o GitHub reconhece pelo nome, e as três pastas em que ele procura.

## Sugeridas

Pela regra do relógio: a primeira é curta e cabe no meio da aula, colada ao marco `baratear-a-mudanca`. As outras duas são para depois; ofereça uma só.

- **MIT 6.102, *Static Checking*, seção "Hacking vs. engineering"** — notas de aula, 2026, em inglês · 2 min a seção
  https://web.mit.edu/6.102/www/sp26/classes/01-static-checking/#hacking_vs_engineering
  Três hábitos de quem programa no otimismo e três de quem faz engenharia. Quem constrói só no embalo do agente se reconhece na primeira lista.

- **Marco Tulio Valente, *Engenharia de Software Moderna*, capítulo 1** — livro aberto, em português · ~40 min
  https://engsoftmoderna.info/cap1.html
  O que é engenharia de software e os tipos de manutenção que um sistema recebe depois de pronto, com exemplos.

- **MIT Missing Semester, *Code Quality*** — notas de aula, 2026, em inglês · ~20 min
  https://missing.csail.mit.edu/2026/code-quality/
  Formatador, linter, testes e CI num texto só, com o conselho que virou o laboratório: ache um bom projeto parecido com o seu e leia a configuração dele.
