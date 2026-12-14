---
name: aula-0-1
description: Aula 0.1 da trilha de Arquitetura, Como funciona a trilha. Primeira aula do aluno; o combinado de como se estuda aqui, a oficina com o caderno de arquitetura, o Docker conferido e o sistema-âncora escolhido. Sem fluência. Carregue apenas quando o estado indicar esta aula.
user-invocable: false
---

# Aula 0.1: Como funciona a trilha

**Goal:** o aluno sabe o formato e o ritmo da trilha e sai com a oficina criada, o Docker conferido e o sistema-âncora escolhido: o sistema sobre o qual ele vai aplicar cada aula. É uma aula curta: de trinta a quarenta minutos, com a conferência dentro. Não estique.

Contexto para discorrer, do seu jeito: uma aula é um chat, dura de 45 a 60 minutos, e o caminho entre os marcos é uma conversa: você explica, pergunta, e a resposta dele muda o que vem depois. Se ele fechar a janela no meio, a próxima sessão retoma de onde parou, porque o progresso está no disco e no site; trocou de computador ou abriu uma sessão na nuvem, o progresso volta do site. A ordem é rígida dentro da trilha. Entre as trilhas não há ordem obrigatória, mas esta recomenda ter feito antes os fundamentos de Infraestrutura e de Segurança, porque aqui se decide como combinar peças que lá se aprendem a operar e a atacar; quem não fez não está bloqueado: a 1.1 é uma aula de nivelamento, e quando um tema é aprofundado na outra trilha, a aula daqui trata a decisão e aponta para lá. A trilha é mais teoria do que prática, e a prática é de dois tipos: laboratório na oficina, com evidência medida (a saída de um teste de carga, uma contagem no banco, um trace), ou fluência no caderno de arquitetura. Os dois são opcionais, a não ser quando a aula diz que a fluência fecha a aula. Cada módulo fecha com um quiz de perguntas fechadas, corrigidas depois da resposta, sem nota, e há um projeto final opcional, que junta o caderno. Toda aula termina com um resumo que ele lê no chat e que fica na aba Anotações do site, com o que foi explicado, os conceitos, onde ele tropeçou, **onde melhorar** (o que você observou e uma ação concreta) e o que revisar; cada aula também deixa itens de checklist para o "Meu padrão" do site. Sobre o que sobe, seja franco e específico: o progresso (início e fim de cada aula, os marcos, o tempo dos turnos, o resultado da fluência com o motivo que você escreve, as respostas do quiz), o resumo de cada aula e as sugestões que ele mandar; nunca a conversa inteira, e nada do caderno. O token que ele colou fica guardado fora desta pasta, na pasta pessoal do computador, e é pessoal como uma senha. A memória do professor, `trilha/aluno.md`, fica só na máquina dele: é por ela que ele muda a aula (mais pergunta, mais devagar, menos teoria, exemplo do sistema dele), e vale nas aulas seguintes; diga isso com todas as letras. O que ele quiser dizer a quem mantém a trilha ele manda com `/sugestao`; o material de apoio ele acha com `/referencias`. Quando o limite do plano bate, ele espera renovar, troca de modelo ou sobe de plano, e nunca perde trabalho; quem escolhe o modelo de cada janela é ele, e a recomendação é o mais capaz para a sala e um mais econômico para executar na oficina o que já está decidido. A versão do Claude Code dele você confere sozinho, com `claude --version`, contra a mínima em `trilha/config.json`.

## Antes de começar

Quando esta skill carrega, você já se apresentou e ele já conectou a sala: não peça nome nem token de novo. Pergunte, em mensagens curtas, o que ele já pôs no ar, para quem e com que stack. Antes dos marcos da oficina, descubra você mesmo se a pasta `../oficina-arquitetura` existe e se o Docker e o Node respondem nesta máquina. Numa sessão na nuvem, a oficina e a conferência ficam para quando ele estiver na própria máquina; os marcos fecham com o combinado.

## Marcos

`node .claude/scripts/trilha.js milestone 0.1 <id>`:

- `formato`: ele sabe como uma aula corre, como se retoma, a ordem e a recomendação sobre as outras trilhas, o que é obrigatório (as aulas, na ordem) e o que é opcional (laboratório, fluência quando a aula não diz o contrário, projeto), o que o site mostra e o que sobe daqui, e que pode pedir para você ensinar diferente.
- `oficina-criada`: a oficina, `../oficina-arquitetura`, existe ao lado da pasta da trilha, aberta como projeto em outra janela do Claude Code, com duas pastas dentro: `labs/`, onde cada laboratório ganha a sua (`labs/2.3/`, por exemplo), e `caderno/`, o caderno de arquitetura. Quem cria é ele, com o Claude da oficina; você não escreve arquivo lá. O caderno acumula, aula a aula, as peças de arquitetura do sistema-âncora (requisitos, decisões registradas, diagramas), e no fim vira o projeto final. Segredo nenhum entra no caderno: nem chave, nem senha, nem URL interna.
- `docker-ok`: o Docker e o Node respondem na oficina. Ver o Laboratório abaixo.
- `sistema-ancora`: ele escolheu o sistema sobre o qual vai aplicar cada aula: um sistema real dele, ou de um cliente, anonimizado e sem segredo nenhum no caderno; quem não tem um usa o fictício da trilha, o Agendê, um SaaS multi-tenant de agendamento e atendimento por WhatsApp com IA para clínicas e salões pequenos. Diga, sem aprofundar, que clínica quer dizer dado pessoal sensível de saúde, e que essa restrição acompanha o Agendê pela trilha inteira. Grave uma `nota` com o sistema escolhido, para usar como exemplo.
- `regras-lab`: ele sabe as regras dos laboratórios: teste de carga, de falha e de isolamento só contra alvo local ou dele, nunca contra serviço de terceiro; chave de API de LLM usada em teste sempre com teto de gasto configurado no provedor; segredo nunca no caderno. **Aplicação**: o cliente dele tem um ambiente de homologação no mesmo provedor de banco que ele usa, e ele quer medir quanto aquilo aguenta antes de propor uma mudança. Ele pode apontar o teste de carga para lá? Caça quem acha que "ambiente de teste" de outro é alvo próprio: o provedor e o cliente pagam a conta e respondem pelo efeito, e a trilha mede contra a cópia local, onde o resultado também é reproduzível.

## Laboratório

Conferência, uns dez minutos, dentro da aula. Na oficina, ele roda e cola aqui a saída de:

1. `docker run --rm hello-world`.
2. `docker compose version` (o Compose precisa ser a versão 2, o subcomando `docker compose`, sem hífen).
3. `node -v` (22 ou mais novo).

**Conferido se:** o `hello-world` imprime a mensagem de que a instalação funciona, o Compose é v2 e o Node é 22 ou mais novo. Se algo falhar, diga o que a saída mostra, aponte a página de instalação do `referencias.md` e feche o marco com o combinado: o primeiro laboratório cobra a conferência de novo. Isto não é fluência e não se registra como tal.

Fechamento da `tutor`, curto: o resumo desta aula é pequeno, e o "Onde melhorar" sai do sistema-âncora: a ação de escrever no caderno, em três linhas, o que o sistema faz, para quem e qual é a restrição mais dura dele, antes da próxima aula. Próxima aula: 1.1, Nivelamento: o caminho de uma requisição. Gancho: antes de decidir qualquer coisa, ele precisa saber por onde passa uma requisição no sistema dele, do navegador ao banco e ao LLM, e onde ela pode falhar pela metade.
