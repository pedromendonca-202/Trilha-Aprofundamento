# Referências, aula 8.5

Formato dos itens: bullet de três linhas, título, link, por que vale. É esse formato
que o `REFERENCIAS.md` da raiz lê. A prosa fora dos bullets é instrução para você,
o tutor, e não chega ao aluno.

Páginas abertas em 22/12/2026, em inglês. O método dos hotspots inteiro está no livro *Your Code as
a Crime Scene*, de Adam Tornhill (2ª edição, 2024), que é pago; o vídeo abaixo cobre a ideia.

## Citadas

Link solto no parágrafo em que o assunto aparece. Sem convite, sem cerimônia, sem parar a aula.

**marco `recuperar-a-arquitetura`**

- **Matt Palmer, *Statement on CVE-2025-48757*** — mattpalmer.io, maio de 2025 · ~5 min
  https://mattpalmer.io/posts/2025/05/CVE-2025-48757/
  O relato de quem achou a falha dos projetos gerados pela Lovable, com a linha do tempo.

- **Supabase, *Row Level Security*** — supabase.com · ~10 min
  https://supabase.com/docs/guides/database/postgres/row-level-security
  O que acontece com uma tabela exposta sem RLS, e quem passa por cima dela.

**marco `hotspots`**

- **Adam Tornhill, *code-maat*** — GitHub, GPL-3.0 · ~8 min
  https://github.com/adamtornhill/code-maat
  A ferramenta que tira hotspots e acoplamento de mudança do Git em repositório grande. Pede Java.

**marco `tabela-de-riscos`**

- **Microsoft, *Performance antipatterns for cloud applications*** — Azure Architecture Center · consulta
  https://learn.microsoft.com/en-us/azure/architecture/antipatterns/
  Dez defeitos com nome, sintoma e conserto. Serve de lista de conferência para um sistema que você não conhece.

- **AWS, *Well-Architected Framework*** — introdução, 16/11/2026 · ~5 min
  https://docs.aws.amazon.com/wellarchitected/latest/framework/welcome.html
  A revisão como conversa construtiva, e não como auditoria. Vale ler antes de escrever a primeira linha da tabela.

**marco `plano-30-60-90`**

- **Cartwright, Horn e Lewis, *Patterns of Legacy Displacement*** — martinfowler.com, 05/03/2024 · ~20 min
  https://martinfowler.com/articles/patterns-legacy-displacement/
  Fatiar por resultado, arquitetura de transição e a armadilha de copiar tudo o que o antigo faz.

- **Microsoft, *Strangler Fig pattern*** — Azure Architecture Center, 24/11/2026 · ~7 min
  https://learn.microsoft.com/en-us/azure/architecture/patterns/strangler-fig
  Os passos da troca aos poucos e, principalmente, quando não usar.

## Sugeridas

Para depois da aula, se ele quiser continuar.

**marco `hotspots`**

- **Adam Tornhill, *Prioritizing Technical Debt as If Time & Money Matters*** — GOTO 2020, YouTube · 36 min
  https://www.youtube.com/watch?v=A2N58uQxclI&hl=en&persist_hl=1
  A ideia do hotspot contada pelo autor, em repositórios grandes e conhecidos.

**marco `plano-30-60-90`**

- **Martin Fowler, *Technical Debt Quadrant*** — martinfowler.com, 14/10/2009 · ~3 min
  https://martinfowler.com/bliki/TechnicalDebtQuadrant.html
  Prudente ou imprudente, assumida ou por descuido: quatro nomes que melhoram a conversa com o cliente.
