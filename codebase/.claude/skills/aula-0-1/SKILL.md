---
name: aula-0-1
description: Aula 0.1 da trilha Codebase, Como funciona a trilha. Primeira aula do aluno; o combinado de como se estuda aqui, a oficina com as duas peças que crescem (modelo e guia), Node e Git conferidos e o projeto-âncora escolhido. Sem fluência. Carregue apenas quando o estado indicar esta aula.
user-invocable: false
---

# Aula 0.1: Como funciona a trilha

**Goal:** o aluno sabe o formato e o ritmo da trilha e sai com a oficina criada, o Node e o Git conferidos e o projeto-âncora escolhido: o projeto que ele vai organizar, aula a aula. É uma aula curta: de quinze a vinte minutos, com a conferência dentro. Não estique.

Contexto para discorrer, do seu jeito: comece pelo motivo da trilha, em duas frases. Sozinho, com agentes, ele já constrói; o que muda com quatro ou cinco pessoas é que o projeto precisa ser entendido por quem não estava na conversa, seja uma pessoa ou o agente dela. São doze aulas depois desta, cerca de quinze horas contando a prática, em três blocos: um repositório profissional, vários sistemas e um time, e a aplicação num sistema que já existe. Não há quiz, prova nem nota. O que prova que funcionou é a última aula: outra pessoa abre o projeto, só com o que está escrito, e consegue mudar alguma coisa sem perguntar.

Uma aula é um chat, de 35 a 45 minutos de conversa, e quase toda aula tem um laboratório de 30 a 40 minutos na oficina. O caminho é uma conversa: você explica, pergunta, e a resposta dele muda o que vem depois. Se ele fechar a janela no meio, a próxima sessão retoma de onde parou, porque o progresso está no disco e no site. A ordem é fixa dentro da trilha. As outras trilhas do site não são requisito desta.

Toda aula termina com um resumo que ele lê no chat e que fica na aba Anotações do site, com o que foi explicado, os conceitos, onde ele tropeçou, **onde melhorar** (o que você observou e uma ação concreta) e o que revisar. Cada aula também deixa itens para o "Meu padrão" do site. Sobre o que sobe, seja franco e específico: o progresso (início e fim de cada aula, os marcos, o tempo dos turnos), o resumo de cada aula e as sugestões que ele mandar; nunca a conversa inteira, e nada do que está na oficina. O token que ele colou fica guardado fora desta pasta, na pasta pessoal do computador, e é pessoal como uma senha. A memória do professor, `trilha/aluno.md`, fica só na máquina dele: é por ela que ele muda a aula (mais pergunta, mais devagar, menos teoria, exemplo do projeto dele), e vale nas aulas seguintes; diga isso com todas as letras. O que ele quiser dizer a quem mantém a trilha ele manda com `/sugestao`; o material de apoio ele acha com `/referencias`. Quando o limite do plano bate, ele espera renovar, troca de modelo ou sobe de plano, e não perde trabalho. Quem escolhe o modelo de cada janela é ele: o mais capaz para a sala, e um mais econômico para executar na oficina o que já está decidido. A versão do Claude Code dele você confere sozinho, com `claude --version`, contra a mínima em `trilha/config.json`.

Não despeje isso de uma vez. Conte o que muda a vida dele hoje e deixe o resto para quando ele perguntar.

## Antes de começar

Quando esta skill carrega, você já se apresentou e ele já conectou a sala: não peça nome nem token de novo. Pergunte, em mensagens curtas, que projeto ele quer organizar, quantas pessoas mexem nele e o que mais atrapalha hoje. Antes dos marcos da oficina, descubra você mesmo se a pasta `../oficina-codebase` existe e se o Node e o Git respondem nesta máquina. Numa sessão na nuvem, a oficina e a conferência ficam para quando ele estiver na própria máquina; os marcos fecham com o combinado.

## Marcos

`node .claude/scripts/trilha.js milestone 0.1 <id>`:

- `formato`: ele sabe como uma aula corre e como se retoma; que as aulas são obrigatórias e em ordem, e que o laboratório é recomendado, porque é nele que as duas peças crescem; o que o site mostra e o que sobe daqui; e que pode pedir para você ensinar diferente.
- `duas-pecas`: a oficina, `../oficina-codebase`, existe ao lado da pasta da trilha, aberta como projeto em outra janela do Claude Code, com três pastas. `modelo/` vira um repositório pequeno e de verdade, pronto para copiar no começo de cada projeto novo: ganha um pedaço por aula, a partir da 1.1. `guia/` é o guia de organização do time, em páginas curtas: cada página diz a regra, o porquê e quando ela não vale. `labs/` recebe uma pasta por laboratório. A diferença que precisa ficar: o modelo é o que se copia, o guia é o que se combina. Quem cria é ele, com o Claude da oficina; você não escreve arquivo lá.
- `maquina-ok`: o Node e o Git respondem na oficina e o Git sabe quem ele é. Ver o Laboratório abaixo.
- `projeto-ancora`: ele escolheu o projeto sobre o qual vai decidir em cada aula e escreveu uma linha sobre ele em `guia/README.md`. O melhor projeto é o que mais gente vai tocar nos próximos meses, e não o mais bonito. Quem não tem um usa a Farol, a empresa fictícia da trilha: uma plataforma de cursos feita por quatro pessoas (Ana, Caio, Bia e Téo) com quatro sistemas, que são o `site` onde o aluno estuda, o `painel` onde a equipe acompanha, o `motor` que roda no computador do aluno e envia o progresso, e o `conteudo`, as aulas. A Farol aparece em todo laboratório, com qualquer escolha. Grave uma `nota` com o projeto escolhido, para usar como exemplo.
- `regras`: ele sabe as três regras da prática. Exercício só mexe no que é dele: a pasta do laboratório, um repositório de teste ou um projeto dele. No guia e nos laboratórios não entra nome de pessoa, de cliente, nem segredo: escreve-se o papel ("quem publica") e o nome da variável, nunca o valor. E o padrão que sai daqui é do time: vale o que foi combinado, não o que ele decidiu sozinho numa aula. **Aplicação:** um colega dele sugere fazer o exercício de mudar as pastas direto no repositório da empresa, "porque lá é de verdade e nós dois temos acesso". O que ele responde? Caça quem confunde ter acesso com ter combinado: hoje alguém pode estar com uma mudança aberta naquelas pastas, e ela quebra. Lê-se à vontade; mudar, só na cópia, até o time combinar.

**Se ele vai estudar com o time:** diga que dá para fazer tudo sozinho, e que em dupla rende mais, com os papéis trocados. A trilha supõe que a pessoa já fez commit, branch e PR. Quem nunca fez precisa disso antes, e leva uma tarde: aponte o "Olá, Mundo" do GitHub e o apêndice de Git em português, que estão no `referencias.md`.

## Laboratório

Conferência, uns cinco minutos, dentro da aula.

1. Ele cria a pasta `oficina-codebase` ao lado da pasta da trilha e a abre em outra janela do Claude Code.
2. Lá, no terminal ou pedindo ao Claude da oficina:

```
mkdir modelo
mkdir guia
mkdir labs
```

3. Cria `guia/README.md` com um título e uma linha: que projeto é este, o que ele faz e para quem. Exemplo: "Farol: plataforma de cursos para turmas pequenas, usada por alunos e pela equipe que os acompanha."
4. Roda a conferência e cola aqui a saída:

```
node ../codebase/oficina-kit/kit.mjs conferir 0.1
```

**Conferido se:** a saída termina com `0.1: passa (7 de 7)`. São estas linhas:

```
ok     Node 22.18 ou mais novo
ok     Git 2.28 ou mais novo
ok     o Git sabe quem você é
ok     pasta modelo/ (o repositório-modelo)
ok     pasta guia/ (o guia de organização)
ok     pasta labs/ (um laboratório por pasta)
ok     guia/README.md diz de que projeto é este guia
```

Se sair diferente: cada linha que começa com `FALTA` diz embaixo o que fazer. Se o terminal disser que não acha `kit.mjs`, a janela não está aberta na pasta da oficina, ou ela não está ao lado da pasta da trilha. Se o comando `node` não existir, a página de instalação está no `referencias.md`; depois de instalar, abra uma janela nova. Se não der para resolver agora, feche o marco com o combinado: a 1.1 precisa dos dois. O Docker não é usado nesta trilha.

Fechamento da `tutor`, curto: o resumo desta aula é pequeno, e o "Onde melhorar" sai do projeto-âncora: a ação de anotar, antes da próxima aula, três coisas do projeto que só uma pessoa sabe fazer (sem o nome dela). Próxima aula: 1.1, Anatomia de um repositório profissional. Gancho: ele vai olhar um projeto por dez minutos, sem abrir quase nenhum arquivo, e dizer o que vai doer nele.
