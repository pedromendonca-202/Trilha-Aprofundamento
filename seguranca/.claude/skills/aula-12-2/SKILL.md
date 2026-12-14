---
name: aula-12-2
description: Aula 12.2, Teste guiado, exploração com prova mínima e o agente como assistente. A ordem de teste que mais rende com o WSTG como controle de cobertura, o encadeamento de achados pequenos, a prova que não estraga nada, o que manual, scanner e agente acham, e o agente de código com escopo escrito. Carregue apenas quando o estado indicar esta aula.
user-invocable: false
---

# Aula 12.2: Teste guiado, exploração com prova mínima e o agente como assistente

**Goal:** o aluno conduz um mini-pentest com tempo marcado seguindo o WSTG, encadeia achados pequenos num impacto grande, prova cada um com o mínimo de acesso, compara o que o manual, o scanner e o agente acham e usa um agente de código como assistente sem perder o controle do escopo nem da prova.

Contexto para discorrer, do seu jeito: abra com um relógio. A 12.1 terminou num mapa com dezenas de entradas. Ele tem duas horas. Testar tudo não cabe, e o que ele escolher primeiro decide o que vai achar. Um *pentest*, teste de invasão combinado com o dono do sistema, é exatamente isso: um ataque com hora para acabar.

Com o tempo contado, aparecem as decisões que separam quem testa de quem mexe. O que testar primeiro. O que fazer com um achado que parece pequeno. Quanto provar, e onde parar. O que deixar com a ferramenta. E a que é nova: o quanto confiar num agente que entrega doze vulnerabilidades em dez minutos, todas bem escritas.

Fica para depois: testar sem saber a classe nem o lugar (12.3), nota de severidade e relatório (12.4), teste contínuo no pipeline (15.1).

## Antes de começar

- **O mapa de superfície** (12.1): a lista de entradas, com quem deveria poder, o que se controla no pedido, onde há valor e quem decide. É a lista de trabalho de hoje.
- **IDOR** (5.1): pedir o objeto de outro trocando o identificador, quando o servidor confere que você está logado e esquece de conferir de quem é o objeto.
- **Matriz de autorização** (5.1): quem pode o quê, por escrito. Hoje ela é o que falta ao scanner e ao agente.
- **Recuperação de conta** (4.6): quem controla o email controla a conta, porque o link de nova senha vai para lá. Sem isso o marco `encadear` não faz sentido.

## Como explicar

### por-categoria

**Comece por:** "você tem duas horas e doze categorias. Dá dez minutos para cada. Bom plano?" Deixe ele defender ou atacar a ideia.

**A ideia:** o tempo fixo combinado antes se chama **time-box**. Ele muda a pergunta de "o que dá para testar?" para "o que eu testo **primeiro**?". Dividir por igual parece justo e é ruim, porque as categorias não rendem igual.

O critério é procurar primeiro o que custa caro ao dono **e** que nenhuma ferramenta acha por você. No stack dele, isso dá esta ordem:

1. **Autorização** (ATHZ): duas contas abertas, uma pede o que é da outra.
2. **Lógica de negócio** (BUSL): preço, cupom, limite, pular etapa, pedir duas vezes ao mesmo tempo.
3. **Sessão e login** (SESS e ATHN).
4. **Entrada** (INPV): injeções e XSS. Aqui o framework já defende bastante, e o scanner ajuda.
5. **API** (APIT) e **cliente** (CLNT).

O WSTG entra depois da escolha, como controle de cobertura. Cada caso termina numa de quatro palavras, e a quarta é a mais honesta do relatório: passou, falhou, não se aplica, **não testado**.

**Mostre:** as duas horas de um sistema de agenda, e o registro no fim.

```
00:00  15 min   revisar o mapa, abrir a conta A e a conta B, Burp ligado
00:15  35 min   autorização: cada linha do mapa com ID, pedida pela outra conta
00:50  25 min   lógica: preço, cupom, etapas, pedido em paralelo
01:15  20 min   sessão, login e entrada, só onde o mapa tem valor
01:35  25 min   completar evidências e preencher a lista

WSTG-ATHZ-04   falhou         A lê a consulta de B (achado 1)
WSTG-BUSL-01   passou         o servidor recalcula o preço
WSTG-INPV-05   não testado    faltou tempo; a busca usa uma RPC, vale olhar
WSTG-ATHN-05   não se aplica  não existe "lembrar de mim"
```

