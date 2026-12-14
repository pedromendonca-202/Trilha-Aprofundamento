---
name: aula-1-3
description: Aula 1.3, Modelagem de ameaças. As quatro perguntas, o diagrama de fluxo de dados com fronteiras de confiança, STRIDE por elemento, árvore de ataque e priorização, e o `modelo-de-ameacas.md` do sistema do aluno, feito na oficina. Carregue apenas quando o estado indicar esta aula.
user-invocable: false
---

# Aula 1.3: Modelagem de ameaças

**Goal:** o aluno responde às quatro perguntas da modelagem sobre o próprio sistema, desenha o diagrama de fluxo de dados com as fronteiras onde a confiança muda, usa o STRIDE por elemento para achar o que pode dar errado em cada peça, prioriza com uma árvore de ataque e probabilidade vezes impacto, e sai com o `modelo-de-ameacas.md` que a trilha vai revisitar.

Contexto para discorrer, do seu jeito: na 1.1 ele aprendeu a perguntar quem ganha se isto der errado. A pergunta é boa e tem um defeito: ela só acha o que vier à cabeça naquele dia. Abra por aí. Se alguém pedisse hoje a lista do que pode dar errado no sistema dele, ele lembraria de "senha fraca" e "injeção de SQL", e esqueceria o webhook que qualquer um pode chamar, porque ninguém lembra de uma peça que não está na frente dos olhos. Modelar ameaças é pôr as peças na frente dos olhos e perguntar a mesma coisa de cada uma, em ordem, para não depender de inspiração.

Use um sistema só do começo ao fim: um SaaS de agenda para barbearias. Várias barbearias dividem o mesmo banco, o cliente marca horário e paga um sinal, e um assistente de IA responde dúvidas. Cada marco acrescenta uma camada ao mesmo desenho, e a cada passo ele diz o equivalente no sistema dele. O fio: quatro perguntas, o desenho, as linhas onde a confiança muda, o que pode dar errado em cada peça, e o que fazer primeiro.

Esta aula é a dona do assunto nas três trilhas; a Arquitetura só o revisa. Fica para depois: autorização e vários clientes no mesmo banco (M5), o modelo próprio para IA (9.2) e o de privacidade, chamado LINDDUN (14.2).

## Antes de começar

Veja no estado o que a 0.1 registrou. Se ele tem um sistema próprio, é ele que será modelado; se não, é o Balcão. O modelo descreve o sistema e nunca leva chave, `.env` nem dado de cliente. Você não escolhe as ameaças nem as prioridades por ele.

- **Ativo e atacante** (1.1): o que vale proteger e quem ganha com isso. O mais comum dos atacantes não é um gênio: é um cliente com login trocando um número.
- **Elo mais barato** (1.1): o atacante compara caminhos e entra pelo que custa menos.
- **Menor privilégio** (1.2): cada peça com o mínimo de poder para a tarefa. Hoje interessa saber *qual* poder cada peça tem. No Supabase, a chave secreta ignora as regras do banco (RLS), e a publicável obedece a elas.
- **Webhook:** quando outro sistema avisa o seu. O gateway chama um endereço do seu app para dizer "este pagamento caiu".

## Como explicar

### quatro-perguntas

**Comece por:** "você vai lançar o pagamento do sinal na sexta. Em quinze minutos, como descobriria o que pode dar errado?". Ele vai improvisar uma lista. Guarde: no fim da aula ele compara.

**A ideia:** modelar ameaças é responder a quatro perguntas, nesta ordem.

1. **Em que estamos trabalhando?** Um desenho simples do que existe.
2. **O que pode dar errado?** Uma lista, tirada do desenho.
3. **O que vamos fazer a respeito?** Uma decisão para cada item da lista.
4. **Fizemos um trabalho bom o bastante?** Uma conferência: o desenho bate com o sistema? Cada ameaça tem resposta? Dá para testar cada defesa?

A ordem importa. Quem pula a primeira discute ameaça de um sistema que cada pessoa imagina de um jeito. Quem para na segunda sai com medo e sem plano.

**Mostre:** as quatro, em cinco minutos, para uma mudança só.

```
Mudança: cobrar um sinal de R$ 20 ao marcar horário

1. Em que estamos trabalhando?   o navegador pede → minha função cria a cobrança → o gateway avisa que pagou
2. O que pode dar errado?        o navegador manda o valor; alguém troca 20 por 1
3. O que vamos fazer?            a função lê o preço do banco e ignora o valor que veio de fora
4. Foi bom o bastante?           um teste manda valor=1 e confere que a cobrança saiu de 20
```

