# Referências, aula 5.6

Formato dos itens: bullet de três linhas, título, link, por que vale. É esse formato
que o `REFERENCIAS.md` da raiz lê. A prosa fora dos bullets é instrução para você,
o tutor, e não chega ao aluno.

Se ele só for ler uma coisa, é o artigo da Stripe. Se for ver, o vídeo de oito minutos. As páginas foram abertas em 22 e 23/12/2026.

## Citadas

Link solto no parágrafo em que o assunto aparece. Sem convite, sem cerimônia, sem parar a aula.

**marco `algoritmos-de-rate-limit`**

- **ByteByteGo, *Rate Limiter System Design: Token Bucket, Leaky Bucket, Scaling*** — vídeo, em inglês, out/2025 · 8 min
  https://www.youtube.com/watch?v=YXkOdWBwqaA&hl=en&persist_hl=1
  Os algoritmos da tabela em animação, e o passo para várias máquinas.

**marco `onde-limitar`**

- **Paul Tarjan, *Scaling your API with rate limiters*** — blog da Stripe, mar/2017 · 10 min de leitura
  https://stripe.com/blog/rate-limiters
  Os quatro limitadores que eles usam, na ordem em que valem a pena, e o modo de observação antes de ligar.

- **Vercel, *WAF Rate Limiting*** — documentação, nov/2026 · consulta
  https://vercel.com/docs/vercel-firewall/vercel-waf/rate-limiting
  O que a borda conta em cada plano, e que os contadores são por região.

**marco `backpressure`**

- **Fred Hebert, *Queues Don't Fix Overload*** — blog, nov/2014 · 10 min de leitura
  https://ferd.ca/queues-don-t-fix-overload.html
  A pia e o ralo, contada por quem viu muita fila encher.

- **Amazon Builders’ Library, *Avoiding insurmountable queue backlogs*** — em inglês · 20 min de leitura
  https://builder.aws.com/content/3EuRcgkTP1MI0c7zM8W6HL3WIqA/avoiding-insurmountable-queue-backlogs
  O que fazer com a fila velha depois de uma parada, e como medir a idade dela.

**marco `fairness`**

- **David Yanacek, *Fairness in multi-tenant systems*** — Amazon Builders’ Library, em inglês · 20 min de leitura
  https://builder.aws.com/content/3Eupj3d2bo4fEvlzYbICMZNhQ3B/fairness-in-multi-tenant-systems
  A diferença entre 429 e 503, e como uma cota protege os outros clientes.

**marco `metaestavel`**

- **Marc Brooker, *Metastability and Distributed Systems*** — blog, mai/2021 · 6 min de leitura
  https://brooker.co.za/blog/2021/05/24/metastable/
  Gatilho e laço em poucas palavras, com o artigo original apontado no fim.

## Sugeridas

**marco `fairness`**

- **Amazon Builders’ Library, *Workload isolation using shuffle-sharding*** — em inglês · 12 min de leitura
  https://builder.aws.com/content/3F06NpJ8YeoIGP8VHTw4n81pFn8/workload-isolation-using-shuffle-sharding
  Os 8 servidores e os 28 pares, com desenho.

**marco `metaestavel`**

- **Kyle Lexmond, *We're Still Down: A Metastable Failure Tale*** — palestra na SREcon, em inglês, mar/2023 · 25 min
  https://www.youtube.com/watch?v=5ksTcC3uSUE&hl=en&persist_hl=1
  O caso real desta aula, contado por quem estava lá.
