---
name: aula-5-7
description: Aula 5.7, Recuperar: backup, desastre e dependências. O aluno escolhe uma estratégia de recuperação pelo que o cliente aceita perder e pagar, sabe o que o provedor dele restaura e o que não, devolve os dados de um cliente só sem tocar nos outros e escreve o que o sistema mostra quando cada dependência cai. Carregue apenas quando o estado indicar esta aula.
user-invocable: false
---

# Aula 5.7: Recuperar: backup, desastre e dependências

**Goal:** o aluno diz, para o sistema dele, quanto dado perde e quanto tempo fica parado em três situações diferentes: a máquina morreu, alguém apagou dados, um fornecedor caiu. Sabe qual cópia serve para cada uma, consegue trazer de volta um cliente só e tem isso escrito numa decisão, com a data do próximo ensaio.

Contexto para discorrer, do seu jeito: quarta-feira, onze da manhã. Rafa roda um script para limpar pacientes de teste. O filtro estava errado, e o script apagou os pacientes da Clínica Aurora, com os agendamentos junto. O telefone toca às onze e dez.

Rafa respira: há backup. O plano pago do Supabase faz um por dia. Abre o painel, acha o botão de restaurar e lê o aviso: o projeto **inteiro** volta para as três da madrugada. A manhã da Aurora voltaria. A manhã das outras 60 clínicas, que não têm nada com isso, sumiria. E a Aurora não parou: continua marcando gente agora, enquanto ele lê.

É o acidente mais comum que existe, e o plano "temos backup" não responde a ele. A Segurança, na 13.3, tratou do backup contra quem quer destruí-lo: outra conta, cópia que não se apaga, ensaio. Aqui a pergunta é de desenho: que tipo de perda cada cópia cobre, quanto custa cada estratégia, e o que acontece quando quem cai não é você.

## Antes de começar

- **RPO e RTO** (1.3): quanto dado se aceita perder, em tempo; e em quanto tempo o serviço precisa voltar.
- **Réplica** (4.3): uma segunda cópia do banco que repete tudo o que o primeiro faz, com um pequeno atraso.
- **WAL** (4.3): o diário em que o Postgres anota cada mudança, em ordem, antes de mexer nas tabelas. Hoje ele vira ferramenta de volta no tempo.
- **Modo degradado** (5.1): o sistema continua, com menos coisa, quando um pedaço some.

## Como explicar

### estrategias-de-dr

**Comece por:** "a região inteira onde o seu banco mora sumiu. O que você faz na primeira hora?". Depois de ouvir: "e quanto você pagaria, por mês, para essa hora ser um minuto?".

**A ideia:** o plano para o dia em que o lugar inteiro some tem nome, **recuperação de desastre** (DR). Há quatro estratégias clássicas. O que muda entre elas é **quanta coisa já está ligada** no segundo lugar antes do desastre.

**Mostre:**

| Estratégia | O que existe do outro lado, num dia comum | Voltar leva | Custo por mês |
|---|---|---|---|
| Backup e restauração | só as cópias dos dados | horas: criar tudo e restaurar | quase nada |
| Luz piloto (*pilot light*) | o banco, recebendo dados; o resto desligado | dezenas de minutos: ligar e apontar | um banco a mais |
| Espera morna (*warm standby*) | tudo ligado, em tamanho pequeno | minutos: crescer e apontar | parte de um sistema |
| Ativo nos dois lugares | tudo ligado, atendendo gente | quase zero | dois sistemas, e a dificuldade da 4.3 |

Os tempos são ordem de grandeza. O seu só existe depois de medido.

Para um time pequeno, a primeira linha é quase sempre a escolha certa, com uma condição: **ensaiada**. Uma espera morna custa dinheiro e atenção todo mês, e em um ano o segundo lugar já está diferente do primeiro. Três horas parado, uma vez em cinco anos, com um aviso honesto, sai mais barato para a maioria dos negócios. Um hospital faria outra conta.

E quem manda na escolha são os dois números. Se o cliente aceita perder no máximo cinco minutos, backup diário não serve, mesmo com três regiões. Se aceita um dia, tudo além da primeira linha é gasto.

**Onde confunde:** começar pela estratégia ("quero multirregião") e depois procurar o motivo. Pergunte antes: quantas horas parado custam quanto? Muita gente descobre que comprou proteção contra terremoto e nunca ensaiou contra o próprio script.

