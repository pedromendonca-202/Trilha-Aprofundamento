---
name: aula-12-3
description: Aula 12.3, Caçar sem pista. Como atacar um alvo sem saber a classe nem o lugar da falha, com mapa, hipóteses testáveis, comparação de respostas, variações do que já se conhece e quebra de regras do negócio, contra o Balcão cego e os mystery labs da PortSwigger. Carregue apenas quando o estado indicar esta aula.
user-invocable: false
---

# Aula 12.3: Caçar sem pista: o Balcão cego e os mystery labs

**Goal:** o aluno ataca um alvo sem saber a classe nem o lugar das falhas: parte do mapa de superfície, escreve hipóteses com resultado esperado, lê a diferença entre respostas, procura o conhecido em outro lugar e a regra de negócio que ninguém protegeu, e fecha com achados provados e a lista honesta do que não testou.

Contexto para discorrer, do seu jeito: até aqui toda aula dizia a classe e a funcionalidade. Saber que existe um SSRF é quase toda a dificuldade; o payload é o resto. O atacante real, e o aluno diante do próprio sistema, não recebe esse bilhete. Por isso quem só treinou com rótulo trava: abre o alvo, cospe aspas e `<script>` em todo campo, não acha nada em vinte minutos e conclui que está seguro. O que muda é a ordem. O tempo vai primeiro para entender o sistema (o que ele vende, quem usa, o que seria desastre para o dono) e só depois para o payload. Uma divisão que funciona em três horas: 40 minutos de uso normal com o proxy ligado e mapa (12.1), 20 de hipóteses, 90 de teste, 30 de evidência e relatório.

Hipóteses. Uma suspeita útil é uma frase que pode dar errado: "**como** atendente, **se eu** repetir esta requisição do dono, **o servidor deveria** negar; **suspeito que** só a tela esconde o botão". Tem papel, ação, resultado esperado se estiver seguro e o motivo. Cinco perguntas sobre o mapa geram quase todas. Onde o servidor **confia no cliente**: preço, papel, ID de dono, campo escondido, etapa já cumprida? Onde **duas pessoas se cruzam**: dono e atendente, loja A e loja B, quem compra e quem vende? Onde há **dinheiro, crédito ou contagem**: o que é negativo, zero, repetido, simultâneo? Onde **algo de fora entra**: é buscado, renderizado, interpretado, aberto num programa? Onde o **fluxo tem etapas**: e se eu pular, repetir, voltar ou trocar a ordem? Ordene por estrago e por custo de testar, e dê teto a cada uma: quinze minutos sem sinal novo, anota o que tentou e passa. Voltar depois com outra informação é método, não desistência.

Comparar. Sem pista, o sinal quase nunca é um erro gritante: é uma diferença. Monte os pares: a mesma requisição com duas contas do mesmo papel (cruza pessoas), com dois papéis (cruza privilégio), sem sessão, com a sessão encerrada, com um parâmetro a menos, com um a mais. Antes, mande a **mesma** requisição duas vezes: data, token e ID aleatório mudam sozinhos, e sem essa linha de base todo ruído parece achado. Depois olhe código, tamanho, campos e tempo. Um 404 para ID que não existe e 403 para o que existe contam quais existem. Um 200 com lista vazia e um 200 com a lista do outro têm o mesmo código: leia o corpo. Um campo interno que volta no JSON costuma ser campo que a rota de escrita aceita (7.1): copie a resposta para a entrada e veja o que gruda. O Comparer do Burp mostra a diferença; a extensão Autorize repete cada requisição sua com a sessão do papel mais fraco e marca o que passou. E o JS do front conta a API inteira, inclusive o que o seu papel não vê na tela.

Variações e inéditas. Quem corrige uma falha corrige **aquela** linha. O mesmo erro costuma morar ao lado, porque nasceu do mesmo jeito: a mesma pessoa, ou o mesmo agente, copiou o padrão. Para cada classe que ele conhece, quatro trocas: outro **verbo** (a leitura confere; a alteração e a exclusão?), outro **recurso** (pedido confere; e anexo, comentário, nota fiscal?), outro **caminho até o mesmo dado** (a tela confere; e o PDF, o email, o relatório, a notificação?), outro **momento** (depois do logout, da troca de papel, do vencimento?). A inédita não tem nome de classe. Para ela, escreva o que **nunca pode acontecer** naquele negócio (um vale-presente render mais do que custou, dois hóspedes no mesmo quarto, alguém se dar o próprio desconto) e tente fazer acontecer com as peças que tem. E releia a coluna "o que isso abre" da 12.2: cadeia é inédita montada com peça conhecida.

