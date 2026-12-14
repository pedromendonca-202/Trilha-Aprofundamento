---
name: aula-3-3
description: Aula 3.3, Senhas: por que senha se deriva e não se cifra, argon2id e scrypt nos parâmetros da OWASP, como um hash rápido cai diante de wordlist e por que o custo por tentativa decide, e como migrar hash antigo. Carregue apenas quando o estado indicar esta aula.
user-invocable: false
---

# Aula 3.3: Senhas: guardar e quebrar

**Goal:** o aluno guarda senha com argon2id (ou scrypt) nos parâmetros recomendados, sabe o que o provedor de autenticação dele usa, migra hash antigo sem pedir reset geral, e prova com números, quebrando hashes que ele mesmo gerou, por que SHA-256 de senha é falha.

Contexto para discorrer, do seu jeito: abra com uma pergunta estranha. "O seu sistema precisa saber a senha do usuário?" Quase todo mundo diz que sim. Não precisa: ele só precisa conferir que a pessoa sabe. Dessa diferença sai a aula inteira. Se o sistema não precisa saber, não deve guardar nada de onde a senha possa voltar.

Depois diga contra o quê a defesa é feita: o dia em que alguém copia a tabela de usuários. Pode ser um backup esquecido, uma injeção de SQL, um acesso de ex-funcionário. A partir daí não há mais tela de login no caminho. Quem tem a cópia testa senhas no computador dele, sem limite de tentativas e sem disparar alerta. A única defesa que continua valendo é a que foi gravada junto com cada senha, e é isso que o aluno vai escolher hoje. O fio dos marcos: o que guardar, com quais parâmetros, o que acontece depois do vazamento, quanto custa cada tentativa, e como consertar um sistema que já nasceu errado.

Fica para depois: política de senha, senha vazada e teste de senhas na tela de login (4.1), passkeys (4.5), onde guardar segredos como o pepper (8.1 e 8.2). A aula é em sala e na oficina. Se o tempo apertar, deixe de fora os "Para ir mais fundo" e faça o `medir` junto com o laboratório.

## Antes de começar

- **Hash** (3.1): uma impressão digital do texto. Entra qualquer coisa, sai um valor curto, e não há conta que faça o caminho de volta. Mas qualquer um pode calcular o hash de um palpite e comparar.
- **Cifra** (3.1): embaralha com uma chave e desembaralha com a mesma chave. Ou seja, foi feita para voltar.
- **A Adobe** (3.1): as senhas estavam cifradas sob uma chave só, e senha igual dava cifrado igual. É o exemplo do que não fazer, e hoje ele vê o jeito certo.
- **Agilidade** (3.1): o dado guardado diz com qual algoritmo foi feito, para dar para trocar depois. Volta hoje no formato do hash.

## Como explicar

### derivar-nao-cifrar

**Comece por:** "se o seu banco vazar hoje, o que a pessoa que copiou a tabela lê na coluna de senha?". Deixe ele responder sobre um sistema dele, mesmo que a resposta seja "não sei".

**A ideia:** há três jeitos de guardar, e cada um melhora o anterior.

1. **Cifrar.** A senha vira letras embaralhadas, mas existe uma chave que desfaz tudo. Vazou a chave, voltam todas as senhas de uma vez.
2. **Passar um hash comum**, como SHA-256. Agora não há chave e não há volta. O problema é outro: SHA-256 foi feito para ser rápido, e quem copiou a tabela testa palpites na mesma velocidade.
3. **Derivar com uma função lenta de propósito.** Derivar é calcular, a partir da senha, um valor do qual ela não volta, só que gastando tempo e memória. Cada palpite passa a custar caro. Essa família se chama **KDF de senha** (do inglês para "função de derivação de chave"), e é a resposta certa. A da aula é o **argon2id**.

No cadastro, o sistema deriva e guarda o resultado. No login, deriva de novo o que a pessoa digitou e compara. A senha em si nunca é gravada.

Entram mais duas peças. O **sal** é um valor aleatório, um por usuário, guardado ao lado do hash, à vista. Ele entra na conta junto com a senha, e por isso faz três coisas:

- duas pessoas com a mesma senha ficam com hashes diferentes;
- tabelas prontas, calculadas antes do vazamento, não servem;
- cada conta precisa ser atacada em separado.

O **pepper** é um segredo só, igual para todos, guardado **fora** do banco: num cofre de segredos ou numa variável do servidor. Quem levou apenas a cópia do banco não consegue nem começar a testar.

**Mostre:** com o pacote `argon2` do npm. Ele sorteia o sal sozinho e usa argon2id por padrão.

```js
import argon2 from 'argon2'
const opcoes = { memoryCost: 19456, timeCost: 2, parallelism: 1 }   // 19 MiB; o próximo marco explica

const daAna  = await argon2.hash('girassol-azul', opcoes)   // cadastro da Ana
const doBeto = await argon2.hash('girassol-azul', opcoes)   // o Beto escolheu a mesma senha

daAna === doBeto                             // false: sais diferentes
await argon2.verify(daAna, 'girassol-azul')  // true
await argon2.verify(daAna, 'Girassol-azul')  // false
```

Aponte a segunda linha de `hash`: ninguém que leia a tabela percebe que Ana e Beto têm a mesma senha. Na Adobe, era só olhar.

**Onde confunde:** "tem sal, então está seguro". O sal impede que o trabalho feito numa conta sirva para outra. Ele não deixa cada palpite mais caro e não salva uma senha fraca: o sal está ali ao lado, e quem copiou a tabela o usa na conta. Quem encarece o palpite é a função lenta.

**Se ele travar:** pense em provar que alguém sabe uma receita sem anotar a receita. Você guarda uma foto do bolo pronto. Quando a pessoa volta, ela faz o bolo de novo e você compara com a foto. Derivar é isso, e função lenta é um bolo que demora a assar: quem quer adivinhar precisa assar um por palpite. A analogia quebra num ponto: bolos parecidos existem, e no hash um caractere trocado muda tudo.

**Para ir mais fundo:** o pepper tem um custo. Para trocá-lo é preciso recalcular os hashes, e isso exige a senha de cada um, que só aparece no login. E ele é uma camada a mais, nunca o lugar da função lenta. No pacote `argon2`, é a opção `secret`, um `Buffer` que precisa ir tanto no `hash` quanto no `verify`.

### parametros

**Comece por:** "lenta quanto?". Se cada login demorar dez segundos, o usuário vai embora. Se demorar um microssegundo, o ataque fica barato. Alguém precisa escolher o ponto, e ele não precisa inventar: a OWASP publica os mínimos.

**A ideia:** o argon2id tem três botões.

- **Memória** (`m`): quanta memória cada conta ocupa. É o mais importante. Uma placa de vídeo é boa em fazer milhares de contas pequenas ao mesmo tempo. Se cada uma ocupa 19 MiB, a memória da placa acaba muito antes, e bem menos contas rodam em paralelo.
- **Iterações** (`t`): quantas passadas são feitas sobre essa memória.
- **Paralelismo** (`p`): em quantas partes a conta se divide.

E a escolha, na ordem em que ele deve decidir:

| Situação | Função | Mínimo da OWASP |
|---|---|---|
| Sistema novo | argon2id | 19 MiB, 2 iterações, paralelismo 1 |
| Não há argon2id disponível | scrypt | N=2^17, r=8, p=1 |
| Sistema antigo que já usa | bcrypt | custo 10 ou mais, e o limite de 72 bytes |
| Uma norma exige FIPS | PBKDF2-HMAC-SHA256 | 600.000 iterações |

São pisos, não metas: se o servidor aguenta mais, suba. Ele não precisa decorar as linhas de baixo, só saber ler:

- no scrypt, `N` e `r` juntos definem a memória (aqui, 128 MiB), e `p` é o paralelismo;
- no bcrypt, cada ponto a mais no custo dobra o trabalho;
- **FIPS** é a norma de criptografia do governo dos EUA. Se ninguém a exigiu em contrato, essa linha não é para ele.

**Mostre:** o que fica gravado no banco. O formato se chama **PHC**, e a linha conta a própria história:

```
$argon2id$v=19$m=19456,t=2,p=1$<sal>$<hash>
 │         │    │                │     └ o resultado
 │         │    │                └ o sal deste usuário, à vista
 │         │    └ 19.456 KiB (19 MiB), 2 iterações, paralelismo 1
 │         └ versão do algoritmo
 └ algoritmo
```

É por isso que `argon2.verify` não pede os parâmetros: eles vêm da própria linha. É também a agilidade da 3.1. Se no ano que vem ele subir a memória, as linhas antigas continuam conferindo e as novas já nascem mais fortes.

Sem instalar pacote, o scrypt do Node resolve:

```js
import { randomBytes, scrypt, timingSafeEqual } from 'node:crypto'
import { promisify } from 'node:util'
const derivar = promisify(scrypt)
const custo = { N: 2 ** 17, r: 8, p: 1, maxmem: 256 * 1024 * 1024 }

export async function guardar(senha) {
  const sal = randomBytes(16)
  return { sal, hash: await derivar(senha, sal, 32, custo) }
}
export async function conferir(senha, { sal, hash }) {
  return timingSafeEqual(await derivar(senha, sal, 32, custo), hash)
}
```

O `maxmem` está ali porque esses parâmetros pedem 128 MiB, e o limite padrão do Node é 32 MiB. Sem aumentar, a chamada dá erro. Se o agente "consertar" o erro baixando o `N`, ele trocou a segurança por uma mensagem a menos.

Uma diferença para o `argon2`: aqui os parâmetros moram só no código. Num sistema de verdade, grave `N`, `r` e `p` ao lado do sal e do hash. Sem isso, no dia em que ele subir o `N`, ninguém que já tem conta consegue entrar.

**Onde confunde:** achar que o bcrypt lê a senha inteira. Ele usa só os primeiros 72 **bytes** e, em muitas bibliotecas, ignora o resto em silêncio. Letra acentuada ocupa dois bytes, então uma frase longa em português chega lá antes do que parece. Quem mantém bcrypt recusa no cadastro o que passar de 72 bytes, com uma mensagem clara.

**Se ele travar:** volte à linha do formato PHC e peça que ele leia em voz alta, pedaço por pedaço. Se ele sabe dizer o que é cada parte, o marco está feito.

**Para ir mais fundo:**

- "Então passo um SHA-256 antes do bcrypt, e cabe em 72 bytes." Esse pré-hash cria outra falha: se os bytes crus do hash tiverem um byte nulo no meio, muitas versões do bcrypt param de ler ali, e sobra uma entrada curtinha.
- O `node:crypto` tem `argon2` desde a versão 24.7. Ele devolve só os bytes do resultado: sal, parâmetros e formato PHC ficam por conta de quem chama. O pacote do npm já entrega a linha pronta, e os padrões dele são mais altos que o mínimo da OWASP.
- Confira a senha exatamente como foi digitada: sem cortar, sem trocar maiúscula, sem tirar espaço do fim.
- Conta lenta também custa para o servidor. Quem dispara mil logins por segundo gasta a memória e a CPU dele. Por isso função lenta e limite de tentativas (4.1) andam juntos.

### como-se-quebra

**Comece por:** a pergunta de previsão do marco, antes de qualquer número. Diga só que *dump* é a cópia da tabela que vazou. Peça que ele escreva o palpite: segundos, horas ou anos?

**A ideia:** ninguém desfaz o hash. Quem copiou a tabela faz o que o login faz: pega um palpite, calcula, compara. E a ordem dos palpites segue o jeito como as pessoas escolhem senha:

1. **Lista:** senhas que já vazaram em outros sites. É o passo mais barato e o que mais rende.
2. **Lista com regras:** as mesmas palavras com os enfeites de sempre, maiúscula no começo, ano no fim, `@` no lugar do `a`.
3. **Força bruta:** todas as combinações, e só as curtas, porque cada caractere a mais multiplica o trabalho.

Para quem defende, isso vira uma conta só: **palpites × contas ÷ tentativas por segundo**. O construtor mexe em dois desses números. O sal faz a lista ter de ser refeita para cada conta. A função lenta derruba as tentativas por segundo.

