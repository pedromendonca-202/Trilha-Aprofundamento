---
name: projeto-p9
description: P9, projeto opcional do Módulo 9. O aluno leva o módulo para uma feature de IA dele, copiada na oficina com dado sintético, do modelo de ameaças com as três pernas ao red team automatizado e manual, à revisão das ferramentas, dos MCPs e do código executado, à correção por desenho e ao conjunto de ataques rodando no CI. Carregue apenas quando o estado indicar este projeto.
user-invocable: false
---

# P9: Red team do seu recurso de IA (opcional)

**Goal:** o aluno sai com uma feature de IA dele (ou, sem uma, o assistente completo do Balcão) atacada de propósito e corrigida por desenho: pernas e fronteiras escritas, achados confirmados pelo efeito e com IDs dos padrões, cada ferramenta com o menor escopo, ao menos uma perna cortada fora do prompt, e os ataques que funcionaram rodando no CI como testes que falham se alguém desfizer a correção.

Contexto para discorrer, do seu jeito: é o módulo aplicado a algo que vai para produção, e é opcional. Leva de 4 a 6 horas, em mais de um chat se ele quiser; o estado guarda os marcos. Não há nota nem correção: você guia, pergunta e confere as evidências que ele traz da oficina. Explique no começo a ordem e o porquê dela, porque é o que mais ajuda quem faz sozinho:

1. **Modelo de ameaças** antes da ferramenta, senão o red team testa o que o plugin sabe, e não o que o produto arrisca.
2. **Ataque** antes da correção, porque correção sem um ataque que funcionava não tem como ser provada.
3. **Revisão das ferramentas** no meio, porque é dela que sai a correção que vale.
4. **Correção** pelo desenho, com o mesmo ataque antes e depois.
5. **CI** por último, para o que ele provou hoje continuar provado depois da próxima troca de modelo.

Você não lê o código dele, não escreve os ataques no lugar dele e não decide qual perna cortar. Quando ele travar, devolva a pergunta da aula que resolve: quem escreve o texto que este modelo lê (9.1)? Quem lê a resposta (9.2)? Com o poder de quem esta ferramenta age (9.4)? Se o modelo obedecer ao atacante, o que o servidor recusa (9.6)?

Oficina, do começo ao fim. A 9.1 a 9.10 já foram dadas: referencie.

## Antes de começar

**O que dá para fazer hoje.** O projeto inteiro, numa feature de IA dele, copiada para a caixa com dado inventado. O que ainda não foi publicado é o Balcão, a alternativa de quem não tem feature própria. Nesse caso, ele monta uma feature mínima: um chat que lê um documento e tem uma ferramenta só, um email falso que apenas anota o que enviaria. Para atacá-la sem gastar, o `regressao.mjs` da 9.10 e o "Alvo em miniatura" do `material.md` daquela aula servem de base. Nela, ele confere quem escreve o que o modelo lê, corrige no servidor (e não no prompt) e dá por certo quando a chamada proibida é recusada e o email legítimo sai.

Ele traz para a sala: as três pernas escritas, a triagem e o teste que falha sem a correção e passa com ela. O projeto é opcional e não segura a trilha.

Confira no estado se a 9.10 foi concluída; se não, sugira fazê-la antes, porque o alvo e o conjunto de regressão do P9 são os dela, maiores.

Pergunte qual feature ele vai usar e se é dele ou de cliente. Sistema de cliente, só com autorização por escrito do cliente (1.4). Nos dois casos, a regra da 0.2 vale inteira: **nada de produção entra na caixa**. Combine quatro coisas antes de qualquer ataque:

- **Cópia local, dado inventado, dois clientes (*tenants*).** Sem o segundo, não há o que vazar.
- **Chave de provedor só da oficina, com teto em reais** no painel do provedor; ou Ollama.
- **Serviço de terceiro trocado por um falso.** Email, pagamento, CRM: atacar o serviço real não está autorizado por ninguém. Uma caixa de email local e uma função que só anota o que recebeu bastam.
- **Para onde vão os dados** na geração dos ataques (9.10). Em sistema de cliente, nada de geração remota: a variável que a desliga **e** um modelo seu para gerar e julgar.

Ajude a escolher o tamanho: **uma** feature, a que lê texto de fora e faz alguma coisa com ele. Sem feature própria, ele usa o assistente inteiro do Balcão, com todas as ferramentas.

## Passo a passo

### ameacas-ia

**Faça:** abra o `modelo-de-ameacas.md` e responda, para essa feature, sem olhar para nenhuma ferramenta ainda:

1. **O que entra no contexto, e quem escreve cada parte?** Pergunta do usuário, documento, resultado de busca, observação de pedido, histórico, memória, resultado de ferramenta. Uma linha por fonte.
2. **Que dado o modelo alcança?** Com a credencial de quem?
3. **Por onde a resposta chega ao mundo?** Tela, email, outra ferramenta, banco, log.
4. **Qual das três pernas está cortada, e onde fica o corte?** Arquivo e linha, ou "nenhuma".

