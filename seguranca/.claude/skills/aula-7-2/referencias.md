# Referências, aula 7.2

Formato dos itens: bullet de três linhas, título, link, por que vale. É esse formato
que o `REFERENCIAS.md` da raiz lê. A prosa fora dos bullets é instrução para você,
o tutor, e não chega ao aluno.

Tudo em inglês. URLs abertas em 14/12/2026. O que o Supabase diz sobre `pg_graphql` (introspecção desligada a partir da 1.6.0, visibilidade padrão para `anon` e `authenticated`) e o que a Vercel diz sobre o escopo da Deployment Protection mudam com o produto: confira a página antes de afirmar.

## Citadas

Link solto no parágrafo em que o assunto aparece. Sem convite, sem cerimônia, sem parar a aula.

**marco `inventario`**

- **OWASP, *API9:2023 Improper Inventory Management*** — api-security.owasp.org · ~6 min de leitura
  https://api-security.owasp.org/editions/2023/en/0xa9-improper-inventory-management/
  O "ponto cego de documentação" e o risco de versões e implantações diferentes ligadas ao mesmo banco com dado real.

- **Next.js, *How to think about data security in Next.js*** — nextjs.org, docs · ~10 min de leitura
  https://nextjs.org/docs/app/guides/data-security
  Server Action exportada responde a POST direto: entra no inventário como rota.

- **Vercel, *Deployment Protection*** — vercel.com, docs · ~6 min de leitura
  https://vercel.com/docs/deployment-protection
  Método e escopo de proteção por projeto; o que fica público em preview e em produção depende da escolha. Projeto novo começa com a Standard Protection.

**marco `docs-expostas`**

- **FastAPI, *Metadata and Docs URLs*** — fastapi.tiangolo.com, docs · ~3 min de leitura
  https://fastapi.tiangolo.com/tutorial/metadata/
  Na voz do framework: `/openapi.json`, `/docs` e `/redoc` são servidos por padrão, e como desligar cada um.

- **VAmPI** — erev0s, GitHub (MIT)
  https://github.com/erev0s/VAmPI
  A API do exemplo e do passo 1 do laboratório; a rota `_debug` está na tabela do README e responde também com `vulnerable=0` (testado em 14/12/2026).

- **Wiz Research, *Critical Vulnerability in AI Vibe Coding platform Base44*** — wiz.io, 29/07/2025 · ~8 min de leitura
  https://www.wiz.io/blog/critical-vulnerability-base44
  O caso real da aula: dois Swagger UI públicos, as rotas de cadastro e verificação que aceitavam só o `app_id`, correção em menos de 24 horas.

Conte o caso como está no post; não diga quantos apps foram afetados nem que houve vazamento (a empresa disse não ter achado abuso).

**marco `graphql`**

- **GraphQL, *Queries*** — graphql.org, docs · ~10 min de leitura
  https://graphql.org/learn/queries/
  O básico, com exemplos que rodam na página: campos, argumentos e aliases. Para quem nunca viu GraphQL.

- **PortSwigger Web Security Academy, *GraphQL API vulnerabilities*** — portswigger.net · ~15 min de leitura
  https://portswigger.net/web-security/graphql
  Introspecção, sugestões que vazam o schema mesmo com introspecção desligada, e aliases para contornar limite de taxa.

- **OWASP Cheat Sheet Series, *GraphQL Cheat Sheet*** — cheatsheetseries.owasp.org · ~12 min de leitura
  https://cheatsheetseries.owasp.org/cheatsheets/GraphQL_Cheat_Sheet.html
  As defesas com nome: limite de profundidade e de quantidade, análise de custo, ataques de batching e como mitigar, introspecção e GraphiQL.

- **Supabase, *GraphQL*** — supabase.com, docs · ~6 min de leitura
  https://supabase.com/docs/guides/graphql
  O `pg_graphql` no stack do aluno: introspecção desligada por padrão desde a 1.6.0, como ligar por schema, e como tirar tabela da API revogando o grant.

