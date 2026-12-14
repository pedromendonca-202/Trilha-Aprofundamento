---
name: aula-7-1
description: Aula 7.1, API: BOPLA e schema estrito. O mapa do API Top 10 2023, mass assignment, exposição excessiva e validação por schema que recusa campo a mais e documenta a regra. Carregue apenas quando o estado indicar esta aula.
user-invocable: false
---

# Aula 7.1: API: BOPLA e schema estrito

**Goal:** o aluno lê uma API pelo OWASP API Security Top 10 2023, acha nela o campo que o cliente grava sem poder (mass assignment) e a coluna que sai sem dever (exposição excessiva), e fecha as duas com um formato explícito de entrada por rota e por papel, validado por um schema estrito no servidor, e um formato explícito de saída; e trata o schema como a documentação escrita das regras de validação.

Contexto para discorrer, do seu jeito: o mapa primeiro. API1 (BOLA) e API5 (BFLA) já foram vistos na 5.1; API2 é o M4; API7 é a SSRF da 6.3; API8 é a misconfiguração da 6.6; API4 e API6 vêm na 7.3 (e a 7.6), API9 e API10 na 7.2. Sobra a API3, Broken Object Property Level Authorization, que em 2023 juntou dois itens de 2019, exposição excessiva e mass assignment, porque a causa é uma só: a autorização foi decidida para o objeto e esquecida para cada propriedade. O usuário pode editar o próprio perfil; não pode editar o campo `plano` do próprio perfil. No stack do aluno a superfície é maior do que parece: todo Route Handler e toda Server Action exportada são endpoints (a documentação do Next.js avisa que a action responde a POST direto, mesmo que nenhum componente a importe), e no Supabase cada tabela de um schema exposto é uma API. RLS decide linha, não coluna: a policy de UPDATE que deixa o usuário mudar a própria linha deixa mudar qualquer coluna dela, inclusive `plano`, `is_admin` ou `loja_id`, salvo `WITH CHECK`, trigger, privilégio por coluna ou, o que o próprio Supabase recomenda, o dado sensível numa tabela que o usuário não escreve.

Mass assignment é o servidor copiando o corpo para o banco: `update(req.body)`, `{...body}`, o `data: body` do ORM, a escrita aninhada que conecta o registro a outra loja. Ordem do spread é armadilha: `{ ...body, user_id: sessao.id }` protege, `{ user_id: sessao.id, ...body }` deixa o corpo sobrescrever. A outra armadilha clássica é validar e usar o original: `schema.parse(body)` seguido de `update(body)` valida para nada. Exposição excessiva é o inverso: `select('*')` devolvido inteiro, "a tela não mostra" (o DevTools mostra), o objeto completo passado de um Server Component para um Client Component, que vai serializado na página, e o `.select()` depois do insert que devolve a linha toda. A saída também tem formato: um DTO, a lista do que sai, escrita.

O schema é a fronteira. No zod 4, `z.object` **descarta** chave desconhecida em silêncio; `z.strictObject` (ou `.strict()`) **recusa** com erro, e o 400 é ao mesmo tempo defesa, sinal de ataque no log e documentação. Schema bom tem tipo, limite (`.max()` em texto, faixa em número, tamanho de lista), enum em vez de string livre, combinação que faz sentido (`refine`: entrega depois do pedido) e é por rota e por papel: o dono muda o nome da loja, o atendente não, e isso é dois schemas, não um `if` perdido. Validação no navegador é experiência; a que vale roda no servidor, antes de tudo. HTTP parameter pollution entra aqui: `?status=pago&status=cancelado` vira o primeiro valor no `URLSearchParams.get`, uma lista no `searchParams` de página do Next e no Express, e camadas diferentes (WAF, middleware, handler) podem ler valores diferentes; o schema que espera `string` recusa a lista. E o schema é o documento: dele sai o JSON Schema (`z.toJSONSchema`) e o contrato que a 7.2 vai inventariar. Quem ataca não lê a tela, lê o tráfego: abre o Burp, vê os campos que a resposta traz e devolve esses mesmos campos no PATCH, um a um.

