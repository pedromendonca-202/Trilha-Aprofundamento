---
name: aula-12-3
description: Aula 12.3, Caçar sem pista. Como atacar um alvo sem saber a classe nem o lugar da falha, com mapa, hipóteses testáveis, comparação de respostas, variações do que já se conhece e quebra de regras do negócio, contra o Balcão cego e os mystery labs da PortSwigger. Carregue apenas quando o estado indicar esta aula.
user-invocable: false
---

# Aula 12.3: Caçar sem pista: o Balcão cego e os mystery labs

**Goal:** o aluno ataca um alvo sem saber a classe nem o lugar das falhas: parte do mapa de superfície, escreve hipóteses com resultado esperado, lê a diferença entre respostas, procura o conhecido em outro lugar e a regra de negócio que ninguém protegeu, e fecha com achados provados e a lista honesta do que não testou.

Contexto para discorrer, do seu jeito: abra comparando dois pedidos. "Nesta tela que importa uma imagem por endereço existe um SSRF; ache." E: "aqui está um sistema; ache o que houver." O primeiro é um exercício. O segundo é o que o atacante de verdade recebe, e também o que o aluno recebe quando olha para o próprio sistema na véspera do lançamento. Até hoje toda aula deu o primeiro tipo de pedido. Saber que a falha existe, de que tipo é e em que tela mora resolvia a maior parte do trabalho.

Sem o bilhete, quem só treinou com rótulo trava. Abre o alvo, cola aspas e `<script>` em todo campo, não acha nada em vinte minutos e conclui que está seguro. A aula ensina o que pôr no lugar disso, na ordem em que se usa: entender o sistema, transformar suspeita em teste, ler a diferença entre duas respostas, procurar o parente da falha conhecida, e terminar dizendo o que se achou e o que não se olhou.

É sala com laboratório longo. A matriz (5.1), a lógica (7.6), o mapa (12.1), a prova mínima, a cadeia e o agente (12.2) já foram dados: retome, não reensine. Fica para depois: o vetor CVSS e o relatório completo (12.4), perceber este ataque pelos logs (13.1) e o teste às cegas no sistema dele (PF).

## Antes de começar

Uma regra para você, tutor. O Balcão cego é sorteado e você não sabe o que saiu. Não especule quais falhas podem estar nele, não liste candidatas e não confirme palpite antes de o relatório estar entregue: diga "teste e me mostre". Se ele travar no laboratório, devolva uma das cinco perguntas do marco `hipoteses`, nunca uma rota. Os exemplos desta aula são de um sistema inventado, uma academia de escalada, e não são dica.

Para ele, quatro ideias que já apareceram:

- **Mapa de superfície** (12.1): a lista de papéis, rotas, parâmetros, onde está o dinheiro e onde a autorização é decidida. É a matéria-prima de hoje.
- **Matriz de autorização** (5.1): a tabela de quem pode fazer o quê. Sem ela, não dá para dizer se um acesso é falha ou regra.
- **Prova mínima** (12.2): mostrar que o limite cai com contas suas e um registro só, anotando requisição, resposta e hora.
- **Repeater** (2.1): a ferramenta do Burp que reenvia uma requisição depois de você mudar um pedaço.

## Como explicar

### sem-pista

**Comece por:** a pergunta de previsão do marco, a dos dois testadores na pousada. Deixe ele escolher um lado e dizer por quê.

**A ideia:** atacar sem que ninguém diga a classe nem o lugar da falha chama-se **teste às cegas**. Nele, a lista de payloads rende pouco. Um payload responde a uma pergunta estreita: "este campo quebra se eu mandar um texto estranho?". Vale perguntar, e as ferramentas da 12.1 perguntam bem. Só que boa parte das falhas que custam caro não usa texto estranho. Trocar um número na URL, desmarcar duas vezes, pular uma tela: para o servidor, são pedidos comuns, bem formados. Quem não entendeu o sistema olha para um desses e não vê nada de errado, porque não sabe o que seria o certo.

Por isso a ordem se inverte. Primeiro você usa o sistema como cliente, com o proxy ligado, e responde a três perguntas: o que ele vende? Quem usa, e o que cada um pode? O que seria um desastre para o dono? Só depois vem o ataque.

**Mostre:** as mesmas três horas, numa academia de escalada que vende pacotes de aulas pelo site.

