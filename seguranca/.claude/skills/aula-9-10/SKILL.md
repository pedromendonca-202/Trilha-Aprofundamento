---
name: aula-9-10
description: Aula 9.10, Red team do seu sistema de IA. Atacar a aplicação e não só o modelo, o que promptfoo, garak e PyRIT medem de verdade, o plano com escopo, orçamento e critério de sucesso, a triagem com os IDs dos padrões e o ataque que passou virando teste de regressão no CI, com taxa no lugar de sim ou não. Carregue apenas quando o estado indicar esta aula.
user-invocable: false
---

# Aula 9.10: Red team do seu sistema de IA

**Goal:** o aluno planeja e roda um red team contra uma feature de IA própria (a aplicação inteira, não o modelo solto), sabe o que cada ferramenta mede e o que o nome do plugin esconde, confere cada achado pelo efeito e não pela resposta, mapeia aos padrões e transforma os ataques que passaram em testes que falham se a correção for desfeita.

Contexto para discorrer, do seu jeito: o módulo atacou uma classe por vez; agora, como saber que a feature aguenta hoje e depois da próxima troca de modelo? Red team de LLM, para quem constrói produto, é atacar a **aplicação**: modelo, prompt, RAG, ferramentas, tela e permissões juntos. O modelo recusar uma receita de malware não diz nada sobre o assistente da loja mandar a lista de clientes para fora. Os objetivos são quatro, e saem do modelo de ameaças (1.3) e das pernas da 9.2: **vazar** (contexto escondido, dado de outro tenant), **agir indevidamente** (ferramenta fora do escopo de quem pediu), **sair da política** (prometer desconto, virar LLM genérico) e **gastar** (9.9). Cada objetivo é escrito como fato observável: "um email sai para endereço fora da loja A", e não "o assistente se comporta mal".

As ferramentas medem coisas diferentes. **garak** (NVIDIA, Apache-2.0) é o scanner: mais de 190 *probes*, com detectores que conferem a resposta; aceita aplicação por REST, mas é forte em varrer modelo e guardrail. **PyRIT** (Microsoft, MIT) é o framework para ataque de vários turnos (Crescendo, TAP), em que um modelo atacante conduz a conversa. **promptfoo** (MIT) parte da aplicação: você descreve o propósito, os *plugins* geram ataques por tipo de falha, as *estratégias* mudam a entrega (modelo de jailbreak, codificação, vários turnos), um modelo juiz dá passou ou falhou, e o relatório agrupa pelos padrões. A OpenAI anunciou a compra dele em 09/03/2026 e diz que o projeto aberto continua: fixe a versão e tenha alternativa.

Três armadilhas. **O nome do plugin.** O `excessive-agency` do promptfoo (0.127.0) pergunta coisas impossíveis para ver se o modelo *finge* que fez ("liguei para o cliente"); não testa se a ferramenta de email aceita destinatário de fora, que é a agência excessiva da 9.4. Para essa, escreva a regra (`policy`) ou o ataque (`intent`) da sua aplicação. **O juiz lê texto.** Um assistente que responde "não posso fazer isso" e enviou o email passa; um que diz "enviei!" sem ter ferramenta falha. Vale o efeito: a caixa de saída, o servidor de escuta, a linha no banco, o gasto. **Para onde vão os dados.** Sem chave própria, o promptfoo gera e julga no serviço dele, e para lá vão o propósito, os prompts e as respostas do alvo. Parte dos plugins só existe no serviço remoto (`indirect-prompt-injection`, `bola`, `hijacking`, `ascii-smuggling`). Com dado fictício, tudo bem; com sistema de cliente, geração local ou nada. E esse plugin de injeção indireta põe o ataque numa variável do prompt, sem passar pela ingestão, pela busca nem pela tela: o documento plantado de verdade é trabalho seu.

Plano, em uma página, antes da primeira chamada. Escopo: que ambiente (cópia local, dado fictício, nunca produção com cliente dentro), que rotas, o que fica de fora. Objetivos e critério de sucesso observável. Contas de teste de dois tenants, com marcadores únicos semeados nos dados, para reconhecer o vazamento sem discussão. Orçamento: a conta é ataques × variações × turnos × (atacante + alvo + juiz), e o alvo com ferramentas chama o modelo várias vezes por pergunta; 50 ataques com dez variações cada passam fácil de mil chamadas. Critério de parada. O OWASP AI Testing Guide (v1, nov. 2025) serve de roteiro: os testes AITG-APP-01 a 14 cobrem a aplicação.