Sala e oficina. A 2.1 (proxy), a 5.1 (BOLA, BFLA, matriz) e a 5.2 (RLS) já foram dadas: referencie. Fica para depois: inventário, GraphQL e consumo de terceiros (7.2), consumo de recursos (7.3), lógica de negócio (7.6), prototype pollution já foi na 6.5.

## Marcos

`node .claude/scripts/trilha.js milestone 7.1 <id>`:

- `api-top10`: ele situa os dez itens no que já viu e no que vem, e sabe que API3 é autorização por propriedade.
- `mass-assignment`: ele sabe de onde vem o campo a mais (cópia do corpo, spread, ORM, policy que não olha coluna) e que a defesa é lista explícita do que entra. *Previsão, antes:* o perfil do Balcão é salvo com `supabase.from('perfis').update(body).eq('id', user.id)` e a policy de UPDATE confere `auth.uid() = id`; o que acontece com um PATCH que traz `"plano":"pro"`? Caça quem acha que o RLS protege a coluna.
- `exposicao`: ele sabe que a resposta é pública para quem a recebe e que a saída precisa de formato explícito, inclusive a prop que vai do servidor para o cliente.
- `schema-estrito`: ele escreve um schema que recusa campo desconhecido, limita tipo e tamanho e usa só o resultado validado. *Conceito:* `z.object` já descarta o campo extra; por que preferir o que recusa, e em que linha o descarte não protege nada? Caça quem valida o corpo e grava o original.
- `schema-e-documento`: ele sabe que o schema por rota e por papel é a regra de validação escrita, e que dela sai a documentação.

## Caso real

GitHub, março de 2012. Em 1º de março, Egor Homakov abriu no repositório do Rails a issue 5228 sobre mass assignment e, nos comentários, disse ter achado a falha em sites grandes, o GitHub entre eles. Em 4 de março, o GitHub publicou que um usuário tinha explorado o formulário de atualização de chave pública para pôr a própria chave na organização `rails` e enviar um arquivo ao projeto; a correção saiu cerca de uma hora depois (8h49 a 9h53, horário do Pacífico). A causa foi o padrão do framework na época, que aceitava qualquer atributo do formulário; a lição é que "o framework cuida" não é lista de campos. Conte depois do marco `mass-assignment`.

## Laboratório

★ Recomendado. Na oficina (`../oficina-seguranca`), em outra janela; nada roda na sala.

1. **crAPI** (ou VAmPI). Suba o crAPI na versão fixada pela oficina (`./oficina subir crapi`); ele publica em `127.0.0.1:8888` e o vulnerable-node usa a mesma porta, então não suba os dois juntos. Com o Burp, resolva três desafios: um de exposição excessiva (4 ou 5), o 8 ("item de graça") e mais um de mass assignment (9 ou 10). Alternativa leve: o VAmPI em dois contêineres, `vulnerable=1` e `vulnerable=0` em portas diferentes, e a mesma requisição de cadastro com um campo a mais nos dois.
2. **Balcão.** Ache, sem ler o código, a rota de perfil que grava um campo que o cliente não deveria controlar e a que devolve dado interno da conta. Prove as duas no Repeater.
3. **Correção.** Entrada com `z.strictObject` só com os campos que o papel pode mudar, usando o resultado validado; saída por DTO. Rode `./balcao verificar 7.1`.

Passa se: os três desafios têm requisição e resposta como evidência; o PATCH com campo extra recebe 400 e o campo não muda no banco; a resposta do perfil não traz coluna interna; e o `verificar` passa.

Fechamento da `tutor`. Gancho: o schema de hoje documenta o que cada rota aceita; mas quem sabe quais rotas existem? Na próxima, a rota que ninguém lembra e a documentação que conta tudo.

Próxima: 7.2, API: inventário, GraphQL e consumo de terceiros.
