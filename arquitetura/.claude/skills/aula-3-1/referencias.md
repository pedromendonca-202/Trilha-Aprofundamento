# Referências, aula 3.1

Formato dos itens: bullet de três linhas, título, link, por que vale. É esse formato
que o `REFERENCIAS.md` da raiz lê. A prosa fora dos bullets é instrução para você,
o tutor, e não chega ao aluno.

Se ele for abrir uma coisa só, é a página do Azure sobre `Accepted` e status: é o padrão
que ele mais vai usar. Limites da Vercel e do Supabase mudam; os da aula foram lidos em
22 e 23/12/2026. O conteúdo de Next.js que ele encontrar por busca costuma ser velho:
mande para a documentação.

## Citadas

Link solto no parágrafo em que o assunto aparece. Sem convite, sem cerimônia, sem parar a aula.

**marco `acoplamento-temporal`**

- **Asynchronous Request-Reply pattern** — Microsoft, Azure Architecture Center · 12 min de leitura
  https://learn.microsoft.com/en-us/azure/architecture/patterns/asynchronous-request-reply
  O roteiro inteiro do relatório: aceitar, dar o endereço de status, dizer quando voltar e o que responder se falhar.
- **Next.js Docs, *after*** — Vercel · 4 min de leitura
  https://nextjs.org/docs/app/api-reference/functions/after
  A documentação diz o que ele não garante: não repete e para no tempo máximo. É a fonte de "after não é fila".

**marco `rest-de-verdade`**

- **MDN, *ETag*** — Mozilla, em português · 5 min de leitura
  https://developer.mozilla.org/pt-BR/docs/Web/HTTP/Reference/Headers/ETag
  O carimbo da versão, com a edição simultânea explicada pelo mesmo par `If-Match` e 412.
- **RFC 9110, *HTTP Semantics*, seções 9.2 e 15** — IETF, 2022 · consulta
  https://www.rfc-editor.org/rfc/rfc9110.html
  A norma que define o que cada método promete e o que cada código quer dizer. Para tirar dúvida, e não para ler inteira.
- **REST APIs must be hypertext-driven** — Roy Fielding, 2008 · 5 min de leitura
  https://roy.gbiv.com/untangled/2008/rest-apis-must-be-hypertext-driven
  O criador do termo dizendo por que quase nenhuma API chamada de REST é REST.

**marco `rpc-graphql-pelo-consumidor`**

- **Next.js Docs, *Data Security*** — Vercel · 15 min de leitura
  https://nextjs.org/docs/app/guides/data-security
  Server Action é alcançável por `POST` direto, e a proteção da página não vale para ela. Leitura obrigatória para quem gera código com agente.
- **GraphQL, *Performance*** — GraphQL Foundation, 2026 · 8 min de leitura
  https://graphql.org/learn/performance/
  O N+1 e o agrupador, contados por quem mantém o padrão.

**marco `tempo-real`**

- **Vercel Docs, *Configuring Maximum Duration*** — Vercel · 5 min de leitura
  https://vercel.com/docs/functions/configuring-functions/duration
  Quanto uma função pode durar em cada plano. Confira aqui antes de prometer conexão longa.
- **Supabase Docs, *Realtime Limits*** — Supabase, 2026 · 4 min de leitura
  https://supabase.com/docs/guides/realtime/limits
  Conexões e mensagens por plano. São os números a comparar com o total de telas abertas.

## Sugeridas

Pela regra do relógio: curto, até uns cinco minutos ou trecho recortado, pode pausar a aula colado ao marco; longo, um só, no fechamento.

- **Top 6 Most Popular API Architecture Styles** — ByteByteGo, 2023 · 4 min · em inglês
  https://www.youtube.com/watch?v=4vLxWqE94l4&hl=en&persist_hl=1
  Panorama rápido dos estilos em desenho. Antes ou logo depois do marco `rpc-graphql-pelo-consumidor`.
- **Usando eventos enviados pelo servidor** — MDN, em português · 10 min de leitura
  https://developer.mozilla.org/pt-BR/docs/Web/API/Server-sent_events/Using_server-sent_events
  O formato do SSE, a reconexão e o limite de conexões por navegador. Para quem vai mexer no código do streaming.
- **Server-Sent Events Crash Course** — Hussein Nasser, 2020 · 30 min · em inglês
  https://www.youtube.com/watch?v=4HlNv1qpZFY&hl=en&persist_hl=1
  Constrói um do zero e compara com WebSocket. Para o fechamento, se o sistema dele tem IA respondendo na tela.