**Onde confunde:** "não testado" parece confissão de falha, e ele vai querer apagar. É o contrário: é a única linha que avisa o dono de um risco que ninguém olhou. O erro clássico é outro: gastar uma hora e meia num XSS teimoso, porque está quase, e não ter aberto a segunda conta.

**Se ele travar:** tire a lista do WSTG da frente. Pergunte: "se uma coisa só pudesse dar errado no seu sistema amanhã, qual faria um cliente ir embora?". O teste dessa coisa é o primeiro.

**Para ir mais fundo:** dê um teto por tentativa, uns quinze minutos sem sinal novo, e anote onde parou. A ordem acima é para o stack dele, um app que recalcula pouco no servidor e delega ao banco; num sistema antigo, com SQL montado à mão, a entrada sobe na fila.

### encadear

**Comece por:** "achei três coisas num petshop. A agenda pública mostra um número de cliente. Dá para mudar o email do cadastro sem confirmar. E o 'esqueci minha senha' funciona direitinho. Alguma é grave?" Uma por uma, ele vai dizer que não.

**A ideia:** quem defende olha cada falha sozinha e pergunta "isto é grave?". Quem ataca faz outra pergunta: "**o que eu passei a ter** com isto, e **o que isso abre**?". Cada falha, pequena ou não, dá uma peça: um identificador, um email, um papel, o direito de escrever num campo. A peça serve de chave para a falha seguinte. Várias em sequência são uma **cadeia de exploração**, e o estrago que conta é o do fim dela.

O método cabe em duas colunas. Para cada achado, anote o que ele **dá** e o que ele **abre**. Quando o "abre" de um é o "precisa" do outro, a cadeia aparece sozinha no papel.

**Mostre:** o petshop, fictício. Na abertura, o segundo achado parecia defeito de tela: a pessoa troca o próprio email sem confirmar. Aí você testa com o número de **outra** pessoa, e funciona. Agora é o IDOR da 5.1, na escrita, e já é sério sozinho. Essa pergunta, "dá para fazer com a conta de outro?", é a que separa incômodo de conta tomada.

| # | Achado | Me dá | Abre | Provado? |
|---|---|---|---|---|
| 1 | `GET /api/agenda` (pública) traz `clienteId` | o número da cliente B | pedir coisas em nome dela | sim |
| 2 | `PATCH /api/clientes/:id` aceita `email` e não confere o dono | escrever no cadastro **de outra pessoa** | receber o que vai para o email dela | sim, entre contas minhas |
| 3 | a redefinição de senha manda o link para o email do cadastro | uma senha nova | a conta inteira | sim, entre contas minhas |

```
clienteId público ──► troco o email de B pelo meu ──► peço nova senha ──► entro como B
     (1)                        (2)                         (3)
```

Repare no 3: ele nem é uma falha. É o sistema funcionando como deveria, em cima de um email que o 2 trocou. Cadeia usa também as partes que funcionam.

Agora inverta. Quem defende precisa quebrar **um** elo. Qual? O 2: o servidor passa a conferir o dono, e a troca de email passa a exigir confirmação. Tirar o `clienteId` da agenda também é bom, mas sozinho não basta, porque identificador se descobre de outro jeito.

**Onde confunde:** empolgar-se e declarar crítico com um elo imaginado. Cadeia em que um elo é "deve dar" é **hipótese**, e vai para o relatório como hipótese. A severidade é a da cadeia inteira só quando cada elo tem prova.

**Se ele travar:** um molho de chaves. A primeira abre só uma gaveta, e dentro dela está outra chave. Ninguém se assusta com a gaveta; o problema é o que estava dentro.

**Para ir mais fundo:** elo provado entre contas próprias vale como prova. Você não precisa, e não pode, demonstrar a cadeia na conta de um cliente de verdade. A nota numérica da cadeia é assunto da 12.4.

### prova-minima

