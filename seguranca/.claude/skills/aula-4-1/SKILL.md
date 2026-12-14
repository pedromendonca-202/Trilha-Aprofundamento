---
name: aula-4-1
description: Aula 4.1, Login, política de senha e credential stuffing; a política da NIST 800-63B-4, senha vazada por k-anonimato, limite de tentativas que freia o robô sem trancar a vítima e respostas que não dizem quem tem conta. Carregue apenas quando o estado indicar esta aula.
user-invocable: false
---

# Aula 4.1: Login, política de senha e credential stuffing

**Goal:** o aluno separa autenticar de autorizar, aplica a política de senha da NIST 800-63B-4 no lugar das regras de composição, bloqueia senha vazada sem mandar a senha a ninguém, implementa uma regra de antiautomação por conta e por IP que freia o robô sem trancar o dono, e deixa login, cadastro e reset respondendo igual para conta que existe e que não existe.

Contexto para discorrer, do seu jeito: o login dele funciona. Agora imagine que, esta madrugada, um site de receitas que ele nem conhece foi invadido, e uma cliente da loja dele usava lá o mesmo email e a mesma senha. O atacante não precisa atacar a loja: ele entra pela porta da frente, com a senha certa. O sistema não foi "hackeado" em lugar nenhum, e a conta dela foi tomada.

Este é o primeiro passo do módulo, que inteiro trata de uma pergunta: de quantos jeitos alguém vira outra pessoa no seu sistema? Pela senha (hoje), pelo que o login entrega (sessão, 4.2), pelo login de terceiros (4.3 e 4.4), por um segundo fator fraco (4.5) e pelo "esqueci minha senha" (4.6). O fio de hoje: o que conta como prova, que senha aceitar, como recusar a que já vazou, como frear o robô que testa milhares, e como não contar a ele quem é cliente.

Fica para depois: limite de uso fora do login e bots (7.3), alerta de ataque ao login (13.1).

## Antes de começar

Pergunte como é o login dos sistemas dele: a tela chama o Supabase direto do navegador, passa por uma rota no servidor ou usa outro provedor? Os exemplos e o marco `stuffing` mudam com a resposta. Retome em um minuto o que ele não lembrar:

- **Hash de senha** (3.3): o servidor guarda o resultado de uma conta lenta de propósito, não a senha. Para conferir um login, refaz a conta, e isso leva um tempo que dá para medir. Essa demora volta no último marco.
- **Requisição à mão** (2.1): quem ataca não usa a tela; manda o mesmo pedido por um script, quantas vezes quiser.
- **IP:** o endereço de quem fez a conexão. Um atacante aluga milhares deles; um escritório inteiro pode dividir um só.

## Como explicar

### fatores

**Comece por:** a cena de uma portaria. A pessoa diz "sou a Ana da sala 12", mostra o documento e o porteiro confere a lista de quem pode subir ao 12º andar. Pergunte onde está cada um desses três passos no app dele.

**A ideia:** são três perguntas que costumam vir misturadas na palavra "login".

1. **Identificar:** quem você diz ser? É digitar o email. Não prova nada; email qualquer um sabe.
2. **Autenticar:** você prova? É a senha, a digital, a chave.
3. **Autorizar:** essa pessoa pode fazer isto? É outra decisão, tomada de novo a cada ação, e é o assunto do módulo 5.

A prova pode ser de três tipos, e cada tipo é um **fator**: algo que você **sabe** (senha), algo que você **tem** (o celular, uma chave física) e algo que você **é** (digital, rosto). O que dá força é misturar tipos, porque cada um se rouba de um jeito diferente. Quem copia a sua senha de um vazamento não leva junto o seu celular.

**Mostre:**

```
Tela 1: senha          Tela 2: nome da primeira escola    → sabe + sabe = 1 fator
Tela 1: senha          Tela 2: código no app do celular   → sabe + tem  = 2 fatores
Tela 1: toque na chave física, com PIN                    → tem  + sabe = 2 fatores numa tela só
```