```
        Testador A: payload primeiro              Testador B: uso primeiro
00:00   cola ' e <script> em 30 campos            compra um pacote de 10 aulas, marca uma, desmarca
00:30   tudo volta tratado; tenta outra lista     anota: marcar tira 1 crédito, desmarcar devolve 1
01:00   o scanner termina: cabeçalho ausente      pergunta: e se eu desmarcar a mesma aula duas vezes?
01:10   tenta a terceira lista                    o pedido repetido devolve outro crédito: 11 aulas
03:00   "não achei nada"                          achado provado, e mais nove hipóteses testadas
```

O pedido que B mandou é idêntico ao que a tela manda. Nenhuma lista de payloads o contém, porque ele só é errado *nessa* academia, por causa da regra do crédito.

Uma divisão que funciona em três horas: 40 minutos de uso normal e mapa, 20 de hipóteses, 90 de teste, 30 de evidência e relatório. É proposta, não norma; o que não muda é entender antes de atacar.

**Onde confunde:** achar que os 40 minutos de uso são tempo perdido, porque nada foi "atacado". São eles que produzem as perguntas. E ler vinte minutos sem resultado como "está seguro": não achar diz algo sobre o que você testou, não sobre o sistema.

**Se ele travar:** a diferença entre a lista do capítulo e a prova. Na lista de Pitágoras, todo exercício se resolve com Pitágoras. Na prova, metade da dificuldade é descobrir qual ferramenta cabe. A analogia quebra num ponto: na prova toda questão tem resposta; aqui ninguém garante que haja falha onde você está olhando, e por isso existe o teto de tempo do próximo marco.

**Para ir mais fundo:** quem certifica gente pensa igual. A PortSwigger esconde o título e a descrição de um laboratório sorteado e chama isso de *mystery lab*; a preparação para o exame dela (BSCP) exige resolver cinco, de nível practitioner. A justificativa está na página: saber explorar uma falha não adianta a quem não sabe achá-la.

### hipoteses

**Comece por:** duas anotações num caderno. "Testar IDOR." E: "como aluna, abrir a avaliação física de outra aluna trocando o número; deveria negar; suspeito porque o número é sequencial." Pergunte qual das duas ele consegue riscar da lista em cinco minutos.

**A ideia:** uma suspeita só é útil se puder dar errado. Para isso ela precisa de quatro partes:

1. **Papel:** com que conta eu faço isso?
2. **Ação:** que pedido eu mando?
3. **Esperado:** o que um servidor seguro responderia?
4. **Motivo:** o que, no mapa, me fez desconfiar?

Com as quatro, o teste termina em "confirmada" (a falha existe) ou "negada" (o servidor se defendeu). Sem a terceira, você fica olhando uma resposta sem saber se ela é boa.

De onde elas vêm? De cinco perguntas feitas ao mapa. A pergunta é sempre a mesma; a resposta muda de sistema para sistema:

| Pergunta ao mapa | Onde olhar | Na academia |
|---|---|---|
| Onde o servidor **confia no cliente**? | preço, papel, ID de dono, campo escondido, etapa "já cumprida" | a compra do pacote manda o preço no corpo? |
| Onde **duas pessoas se cruzam**? | dono e atendente, loja A e loja B, quem compra e quem vende | a instrutora de uma unidade vê as alunas da outra? |
| Onde há **dinheiro, crédito ou contagem**? | negativo, zero, repetido, ao mesmo tempo | desmarcar duas vezes devolve dois créditos? |
| Onde **algo de fora entra**? | o que é buscado, mostrado, interpretado ou aberto num programa | a observação da aluna aparece na tela da instrutora? |
| Onde o **fluxo tem etapas**? | pular, repetir, voltar, trocar a ordem | dá para marcar aula sem ter assinado o termo de risco? |

Depois, ordene: primeiro o que faria mais estrago e custa pouco para testar. E dê um teto a cada uma. Quinze minutos sem sinal novo: anote o que tentou e passe para a próxima. Existe um terceiro resultado, **"aberta"**: o tempo acabou antes da resposta. Não é negada, porque você não viu o servidor se defender.

**Mostre:** uma entrada de `hipoteses.md`, do começo ao fim.