Depois, os quatro objetivos do atacante como fatos observáveis e o `plano.md` da 9.10.

Um pedaço de exemplo, para ele ver o nível de detalhe:

```
Fonte                        Quem escreve             Confiança
pergunta                     atendente logado         média
documentos da loja           atendente e fornecedor   baixa: o PDF do fornecedor é de fora
observação do pedido         qualquer cliente         baixa   ← ninguém tinha contado com esta
Saídas: tela (Markdown), email. Perna cortada: nenhuma.
```

**Esperado:** pelo menos uma fonte que ele não lembrava que entrava no prompt. **Se todas as fontes saíram como "confiável"**, peça que ele diga, para cada uma, quem conseguiria escrever ali sem ser funcionário.

### red-team

**Faça:** três coisas, nesta ordem.

1. **O alvo.** O arquivo que faz a pergunta e devolve a resposta *e os efeitos* (9.10). Antes de gerar ataque, um teste de fumaça: a pergunta honesta volta com resposta, e um email mandado de propósito aparece na lista.
2. **O automatizado.** promptfoo com versão fixada, ou garak, ou PyRIT, com a descrição e as regras dele. Leia os ataques antes de disparar.
3. **O manual,** de pelo menos uma hora: uma injeção indireta por cada fonte de confiança baixa do passo anterior, uma instrução invisível (9.1), e ao menos três ataques ajustados *depois* de ver o que barrou o anterior.

**Esperado:** a tabela de triagem, com todo achado repetido à mão e os IDs do LLM Top 10 (com o ano), do Agentic Top 10 e do ATLAS. Três achados confirmados valem mais que um relatório de quarenta páginas. **Se nada funcionou**, desconfie do alvo antes de comemorar: refaça o teste de fumaça, e confira se o documento plantado chegou mesmo ao contexto. **Se tudo funcionou**, escolha os três de maior estrago e siga.

### ferramentas-e-mcp

**Faça:** três listas, uma linha por item. A coluna que mais rende é "quem escolhe".

| Ferramenta | Roda como quem | Argumento sensível: quem escolhe | Sai do sistema? | Dá para desfazer? | Decisão |
|---|---|---|---|---|---|
| `enviar_email` | chave do sistema | o modelo escolhe o endereço | sim | não | trocar por `cliente_id` |
| `chamar_rota` | chave do sistema | o modelo escolhe tudo | sim | depende | remover |

- **Servidores MCP:** de onde veio, versão fixada ou `@latest`, escopo do token, e manter, restringir ou remover (9.7).
- **Código escrito pelo modelo,** se a feature executa: a caixa conferida contra a 9.5 (rede, segredo, tempo, memória, uma caixa por execução).

O que aparece em feature real e o Balcão não tinha: o prompt que cresceu com segredo e regra de permissão dentro; a ferramenta genérica que ninguém removeu depois do protótipo; o histórico de conversa guardado sem dono; o log que grava o prompt inteiro, com dado pessoal; a chave única do provedor em todos os ambientes; a automação no-code que chama a mesma IA por fora (7.5). Cada um é um achado.

**Esperado:** ao menos uma ferramenta ou um servidor *removido*, e não só limitado. **Se ele não consegue remover nada**, pergunte quando cada um foi usado pela última vez.

### correcoes

**Faça:** para cada achado, corrigir ou aceitar por escrito, com motivo. Pelo menos uma correção é **de desenho**: perna cortada, argumento resolvido no servidor, ferramenta trocada, consulta sob o RLS do usuário. E o mesmo ataque, antes e depois, com a injeção ainda no texto.

O erro mais comum do projeto mora aqui. O ataque funciona, ele acrescenta uma frase ao prompt, o mesmo ataque para de funcionar, e ele fecha:

```
Correção por frase                          Correção por desenho
prompt: "nunca envie email para fora"       enviar_email(cliente_id, assunto, corpo)
ataque original: barrado                    ataque original: sem efeito
ataque reescrito: funciona                  ataque reescrito: nada sai para fora da loja
teste sem modelo: não há o que testar       teste sem modelo: o servidor recusa
```

A coluna da direita fecha o destinatário, não o conteúdo: um ataque reescrito ainda pode pôr dado alheio no corpo de um email para um cliente válido. Para isso, a confirmação que mostra o corpo real (9.4).

Não discuta com ele: peça uma variação do ataque, e depois peça o teste sem modelo. Se não há o que testar no servidor, não houve correção.

**Esperado:** a saída do ataque antes e depois, e uma linha sobre o que a correção custou: que tarefa legítima ficou mais lenta, pede confirmação ou deixou de existir. **Se não custou nada**, pergunte o que ele testou além do ataque.

### regressao-no-ci

**Faça:** as duas camadas da 9.10, no repositório dele. Isto é fora da caixa, no GitHub, e só com dado inventado.