**Mostre:** a conta, em código. As velocidades são redondas, para o exemplo; as de verdade ele mede no próximo marco.

```js
const segundos = (palpites, contas, porSegundo, temSal) =>
  (palpites * (temSal ? contas : 1)) / porSegundo

segundos(10_000, 8_000, 500_000, false)   // SHA-256 sem sal:   0,02 s para a tabela toda
segundos(10_000, 8_000, 500_000, true)    // SHA-256 com sal:    160 s para a tabela toda
segundos(10_000, 8_000, 50, true)         // argon2id:     1.600.000 s, uns 18 dias
segundos(10_000, 1, 50, true)             // argon2id, uma conta só: 200 s
```

Leia as linhas com ele. A primeira responde a previsão: bem menos de um segundo, e num notebook. A segunda mostra que o sal ajudou, e que menos de três minutos não salvam ninguém. A terceira é o que a função lenta compra: tempo para perceber o vazamento, avisar as pessoas e trocar as senhas.

A quarta é a mais honesta. Uma conta escolhida a dedo, com senha que está na lista, cai em minutos mesmo com argon2id.

**Onde confunde:** "quebrar hash exige supercomputador". Com SHA-256, a CPU de um notebook, num processo só, passa de centenas de milhares de tentativas por segundo, e placas de vídeo fazem bilhões. O que exige máquina cara é a função lenta.

**Se ele travar:** um cadeado de três números. Se cada tentativa leva um segundo, abre em minutos. Se cada tentativa leva uma hora, leva semanas. O cadeado é o mesmo; mudou o preço do palpite. E se a combinação for 1-2-3, cai logo nos dois casos.

**Para ir mais fundo:** daí sai a divisão de trabalho com a 4.1. A função lenta protege a senha razoável; contra a senha que está em toda lista, a defesa é não aceitá-la no cadastro.

### medir

**Comece por:** "você acreditou nos números que eu usei?". Ele não deveria. A velocidade depende da máquina, e a escolha dos parâmetros também: o certo é medir no servidor em que o login vai rodar.

**A ideia:** medir responde duas perguntas com o mesmo número. A primeira é do atacante: quantos palpites por segundo cabem numa máquina? A segunda é do dono: quanto tempo o meu login vai demorar, e quantos logins juntos o servidor aguenta? Parâmetro bom é o mais alto que o segundo lado suporta.

Compare os resultados em **ordens de grandeza**, isto é, em quantas vezes se multiplica por dez. De 50 para 500.000 são quatro. Diferença desse tamanho não some porque a máquina do atacante é duas vezes melhor que a sua.

**Mostre:**

```js
import argon2 from 'argon2'
import { createHash } from 'node:crypto'

async function porSegundo(vezes, conta) {
  const inicio = performance.now()
  for (let i = 0; i < vezes; i++) await conta()
  return Math.round(vezes / ((performance.now() - inicio) / 1000))
}

const opcoes = { memoryCost: 19456, timeCost: 2, parallelism: 1 }
console.log('SHA-256 :', await porSegundo(200_000, () => createHash('sha256').update('teste').digest()))
console.log('argon2id:', await porSegundo(20, () => argon2.hash('teste', opcoes)))
```

O primeiro número deve sair na casa das centenas de milhares ou mais; o segundo, muito menor, em geral dezenas. O que importa é a distância entre os dois. Para saber quanto dura um login, divida 1.000 pelo segundo: 50 por segundo são 20 ms cada.

**Onde confunde:** "lento é ruim, vou baixar os parâmetros". O usuário faz uma tentativa e não percebe 20 ms. Quem ataca faz milhões, e paga 20 ms em cada uma. A mesma lentidão pesa muito diferente para os dois.

**Se ele travar:** não fale em ordens de grandeza. Pergunte quanto tempo a lista de 10 mil leva em cada um dos números que ele mediu, e deixe que ele divida.

**Para ir mais fundo:** medido num processo só, o número é o piso do atacante, que usa vários núcleos e placa de vídeo. A placa acelera muito o SHA-256 e bem menos o argon2id, por causa da memória; a distância real costuma ser maior que a medida aqui.

### migrar