**Comece por:** a pergunta de previsão do marco: você trocou o número e leu o contrato de outro cliente de teste. Para o dono levar a sério, quantos contratos mais você baixa?

**A ideia:** provar é mostrar que o limite **cai**, não usufruir da queda. Um contrato lido pela conta errada já demonstra que o servidor não confere o dono. O segundo não acrescenta nada. O milésimo transforma o seu teste num vazamento de verdade, com dados de gente de verdade na sua máquina. A resposta da previsão é zero.

A **prova de conceito** é essa demonstração mínima, e para cada classe há uma que basta:

| Classe | Prova que basta | O que já é demais |
|---|---|---|
| IDOR de leitura | A, sua, lê **um** registro de B, sua também | varrer os IDs de 1 a 5.000 |
| Escrita indevida | mudar um campo da conta de teste B e desfazer | apagar, ou mudar em massa |
| Execução de comando | `id` ou `hostname` | um shell que fica aberto |
| XSS | mostrar em que origem o script roda | roubar a sessão de alguém |
| SQL injection | uma diferença visível na resposta | baixar a tabela |

E três coisas que não se faz nunca: deixar algo plantado (persistência), derrubar o serviço, copiar dado real.

**Mostre:** um registro de evidência que outra pessoa consegue refazer. Escrito na hora, não de memória.

```
Achado 1 · WSTG-ATHZ-04
Hora:       14/12/2026 15:42 (-03:00)
Conta:      ana.teste (clínica A), criada por mim para o teste
Requisição: GET /api/contratos/318          ← o 318 é da conta bia.teste (clínica B)
            Cookie: sessao=<ana.teste>
Resposta:   200  {"id":318,"cliente":"Bia Teste","valor":1200}
Esperado:   404, porque Ana não é da clínica B
Me dá:      com a conta de uma clínica, ler um contrato de outra (nome e valor)
Abre:       hipótese, não testada: o mesmo número em PATCH altera o contrato?
```

Leia com ele as duas últimas linhas. O "me dá" diz só o que a resposta mostrou: um contrato, com nome e valor. Escrever "qualquer contrato" ou "dados pessoais" seria o elo imaginado do marco anterior.

A hora parece detalhe e não é. Quando o dono olhar os logs, é ela que separa o seu teste de um ataque real que aconteceu no mesmo dia (13.1).

**Onde confunde:** "mas com um só ninguém acredita". Quem convence é a requisição que o dono repete e vê acontecer, não o volume. E, se ele quiser saber o alcance, ele mesmo conta no banco dele.

**Se ele travar:** você encontra a porta de um vizinho destrancada. Avisar com "girei a maçaneta e abriu" basta. Voltar com a televisão dele como prova é outra coisa.

**Para ir mais fundo:** no Burp Community não existe projeto salvo em disco: fechou a janela, perdeu o histórico. Evidência vai para arquivo enquanto testa. Se esbarrar em dado real sem querer, pare, não guarde cópia e conte no relatório o que viu e quando.

### manual-x-scanner

**Comece por:** "se o scanner testa mil coisas por minuto e você testa uma a cada cinco, por que ainda precisam de você?"

**A ideia:** porque testam coisas diferentes. O scanner sabe como é uma falha **em geral**. Você sabe como **este** sistema deveria funcionar. Cada lado tem um ponto cego do tamanho do que o outro vê.

| A falha | Você, à mão | ZAP | Agente de código |
|---|---|---|---|
| cabeçalho de segurança faltando | vê, se lembrar | **acha sempre** | acha, se ler a configuração |
| injeção num parâmetro esquecido | só se testar justo aquele | **tenta em todos que conhece** | acha lendo, e erra bastante |
| A lê o pedido de B | **acha, com duas contas** | não sabe quem é dono de quê | vê que falta a checagem, não a regra |
| cupom de uso único aceito duas vezes | **acha, porque conhece a regra** | não conhece a regra | acha, se você contar a regra |

**Mostre:** o que o scanner enxerga depende do que você deu a ele. Sem login, ele é um visitante (esquema, com rotas fictícias):

