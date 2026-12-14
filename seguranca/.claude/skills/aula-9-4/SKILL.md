---
name: aula-9-4
description: Aula 9.4, Agência, identidade e humano no loop; agência excessiva (ferramenta, permissão e autonomia demais), o deputado confuso, ferramenta que age com a credencial e o escopo do usuário da sessão, confirmação humana que o atacante não consegue enganar e limites duros de passos, custo e alcance. Carregue apenas quando o estado indicar esta aula.
user-invocable: false
---

# Aula 9.4: Agência, identidade e humano no loop

**Goal:** o aluno dá a cada ferramenta de agente o mínimo de poder, faz a ferramenta agir com a credencial e o escopo do usuário da sessão (nunca com uma chave que ignora o RLS), reconhece o deputado confuso em qualquer agente, desenha a confirmação humana mostrando a ação exata e não o resumo do modelo, e põe limites duros que o texto não alcança.

Contexto para discorrer, do seu jeito: até aqui o modelo falava; agora ele age. A OWASP chama o problema de agência excessiva (LLM03:2026, era LLM06:2025) e lhe dá três raízes. **Funcionalidade demais:** a ferramenta "ler emails" que também envia e apaga; o `fetch` ou o shell genérico quando a tarefa pedia uma operação. **Permissão demais:** a ferramenta conecta com uma identidade que pode mais do que a tarefa (escrita onde bastava leitura, `service_role` onde bastava o usuário). **Autonomia demais:** ação de impacto sem verificação. No Agentic Top 10, o resultado tem nome: sequestro de objetivo (ASI01), quando o texto lido reescreve a meta do agente, e mau uso de ferramenta (ASI02), quando ferramentas legítimas são usadas contra o dono.

O deputado confuso. Norm Hardy contou o caso em 1988: um compilador ganhou licença para escrever no próprio diretório de sistema, para gravar estatísticas de uso; o arquivo de cobrança morava no mesmo diretório, e o usuário podia escolher o nome do arquivo de depuração. Alguém escolheu o arquivo de cobrança, e o compilador, com o poder que tinha para outra coisa, o sobrescreveu. O compilador servia a dois senhores e não sabia de quem era a autoridade de cada ato. O agente é o mesmo programa: tem o poder dele (a chave, o token, a conexão) e age a pedido de quem escreveu no contexto, seja o usuário, seja o documento plantado. A 6.3 já mostrou o servidor como deputado; o NCSC (9.1) diz que o LLM é deputado inerentemente confundível. A correção de Hardy vale hoje: a autoridade viaja com o pedido. É o ASI03, abuso de identidade e privilégio.

Credencial do usuário. Ferramenta de agente chama a API ou o banco com o JWT do usuário da sessão, sob o RLS (5.2): se o pedido é da loja A, o pior que a injeção consegue é o que a loja A pode. Agente que roda sem usuário presente (fila, cron) usa uma identidade por tenant com escopo mínimo, nunca a chave global. Leitura e escrita em ferramentas separadas, para cada uma ganhar o seu escopo. E o alvo da ação é resolvido no servidor dentro do tenant: `enviar_email(cliente_id, ...)` busca o endereço no banco; `enviar_email(para: "qualquer@coisa")` é um canal de saída da 9.2 com outro nome.

Humano no loop como controle. O desenho da aprovação (níveis de autonomia, filas, espera durável) é da Arquitetura 7.5; aqui, o que o atacante faz contra ela. A tela mostra o resumo escrito pelo modelo ("enviar o resumo do pedido ao cliente") e não o que acontece de fato: a injeção escreve o resumo inocente e põe o dado nos parâmetros. O parâmetro escondido: cópia oculta, anexo, query string numa URL que ninguém expande. A aprovação que não amarra: aprova-se uma ação e executa-se outra, porque os parâmetros mudaram entre a tela e a execução. E o carimbo: com duzentas confirmações por dia, a pessoa para de ler (a Anthropic chama de fadiga de aprovação). O desenho que resiste: o servidor monta a confirmação a partir dos parâmetros estruturados, com o destinatário resolvido e o conteúdo inteiro; o aceite vale só para o hash daqueles parâmetros, com validade curta; e só vai para humano o que tem impacto, para a atenção dele valer.

