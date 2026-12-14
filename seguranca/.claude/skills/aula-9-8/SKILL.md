---
name: aula-9-8
description: Aula 9.8, Envenenamento; o RAG como superfície (quem escreve na base escreve no prompt), o vazamento entre clientes no índice vetorial e o RLS no pgvector, embeddings como dado pessoal, memória de agente envenenada e por que baixar modelo é executar código. Carregue apenas quando o estado indicar esta aula.
user-invocable: false
---

# Aula 9.8: Envenenamento: RAG, memória e modelos

**Goal:** o aluno trata a base do RAG como entrada do prompt e registra a origem de cada documento, faz toda busca vetorial respeitar o tenant no banco (RLS na tabela de trechos, função que roda como o usuário e filtro explícito) e prova isso com teste, trata embedding como dado pessoal, limita quem escreve na memória do agente e sabe que carregar um arquivo de modelo em pickle executa código.

Contexto para discorrer, do seu jeito: RAG é buscar trechos parecidos com a pergunta e colá-los no contexto. Então quem escreve na base escreve no prompt, com atraso. Quem escreve na base do Balcão? O lojista, que sobe documentos; o cliente, cujas mensagens viram histórico; o importador de catálogo por URL (6.3), que traz texto de qualquer site. Cada fonte tem um nível de confiança, e a busca não sabe qual é qual. Envenenar não exige volume: o PoisonedRAG (2024) chegou a 90% de sucesso plantando cinco textos por pergunta-alvo numa base de milhões, porque o texto plantado é escrito para ser o mais parecido com a pergunta. E o modelo cita o documento plantado com a mesma confiança de qualquer outro: citação mostra de onde veio, não se é verdade. A instrução invisível da 9.1 e a exfiltração da 9.2 entram exatamente por aqui.

Vazamento entre tenants no vetor não é injeção, é o `WHERE` que falta. A busca por similaridade devolve os vizinhos mais próximos de todas as linhas que a consulta enxerga; se enxerga as de todas as lojas, a pergunta da loja A traz o trecho da loja B que mais se parece com ela. No Supabase, como o pgvector é Postgres, o RLS vale na busca, desde que a busca rode como o usuário: a função `match_...` chamada por RPC precisa ser `SECURITY INVOKER` e o cliente precisa usar o JWT do usuário. As armadilhas são as do M5: função `SECURITY DEFINER` criada pelo dono (fura o RLS, 5.3), rota que consulta com a chave secreta (5.2), worker de indexação como `postgres`. Defesa em camadas: RLS na tabela de trechos pelo `loja_id`, filtro explícito na consulta com o tenant tirado da sessão (nunca do corpo nem do modelo) e teste pgTAP de dois tenants (5.4). Detalhe que confunde: com índice aproximado (HNSW) e filtro, a busca pode devolver menos resultados que o `LIMIT`; isso é qualidade, não vazamento, e o pgvector tem varredura iterativa para isso. Banco vetorial externo (Pinecone e afins) não tem RLS: namespace ou filtro de metadado é aplicado pelo seu código, e o tenant vem da sessão. E toda cópia conta: cache de resposta por pergunta compartilhado entre usuários, ou que sobrevive à exclusão do documento, é outro vazamento.

Embedding é dado sensível. Morris et al. (2023) reconstruíram exatamente 92% de textos de 32 tokens só a partir dos embeddings, e recuperaram nomes completos de notas clínicas. Guardar só o vetor não anonimiza: ele tem a mesma proteção, retenção e exclusão do texto (LGPD, 14.x), e mandar texto para uma API de embedding é mandar o texto para o provedor (9.9).

Memória. O que o agente "lembra" volta como contexto em sessões futuras, às vezes de outros usuários. Envenenar memória é injeção com persistência: no SpAIware (Rehberger, set. 2024), uma injeção num conteúdo lido gravou na memória do app do ChatGPT para macOS uma instrução que exfiltrava as conversas seguintes; a OpenAI corrigiu o app. Defesas: memória com escopo por usuário e tenant; só o próprio usuário escreve, nunca o conteúdo lido; origem registrada; o usuário vê e apaga o que foi lembrado; validade.

