# Referências, aula 6.7

Formato dos itens: bullet de três linhas, título, link, por que vale. É esse formato que o `REFERENCIAS.md` da raiz lê. A prosa fora dos bullets é instrução para você, o tutor, e não chega ao aluno.

Quase tudo aqui é em inglês; a página do A10 tem versão em português. Timeout, retry, circuit breaker, idempotência e sagas têm aula própria na trilha Arquitetura (5.1 a 5.3): se o aluno fez, pergunte e referencie; se não fez, diga que existe e não dê a aula aqui.

## Citadas

Link solto no parágrafo em que o assunto aparece. Sem convite, sem cerimônia, sem parar a aula.

**marco `a10`**

- **OWASP Top 10:2025, *A10 Tratamento Incorreto de Condições Excepcionais*** — top10.owasp.org · ~8 min de leitura, em português
  https://top10.owasp.org/2025/pt-BR/A10_2025-Mishandling_of_Exceptional_Conditions/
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

- **Supabase Docs, *Automatic Retries in supabase-js*** — supabase.com · ~4 min de leitura
  https://supabase.com/docs/guides/api/automatic-retries-in-supabase-js
  O que o supabase-js repete sozinho desde a versão 2.102 (só leitura) e por que uma consulta de checagem também precisa de prazo.

- **typescript-eslint, *no-misused-promises*** — typescript-eslint.io · ~3 min
  https://typescript-eslint.io/rules/no-misused-promises/
  A regra que acusa a promessa sem `await` dentro de um `if`, inclusive na forma `if (!podeEntrar(id))`, que o compilador deixa passar.

Depois da Previsão, a correção não é "sempre use `throwOnError`": é testar o `error` antes do `data` e fazer o caminho que libera ser o único explícito. `throwOnError` ajuda, desde que o `catch` em volta negue.

**marco `estado-parcial`**

- **PostgREST, *Transactions*** — github.com/PostgREST, fonte da documentação · ~5 min (o começo)
  https://github.com/PostgREST/postgrest/blob/main/docs/references/transactions.rst
  Cada requisição à API roda dentro de uma transação. É por isso que duas chamadas do supabase-js são duas transações.

- **Supabase Docs, *Database Functions*** — supabase.com · ~8 min de leitura
  https://supabase.com/docs/guides/database/functions
  Como escrever a função no Postgres que junta as etapas e chamá-la com `rpc()`.

- **PostgreSQL, *Tutorial: Transactions*** — postgresql.org · ~5 min de leitura
  https://www.postgresql.org/docs/current/tutorial-transactions.html
  O exemplo clássico do débito e do crédito que precisam acontecer juntos, com `BEGIN`, `COMMIT` e `ROLLBACK`.

- **Stripe, *Idempotent requests*** — docs.stripe.com · ~3 min de leitura
  https://docs.stripe.com/api/idempotent_requests
  Como repetir uma cobrança que ficou sem resposta sem cobrar duas vezes: a chave que identifica o pedido e por quanto tempo ela vale.

- **PostgreSQL, *Transaction Isolation*** — postgresql.org · ~15 min de leitura
  https://www.postgresql.org/docs/current/transaction-iso.html
  Para quem perguntar o que acontece quando duas transações mexem no mesmo saldo ao mesmo tempo. Não é desta aula: é ponte para a 7.7. Cite só se a pergunta vier.

Na Aplicação, a resposta boa junta as duas etapas numa função no Postgres e torna o webhook idempotente pelo ID do evento do pagamento, porque o provedor reenvia. O aviso repetido recebe resposta de sucesso. O `try/catch` em volta das duas chamadas só avisa que falhou; o crédito continua sem existir.

**marco `dependencia-cai`**

- **MDN, *AbortSignal: timeout() static method*** — developer.mozilla.org · 2 min
  https://developer.mozilla.org/en-US/docs/Web/API/AbortSignal/timeout_static
  Como pôr prazo numa chamada `fetch` em uma linha.

- **Node.js, undici, *Class: Client*, opções `headersTimeout`, `bodyTimeout` e `connect.timeout`** — github.com/nodejs/undici · ~2 min (as opções)
  https://github.com/nodejs/undici/blob/main/docs/docs/api/Client.md
  De onde vêm os cinco minutos: os prazos padrão da biblioteca por baixo do `fetch` do Node.

**caso real**, depois do marco `catch-que-libera`

- **Vercel, *Postmortem on Next.js Middleware bypass*** — vercel.com, 25/03/2025 · ~5 min de leitura
  https://vercel.com/blog/postmortem-on-next-js-middleware-bypass
  O caso real: linha do tempo, o cabeçalho interno, as versões corrigidas e por que apps na Vercel não foram afetados.

**marco `registrar`**

- **OWASP, *Error Handling Cheat Sheet*** — OWASP Cheat Sheet Series · ~10 min de leitura
  https://cheatsheetseries.owasp.org/cheatsheets/Error_Handling_Cheat_Sheet.html
  Tratador global, resposta genérica e detalhe no log, agora pelo lado do evento: a falha que precisa ficar registrada.

- **OWASP ASVS 5.0, *V16 Security Logging and Error Handling*** — github.com/OWASP/ASVS · ~5 min (16.3 e 16.5)
  https://github.com/OWASP/ASVS/blob/v5.0.0/5.0/en/0x25-V16-Security-Logging-and-Error-Handling.md
  Os requisitos que a aula cita por número: registrar a falha de controle e não falhar aberto. O 2.3.3, da operação inteira ou desfeita, fica no capítulo V2.

## Sugeridas

Pela regra do relógio: curto, até uns cinco minutos ou trecho recortado, pode pausar a aula colado ao marco; longo, um só, no fechamento.

- **ByteByteGo, *ACID Properties in Databases With Examples*** — YouTube, mar/2024 · 4:57 (recorte: de 0:20 a 1:00)
  https://www.youtube.com/watch?v=GAe5oB742dw&hl=en&persist_hl=1
  Quarenta segundos de animação sobre tudo ou nada: cem dólares que saem de uma conta e precisam chegar à outra. Abre o marco `estado-parcial` para quem nunca viu uma transação.

- **CyberLearn Visual, *Mishandling Exceptional Conditions: OWASP Top 10 2025 #10 Risk*** — YouTube, fev/2026 · 6:17 (recorte: até 4:20)
  https://www.youtube.com/watch?v=SzyQYOCbNDY&hl=en&persist_hl=1
  A categoria contada para quem começa: caminho feliz e caminho ruim, falhar fechado contra falhar aberto, e um pagamento que estoura o prazo e vira pedido pago. Vale depois do marco `a10` ou no fechamento.

O resto do vídeo do ByteByteGo trata de isolamento, que é assunto da 7.7: diga o corte ao oferecer. Para quem prefere ler no fechamento, a página do A10 em português (citada acima) é curta, e o cenário 2 dela volta ao erro verboso da 6.6.
