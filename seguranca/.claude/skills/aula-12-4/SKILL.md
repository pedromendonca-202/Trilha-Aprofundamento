---
name: aula-12-4
description: Aula 12.4, Relatório, severidade, priorização e divulgação. As partes de um relatório que o dono entende e o dev reproduz, o vetor CVSS v4.0 com contexto, a fila de correção com KEV, EPSS e exposição, e como receber um relatório sobre o próprio produto. Carregue apenas quando o estado indicar esta aula.
user-invocable: false
---

# Aula 12.4: Relatório, severidade, priorização e divulgação

**Goal:** o aluno escreve um relatório que o dono entende e o dev reproduz sem perguntar nada, dá a severidade com um vetor CVSS v4.0 e o contexto do sistema, monta a fila de correção com evidência de exploração em vez de susto e sabe receber um relatório de vulnerabilidade sobre o próprio produto.

Contexto para discorrer, do seu jeito: abra com uma mensagem. Alguém testou um sistema, achou uma falha séria e mandou ao dono: "achei um IDOR crítico, precisa validar a entrada". O dono não sabe o que é IDOR. Encaminha ao dev, que não sabe em que tela, com que conta nem o que validar. Um mês depois a falha continua lá, e agora existe um texto dizendo como entrar. O teste foi bom; o que falhou foi a última etapa. Um teste vale o que o relatório faz acontecer.

A aula segue o caminho desse achado. Como escrevê-lo para dois leitores diferentes. Como dizer a gravidade de um jeito que outra pessoa possa conferir. Como decidir o que corrigir primeiro quando há dez coisas na mesa. Depois a cadeira vira: um dia quem escreve é um estranho, e o relatório é sobre o produto do aluno. E, no fim, quem ganha a vida escrevendo para os outros.

É sala, sem oficina. Os cinco marcos ocupam uns 50 minutos. Na fluência, vocês fazem juntos um achado completo, com o vetor; o resto ele termina fora da sala e volta a este chat. A ética (1.4), o alerta de dependência e o prazo (8.3), a prova mínima (12.2) e a lista do que não foi testado (12.3) já foram dados: retome em uma linha. Fica para depois: resposta a incidente e comunicação à ANPD (13.2), o prazo de correção dentro do processo do time (15.1).

## Antes de começar

- **Prova mínima** (12.2): duas contas suas, um registro, requisição e resposta guardadas com a hora. Sem isso não há o que relatar.
- **CVE** (8.3): o número público de uma falha conhecida num software que *outras pessoas instalam*, como uma biblioteca. A falha do seu próprio código não tem um.
- **IDOR** (5.1): a rota entrega o recurso a quem pediu sem conferir se é dele.
- **`security.txt`** (1.4): o arquivo do site que diz para onde mandar um aviso de falha.

Um combinado para você, tutor: nota de CVSS se tira da calculadora do FIRST, e KEV e EPSS se consultam na hora. Nunca de memória.

## Como explicar

### estrutura

**Comece por:** a mensagem do começo da aula. Peça que ele liste o que o dev precisaria perguntar antes de conseguir corrigir.

**A ideia:** o relatório tem dois leitores com perguntas diferentes. O **dono** quer saber o que pode acontecer com o negócio e o que fazer primeiro; ele lê um parágrafo. O **dev** quer ver a falha acontecer na máquina dele e saber o que mudar; ele lê os achados. Escrever um texto para os dois dá um texto que não serve a nenhum.

| Parte | Para quem | O que responde |
|---|---|---|
| Sumário executivo | dono | o que foi testado, o que pode acontecer, o que fazer primeiro; sem sigla |
| Escopo, método e período | os dois | o que foi olhado, como e quando |
| O que ficou de fora (12.3) | os dois | até onde dá para confiar |
| Achados | dev | um bloco por falha |
| Plano de correção | os dois | em que ordem, e por quê |
| Reteste | os dois | o que foi conferido depois da correção |

