---
name: aula-7-2
description: Aula 7.2, API: inventário, GraphQL e consumo de terceiros. A rota esquecida, a documentação exposta, GraphQL com introspecção, profundidade e batching, e a resposta de terceiro e de LLM tratada como entrada. Carregue apenas quando o estado indicar esta aula.
user-invocable: false
---

# Aula 7.2: API: inventário, GraphQL e consumo de terceiros

**Goal:** o aluno mantém a lista do que a API dele expõe (rotas, versões, ambientes, documentação, com dono e estado), sabe por que a documentação exposta e a versão antiga são o mapa do atacante, protege GraphQL contra introspecção pública, consulta cara e batching, trata a resposta de API de terceiro, de webhook e de LLM como entrada não confiável, e escreve quem fala com quem no sistema dele.

Contexto para discorrer, do seu jeito: o atacante não ataca o app que você conhece, ataca o que está no ar. API9 é a distância entre os dois: a `/v1` que ficou porque o app antigo ainda usa e que não ganhou a checagem de loja da `/v2`, o ambiente de staging que aponta para o banco de produção, o preview da Vercel com dado real e sem proteção (a Deployment Protection decide se o preview é público; confira o escopo do projeto), a rota de teste que ninguém apagou. O OWASP lembra que às vezes versões diferentes falam com o mesmo banco de produção: aí a antiga é uma porta para o mesmo dado, sem a tranca nova. No stack do aluno a lista é maior do que as pastas de `app/api`: cada Server Action exportada é um endpoint POST; no Supabase cada tabela, view e função de um schema exposto é rota do PostgREST e, com o `pg_graphql`, também do GraphQL; Edge Functions e buckets entram. Como o atacante acha: strings de rota no bundle JS, source map (6.6), `/swagger`, `/api-docs`, `openapi.json`, `/graphql`, versão vizinha (`v2` existe, tenta `v1`), arquivo da internet, e fuzzing com lista de palavras (12.1). Documentação exposta é o atalho: Swagger UI público lista até o que a tela não usa. E tirar a documentação do ar não tira a rota. Inventário é uma tabela: rota, método, versão, ambiente, quem chama, quem é o dono, autenticação, estado (ativa, depreciada com data, removida). Rota sem dono sai.

GraphQL inverte o controle: um endpoint só, e o cliente escolhe a forma e o tamanho da resposta. Introspecção (`__schema`) entrega o mapa inteiro; em API que não é pública, desligue em produção. No Supabase, desde o `pg_graphql` 1.6.0 ela vem desligada e se liga por schema; e, pela documentação, o que está em `public` fica visível para `anon` e `authenticated` por padrão, então tabela que não deve estar na API perde o grant. Desligar não esconde tudo: servidores que sugerem campos ("Did you mean...?") vazam o schema aos poucos, e há ferramenta que automatiza isso. Consulta cara: relações aninhadas (`loja { pedidos { cliente { pedidos { ... } } } }`) crescem multiplicando; a defesa, na lista do ASVS, é allowlist de consultas (o app só aceita as que o seu front usa), limite de profundidade e de quantidade ou análise de custo, e paginação com teto. Batching: várias operações num POST, por lista ou por aliases na mesma consulta; o limite que conta requisição HTTP vê uma requisição com cem tentativas de senha. Autorização mora no resolver de cada campo, não na porta do endpoint (é a BOPLA da 7.1, campo a campo).

API10: quem integra tende a confiar mais na resposta do parceiro do que na do usuário, e o atacante que consegue mexer no parceiro (ou se passar por ele) entra por essa confiança. Resposta de terceiro é entrada: passa por schema (o JSON estruturado do LLM também, e a 9.3 aprofunda), tem teto de tamanho e timeout (`AbortSignal.timeout`), e não segue redirecionamento às cegas (o `fetch` segue por padrão; `redirect: 'manual'` ou `'error'`). URL devolvida por terceiro ou por modelo e baixada pelo servidor é SSRF (6.3). Verificação TLS fica ligada. Payload de webhook é o mesmo problema (7.4). Por fim, documentar comunicações: a lista dos serviços externos de que o app depende, o que cada um recebe, com que credencial, quem responde por ela. É o DFD da 1.3 com nome e endereço, e o começo do inventário de provedores da 14.1.

