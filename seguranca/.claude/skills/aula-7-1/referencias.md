# Referências, aula 7.1

Formato dos itens: bullet de três linhas, título, link, por que vale. É esse formato
que o `REFERENCIAS.md` da raiz lê. A prosa fora dos bullets é instrução para você,
o tutor, e não chega ao aluno.

Tudo aqui está em inglês. Todas as URLs foram abertas em 14/12/2026. O site do API Security Top 10 mudou de casa: os links antigos em `owasp.org/API-Security/...` redirecionam para `api-security.owasp.org`, que é o que vai abaixo.

## Citadas

Link solto no parágrafo em que o assunto aparece. Sem convite, sem cerimônia, sem parar a aula.

**marco `api-top10`**

- **OWASP, *API Security Top 10 2023*** — api-security.owasp.org, edição 2023 · ~5 min a página da lista
  https://api-security.owasp.org/editions/2023/en/0x11-t10/
  A lista dos dez com uma linha cada; cada item tem página própria com cenários de ataque e prevenção, boa para montar pergunta de previsão.

- **OWASP, *API3:2023 Broken Object Property Level Authorization*** — api-security.owasp.org · ~6 min de leitura
  https://api-security.owasp.org/editions/2023/en/0xa3-broken-object-property-level-authorization/
  A página diz que o item junta o API3:2019 (exposição excessiva) e o API6:2019 (mass assignment), e a prevenção pede DTOs mínimos e lista explícita do que o cliente pode mudar.

**marco `mass-assignment`**

- **OWASP Cheat Sheet Series, *Mass Assignment Cheat Sheet*** — cheatsheetseries.owasp.org · ~6 min de leitura
  https://cheatsheetseries.owasp.org/cheatsheets/Mass_Assignment_Cheat_Sheet.html
  Os nomes que a mesma falha recebe em cada framework e as defesas gerais: lista de campos permitidos e DTO, em vez de lista de proibidos.

- **Next.js, *How to think about data security in Next.js*** — nextjs.org, docs · ~10 min de leitura
  https://nextjs.org/docs/app/guides/data-security
  Na voz do framework: Server Action exportada responde a POST direto, mesmo sem ser importada; e a recomendação de devolver DTOs mínimos de uma camada de dados só do servidor.

- **Supabase, *Column Level Security*** — supabase.com, docs · ~5 min de leitura
  https://supabase.com/docs/guides/database/postgres/column-level-security
  Como restringir UPDATE a colunas com `grant update (col, ...)`, e o aviso do próprio Supabase de que é recurso avançado, com a recomendação de usar RLS e uma tabela separada para papéis.

- **Rails, issue 5228, *Mass assignment vulnerability - how to force dev. define attr_accesible?*** — Egor Homakov, GitHub, 01/03/2012
  https://github.com/rails/rails/issues/5228
  A discussão que antecedeu o caso real: nos comentários ele aponta que a falha está em sites grandes, o GitHub entre eles.

- **GitHub Blog, *Public Key Security Vulnerability and Mitigation*** — Tom Preston-Werner, 04/03/2012 · ~1 min de leitura
  https://github.blog/news-insights/the-library/public-key-security-vulnerability-and-mitigation/
  O comunicado do caso: usuário explorou o formulário de chave pública para entrar na organização `rails`; correção cerca de uma hora depois.

O post dá a causa ("a failure to properly check incoming form parameters, a problem known as the mass-assignment vulnerability") e diz que três contas foram comprometidas; ele não nomeia o usuário. O mantenedor que responde que a responsabilidade é de quem escreve a aplicação é o `fxn`, em 03/03/2012. Não acrescente detalhe técnico de como o formulário foi explorado.

**Laboratório e previsão deste marco.** O PATCH com `plano` foi testado num PostgREST 16.7 com RLS e a policy da aula: sem mexer no grant, 200 e o plano muda; com `grant update (nome)`, 403 com o código `42501`.

**marco `exposicao`**

- **OWASP Cheat Sheet Series, *REST Security Cheat Sheet*** — cheatsheetseries.owasp.org · ~10 min de leitura
  https://cheatsheetseries.owasp.org/cheatsheets/REST_Security_Cheat_Sheet.html
  Checklist curto de API REST: validação de entrada, tipo de conteúdo, métodos permitidos e o que a resposta não deve carregar.