O coração é o bloco do achado. O critério é um só: alguém que não estava lá consegue repetir, só lendo?

**Mostre:** o mesmo achado, escrito de dois jeitos.

```
Ruim   IDOR na API. Severidade: crítica. Correção: validar a entrada.
```

```
A-01   Cliente logado lê contratos de outros clientes                       Alta (7.1)
Vetor       CVSS:4.0/AV:N/AC:L/AT:N/PR:L/UI:N/VC:H/VI:N/VA:N/SC:N/SI:N/SA:N
Impacto     qualquer cliente lê nome, CPF e valores dos contratos de todos os outros
Ambiente    homologação, https://homologacao.exemplo.com.br, versão de 10/12
Precisa de  uma conta de cliente (quem cria é o escritório)
Passos      1. Entre como cliente-a@teste.local e abra "Meus contratos".
            2. O navegador pede GET /api/contratos/501. Mande para o Repeater
               (ou copie como curl).
            3. Troque 501 por 502, que é de cliente-b@teste.local, e envie.
Esperado    404
Veio        200 {"id":502,"cliente":"Cliente B","cpf":"***.***.***-09","valor":1800}
Quando      10/12/2026, 15:42
Causa       a rota confere se há sessão; não confere de quem é o contrato
Correção    na rota GET /api/contratos/[id], buscar pelo id E pelo cliente da sessão, responder
            404 se não vier linha, e deixar no CI o teste que hoje falha: A pede o 502, espera 404
Referência  WSTG-ATHZ-04, ASVS 8.2.2
```

Leia linha por linha perguntando "que pergunta do dev esta linha evita?". Três detalhes: o título diz o **efeito**, não a sigla; o dado pessoal sai mascarado, até no relatório; e a correção aponta a rota e a condição. E o parágrafo do dono, sobre o mesmo achado:

```
Testamos o portal de clientes por dois dias. Hoje, qualquer cliente com login consegue abrir os
contratos dos outros, com CPF e valores. Não é preciso conhecimento técnico avançado. Recomendamos
corrigir isto antes de cadastrar novos clientes; a mudança é pequena. Os demais pontos podem
esperar o próximo mês.
```

**Onde confunde:** "validar a entrada" parece uma correção e é um desejo: não diz onde, o quê, nem como saber que ficou pronto. E **reteste** não é ler o diff nem confiar no "corrigido": é repetir o ataque. A correção pode ter fechado só o exemplo do relatório e deixado o parente ao lado (12.3).

**Se ele travar:** uma receita de bolo. "Misture e asse" só serve a quem já sabe fazer. Peça que ele reescreva um achado dele como receita: o que preciso ter na bancada, o que faço, o que devo ver. Quebra num ponto: ninguém segue a receita para estragar a cozinha, e este texto ensina a atacar.

**Para ir mais fundo:** por isso o relatório se guarda e se envia cifrado; o capítulo 5 do WSTG diz o mesmo. Ele também pede limitações, histórico de versões e, em anexo, a lista de tudo que foi testado.

### cvss

**Comece por:** "você diz que é crítico, o dev diz que é médio. Quem decide?". Sem um critério escrito, ganha quem fala mais alto.

**A ideia:** o **CVSS** é um questionário. Cada pergunta tem poucas respostas possíveis, as respostas viram uma sequência de letras, o **vetor**, e uma fórmula pública tira dela uma nota de 0 a 10. O que vale é o vetor: ele mostra cada decisão sua, e quem discordar aponta a letra. Uma nota sem vetor é só opinião com casa decimal.

As perguntas da parte básica, na versão 4.0. São onze letras; não leia a tabela inteira de uma vez. Comece por `AV`, `PR` e `VC`, respondendo com o A-01 na frente, e deixe as outras para quando ele mexer na calculadora:

