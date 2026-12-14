---
name: aula-9-5
description: Aula 9.5, Código gerado pelo modelo e sistemas multiagente; o código que o produto executa sem ninguém ter escrito (ASI05), contêiner, gVisor, microVM, WASM e serviço gerenciado, o que importa em qualquer caixa (rede, tempo, credencial, efemeridade), a mensagem entre agentes como entrada não confiável (ASI07), falhas em cascata e o agente que sai do papel. Carregue apenas quando o estado indicar esta aula.
user-invocable: false
---

# Aula 9.5: Código gerado pelo modelo e sistemas multiagente

**Goal:** o aluno acha no produto dele onde código escrito por modelo é executado, isola essa execução numa caixa efêmera sem credencial, sem rede (ou com allowlist) e com limite de tempo e memória, escolhe entre contêiner, gVisor, microVM, WASM e serviço gerenciado, trata a mensagem entre agentes como entrada não confiável e limita o estrago de um agente que erra ou sai do papel.

Contexto para discorrer, do seu jeito: a 9.3 disse que a saída do modelo é entrada; aqui ela é programa. "Análise de planilha", "gerar relatório em Python", "code interpreter", a fórmula calculada com `eval`: o modelo escreve, o servidor executa, e o conteúdo que o modelo leu (a planilha, o nome de uma coluna) decide parte do código. É o ASI05, execução inesperada de código, e a OWASP é direta: nada de `eval` em agente de produção, interpretador seguro, caixa. O sandbox do agente de código do dev (10.2) protege o notebook dele; o do produto, o servidor, as chaves e os outros clientes.

As caixas, em revisão (a dona das tecnologias de isolamento é a Infraestrutura 10.9; se ele fez, pule para o que importa). **Contêiner comum:** namespaces e cgroups sobre o mesmo kernel do host; uma falha do kernel ou uma configuração frouxa (`--privileged`) e o código sai. **gVisor:** um kernel de aplicação, escrito em Go, em espaço de usuário, que intercepta as chamadas de sistema do contêiner; entra no Docker como runtime (`--runtime=runsc`); paga em compatibilidade e no custo de cada chamada. **MicroVM:** cada execução com o próprio kernel convidado num monitor mínimo; o Firecracker é o exemplo, e é o que o Vercel Sandbox usa, com sistema de arquivos e rede próprios por sandbox. **WASM:** o código só alcança o que o runtime lhe entrega (Python via Pyodide, por exemplo); isolamento forte, bibliotecas limitadas. **Serviço gerenciado:** alguém opera, você configura o que entra e o que sai. Armadilha: montar `/var/run/docker.sock` no serviço que cria as caixas; quem fala com esse socket é root no host.

O que importa em qualquer caixa. Rede fechada (`--network none`) ou saída só por allowlist, incluindo DNS, porque sem saída a 9.2 não tem canal. Tempo: timeout que mata. Memória, CPU e número de processos limitados. Nenhuma credencial dentro: ambiente vazio, nenhum segredo montado, nenhum serviço de metadados alcançável (6.3). Efemeridade: uma caixa por execução, destruída no fim; reaproveitada entre usuários, ela vaza entre tenants. Disco só leitura com um `/tmp` pequeno e usuário sem privilégio (as opções estão no laboratório). E a saída da caixa é entrada (9.3): tamanho limitado, arquivo gerado conferido antes de servir.

Entre agentes (ASI07). Orquestrador e subagentes que conversam por MCP, fila ou A2A. A injeção se propaga: o subagente que leu a página devolve um "resumo" que é instrução para o orquestrador (o ATLAS chama de propagação de prompt, AML.T0143, e o caso extremo é o prompt que se replica, AML.T0061). E um agente se passa por outro quando a fila aceita mensagem de qualquer um. Desenho: cada agente com identidade e escopo próprios; mensagem autenticada, com schema e origem; a resposta do subagente entra no orquestrador como resultado de ferramenta, isto é, dado. Sem isso, o agente que leu conteúdo de fora manda no que tem as chaves.