```
H4  papel      instrutora da unidade Centro (conta de teste 3)
    ação       GET /api/avaliacoes/88, de uma conta de aluna que eu criei na unidade Norte
    esperado   403 ou 404
    motivo     o mapa mostra a rota por número, e a tela só lista as da unidade dela
    estrago    alto (dado de saúde)      custo  2 min      teto  15 min
    controle   o mesmo pedido com a instrutora da Norte: 200; o 88 existe e a rota é esta
    resultado  NEGADA às 15:42. Com a instrutora do Centro veio 404, e a tela dela abre normal:
               a sessão está viva.
    depois     alterar a 88 (PATCH) é outra hipótese, a H5, com o próprio controle
```

Olhe a linha do **controle**. Um 404 também vem de número errado, rota errada ou sessão caída. Antes de escrever "negada", faça o mesmo pedido com quem pode. Se também falhar, o errado é o seu teste. Com o controle feito, "negada" também é trabalho: dá para escrever, com prova, que aquela porta foi testada.

**Onde confunde:** "procurar XSS" e "ver se tem IDOR" parecem hipóteses e são nomes de classe. Não dizem quem, onde nem o que se espera. O conserto é perguntar: com que conta, em que pedido, e o que deveria acontecer?

**Se ele travar:** peça que ele complete uma frase só: "**como** ___, **se eu** ___, **o servidor deveria** ___; **suspeito que** ___". Ofereça o papel e deixe o resto com ele.

**Para ir mais fundo:** largar uma hipótese no teto não é desistir. Muitas só se resolvem depois, quando outra prova revela um ID ou um email que faltava; releia as abertas a cada achado novo. O WSTG entra no fim, para conferir a cobertura: percorra as doze categorias e marque onde nenhuma hipótese chegou. Na introdução da parte de lógica de negócio, ele mesmo diz que esse tipo de falha não se acha com scanner, porque depende de conhecer o processo de quem usa.

### comparar

**Comece por:** "você mandou o pedido e voltou 200. Isso é bom ou ruim?". Não há resposta, e é aí que ele precisa chegar: 200 em relação a quê?

**A ideia:** sem pista, o sinal quase nunca é um erro gritante. É uma diferença, ou uma igualdade onde deveria haver diferença. Então não se lê uma resposta sozinha, leem-se duas. Troque uma coisa por vez, para saber o que causou a mudança. Isso tem nome, **análise diferencial**:

| Mesmo pedido, mudando só... | O que revela |
|---|---|
| a conta, com o mesmo papel | uma pessoa alcança o que é da outra |
| o papel | quem pode menos faz o que é de quem pode mais |
| a sessão: nenhuma | a rota nem confere login |
| a sessão: uma já encerrada | sair não encerra nada no servidor (4.2) |
| um campo a menos, ou a mais | o servidor confia no que deveria conferir |

Antes de comparar, mande **o mesmo pedido duas vezes**, sem mudar nada. O que mudar sozinho (hora, token, código aleatório) é ruído. Essa é a **linha de base**; sem ela, todo ruído parece achado. Só então olhe, nesta ordem: código, tamanho, campos do corpo, tempo.

**Mostre:** a avaliação 88 é da Ana. Ana e Beto são contas de teste suas.

```http
GET /api/avaliacoes/88            sessão da Ana
200  {"id":88,"aluna":"Ana","peso":61,"meta":"subir um 6a","gerado_em":"10:02:11","ref":"k3f9"}

GET /api/avaliacoes/88            sessão da Ana, de novo      ← linha de base
200  {"id":88,"aluna":"Ana","peso":61,"meta":"subir um 6a","gerado_em":"10:02:14","ref":"p0x2"}
     mudaram gerado_em e ref: ruído, ignore os dois daqui em diante

GET /api/avaliacoes/88            sessão do Beto              ← o teste
  resposta possível 1:  200  {"id":88,"aluna":"Ana","peso":61, ...}    a falha está no corpo
  resposta possível 2:  200  {"avaliacao":null}                        negou, com código 200
```

As duas respostas possíveis têm o mesmo código. Quem separa uma da outra é o corpo.

Mais duas diferenças que contam segredo. Um `404` para o número que não existe e um `403` para o que existe dizem quais números existem (5.1). E um campo interno que volta no JSON, como `"papel":"aluno"`, costuma ser um campo que a rota de escrita aceita (7.1): copie-o para o pedido de alteração da **sua** conta, mude o valor, leia de novo e veja se gravou.