| Letra | Pergunta | Respostas |
|---|---|---|
| `AV` | de onde dá para atacar? | `N` pela internet, até `P` encostando na máquina |
| `AC` | há uma defesa no caminho a contornar? | `L` não, `H` sim |
| `AT` | depende de uma condição fora do seu controle, como ganhar uma corrida? | `N` não, `P` sim |
| `PR` | que permissão você já precisa ter? | `N` nenhuma, `L` de usuário comum, `H` de administrador |
| `UI` | a vítima precisa fazer algo? | `N` não, `P` só usar normalmente, `A` agir |
| `VC` `VI` `VA` | no sistema atacado, quanto se perde de sigilo, integridade e disponibilidade? | `H`, `L`, `N` |
| `SC` `SI` `SA` | e nos outros sistemas, além dele? | `H`, `L`, `N` |

**Mostre:** o achado A-01 e três vizinhos. Só mudam duas letras: `PR` (precisa de login?) e `VI` (dá para alterar?).

| O que o atacante faz | Vetor | Nota |
|---|---|---|
| com login, só lê | `CVSS:4.0/AV:N/AC:L/AT:N/PR:L/UI:N/VC:H/VI:N/VA:N/SC:N/SI:N/SA:N` | **7.1, alta** |
| sem login, só lê | `CVSS:4.0/AV:N/AC:L/AT:N/PR:N/UI:N/VC:H/VI:N/VA:N/SC:N/SI:N/SA:N` | **8.7, alta** |
| com login, lê e altera | `CVSS:4.0/AV:N/AC:L/AT:N/PR:L/UI:N/VC:H/VI:H/VA:N/SC:N/SI:N/SA:N` | **8.6, alta** |
| sem login, lê e altera | `CVSS:4.0/AV:N/AC:L/AT:N/PR:N/UI:N/VC:H/VI:H/VA:N/SC:N/SI:N/SA:N` | **9.3, crítica** |

Abra com ele a calculadora já preenchida com a primeira linha; ela lê o vetor do endereço, depois do `#`:

```
https://www.first.org/cvss/calculator/4.0#CVSS:4.0/AV:N/AC:L/AT:N/PR:L/UI:N/VC:H/VI:N/VA:N/SC:N/SI:N/SA:N
```

Mexa em uma letra por vez. Ele vê a nota mudar e entende o que cada letra vale. Para copiar o resultado, clique no vetor.

A nota básica descreve a falha, não o lugar onde ela está. Para pôr o lugar, a versão 4.0 tem um grupo de métricas do ambiente. Num sistema em que o sigilo pouco importa, acrescente `/CR:L` ao fim da primeira linha: 7.1 vira **5.7, média**. É o mesmo código com outro peso. Há também uma letra para o que se sabe de ataques no mundo, `E`. Em branco, as duas contam como o pior caso; preencher uma delas só baixa a nota ou a mantém. E atenção ao `E`: numa falha que só você conhece ele vai dizer "nada reportado", e isso descreve o que o mundo sabe, não o quanto é fácil descobrir.

**Onde confunde:** "nota alta, então corrija primeiro". CVSS mede **severidade**: como se ataca e quanto se perde. Não sabe quantos clientes ele tem, quanto custa corrigir nem o que a LGPD cobra. Nota não é prazo; a fila é o próximo marco.

A letra que mais dá discussão é o `PR`. Se a conta é dada por alguém (convite, contrato), é `PR:L`. Se qualquer pessoa cria a própria conta na hora e ataca com ela, a especificação diz que, em geral, isso não conta como privilégio: `PR:N`, e o A-01 passaria de 7.1 para 8.7. Escreva no relatório qual dos dois é o caso.

**Se ele travar:** esqueça a nota e faça as perguntas em português sobre uma falha dele: dá para atacar de casa? precisa de login? a vítima precisa clicar? o que dá para ler, mudar, derrubar? As respostas já são o vetor.

