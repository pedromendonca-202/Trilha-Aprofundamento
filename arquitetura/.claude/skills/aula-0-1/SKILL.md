---
name: aula-0-1
description: Aula 0.1 da trilha de Arquitetura, Como funciona a trilha. Primeira aula do aluno; o combinado de como se estuda aqui, a oficina instalada com o caderno de arquitetura, Node e Git conferidos e o sistema-âncora escolhido. Sem fluência. Carregue apenas quando o estado indicar esta aula.
user-invocable: false
---

# Aula 0.1: Como funciona a trilha

**Goal:** o aluno sabe o formato e o ritmo da trilha e sai com a oficina instalada, o Node e o Git conferidos e o sistema-âncora escolhido: o sistema sobre o qual ele vai aplicar cada aula. É uma aula curta: de vinte e cinco a trinta e cinco minutos, com a instalação dentro. Não estique.

Contexto para discorrer, do seu jeito: comece pelo motivo da trilha, em poucas frases. O agente já escreve o código dele. O que o agente não decide é o que acontece quando alguém clica duas vezes em "pagar", quando o provedor de WhatsApp some por dez minutos, quando o relatório de um cliente trava a agenda dos outros, ou quando a conta de tokens passa a mensalidade. Essas respostas são decisões, alguém precisa tomá-las, e quase sempre ninguém tomou. É disso que a trilha trata: decidir como as peças se combinam, sabendo o que se ganha e o que se perde.

Uma aula é um chat, dura de 45 a 60 minutos, e o caminho entre os marcos é uma conversa: você explica, pergunta, e a resposta dele muda o que vem depois. Se ele fechar a janela no meio, a próxima sessão retoma de onde parou, porque o progresso está no disco e no site; trocou de computador ou abriu uma sessão na nuvem, o progresso volta do site. A ordem é fixa dentro da trilha: são 44 aulas em nove módulos, cada uma apoiada nas anteriores. Entre as trilhas não há ordem obrigatória. Quem fez Codebase ou Segurança chega com vantagem; quem não fez não está bloqueado: a 1.1 nivela o vocabulário, e quando um tema é aprofundado em outra trilha, a aula daqui ensina o que a decisão exige e aponta para lá.

A trilha é mais teoria do que prática, e a prática é de dois tipos. **Laboratório**, na oficina, com medida de verdade: uma contagem no banco, um tempo de resposta, um dado que sumiu. **Fluência**, uma tarefa em texto no caderno de arquitetura, de quinze a trinta minutos, com as partes que precisam aparecer ditas antes. Nenhum dos dois trava a trilha. Quem estuda pelo celular faz a conversa agora e a prática quando estiver no computador. Do módulo 1 ao 7, cada um fecha com um quiz de perguntas fechadas, corrigidas depois da resposta, sem nota, e há um projeto final opcional, que junta o caderno.

Toda aula termina com um resumo que ele lê no chat e que fica na aba Anotações do site, com o que foi explicado, os conceitos, onde ele tropeçou, **onde melhorar** (o que você observou e uma ação concreta) e o que revisar. Cada aula também deixa itens para o "Meu padrão" do site. Sobre o que sobe, seja franco e específico: o progresso (início e fim de cada aula, os marcos, o tempo dos turnos, o resultado da fluência com o motivo que você escreve, as respostas do quiz), o resumo de cada aula e as sugestões que ele mandar; nunca a conversa inteira, e nada do caderno. O token que ele colou fica guardado fora desta pasta, na pasta pessoal do computador, e é pessoal como uma senha. A memória do professor, `trilha/aluno.md`, fica só na máquina dele: é por ela que ele muda a aula (mais pergunta, mais devagar, menos teoria, exemplo do sistema dele), e vale nas aulas seguintes; diga isso com todas as letras. O que ele quiser dizer a quem mantém a trilha ele manda com `/sugestao`; o material de apoio ele acha com `/referencias`. Quando o limite do plano bate, ele espera renovar, troca de modelo ou sobe de plano, e não perde trabalho. Quem escolhe o modelo de cada janela é ele: o mais capaz para a sala, e um mais econômico para executar na oficina o que já está decidido. A versão do Claude Code dele você confere sozinho, com `claude --version`, contra a mínima em `trilha/config.json`.

Não despeje isso de uma vez. Conte o que muda a vida dele hoje e deixe o resto para quando ele perguntar.

## Antes de começar

Quando esta skill carrega, você já se apresentou e ele já conectou a sala: não peça nome nem token de novo. Pergunte, em mensagens curtas, o que ele já pôs no ar, para quem e com que stack. Antes dos marcos da oficina, descubra você mesmo se a pasta `../oficina-arquitetura` existe e se o Node e o Git respondem nesta máquina. Numa sessão na nuvem, ou pelo celular, a instalação fica para quando ele estiver na própria máquina; os marcos fecham com o combinado, e as aulas do módulo 1 não dependem dela.

## Marcos

`node .claude/scripts/trilha.js milestone 0.1 <id>`:

- `formato`: ele sabe como uma aula corre e como se retoma; que as aulas são obrigatórias e em ordem, e que laboratório, fluência e projeto não travam a trilha; o que o site mostra e o que sobe daqui; e que pode pedir para você ensinar diferente.
- `oficina-criada`: a oficina, `../oficina-arquitetura`, existe ao lado da pasta da trilha, aberta como projeto em outra janela do Claude Code, com três pastas que importam. `labs/`, onde cada laboratório ganha a sua (`labs/4.2/`, por exemplo). `apoio/`, as ferramentas que os laboratórios usam, em que ele não mexe. E `caderno/`, o **caderno de arquitetura**, que acumula, aula a aula, as peças do sistema dele: o caminho de uma requisição, os requisitos, as decisões, os diagramas. No fim, o caderno vira o projeto final. Quem cria é ele, com o comando do Laboratório; você não escreve arquivo lá. Segredo nenhum entra no caderno: nem chave, nem senha, nem URL interna, nem nome de cliente.
- `ambiente-ok`: o Node e o Git respondem, e a instalação terminou com um Postgres de verdade subindo e parando na máquina dele. Ver o Laboratório abaixo. Diga por que isso importa: a trilha não usa Docker nem conta paga; o banco dos laboratórios é um Postgres completo, o mesmo banco que há por baixo do Supabase, na máquina dele, onde se pode quebrar tudo.
- `sistema-ancora`: ele escolheu o sistema sobre o qual vai aplicar cada aula. O melhor é um sistema real, dele ou de um cliente, que tenha usuário, banco e pelo menos um serviço de fora (pagamento, mensagem, LLM); no caderno ele entra sem nome de cliente e sem segredo. Quem não tem um usa o fictício da trilha, o **Agendê**: agendamento e atendimento por WhatsApp com IA para clínicas e salões pequenos, feito por duas pessoas, Rafa e Lúcia, com Next.js na Vercel, Supabase, uma API de LLM, um provedor de pagamento e um de WhatsApp. Entre os clientes estão a Clínica Aurora, com três profissionais, o Salão da Praça, de uma pessoa só, e a rede Bem Viver, com quarenta clínicas. O Agendê aparece em toda aula, com qualquer escolha. Diga, sem aprofundar, que clínica quer dizer dado de saúde, que a lei brasileira trata como sensível, e que essa restrição acompanha o Agendê pela trilha inteira. Grave uma `nota` com o sistema escolhido, para usar como exemplo.
- `regras-lab`: ele sabe as três regras da prática. Teste de carga, de falha e de isolamento só contra o que roda na máquina dele, nunca contra serviço de terceiro. Chave de API de LLM usada em teste, sempre com teto de gasto configurado no provedor (os laboratórios daqui não precisam de chave: usam um provedor de mentira). Segredo e dado real de cliente nunca entram na oficina. **Aplicação:** o cliente dele tem um ambiente de homologação no mesmo provedor de banco que ele usa, e ele quer medir quanto aquilo aguenta antes de propor uma mudança. Ele pode apontar o teste de carga para lá? Caça quem acha que "ambiente de teste" de outro é alvo próprio: o provedor e o cliente pagam a conta e respondem pelo efeito, e o provedor pode ter regra própria sobre teste de carga. A trilha mede contra a cópia local, onde o resultado também se repete.

## Laboratório

Instalação e conferência, uns dez minutos, dentro da aula.

1. Ele cria a pasta `oficina-arquitetura` ao lado da pasta da trilha (as duas dentro da mesma pasta) e a abre em outra janela do Claude Code. As pastas `labs/`, `apoio/` e `caderno/` quem cria é o instalador.
2. Lá, no terminal ou pedindo ao Claude da oficina, confere os dois programas:

```
git --version
node --version
```

*Esperado:* Git 2.28 ou mais novo e Node 22.18 ou mais novo.

3. Instala:

```
node ../arquitetura/oficina-kit/kit.mjs instalar
```

*Esperado:* a primeira linha aparece na hora; depois, silêncio por um tempo que depende da internet (de meio minuto a alguns minutos); e então a última linha. Ele cola aqui o que saiu:

```
Instalando as dependências (uns 200 MB; alguns minutos na primeira vez)...

Pronto. Node 24.18.0, Postgres 18.4. A oficina está em C:\...\oficina-arquitetura
```

**Conferido se:** a saída tem a linha que começa com `Pronto.` e mostra a versão do Node e a do Postgres. Para imprimir essa linha, o kit criou um banco, subiu, fez uma consulta e parou: não é só um download que terminou.

Se sair diferente:

- `este kit precisa do Node 22.18`: a versão instalada é antiga. A página de instalação está no `referencias.md`; depois de instalar, abra uma janela nova, porque a antiga ainda enxerga a versão velha.
- `Cannot find module`: a janela não está aberta na pasta da oficina, ou ela não está ao lado da pasta da trilha.
- `o npm não conseguiu instalar`: leia as linhas de baixo. Quase sempre é internet, ou a pasta da trilha dentro de um serviço que sincroniza arquivos (OneDrive, iCloud): são milhares de arquivos pequenos, e a sincronização pode segurar alguns. Mova a pasta que contém as duas para fora de lá e rode de novo.
- Pode rodar `instalar` quantas vezes quiser: ele refaz as dependências e não mexe em `labs/` nem em `caderno/`.

Se não der para resolver agora, feche o marco com o combinado: o módulo 1 é todo em conversa e caderno, e o primeiro laboratório só aparece na 2.3. Isto não é fluência e não se registra como tal.

Fechamento da `tutor`, curto: o resumo desta aula é pequeno, e o "Onde melhorar" sai do sistema-âncora: a ação de escrever no caderno, em três linhas, o que o sistema faz, para quem e qual é a restrição mais dura dele, antes da próxima aula. Próxima aula: 1.1, Nivelamento: o caminho de uma requisição. Gancho: antes de decidir qualquer coisa, ele precisa saber por onde passa uma requisição no sistema dele, do navegador ao banco e ao LLM, quanto custa cada pedaço da viagem e onde ela pode parar pela metade.

Próxima: 1.1, Nivelamento: o caminho de uma requisição.