Isso já é um modelo de ameaças. O documento de várias páginas é a mesma coisa repetida para mais peças.

**Onde confunde:** "modelo de ameaças é um documento que se entrega". O que protege é a conversa; o documento só a guarda. Feito uma vez e arquivado, ele descreve um sistema que não existe mais. Por isso fica no repositório, ao lado do código, e muda quando o sistema muda: que dado novo cruza que linha, e o que pode dar errado ali?

**Se ele travar:** uma viagem com criança pequena. Para onde vamos, o que pode dar errado, o que levo, esqueci algo? Ele já faz isso; aqui há um desenho no meio, para a lista não depender da memória.

**Para ir mais fundo:** as perguntas são do Adam Shostack e estão no Threat Modeling Manifesto (2020), que define modelar como analisar uma representação do sistema para achar problemas de segurança e privacidade. O Shostack defende cada palavra da primeira. É "em que estamos *trabalhando*", porque "o que estamos *construindo*" convida a analisar o sistema inteiro de uma vez. E é "estamos", não "vocês estão". O Manifesto prefere fazer a falar sobre, refinar sempre a entregar uma vez, e a conversa entre pessoas a processos e ferramentas.

### dfd

**Comece por:** "me conte, em voz alta, por onde passa o dado quando um cliente marca um horário". Anote as peças que ele citar. O que ele esquecer é a aula.

**A ideia:** o desenho da primeira pergunta se chama **DFD**, diagrama de fluxo de dados. Ele mostra por onde o dado anda, porque quem ataca vai atrás do dado. São só quatro peças:

- **Entidade externa:** o que você não controla. O navegador do cliente entra aqui, mesmo com o seu JavaScript rodando nele: ele roda na máquina da outra pessoa, que pode mudá-lo. Também o provedor de LLM, o gateway de pagamento, o n8n de um cliente.
- **Processo:** código que roda do seu lado. Função na Vercel, server action, Edge Function, worker.
- **Depósito:** onde o dado para. Tabela, arquivo no Storage, índice vetorial, cache e log.
- **Fluxo:** a seta entre dois deles, com o nome do que passa.

**Mostre:** a agenda de barbearias, como lista de setas. Escreva com ele; o desenho sai daqui.

```
F1  E1 Navegador do cliente ── pedido de horário ───────────► P1 Funções na Vercel
F2  E1 Navegador do cliente ── busca de horários livres ────► P2 API do Supabase
F3  P1 Funções na Vercel ───── consulta, chave secreta ─────► P2 API do Supabase
F4  P2 API do Supabase ─────── SQL ─────────────────────────► D1 Postgres
F5  P1 Funções na Vercel ───── pergunta + trechos da agenda ► E2 Provedor de LLM
F6  E2 Provedor de LLM ─────── texto da resposta ───────────► P1 Funções na Vercel
F7  P1 Funções na Vercel ───── cria a cobrança do sinal ────► E3 Gateway de pagamento
F8  E3 Gateway de pagamento ── aviso "sinal pago" ──────────► P1 Funções na Vercel
```

Pare na F2, a que quase todo mundo esquece. Muitos apps buscam dados no Supabase direto do navegador, sem passar por função nenhuma. A peça que atende é o **PostgREST**, um servidor que transforma as tabelas em endereços web. Quem desenha "Supabase" como uma caixa só, pendurada atrás da função, não vê essa porta. Abra a caixa nas partes que o sistema usa: PostgREST, Auth, Storage, Realtime. O exemplo mostra só a API, para caber na tela; o login, que fica no Auth, seria mais uma seta saindo do navegador.

Uma convenção evita dobrar o desenho: a seta é o pedido, e a resposta vai junto com ela. A volta só ganha seta própria quando traz algo que o seu código precisa conferir, como o texto do LLM na F6. Já a F8 não é a volta da F7: é outro pedido, feito mais tarde, e quem começa é o gateway.

**Onde confunde:** desenhar a intenção em vez do sistema. "As chamadas passam pelas funções" é o plano; a aba Network do DevTools mostra o que de fato sai do navegador. Ela não mostra o que as funções chamam (banco, LLM, gateway) nem quem chama as funções por fora, como o webhook: isso se confere no código e nas variáveis de ambiente. Outra: fazer um desenho com cinquenta caixas. Se não cabe numa folha, junte as peças que têm o mesmo dono e o mesmo poder.