**Para ir mais fundo:** são quatro grupos: **Base**, **Threat** (o `E`), **Environmental** (o `CR` e companhia) e **Supplemental**, que informa e não muda a nota. O rótulo conta o que entrou: CVSS-B é só a base; CVSS-BT, CVSS-BE e CVSS-BTE dizem quais outros. As faixas: baixa até 3.9, média de 4.0 a 6.9, alta de 7.0 a 8.9, crítica de 9.0 em diante. Sobre o `PR`, o próprio FIRST dá o exemplo: a CVE-2022-21500, da Oracle, exige login, mas a pessoa se cadastra sozinha, e o documento de exemplos marca `PR:N`. E nem todos gostam do sistema: o projeto curl se recusa a usar CVSS e classifica em quatro palavras, de *low* a *critical*, argumentando que a nota não reflete todos os fatores.

### priorizar

**Comece por:** "segunda-feira, quarenta alertas de dependência e três achados do seu teste. Você tem uma tarde." Pergunte o que ele olha primeiro. Quase todos dizem "a nota".

**A ideia:** separe em duas pilhas, porque a evidência é diferente em cada uma.

**Pilha 1: componente de terceiro, com CVE.** Muita gente usa a mesma biblioteca, então existe informação pública sobre ataques. Três perguntas, nesta ordem:

1. **Já atacaram alguém com isso?** O **KEV** é o catálogo da agência americana CISA com as falhas que foram exploradas de fato. São poucas: 1.826 em 11/12/2026, menos de 0,5% dos CVEs. E o mundo do aluno está lá: React Server Components, n8n, Langflow, Vite, WordPress.
2. **Qual a chance de atacarem logo?** O **EPSS** estima a probabilidade de alguém ser visto explorando aquele CVE nos próximos 30 dias. É recalculado todo dia.
3. **No meu sistema, dá para alcançar?** Uma biblioteca no servidor aberto à internet é uma coisa; a mesma, usada só no build, é outra. Nenhum catálogo responde isso: só ele.

**Pilha 2: falha do próprio código.** Não tem CVE, nem KEV, nem EPSS, e nunca vai ter, porque ninguém mais usa aquele código. A evidência é a prova que ele fez. A fila sai de **estrago × exposição × facilidade, dividido pelo custo de corrigir**. Não é conta com número; é a pergunta na ordem certa.

No fim é uma fila só: no topo, o que já está sendo atacado e o que você provou e está exposto; no fim, o que ninguém alcança.

**Mostre:** a consulta, que qualquer um faz, e dois CVEs que ele conhece.

```bash
curl "https://api.first.org/data/v1/epss?cve=CVE-2025-55182,CVE-2025-48757"
# ..."cve":"CVE-2025-55182","epss":"0.995480000"...     em 13/12/2026
# ..."cve":"CVE-2025-48757","epss":"0.009930000"...
```

| | React2Shell (6.5) | Lovable (5.2) |
|---|---|---|
| CVSS v3.1 | 10 | 9.3 |
| KEV | sim | não |
| EPSS | 99,5% | cerca de 1% |
| O que se lê | está sendo explorado agora | ninguém espera exploração em massa; se o app é seu, o dado continua aberto |

Duas notas quase iguais, dois mundos. Quem os separou foram o KEV e o EPSS. Depois, a pilha 2:

| Achado próprio | Estrago | Quem alcança | Facilidade | Conserto | Fila |
|---|---|---|---|---|---|
| um cliente cancela a reserva de outro | alto | qualquer cliente | trocar um número | um filtro | hoje |
| falta um cabeçalho na página institucional | baixo | qualquer um | exige outro ataque junto | uma linha | junto da próxima publicação |

**Onde confunde:** ler EPSS como nota de escola. 4% parece pouco, e não é: mais da metade dos CVEs está abaixo de 1%, e de 4% para cima já se está entre os 10% mais prováveis. Compare com a multidão, não com 100. O segundo engano é tratar ausência do KEV como segurança: o catálogo confirma o que já aconteceu, então chega depois. E nada é "crítico" sem prova.