**Onde confunde:** contar telas. Duas etapas com o mesmo tipo de prova caem no mesmo golpe: a página falsa que pede a senha também pergunta o nome da escola. E "está logado" não quer dizer "pode": o login responde a pergunta 2, e muito vazamento nasce de o código parar aí.

**Se ele travar:** pergunte, para cada prova: "o que o ladrão precisa fazer para conseguir isto?". Se a resposta é a mesma para as duas, é um fator só.

**Para ir mais fundo:** conta padrão é autenticação já quebrada. O `admin`/`admin` do seed que foi para produção é uma senha publicada. A regra é nenhuma conta de exemplo fora do ambiente local, e primeira senha sempre gerada.

### politica-nist

**Comece por:** a pergunta de previsão do marco, sobre a clínica que exige maiúscula, número e símbolo e troca a cada 90 dias. Deixe ele escrever a senha que a recepcionista vai estar usando.

**A ideia:** a regra foi feita pensando em sorteio, e gente não sorteia. Diante de "precisa de maiúscula, número e símbolo", quase todo mundo faz o mesmo: palavra conhecida, maiúscula no começo, número e símbolo no fim. Diante de "troque", soma um. O atacante sabe disso e testa essas variações primeiro. A regra deixou a senha mais chata de lembrar e não deixou mais difícil de adivinhar.

A NIST, o órgão americano de padrões, proibiu as duas exigências na versão de julho de 2025 da norma 800-63B-4. No lugar entram duas coisas que funcionam: **tamanho**, porque cada caractere multiplica o trabalho de quem tenta tudo, e **lista de bloqueio**, que recusa o que o atacante tentaria primeiro.

**Mostre:**

| Regra antiga | O que as pessoas fazem | No lugar dela |
|---|---|---|
| maiúscula + número + símbolo | `Clinica@2026` | nenhuma regra de composição |
| trocar a cada 90 dias | `Clinica@2027` | trocar só com indício de vazamento |
| mínimo de 8 | 8, exatos | mínimo de 15 se a senha é a única prova; 8 se há um segundo fator |
| "não pode colar" | senha curta, fácil de digitar | gerenciador de senhas sempre funciona; colar também |
| "nome do primeiro pet?" | está no Instagram | proibido pergunta de segurança e dica |

E a lista de bloqueio tem três fontes: senhas de vazamentos, palavras de dicionário e palavras do seu contexto (o nome do produto, o nome do usuário). Quando recusar, diga o motivo: "esta senha apareceu em vazamentos" ensina; "senha inválida" faz a pessoa pôr um `!` no fim.

**Onde confunde:** "mas a documentação do Supabase manda exigir símbolos". Manda mesmo: a página de senha sugere a opção mais forte de caracteres obrigatórios. Siga a norma: suba o tamanho mínimo e deixe a composição desligada. Confunde também achar que 15 caracteres são crueldade: `tres gatos dormem na varanda azul` tem 33 e se lembra de primeira.

**Se ele travar:** peça duas senhas, uma que cumpra "8 com símbolo" e uma frase de cinco palavras que só ele diria. Qual ele lembra amanhã? Qual um programa acha antes?

**Para ir mais fundo:** o sistema deve aceitar pelo menos 64 caracteres, com espaço e Unicode, e conferir a senha inteira, sem cortar (o limite de 72 bytes do bcrypt é da 3.3). O campo é `type=password`, com um botão de mostrar o que foi digitado. A comparação com a lista é da senha inteira, não de pedaço: a norma não manda recusar toda frase que contenha "clinica". E ela é escrita para o governo americano; aqui não é lei, é o melhor padrão público.

### senha-vazada

**Comece por:** o impasse. Existe um serviço gratuito com bilhões de senhas já vazadas, o Pwned Passwords. Você quer saber se a senha que a cliente acabou de escolher está lá. Como perguntar sem entregar a senha dela?