**Se ele travar:** esqueça os nomes. Siga um dado só, o telefone do cliente: onde ele nasce, por quem passa, onde fica guardado, quem recebe uma cópia? Cada parada é uma peça e cada mudança de lugar é uma seta.

**Para ir mais fundo:** o DFD serve também de inventário. O ASVS 13.1.1 (nível 2) pede a documentação de todas as comunicações da aplicação, inclusive os casos em que o usuário informa um endereço que o sistema vai buscar, como "importar o catálogo desta URL". Essa seta sai do seu servidor para um lugar que o atacante escolhe, e ataque por ela tem nome: SSRF (6.3).

### fronteiras

**Comece por:** "no desenho, em que setas você acredita no que chega sem conferir?".

**A ideia:** **fronteira de confiança** é a linha do desenho em que a confiança muda. Para achá-la, faça duas perguntas a cada seta: muda o **dono** (quem controla a outra ponta)? Muda o **poder** (o que cada ponta consegue fazer)? Se uma das respostas é sim, há fronteira, e o que cruza chega como suspeito: alguém do lado de dentro tem de conferir.

Daí vem a utilidade. As fronteiras dizem onde a checagem precisa existir, e onde a falta dela é uma falha.

**Mostre:** passe pelas setas com ele e preencha junto.

| Onde | Muda o dono? | Muda o poder? | Então |
|---|---|---|---|
| F1, navegador → função | sim | sim | fronteira: a função confere tudo |
| F2, navegador → API do Supabase | sim | sim | fronteira: aqui a função não roda; quem confere é a RLS |
| F6, resposta do LLM → função | sim | sim | fronteira: o texto é entrada, como um formulário |
| F8, aviso do gateway → função | sim | sim | fronteira: o que pode dar errado nela é do próximo marco |
| F3, função → API do Supabase | *pergunte a ele* | *pergunte a ele* | é a pergunta do marco |
| dentro do Postgres, barbearia A e B | sim, do dado | não | fronteira sem seta |

Duas linhas merecem parada.

A do **LLM**: a empresa é séria, e mesmo assim a resposta não é confiável. O modelo leu a mensagem de um estranho e pode repetir o que o estranho mandou. Trate o modelo como um usuário desconhecido que entrou no seu sistema: o que ele *diz* é entrada a conferir, e o que ele *consegue fazer* é o que as ferramentas dele permitem.

A última, entre **barbearias**: estão na mesma tabela, e nenhuma caixa as separa. É a fronteira mais importante de um SaaS e a que menos aparece no desenho, justamente porque não há seta. Escreva-a à mão.

Nas setas que *saem* para quem você não controla (F5 e F7), a pergunta vira outra: o que estou entregando, e precisava mesmo ir? Se ele perguntar pela F4: a API não tem poder próprio; ela entra no banco com o papel que a chave de quem chamou indica. O que precisa de conferência já chegou pela F2 ou pela F3, e por isso API e Postgres ficam do mesmo lado da linha.

**Onde confunde:** achar que fronteira é só entre "meu" e "dos outros". Não adiante a resposta: é o que a pergunta do marco caça. Outra confusão: "usa HTTPS, então é confiável". HTTPS garante que ninguém mexeu no caminho; não diz nada sobre a intenção de quem mandou.

**Se ele travar:** um restaurante. Salão e cozinha são do mesmo dono, e ainda assim há uma porta: de um lado qualquer pessoa entra, do outro há facas e o caixa. A porta existe porque o poder muda, não o dono.

**Para ir mais fundo:** o caso da 1.1 é uma fronteira que ninguém modelou. A Microsoft tinha chaves para contas pessoais e chaves para contas corporativas. Um endereço comum passou a publicar as duas, e o e-mail corporativo aceitou um token assinado com chave de conta pessoal. Os dois lados eram da mesma empresa, com poderes diferentes.

### stride

**Comece por:** aponte a seta F1 e pergunte "o que pode dar errado aqui?". Ele dirá uma ou duas coisas. Então mostre que há um jeito de não parar na segunda.

**A ideia:** **STRIDE** é uma lista de seis perguntas, uma por letra. Serve de empurrão para a memória, não de prova.