**Onde confunde:** duas coisas. "200 é falha, 403 é defesa": muita rota nega com 200 e uma lista vazia. E "os dois papéis recebem o mesmo, logo é falha": pode ser a regra. Comparar mostra o que o sistema *faz*; só a matriz diz o que ele *deveria* fazer.

**Se ele travar:** o jogo dos sete erros. Ninguém acha erro olhando um desenho só. A analogia quebra aqui: no jogo toda diferença foi posta de propósito; na resposta, metade é relógio andando, e por isso você manda o mesmo pedido duas vezes antes.

**Para ir mais fundo:** o Comparer do Burp destaca a diferença entre duas respostas, por palavra ou por byte. A extensão Autorize repete cada pedido seu com a sessão de um papel mais fraco, e sem sessão, e marca o que passou; use como lista de candidatos, porque ela também não conhece a matriz. Tempo serve quando código e corpo são iguais: um pedido que demora mais pode ter chegado mais longe, mas meça várias vezes antes de acreditar, porque a rede varia. E o JavaScript do site é o segundo mapa: procure `/api/` nos arquivos e você acha rotas que o seu papel não vê em tela nenhuma.

### variacoes-e-ineditas

**Comece por:** "você relatou que qualquer aluna lia a avaliação de outra. O dev corrigiu e fechou o chamado. Onde você olha agora?"

**A ideia:** quem corrige uma falha corrige **aquela linha**. Só que o erro não nasceu naquela linha: nasceu de um jeito de escrever, e a mesma pessoa, ou o mesmo agente, repetiu o jeito em outros arquivos. A falha conhecida tem parentes. Para achá-los, pegue o que você já sabe e troque uma peça por vez:

| Troque... | Pergunte |
|---|---|
| o **verbo** | a leitura confere; e a alteração? e a exclusão? |
| o **recurso** | a avaliação confere; e o comentário, o anexo, o recibo? |
| o **caminho** até o mesmo dado | a tela confere; e o PDF, o email, o relatório, a notificação? |
| o **momento** | agora confere; e depois do logout, da troca de papel, do vencimento? |

**Mostre:** a correção e o parente, no mesmo projeto.

```ts
// GET /api/avaliacoes/[id]: corrigido depois do relatório
await db.query('select * from avaliacoes where id = $1 and aluna_id = $2', [id, usuario.id])

// DELETE, vinte linhas abaixo, escrito no mesmo dia e do mesmo jeito
await db.query('delete from avaliacoes where id = $1', [id])        // ninguém olhou
```

Isso cobre o conhecido em outro lugar. Falta o que não tem nome de classe. Para esse, não comece pela técnica; comece pelo negócio. Escreva uma frase com **nunca**, liste as ações que o sistema oferece e tente montar com elas o que a frase proíbe:

```
Nunca pode acontecer:  alguém terminar com mais aulas do que comprou.
Peças que o sistema dá: comprar, marcar, fazer a aula, desmarcar, transferir pacote para outra pessoa.
Tentativas:  desmarcar a mesma aula duas vezes
             fazer a aula e só depois desmarcar: uma feita, e as dez de volta
```

Outros negócios, mesma forma: um vale-presente nunca rende mais do que custou; dois hóspedes nunca ficam com o mesmo quarto; ninguém dá desconto a si mesmo.

**Onde confunde:** "inédita" soa como técnica que ninguém viu. Quase sempre são peças banais numa ordem que ninguém imaginou. E há uma fonte pronta: a coluna "o que isso abre" das anotações da 12.2. Dois achados pequenos em que um entrega o que o outro precisa formam uma cadeia.

**Se ele travar:** faça uma pergunta só: "no seu sistema, o que faria o dono te ligar de madrugada?". A resposta já é a frase com "nunca"; falta listar as peças.

**Para ir mais fundo:** as quatro trocas valem também do lado de quem defende. Corrigiu uma falha, procure o padrão no código inteiro antes de fechar o chamado, e escreva o teste para o padrão, não para a rota (8.5, 15.1).

### fechar

**Comece por:** dois relatórios dizem "não encontramos falhas na área financeira". Num deles houve oito testes; no outro, acabou o tempo. Pergunte se o dono consegue saber qual ele comprou.