**A ideia:** mande só um pedaço da impressão digital e faça a comparação em casa. Passo a passo:

1. O seu servidor calcula o SHA-1 da senha: 40 caracteres hexadecimais.
2. Manda ao serviço **só os 5 primeiros**.
3. O serviço devolve todos os finais que ele conhece com aquele começo, cada um com o número de vezes em que apareceu.
4. O seu servidor procura o resto na lista. Achou: senha vazada, recuse.

O serviço fica sabendo que você perguntou por uma entre cerca de duas mil senhas com aquele começo, e não qual, nem se achou. Esse truque de se esconder num grupo chama-se **k-anonimato**.

**Mostre:** ao vivo, com a senha `password`.

```
SHA-1("password") = 5BAA6 1E4C9B93F3F0682250B6CF8331B7EE68FD8
                    └─ vai ─┘ └────────── fica em casa ──────────┘

$ curl -s https://api.pwnedpasswords.com/range/5BAA6 | grep 1E4C9B93F3F0682250B6CF8331B7EE68FD8
1E4C9B93F3F0682250B6CF8331B7EE68FD8:52373976        ← 52 milhões de vezes (dez/2026)
```

No servidor dele, cabe numa função:

```js
import { createHash } from 'node:crypto'

export async function vezesVazada(senha) {
  const sha1 = createHash('sha1').update(senha).digest('hex').toUpperCase()
  const resposta = await fetch(`https://api.pwnedpasswords.com/range/${sha1.slice(0, 5)}`, {
    headers: { 'Add-Padding': 'true' },
  })
  if (!resposta.ok) throw new Error('pwned passwords: ' + resposta.status)
  const linha = (await resposta.text()).split('\r\n').find((l) => l.startsWith(sha1.slice(5)))
  return linha ? Number(linha.split(':')[1]) : 0
}
```

Onde isso mora: no cadastro e na troca de senha, no servidor. No Supabase é uma opção pronta, mas só a partir do plano Pro; no gratuito, é esta função na rota dele.

**Onde confunde:** "SHA-1 não estava quebrado?". Está, para guardar senha e para assinatura (3.1 e 3.3). Aqui ele não protege nada guardado: é só o jeito de organizar o índice. E a checagem não substitui a lista de contexto: em dezembro de 2026, `Clinica@2024` aparecia 46 vezes, e `Clinica@2026`, nenhuma. A próxima da fila ainda não vazou.

**Se ele travar:** você liga para a lista telefônica e pede "todos os sobrenomes que começam com Mend". Recebe a folha inteira e procura em casa. A pessoa do outro lado não sabe quem você procurava.

**Para ir mais fundo:** `Add-Padding` mistura linhas falsas, de contagem zero, para o tamanho da resposta não denunciar o começo pedido a quem espia a conexão; a função acima já as trata, porque zero é "não vazou". Se o serviço cair, a função dá erro em vez de responder "não vazou", e quem a chama decide. O comum é aceitar a senha e registrar, com uma lista local das mais usadas como reserva.

### stuffing

**Comece por:** os números do marco, sem explicar ainda: 40 mil tentativas, 3 mil IPs, poucas por conta. "Seu limite é de 30 por IP a cada cinco minutos. Ele vê o quê?"

**A ideia:** há três jeitos de testar senha, e cada um deixa uma marca diferente.

- **Força bruta:** muitas senhas numa conta. A conta acusa.
- ***Password spraying*:** uma senha comum (`Mudar@123`) em muitas contas. Cada conta vê um erro só.
- ***Credential stuffing*:** pares de email e senha **que já funcionaram em outro site**. Não é adivinhar: é apostar que a pessoa repetiu. As listas vêm de vazamentos e de *infostealers*, programas que esvaziam as senhas salvas no navegador da vítima.

Limite é um contador, e a pergunta é: contador de quê?

**Mostre:**

| Ataque | Quanto cada conta vê | Quanto cada IP vê | Quem percebe |
|---|---|---|---|
| força bruta: 10 mil senhas na conta da Ana | 10 mil | muito, ou pouco se espalhado | contador por conta |
| spraying: 1 senha em 10 mil contas, de um IP | 1 | 10 mil | contador por IP |
| stuffing: 40 mil pares, de 3 mil IPs | 1 a 3 | cerca de 13 | nenhum dos dois; só o **total** de falhas do sistema |

Agora a armadilha do outro lado. Se a regra for "5 erros, conta trancada", o atacante não precisa da senha da Ana: erra cinco vezes de propósito e a deixa do lado de fora no dia em que ela mais vende. A sua defesa virou a arma dele. Por isso a regra freia em vez de trancar: é o **bloqueio suave**. Este é um desenho que segura:

```
REGRA DE ANTIAUTOMAÇÃO DO LOGIN
par conta + IP   5 erros → espera de 30 s, que dobra a cada novo erro, até 1 hora; acerto zera
IP               30 erros em 5 min → espera; pega quem varre contas
conta            20 erros seguidos, de qualquer IP → desafio antirrobô antes da senha, e aviso ao dono
total            falhas muito acima do normal → desafio para todo mundo, por um tempo
```

Os números são ponto de partida; ele ajusta olhando o próprio log. Leia com ele quem cada linha protege: a Ana, do computador dela, é outro par conta e IP, e entra normalmente enquanto o robô espera.

E seja honesto sobre o stuffing: contador só reduz. Quem corta a raiz é recusar senha vazada no cadastro (o marco anterior) e pedir um segundo fator (4.5), porque o par roubado está certo.

**Onde confunde:** achar que o provedor já resolveu. O Supabase Auth limita login com senha **por IP**: 150 pedidos por cinco minutos, na mesma cota da renovação de sessão. Contra 3 mil IPs, não vê nada. Outro engano: pôr a regra só na rota dele. O endereço de login do Supabase é público e aceita a chave publicável que está no JavaScript do site; o robô pode bater lá direto. A trava que vale nas duas portas é a do próprio Auth, o CAPTCHA, que se liga no painel.

**Se ele travar:** esqueça o ataque e desenhe dois caixas de banco. Um conta quantas vezes cada *cartão* errou; o outro, quantas vezes cada *pessoa na fila* errou. Peça que ele invente um ladrão que escapa do primeiro, depois um que escapa do segundo.

**Para ir mais fundo:** a NIST (seção 3.2.2) fixa um teto: no máximo 100 falhas seguidas por conta, e aí a senha **é desativada** e precisa ser religada (na prática, recuperação de conta). Desafio, espera que cresce de 30 segundos a uma hora e sinais de risco aparecem lá como complementos, para o atacante dificilmente chegar ao teto. Frear muito antes é escolha de desenho desta aula; o que acontece nos 100 ele também escreve na regra. Dois cuidados de implementação. Espera é resposta `429` com `Retry-After`, não uma conexão parada, que gasta o seu servidor. E se o login passa pela rota dele, o IP que o Auth enxerga é o do servidor: clientes reais dividem a mesma cota, a não ser que ele ligue o repasse de IP, que exige a chave secreta.

### enumeracao

**Comece por:** "se o meu login disser 'usuário não encontrado', o que eu acabei de contar a um estranho?". Numa clínica de estética ou de saúde mental, a resposta é: quem é paciente.

**A ideia:** **enumeração** é descobrir quem tem conta testando emails e olhando a diferença. Serve para o atacante limpar a lista antes do stuffing, e às vezes já é o vazamento em si. A conta se denuncia de quatro jeitos: pela **mensagem**, pelo **status**, pelo **redirecionamento** e pelo **tempo**. Os três primeiros se resolvem com uma resposta só. O quarto quase ninguém olha.

Por que o tempo? Se o email não existe, não há senha para conferir, e o servidor responde logo. Se existe, ele faz a conta lenta do hash. A demora é a resposta.

**Mostre:** tempos ilustrativos, no formato que ele vai ver no laboratório.

```
POST /api/entrar {"email":"nao-existe@x.test", ...}  → 401 "Usuário não encontrado"    12 ms
POST /api/entrar {"email":"ana@aurora.test",   ...}  → 401 "Senha incorreta"           95 ms