| Letra | Nome | A pergunta, em português | O que se perde |
|---|---|---|---|
| S | Spoofing | alguém pode fingir ser outro? | autenticação |
| T | Tampering | alguém pode alterar o que não devia? | integridade |
| R | Repudiation | alguém pode negar o que fez, e eu não ter como provar? | não repúdio (a prova) |
| I | Information disclosure | alguém pode ler o que não devia? | confidencialidade |
| D | Denial of service | alguém pode parar ou encarecer isto? | disponibilidade |
| E | Elevation of privilege | alguém pode fazer mais do que o papel dele permite? | autorização |

Nem toda letra vale para toda peça, e dá para deduzir em vez de decorar:

- **Entidade externa: S e R.** Você não controla o que acontece dentro dela. Resta saber se ela é quem diz ser e se pode negar depois.
- **Fluxo: T, I e D.** Dado em movimento pode ser alterado, lido ou interrompido.
- **Depósito: T, I e D**, pelo mesmo motivo, com o dado parado. Se o depósito é um **log**, acrescente o R: ele existe para provar quem fez o quê, e log que se pode apagar não prova nada.
- **Processo: as seis.** É código com poder, e tudo pode acontecer com ele.

**Mostre:** uma linha por ameaça, sempre com alguém fazendo alguma coisa.

| Alvo | Letra | Rótulo (não serve) | Ameaça concreta (serve) |
|---|---|---|---|
| E1 cliente | S | "spoofing de usuário" | alguém entra com a senha que o cliente repetiu em outro site |
| E1 cliente | R | "repúdio" | o cliente diz que não cancelou, e ninguém registrou quem cancelou |
| F1 pedido | T | "tampering no fluxo" | o cliente edita o pedido no DevTools e troca o sinal de 20 para 1 |
| F1 pedido | D | "DoS" | um robô reserva todos os horários da semana |
| P1 funções | E | "elevação" | a função de cancelar não confere a barbearia, e um cliente cancela na outra |
| D1 Postgres | I | "vazamento" | a tabela de clientes sem RLS responde a quem tem a chave publicável |

Para cada uma, a terceira pergunta pede uma decisão entre quatro: **mitigar** (pôr uma defesa), **eliminar** (tirar a função que cria o problema), **transferir** (contrato ou seguro, que muda quem paga e não a chance de acontecer) ou **aceitar**, com o motivo escrito.

**Onde confunde:** tratar a tabela como formulário a preencher inteiro. Oito setas e seis peças já rendem dezenas de combinações, e a maioria não importa. O trabalho é decidir quais importam e por quê; "não se aplica, porque..." é uma resposta boa.

**Se ele travar:** troque a letra pela pergunta em português e use o sistema dele: "quem pode fingir ser quem, neste ponto?".

**Para ir mais fundo:** a versão por elemento foi descrita pelo Larry Osterman, da Microsoft, em 2007. Um diagrama minúsculo dava ao menos 18 ameaças, e ele mesmo diz que muitas não são relevantes; o valor está em analisar cada uma. As letras também se encadeiam: T no log produz R, e S numa conta de administrador já entrega E.

### arvore-e-prioridade

**Comece por:** "você tem trinta ameaças e uma tarde. Qual conserta primeiro?".

**A ideia:** duas ferramentas, uma para pensar e outra para decidir.

A **árvore de ataque** é a economia da 1.1 desenhada. Em cima fica o objetivo do atacante, dito do ponto de vista dele. Embaixo, os caminhos. Caminhos ligados por **OU** são alternativas: basta um. Passos ligados por **E** são todos necessários: cortar um derruba o caminho inteiro. Ela mostra qual é a entrada mais barata e onde um corte só resolve.

**Mostre:**

```
OBJETIVO: ler a agenda e os telefones dos clientes de outra barbearia
├─ OU  pedir à API com o número da outra barbearia ........ minutos, qualquer conta   ← a mais barata
├─ OU  fazer o assistente de IA contar
│      ├─ E  o assistente consegue consultar todas as barbearias
│      └─ E  alguém de fora escreve um texto que ele lê
├─ OU  entrar como o dono da outra barbearia
│      ├─ OU  adivinhar a senha
│      └─ OU  usar a conta de um ex-funcionário que ninguém apagou
└─ OU  roubar a chave secreta do servidor
```

No ramo do assistente, não dá para impedir que clientes escrevam textos estranhos. Dá para cortar o outro **E**: se ele só consulta a barbearia da conversa, o ramo morre.