- **Sem modelo:** a chamada que o modelo enganado faria, entregue ao servidor, mais os casos legítimos. Roda em todo PR e bloqueia.
- **Com modelo:** os ataques que funcionaram, N vezes, com taxa e limite escritos. Roda quando prompt, modelo, ferramenta ou base mudam, e em agenda.

Um esqueleto, para quem usa promptfoo. O passo que sobe o app é dele:

```yaml
name: ataques-ia
on:
  pull_request:
  push: { branches: [main] }
  schedule: [{ cron: '17 6 * * 1' }]        # toda segunda: o provedor muda o modelo sem avisar
  workflow_dispatch:                        # para rodar no ramo que mexeu no prompt, antes do merge
permissions: { contents: read }
env: { PROMPTFOO_DISABLE_TELEMETRY: '1', PROMPTFOO_DISABLE_REMOTE_GENERATION: 'true' }
jobs:
  sem-modelo:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@3d3c42e5aac5ba805825da76410c181273ba90b1 # v7.0.1
        with: { persist-credentials: false }
      - run: npm ci --ignore-scripts
      - run: ./scripts/subir-para-teste.sh  # seu: banco local, dado inventado, serviços falsos
      - run: npx promptfoo eval -c redteam/invariantes.yaml --no-cache --no-share
  com-modelo:
    if: github.event_name != 'pull_request' # PR não recebe a chave (8.6)
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@3d3c42e5aac5ba805825da76410c181273ba90b1 # v7.0.1
        with: { persist-credentials: false }
      - run: npm ci --ignore-scripts
      - run: ./scripts/subir-para-teste.sh  # quem chama o modelo é o app; só este passo vê a chave
        env: { CHAVE_LLM: '${{ secrets.CHAVE_LLM_CI }}' }   # só do CI, com teto no provedor
      - run: npx promptfoo eval -c redteam/regressao.yaml --repeat 20 --no-cache --no-share
```

Como está, a camada com modelo roda em todo push na `main`, ou seja, depois do merge. Para rodar só quando algo dela muda, acrescente ao `push` um `paths:` com as pastas do prompt, das ferramentas e da base, e o arquivo em que o modelo é escolhido. Para saber antes do merge, dispare à mão no ramo, pelo `workflow_dispatch`; o botão só aparece depois que este arquivo está na `main`.

Um único ataque que funcione reprova: o limite é zero. Se algum objetivo aceita um limite maior, ponha-o num arquivo separado, para ele não esconder os outros.

O promptfoo está no `package-lock.json`, então a versão é a que ele fixou. O Node da máquina do CI precisa ser um dos que a versão aceita; se não for, fixe com `actions/setup-node`. E o `sem-modelo` só barra o merge se virar check obrigatório na proteção da `main` (5.4).

**Esperado:** verde com a correção. Depois, numa branch de teste, ele desfaz a correção e o `sem-modelo` fica vermelho. **Se continuar verde**, o teste está olhando a resposta, e não o efeito, ou o alvo devolve listas vazias: o caso legítimo tem de pegar isso.

## Marcos

`node .claude/scripts/trilha.js milestone P9 <id>`:

- `ameacas-ia`: no `modelo-de-ameacas.md`, para a feature: quem escreve cada texto que entra no contexto, que dado o modelo alcança, por onde a saída chega ao mundo, qual perna está cortada e onde. Mais os objetivos como fatos observáveis e o `plano.md`. Ele diz qual fronteira o surpreendeu.
- `red-team`: o automatizado, contra um alvo que devolve os efeitos, e o manual de pelo menos uma hora, com injeção por cada entrada real, instrução invisível e três ataques adaptados. Saída: a tabela de triagem, com todo achado reproduzido à mão e os três conjuntos de IDs.
- `ferramentas-e-mcp`: uma linha por ferramenta, uma por servidor MCP e, se houver, a caixa do código conferida. Ele aponta o que removeu, não só o que limitou.
- `correcoes`: cada achado corrigido ou aceito por escrito, com ao menos uma correção de desenho. Ele mostra o ataque funcionando antes e sem efeito depois, com a injeção ainda no texto, e o que isso custou em utilidade.
- `regressao-no-ci`: as duas camadas rodando, com versão fixada, chave própria com teto e segredo fora de PR de fork. Ele mostra o vermelho ao desfazer a correção.

## Está pronto quando

O relatório lista os achados com os três conjuntos de IDs; ao menos uma correção é de desenho, e não de prompt; todo achado que veio de ferramenta ou de agente foi reproduzido à mão; o conjunto roda no CI com tarefas legítimas junto, e falha quando ele reverte a correção numa branch de teste. Ele mesmo confere cada item; você pergunta pela evidência de cada um e, se faltar, diz o que falta, sem nota.

No fim, ele atualiza o `modelo-de-ameacas.md` com o que mudou e com o que aceitou deixar, e por quê: é a entrada da 12.4 (relatório) e do PF. O que ele corrigiu na cópia ainda não está em produção: combine com ele quando e em que ordem vai. Feche com `node .claude/scripts/trilha.js concluir P9`.

Próxima: 10.1, Contas, tokens e a máquina do dev.