depois de unificar só a mensagem:
     nao-existe  → 401 "Email ou senha incorretos"    12 ms      ← ainda dá para separar
     ana         → 401 "Email ou senha incorretos"    95 ms
```

Há duas correções, conforme quem confere a senha. Se é o código dele, quando o email não existe ele confere a senha contra um hash fictício e gasta o mesmo tempo. Se é um provedor, ele não controla a conta de dentro, então dá um piso a toda recusa:

```ts
const inicio = Date.now()
const { error } = await supabase.auth.signInWithPassword({ email, password })
if (error) {
  await new Promise((r) => setTimeout(r, Math.max(0, 400 - (Date.now() - inicio))))
  return NextResponse.json({ erro: 'Email ou senha incorretos' }, { status: 401 })
}
```

O piso vale na sua rota. Pelo endereço do Auth, que é público, a diferença continua; o que encarece medir por lá é o CAPTCHA do próprio Auth, o mesmo do marco anterior, que também cobre cadastro e reset.

As outras duas portas seguem a mesma ideia: a tela diz sempre o mesmo, e a verdade vai por email, que só o dono lê.

```
Cadastro com email que já existe   tela: "Enviamos um link para o seu email"
                                   email para a dona: "Você já tem conta. Quer entrar?"
Reset de qualquer email            tela: "Se existir uma conta, enviamos o link"
```

O texto igual não basta. No reset, quem tem conta recebe um email, e enviar demora. E o Supabase recusa com `429` o segundo pedido em menos de um minuto, mas só se a conta existe. Num teste local, em dezembro de 2026, direto no Auth:

```
              1º pedido        2º pedido, logo em seguida