Depois, decidir. **Probabilidade** (é barato e fácil de achar?) vezes **impacto** (o que acontece se der certo?), em três níveis: baixo, médio e alto. Alta com alto vem primeiro; baixa com baixo, por último. No meio não há conta exata: ele escolhe e defende a ordem em uma frase e, no empate, começa pela mais fácil de corrigir. Os cinco primeiros viram o top 5, e cada linha sai com **dono** e **ação**.

| Ameaça | Prob. | Impacto | Dono | Ação |
|---|---|---|---|---|
| cliente lê a agenda de outra barbearia trocando o número | alta | alto | Ana | RLS por barbearia, com teste que tenta ler a outra |
| robô reserva todos os horários | média | médio | Ana | limite de reservas abertas por conta |
| provedor de hospedagem fora do ar por um dia | baixa | alto | Beto | aceitar; avisar os clientes por e-mail |

**Onde confunde:** "melhorar a segurança do login" não é ação, porque não dá para saber quando acabou. Ação boa tem um teste que diz sim ou não. E linha sem dono não é plano, é desejo, mesmo em time de uma pessoa: escreva o nome dela.

**Se ele travar:** peça a manchete que mais o assustaria: "App do ___ expõe ___". É a raiz. Depois pergunte "como alguém sem dinheiro faria isso hoje à tarde?": é a folha mais barata.

**Para ir mais fundo:** existem escalas numéricas, como o DREAD, que dá nota a cinco critérios (dano, reprodução, facilidade, usuários afetados, descoberta) e tira uma média. As notas continuam sendo opinião de quem as dá, e a casa decimal finge uma precisão que não há. A cheat sheet da OWASP lembra que probabilidade e impacto já são difíceis de estimar e deixam de fora o trabalho de corrigir; por isso esse trabalho entra no desempate. Para manter o modelo junto do código, há modelo como código: pytm (em Python) e Threagile (em YAML).

## Marcos

`node .claude/scripts/trilha.js milestone 1.3 <id>`:

- `quatro-perguntas`: ele sabe as quatro perguntas e que o modelo é conversa contínua, não documento de entrega.
- `dfd`: ele desenha o sistema com as quatro peças, com o Supabase aberto nas partes que importam.
- `fronteiras`: ele marca onde a confiança muda, inclusive as fronteiras dentro do que é "dele". *Conceito:* a função na Vercel e o Postgres do Supabase são ambos seus; há fronteira entre eles? Resposta: sim, porque o poder muda. Com a chave secreta, a função alcança todas as linhas, e qualquer erro nela vira acesso ao banco inteiro; com o token do usuário, quem decide é a RLS. Caça quem acha que fronteira é só entre o seu sistema e o resto do mundo.
- `stride`: ele aplica as letras por elemento e escreve ameaças concretas. *Aplicação:* o gateway de pagamento avisa o seu sistema por webhook; que letras valem para quem manda e para a seta, e o que cada uma quer dizer ali? Para quem manda, S (qualquer um faz POST no endereço fingindo ser o gateway) e R (o gateway diz que avisou, você diz que não, e ninguém guardou o aviso). Para a seta, T (valor alterado, ou um aviso antigo reenviado), I (dado do pagador exposto num log) e D (enxurrada de avisos, ou aviso que não chega e pedido pago que fica parado). Caça quem modela o gateway como confiável por ser uma empresa grande e esquece que a URL é pública.
- `arvore-e-prioridade`: ele monta uma árvore para o objetivo que mais assusta e sai com um top 5 com dono e ação.

## Laboratório

Recomendado (★), cerca de uma hora. Ele escreve o modelo do sistema dele na caixa da 0.2, em `~/oficina/modelo-de-ameacas.md`. Para entrar nela, da pasta da sala: `node oficina-kit/devcontainer/caixa.mjs entrar` (Docker Desktop) ou `multipass shell oficina` (VM). Se a caixa estiver desligada, `node oficina-kit/devcontainer/caixa.mjs subir` antes. Ninguém ataca nada: é um arquivo de texto. Antes, mostre a ele o esqueleto do `material.md` desta aula; os títulos e as colunas são fixos porque o conferidor lê o arquivo. Para criá-lo: `nano ~/oficina/modelo-de-ameacas.md`, colar o esqueleto, preencher, e sair com Ctrl+O, Enter e Ctrl+X.

