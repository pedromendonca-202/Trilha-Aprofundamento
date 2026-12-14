---
name: aula-8-5
description: Aula 8.5, Revisar código como auditor. Por que a revisão manual acha o que o SAST não acha, seguir a entrada da fonte ao sink, onde olhar num projeto Next.js + Supabase, ler um diff procurando também o que sumiu, e o método de hipótese e prova. Carregue apenas quando o estado indicar esta aula.
user-invocable: false
---

# Aula 8.5: Revisar código como auditor

**Goal:** o aluno revisa um PR, inclusive o que o agente escreveu, com olhar de atacante: segue cada entrada não confiável até onde ela vira efeito, sabe onde olhar primeiro num projeto Next.js + Supabase, lê um diff perguntando o que mudou de fronteira e o que foi apagado, escreve hipóteses e só aceita um achado com prova, e acha as falhas de autorização e de lógica que o SAST da 8.4 não acha.

Contexto para discorrer, do seu jeito: o SAST pega padrão; a revisão pega intenção. Para saber que `exportarPedidos(lojaId)` está errado é preciso saber que o `lojaId` veio do corpo e que o usuário só pode ver a própria loja. Nenhuma regra sabe disso. E o código do agente é o mais traiçoeiro de revisar: está bem formatado, tem nomes bons, compila, passa nos testes que ele mesmo escreveu, e a descrição do PR diz o que ele "fez", que é uma afirmação, não uma prova.

Da fonte ao sink. Fonte é onde entra o que o atacante controla: corpo, query, segmento dinâmico da rota (`[id]` é entrada), cabeçalho (inclusive `Host` e os `X-Forwarded-*`), cookie, corpo de webhook, arquivo enviado, resposta de LLM, e o dado que outro usuário gravou antes (o XSS armazenado da 2.4). Sink é onde ela vira efeito: consulta ou RPC, HTML, comando, caminho de arquivo, URL buscada, redirecionamento, valor em dinheiro, e o mais esquecido, a decisão de acesso (o `if` que deixa passar). A revisão segue cada fonte do PR até cada sink e pergunta em cada salto: alguém validou? Onde? Com que regra (allowlist, schema, checagem de dono)? Dá para chegar ao sink por outro caminho que pule a validação?

Onde olhar no stack. A doc do Next.js tem uma lista de auditoria, e ela é o começo: a camada de acesso a dados existe e é o único lugar que importa banco e lê `process.env`? Os arquivos `"use client"` recebem dado privado nas props? Toda Server Action (`"use server"`) valida os argumentos, reautentica, confere a posse do recurso e devolve só o necessário? Os parâmetros entre colchetes são validados? O `proxy.ts` (o antigo `middleware.ts`) e os `route.ts` merecem tempo extra. Do lado do Supabase: todo `createClient` com a chave secreta (fura o RLS: quem mais checa?), toda conexão direta com `DATABASE_URL`, e nas migrations as policies (`USING` sem `WITH CHECK`), as funções `SECURITY DEFINER` (com `search_path` fixo?), as views sem `security_invoker`, os `GRANT` para `anon`. Mais: `next.config` (cabeçalhos, origens de imagem com curinga, `allowedOrigins`), os workflows do Actions (8.6), e os prompts e ferramentas do agente (9.x).

Ler um diff. Quatro perguntas, nesta ordem. O que mudou de fronteira (rota nova, action nova, função nova exposta ao PostgREST, campo novo aceito)? Que dado novo entra, e de quem? Que permissão nova existe, para quem? O que foi removido? A última é a mais difícil, porque o olho lê o verde e pula o vermelho. Uma checagem apagada não deixa padrão para nenhuma ferramenta procurar; deixa uma linha vermelha. Leia as linhas removidas primeiro, desconfie de teste alterado no mesmo PR que muda a regra, e use `git log -S 'isOwner'` para ver quando um nome sumiu.