nao-existe    200    30 ms     200   40 ms
ana           200   900 ms     429                          ← só quem tem conta recebe isto
```

Então a sua rota mostra a mesma tela qualquer que seja a resposta do Auth, anota o erro no log e usa o mesmo piso de tempo do login, com um número maior que a demora do envio. O cadastro pede o mesmo cuidado, com o sinal trocado: no Supabase, ali quem demora é o email novo, que passa pelo hash e recebe a confirmação.

**Onde confunde:** "passo tudo pelo Supabase, então é igual". A mensagem é igual, o tempo não: no código dele (dezembro de 2026), email inexistente responde antes de conferir hash nenhum. E no cadastro depende da configuração: com a confirmação de email ligada, ele devolve um usuário de mentira; desligada, responde `User already registered`.

**Se ele travar:** você liga para um hotel e pede para falar com a sua amiga. "Não temos hóspede com esse nome" conta uma coisa; "não passamos informação sobre hóspedes", nenhuma. Depois acrescente: se antes de dizer a segunda frase o atendente demora só quando ela está lá, ele contou do mesmo jeito.

**Para ir mais fundo:** é uma troca com a experiência: quem errou o próprio email vai demorar a perceber. Num produto em que ter conta não diz nada sobre ninguém, dá para aceitar a mensagem clara no cadastro, por escrito. O piso de tempo tem de ficar acima do caso lento sob carga, senão a diferença volta na hora do pico. E toda recusa passa pela mesma saída: "conta bloqueada" e "email não confirmado" também contam que a conta existe, e o Supabase responde `User is banned` a quem foi banido antes mesmo de conferir a senha. O mesmo vale para o contador do marco anterior: ele conta o email digitado, exista ou não, senão o desafio só aparece para quem tem conta.

## Marcos

`node .claude/scripts/trilha.js milestone 4.1 <id>`:

- `fatores`: ele separa identificar, autenticar e autorizar, e conta fatores por tipo. *Conceito:* um app pede senha e depois "nome da sua primeira escola"; quantos fatores são? Caça quem conta etapas em vez de tipos de prova.
- `politica-nist`: ele sabe a política da 800-63B-4 e o porquê de cada regra, inclusive quando a ferramenta sugere o contrário. *Previsão, antes:* uma clínica exige maiúscula, número e símbolo e troca a cada 90 dias; que senha a recepcionista estará usando daqui a um ano? Caça quem acha que regra de composição deixa a senha mais forte.
- `senha-vazada`: ele explica o k-anonimato e onde a checagem mora no plano dele.
- `stuffing`: ele diferencia força bruta, spraying e stuffing e desenha o limite por conta e por IP com atraso progressivo. *Aplicação:* o login recebe 40 mil tentativas de 3 mil IPs, cada IP com dez emails diferentes; qual limite segura e qual tranca a dona da loja? Resposta boa: o limite por IP vê umas 13 tentativas de cada e não reage; trancar a conta em poucos erros deixa a dona de fora; o que segura é fricção por conta, reação ao total de falhas e, na raiz, senha vazada recusada e segundo fator. Caça quem confia só no limite por IP ou tranca a conta em poucos erros.
- `enumeracao`: ele sabe as quatro formas de a conta se denunciar, o tempo inclusive, no login, no cadastro e no reset.

## Caso real

Snowflake, 2024 (relatório da Mandiant, 10/06/2024). Conte depois do marco `stuffing`. Um grupo que a Mandiant chama de UNC5537 entrou no banco de dados na nuvem de muitas empresas, baixou os dados e tentou extorqui-las. Ninguém invadiu a Snowflake: as entradas foram com usuário e senha **certos** de contas dos clientes, roubados por infostealers, alguns desde 2020. Cerca de 165 organizações foram avisadas.

O relatório lista três causas, e as três são desta aula: as contas não tinham segundo fator; senhas roubadas anos antes ainda valiam, porque ninguém as trocou; e não havia lista de redes permitidas. Repare na segunda: a NIST proíbe a troca por calendário e **manda** trocar quando há indício de vazamento. Aqui havia o indício, nas listas dos infostealers, e as senhas continuaram as mesmas. Nenhuma regra de maiúscula e símbolo teria mudado nada: a senha estava certa.

## Laboratório

**O que dá para fazer hoje.** A parte do Balcão ainda não foi publicada, e o kit não tem outro login para esta aula. O passo 1 vale como está. O ataque do passo 2 ele faz em dois labs gratuitos da PortSwigger: [Username enumeration via different responses](https://portswigger.net/web-security/authentication/password-based/lab-username-enumeration-via-different-responses), pela mensagem, e [Username enumeration via response timing](https://portswigger.net/web-security/authentication/password-based/lab-username-enumeration-via-response-timing), pelo tempo, com um limite por IP que se contorna por cabeçalho. Na edição Community o Intruder do Burp é lento, mas dá conta. A correção e a medição no Balcão (passos 3 e 4) ficam para depois, sem prejuízo da aula.

**Corrigir o que atacou.** Dois desafios de código do Juice Shop, depois de `cd ~/oficina/kit && ./oficina subir juice-shop`. Abre direto, mesmo sem ter feito o ataque. A página é em inglês, e o aviso de cookies cobre o botão Submit: feche-o antes. As correções saem em ordem sorteada; leia o que muda, não o número.

- ***Password Strength***, em `http://127.0.0.1:3080/#/coding-challenge/weakPasswordChallenge` (na VM, `http://<IP-DA-VM>:3000` e o mesmo final). **Procure** (*Find It*) onde a senha nova é gravada sem conferência nenhuma. **Escolha** (*Fix It*) a que exige tamanho mínimo e recusa senha que está na lista das mais comuns. Duas enganam porque somam número, símbolo e maiúscula, a regra que a recepcionista do marco `politica-nist` contorna; outra só olha a lista e aceita senha curta. A explicação do desafio cita a edição antiga da NIST, com mínimo de 8: vale o número da aula.
- ***Reset Morty's Password***, no mesmo endereço com `resetPasswordMortyChallenge`. É o limite que o segundo lab fura. **Procure** a linha que escolhe quem é contado: ela lê o `X-Forwarded-For`, um texto que o atacante escreve. Valor novo, contador novo. **Escolha** a que apaga essa linha. Baixar de 100 para 10 pedidos não resolve: dez de quem, se cada pedido diz ser outra pessoa?
- **Vá além da resposta oficial.** A linha `app.enable('trust proxy')` continua lá, e com ela o próprio Express tira o IP do `X-Forwarded-For`. Sem um proxy na frente que sobrescreva esse cabeçalho, o contador ainda recomeça a cada valor inventado. A borda do kit sobrescreve; a hospedagem dele, ele precisa conferir.
- **Entendeu se** ele diz, para o login dele, o que se conta, de onde vem o IP e quem escreve esse valor. E por que este limite, mesmo certo, não vê os 3 mil IPs do marco `stuffing`.

