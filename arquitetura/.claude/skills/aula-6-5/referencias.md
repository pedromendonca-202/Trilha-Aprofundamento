# Referências, aula 6.5

Formato dos itens: bullet de três linhas, título, link, por que vale. É esse formato
que o `REFERENCIAS.md` da raiz lê. A prosa fora dos bullets é instrução para você,
o tutor, e não chega ao aluno.

A lei e o caso real estão em português; o resto, em inglês. Os artigos foram lidos no
texto compilado do Planalto em 22/12/2026, e a lista de países reconhecidos pela ANPD, em
23/12/2026. Lei e lista mudam: confira de novo antes de usar com um cliente, e deixe a
interpretação para quem advoga.

## Citadas

Link solto no parágrafo em que o assunto aparece. Sem convite, sem parar a aula.

**marco `classificar-dados`**

- **LGPD, Lei nº 13.709/2018, texto compilado** — Planalto · arts. 5º, 11, 18, 33 e 48, ~15 min
  https://www.planalto.gov.br/ccivil_03/_ato2015-2018/2018/lei/l13709.htm
  A fonte. O art. 11 é curto e mostra o que não está na lista de hipóteses para dado sensível.

**marco `minimizar-e-confinar`**

- **OWASP, *Logging Cheat Sheet*, "Data to exclude"** — OWASP Cheat Sheet Series · ~3 min a seção
  https://cheatsheetseries.owasp.org/cheatsheets/Logging_Cheat_Sheet.html
  A lista do que nunca deve ir para o log, boa para comparar com o do seu sistema.

- **Anthropic, retenção dos dados da API** — Privacy Center · ~3 min
  https://privacy.claude.com/en/articles/7996866-how-long-do-you-store-my-organization-s-data
  Por quanto tempo fica o que o seu sistema manda ao modelo, com as exceções. Ache a página igual do seu provedor.

**marco `cifrar-com-chaves`**

- **OWASP, *Cryptographic Storage Cheat Sheet*** — OWASP Cheat Sheet Series · ~15 min
  https://cheatsheetseries.owasp.org/cheatsheets/Cryptographic_Storage_Cheat_Sheet.html
  Em que camada cifrar, que algoritmo usar e por que a chave mora separada do dado.

- **Supabase Docs, *Vault*** — supabase.com · ~8 min
  https://supabase.com/docs/guides/database/vault
  Para que o Vault serve, e o alerta sobre quem consegue ler a view decifrada.

**marco `exportar-e-apagar`**

- **Lei nº 13.787/2018, prontuário digital** — Planalto · ~4 min
  https://www.planalto.gov.br/ccivil_03/_ato2015-2018/2018/lei/l13787.htm
  O art. 6º: o prazo mínimo de 20 anos que muda a resposta a "apaguem tudo sobre mim".

**Caso real**

- **Agência Gov, a sanção da ANPD à Secretaria de Saúde de Santa Catarina** — out. 2023 · ~4 min
  https://agenciagov.ebc.com.br/noticias/202310/anpd-sanciona-mais-um-orgao-publico
  Os artigos descumpridos e o que a secretaria teve de fazer, em português.

## Sugeridas

Para depois da aula, uma de cada vez, conforme o interesse dele.

**marco `exportar-e-apagar`**

- **ANPD, *International Affairs*** — gov.br · ~5 min
  https://www.gov.br/anpd/pt-br/assuntos/assuntos-internacionais/international-affairs
  Quem a ANPD já reconheceu como adequado para receber dados do Brasil. Confira a data antes de citar.

- **Supabase Docs, *Available regions*** — supabase.com · ~3 min
  https://supabase.com/docs/guides/platform/regions
  As regiões, com São Paulo, e o que fazer quando o projeto nasceu na errada.