**Se ele travar:** previsão do tempo. O CVSS diz o tamanho do estrago se a tempestade vier; o EPSS, a chance de ela vir no mês; o KEV, que já está chovendo em algum lugar; a exposição, se a sua janela está aberta. Quebra aqui: a chuva não escolhe janela, e o atacante procura as abertas.

**Para ir mais fundo:** em junho de 2026 a própria CISA trocou a conta. A diretiva 26-04 manda as agências federais americanas decidirem por quatro perguntas: está exposto? está no KEV? dá para automatizar? o atacante fica com controle total ou parcial? Quatro vezes "o pior" dá 3 dias e uma perícia; exposto mas fora do KEV, sem automação e com controle parcial, 60 dias; tudo "não", na próxima atualização grande. Copie as perguntas, não a obrigação. Não espere a nota cair do céu: desde 15/04/2026 o NVD, o banco americano de CVEs, só detalha os prioritários, então um alerta pode chegar sem CVSS. E olhe o começo do vetor antes de comparar notas: a maioria dos CVEs ainda traz v3.1, e v3.1 com v4.0 não se comparam.

### receber

**Comece por:** a pergunta de previsão do marco, a do email em inglês ruim. Deixe ele dizer o que faria de verdade, não o que acha que é o certo.

**A ideia:** quem acha uma falha no seu produto tem três opções: avisar você, publicar ou usar. Você quer que avisar seja a mais fácil. Para isso precisa de um canal que alguém lê e de um roteiro que não dependa do seu humor no dia.

O canal: `security.txt` no site; e, em repositório, um `SECURITY.md`, que o GitHub mostra a quem vai relatar. Em repositório público, ligue também o relato privado do GitHub, para a falha não chegar numa issue aberta a todos.

O roteiro: confirmar que recebeu, reproduzir, dizer se aceita e com que severidade, dar um prazo, corrigir, avisar, agradecer e dar o crédito. Combine consigo um prazo curto para o primeiro passo e cumpra; dois dias úteis é uma boa meta. Nunca ameace quem avisou.

**Mostre:** o começo de um `SECURITY.md` inventado, e as três mensagens que chegam, com a resposta de cada uma.

```markdown
# Segurança
Escreva para seguranca@agendaexemplo.com.br ou use "Report a vulnerability" neste repositório.
Não abra issue pública. Respondemos em até 2 dias úteis.
Em escopo: app.agendaexemplo.com.br e a API. Fora: ataques de volume e engenharia social.
Teste só com contas suas. Não há recompensa em dinheiro; damos crédito a quem quiser.
```

| Chegou | O que é | O que fazer |
|---|---|---|
| "Com duas contas minhas, li a agenda da outra; seguem os passos" | relato sério | reproduzir hoje, responder com prazo, corrigir, dar crédito |
| "Seu domínio está sem DMARC. Qual é a recompensa?" | *beg bounty*: defeito pequeno, achado por ferramenta, com a mão estendida | agradecer, corrigir se fizer sentido, não pagar o que não prometeu |
| cinco páginas, "severidade máxima", texto impecável | relato escrito com IA | pedir um parágrafo humano e os passos; julgar pelo que se reproduz |

A fluência pede o `SECURITY.md` do produto dele. Mostre este como forma e não dite o conteúdo: escopo e prazos são decisão dele. O exemplo só traz o prazo de **resposta**; falta o de **correção**, e a 8.3 deu um começo: crítica e já explorada, em dias; alta, em semanas; o resto, na manutenção do mês.

**Onde confunde:** os dois reflexos opostos, apagar e pagar. O pedinte e o pesquisador sério às vezes escrevem igual na primeira linha; quem separa os dois é a resposta à pergunta "quais são os passos?". Com IA é o mesmo: a autoria não decide nada, a reprodução decide.