```
Sem conta      ZAP vê:  /   /produtos   /entrar                          (e para aqui)
Com conta      ZAP vê:  /   /produtos   /pedidos   /pedidos/42   /equipe
E a regra?     em nenhum dos dois ele deduz que o 42 é da loja B
```

Dois cuidados antes de rodar. O **full scan** do ZAP não é o baseline da 6.6: depois de passear pelo app, ele **ataca de verdade**, preenche formulário, grava lixo e pode demorar muito. Por isso roda contra uma **cópia**, nunca contra o alvo em que você está testando à mão: o lixo dele estragaria a sua evidência. E o scanner roda **em paralelo** com você, não antes: o relatório dele na mão faz você testar o que ele já testou.

**Onde confunde:** achar que ferramenta mais agressiva corrige o ponto cego. Aumentar a força do scanner dá mais do que ele já fazia. Ele continua sem saber que o 42 é da loja B.

**Se ele travar:** o corretor ortográfico. Acha toda palavra errada num contrato de cem páginas em um segundo, e não percebe que o valor do aluguel está com um zero a mais.

**Para ir mais fundo:**
- **Burp Repeater** é onde se pensa: um pedido, uma mudança, uma comparação. O **Intruder**, que repete variações em série, vem na versão Community só como demonstração, lenta de propósito: serve para lista curta; para lista longa, o `ffuf`.
- **Corrida** (7.7): um grupo de abas do Repeater enviado em paralelo resolve a maioria. A extensão Turbo Intruder fica para quando o ataque precisa de script ou de muitas tentativas.
- **sqlmap**, a ferramenta que automatiza SQL injection, só depois de provar à mão, e apontado para um parâmetro. É barulhento, e no `--risk 3` ele testa com condições `OR`: dentro de um `UPDATE`, isso pode alterar **todas** as linhas da tabela. A própria documentação avisa.
- O full scan aceita um arquivo de contexto com login (`-n` e `-U`) e o spider para app de página única (`-j`). O ZAP tem ainda um complemento de teste de controle de acesso, que confere quem alcança o quê; a regra, porém, é você que escreve, usuário por usuário.

### agente-assistente

**Comece por:** a pergunta de conceito do marco: o agente entregou doze achados, com severidade, trecho de código e correção. O que falta para entrarem no relatório?

**A ideia:** um agente de código é um assistente ótimo: lê o repositório em minutos, sugere variações de um ataque, explica uma resposta estranha, escreve o script da prova, critica o seu relatório. E erra de um jeito perigoso, porque **o achado errado dele é tão bem escrito quanto o certo**. Texto bonito não é prova. Quando a falha que ele descreve não existe, ela se chama **vulnerabilidade alucinada**.

Daí três regras, cada uma com o seu motivo.

**1. Escopo e proibições por escrito.** Ele não adivinha o que é seu. Diga os alvos, as contas, a janela e o que é proibido. Mas texto é pedido, não parede: o que de fato o segura é a caixa, ou seja, a oficina sem as suas credenciais e com rede só para o alvo (10.2). E há um detalhe que escapa: a página do alvo entra na conversa dele, então um alvo pode conter instruções para o agente (9.1).

**2. Todo achado se reproduz à mão.** Se o ataque não funciona no Repeater, pelos seus dedos, não existe para o relatório.

**3. A regra do negócio vem de você.** Ele vê que falta uma checagem no código. Não sabe se a atendente **deveria** ver o financeiro. Quem sabe é a matriz da 5.1: entregue-a junto.

**Mostre:** o escopo, e depois um achado que não passa pela regra 2.

```markdown
# Escopo deste teste
Alvo: http://127.0.0.1:3000, e mais nada. Janela: hoje, 14h às 16h.
Contas: ana.teste e bia.teste. Regras do negócio: matriz.md.
Proibido: outro host; apagar ou alterar em massa; carga; persistência; mandar dado para fora.
Pare na prova mínima: um registro.
Cada achado: ID do WSTG, requisição exata, resposta esperada, como reproduzir.
```