**marco `schema-estrito`**

- **Zod, *Defining schemas*, seção "Objects"** — zod.dev, docs do Zod 4 · ~5 min a seção
  https://zod.dev/api
  O comportamento que a pergunta do marco cobra, na documentação: `z.object` descarta chaves desconhecidas, `z.strictObject` lança erro, `z.looseObject` deixa passar.

- **OWASP WSTG, *Testing for HTTP Parameter Pollution*** — wstg.owasp.org, versão 4.2 · ~8 min de leitura
  https://wstg.owasp.org/v4.2/4-Web_Application_Security_Testing/07-Input_Validation_Testing/04-Testing_for_HTTP_Parameter_Pollution/
  Como camadas diferentes leem o mesmo parâmetro repetido de jeitos diferentes, com a tabela por servidor (primeira ocorrência, última, todas juntas).

A tabela do WSTG é de 2009 e não traz Node nem Next: o comportamento deles está na aula, testado no Node 24 e no Express.

**marco `schema-e-documento`**

- **OWASP Cheat Sheet Series, *Input Validation Cheat Sheet*** — cheatsheetseries.owasp.org · ~10 min de leitura
  https://cheatsheetseries.owasp.org/cheatsheets/Input_Validation_Cheat_Sheet.html
  Validação sintática e semântica, lista de permitidos, e por que a validação no cliente não conta como controle.

- **Zod, *JSON Schema*** — zod.dev, docs · ~5 min de leitura
  https://zod.dev/json-schema
  `z.toJSONSchema()`: o schema estrito vira o documento que outra ferramenta (OpenAPI, cliente, teste) lê.

**Laboratório**

- **OWASP crAPI, *challenges.md*** — OWASP, GitHub
  https://github.com/OWASP/crAPI/blob/main/docs/challenges.md
  Opcional, e maior que o VAmPI: a lista dos desafios por categoria do API Top 10; as soluções estão em `challengeSolutions.md`, que o aluno não abre antes de tentar.

- **VAmPI** — erev0s, GitHub (MIT)
  https://github.com/erev0s/VAmPI
  O alvo dos passos 1 e 2: API pequena com o interruptor `vulnerable=1/0`, a mesma rota nas duas versões, lado a lado. A imagem da aula está fixada pelo digest de 09/12/2026.

## Sugeridas

**marco `mass-assignment`**

- **Andrew Hoffman, *Mass Assignment Attacks Explained*** — YouTube · 7:36 no total, trecho de 4 min 37 s, de 1:35 a 6:12
  https://www.youtube.com/watch?v=r1j0COUMTqw&t=95s&hl=en&persist_hl=1
  O mais didático para quem está começando: um cadastro em Express, um campo `balance` a mais no corpo, e o saldo aparece no banco.

- **Philippe De Ryck, *Getting API security right*, NDC London 2023** — NDC Conferences, YouTube · 51:49 no total, trecho de 2 min 53 s, de 14:20 a 17:13
  https://www.youtube.com/watch?v=7UBm8QFTaq0&t=860s&hl=en&persist_hl=1
  A alternativa ao anterior, sem código na tela: a falha e o DTO explicados por quem ensina segurança de API, em três minutos.

Ofereça um dos dois, depois da pergunta de previsão do marco, nunca antes. O capítulo anterior, "Excessive data exposure" (9:04 a 14:20), serve igual para o marco `exposicao`, se ele quiser.

**Fechamento**

- **Philippe De Ryck, *Getting API security right*, NDC London 2023** — NDC Conferences, YouTube · trecho de 13 min 54 s, de 9:04 a 22:58
  https://www.youtube.com/watch?v=7UBm8QFTaq0&t=544s&hl=en&persist_hl=1
  Exposição excessiva, mass assignment, contrato de API e como implementá-lo: a aula inteira de hoje em outra voz, com casos reais.

O material longo é um só. Quem quiser ir além tem o curso gratuito "OWASP API Security Top 10 and Beyond" da APIsec University (https://au.apisec.ai/ , cerca de 3 h): fora do tempo da semana, ofereça só se ele pedir.
