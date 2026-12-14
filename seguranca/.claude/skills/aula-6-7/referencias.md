# Referências, aula 6.7

Formato dos itens: bullet de três linhas, título, link, por que vale. É esse formato que o `REFERENCIAS.md` da raiz lê. A prosa fora dos bullets é instrução para você, o tutor, e não chega ao aluno.

Tudo aqui é em inglês. Timeout, retry, circuit breaker, idempotência e sagas têm aula própria na trilha Arquitetura (5.1 a 5.3): se o aluno fez, pergunte e referencie; se não fez, diga que existe e não dê a aula aqui.

## Citadas

Link solto no parágrafo em que o assunto aparece. Sem convite, sem cerimônia, sem parar a aula.

**marco `a10`**

- **OWASP Top 10:2025, *A10 Mishandling of Exceptional Conditions*** — top10.owasp.org · ~8 min de leitura
  https://top10.owasp.org/2025/A10_2025-Mishandling_of_Exceptional_Conditions/
  A categoria nova: as três falhas (não evitar, não perceber, reagir mal), o conselho de desfazer a transação inteira em vez de remendar e o cenário 3, a transferência interrompida entre o débito e o crédito.

- **Berkeley CS161, *Security Principles*, seção "Use fail-safe defaults"** — textbook.cs161.org · ~3 min (a seção)
  https://textbook.cs161.org/principles/principles.html#110-use-fail-safe-defaults
  O princípio por trás da aula, em texto de curso: quando algo falha, o sistema deve cair no estado seguro.

- **MITRE, *CWE-636: Not Failing Securely ('Failing Open')*** — cwe.mitre.org · ~3 min
  https://cwe.mitre.org/data/definitions/636.html
  A definição formal da fraqueza que dá nome à aula, uma das 24 que o A10 reúne.

**marco `catch-que-libera`**

- **Supabase Docs, *throwOnError*** — supabase.com · 1 min
  https://supabase.com/docs/reference/javascript/using-modifiers-throwonerror
  Confirma a resposta da Previsão pelo avesso: por padrão o erro volta dentro da resposta, e só com `throwOnError` a consulta lança.

Depois da Previsão, a correção não é "sempre use `throwOnError`": é testar o `error` antes do `data` e fazer o caminho que libera ser o único explícito. `throwOnError` ajuda, desde que o `catch` em volta negue.

**marco `estado-parcial`**

- **PostgREST, *Transactions*** — docs.postgrest.org · ~5 min (o começo)
  https://docs.postgrest.org/en/stable/references/transactions.html
  Cada requisição à API roda dentro de uma transação. É por isso que duas chamadas do supabase-js são duas transações.

- **Supabase Docs, *Database Functions*** — supabase.com · ~8 min de leitura
  https://supabase.com/docs/guides/database/functions
  Como escrever a função no Postgres que junta as etapas e chamá-la com `rpc()`.

- **PostgreSQL, *Tutorial: Transactions*** — postgresql.org · ~5 min de leitura
  https://www.postgresql.org/docs/current/tutorial-transactions.html
  O exemplo clássico do débito e do crédito que precisam acontecer juntos, com `BEGIN`, `COMMIT` e `ROLLBACK`.

- **PostgreSQL, *Transaction Isolation*** — postgresql.org · ~15 min de leitura
  https://www.postgresql.org/docs/current/transaction-iso.html
  Para quem perguntar o que acontece quando duas transações mexem no mesmo saldo ao mesmo tempo. Não é desta aula: é ponte para a 7.7. Cite só se a pergunta vier.

Na Aplicação, a resposta boa junta as duas etapas numa função no Postgres e torna o webhook idempotente pelo ID do evento do pagamento, porque o provedor reenvia. O `try/catch` em volta das duas chamadas só avisa que falhou; o crédito continua sem existir.

**marco `dependencia-cai`**

- **MDN, *AbortSignal: timeout() static method*** — developer.mozilla.org · 2 min
  https://developer.mozilla.org/en-US/docs/Web/API/AbortSignal/timeout_static
  Como pôr prazo numa chamada `fetch` em uma linha.

- **Vercel, *Postmortem on Next.js Middleware bypass*** — vercel.com, 25/03/2025 · ~5 min de leitura
  https://vercel.com/blog/postmortem-on-next-js-middleware-bypass
  O caso real: linha do tempo, o cabeçalho interno, as versões corrigidas e por que apps na Vercel não foram afetados.

**marco `registrar`**

- **OWASP, *Error Handling Cheat Sheet*** — OWASP Cheat Sheet Series · ~10 min de leitura
  https://cheatsheetseries.owasp.org/cheatsheets/Error_Handling_Cheat_Sheet.html
  Tratador global, resposta genérica e detalhe no log, agora pelo lado do evento: a falha que precisa ficar registrada.

## Sugeridas

Não há vídeo curto e conferido sobre falhar fechado. Para o fechamento, a sugestão é a leitura inteira da página do A10 (citada acima), que é curta; o cenário 2 dela volta ao erro verboso da 6.6.