**Se ele travar:** o carro. Estepe no porta-malas, estepe já com macaco à mão, segundo carro na garagem, dois carros andando juntos. Ninguém compra o segundo carro por causa de um prego.

**Para ir mais fundo:** a própria Amazon diz que, para perder um único data center, backup e restauração podem bastar. E que nem dois lugares ativos dispensam backup, por causa do marco seguinte. O "apontar" também tem armadilha: trocar o endereço do seu domínio depende de quem hospeda o DNS e de quanto tempo os navegadores guardam o endereço velho.

### replicacao-nao-e-backup

**Comece por:** a pergunta de previsão do marco. Ela vale mais do que a explicação.

**A ideia:** a réplica protege da **máquina** que morre. Só que ela é obediente: repete o `delete` errado com a mesma pontualidade com que repete um agendamento. Em menos de um segundo há duas cópias perfeitas do estrago.

O que protege do **erro** é poder voltar no tempo. Um backup diário volta, com um degrau: só para as três da madrugada. Para voltar a qualquer instante se juntam duas coisas:

1. um **backup base**: uma cópia inteira dos arquivos do banco;
2. o **WAL arquivado**: o diário de tudo o que veio depois, guardado em outro lugar.

Restaurar é pegar a cópia e reler o diário, parando **antes** do acidente. Chama-se **PITR**, recuperação a um ponto no tempo.

**Mostre:**

```
03:00 cópia base ──── diário ──── 11:02:40 │ 11:02:41 delete errado ──── 11:10 ──── agora
                                           └ pare aqui

réplica          → já repetiu o delete às 11:02:41
backup diário    → volta às 03:00: perde 8 horas
base + diário    → volta às 11:02:40: perde quase nada
```

No Postgres, são duas linhas de configuração numa **cópia** do banco, e um arquivo vazio na pasta dela, `recovery.signal`, que manda subir recuperando (sem ele, as duas linhas são ignoradas):

```
restore_command      = 'cp /arquivo/%f "%p"'                  # onde buscar o diário
recovery_target_time = '2026-12-23 11:02:40+00:00'            # onde parar
```

E o que o log dela conta, no laboratório:

```
starting point-in-time recovery to 2026-12-23 11:02:40+00
recovery stopping before commit of transaction 773
```

A segunda linha é o `delete` sendo encontrado e deixado de fora.

**Onde confunde:** "tenho réplica em outra região, estou coberto". Contra incêndio, sim. Contra o próprio time, que apaga dados com mais frequência do que prédio pega fogo, não.

**Se ele travar:** a réplica é o espelho: você se mancha, ele se mancha. O backup é a fotografia. O PITR é o filme, que se rebobina até o segundo que quiser.

**Para ir mais fundo:** "base mais diário" tem um limite escondido. O diário sai do servidor em arquivos, e o último pedaço, ainda não enviado, morre com a máquina. No Supabase o envio é a cada dois minutos, e é daí que vem a perda máxima de dois minutos. E, se você pedir um instante depois do fim do diário, o Postgres se recusa a subir, com `recovery ended before configured recovery target was reached`: ele prefere falhar a entregar menos do que se pediu. Escolher o instante também é trabalho: a hora do acidente tem de estar em algum log.

### o-que-o-provedor-restaura

**Comece por:** "abra o painel do seu banco. De quando é o último backup? E o que **não** está nele?". Se ele puder olhar agora, melhor.

**A ideia:** provedor gerenciado tira trabalho, e não tira a responsabilidade de saber o que foi comprado. No Supabase, conferido em dezembro de 2026:

| | O que há | Perde no pior caso |
|---|---|---|
| Free | nenhum backup automático | tudo desde a sua última exportação |
| Pro, Team, Enterprise | um por dia; guarda 7, 14 e até 30 dias | quase um dia |
| com o adicional de PITR (a partir de uns US$ 100 por mês, R$ 570, por 7 dias) | qualquer instante; substitui o diário | uns 2 minutos |

**Mostre:** a lista do que ninguém lembra até o dia. Ela vale para "restaurar em projeto novo", que é o que se faz para não mexer na produção.

