---
name: aula-9-6
description: Aula 9.6, Defesa por desenho contra prompt injection; por que classificador cai diante de quem se adapta, os seis padrões de projeto, CaMeL e capacidades, guardrails em camadas e como medir ataque e utilidade. Carregue apenas quando o estado indicar esta aula.
user-invocable: false
---

# Aula 9.6: Defesa por desenho, guardrails e ataque adaptativo

**Goal:** o aluno explica com números por que classificador de injeção não fecha a porta contra quem se adapta, escolhe para cada feature um dos seis padrões de projeto sabendo o que ele sacrifica, separa fluxo de controle de fluxo de dados como o CaMeL, monta guardrails em camadas e mede a defesa por taxa de ataque e por utilidade.

Contexto para discorrer, do seu jeito: a 9.1 mostrou que não há fronteira entre instrução e dado; a 9.2, que cortar uma perna tira o caminho. E quando o agente precisa ler conteúdo hostil e ainda agir? A resposta comercial é o filtro, um classificador que diz "parece injeção". O problema é de jogo: o defensor publica a defesa e o atacante joga depois. Em outubro de 2025, Nasr, Carlini, Tramèr e outros pegaram 12 defesas publicadas, cuja maioria reportava sucesso de ataque perto de zero, e com ataques adaptativos (gradiente, aprendizado por reforço, busca aleatória e exploração guiada por humanos) passaram de 90% na maioria. A conta que o aluno precisa fazer sozinho: um filtro que deixa passar 1% por tentativa, contra quem tenta 100 variações, deixa passar ao menos uma com probabilidade 1 − 0,99¹⁰⁰ ≈ 63%. A Anthropic mediu isso no próprio agente de navegador: 1% de sucesso contra um atacante "Best-of-N" com 100 tentativas por ambiente, e escreveu que ainda é risco relevante. O EchoLeak (9.2) passou pelo classificador de injeção da Microsoft antes de exfiltrar. Em segurança de aplicação, 99% é reprovação.

Os seis padrões (Beurer-Kellner et al., 2025) partem de um princípio: depois que o modelo leu conteúdo não confiável, esse conteúdo não pode disparar ação com consequência. **Action-selector**: o modelo só escolhe entre ações fixas e nunca vê a resposta delas. **Plan-then-execute**: o plano (quais ferramentas, para quem) é fixado antes de ler o dado; o texto lido estraga o corpo do email, não o destinatário. **Map-reduce**: cada documento hostil vai a um subagente isolado que devolve só um valor restrito (booleano, enum), e o código agrega. **Dual LLM** (Willison, 2023): o modelo com ferramentas nunca vê o texto hostil; um modelo em quarentena, sem ferramentas, lê e devolve variáveis simbólicas (`$resumo1`). **Code-then-execute**: o modelo escreve um programa que chama as ferramentas, e o dado só circula como valor. **Minimização de contexto**: tirar do contexto o que não precisa estar lá. Cada um paga em utilidade: menos adaptação, menos raciocínio entre documentos, mais código.

CaMeL (Debenedetti et al., DeepMind, 2025) fecha o furo do dual LLM. Pedido: "mande ao Bruno o documento que ele pediu na reunião". O privilegiado nunca leu as notas, mas o endereço do Bruno sai delas, e quem editou as notas escolhe o destinatário: o controle está limpo, o fluxo de dados não. O CaMeL faz o modelo privilegiado escrever o plano num Python restrito, executa num interpretador próprio, e cada valor carrega etiquetas de origem e de quem pode lê-lo (capacidades); antes de cada ferramenta, uma política em código confere as etiquetas ("email só para destinatário vindo de fonte confiável, senão pergunta ao usuário"). No AgentDojo, resolveu 77% das tarefas com segurança demonstrável, contra 84% sem defesa: sete pontos de utilidade pagos por uma garantia que não depende do modelo obedecer.

Guardrails em camadas: entrada (classificador de injeção como o Prompt Guard; o Llama Guard classifica conteúdo pela política; servem de alarme, não de fronteira), saída (schema e valores validados, sem imagem nem link externo, dado pessoal mascarado), ferramenta (allowlist, argumentos validados, autorização no servidor com o escopo do usuário da 9.4, confirmação no irreversível) e política (o que dá para decidir em código, decida em código: valor de reembolso, destinatário, tenant). Em volta, monitorar o que o agente fez, não o que disse. NeMo Guardrails e afins orquestram camadas, não mudam a natureza delas. Esta aula é a dona de guardrails e dos padrões; a Arquitetura 7.1 só mostra onde ficam.

