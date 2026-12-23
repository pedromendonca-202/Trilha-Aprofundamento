# Referências, aula 4.5

Formato dos itens: bullet de três linhas, título, link, por que vale. É esse formato
que o `REFERENCIAS.md` da raiz lê. A prosa fora dos bullets é instrução para você,
o tutor, e não chega ao aluno.

Se for ler uma coisa só, que seja o texto da Amazon: diz com franqueza como um serviço
fica dependente do próprio cache. Todas as páginas foram abertas em 22/12/2026.

## Citadas

Link solto no parágrafo em que o assunto aparece. Sem convite, sem parar a aula.

**marco `revisao-padroes-cache`**

- **Microsoft, *Padrão Cache-Aside*** — Azure Architecture Center, em português · 10 min de leitura
  https://learn.microsoft.com/pt-br/azure/architecture/patterns/cache-aside
  O padrão do dia a dia, com a ordem certa: gravar no banco e depois apagar do cache.

**marco `camadas`**

- **Next.js, *Caching*** — documentação · consulta
  https://nextjs.org/docs/app/getting-started/caching
  `use cache`, prazos e marcas, com exemplos. Confira a versão do seu projeto antes de copiar.

- **Next.js, *use cache: remote*** — documentação · consulta
  https://nextjs.org/docs/app/api-reference/directives/use-cache-remote
  Quando a memória da instância não basta, e a comparação entre os três tipos.

**marco `cache-vira-capacidade`**

- **AWS, *Caching challenges and strategies*** — Amazon Builders' Library · 12 min de leitura
  https://builder.aws.com/content/3K9TeXp6strMiJ4vhakpRD7BQWO/caching-challenges-and-strategies
  O serviço "viciado" em cache, os dois prazos e o conselho de testar com o cache desligado.

**marco `cache-como-degradacao`**

- **RFC 5861, *HTTP Cache-Control Extensions for Stale Content*** — IETF, 2010 · 5 min de leitura
  https://www.rfc-editor.org/rfc/rfc5861
  `stale-while-revalidate` e `stale-if-error`: servir velho, com prazo, já previsto no HTTP.

**caso real**

- **Slack, *Slack's Incident on 2-22-22*** — Slack Engineering, abr/2022 · 15 min de leitura
  https://slack.engineering/slacks-incident-on-2-22-22/
  Um cache que esvazia no pico, um banco que satura e um sistema que não volta sozinho.

## Sugeridas

- **ByteByteGo, *Caching Pitfalls Every Developer Should Know*** — YouTube, mar/2024 · 6:40
  https://www.youtube.com/watch?v=wh98s0XhMmQ&hl=en&persist_hl=1
  Manada, chave inexistente e queda do cache, desenhados. Antes do laboratório. Em inglês, com legenda.

- **Hello Interview, *Caching in System Design Interviews*** — YouTube, nov/2025 · 30:13
  https://www.youtube.com/watch?v=1NngTUYPdpI&hl=en&persist_hl=1
  Onde pôr o cache num desenho e como defender a escolha. Em inglês, com legenda.

- **MIT 6.824, *Cache Consistency: Memcached at Facebook*** — YouTube, Robert Morris, 2020 · 1:18:00
  https://www.youtube.com/watch?v=Myp8z0ybdzM&hl=en&persist_hl=1
  A fresta da invalidação e os *leases*, com calma. Marco `consistencia-e-invalidacao`. Em inglês, com legenda.