```
volta        tabelas, funções, políticas de acesso, usuários do login
não volta    arquivos do Storage (fotos, PDFs, áudios): só a lista de nomes deles
             Edge Functions, chaves de API e configurações de login
acorda junto os agendamentos do pg_cron: a cópia começa a rodar tarefas sozinha
apagou o projeto?  os backups dele foram junto
```

A linha do Storage pega muita gente. O banco volta dizendo que existe um exame em PDF, e o PDF não existe mais. A do `pg_cron` é pior: uma cópia de teste pode mandar lembretes de verdade para pacientes de verdade. E não há como pausar as tarefas antes: elas começam assim que a restauração termina. Saiba de antemão o que a cópia faz ao acordar. Se isso for perigoso, use a exportação abaixo, que deixa revisar os agendamentos antes de ligá-los.

A cópia que é sua fica fora: uma exportação por dia, em outra conta (13.3 da Segurança). E o comando tem uma pegadinha. Na versão 3 da ferramenta, `supabase db dump`, sem mais nada, copia o banco **local** e só a **estrutura**, sem uma linha de dado. O completo são três (na versão 2, a opção é `--db-url`, e não `--remote`). Eles só leem o banco e gravam arquivos, que saem com dado de paciente dentro: guarde como tal.

```bash
supabase db dump --remote="$URL" -f papeis.sql    --role-only
supabase db dump --remote="$URL" -f estrutura.sql
supabase db dump --remote="$URL" -f dados.sql     --use-copy --data-only
```

**Onde confunde:** "o botão restaurar é o plano". O botão volta o projeto **inteiro** e o deixa fora do ar enquanto trabalha, por um tempo que cresce com o tamanho do banco. Serve para quando tudo se perdeu. Para a Aurora, não.

**Se ele travar:** seguro do carro. Todo mundo sabe que tem. Pouca gente leu o que ele não cobre.

**Para ir mais fundo:** o Supabase recomenda o PITR para bancos acima de 4 GB. Teste a exportação restaurando de verdade num banco vazio e contando linhas: um arquivo chamado `dados.sql` com 2 KB já enganou muita gente boa. O roteiro completo dele, com a lista de tabelas a excluir, está na página de backup e restauração da documentação.

### restaurar-um-tenant

**Comece por:** volte à quarta-feira. "Você tem PITR. A Aurora perdeu tudo às 11:02:41. São 11:10, e 61 clínicas estão trabalhando. Quais são os passos?" Deixe ele montar.

**A ideia:** com todos os clientes nas mesmas tabelas, não existe "voltar a Aurora". Existe voltar uma **cópia** do banco inteiro, num lugar paralelo, e trazer de lá só as linhas dela.

```
1  parar o script que apagou, e anotar a hora exata
2  subir uma cópia do banco, até o instante anterior            a produção nem percebe
3  ler na cópia:  where clinica_id = 'aurora'
4  inserir na produção, na ordem: pacientes, depois agendamentos
5  conferir: a Aurora voltou? as outras 60 estão intactas?
```

O passo 4 tem três regras. **Só acrescentar**, nunca apagar e reescrever: a Aurora marcou gente depois do acidente, e isso também é dela. **Respeitar a ordem** da chave estrangeira: primeiro o paciente, depois o agendamento que aponta para ele. E **uma transação só**, para não existir meia restauração.

**Mostre:** o ensaio do laboratório, com três clínicas no mesmo banco. O número é a contagem de agendamentos antes e depois da correção.

| | Aurora (a apagada) | Salão da Praça | Bem Viver |
|---|---|---|---|
| "restaura tudo por cima" | 18 → 21 | 40 → **20** | 40 → **20** |
| só as linhas da Aurora, só acrescentando | 29 → 51 | 51 → 51 | 51 → 51 |

São duas rodadas, por isso começam de números diferentes. Na primeira, consertar um cliente apagou a metade do trabalho dos outros dois. O segundo jeito trouxe a Aurora em 17 segundos num banco minúsculo, e deixou de fora **um** agendamento, marcado entre o instante escolhido e o `delete`. Isso é o RPO com nome e telefone: alguém liga para essa pessoa.

**Onde confunde:** achar que terminou nas tabelas. O que mais é da Aurora? Os arquivos dela, os trechos no índice de busca da IA, o que ficou no cache. E o que **dispara** quando uma linha entra: se um gatilho manda WhatsApp a cada agendamento novo, a restauração manda duzentos.

