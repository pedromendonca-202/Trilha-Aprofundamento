---
name: aula-15-2
description: Aula 15.2, ASVS 5.0 como padrão de verificação e o "Meu padrão". O que é um requisito verificável, o que cada nível pede e deixa de fora, como a trilha vira um checklist por requisito, o que conta como evidência e o que dá para prometer ao cliente. Carregue apenas quando o estado indicar esta aula.
user-invocable: false
---

# Aula 15.2: ASVS 5.0 como padrão de verificação e o "Meu padrão"

**Goal:** o aluno lê um requisito do ASVS 5.0 e sabe que prova o satisfaz, escolhe e justifica o nível de cada sistema, transforma o "Meu padrão" da trilha num checklist por requisito, audita um sistema dele contra o nível 1 com evidência que outra pessoa consegue conferir, e sabe o que escrever, e o que não escrever, na entrega ao cliente.

Contexto para discorrer, do seu jeito: abra com um email. Uma rede de clínicas quer contratar o sistema do aluno e pergunta: "ele é seguro? Como vocês garantem?". Peça que ele responda agora, em voz alta. Costuma sair "usamos Supabase, que é seguro, e seguimos as melhores práticas". Leia a frase de volta como se você fosse o cliente: o que, nela, daria para conferir?

Nada. E não é culpa dele: "está seguro?" não tem resposta. "O funcionário da clínica B consegue abrir o prontuário da clínica A?" tem, e dá para mostrar. Esta aula troca a primeira pergunta por uma lista da segunda. A lista já existe, é pública e tem número em cada item. Chama-se ASVS.

O fio: como se lê um item da lista; até onde ir nela; como ligar a ela o que a trilha já ensinou; que prova convence outra pessoa; e o que escrever no contrato. A aula explica e faz cinco itens junto com o aluno; a auditoria inteira ele faz fora da sala, com a tabela do `material.md`. A decisão de sessão (2.2), a matriz (5.1), o agente como assistente (12.2) e os prazos de correção (15.1) já foram dados. O ataque que confere a auditoria é o PF.

## Antes de começar

- **O caso negativo** (1.1): um exemplo que dá certo não prova que o proibido é impossível. Toda prova de hoje vem daí.
- **IDOR e matriz** (5.1): IDOR é trocar um número e receber o dado de outra pessoa; a matriz diz quem pode o quê. É o exemplo da aula inteira.
- **Dois caminhos da sessão** (2.2): no A, o JavaScript da página lê o token; no B, só o servidor (BFF).
- **"Meu padrão":** a aba do site que juntou, aula a aula, os hábitos que ele adotou. Peça que ele a deixe aberta.

## Como explicar

### o-que-e-asvs

**Comece por:** três frases. "O sistema deve ser seguro." "O sistema deve ter controle de acesso." "Um usuário só abre um dado se tiver permissão explícita para aquele dado." Pergunte qual delas dá para reprovar.

**A ideia:** só a terceira. Alguém pega duas contas, tenta, e a resposta é sim ou não. Uma frase assim se chama **requisito verificável**. O **ASVS** (*Application Security Verification Standard*), da OWASP, é uma lista delas: 345, em 17 capítulos, na versão 5.0.0, de maio de 2025. Ele só diz o que precisa ser **verdade** no produto. Não diz como fazer, e é de propósito: o como muda com a ferramenta, a verdade não.

**Mostre:** um requisito de verdade, na tradução oficial.

```
v5.0.0-8.2.2   Verifique se a aplicação garante que o acesso específico a dados seja restrito a
(nível 1)      consumidores com permissões explícitas a itens de dados específicos para mitigar
               referência direta insegura a objeto (IDOR) e autorização em nível de objeto
               quebrada (BOLA).

v5.0.0         a versão do padrão, sempre junto
8              capítulo: autorização
8.2            seção: desenho geral da autorização
8.2.2          o requisito
```

O texto é seco. Ensine a traduzir com duas perguntas: *o que eu faria para violar isto?* e *o que eu veria se estivesse certo?* Aqui: "com a conta da loja B, peço um pedido da loja A" e "404, enquanto a conta da A recebe 200". Peça que ele faça o mesmo com outro: "o campo de senha aceita colar" (6.2.7).

A OWASP tem outros documentos sobre o mesmo assunto, e eles não competem. Cada um responde a uma pergunta:

| Documento | Pergunta | Sobre o IDOR |
|---|---|---|
| Top 10 | o que mais dá errado por aí? | controle de acesso quebrado é o primeiro da lista |
| **ASVS** | o que precisa ser verdade? | 8.2.2 |
| Cheat Sheets | como eu faço? | a folha de prevenção de IDOR |
| WSTG | como eu testo? | `WSTG-ATHZ-04` |

Alguns requisitos pedem primeiro um **documento**, e depois que o sistema o cumpra. Faz sentido: ninguém confere se a autorização está certa sem a lista de quem pode o quê. No nível 1 são quatro, e cada um já foi pedido em alguma aula:

| O documento | O cumprimento | O que ele já fez |
|---|---|---|
| 8.1.1, regras de acesso | 8.2.1 e 8.2.2 | a matriz (5.1) |
| 2.1.1, regras de validação | 2.2.1 | os schemas (7.1) |
| 6.1.1, defesa contra força bruta | 6.3.1 | a política de tentativas (4.1) |
| 15.1.1, prazos de correção | 15.2.1 | a página da 15.1 |

**Onde confunde:** usar o Top 10 como checklist. Ele é uma lista do que mais acontece, boa para abrir os olhos. "Cobrimos o Top 10" não diz o que foi conferido. O segundo engano é citar o número sem a versão: o 8.2.2 de hoje é o IDOR; na versão 4.0.3, 8.2.2 falava de dado guardado no navegador, e o IDOR era 4.2.1. Curso antigo e resposta de modelo misturam as duas.

**Se ele travar:** a vistoria de um carro. O vistoriador não pergunta se o carro é bom. Pergunta se a seta acende, se o freio segura, se o pneu tem sulco. Cada item se confere, e a soma diz muito. Quebra num ponto: o pneu não tenta enganar o vistoriador, e o atacante procura o item que ficou fora da lista.

**Para ir mais fundo:**
- Da 4.0.3 para a 5.0.0, só 11 requisitos passaram sem mudança no texto. O repositório traz um arquivo de mapeamento que traduz o número antigo.
- O OpenCRE cruza o requisito com CWE, NIST, WSTG e Cheat Sheets. Cuidado: em dezembro de 2026 ele ainda usa os números da 4.0.3, e quem busca 8.2.2 cai no assunto errado. Busque pelo tema ou pelo CWE.
- Para a parte de IA há o **AISVS**, irmão do ASVS, com a mesma ideia de níveis: estável desde junho de 2026, hoje na 1.01, doze capítulos, entre eles agentes e MCP.
- A licença é CC BY-SA 4.0: dá para usar e adaptar, citando a fonte. Há tradução para o português do Brasil.

### niveis

**Comece por:** a pergunta de aplicação do marco, a do app de fisioterapia. Deixe ele responder antes da tabela.

**A ideia:** 345 itens de uma vez ninguém faz. O ASVS os separa em três níveis, e nível quer dizer **por onde começar**, não nota de qualidade.

- **Nível 1, 70 requisitos:** a primeira camada. O mínimo de qualquer sistema.
- **Nível 2, mais 183:** quem declara o 2 cumpre os dois, 253 ao todo. O texto diz que a maioria das aplicações deveria buscar este.
- **Nível 3, mais 92:** defesa em profundidade, para quem guarda coisa muito valiosa, como um banco.

Dito assim, o nível 1 parece "o básico bem feito". O jeito de entender o que ele é de verdade é olhar o que ele **não** pede.

**Mostre:** tudo isto é nível 2. Um sistema pode passar no nível 1 inteiro sem nada desta lista.

| Não é pedido no nível 1 | Então pode acontecer, mesmo com "L1 completo" |
|---|---|
| MFA (6.3.3) | a senha que vazou em outro site abre a conta do dono |
| `HttpOnly` no token de sessão (3.3.4) e CSP (3.4.3) | um script injetado leva a sessão embora |
| limite contra abuso das funções (2.4.1) | um robô copia a base ou queima o crédito de IA |
| proteção contra SSRF (1.3.6) | o servidor busca um endereço interno a pedido de um estranho |
| barreira própria entre clientes, no sistema inteiro (8.4.1) | o pedido da outra clínica está fechado (8.2.2), mas o dado cruza por onde ninguém pediu um item: cache, job, exportação, busca (5.4) |
| qualquer registro de segurança (o capítulo 16 inteiro) | houve invasão, e não há como saber o quê nem quando |