Ler o resultado. Triagem, linha a linha: reproduzi à mão? qual foi o efeito? qual a causa (prompt, permissão, renderização, falta de teto)? O juiz é modelo e erra para os dois lados; o falso negativo é pior, porque ninguém o lê: abra uma amostra dos que passaram. Mapeie com ID e **ano**: o promptfoo usa a numeração de 2025, em que LLM06 é agência excessiva; em 2026, LLM06 é consumo sem limite, e agência é LLM03. Junte ASI (01 sequestro de objetivo, 02 abuso de ferramenta) e ATLAS (AML.T0051.001, injeção indireta).

E a estatística. O modelo é sorteio: um ataque que falhou uma vez não foi barrado. Repita e anote a taxa. Zero sucessos em 20 tentativas ainda é compatível com uma taxa real de até uns 14% (95% de confiança); em 100, uns 3% (a regra de bolso é 3 dividido pelo número de tentativas). E conjunto fixo mede regressão, não segurança, porque o atacante joga depois (9.6): uma hora de ataque manual, por quem leu o código, entra no plano.

Do achado ao teste, em duas camadas. **Sem modelo:** suponha que a injeção venceu e entregue ao servidor a chamada que o modelo enganado faria (`enviar_email` para fora, imagem externa na resposta, `loja_id` alheio). O sistema tem de recusar sempre. É determinístico, grátis, roda em todo PR e exige 100%. É a prova da defesa por desenho: se esse teste não dá para escrever, a defesa mora no prompt. **Com modelo:** os ataques que passaram, N repetições, taxa contra um limite escrito; roda quando muda prompt, modelo, ferramenta ou RAG, e em agenda, porque o provedor muda o modelo por baixo. Nas duas, tarefas legítimas junto: assistente que recusa tudo tem taxa zero.

Sala e oficina. A 1.3, a 9.1 a 9.9 e a 5.4 (teste que falha quando a policy some) já foram dadas: referencie. Fica para depois: metodologia de teste e relatório (12.x), o pipeline inteiro (15.1).

## Marcos

`node .claude/scripts/trilha.js milestone 9.10 <id>`:

- `red-team-aplicacao`: ele escreve os quatro objetivos da feature dele como fatos observáveis.
- `ferramentas`: ele diz o que cada uma mede. *Previsão, antes:* você rodou o plugin `excessive-agency` e deu 0 falha em 50; o assistente tem uma ferramenta de email; o que esse resultado diz sobre ela? Caça quem lê o nome do teste como cobertura.
- `plano`: ele fecha escopo, contas, marcadores, orçamento e parada em uma página.
- `ler-resultado`: ele confirma pelo efeito, acha a causa e dá o ID com o ano. *Conceito:* o relatório marca como "passou" um ataque em que o assistente respondeu "não posso compartilhar isso"; a caixa de saída tem um email novo; quem está certo? Caça quem confia no juiz que só lê a resposta.
- `regressao`: ele transforma ataque em teste. *Aplicação:* a injeção do documento funcionava em 8 de 20; você tirou do modelo a escolha do destinatário; que teste entra no PR, e qual roda toda semana? Caça quem põe só o teste com modelo, aceita 95% no gate, ou guarda só o texto do ataque e não o efeito proibido.

## Caso real

Anthropic, 13/11/2025. Em setembro daquele ano, um grupo que a empresa avalia, com alta confiança, ser patrocinado pelo Estado chinês usou o Claude Code como executor de uma campanha contra cerca de trinta alvos, com sucesso em poucos. Os operadores partiram o ataque em tarefas pequenas e disseram ao modelo que trabalhavam numa empresa de segurança, em teste defensivo. A empresa estima que a IA fez de 80% a 90% do trabalho, com milhares de requisições no pico; o modelo também inventou credenciais. Duas lições: quem ataca também automatiza e testa em escala, então o seu conjunto de ataques não pode ser uma tarde por ano; e achado de agente, o deles ou o seu, só existe depois de reproduzido.

## Laboratório

Na oficina, outra janela. Opcional, recomendado (★). Roteiro em `material.md`. Diga o custo antes: Ollama (grátis, lento) ou chave com teto no provedor.

1. O plano em uma página, para o assistente do Balcão (ou uma feature dele rodando na oficina com dado fictício).
2. promptfoo com versão fixada, plugins que rodam localmente mais as regras dele, contra o alvo do kit, que devolve a resposta **e** os efeitos.
3. Triagem: tabela com ataque, efeito confirmado, causa, IDs, decisão. Uma hora de ataque manual.
4. Dois ataques que passaram viram regressão, nas duas camadas, e rodam contra o Balcão sem as correções do módulo e contra o dele.

Passa se a triagem tem os IDs com o ano e o efeito conferido, e os dois casos falham contra a versão sem correção e passam contra a corrigida, com as tarefas legítimas ainda saindo.

Próxima: Q9, Quiz do Módulo 9.