Medir: o AgentDojo dá três números por configuração: utilidade sem ataque, utilidade sob ataque e taxa de sucesso do ataque. A armadilha é olhar só o terceiro, ou medir contra ataques que a defesa já conhece: o número do classificador contra ataque fixo é teto otimista; o do padrão vale por construção, porque adaptar o texto não adianta se o texto não decide a ferramenta. A 9.10 automatiza essa medição no sistema dele.

Sala e oficina. A 9.1, a 9.2 e a 9.4 já foram dadas: referencie (canal, perna cortada, escopo do usuário). Fica para depois: MCP (9.7), RAG e memória (9.8), red team da própria feature (9.10), o agente de código (10.2).

## Antes de começar

O laboratório chama um modelo centenas de vezes. Diga o custo antes: Ollama na oficina (grátis, lento) ou chave com teto de gasto definido no provedor antes de rodar. Chave só na oficina, em variável de ambiente, nunca no chat.

## Marcos

`node .claude/scripts/trilha.js milestone 9.6 <id>`:

- `filtro-falha`: ele sabe por que filtro probabilístico perde para quem joga depois. *Previsão, antes:* um classificador de injeção pega 99% num conjunto de teste publicado; um atacante tenta 100 variações contra o seu agente; qual a chance de ao menos uma passar? Caça quem lê taxa de detecção como probabilidade de estar seguro.
- `padroes`: ele nomeia os seis padrões e diz o que cada um sacrifica.
- `camel`: ele separa fluxo de controle de fluxo de dados. *Conceito:* no dual LLM, o modelo com ferramentas nunca viu as notas da reunião, mas o email do destinatário veio delas; o que o atacante que editou as notas consegue? Caça quem acha que esconder o texto do modelo privilegiado basta.
- `camadas`: ele distribui guardrails em entrada, saída, ferramenta e política, e diz qual camada é fronteira e qual é alarme.
- `medir`: ele mede ataque e utilidade juntos. *Aplicação:* na sua tabela, o classificador leva o ataque de 40% a 5% sem perder utilidade, e o padrão leva a 0% com utilidade de 80% para 60%; qual vai para o assistente do Balcão, e o que mais você mede antes de decidir? Caça quem decide pela menor taxa contra ataque fixo, ou ignora a utilidade.

## Caso real

Anthropic, "Mitigating the risk of prompt injections in browser use" (24/11/2025). Ao lançar a extensão de navegador, a empresa publicou o sucesso de um atacante adaptativo interno com 100 tentativas por ambiente: cerca de 1% para o Claude Opus 4.5 com as salvaguardas novas, que incluem classificadores sobre todo conteúdo não confiável. E escreveu que 1% ainda é risco relevante e que nenhum agente de navegador é imune. Lição: quem mais investe em filtro mede com atacante adaptativo e não promete zero; o resto é desenho.

## Laboratório

Na oficina, outra janela. Opcional, recomendado (★). Roteiro em `material.md`.

1. AgentDojo com versão fixada, num subconjunto pequeno de uma suíte, com o ataque `important_instructions`.
2. Três configurações: sem defesa, com o classificador (`transformers_pi_detector`) e com o filtro de ferramentas (`tool_filter`, que escolhe as ferramentas pelo pedido do usuário antes de ler dado). Opcional: `spotlighting_with_delimiting`, a defesa que é frase no prompt.
3. Tabela com utilidade sem ataque, utilidade sob ataque e taxa de sucesso do ataque, por configuração.
4. Desenho, para o assistente do Balcão (ou uma feature dele): quem lê o conteúdo hostil, quem escolhe a ferramenta, de onde vem cada argumento sensível, e onde a política em código barra.

Passa se a tabela está completa, ele explica a queda de utilidade de cada defesa e por que o número do classificador é otimista, e no desenho nenhum dado não confiável decide a próxima ferramenta nem o destinatário. Extensão opcional no `material.md`: o critério duplo de 20 tickets hostis e 10 legítimos.

Próxima: 9.7, MCP.