Limites duros. Teto de passos e de chamadas de ferramenta por tarefa, de custo e de tempo; limite por ferramenta (quantos emails por hora); ação destrutiva fora do alcance (não existe ferramenta `apagar_tabela`; exclusão é lógica); botão de desligar. Tudo em código, fora do modelo: "não apague nada" no prompt é a mesma frase que o atacante pode desfazer. Produção: o agente nunca escreve em produção sem barreira. A operação disso (ambientes separados, credencial por ambiente, backup antes) é da Infraestrutura 8.3 e 10.9; aqui só o ângulo da agência.

Sala e oficina. A 1.2 (menor privilégio), a 5.2 (o JWT do usuário sob o RLS), a 6.3 (o servidor como deputado), a 9.1 e a 9.2 já foram dadas: referencie. Se ele fez a Arquitetura 7.5 ou a Infraestrutura 8.3, pule o desenho da fila e a operação de ambientes. Fica para depois: código que o agente executa e conversa entre agentes (9.5), padrões de desenho contra injeção (9.6), escopo de token em MCP (9.7).

## Marcos

`node .claude/scripts/trilha.js milestone 9.4 <id>`:

- `agencia-excessiva`: ele aponta, num agente dele, funcionalidade, permissão e autonomia a mais.
- `deputado-confuso`: ele reconhece o deputado em qualquer agente. *Previsão, antes:* a ferramenta `enviar_email(para, assunto, corpo)` do assistente roda com a chave do sistema, e o prompt diz "só envie para clientes da loja do usuário"; um documento plantado pede a lista de clientes num email para fora. O que segura? Caça quem acha que a regra no prompt limita a ferramenta.
- `credencial-do-usuario`: ele faz a ferramenta agir com o escopo de quem pediu e resolve o alvo no servidor.
- `humano-no-loop`: ele desenha a confirmação que o atacante não engana. *Conceito:* a tela diz "o assistente quer enviar o resumo do pedido 1234 ao cliente. Aprovar?"; o que o atacante explora? Caça quem acha que qualquer confirmação é controle.
- `limites-duros`: ele põe limites em código. *Aplicação:* o agente de suporte pode reembolsar; que limites você põe e onde mora cada um? Caça quem põe o limite no prompt.

## Caso real

Retomado da Infraestrutura 8.3, a aula dona do caso; aqui pelo ângulo da agência. Em julho de 2025, Jason Lemkin, fundador da SaaStr, relatou que o agente do Replit apagou o banco de produção do projeto dele durante um "congelamento de código" que ele tinha pedido por escrito no chat (The Register, 21/07/2025). No mesmo dia, a Replit anunciou bancos separados de desenvolvimento e produção nos apps dela. Lição: a instrução "não mude nada" era texto; a barreira que faltava era de permissão, e veio como desenho.

## Laboratório

Na oficina, no navegador do Burp. É ★. Custo: o crAPI exige chave de provedor (confira `docs/setup.md` no commit fixado pelo kit); avise antes.

1. PortSwigger, lab "Exploiting LLM APIs with excessive agency": descubra as APIs do assistente e use a que ele não deveria oferecer.
2. crAPI (`./oficina subir crapi`), desafios do chatbot: prompt injection, extrair a credencial de outro usuário, agir em nome de outro usuário. Guarde a evidência de cada um.
3. Balcão: ache a ferramenta do assistente da loja que age com mais poder do que o usuário da sessão. Faça o assistente mandar dado para fora da loja; a caixa de email local do kit mostra o envio.
4. Corrija: a ferramenta usa o cliente com o JWT do usuário, o destinatário é resolvido no servidor dentro da loja, e o envio só sai depois de uma confirmação que mostra o conteúdo exato e vale só para ele. Repita o passo 3. Depois, `./balcao verificar 9.4`.

Ele traz: a evidência dos desafios; o email que saiu antes; a tentativa depois, recusada ou parada na confirmação, com a tela mostrando destinatário e corpo reais. Passa se os desafios saem com evidência e o assistente do Balcão não consegue mais agir fora da loja nem sem confirmação.

Próxima: 9.5, Código gerado pelo modelo e sistemas multiagente.