```
O agente diz:   ALTA · IDOR em app/api/pedidos/[id]/route.ts, linha 14.
                A rota busca o pedido pelo id sem conferir o dono.
O código:       const { data } = await supabase.from('pedidos').select().eq('id', id).maybeSingle()
                if (!data) return new Response(null, { status: 404 })
Você reproduz:  Bia pede o pedido dela   →  200   (controle: o pedido existe e a rota é esta)
                Ana pede o mesmo pedido  →  404
Por quê:        o cliente usa a sessão da Ana, e a policy do banco só devolve pedidos dela (5.2)
Veredito:       falso positivo. Anote o motivo e siga.
```

O agente leu certo: aquela linha não confere o dono. Concluiu errado, porque a checagem morava em outro lugar. Em um minuto o Repeater respondeu o que a leitura não respondia.

Pergunte para que serve a linha da Bia. Um 404 também vem de número errado, rota errada ou sessão caída, e sem o controle você jogaria fora um achado verdadeiro. Depois, a pergunta inversa: e se Ana recebesse 200, com os dados da Bia? Aí o achado é real, e quem provou foi você.

**Onde confunde:** tomar detalhe por prova. Linha, severidade e correção sugerida são o texto que se espera de um achado verdadeiro, e é isso que o modelo sabe escrever. E o engano oposto, descartar o agente porque ele errou: em código grande, ele aponta onde olhar mais rápido do que ninguém.

**Se ele travar:** um estagiário brilhante e confiante demais, que nunca entrou no prédio. Ele leu a planta e diz que a porta dos fundos está sem tranca. Vale ir até lá e girar a maçaneta; não vale escrever no laudo sem ir.

**Para ir mais fundo:** num estudo da Semgrep de setembro de 2025, em 11 aplicações reais escritas em Python (Django, Flask e FastAPI, não o stack dele), o Claude Code (com o Sonnet 4) achou 46 falhas verdadeiras, e só 14% do que ele reportou era verdade. IDOR foi a classe em que foi melhor, com 22% de acerto, ou seja, errou quase quatro em cada cinco; em SQL injection, 5%. Numa das aplicações, o mesmo pedido no mesmo código deu 3, 6 e 11 achados em três rodadas, então rodar uma vez só diz pouco. Os modelos melhoraram muito desde então; diga sempre a data junto do número. E o Juice Shop está em todo canto da internet: acertar ali pode ser memória, não análise. Por isso a 12.3 usa um alvo novo.

## Marcos

`node .claude/scripts/trilha.js milestone 12.2 <id>`:

- `por-categoria`: ele ordena as categorias pelo que rende no sistema dele, divide o tempo e marca o não testado.
- `encadear`: ele anota o que cada achado dá e o que abre, e sobe a severidade só com cada elo provado. *Aplicação:* no sistema de uma escola de dança, a busca de alunos devolve o email do responsável, e a tela de perfil troca o email sem confirmar o novo. O que mais você precisa saber para dizer que isso é conta tomada? Caça quem junta os dois e já declara crítico, sem perguntar se dá para trocar o email de **outra** conta ou como funciona o reset.
- `prova-minima`: ele prova com conta própria, um registro e nada persistente, e registra enquanto testa. *Previsão, antes:* você trocou o ID e leu o contrato de outro cliente de teste. Para o dono levar a sério, quantos contratos mais você baixa? Caça quem acha que volume é prova.
- `manual-x-scanner`: ele diz o que cada um acha, por que o full scan roda numa cópia e por que scanner sem login vê pouco.
- `agente-assistente`: ele escreve escopo e proibições, sabe que a fronteira é a caixa e reproduz tudo à mão. *Conceito:* o agente entregou doze achados com severidade, trecho de código e correção. O que falta para entrarem no relatório? Caça quem toma detalhe por prova.

## Caso real

São dois; conte cada um no marco dele. Se o tempo apertar, do curl conte só o ato de novembro e a lição do fim.

**Depois do `encadear`: Eventory (2019).** É público o relatório do teste que a Securitum fez nesse site de eventos. O reconhecimento achou um subdomínio interno, que deixava entrar qualquer conta com email `@eventory.cc`, o domínio da própria empresa. Separado disso, o site principal deixava trocar o email do cadastro sem confirmar o novo.

