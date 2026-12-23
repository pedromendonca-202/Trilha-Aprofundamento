# Referências, aula 5.4

Formato dos itens: bullet de três linhas, título, link, por que vale. É esse formato
que o `REFERENCIAS.md` da raiz lê. A prosa fora dos bullets é instrução para você,
o tutor, e não chega ao aluno.

Se ele só for ver uma coisa, são os dois vídeos curtos sobre ocupação e capacidade: somam seis minutos. As páginas foram abertas em 22 e 23/12/2026.

## Citadas

Link solto no parágrafo em que o assunto aparece. Sem convite, sem cerimônia, sem parar a aula.

**marco `gargalo-real`**

- **Amazon, *resumo do evento do Kinesis em us-east-1*** — 25/11/2020 · 8 min de leitura
  https://aws.amazon.com/message/11201/
  O caso real por quem o viveu: crescer para os lados passou de um limite que ninguém olhava.

**marco `filas-no-desenho`**

- **Marc Brooker, *Latency Sneaks Up On You*** — blog, ago/2021 · 6 min de leitura
  https://brooker.co.za/blog/2021/08/05/utilization.html
  A curva da espera contra a ocupação, desenhada, e por que o número de utilização engana.

- **Microsoft, *Padrão de Nivelamento de Carga Baseado em Fila*** — Azure Architecture Center, em português · 8 min de leitura
  https://learn.microsoft.com/pt-br/azure/architecture/patterns/queue-based-load-leveling
  Quando a fila nivela o pico, e a lista de quando não usar.

**marco `medir-sem-se-enganar`**

- **Grafana k6, *Open and closed models*** — documentação · 6 min de leitura
  https://grafana.com/docs/k6/latest/using-k6/scenarios/concepts/open-vs-closed/
  Os dois jeitos de gerar carga e como escolher a taxa de chegada na ferramenta usada em produção.

**marco `antipadroes-de-desempenho`**

- **Microsoft, *Testes de desempenho e antipadrões*** — Azure Architecture Center, em português · catálogo, consulta
  https://learn.microsoft.com/pt-br/azure/architecture/antipatterns/
  Os dez, cada um com código errado, código certo e como detectar.

- **Vercel, *Database connection pool management*** — documentação · 5 min de leitura
  https://vercel.com/docs/functions/functions-api-reference/vercel-functions-package#database-connection-pool-management
  O pool fora da função e o `attachDatabasePool`, com exemplo pronto.

- **Supabase, *Connect to your database*** — documentação · consulta
  https://supabase.com/docs/guides/database/connecting-to-postgres
  Qual endereço usar em cada caso, e o que o modo transação não aceita.

## Sugeridas

**marco `filas-no-desenho`**

- **Back of the Envelope, *Why 90% busy is not 10% headroom*** — vídeo, em inglês, nov/2026 · 2 min
  https://www.youtube.com/watch?v=MkOfX-6wVEE&hl=en&persist_hl=1
  O supermercado da aula em animação: por que os últimos por cento de ocupação custam tanto.

- **Back of the Envelope, *How much capacity do you need? Little's law and backpressure*** — vídeo, em inglês · 4 min
  https://www.youtube.com/watch?v=WoAIYK4gEW4&hl=en&persist_hl=1
  A conta de capacidade feita com lápis, do mesmo jeito da lei de Little.

**marco `medir-sem-se-enganar`**

- **Gil Tene, *How NOT to Measure Latency*** — palestra na Strange Loop, em inglês, set/2015 · 43 min
  https://www.youtube.com/watch?v=lJ8ydIuPFeU&hl=en&persist_hl=1
  De onde vem a expressão omissão coordenada. Longa, engraçada, e muda o jeito de ler gráfico de latência.