Método e registro. Checklist curto, do seu stack, não as 300 linhas de um guia. Hipóteses escritas antes de rodar qualquer coisa ("um atendente da loja A consegue exportar pedidos da B?"): a hipótese força a pergunta certa e impede que a ferramenta decida o que você procura. Cada achado só vale com prova: a requisição e a resposta, ou um teste que falha. O registro de cada um: fonte, caminho, sink, prova, impacto, correção. A Trail of Bits trabalha assim: a ferramenta entra para confirmar ou ampliar uma hipótese ("onde mais o código chama o cliente com a chave secreta?" é uma consulta de Semgrep de uma linha), não para substituí-la. Achou um padrão de erro, procure as variantes dele no resto do código.

Sala e oficina. A 1.2, a 5.1 a 5.3, a 7.6 e a 8.4 já foram dadas: referencie. Fica para depois: os workflows como alvo (8.6), prompts e ferramentas do agente (9.x), o processo de revisão no ciclo do time (15.1).

## Marcos

`node .claude/scripts/trilha.js milestone 8.5 <id>`:

- `por-que-manual`: ele sabe que classes a revisão pega e o SAST não, e por quê.
- `fonte-ao-sink`: ele segue uma entrada até o efeito e acha onde a validação pode ser pulada. *Aplicação:* a rota `POST /api/orcamentos/[id]/enviar` recebe `desconto` no corpo, confere a sessão e que o orçamento é da loja do usuário, grava o desconto e manda ao cliente um email com um link montado a partir do cabeçalho `Host`. Siga as três entradas, uma a uma: qual está conferida, e o que falta nas outras? Caça quem vê a checagem de posse e dá a rota inteira por boa, e quem esquece que cabeçalho é entrada.
- `onde-olhar`: ele tem o mapa do Next.js + Supabase e sabe por onde começar num repositório que nunca viu.
- `ler-o-diff`: ele lê o que mudou de fronteira e o que foi apagado. *Previsão, antes:* um PR de 400 linhas verdes e 3 vermelhas. Onde está a falha mais provável de passar na revisão? Caça quem revisa só o código novo.
- `metodo`: ele escreve hipóteses antes de rodar, prova cada achado e registra fonte, sink e prova. *Conceito:* por que escrever a hipótese antes de rodar o Semgrep, e não depois? Caça quem deixa a ferramenta escolher o que procurar.

## Caso real

CVE-2025-29927 (março de 2025, CVSS 9.1), já visto na 1.2, agora como revisão. Apps Next.js que faziam autorização só no middleware podiam ser acessados sem ela: um cabeçalho interno, `x-middleware-subrequest`, enviado de fora, fazia o framework pular o middleware. Corrigido nas versões 12.3.5, 13.5.9, 14.2.25 e 15.2.3. A checagem existia; estava num lugar só, e esse lugar dava para pular. Um revisor que pergunta "o que acontece se o middleware não rodar?" acha o problema sem ferramenta e sem conhecer o CVE, porque a pergunta é sobre o desenho: a autorização também está na camada de dados, onde nenhum cabeçalho a pula? É a mesma pergunta do salto "dá para chegar ao sink por outro caminho?".

## Laboratório

Na oficina, outra janela, contra o Balcão local. É ★.

1. `./balcao pr 8.5` cria o ramo `pr-agente` e grava o diff e a descrição do PR em `~/oficina/pr-agente/`: "adiciona exportação de pedidos e convite de atendente", escrito por um agente.
2. Sem rodar nada, leia o diff com o método: as quatro perguntas, as linhas removidas primeiro, cada fonte até o sink. Escreva `revisao.md` com as hipóteses.
3. Suba o ramo (`./balcao subir pr-agente`), pegue as contas (`./balcao contas`) e prove ou descarte cada hipótese com requisições pelo Burp ou com um teste.
4. Só agora rode o Semgrep da 8.4 (os conjuntos e a sua regra) no ramo e compare com a sua lista.

Ele mostra: `revisao.md` com cada achado (fonte, caminho, sink, prova reproduzível, impacto, correção), as hipóteses descartadas e por quê, e a comparação com o Semgrep. Passa se ele acha ao menos duas das três falhas com prova reproduzível e explica, para cada uma, por que o Semgrep não a viu. `./balcao verificar 8.5` confirma de fora, sem dizer onde estão. Você sabe que são três (autorização entre lojas, lógica e checagem removida); não diga quais nem onde. Se ele parar em uma, pergunte qual das quatro perguntas do diff ele não fez.

Próxima: 8.6, CI/CD e GitHub Actions.