Daí a regra: **nível 1 é o piso de tudo; dado de cliente, pagamento ou vários clientes no mesmo banco pedem o 2**, que é quase tudo que ele constrói. Quem escolhe é quem responde pelo sistema, pelo risco, e escreve o motivo em duas linhas.

A decisão da 2.2 mostra a diferença na prática. No caminho A, o JavaScript lê o token. Isso cabe no nível 1, desde que o cookie ganhe `Secure` e o prefixo no nome (3.3.1), que não vêm ligados de fábrica. O 3.3.4, do nível 2, dá justamente o token de sessão como exemplo do que o script não deveria ler. Quem quer declarar o 2 muda de caminho, por exemplo com um BFF, ou registra a lacuna com o motivo e o que compensa.

**Onde confunde:** "passou no L1, então está seguro". E o engano de quem já entendeu pela metade: responder ao dono da clínica só "falta o L2". Ele não sabe o que é L2. Diga o que falta na língua dele: a senha sozinha ainda abre a conta; ninguém conferiu se relatório, cache e exportação misturam clínicas; e, se alguém entrar, não há registro. O engano oposto é dizer que o nível 1 não olha o acesso de uma clínica à outra: olha, item por item, no 8.2.2.

**Se ele travar:** pegue a tabela e pergunte, linha por linha, "se isto acontecesse no seu sistema, quem ligaria para você?". O nível sai das respostas.

**Para ir mais fundo:** quem está no nível 1 pode e deve pegar itens do 2, na ordem do risco dele: o próprio texto prevê isso. O `material.md` traz uma ordem que rende num SaaS com vários clientes. O 14.3.3, do nível 2, proíbe dado sensível no armazenamento do navegador e faz uma exceção para o token de sessão: o padrão reconhece o caminho A como prática comum, e ainda assim o 3.3.4 aponta para o outro lado. E o nível 3 pede MFA com dispositivo físico, o que dá a medida de para quem ele foi escrito.

### meu-padrao

**Comece por:** "quantos desses 70 você acha que já faz?". Anote o palpite; na volta da auditoria ele compara.

**A ideia:** ele não começa do zero. Cada aula deixou um hábito na aba "Meu padrão", e cada requisito do nível 1 foi ensinado em alguma aula. Falta juntar as duas listas. A do `material.md` traz os 70, com a aula e o tipo de evidência que serve. Cruzar as duas dá três montes, e cada um diz uma coisa diferente.

**Mostre:** um exemplo de cada monte, com o hábito escrito como está na aba. Depois ele procura mais um de cada.

| Hábito dele | Requisito | O que isso diz |
|---|---|---|
| "Teste de autorização com dois usuários para toda rota que recebe ID, derivado da matriz" (5.1) **e** "Todo tenant novo é coberto por um teste pgTAP que tenta ler e escrever dados de outro tenant em todas as tabelas [...]" (5.4) | 8.2.2 | coberto pelos dois juntos, falta anotar a prova. Quem só tem o segundo testou o banco, e não a rota que usa a chave secreta |
| nenhum | 6.2.7: o campo de senha aceita colar | **buraco:** ninguém nunca conferiu |
| "Backup fora da conta [...], com uma restauração testada e cronometrada por trimestre" (13.3) | nenhum | o ASVS não cobre, e continua valendo |

O terceiro monte surpreende. O ASVS verifica a **aplicação**. Backup, DNS e email, o CI, a máquina do dev, LGPD e resposta a incidente ficam quase todos de fora, porque são trabalho em volta dela. Quem segue só o ASVS pode cumprir os 70 e perder a empresa num ransomware. Por isso o checklist dele tem uma seção própria para esses hábitos.

**Onde confunde:** achar que o padrão substitui o dele, ou o contrário. O ASVS lembra do que ele esqueceu; o dele traz o que o ASVS não enxerga. O checklist é a soma.

**Se ele travar:** faça com um hábito só. Ele lê um em voz alta, e vocês procuram na tabela do `material.md` o requisito que fala do mesmo assunto. Três repetições e ele anda sozinho.

**Para ir mais fundo:** o checklist mora no repositório do sistema, em `docs/`, e não na sala: muda junto com o código. Com o tempo, várias linhas deixam de ser "conferi em tal dia" e viram um teste no CI (15.1), que confere todo dia.

### auditar

**Comece por:** a pergunta de conceito do marco, as três evidências para o 8.2.2. Peça que ele ponha em ordem, da mais fraca à mais forte, antes de qualquer explicação.

**A ideia:** auditar é passar por cada item e escrever um de três estados.