Na oficina, contra o login do Balcão. Uns 40 minutos.

1. Escreva a regra de antiautomação do login em três linhas: o que se conta, por qual chave (conta, IP, par) e o que acontece em cada limite. *Esperado:* cada linha diz um número e uma consequência, e nenhuma tranca a conta de vez em poucos erros.
2. Com a lista sintética de pares do kit, um script (o agente da oficina pode escrever) dispara contra o login do Balcão de dentro do contêiner atacante (`./balcao atacante`, que tem IP próprio). Meça o tempo de cada resposta, separando emails que existem no seed dos que não existem, e anote medianas, mensagens e status. *Esperado:* mensagens diferentes, e a mediana dos que existem bem maior. Se os tempos saírem misturados, mande uma requisição por vez e descarte as dez primeiras.
3. Corrija: mensagem e status únicos, tempo igual nos dois casos, os dois contadores com espera crescente (o do par conta e IP, e o do IP sozinho) e fricção por conta antes do teto. O do IP é o que freia este script: a lista quase não repete email, e o par sozinho nunca dispararia.
4. Repita o script e, durante o ataque, entre como a dona da conta-alvo pelo navegador de laboratório. *Esperado:* o script passa a receber `429`, e ela entra. Se ela também for barrada, o contador está por conta, ou a rota está vendo o mesmo IP para os dois: imprima o IP que ela usa.