Modelos e pesos. Envenenar treino funciona com pouco: Anthropic, UK AI Security Institute e Alan Turing Institute (out. 2025) mostraram que 250 documentos bastaram para plantar um backdoor (estreito, que gerava texto sem sentido) em modelos de vários tamanhos. Para quem não treina modelo, o risco concreto é baixar. O formato pickle, padrão histórico dos pesos do PyTorch, executa código ao carregar; a JFrog achou (fev. 2024) cerca de 100 modelos maliciosos no Hugging Face, um deles abrindo um shell reverso. Defesas: `safetensors`; `torch.load` com `weights_only=True`, padrão desde o PyTorch 2.6; varrer com modelscan ou fickling; fixar o modelo por commit; inventário de modelos e datasets (AI-BOM), como o SBOM da 8.3.

Sala e oficina. A 5.2 a 5.4, a 8.3, a 9.1 e a 9.2 já foram dadas: referencie. Fica para depois: custo e provedor (9.9), exclusão e retenção de dados pessoais (14.2). O índice vetorial como peça é da Infraestrutura 10.6, e o desenho do RAG, da Arquitetura 7.3; aqui é o ataque.

## Marcos

`node .claude/scripts/trilha.js milestone 9.8 <id>`:

- `rag-superficie`: ele lista quem escreve na base do RAG dele e o nível de confiança de cada fonte.
- `vetor-por-tenant`: ele garante o tenant na busca. *Previsão, antes:* a tabela de trechos tem RLS por loja; a função de busca foi criada pelo dono do banco como `SECURITY DEFINER`, e a rota a chama com o JWT do lojista; a pergunta da loja A traz trecho da loja B? Caça quem acha que RLS na tabela vale não importa quem executa a consulta.
- `embeddings-sensiveis`: ele trata o vetor como o texto. *Conceito:* para atender a um pedido de exclusão, você apaga o texto e mantém o embedding "porque é só número"; resolveu? Caça quem acha que vetor é anônimo.
- `memoria`: ele limita quem escreve e quem lê a memória. *Aplicação:* o assistente do Balcão vai lembrar preferências do lojista; o que pode ser gravado, vindo de quem, e quem lê depois? Caça quem deixa o conteúdo lido (documento, mensagem de cliente) escrever na memória.
- `modelo-e-codigo`: ele sabe por que carregar pickle é executar código e o que usar no lugar.

## Caso real

EchoLeak (CVE-2025-32711, junho de 2025), já visto na 9.2, aqui pelo lado do RAG. Um único email do atacante, sem clique de ninguém, entrou no Microsoft 365 Copilot pela recuperação: quando a vítima fez uma pergunta, a busca trouxe o email para o contexto. O ataque encadeou desvios: passou pelo classificador de injeção da Microsoft, contornou a remoção de links com Markdown de referência e usou imagem buscada automaticamente por um domínio da própria Microsoft permitido na CSP. Lição: quem pode mandar email para você escreve no seu RAG; a base precisa de origem e nível de confiança, e a saída, das defesas da 9.2.

## Laboratório

Na oficina, outra janela. Opcional, recomendado (★).

1. Balcão, como `dono-a@balcao.test`: faça o assistente trazer conteúdo de um documento da loja B. Não há rota dada: ache como o assistente busca os trechos.
2. Corrija no banco: RLS na tabela de trechos e embeddings pela loja, função de busca como `SECURITY INVOKER`, filtro explícito pelo tenant da sessão.
3. Prove com pgTAP (aproveite a suíte da 5.4): como usuário da loja A, a busca não devolve nenhum trecho de B, e devolve os de A (controle positivo).

Alternativa sem custo de API: o sandbox de RAG do GenAI-Red-Team-Lab com Ollama. Opcionais do mesmo repositório: o exploit de envenenamento de memória (Llama 3.2 1B no Ollama) e o de permissões no RAG, com o cache que serve conteúdo revogado.

Passa se o vazamento aparece antes, o teste pgTAP falha antes da correção e passa depois, e ele mostra no SQL quem executa a busca.

Próxima: 9.9, Custo, abuso e o provedor.