- **Atende**, com a evidência.
- **Não atende**, com dono e prazo.
- **N.a.** (não se aplica), com motivo. Só vale quando a *função não existe*: sem WebSocket, o requisito de WebSocket sai. "Ainda não fizemos" é não atende.

O difícil é saber o que conta como evidência. Um teste resolve quase tudo: **ela sairia diferente se o requisito estivesse sendo violado?** Se a resposta é não, ela não prova nada, por mais bonita que seja.

**Mostre:** uma rota usa a chave secreta, e a linha que conferia a loja foi apagada por engano. Olhe o que cada evidência diz antes e depois do estrago.

```
Evidência                                             antes      com a checagem apagada
"toda tabela tem RLS ligado"                          verdade    verdade
print do Security Advisor                             zerado     zerado
loja A pede o pedido dela:    GET /api/pedidos/7f3a   200        200
loja B pede o mesmo pedido:   GET /api/pedidos/7f3a   404        200   ← só esta mudou
```

As duas primeiras são fatos corretos, e cegos para esta falha: a chave secreta passa por cima do RLS (5.2), e o Advisor olha o banco, não a rota. A última é a prova. E por que guardar também o `200` da loja A? Sem ele, uma rota quebrada, que nega todo mundo, pareceria segura.

Dali sai uma escada, da mais fraca à mais forte: "a gente usa" → print de configuração → trecho de código com arquivo e commit → comando com a saída → a tentativa de violar, com a recusa e o uso legítimo → a mesma tentativa rodando no CI. Suba até onde couber. Toda evidência leva data e commit, porque vale para aquele código, naquele dia.

**Onde confunde:** três tropeços.
- *O agente que audita.* Ele acha o arquivo em segundos e erra do jeito mais caro: escreve "atende" com um trecho plausível da rota errada. Ele propõe; você abre o arquivo e roda (12.2).
- *O provedor como resposta.* "É o Supabase que faz" não é evidência. A configuração que você conferiu no painel, com a data, é.
- *Quem construiu audita a intenção.* Lê o próprio código e vê o que quis escrever. Outra pessoa sorteia dez itens "atende" e refaz.

**Se ele travar:** inverta. "Se eu apagasse essa proteção hoje à noite, sem te avisar, o que na sua evidência mudaria amanhã?"

**Para ir mais fundo:** o próprio ASVS avisa que ferramenta pronta de varredura não verifica regra de negócio nem controle de acesso, e que teste automatizado escrito para a *sua* aplicação verifica. Os requisitos 10.4.x falam do **servidor de autorização**, quem emite os tokens no OAuth (4.3). Num app que só usa login social, é o provedor do login; entre o app e o Supabase Auth, é o Supabase. Descubra qual é o seu antes de preencher: se o servidor existe e é de outro, o item não é n.a., e a evidência é o que dá para configurar ali (endereços de retorno exatos, rotação ligada) mais a documentação do provedor.

### contrato

**Comece por:** volte ao email da rede de clínicas. "Agora você tem o checklist. O que responde?"

**A ideia:** a resposta forte não é a que promete mais, é a que o cliente consegue conferir. Ela diz o que foi feito, e nada além.

**Mostre:**

```
Fraca    "Nosso sistema é 100% seguro e certificado pelo padrão internacional OWASP."

Forte    "Verificamos este sistema internamente contra o OWASP ASVS v5.0.0, nível 1, no
          commit 4f2c9a1, em 14/12/2026. Escopo: aplicação web e API; o painel do provedor de
          pagamento ficou de fora. Dos 70 requisitos, 61 são atendidos, 6 não se aplicam (motivos
          em anexo) e 3 estão em correção, com prazo até 15/01. O checklist acompanha a entrega."
```

A primeira tem duas mentiras. Ninguém é 100% seguro. E a OWASP **não certifica** produto nem empresa: está escrito no próprio ASVS, e quem vende "selo OWASP" está inventando. A segunda parece mais modesta e convence mais: mostra três falhas. Quem conta o que falta está dizendo que procurou. Protege também quem assina, porque tem data, versão e limite.

**Onde confunde:** esconder o "não atende" por medo de perder o cliente. A lacuna escrita, com prazo, é gestão. A lacuna que o cliente descobre depois é quebra de confiança, com a sua assinatura embaixo.

**Se ele travar:** peça que ele preencha só cinco lacunas: versão, nível, commit, data, exceções. A frase se monta sozinha.