**Comece por:** o caso do marco: um cliente entrega um sistema com 8 mil usuários em MD5. Pergunte o que ele faria amanhã de manhã, e anote a resposta para comparar no fim.

**A ideia:** primeiro, saber quem guarda a senha. Se for o provedor, a escolha já foi feita:

- o **Supabase Auth** guarda com bcrypt, e aceita importar usuários com hash bcrypt ou argon2 já pronto;
- o **Better Auth** usa o scrypt do próprio Node.

Onde o aluno decide é no sistema que guarda senha por conta própria: o painel admin feito à parte, o sistema antigo do cliente.

Ali aparece um impasse. Para calcular o argon2id da senha é preciso ter a senha, e o banco só tem o MD5 dela. A senha só aparece num momento: no login. Daí os dois caminhos, que se somam:

1. **Hoje, para todos: embrulhar.** Calcule o argon2id **do MD5 guardado** e apague o MD5. Não precisa da senha de ninguém. Quem copiar a tabela amanhã já encontra a função lenta, inclusive nas contas paradas.
2. **No próximo login certo: trocar.** A senha está na mão, então calcule o argon2id direto dela e substitua a linha.

Para quem não entra há um ano, sobra decidir: deixar embrulhado, ou expirar a senha e pedir uma nova quando a pessoa voltar. Reset para todo mundo no mesmo dia não é necessário.

**Mostre:** o embrulho é uma linha por conta, num script que roda uma vez: `await argon2.hash(linha.md5, opcoes)`. O resultado entra no lugar do MD5. No ritmo de 50 por segundo, 8 mil contas levam menos de três minutos.

Depois, o login durante a migração, que supõe todas as linhas já embrulhadas. A coluna `formato` diz como cada uma foi feita.

```js
import argon2 from 'argon2'
import { createHash } from 'node:crypto'
const opcoes = { memoryCost: 19456, timeCost: 2, parallelism: 1 }
const md5 = (texto) => createHash('md5').update(texto).digest('hex')   // igual ao sistema antigo

export async function conferirSenha(usuario, senha) {
  const embrulhado = usuario.formato === 'argon2id(md5)'
  const certa = await argon2.verify(usuario.hash, embrulhado ? md5(senha) : senha)
  if (!certa) return false

  if (embrulhado || argon2.needsRehash(usuario.hash, opcoes)) {
    const novo = await argon2.hash(senha, opcoes)
    await salvarHash(usuario.id, { hash: novo, formato: 'argon2id' })   // função do seu sistema
  }
  return true
}
```

O `needsRehash` compara os parâmetros gravados na linha com os de agora. É ele que faz a próxima subida de memória acontecer sozinha, login a login.

**Onde confunde:** esperar que todos façam login. Quem não volta fica com o MD5 no banco para sempre, e vaza junto com os outros. Por isso o embrulho vem primeiro. O engano oposto é mandar reset para os 8 mil: dá trabalho a todos e não é preciso.

**Se ele travar:** desenhe três colunas, "entra toda semana", "entra de vez em quando", "sumiu", e pergunte o que está no banco de cada uma amanhã, em um mês e em um ano, com cada caminho.

**Para ir mais fundo:**

- "O provedor já escolheu" não quer dizer "no piso da OWASP". O Better Auth (conferido na versão 1.7.30) usa scrypt com N=2^14, r=16, p=1, que são 32 MiB; com essa memória, a OWASP pede paralelismo 3. Dá para trocar a função em `emailAndPassword.password`, com `hash` e `verify` próprios, e a documentação mostra o exemplo com argon2id. Em sistema que já tem usuários, a troca é uma migração como a deste marco.
- O embrulho é ponte, não destino: a OWASP avisa que hash em camadas pode ser mais fácil de quebrar e manda trocar pelo direto no próximo login.
- Nunca faça o código "tentar dos dois jeitos". Se ele conferir o texto digitado direto contra uma linha embrulhada, o MD5 de um vazamento antigo passa a funcionar como senha. É para isso que serve a coluna `formato`.
- Backups antigos continuam com o MD5. A migração só termina quando eles expiram ou são apagados.

## Marcos

`node .claude/scripts/trilha.js milestone 3.3 <id>`:

- `derivar-nao-cifrar`: ele sabe por que senha se deriva, o que sal e pepper fazem e o que não fazem. *Conceito:* a Academia Ritmo Forte guarda senhas com SHA-256 e um sal por usuário; o banco vaza; o sal salvou alguém? Caça quem acha que sal deixa a senha fraca segura.
- `parametros`: ele escolhe argon2id ou scrypt com os parâmetros da OWASP, conhece a armadilha dos 72 bytes do bcrypt e lê o formato PHC.
- `como-se-quebra`: ele sabe a ordem de um ataque offline (lista, regras, força bruta) e por que o custo por tentativa decide. *Previsão, antes:* quanto tempo um notebook leva para achar, num dump de SHA-256 sem sal, as senhas que estão numa lista de 10 mil? Caça quem acha que quebrar hash exige supercomputador.
- `medir`: ele mediu tentativas por segundo nos dois formatos e explica a diferença em ordens de grandeza.
- `migrar`: ele sabe o que o provedor dele usa e como trocar hash velho sem reset geral. *Aplicação:* um cliente te entrega um sistema com 8 mil usuários em MD5; o que você faz amanhã e o que faz com quem não entra há um ano? Caça quem manda resetar todo mundo ou espera todos logarem.

## Caso real

LinkedIn: hashes de 2012 reapareceram à venda em 2016, 164 milhões de contas, senhas em SHA-1 sem sal; a grande maioria foi quebrada nos dias seguintes à divulgação. Hash rápido e sem sal transformou o vazamento de hashes em vazamento de senhas, que depois serviram para entrar em outros sites (a 4.1). Fonte no `referencias.md`.

## Laboratório

★ Recomendado. Na oficina (`../oficina-seguranca`), só com hashes que ele mesmo gera; nada de hash de terceiro, nem de cliente.

1. `m3/gerar-hashes.mjs` lê as 20 senhas de `m3/senhas-lab.txt` (o kit traz; senhas comuns, de mentira) e grava `sha256.txt` (SHA-256 puro, sem sal) e `argon2id.txt` (pacote `argon2` do npm, ou `crypto.argon2` do Node, com 19 MiB, t=2, p=1, formato PHC).
2. `./kit m3 senhas` entra no contêiner com hashcat em modo CPU e a lista `10k-most-common.txt` do SecLists. Roda `hashcat -m 1400 -a 0 sha256.txt 10k-most-common.txt` e anota quantas caíram e em quanto tempo.
3. Mede tentativas por segundo: `hashcat -b -m 1400` para SHA-256 e `m3/medir.mjs` (quantas verificações argon2id por segundo num núcleo); se quiser, `hashcat -m 34000` contra o argon2id.txt por um minuto e anota quantas caíram.
4. Escreve a tabela: formato, tentativas por segundo, quantas caíram, tempo estimado para percorrer a lista inteira.

Passa se a tabela tem os números dele e ele explica a diferença pelo custo por tentativa (memória e iterações), e diz por que a senha que está na lista cai mesmo no argon2id, só que mais devagar.

## Para fixar

No fim, ele deveria conseguir dizer, sem olhar:

- O sistema não precisa saber a senha, só conferir. Por isso ela se deriva, com uma função lenta, e não se cifra.
- O sal obriga a atacar uma conta por vez; quem encarece cada palpite é a função lenta. Nenhum dos dois salva uma senha que está em toda lista.
- Em sistema novo eu uso argon2id com pelo menos 19 MiB, 2 iterações e paralelismo 1, e a linha no banco diz como foi feita.
- Hash velho eu embrulho hoje, para todos, e troco pelo direto no próximo login de cada um.
- No meu sistema, quem guarda a senha é ___, com ___.

Onde isso entra: no próximo projeto em que o agente criar uma tabela com a coluna `senha`, ele abre o código e procura duas coisas, qual função foi usada e com quais parâmetros.

Próxima: 3.4, JWT e tokens autocontidos. Gancho: a senha conferiu e o servidor entrega um token; amanhã ele descobre que qualquer um lê esse token, e que um erro na validação deixa qualquer um escrever.