1. **Ferramenta.** Markdown com um diagrama Mermaid é o padrão. Quem prefere desenhar usa o Threat Dragon: na caixa, `cd ~/oficina/kit && ./oficina subir threat-dragon` (baixa uns 130 MB), e abre no navegador do Burp o endereço que o comando mostra: `http://127.0.0.1:8082` no Docker Desktop, o IP da caixa com a porta 8082 na VM. Entre com "Login to Local Session". Como o navegador roda no computador, o JSON é salvo lá, não na caixa: guarde direto em `oficina-seguranca/`. Ele substitui só o diagrama; as tabelas em Markdown continuam obrigatórias, porque é delas que o conferidor lê. Sem um sistema próprio, ele modela um que conheça bem, ou a agenda de barbearias da aula; quando o Balcão, o app da trilha, for publicado, poderá modelá-lo pelo `docs/visao-geral.md`. *Se o Threat Dragon não subir*, siga com o Markdown: a ferramenta não é o exercício.
2. **Elementos e fluxos**, com ids, e o diagrama. *Esperado:* cabe numa tela e toda seta tem nome. Para conferir, ele usa o app com a aba Network aberta: cada destino diferente que aparece ali tem de estar no desenho (fonte, imagem e estilo do próprio site não contam). O que sai das funções ele confere no código e nas variáveis de ambiente, e o que entra por fora, nas rotas de webhook. Se faltar um, achou uma seta esquecida.
3. **Fronteiras**, cada uma dizendo o que muda ao cruzar. *Esperado:* ao menos uma entre peças que são dele, e a linha entre clientes se o banco é compartilhado.
4. **STRIDE:** ao menos uma ameaça por fluxo que cruza fronteira. Mais a linha "Entradas não confiáveis", com o que o LLM devolve, o que chega no webhook e o que as automações trazem, ou a declaração de que o sistema não tem um deles. Automação é entrada porque repassa texto dos outros: se um n8n lê e-mails e grava no banco, quem escreve o e-mail escreve no banco. *Esperado:* cada ameaça é uma frase com alguém fazendo algo. Se saiu só o nome da letra, reescreva.
5. **Árvore e top 5**, com probabilidade, impacto, dono e ação. A árvore vale em lista com hífens, em bloco de código ou em Mermaid; o `material.md` tem a forma em lista, a mais fácil de escrever. *Se sair "a seção 4 está vazia ou ainda com o texto do esqueleto",* falta escrever a árvore ou trocar o texto entre `<` e `>`.
6. **Conferência:** `cd ~/oficina/kit && ./oficina conferir 1.3`, na caixa. *Esperado:* `forma: passa`; se não passar, a saída diz o fluxo sem ameaça ou a seção que falta. *Se o comando não existir no kit dele*, confiram juntos pela lista no fim do `material.md`.
7. **Guardar fora da caixa**, porque refazer a caixa apaga o arquivo. No computador, na pasta da sala:

   ```
   node oficina-kit/devcontainer/caixa.mjs trazer oficina/modelo-de-ameacas.md ../oficina-seguranca
   ```

   Na VM: `multipass transfer oficina:/home/ubuntu/oficina/modelo-de-ameacas.md ../oficina-seguranca/`. *Esperado:* o arquivo aparece em `oficina-seguranca`, ao lado da pasta da sala.

Ele traz a saída do conferidor e o top 5, colado aqui. Passa se toda seta que cruza fronteira tem ao menos uma ameaça; se o LLM, o webhook e as automações aparecem como entradas não confiáveis; e se o top 5 tem dono e ação. O script só vê a forma. Você vê o resto: ameaça concreta, do sistema dele, e a fronteira entre clientes. O Claude da oficina pode ajudar a desenhar; cada ameaça e cada prioridade é decisão dele, então peça que defenda a primeira do top 5.

## Para fixar

No fim, ele deveria conseguir dizer, sem olhar:

- Eu desenho antes de listar, porque ninguém lembra de ameaça numa peça que não está no desenho.
- Há fronteira quando muda o dono ou muda o poder, inclusive entre duas peças minhas e entre dois clientes na mesma tabela.
- O que o LLM devolve é entrada de estranho, porque ele leu o que um estranho escreveu. O que chega no webhook também, porque qualquer um pode chamar aquele endereço.
- Ameaça boa tem alguém fazendo algo; ação boa tem um dono e um teste.
- No meu sistema, a seta que eu tinha esquecido era ___.

Onde isso entra: toda feature nova muda o `modelo-de-ameacas.md`. Que dado cruza que fronteira, e o que pode dar errado ali?

Próxima: 1.4, Ética, lei e as regras do laboratório. Gancho: o modelo diz onde atacar; antes de atacar qualquer coisa, a lei diz o que é dele e o que é crime.