Sala e oficina. A 1.3 (DFD), a 5.3 (o Supabase além das tabelas), a 6.3 (SSRF), a 6.6 (o que o app publica sem querer) e a 7.1 já foram dadas: referencie. Fica para depois: reconhecimento com ferramenta (12.1), saída do modelo (9.3), webhooks (7.4), provedores e LGPD (14.1).

## Antes de começar

Pergunte se ele fez o laboratório da 6.6. Se a correção dele tirou a documentação esquecida do ar, ótimo para a aula: a rota antiga continua lá, e é o ponto da pergunta de `inventario`.

## Marcos

`node .claude/scripts/trilha.js milestone 7.2 <id>`:

- `inventario`: ele sabe que a superfície é o que está no ar, não o que está no código atual, e o que uma linha de inventário precisa ter. *Aplicação:* o app de agendamento de um estúdio de pilates lançou a `/v2` com checagem de estúdio; a `/v1` segue no ar porque o app de celular antigo usa. O que um atacante faz, e o que o inventário teria mudado? Caça quem acha que rota não linkada é rota invisível.
- `docs-expostas`: ele sabe que Swagger, OpenAPI e GraphiQL públicos são o mapa, e que tirar a documentação não tira a rota.
- `graphql`: ele sabe o que introspecção, profundidade e batching fazem e onde cada limite mora. *Conceito:* o login GraphQL tem limite de 10 requisições por minuto por IP; como alguém testa mil senhas no mesmo minuto? Caça quem conta requisição HTTP em vez de operação.
- `api10`: ele trata resposta de terceiro e de LLM como entrada: schema, teto, timeout, sem redirecionamento cego. *Aplicação:* o modelo devolve a URL da foto do produto e o servidor baixa para gerar a miniatura; o que pode dar errado, e onde se fecha? Caça quem confia no provedor porque é grande.
- `comunicacoes`: ele escreveu (ou sabe escrever) a lista de quem o sistema chama, o que manda e com que credencial.

## Caso real

Base44, julho de 2025 (Wiz). Pesquisadores acharam duas interfaces Swagger públicas da plataforma e, nelas, rotas de cadastro e de verificação por código que não estavam na documentação do produto. As rotas aceitavam só o `app_id`, que aparece na URL e no `manifest.json` de qualquer app, e criavam conta verificada em apps privados, passando por cima até do SSO. Corrigido em menos de 24 horas, sem sinal de abuso, segundo a empresa. Lição: documentação exposta mais rota sem autenticação, e um identificador que não é segredo usado como se fosse. Reforça a 5.1 pelo lado do inventário.

## Laboratório

Na oficina (`../oficina-seguranca`), em outra janela.

1. **Balcão.** Sem ler o código, ache uma documentação de API que ficou publicada e, com ela ou pelo bundle, uma rota de pedidos que o app atual não usa mais. Prove no Repeater o que ela entrega.
2. **Inventário.** Escreva `inventario-api.md` do Balcão: cada rota (inclusive Server Actions e o que o Supabase expõe), método, autenticação, dono e estado. A rota escondida entra, com a decisão.
3. **Correção.** Remova a rota antiga e a documentação pública; rode `./balcao verificar 7.2`.
4. **GraphQL na PortSwigger** (plataforma que autoriza): "Accessing private GraphQL posts" (introspecção) e "Bypassing GraphQL brute force protections" (aliases).

Passa se o inventário lista a rota escondida com dono e decisão, o `verificar` passa (rota antiga e documentação fora do ar) e os dois labs estão resolvidos.

Fechamento da `tutor`. Gancho: hoje a pergunta foi o que está exposto; na próxima é quanto cada coisa exposta custa, a quem, e quem paga quando um robô chama mil vezes.

Próxima: 7.3, Consumo de recursos, rate limit, bots e fraude de SMS.