**Se ele travar:** alguém rasgou uma página do livro de registro. Você não troca o livro pelo do mês passado. Pega o do mês passado, copia aquela página e cola no de hoje.

**Para ir mais fundo:** o conflito que nenhum script decide: às 11:05 alguém marcou outra pessoa no horário que está voltando. `on conflict do nothing` evita o erro e **esconde** a escolha. Imprima a lista e entregue à clínica. E há um atalho que evita quase tudo isto: marcar como apagado (`apagado_em`) em vez de apagar, com a limpeza de verdade alguns dias depois. Combine o prazo com o direito de exclusão da pessoa (6.5).

### mapa-de-dependencias

**Comece por:** "liste tudo o que não é seu e sem o que o sistema para". A primeira lista costuma ter três itens. Ajude a chegar a oito: hospedagem, banco, login, DNS, LLM, WhatsApp, email, pagamento.

**A ideia:** cada fornecedor cai algum dia. O plano para isso é pequeno: o que a pessoa vê, o que continua funcionando e **quem decide** trocar. Pensar antes tira a decisão da hora ruim.

**Mostre:** um pedaço do mapa do Agendê.

| Dependência | Quando cai, a recepção vê | Continua | Decisão |
|---|---|---|---|
| Provedor de LLM | "a IA está fora; as mensagens chegam para você" | agenda e conversa manual | automática, volta sozinha |
| WhatsApp | aviso no topo; os lembretes ficam na fila | agenda | Lúcia avisa as clínicas depois de 1 hora |
| Email | nada, no começo | tudo | a fila tenta de novo |
| Banco | página fora do ar | a agenda do dia, enviada por email às 6h | **risco aceito**, escrito no ADR |
| Região da nuvem | idem | idem | **risco aceito** |

A linha do banco tem o achado mais barato da aula. Um PDF da agenda do dia, mandado às seis da manhã, custa uma tarde de trabalho e mantém a clínica atendendo o dia inteiro. Modo degradado nem sempre é software.

"Risco aceito" é resposta legítima, desde que alguém tenha aceitado. As funções da Vercel, por padrão, rodam numa região só, `iad1`, na Virgínia, a mesma `us-east-1` onde tanta gente está. E há dependência de segunda mão: o seu fornecedor de login também mora em algum lugar.

**Onde confunde:** pôr um segundo fornecedor de tudo. O segundo provedor de LLM que nunca recebeu um pedido é o plano B da 5.1: vai estrear no incêndio, com outro formato, outro limite e outro contrato de dados.

**Se ele travar:** acabou a luz na padaria. O forno para, o caixa anota no papel, a geladeira aguenta quatro horas. Quem já pensou nisso continua vendendo pão.

**Para ir mais fundo:** o mapa se testa. Num ambiente de teste, ponha um endereço errado no lugar de cada dependência e olhe a tela. A AWS sugere o mesmo para o desastre inteiro, com metas escritas e ensaio periódico, e lembra de um inimigo quieto, a **deriva**: o lugar reserva que foi ficando diferente do principal.

### Agora, depois, exagero

- **Agora** (1 a 5 pessoas): plano com backup diário, exportação própria em outra conta, cópia dos arquivos do Storage, uma restauração ensaiada por trimestre, o mapa de dependências numa página.
- **Depois** (o sinal: um dia de dados perdidos custaria um cliente grande): PITR, e o roteiro de "restaurar um cliente" escrito e ensaiado.
- **Exagero:** segunda região ligada para um sistema que nunca restaurou um backup.

## Marcos

`node .claude/scripts/trilha.js milestone 5.7 <id>`:

- `estrategias-de-dr`: ele escolhe a estratégia pelo que o cliente aceita perder e pagar, e não o contrário. Caça "multirregião" sem conta e "temos backup" sem número.
- `replicacao-nao-e-backup`: *Previsão, antes:* há uma réplica em outra região, em dia, e um backup das três da manhã. Às 11:02 um script apaga uma clínica. Às 11:10, o que existe em cada cópia? Ele explica por que base mais diário volta a um instante. Caça quem recorre à réplica.
- `o-que-o-provedor-restaura`: ele diz o que o plano dele guarda, por quantos dias, e três coisas que não voltam. Caça quem nunca olhou e quem confia num arquivo de exportação que não abriu.
- `restaurar-um-tenant`: ele monta a sequência com cópia paralela, só acréscimo e ordem. *Conceito:* por que não basta apagar o que há da Aurora na produção e reescrever com o que está na cópia? Caça quem esquece o que foi marcado depois, os arquivos e os disparos.
- `mapa-de-dependencias`: ele diz o que a tela mostra sem cada fornecedor, quem decide e o que é risco aceito. *Aplicação:* no sistema dele, qual dependência não tem nenhum plano hoje, e qual seria a versão "PDF às seis da manhã"? Caça o segundo fornecedor que nunca foi usado.

