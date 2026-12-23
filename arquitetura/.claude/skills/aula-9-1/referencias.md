# Referências, aula 9.1

Formato dos itens: bullet de três linhas, título, link, por que vale. É esse formato
que o `REFERENCIAS.md` da raiz lê. A prosa fora dos bullets é instrução para você,
o tutor, e não chega ao aluno.

Tudo aqui é em inglês. Para quem está começando, o que mais rende é o vídeo do Cunningham: cinco minutos, da boca de quem criou a palavra. O texto de flags é longo; indique o trecho, e não o artigo. Os links foram abertos em 22 e 23/12/2026.

## Citadas

Link solto no parágrafo em que o assunto aparece. Sem convite, sem cerimônia, sem parar a aula.

**marco `fitness-functions`**

- **Fitness Function Katas** — site do livro *Building Evolutionary Architectures* · ~5 min de leitura
  https://evolutionaryarchitecture.com/ffkatas/index.html
  A definição original, em um parágrafo, e exercícios prontos para fazer em grupo.

- **dependency-cruiser** — Sander Verweij, repositório · consulta
  https://github.com/sverweij/dependency-cruiser
  A ferramenta de fronteira entre módulos do laboratório. Vale para achar a regra que se quer escrever.

- **oasdiff** — site da ferramenta · consulta
  https://www.oasdiff.com/
  O que ela considera quebra de contrato numa API. É a versão pronta do guardião de contrato que ele conserta à mão.

- **Supabase CLI, *supabase issues*** — documentação do Supabase · consulta
  https://supabase.com/docs/reference/cli/supabase-issues
  A verificação pronta de segurança e desempenho. Atenção ao padrão: sem `--fail-on`, ela mostra o problema e termina em zero.

**marco `entrega-progressiva`**

- **Feature Toggles (aka Feature Flags)** — Pete Hodgson, out/2017 · longo; a seção "Managing the carrying cost" basta
  https://martinfowler.com/articles/feature-toggles.html
  Os quatro tipos de flag, quanto cada um deve viver e por que toda flag tem custo de carregar.

- **SEC, ordem contra a Knight Capital** — SEC, out/2013 · PDF, consulta
  https://www.sec.gov/litigation/admin/2013/34-70694.pdf
  A fonte do caso real, com a flag reaproveitada, o oitavo servidor e os 97 emails.

- **Cloudflare outage on December 5, 2025** — Cloudflare, dez/2025 · ~8 min de leitura
  https://blog.cloudflare.com/5-december-2025-outage/
  A chave de desligar que nunca tinha sido usada naquele tipo de regra.

**marco `divida-tecnica`**

- **Technical Debt Quadrant** — Martin Fowler, out/2009 · ~3 min de leitura
  https://martinfowler.com/bliki/TechnicalDebtQuadrant.html
  A tabela da aula, com o motivo de a dívida prudente e sem querer acontecer com time bom.

- **Debt Behind the AI Boom** — estudo no arXiv, 2026 · resumo, ~2 min
  https://arxiv.org/abs/2603.28592
  De onde saem os 22,7%. Leia junto com o próximo, que aponta para outro lado.

- **Will It Survive?** — estudo no arXiv, 2026 · resumo, ~2 min
  https://arxiv.org/abs/2601.16809
  O estudo que não viu o código de agente ser mexido mais cedo que o humano.

## Sugeridas

Pela regra do relógio: curto pode pausar a aula, colado ao marco; longo, um só, no fechamento.

- **Ward Cunningham, *Debt Metaphor*** — YouTube, fev/2009 · 4:44
  https://www.youtube.com/watch?v=pqeJFYwnkjE&hl=en&persist_hl=1
  Quem criou a metáfora explica o que quis dizer, e o que nunca quis: defender código malfeito. Marco `divida-tecnica`.

- **Building Evolutionary Architectures** — GOTO 2023, YouTube · 46:08
  https://www.youtube.com/watch?v=m2ZlX1je3as&hl=en&persist_hl=1
  Para depois da aula: a ideia inteira, com exemplos de guardião além dos quatro daqui.

- **Prioritizing Technical Debt as If Time & Money Matters** — Adam Tornhill, GOTO, dez/2020 · 35:36
  https://www.youtube.com/watch?v=A2N58uQxclI&hl=en&persist_hl=1
  Como achar no histórico do Git onde o juro mora. Par da 8.5.