Passa se a diferença de mediana entre existe e não existe ficou dentro do ruído, a taxa do script caiu pelo atraso, e a dona entrou com a senha certa durante o ataque. Ele traz as três linhas, os números de antes e depois e o diff da correção; `./balcao conferir 4.1` confirma de fora.

Sem o Balcão à mão, os passos 1 a 3 valem num app dele rodando em `localhost`, com contas inventadas.

## Para fixar

No fim, ele deveria conseguir dizer, sem olhar:

- Duas perguntas do tipo "você sabe" são um fator só.
- Senha boa é longa e nunca vazada; símbolo obrigatório e troca por calendário só produzem `Clinica@2027`.
- Para saber se a senha vazou, mando 5 caracteres do hash e comparo em casa.
- Limite por IP não vê ataque espalhado, e trancar a conta dá ao atacante o poder de trancar a minha cliente; eu freio, não tranco.
- As minhas rotas de login, cadastro e reset respondem igual, no texto e no tempo, para quem tem e quem não tem conta; no endereço público do Auth, quem segura é o CAPTCHA.

Onde isso entra: no próximo sistema, a regra de antiautomação é escrita antes da tela de login, e o cadastro recusa senha vazada desde o primeiro dia.

Próxima: 4.2, Sessões no seu stack. Gancho: o login deu certo; o que ele entrega ao navegador agora vale tanto quanto a senha, e é isso que o CircleCI perdeu.