## Caso real

Dois, porque ensinam metades diferentes.

**Atlassian, abril de 2022.** É o caso da 1.3, agora por dentro. Um script apagou 883 sites de 775 clientes em 23 minutos. Eles tinham cópia de tudo e recuperação a um instante, e já haviam ensaiado voltar um site. Faltava voltar **centenas**, espalhados em bancos onde outros clientes continuavam trabalhando. O primeiro roteiro tinha uns 70 passos e levava perto de 48 horas por lote. Mudaram de método no meio, para cerca de 12 horas por site. O último cliente voltou 14 dias depois. O dado perdido, na maioria, não passou de cinco minutos.

**GitLab, janeiro de 2017.** Tarde da noite, alguém apagou por engano a pasta do banco principal: uns 300 GB. Foram às cópias. As exportações diárias não existiam, porque a ferramenta era de uma versão diferente da do banco e falhava; os emails de aviso eram rejeitados. As fotografias de disco não estavam ligadas para aquele banco. A réplica tinha acabado de ser apagada para ser refeita. Salvou uma cópia manual de seis horas antes. Foram umas 18 horas de recuperação, e se perderam ao menos 5 mil projetos.

Conte a GitLab no marco `replicacao-nao-e-backup` e a Atlassian no `restaurar-um-tenant`. Pergunte: em qual das duas o sistema dele está hoje?

## Laboratório

Opcional para concluir a aula, e o mais valioso do módulo. Na oficina, de 35 a 45 minutos, com duas janelas de terminal.

`node ../arquitetura/oficina-kit/kit.mjs preparar 5.7` cria `labs/5.7`, com um `LEIA.md` que tem os passos inteiros. É um Postgres com backup base e diário arquivado, e três clínicas escrevendo sem parar.

1. **Prometer** RPO e RTO em `medidas.md`, antes de saber.
2. **O acidente:** a produção numa janela, `node manutencao.mjs` na outra. *Esperado:* a Aurora despenca e **volta a crescer**, porque continua marcando.
3. **Ler o `restaurar.mjs`** e dizer o que ele faria, antes de rodar o ensaio. *Esperado:* a cópia vem com o `delete` junto, e as três clínicas perdem linhas.
4. **Consertar:** parar no instante certo; trazer só a Aurora, só acrescentando. *Esperado:* só ela cresce. `violates foreign key constraint` quer dizer ordem trocada. `o WAL arquivado acaba antes do instante pedido` quer dizer hora no futuro ou fuso errado: copie a da manutenção inteira.
5. **Valendo:** *Esperado:* Praça e Bem Viver sem falta nenhuma; Aurora com zero, um ou dois de falta.

Ele traz o RPO e o RTO medidos ao lado dos prometidos, e quanto do RTO foi máquina e quanto foi ele procurando o que fazer. No caderno, fica um ADR (1.4) com a estratégia do sistema dele e a data do próximo ensaio. `kit.mjs conferir 5.7` repete o acidente do zero e compara cada linha das outras clínicas. Em produção, ninguém monta isso à mão: é o PITR do provedor, ou o pgBackRest e o WAL-G num banco próprio. A operação deles é assunto da trilha de Infraestrutura.

## Para fixar

No fim, ele deveria conseguir dizer, sem olhar:

- Réplica protege da máquina que morre. Do erro, só protege voltar no tempo.
- Escolho a estratégia pelos dois números do cliente, e backup que nunca restaurei não conta.
- Sei o que não volta: arquivos do Storage, configurações, e o que a cópia dispara ao acordar.
- Para voltar um cliente: cópia paralela, só as linhas dele, só acrescentando.
- Meu RPO real é ___, meu RTO medido é ___, e o próximo ensaio é em ___.

Próxima: Q5, Quiz do módulo 5.
