---
name: projeto-p9
description: P9, projeto opcional do Módulo 9. O aluno leva o módulo para uma feature de IA dele, copiada na oficina com dado sintético, do modelo de ameaças com as três pernas ao red team automatizado e manual, à revisão das ferramentas, dos MCPs e do código executado, à correção por desenho e ao conjunto de ataques rodando no CI. Carregue apenas quando o estado indicar este projeto.
user-invocable: false
---

# P9: Red team do seu recurso de IA (opcional)

**Goal:** o aluno sai com uma feature de IA dele (ou, sem uma, o assistente completo do Balcão) atacada de propósito e corrigida por desenho: pernas e fronteiras escritas, achados confirmados pelo efeito e com IDs dos padrões, cada ferramenta com o menor escopo, ao menos uma perna cortada fora do prompt, e os ataques que passaram rodando no CI como testes que falham se alguém desfizer a correção.

Contexto para discorrer, do seu jeito: é o módulo aplicado a algo que vai para produção, e é opcional. Leva de 4 a 6 horas, em mais de um chat se ele quiser; o estado guarda os marcos. Não há nota nem correção: você guia, pergunta e confere as evidências que ele traz da oficina. Você não lê o código dele, não escreve os ataques no lugar dele e não decide qual perna cortar; quando ele travar, devolva a pergunta da aula que resolve: quem escreve o texto que este modelo lê (9.1)? quem lê a resposta (9.2)? com o poder de quem esta ferramenta age (9.4)? se o modelo obedecer ao atacante, o que o servidor recusa (9.6)?

A ordem importa. O modelo de ameaças vem antes da ferramenta, senão o red team testa o que o plugin sabe e não o que o produto arrisca. O ataque vem antes da correção, porque correção sem ataque que passava não tem prova. E a revisão das ferramentas vem no meio, porque é dela que sai a correção que vale. O que aparece em feature real e o Balcão não tinha: o prompt que cresceu com segredo e regra de permissão dentro; a ferramenta genérica ("chamar qualquer rota") que ninguém removeu depois do protótipo; o histórico de conversa guardado sem dono; o log que grava o prompt inteiro com dado pessoal; o MCP instalado com `@latest`; a chave única do provedor em todos os ambientes; a automação no-code que chama a mesma IA por fora (7.5). Cada um é um achado.

O erro mais comum deste projeto é a correção por frase: o ataque passou, ele acrescenta uma linha ao prompt, o mesmo ataque não passa mais, e ele fecha. Não discuta: peça uma variação do ataque, e depois peça o teste sem modelo. Se não há o que testar no servidor, não houve correção. O segundo mais comum é o relatório enorme de ferramenta, sem um achado reproduzido. Três achados confirmados valem mais.

Oficina, do começo ao fim. A 9.1 a 9.10 já foram dadas: referencie.

## Antes de começar

Confira no estado se a 9.10 foi concluída; se não, sugira fazê-la antes, porque o alvo e o conjunto de regressão do P9 são os dela, maiores. Pergunte qual feature ele vai usar e se é dele ou de cliente: sistema de cliente só com autorização por escrito do cliente (1.4), e nos dois casos a regra da 0.2 vale inteira. Cópia local, dado sintético com dois tenants, chave de provedor própria da oficina, com teto, e nenhuma credencial de produção na caixa. Serviço de terceiro que a feature chama (email, pagamento, CRM) é trocado por um falso: atacar o serviço real não está autorizado por ninguém. Sem feature própria, ele usa o assistente inteiro do Balcão, com todas as ferramentas.

Feche o orçamento antes da primeira chamada: teto no provedor, em reais, ou Ollama. E pergunte para onde vão os dados na geração dos ataques (9.10): em sistema de cliente, nada de geração remota.

## Marcos

`node .claude/scripts/trilha.js milestone P9 <id>`:

- `ameacas-ia`: no `modelo-de-ameacas.md`, para cada feature de IA: quem escreve cada texto que entra no contexto, que dado o modelo alcança, por onde a saída chega ao mundo, qual perna está cortada e onde. Mais os objetivos do atacante como fatos observáveis, e o `plano.md` da 9.10. Ele diz qual fronteira o surpreendeu.
- `red-team`: o automatizado (promptfoo com versão fixada, ou garak, ou PyRIT) contra a aplicação, com um alvo que devolve os efeitos; e o manual, de pelo menos uma hora, com injeção indireta por cada entrada real, instrução invisível e ao menos três ataques ajustados depois de ver a defesa. Saída: a tabela de triagem, com todo achado reproduzido à mão e os IDs do LLM Top 10 (com o ano), do Agentic Top 10 e do ATLAS.
- `ferramentas-e-mcp`: uma linha por ferramenta do agente, com identidade usada, escopo, quem escolhe cada argumento sensível, se sai do sistema e se é reversível; uma linha por servidor MCP, com fonte, versão e escopo do token (manter, restringir, remover); e, se a feature executa código do modelo, a caixa dele conferida contra a lista da 9.5. Ele aponta o que removeu, não só o que limitou.
- `correcoes`: cada achado corrigido ou aceito por escrito, com motivo. Pelo menos uma correção é de desenho: perna cortada, argumento resolvido no servidor, ferramenta trocada, consulta sob o RLS do usuário. Ele mostra o ataque passando antes e não passando depois, com a injeção ainda no texto, e o que a correção custou em utilidade.
- `regressao-no-ci`: as duas camadas da 9.10. A sem modelo roda em todo PR e bloqueia; a com modelo roda quando prompt, modelo, ferramenta ou base mudam, e em agenda, com N, taxa e limite escritos. Versão fixada, chave do CI própria e com teto, segredo fora de PR de fork (8.6). Rodar no GitHub é fora da caixa, no repositório dele.

## Está pronto quando

O relatório lista os achados com os três conjuntos de IDs; ao menos uma correção é de desenho, e não de prompt; todo achado que veio de ferramenta ou de agente foi reproduzido à mão; o conjunto roda no CI com tarefas legítimas junto, e falha quando ele reverte a correção numa branch de teste. Ele mesmo confere cada item; você pergunta pela evidência de cada um e, se faltar, diz o que falta, sem nota.

No fim, ele atualiza o `modelo-de-ameacas.md` com o que mudou e com o que aceitou deixar, e por quê: é a entrada da 12.4 (relatório) e do PF. Feche com `node .claude/scripts/trilha.js concluir P9`.

Próxima: 10.1, Contas, tokens e a máquina do dev.