**Se ele travar:** inverta. Na 1.4 era ele quem achava a falha no sistema de um fornecedor. Que resposta ele gostaria de receber? Esse é o roteiro.

**Para ir mais fundo:** se a prova mostra que dado de cliente saiu, deixou de ser só uma falha: é incidente, e o roteiro é o da 13.2. No `security.txt`, `Contact` e `Expires` são obrigatórios. **CVE** se pede para software que outros instalam: falha numa biblioteca vai ao mantenedor, em particular, e o GitHub, que pode emitir CVE, dá o número pelo *advisory* do repositório público; já no SaaS que só ele hospeda, corrige-se e avisam-se os clientes. Sobre IA, o mantenedor do curl conta, em outubro de 2026, que o relato inventado quase sumiu. O que chega agora é muito, correto e longo demais, e a IA ainda erra a severidade. Ignorar, diz ele, não faz a falha sumir.

### bounty

**Comece por:** "existe empresa que paga para você atacá-la. O que impede você de ser processado?"

**A ideia:** um programa de *bug bounty* é uma empresa dizendo em público: ataque estes sistemas, deste jeito, e eu pago por falha válida. Essa página é a autorização por escrito da 1.4. Por isso o **escopo é contrato**: dentro dele você tem permissão; um passo fora, é alguém testando sistema alheio sem autorização.

**Mostre:** um programa inventado e três situações.

```
Em escopo:  app.exemplo.com, api.exemplo.com
Fora:       blog.exemplo.com (de terceiro), negação de serviço, engenharia social
Regra:      use só contas suas; pare ao encontrar dado de cliente

Você lê o pedido da sua conta B com a conta A, na api        → reporta
O blog roda uma versão com falha conhecida                   → não toca: está fora
Para "provar melhor", você baixa 500 pedidos de clientes     → saiu da regra; perdeu a proteção
```

**Onde confunde:** achar que é renda garantida. Ganha quem reporta **primeiro**; o segundo relato da mesma falha, a duplicata, normalmente não paga. Uma tarde boa pode valer zero. E a reputação, que abre os programas melhores, se perde com poucos relatos inflados.

**Se ele travar:** é uma empreitada com contrato, não uma caça ao tesouro: lugar combinado, regra combinada, pagamento por entrega aceita.

**Para ir mais fundo:** a IA mudou os dois lados. Do lado de quem caça, o que um agente acha sozinho, milhares de pessoas acham junto, e vira duplicata. Do lado de quem recebe, o volume subiu, e há projeto que desistiu de pagar, como o curl (12.2). O que continua raro é o achado que exige entender o negócio, que é o treino da 12.3. Para ele, o valor está menos no dinheiro e mais no alvo real, com permissão.

## Marcos

`node .claude/scripts/trilha.js milestone 12.4 <id>`:

- `estrutura`: ele nomeia as partes, separa o que é do dono e o que é do dev e escreve correção específica.
- `cvss`: ele monta um vetor na calculadora do FIRST, diz o que entrou na nota e como o contexto muda o peso. *Conceito:* o mesmo vetor de leitura de dados alheios saiu no app de cardápio de uma hamburgueria e no prontuário de uma clínica de psicologia. A nota base é igual? E a fila de correção? Caça quem acha que a nota base já conhece o negócio.
- `priorizar`: ele usa KEV, EPSS e exposição para componente, e prova e estrago para código próprio. *Aplicação:* na mesma semana aparecem um CVE 9.8 com EPSS de 0,3% numa biblioteca que só roda no build, um CVE 7.5 no KEV no servidor que atende a internet, e um IDOR que ele mesmo provou na rota de contratos. Em que ordem, e por quê? Boa resposta: o 7.5 do KEV e o IDOR na frente, os dois para já (um está sendo atacado no mundo, o outro está aberto a qualquer cliente); o 9.8 do build por último. Trocar os dois primeiros de lugar com bom motivo está certo. Caça quem ordena pelo CVSS e quem procura o EPSS do IDOR.
- `receber`: ele tem canal, prazo de resposta e postura para relato sério, beg bounty e relatório de IA. *Previsão, antes:* chega um email em inglês ruim: "critical vulnerability in your site, what is bounty?". O que você faz nos primeiros dez minutos? Boa resposta: responde em duas linhas, agradece, pede os passos e diz com franqueza se paga ou não; não clica em anexo. Caça quem apaga e quem paga.
- `bounty`: ele sabe por que o escopo do programa é contrato e o que a IA mudou dos dois lados.