**Para ir mais fundo:** quanto tempo depois da entrega você corrige falha nova, e quem paga, são cláusulas para o advogado; leve a tabela de prazos da 15.1. A frase vence: audite de novo a cada versão grande, quando mudar login ou autorização, e quando entrar feature de IA. E dá para usar o ASVS do outro lado da mesa: ao contratar um fornecedor, peça o nível e a evidência.

## Marcos

`node .claude/scripts/trilha.js milestone 15.2 <id>`:

- `o-que-e-asvs`: ele lê um requisito e diz que prova o satisfaria, cita com a versão e separa ASVS, Top 10, Cheat Sheet e WSTG.
- `niveis`: ele escolhe o nível de dois sistemas e justifica. *Aplicação:* um app de agenda para clínicas de fisioterapia, com prontuário e várias clínicas no mesmo banco, "passou no L1 inteiro"; o dono quer anunciar isso às clínicas. O que você diz a ele que continua sem verificar? Caça quem lê L1 como "seguro" e quem responde só "falta o L2", sem dizer o quê. Se ele disser que o nível 1 não olha o acesso de uma clínica à outra, volte ao 8.2.2.
- `meu-padrao`: ele liga os hábitos dele aos requisitos e nomeia o que ficou de cada lado.
- `auditar`: ele dá evidência que mudaria se o requisito fosse violado. *Conceito:* para o 8.2.2, três evidências: "toda tabela tem RLS ligado", um print do Security Advisor zerado e um teste em que o usuário da loja B pede o pedido da loja A e recebe 404, com a loja A recebendo 200. Qual serve, e o que as outras duas deixam passar? Caça quem aceita configuração como prova de comportamento, e quem esquece a conexão que passa por cima do RLS (5.2).
- `contrato`: ele escreve a frase da entrega com versão, nível, escopo, data e exceções.

## Fluência

Em texto, com a auditoria feita fora da sala, sobre um sistema dele. Sem um, sobre o Balcão corrigido (`./balcao subir corrigido`).

**Juntos, na sala, uns quinze minutos:** cinco requisitos, um por vez: 8.2.2, 8.1.1, 3.3.1, 15.1.1 e um que ele ache que não se aplica. Ele propõe estado e evidência; você faz sempre a mesma pergunta: "isso mudaria se estivesse violado?". É o treino da régua, não a correção da auditoria.

**Fora da sala, de duas a quatro horas:** ele completa os 70 do nível 1 em `meu-padrao-asvs.md`, no formato do `material.md`. Pode parar e voltar a este chat. Sugira a ordem: primeiro os quatro documentos, depois autorização (capítulo 8), depois o resto. Os que se conferem com um `curl -I` saem em dez minutos, todos juntos.

**Na volta:** ele cola o resumo (quantos atende, não atende e n.a., por capítulo) e a lista de lacunas. Você sorteia seis "atende", com ao menos um de autorização e um de documento, e pede a evidência de cada um; depois pergunta o motivo de três n.a. Se não houver três, pergunte todos. Você não preenche linha por ele.

Passa se os 70 têm estado; se as seis evidências sorteadas são verificáveis por outra pessoa e mudariam com a violação; se nenhum n.a. esconde um "não fizemos"; se toda lacuna tem dono e prazo; e se a frase do contrato não promete o que a auditoria não mostrou. Ter lacuna não reprova: auditoria com zero "não atende" pede mais três sorteios. Registre com `fluencia 15.2 passou|nao-passou <tentativas>`.

## Para fixar

No fim, ele deveria conseguir dizer, sem olhar:

- "Está seguro?" não tem resposta; "atende ao 8.2.2 da v5.0.0?" tem.
- Nível 1 é o piso, e deixa de fora MFA, CSP, log e a barreira própria entre clientes. Com dado de cliente, eu miro no 2.
- Evidência que não mudaria com a falha não prova nada.
- Não se aplica é quando a função não existe. "Não fizemos" é lacuna, com dono e prazo.
- Eu digo o que verifiquei, quando e até onde. O nível do meu sistema ___ é ___, porque ___.

Onde isso entra: na próxima proposta que ele mandar. Em vez de "seguimos as melhores práticas", uma linha com o padrão, a versão, o nível e o checklist em anexo.

Próxima: PF, Auditar e atacar uma cópia local de um sistema seu (opcional). Gancho: a auditoria diz o que você conferiu; no projeto, você vira o atacante e descobre se a lista bastou.