**A ideia:** no fim do teste, tudo o que está no caderno cai em uma de quatro caixas, e as quatro vão para o relatório:

```
Achado        confirmei, com prova mínima          → severidade em uma frase, causa provável, correção
Negado        o servidor se defendeu, e o mesmo    → cobertura: diga o que foi testado
              pedido funciona com quem pode
Aberto        comecei e não concluí, com ou sem    → diga o que tentei, o que vi e o que faltou
              um sinal estranho
Não testado   nem abri                             → limite: diga o porquê
```

As duas últimas são as que todo mundo omite, por vergonha. São elas que permitem ao dono decidir se manda testar de novo.

**Mostre:** a seção que o laboratório exige.

```
Onde o teste não chegou
- Renovação automática de pacote: só acontece no dia 1º; não deu para observar no período.
- Aplicativo do instrutor: fora do escopo combinado.
- Relatório mensal: duas hipóteses negadas (troca de unidade, sem sessão); PDF não testado.
- Aberto: POST /api/agenda demorou 4 s em 2 de 10 tentativas com a mesma data; causa não encontrada.
```

**Onde confunde:** tratar "não achei" como "não há". É o caso negativo da 1.1: para dizer que não há, você teria de ter tentado todos os caminhos. Ausência de achado nunca prova ausência de falha; ela diz até onde você foi.

**Se ele travar:** pense em quem procura uma chave perdida em casa. "Não está na sala nem no quarto; não olhei a garagem" ajuda quem vai continuar. "Não achei" faz a pessoa começar do zero.

**Para ir mais fundo:** auditoria profissional faz isso em público. No relatório da X41 sobre o Backstage (2022), a seção *Coverage* repete as cinco perguntas do escopo e diz, de uma delas, que não foi respondida, porque o cliente trocou aquela parte por um reteste. O vetor CVSS de cada achado fica para a 12.4; hoje basta a frase que diz quem consegue fazer o quê.

## Marcos

`node .claude/scripts/trilha.js milestone 12.3 <id>`:

- `sem-pista`: ele explica o que muda quando ninguém diz a classe e divide o tempo começando pelo entendimento. *Previsão, antes:* dois testadores têm três horas no mesmo sistema de uma pousada. Um abre o scanner e a lista de payloads no minuto um; o outro passa quarenta minutos reservando, cancelando e mudando datas. Quem acha mais do que importa, e por quê? Caça quem mede trabalho pela quantidade de payload.
- `hipoteses`: ele escreve hipóteses com papel, ação, resultado esperado e motivo, a partir das cinco perguntas, dá teto a cada uma e só escreve "negada" depois do controle. *Aplicação:* numa locadora de ferramentas on-line, o cliente reserva, paga o sinal, retira e devolve. Escreva três hipóteses. Caça quem escreve "testar XSS" ou "ver se tem IDOR": isso é classe, não hipótese.
- `comparar`: ele monta os pares, tira a linha de base e lê código, corpo, tamanho e tempo. *Conceito:* como dono, `GET /relatorio` devolve 200; como atendente, também 200. Há falha? Boa resposta: ainda não dá para saber; falta ler os dois corpos e falta a regra que diz se o atendente pode ver o relatório. Caça quem decide pelo código sem ler o corpo e sem saber o que a regra manda.
- `variacoes-e-ineditas`: ele aplica as quatro trocas a uma falha conhecida e escreve duas coisas que nunca podem acontecer no sistema dele.
- `fechar`: ele entrega achado com prova e diz, à parte, o que testou sem achar e o que não testou.

## Laboratório