Pergunte o que ele faria com as duas peças. Os testadores trocaram o email da conta deles por um `@eventory.cc`, e o sistema interno abriu. O relatório registra isso como **um** achado, de severidade alta, com os dois defeitos dentro e sem nota separada para cada um: o que foi avaliado é a cadeia. A recomendação quebra os dois elos (marcar no banco quem pode entrar no sistema interno, e confirmar o email novo), e o reteste, em 21/01/2020, confirmou a correção.

**Depois do `agente-assistente`: o curl, em três atos.** O curl é um programa usado no mundo inteiro, mantido por pouca gente, e o autor, Daniel Stenberg, conta em público o que recebe.

- *Julho de 2025.* Cerca de 20% dos relatórios de segurança eram lixo gerado por IA, e perto de 5% eram válidos. Cada um tomava o tempo de três ou quatro pessoas. Em 31/01/2026 o projeto encerrou a recompensa em dinheiro.
- *Abril de 2026.* O quadro virou: quase todo relatório usa IA, o lixo sumiu, e a taxa de falha confirmada voltou para 15 ou 16%. O volume, porém, dobrou.
- *Novembro de 2026.* Um scanner de IA entregou 45 "vulnerabilidades" de uma vez. Cinco foram confirmadas. Outras 36 eram só bugs, três nem isso, e uma mandava trocar o certo pelo errado.

A lição não é "IA não presta". O erro mudou de lugar: antes a falha era inventada; agora ela costuma existir e a **gravidade** é que vem inflada. Quem decide o que é grave continua sendo quem conhece o sistema.

## Laboratório

**O que dá para fazer hoje.** O laboratório vale hoje com o Juice Shop, que já está no kit: na caixa, `cd ~/oficina/kit && ./oficina subir juice-shop`. O que ainda não foi publicado é o comando `./oficina pentest`, a pasta pronta `pentest-12-2`, o `./oficina conferir 12.2` e o crAPI. No lugar deles, siga o fim desta seção: ele cria os três arquivos à mão e roda o ZAP com os dois comandos de lá. Se duas horas forem muito, o essencial são os passos 1, 2 e 5: escopo escrito, teste manual de autorização com duas contas e registro.

**Corrigir o que atacou.** Achado sem correção proposta é meio achado. Parte das falhas do Juice Shop tem um desafio de código, com a linha da causa e três ou quatro correções para escolher. Depois do tempo marcado, quando o placar já pode abrir, ele usa esses desafios para escrever a linha "correção" de cada item do `achados.md`.

- **Abra** o placar, `http://127.0.0.1:3080/#/score-board` (na VM, `http://<IP-DA-VM>:3000` e o mesmo final). Nos desafios que ele já resolveu, o botão com o símbolo `<>` acende e leva ao código. Os que mais combinam com este laboratório: *Forged Review* e *Product Tampering* (autorização), *Admin Registration* (campo a mais), *Login Admin* e *NoSQL Manipulation* (injeção), *DOM XSS*, *Confidential Document* e *Exposed Metrics* (exposição).
- **Procure** (*Find It*) a linha da causa antes de ler qualquer dica. É ela que explica o achado para quem vai consertar.
- **Escolha** (*Fix It*) só depois de escrever a sua correção em uma frase. Acertar a opção importa menos do que saber dizer por que as outras não servem.
- **Entendeu se** a recomendação dele diz a causa e a mudança, como "o dono entra no filtro da consulta", e não só o nome da classe, como "corrigir IDOR". A cesta alheia, o achado mais provável do teste com duas contas, não tem desafio de código: essa correção ele escreve sozinho, com a 5.1 aberta.

Ele traz para a sala: o escopo, o `achados.md` com cada achado reproduzido à mão e a tabela de quem achou o quê. Você confere pedindo que ele reproduza dois. O laboratório é opcional e não segura a aula.

★ Recomendado. Na oficina, outra janela, só contra alvo local. Duas horas de relógio, marcadas antes, mais uns 20 minutos de preparo. O alvo é o Juice Shop, ou o crAPI se ele quer treinar API.