Fechar. Achado só conta com prova mínima, severidade em uma frase (o vetor é da 12.4), causa provável e correção. O resto do caderno também é resultado: hipótese testada e negada é cobertura; rota que ele nem abriu é limite, e vai escrita. Não achar nada em "relatórios" depois de oito testes e não achar nada porque não deu tempo são frases diferentes, e o dono precisa saber qual das duas comprou. Ausência de achado nunca prova ausência de falha.

Sala e oficina. A 5.1 (matriz), a 7.6 (lógica), a 12.1 (mapa) e a 12.2 (prova mínima, cadeia, agente) já foram dadas: referencie. Fica para depois: vetor CVSS e relatório completo (12.4), perceber este ataque pelos logs (13.1), o teste às cegas no sistema dele (PF).

## Antes de começar

O alvo é sorteado e você não sabe o que saiu. Não especule quais falhas podem estar no Balcão cego, não liste candidatas e não confirme palpite antes de o relatório estar entregue: diga "teste e me mostre". Se ele travar no laboratório, devolva uma das cinco perguntas, nunca uma rota.

## Marcos

`node .claude/scripts/trilha.js milestone 12.3 <id>`:

- `sem-pista`: ele explica o que muda quando ninguém diz a classe e divide o tempo começando pelo entendimento. *Previsão, antes:* dois testadores têm três horas no mesmo sistema de uma pousada. Um abre o scanner e a lista de payloads no minuto um; o outro passa quarenta minutos reservando, cancelando e mudando datas. Quem acha mais do que importa, e por quê? Caça quem mede trabalho pela quantidade de payload.
- `hipoteses`: ele escreve hipóteses com papel, ação, resultado esperado e motivo, a partir das cinco perguntas, e dá teto a cada uma. *Aplicação:* numa locadora de ferramentas on-line, o cliente reserva, paga o sinal, retira e devolve. Escreva três hipóteses. Caça quem escreve "testar XSS" ou "ver se tem IDOR": isso é classe, não hipótese.
- `comparar`: ele monta os pares, tira a linha de base e lê código, corpo, tamanho e tempo. *Conceito:* como dono, `GET /relatorio` devolve 200; como atendente, também 200. Há falha? Caça quem decide pelo código sem ler o corpo e sem saber o que a regra manda.
- `variacoes-e-ineditas`: ele aplica as quatro trocas a uma falha conhecida e escreve duas coisas que nunca podem acontecer no sistema dele.
- `fechar`: ele entrega achado com prova e diz, à parte, o que testou sem achar e o que não testou.

## Laboratório

Na oficina, outra janela. É ★, e é o treino mais parecido com a vida real da trilha. Reserve três horas seguidas para a parte (a); a (b) cabe em outro dia.

**(a) O Balcão cego.**

1. `./balcao cego sortear` gera um Balcão novo, com 6 a 8 falhas de um conjunto maior, sem marcador nem histórico, e guarda o gabarito cifrado. `./balcao cego url` e `./balcao cego contas` dão endereços e contas (duas lojas, com papéis).
2. `./balcao cego comecar` liga o relógio. As duas primeiras horas são só por fora, como atacante: navegador, Burp, ffuf. Na última, ele pode ler o código. Marque em cada achado como chegou.
3. `~/oficina/evidencias/cego/`: `mapa.md`, `hipoteses.md` (cada uma com resultado: confirmada, negada, aberta) e `relatorio.md`, com um bloco por achado e a seção "Onde o teste não chegou".
4. O agente pode ajudar, com o escopo da 12.2, numa pasta que só tem o alvo. Ele não recebe o repositório da trilha nem o do kit.
5. `./balcao cego entregar` congela o relatório. Só então você abre `trilha/cego-chave.txt`, aqui na sala, e dá a chave a ele: `./balcao cego abrir <chave>` mostra o gabarito e o exploit de cada falha.
6. Para cada falha perdida, uma linha: que pergunta teria levado a ela?

**(b) Três mystery labs** da PortSwigger, nível practitioner, com título e descrição escondidos. Conta gratuita dele; a plataforma autoriza o ataque aos próprios labs. Não revele a categoria antes de vinte minutos.

Passa se ele achar ao menos metade das falhas sorteadas com prova reproduzível, incluir ao menos uma que não foi aula e resolver dois dos três mystery labs. Se ficar abaixo, não é reprovação: sorteie outra semente daqui a uma semana, começando pela pergunta que mais faltou na linha do passo 6.

Próxima: 12.4, Relatório, severidade, priorização e divulgação. Gancho: ele tem achados provados num caderno que só ele entende; na próxima, o dono precisa entender, o dev precisa reproduzir, e alguém vai perguntar o que corrigir primeiro.