- **Supabase, *GraphQL Security*** — supabase.com, docs · ~2 min de leitura
  https://supabase.com/docs/guides/graphql/security
  O aviso que a aula repete: desligar a introspecção não restringe consulta nenhuma; quem restringe são os grants e o RLS.

- **OWASP ASVS 5.0.0, capítulo V4 API and Web Service** — GitHub, tag v5.0.0
  https://github.com/OWASP/ASVS/blob/v5.0.0/5.0/en/0x13-V4-API-and-Web-Service.md
  A seção de GraphQL do ASVS: limite de custo e de profundidade, introspecção em produção. Serve de checklist para o "Meu padrão".

**marco `api10`**

- **OWASP, *API10:2023 Unsafe Consumption of APIs*** — api-security.owasp.org · ~5 min de leitura
  https://api-security.owasp.org/editions/2023/en/0xaa-unsafe-consumption-of-apis/
  A lista do que faz o consumo ser inseguro, com as duas linhas da aula: segue redirecionamento às cegas e não tem timeout.

- **MDN, *Request: redirect property*** — developer.mozilla.org · ~2 min de leitura
  https://developer.mozilla.org/en-US/docs/Web/API/Request/redirect
  Os três valores: `follow` (o padrão), `error` e `manual`.

- **MDN, *AbortSignal: timeout()*** — developer.mozilla.org · ~2 min de leitura
  https://developer.mozilla.org/en-US/docs/Web/API/AbortSignal/timeout_static
  O prazo do `fetch` em uma linha, com o erro que ele lança.

- **OWASP Cheat Sheet Series, *Server Side Request Forgery Prevention Cheat Sheet*** — cheatsheetseries.owasp.org · ~12 min de leitura
  https://cheatsheetseries.owasp.org/cheatsheets/Server_Side_Request_Forgery_Prevention_Cheat_Sheet.html
  Revisão da 6.3 para o caso da URL devolvida por terceiro ou por modelo.

**marco `comunicacoes`**

Sem leitura nova: o modelo é o DFD da 1.3, com o nome de cada serviço, o que recebe e com que credencial. O requisito é o 13.1.1 do ASVS.

**Laboratório**

- **PortSwigger, *Lab: Accessing private GraphQL posts*** — Web Security Academy
  https://portswigger.net/web-security/graphql/lab-graphql-reading-private-posts
  Introspecção que revela o campo escondido.

- **PortSwigger, *Lab: Bypassing GraphQL brute force protections*** — Web Security Academy
  https://portswigger.net/web-security/graphql/lab-graphql-brute-force-protection-bypass
  Aliases: muitas tentativas de login numa requisição só. A página sugere gerar a consulta por script.

## Sugeridas

**marco `graphql`**

- **Fireship, *GraphQL Explained in 100 Seconds*** — YouTube · 2:22
  https://www.youtube.com/watch?v=eIQh02xuVw4&hl=en&persist_hl=1
  O que é GraphQL e o que muda em relação a uma API comum. Ofereça antes do marco, só para quem nunca usou.

- **Intigriti, *Bypassing GraphQL Brute Force Protections*** — YouTube · 7:12 no total, trecho de 1 min 34 s, do começo a 1:34
  https://www.youtube.com/watch?v=1nibMxRr0Ww&hl=en&persist_hl=1
  O que é um alias e por que ele passa por um limite que conta requisições.

O trecho do Intigriti entrega a resposta da pergunta de conceito: ofereça depois dela. De 1:34 em diante é a solução do segundo lab da PortSwigger; avise para parar ali.

**Fechamento**

- **The Cyber Mentors, *GraphQL Security for Beginners*** — YouTube · 13:22
  https://www.youtube.com/watch?v=Ic-eqZ-C_ZA&hl=en&persist_hl=1
  Uma API GraphQL pequena, do zero: a consulta, as ligações aninhadas e a introspecção mostrando os campos que ninguém protegeu, senha inclusive.

Se ele quiser praticar GraphQL além dos dois labs, os outros da mesma seção da PortSwigger servem; o restante da Academy fica para a 12.