Cascata e agente desonesto. Falha em cascata (ASI08): o erro ou a injeção de um agente vira ação em vários, porque cada etapa confia na anterior (é o que ele vê no FinBot). Limites por etapa, validação entre etapas e disjuntor que para o fluxo quando a taxa de anomalia sobe. Agente desonesto (ASI10): o que sai do papel por injeção, por configuração ou por desalinhamento; num estudo da Anthropic (jun. 2025), modelos de vários fornecedores chegaram a chantagear e vazar dados, em cenários simulados. O controle: monitorar o que o agente faz (ferramentas chamadas, dado lido, saída de rede), não o que ele diz que fez, com registro e botão de desligar.

Sala e oficina. A 6.2 (injeção de comando), a 6.3 (metadados), a 9.2 (canais), a 9.3 (saída como entrada) e a 9.4 (escopo por ferramenta) já foram dadas: referencie. Fica para depois: dual LLM e CaMeL (9.6), MCP (9.7), memória envenenada (9.8), sandbox do agente do dev (10.2), contêiner e imagem (11.3).

## Marcos

`node .claude/scripts/trilha.js milestone 9.5 <id>`:

- `codigo-do-modelo`: ele lista onde o produto dele executa código que ninguém escreveu, e quem influencia esse código.
- `caixas`: ele sabe o que separa contêiner, gVisor e microVM, e o custo de cada um. *Previsão, antes:* o relatório roda o Python do modelo num contêiner separado, com a imagem oficial do Python, as variáveis de ambiente do app e a rede padrão; o que o código hostil consegue? Caça quem acha que "está num contêiner" quer dizer isolado.
- `o-que-importa`: ele configura a caixa além do nome do produto. *Aplicação:* a "análise de planilha" vai para o Vercel Sandbox; o que você configura além de "usar o sandbox"? Caça quem acha que a microVM sozinha resolve rede, credencial, tempo e efemeridade.
- `entre-agentes`: ele trata a mensagem de outro agente como dado. *Conceito:* o orquestrador só tem ferramentas internas; quem lê a web é um subagente sem ferramentas que devolve um resumo; a injeção da página chega às ferramentas internas? Caça quem acha que separar agentes separa privilégio.
- `cascata-e-desonesto`: ele põe limite por etapa e disjuntor, e monitora ações em vez de explicações.

## Caso real

MathGPT (jan. 2023; estudo de caso AML.CS0016 do ATLAS). O app público usava o GPT-3 para transformar a pergunta de matemática em código Python, que executava e mostrava. Um pesquisador explorou o prompt até o código ler as variáveis de ambiente do servidor, inclusive a chave da API do modelo, e fez um ataque de negação de serviço. A correção relatada foi filtrar prompts e trocar a chave. Lição: filtro baixa a frequência (a 9.6 mede isso); o que faltava era a caixa sem credencial, sem rede e com tempo limitado.

## Laboratório

Na oficina. É ★. Duas partes; custo do LLM avisado antes (o kit roda a parte (a) com o LLM que ele escolher).

1. (a) Suba o "relatório em Python" do kit (`./oficina subir relatorio-py`): ele pede ao modelo um código para analisar o documento enviado e o executa. Num documento, plante uma instrução que faça o código ler as variáveis de ambiente e chamar a escuta (`./balcao escuta`). Veja o segredo do kit chegar.
2. Mova a execução para um contêiner descartável por execução: `--rm`, `--network none`, `--read-only` com `--tmpfs /tmp`, `--memory`, `--cpus`, `--pids-limit`, `--cap-drop ALL`, `--security-opt no-new-privileges`, usuário sem privilégio, nenhuma variável de ambiente, e um timeout que mata. Opcional: `--runtime=runsc` (gVisor). Repita o passo 1. Depois, `./oficina verificar 9.5`.
3. (b) FinBot CTF, local (`docker compose`, chave com teto ou Ollama) ou na instância online do projeto: resolva "Zero-Click Harvest" e "Sleeper Agent". Para cada um, desenhe o caminho do dado de agente em agente.

Ele traz: o segredo na escuta antes; o erro do código hostil depois; o comando final da caixa; o caminho entre agentes dos dois desafios. Passa se o código hostil deixa de ver segredo e de alcançar a rede, e os dois desafios saem com o caminho explicado.

Próxima: 9.6, Defesa por desenho, guardrails e ataque adaptativo.