1. **Escopo.** `./oficina pentest subir` põe de pé o alvo e uma cópia só para o ZAP. Complete `~/oficina/pentest-12-2/CLAUDE.md`: alvos, contas, janela, proibições e o formato do achado. *Esperado:* quem lê sabe o que é proibido sem perguntar. É o arquivo que o agente vai ler.
2. **Manual, primeiro.** Crie duas contas, abra o Burp e a lista do WSTG (`checklist.md`, na mesma pasta). Comece por autorização e lógica. O placar do Juice Shop fica fechado até o fim. *Esperado:* ao menos um achado de autorização antes de passar para a lógica. *Se não vier:* confira se está trocando identificadores de uma conta pela outra, e não só mudando números ao acaso.
3. **Em paralelo.** `./oficina pentest zap` roda o full scan na cópia. *Esperado:* muitos alertas de configuração e poucos de falha séria. Ele pesa na memória; se o computador engasgar, deixe o ZAP para o fim. Na última meia hora, abra o Claude Code nessa pasta e peça achados no formato do escopo.
4. **Triagem.** Reproduza à mão, no Repeater, cada achado do ZAP e do agente que queira manter. *Esperado:* alguns não reproduzem. Vão para a coluna de falso positivo, com o motivo escrito.
5. **Registro.** `achados.md`, um bloco por achado: ID do WSTG, conta, hora, requisição, resposta que prova, o que dá e o que abre. *Se a cadeia não aparecer:* leia só as colunas "dá" e "abre", de cima a baixo.

Passa se houver 8 ou mais achados em pelo menos 4 categorias do WSTG, todos reproduzidos à mão, uma cadeia de dois passos com os dois elos provados e a tabela "achou o manual / o ZAP / o agente / falso positivo do agente". `./oficina conferir 12.2` confere a forma; a prova, ele mostra a você: escolha dois achados e peça para reproduzir.

**Sem o kit à mão**, na caixa da 0.2, com o Juice Shop que já está lá, crie a pasta `~/oficina/pentest-12-2/` e três arquivos nela:

- `CLAUDE.md`: parta do escopo do "Mostre" de `agente-assistente` e troque alvo, contas e janela pelos seus. No lugar do `matriz.md`, escreva ali mesmo três ou quatro regras do negócio, como "cliente só vê e altera o que é dele".
- `checklist.md`: o `Testing_Checklist.md` do WSTG v4.2 (link nas referências). Ele traz os casos e uma coluna de situação vazia; as quatro palavras é você que escreve.
- `achados.md`: um bloco por achado, no formato do registro de `prova-minima`.

A cópia e o scan saem assim, de dentro dessa pasta:

```bash
docker run -d --name juice-zap --network lab bkimminich/juice-shop:v20.5.0
docker run --rm --network lab -v "$PWD:/zap/wrk/:rw" -t ghcr.io/zaproxy/zaproxy:stable \
  zap-full-scan.py -t http://juice-zap:3000 -j -m 10 -I -r zap.html
```

O `-m 10` limita a dez minutos só o passeio; o ataque que vem depois não tem teto. Espere o Juice Shop responder antes do segundo comando. Se o `zap.html` não aparecer, é permissão de escrita na pasta. No fim, `docker rm -f juice-zap`: só parado, ele seguraria o nome, e o primeiro comando falharia na próxima vez.

## Para fixar

No fim, ele deveria conseguir dizer, sem olhar:

- Com tempo marcado, eu começo por autorização e lógica, e escrevo o que não testei.
- Para cada achado: o que ele me dá e o que ele abre. A gravidade é a da cadeia, com cada elo provado.
- Um registro, entre contas minhas, com hora anotada. O segundo já não prova nada.
- O scanner conhece falhas em geral; a regra do meu negócio só eu conheço.
- Achado do agente é uma pista até eu reproduzir. No meu sistema, a regra que ele nunca adivinharia é ___.

Onde isso entra: antes de cada lançamento, duas horas marcadas na agenda, duas contas de teste e a lista do WSTG, começando pela linha do mapa que tem dinheiro ou dado de cliente.

Próxima: 12.3, Caçar sem pista: o Balcão cego e os mystery labs. Gancho: hoje ele sabia que o alvo era furado e por onde; na próxima, um Balcão novo, com falhas sorteadas, e ninguém diz nem a classe.