## Caso real

Opcional, para `estrutura`. Na sala, só se sobrar tempo; senão, serve de modelo antes de ele escrever o resto da fluência. É o relatório público da Securitum sobre a Eventory, um app de eventos (2019). Abra com ele duas páginas.

O **sumário** (p. 4) diz o que o atacante conseguiria, por exemplo roubar o link de recuperação de senha, e registra que em 21/01/2020 todas as falhas foram confirmadas como corrigidas. É o reteste, por escrito.

O **EVENTORY-003** (p. 12) é o reset de senha envenenado pelo `Host` (4.6). O site montava o link do email com o cabeçalho que o próprio atacante mandava. Percorra as partes: resumo, pré-requisitos (a vítima clica no link ou só abre o email, conforme o ataque), a requisição crua, o trecho do log em que o token chega ao servidor dos testadores, com o token mascarado, e duas correções curtas: montar o link com o domínio da aplicação e recusar `Host` estranho.

Depois escreva você um achado ruim de três linhas sobre a mesma falha ("Host header injection, severidade crítica, validar entradas") e peça que ele diga o que falta. Se sobrar tempo, vire a pergunta contra o bom: o que o A-01 tem e o da Securitum não? O vetor: lá a severidade é uma palavra, definida no começo do relatório.

## Fluência

Em texto: o relatório da 12.3 (ou da 12.2, se ele não fez a 12.3).

**Juntos, na sala:** um achado completo, no formato do A-01, com o vetor CVSS v4.0 tirado da calculadora do FIRST. Ele cola o vetor e a nota; você não calcula de cabeça.

**Fora da sala, cerca de uma hora:** mais dois achados no mesmo formato; o sumário executivo de um parágrafo; a prioridade justificada, com KEV e EPSS quando o achado é de componente com CVE; e o plano de correção. Junto, o `SECURITY.md` do produto dele: canal, o que está no escopo, prazo de resposta e de correção por severidade. Ele pode parar e voltar a este chat.

**Na volta**, ele cola tudo. Leia como o dev que não estava lá e diga onde travaria; leia o sumário como o dono de uma padaria.

Passa se outra pessoa reproduziria cada achado só pelos passos, cada correção é específica (não vale "validar a entrada"), o vetor bate com o que o texto descreve e o sumário não tem jargão. Registre com `fluencia 12.4 passou|nao-passou <tentativas>`.

## Para fixar

No fim, ele deveria conseguir dizer, sem olhar:

- O dono lê um parágrafo sem sigla; o dev repete a falha só lendo os passos.
- O vetor mostra as minhas decisões; a nota sem ele não diz nada, e nota não é prazo.
- Para CVE eu olho KEV, EPSS e se dá para alcançar no meu sistema; para o meu código, a prova, o estrago e o custo.
- Relato se julga pelo que se reproduz, não por quem escreveu nem pelo título.
- O meu produto recebe aviso de falha em ___, e eu respondo em até ___.

Onde isso entra: todo produto dele ganha um `SECURITY.md` ou `security.txt` com prazo, e todo teste que ele faz termina num texto que outra pessoa consegue usar.

Próxima: Q12, Quiz do Módulo 12. Gancho: o método, o teste às cegas e o relatório misturados em cenários; depois dele, o Módulo 13 troca de cadeira: tudo o que ele fez no Balcão, alguém deveria ter percebido.