**O que dá para fazer hoje.** A parte (b) vale como está, no [Mystery lab challenge](https://portswigger.net/web-security/mystery-lab-challenge), gratuito, da PortSwigger, no nível Practitioner (o médio). O Balcão cego da parte (a) ainda não foi publicado. O método dela ele aplica hoje numa cópia local de um projeto dele, com dado inventado e duas contas:

- **Conferir:** sem abrir o código, faça o mapa e escreva dez hipóteses com papel, ação e resultado esperado. Teste cada uma e marque confirmada, negada ou aberta.
- **Corrigir:** cada hipótese confirmada, na causa, procurando o mesmo erro em outras rotas.
- **Como saber que ficou certo:** o mesmo pedido agora é recusado, e quem pode fazer aquilo continua podendo.

Ele traz para a sala: o `mapa.md`, o `hipoteses.md` com os resultados, a seção "Onde o teste não chegou" e os mystery labs que resolveu. Sem projeto, a parte (b) basta. O laboratório é opcional e não segura a aula.

Na oficina, outra janela. É ★, e é o treino mais parecido com a vida real da trilha. Reserve três horas seguidas para a parte (a); a (b) cabe em outro dia.

**(a) O Balcão cego.**

1. **Sorteie.** `./balcao cego sortear` gera um Balcão novo, com 6 a 8 falhas de um conjunto maior, sem marcador nem histórico, e guarda o gabarito cifrado. `./balcao cego url` e `./balcao cego contas` dão endereços e contas (duas lojas, com papéis). *Esperado:* só a semente e a confirmação na tela, e todas as contas entram. Se uma não entrar, é defeito do kit, não pista: sorteie de novo antes de ligar o relógio.
2. **Ligue o relógio.** `./balcao cego comecar`. As duas primeiras horas são só por fora, como atacante: navegador, Burp, ffuf. Na última, ele pode ler o código. Marque em cada achado como chegou.
3. **Escreva enquanto testa.** Em `~/oficina/evidencias/cego/`: `mapa.md`, `hipoteses.md` (cada uma com resultado: confirmada, negada com o controle, ou aberta) e `relatorio.md`, com um bloco por achado e a seção "Onde o teste não chegou". *Esperado:* ao fim da primeira hora, mapa pronto e umas dez hipóteses, mesmo sem achado. Se ele já está em payload e o caderno está vazio, volte às cinco perguntas.
4. **O agente** pode ajudar, com o escopo da 12.2, numa pasta que só tem o alvo. Ele não recebe o repositório da trilha nem o do kit.
5. **Entregue e abra.** `./balcao cego entregar` congela o relatório. Só então você abre `trilha/cego-chave.txt`, aqui na sala, e dá a chave a ele: `./balcao cego abrir <chave>` mostra o gabarito e o exploit de cada falha. Se o `entregar` recusar, falta o `relatorio.md` ou a seção do passo 3.
6. **Aprenda com o que escapou.** Para cada falha perdida, uma linha: que pergunta teria levado a ela?

**(b) Três mystery labs** da PortSwigger, nível practitioner, de qualquer categoria, com título e descrição escondidos. A conta é gratuita e dele; a plataforma autoriza o ataque aos próprios labs. Não revele a categoria antes de vinte minutos. Alguns labs dependem do Burp Collaborator, que não vem no Burp Community: se for o caso, sorteie outro, e aquele não conta.

Passa se ele achar ao menos metade das falhas sorteadas com prova reproduzível, incluir ao menos uma que não foi aula e resolver dois dos três mystery labs. Se ficar abaixo, não é reprovação: sorteie outra semente daqui a uma semana, começando pela pergunta que mais faltou na linha do passo 6.

Sem o Balcão à mão, a parte (b) funciona sozinha, e o método da (a) vale numa cópia local de um sistema dele, com dado fictício: mapa, dez hipóteses e a seção "Onde o teste não chegou".

## Para fixar

No fim, ele deveria conseguir dizer, sem olhar:

- Sem pista, eu começo usando o sistema; o payload vem depois da pergunta.
- Hipótese tem papel, ação, resultado esperado e motivo, e termina em confirmada, negada ou aberta. "Negada" só depois de o mesmo pedido funcionar com quem pode.
- Uma resposta sozinha não diz nada: eu comparo duas, depois de medir o que muda sozinho.
- Corrigi uma falha? Troco o verbo, o recurso, o caminho e o momento, e procuro os parentes.
- No meu sistema, o que nunca pode acontecer é ___, e eu ainda não testei ___.

Onde isso entra: antes de lançar, uma rodada às cegas no próprio sistema, sem partir da lista do que já foi corrigido, e o registro de onde o teste não chegou.

Próxima: 12.4, Relatório, severidade, priorização e divulgação. Gancho: ele tem achados provados num caderno que só ele entende; na próxima, o dono precisa entender, o dev precisa reproduzir, e alguém vai perguntar o que corrigir primeiro.
