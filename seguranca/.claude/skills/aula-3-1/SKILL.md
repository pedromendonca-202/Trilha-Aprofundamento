---
name: aula-3-1
description: Aula 3.1, Primitivas criptográficas: o que hash, MAC, cifra autenticada, assinatura e aleatoriedade garantem, os anti-padrões que quebram sistemas e o que o pós-quântico muda para o dev. Carregue apenas quando o estado indicar esta aula.
user-invocable: false
---

# Aula 3.1: Primitivas: o que cada uma garante

**Goal:** o aluno escolhe a primitiva certa para cada necessidade (hash, MAC, cifra autenticada, troca de chaves, assinatura, aleatoriedade), reconhece os anti-padrões que quebram sistemas reais e sabe o que o pós-quântico muda para quem constrói, sem nunca implementar cripto.

Contexto para discorrer, do seu jeito: abra com um pedido que ele já fez, ou faria, ao agente: "criptografa esse campo antes de salvar". O agente escreve vinte linhas, o banco passa a mostrar letras embaralhadas e todo mundo fica tranquilo. Só que "embaralhado" não é uma garantia. Alguém consegue alterar o campo sem ler? Copiar para outra linha? Dá para notar que dois clientes têm o mesmo valor? Depende de qual peça o agente escolheu, e quase ninguém pergunta.

Essas peças se chamam **primitivas**: operações prontas, estudadas em público por décadas, que fazem uma coisa só cada uma. Quem constrói não inventa nem programa primitiva; escolhe e usa. Errar a escolha não dá erro na tela, e é por isso que a aula existe. O fio dos marcos: quais são as garantias possíveis, como provar que uma mensagem não mudou, como esconder sem deixar alterar, como deixar um estranho conferir sem poder falsificar, e de onde saem os segredos.

Fica para depois: TLS (3.2), senha (3.3), JWT (3.4), webhook (7.4), guarda e troca de chaves (8.2). O laboratório é curto e opcional. A aula cabe em 60 minutos, justa: se apertar, deixe de fora os "Para ir mais fundo" e passe a tabela dos três serviços, em `assinatura`, em dois minutos.

## Antes de começar

- **Alguém no meio** (2.1): com o Burp ele leu e alterou uma mensagem no caminho. São dois poderes diferentes, ler e alterar, e hoje cada um pede uma defesa.
- **Chave:** um número grande e sorteado que só algumas partes conhecem. O algoritmo é público e está na Wikipédia; o segredo mora só na chave.
- **Cifra:** embaralha com uma chave e desembaralha com a mesma chave. A mais usada é o **AES**, que trabalha em blocos de 16 bytes. O **modo** (ECB, CBC, CTR, GCM) é a receita para usar o AES em textos de qualquer tamanho; trocar o modo muda as garantias.
- **XOR:** uma conta entre bits que se desfaz sozinha. Combine um texto com uma sequência e sai o cifrado; combine de novo com a mesma sequência e volta o texto. É tudo que ele precisa de matemática hoje.

## Como explicar

### tres-propriedades

**Comece por:** a pergunta de previsão do cupom, antes de explicar qualquer coisa. Peça que ele se comprometa com sim ou não e diga por quê.

**A ideia:** "seguro" é vago demais. Há três promessas separadas, e cada primitiva cumpre algumas:

- **Confidencialidade:** quem não deve não consegue ler.
- **Integridade:** se alguém alterar, eu percebo.
- **Autenticidade:** veio de quem diz que veio.

Cifrar, sozinho, cumpre só a primeira. Para ver por quê, olhe como o modo CTR funciona: com a chave, ele produz uma sequência de bits que parece aleatória e faz XOR dela com o texto. Cada bit do cifrado corresponde a um bit do texto, na mesma posição. Virou um bit aqui, virou o mesmo bit lá. Quem conhece ou adivinha o que está escrito numa posição troca por outra coisa, sem chave.

**Mostre:** o cupom, de verdade. Roda como está.

```js
import { randomBytes, createCipheriv, createDecipheriv } from 'node:crypto'
const chave = randomBytes(32), iv = randomBytes(16)
const c = createCipheriv('aes-256-ctr', chave, iv)
const cifrado = Buffer.concat([c.update('DESC10'), c.final()])

// o cliente, sem a chave, troca o "1" do quinto byte por "9"
cifrado[4] ^= '1'.charCodeAt(0) ^ '9'.charCodeAt(0)

const d = createDecipheriv('aes-256-ctr', chave, iv)
console.log(d.update(cifrado).toString() + d.final())   // DESC90
```

O servidor decifrou, achou um cupom válido e não percebeu nada. O cliente sabia o que havia ali porque a tela dizia "10% de desconto"; se não soubesse, tentaria trocas às cegas até uma colar.

Agora o mapa da aula. Volte a ele no fim de cada marco, uma linha por vez:

| Peça | Esconde | Acusa alteração | Prova quem fez | Exemplo |
|---|---|---|---|---|
| Hash | não | só se o hash chegou por caminho confiável | não | SHA-256 |
| MAC | não | sim | a quem tem a chave | HMAC-SHA256 |
| Cifra pura | sim | **não** | não | AES-CTR, AES-CBC |
| Cifra autenticada | sim | sim | a quem tem a chave | AES-GCM |
| Assinatura | não | sim | a qualquer um | Ed25519 |

**Onde confunde:** "se ele não consegue ler, não consegue mexer". Ler e alterar são poderes separados, e a cifra pura só tira o primeiro.

**Se ele travar:** um envelope opaco sem lacre. Ninguém lê a carta de fora, mas qualquer um abre, troca e fecha, e o destinatário não nota. Falta o lacre. A analogia quebra aqui: no CTR o atacante troca a carta sem nem abrir.

**Para ir mais fundo:** a propriedade de alterar o texto por fora se chama maleabilidade. E "o segredo mora na chave, não no algoritmo" é o princípio de Kerckhoffs: cripto que depende de ninguém saber como funciona cai no primeiro vazamento de código. O caso da Microsoft (1.1) mostra o outro lado: o algoritmo estava inteiro, e bastou a chave sair.

### hash-x-mac

**Comece por:** a tela de "pagamento em análise". O gateway devolve o cliente ao site com uma URL, `?pedido=1042&status=pendente`, e ela passa pela barra de endereços dele. O que impede o cliente de escrever `status=pago`?

**A ideia:** um **hash** é uma impressão digital: entra um texto de qualquer tamanho, sai um valor curto e fixo, e mudar uma vírgula muda tudo. Parece resolver, mas hash não tem chave. Quem troca o texto calcula o hash do texto novo e manda os dois. O hash só prova que nada mudou se ele próprio veio por um caminho que o atacante não controla.

A peça que falta é pôr um segredo na conta. Isso é um **MAC**, e o mais usado é o **HMAC**: só quem tem a chave produz o código, e só quem tem a chave confere.

Aí vem a ideia que parece óbvia: "então faço `SHA-256(segredo + corpo)`". Faça a pergunta de conceito aqui. O motivo está em como o SHA-256 trabalha: ele lê o texto em blocos, vai atualizando um estado interno, e o resultado final *é* esse estado. Publicar o hash é publicar o jogo salvo. Quem tem o jogo salvo continua a partir dali, sem saber o que veio antes.

**Mostre:** o ataque, que se chama extensão de comprimento.

```
O gateway gera      pedido=1042&status=pendente                        h = SHA-256(segredo + isso) = H
O cliente manda     pedido=1042&status=pendente[enchimento]&status=pago   h = H', calculado a partir de H
O servidor refaz    SHA-256(segredo + corpo recebido) = H'   ✓ confere
                    e o código lê "status": qual dos dois?
```

Com dois `status` no texto, depende de como o código lê. Em JavaScript, `searchParams.get('status')` devolve o primeiro, mas `Object.fromEntries(searchParams)` fica com o último, e o pedido vira pago.

O segredo nunca vazou; o atacante só precisou acertar o tamanho dele, e isso se tenta em segundos. O HMAC faz duas passadas com a chave, então o que sai não é o estado e não há de onde continuar. O jeito certo:

```js
import { createHmac, timingSafeEqual } from 'node:crypto'
function confere(corpo, recebida, segredo) {
  const certa = createHmac('sha256', segredo).update(corpo).digest()
  const veio = Buffer.from(recebida, 'hex')
  return veio.length === certa.length && timingSafeEqual(veio, certa)
}
```

Por que não `===`? Uma comparação comum pode parar na primeira diferença. Quem mede o tempo da resposta descobre, aos poucos, quantos bytes do começo já acertou. `timingSafeEqual` gasta o mesmo tempo acertando ou errando. Ele lança erro se os tamanhos forem diferentes, e por isso o tamanho vem antes.

**Onde confunde:** "passei um hash, então está protegido". Hash não esconde valor fácil de adivinhar. Há só um bilhão de CPFs possíveis: calcular o hash de todos e comparar é rápido.

**Se ele travar:** hash é pesar a encomenda; quem troca o conteúdo pesa de novo e reescreve a etiqueta. HMAC é pesar e carimbar com um carimbo que só os dois têm.

**Para ir mais fundo:** MD5 e SHA-1 têm colisões práticas, ou seja, sabe-se fabricar dois arquivos diferentes com o mesmo hash. Por isso saem de todo uso criptográfico. SHA-3 não sofre extensão de comprimento, mas o conselho continua sendo HMAC, que toda biblioteca tem. Esta função é a base do webhook da 7.4.

### cifra-autenticada

**Comece por:** volte ao cupom. "O que precisaria acontecer para o servidor recusar o `DESC90`?" Ele já tem as duas peças: cifra e MAC.

**A ideia:** juntar cifra e MAC numa operação só é a **cifra autenticada** (AEAD). Ela devolve o texto cifrado e uma **tag**, que é o lacre. Na hora de decifrar, a tag é conferida; se algo mudou, vem um erro, e o texto deve ser jogado fora. As duas opções boas são **AES-256-GCM** e **ChaCha20-Poly1305**, sempre de biblioteca.

Ela pede dois ingredientes além da chave. O primeiro é o **nonce**, um número que se usa uma vez só. Não é segredo: guarda-se ao lado do cifrado. Só não pode repetir com a mesma chave.

O segundo é opcional e resolve um ataque que ninguém imagina. Suponha o CPF cifrado em cada linha da tabela. Alguém com escrita no banco copia o campo da linha 12 para a linha 13. A cifra está perfeita, a tag confere, e o CPF agora está na pessoa errada. O **dado associado (AAD)** é o contexto que entra no lacre sem ser cifrado, como o id da linha: movido para a 13, não abre.

**Mostre:**

```js
import { randomBytes, createCipheriv, createDecipheriv } from 'node:crypto'
const chave = randomBytes(32)
const nonce = randomBytes(12)                       // novo a cada mensagem

const c = createCipheriv('aes-256-gcm', chave, nonce)
c.setAAD(Buffer.from('linha:12'))
const cifrado = Buffer.concat([c.update('123.456.789-00'), c.final()])
const tag = c.getAuthTag()                          // grava nonce, cifrado e tag

const d = createDecipheriv('aes-256-gcm', chave, nonce)
d.setAAD(Buffer.from('linha:13'))                   // alguém moveu o campo
d.setAuthTag(tag)
d.update(cifrado)
d.final()   // Error: Unsupported state or unable to authenticate data
```

E por que não os modos antigos? O **ECB** cifra cada bloco de 16 bytes sozinho, então texto igual vira cifrado igual. Três blocos, o primeiro e o terceiro com `status=PAGO`:

```
407f1d545c89286093bb0197b914c505
cd5793e40d04dd041ae5698a3b212fd8
407f1d545c89286093bb0197b914c505   ← sem a chave, já sei que o 1º e o 3º são iguais
```

O **CBC** esconde isso, mas sem MAC tem o defeito do cupom: mexer no cifrado muda o texto e em geral ninguém avisa.

**Onde confunde:** "nonce é senha, tenho de esconder". É o contrário: pode ficar à vista, não pode repetir. Com o nonce repetido, o XOR dos dois cifrados é igual ao XOR dos dois textos, e quem conhece um lê o outro. E, no GCM, o atacante passa a forjar tags.

**Se ele travar:** pergunte só isto: "quem recebe consegue saber se mexeram?". Com AEAD, sim. Com cifra pura, não. O resto é detalhe dessa resposta.

**Para ir mais fundo:** o nonce do GCM tem 96 bits. Sorteado, a norma do NIST limita a cerca de 2^32 mensagens por chave. O XChaCha20-Poly1305 usa 192 bits e dispensa a conta. CBC sem MAC também permite o *padding oracle*: se o servidor responde diferente quando o enchimento do fim está errado, o atacante decifra byte a byte, só perguntando. O `node:crypto` é de baixo nível e aceita `aes-256-ecb` sem reclamar; a libsodium não oferece a opção ruim, e a `cryptography`, do Python, guarda as peças cruas num módulo chamado `hazmat`, de material perigoso.

### assinatura

**Comece por:** o celular que recebe uma atualização do sistema. Ele precisa saber que veio do fabricante. Se usasse HMAC, a chave estaria em todos os aparelhos do mundo, e quem abrisse um deles fabricaria atualizações. Como conferir sem poder falsificar?

**A ideia:** em vez de uma chave dividida, um par. A **privada** fica com o dono. A **pública** vai para todo mundo, e conhecê-la não ajuda a descobrir a privada. Com esse truque fazem-se três serviços, que muita gente mistura:

| Serviço | Para quê | Quem usa qual chave |
|---|---|---|
| **Troca de chaves** (X25519) | dois lados chegam ao mesmo segredo sem enviá-lo | cada um combina a sua privada com a pública do outro |
| **Cifrar para alguém** (*sealed box*, HPKE) | qualquer um escreve, só o dono lê | cifra com a pública, abre com a privada |
| **Assinar** (Ed25519, ECDSA P-256, RSA) | só o dono escreve, qualquer um confere | assina com a privada, confere com a pública |

A troca de chaves acontece a cada conexão HTTPS, e a 3.2 começa dali. Para escolher entre MAC e assinatura há uma pergunta só: **quem confere pode também emitir?** Se pode, porque são os seus próprios servidores, HMAC basta e é mais simples. Se não pode, é assinatura.

**Mostre:**

```js
import { generateKeyPairSync, sign, verify } from 'node:crypto'
const { publicKey, privateKey } = generateKeyPairSync('ed25519')
const assinatura = sign(null, Buffer.from('versao 1.4.2'), privateKey)

verify(null, Buffer.from('versao 1.4.2'), publicKey, assinatura)   // true
verify(null, Buffer.from('versao 1.4.3'), publicKey, assinatura)   // false
```

Quem só tem `publicKey` roda os dois `verify` quantas vezes quiser e nunca consegue fazer o `sign`.

**Onde confunde:** duas coisas. Assinar não esconde: o texto vai legível ao lado (é o que surpreende no JWT da 3.4). E HMAC não serve como prova contra o outro lado: como os dois têm a mesma chave, qualquer um dos dois poderia ter escrito.

**Se ele travar:** faça uma lista de papel. Escreva os nomes de quem vai conferir e, ao lado de cada um, responda "eu deixaria este emitir?". Um "não" já decide: assinatura.

**Para ir mais fundo:** a troca Diffie-Hellman com números pequenos, base 5 e módulo 23. Ana sorteia 6 e publica 5⁶ mod 23 = 8; Beto sorteia 15 e publica 5¹⁵ mod 23 = 19. Ana faz 19⁶ mod 23 = 2, Beto faz 8¹⁵ mod 23 = 2. Quem viu 8 e 19 não tem um jeito rápido de chegar ao 2 quando os números são enormes. Cifrar para chave pública é, na prática, híbrido: combina-se uma chave simétrica e o texto vai em AEAD. E o ECDSA exige um número novo e secreto por assinatura; a Sony usou sempre o mesmo no PlayStation 3, e em 2010 um grupo tirou a chave privada com álgebra simples. O Ed25519 calcula esse número a partir da mensagem e da chave, e evita o tropeço.

### aleatoriedade-e-pq

**Comece por:** esta linha, que agente e fórum adoram: `const token = Math.random().toString(36).slice(2)`. Ela gera o link de "esqueci minha senha". O resultado parece sorteado. É?

**A ideia, parte 1, de onde sai um segredo:** `Math.random` foi feito para animação e jogo. É uma conta que parte de um estado interno, e quem observa algumas saídas recupera o estado e calcula as próximas: pede alguns resets para a própria conta e prevê o da vítima. Segredo sai de um **CSPRNG**, o gerador do sistema operacional feito para ser imprevisível mesmo para quem viu as saídas anteriores.

**Mostre:**

```js
import { randomBytes } from 'node:crypto'

Math.random().toString(36).slice(2)          // previsível: nunca para segredo
randomBytes(32).toString('base64url')        // 256 bits: token, reset, chave de API
crypto.getRandomValues(new Uint8Array(32))   // o mesmo, no navegador e no edge
```

A régua é 128 bits ou mais. `crypto.randomUUID()` também vem do CSPRNG e é ótimo como id, mas tem 122 bits aleatórios, e o ASVS avisa que UUID não cumpre a régua. O UUIDv7 ainda carrega o horário em que nasceu. Regra fácil: UUID identifica, `randomBytes` protege.

**A ideia, parte 2, o que o quântico muda:** um computador quântico grande, que ainda não existe, quebraria a matemática da chave pública: RSA e curvas elípticas (X25519, Ed25519 e P-256 são curvas). A cifra simétrica e o hash só perdem margem, e chave de 256 bits resolve. Se a máquina não existe, por que agora? Porque dá para gravar o tráfego hoje e abrir quando ela chegar. Isso se chama **guardar agora, decifrar depois**, e ameaça primeiro a troca de chaves. Falsificar assinatura no futuro não abre o passado.

A resposta já está no ar e ele não programa nada: os navegadores fazem uma troca **híbrida**, X25519 junto com o novo ML-KEM, e o atacante precisa quebrar os dois. O nome que aparece é `X25519MLKEM768`.

Em dezembro de 2026 a NSA mandou os sistemas de segurança nacional dos EUA acelerarem a troca, citando descobertas de laboratórios de IA. No mesmo dia, as agências disseram que não há ameaça imediata e generalizada. O alerta não diz qual algoritmo caiu. Há criptógrafos que suspeitam de um ataque às curvas de 256 bits, talvez até em computador comum, sem máquina quântica nenhuma; isso é leitura deles, não fato.

Ninguém sabe, portanto, qual peça cai primeiro nem quando. O que cabe ao dev é **agilidade criptográfica**: poder trocar de algoritmo sem reescrever o sistema. Na prática, o dado cifrado diz com o que foi cifrado:

```
v1:<nonce>:<cifrado>:<tag>   → chave 1, AES-256-GCM
v2:<nonce>:<cifrado>:<tag>   → chave 2, o algoritmo que vier

const decifradores = { v1: decifrarV1, v2: decifrarV2 }   // lê os dois
const ATUAL = 'v2'                                         // escreve só o novo
```

**Onde confunde:** "quântico quebra toda a criptografia". Não quebra AES-256 nem SHA-256. E "vou implementar PQC": não; liga-se o que o provedor já oferece.

**Se ele travar:** pergunte quantos lugares do código dele citam `aes-256-gcm` ou o nome do algoritmo do token. Se for mais de um, o trabalho de agilidade é juntar em um.

**Para ir mais fundo:** o algoritmo quântico se chama Shor; ML-KEM é a FIPS 203 e ML-DSA, a de assinatura, é a FIPS 204. O híbrido vem ligado no Chrome desde o 131, no Firefox desde o 132, no Safari 26, no OpenSSL 3.5 e na borda da Vercel. Sobre o alerta de dezembro, quem suspeita das curvas de 256 bits (P-256 e Curve25519, usadas em quase tudo) são Filippo Valsorda e a Latacora; o palpite do computador comum é de Valsorda. Isso muda rápido: confira as duas páginas da Latacora antes de afirmar. A ação do dev é a mesma: híbrido onde o TLS termina, ML-DSA no radar para assinatura de vida longa, como atualização de firmware, e algoritmo num lugar só.

## Marcos

`node .claude/scripts/trilha.js milestone 3.1 <id>`:

- `tres-propriedades`: ele diz qual propriedade cada primitiva dá e qual não dá. *Previsão, antes:* a Doceria Pé de Moleque manda no link o cupom `DESC10` cifrado com AES em modo CTR, sem MAC, isto é, sem nenhum lacre contra alteração; o cliente não lê o cupom, mas consegue transformá-lo em outro cupom válido sem saber a chave? Caça quem acha que cifrar garante integridade.
- `hash-x-mac`: ele sabe por que hash não tem chave, por que HMAC e não hash do segredo concatenado, e por que a comparação é em tempo constante. *Conceito:* se o atacante não sabe o segredo, por que `SHA-256(segredo + corpo)` não serve para assinar um webhook? Caça quem acha que esconder a chave dentro do hash basta.
- `cifra-autenticada`: ele escolhe AES-GCM ou ChaCha20-Poly1305 de biblioteca padrão, sabe o que o nonce repetido faz, o que a AAD amarra e por que ECB e CBC sem MAC quebram.
- `assinatura`: ele separa troca de chaves, cifra para chave pública e assinatura, e decide entre MAC e assinatura. *Aplicação:* o app dele emite um token que três parceiros precisam conferir, e nenhum deles pode emitir; HMAC ou assinatura, e por quê? Caça quem distribui a chave HMAC para quem só devia verificar.
- `aleatoriedade-e-pq`: ele sabe de onde sai todo valor secreto, o que o quântico ameaça primeiro, o que o alerta de dezembro de 2026 diz e não diz, e o que é agilidade criptográfica no sistema dele.

## Caso real

Adobe, outubro de 2013. Conte depois do marco `cifra-autenticada`: é o exemplo do ECB em tamanho gigante. Vazaram 153 milhões de contas. As senhas estavam **cifradas**, sob uma chave só e de um jeito determinístico, em que a mesma senha dá sempre o mesmo cifrado. Ao lado, em texto claro, ia a dica que o próprio usuário escreveu.

Ninguém precisou quebrar a chave. Bastava agrupar as contas por cifrado igual e ler as dicas do grupo. Troy Hunt mostrou com a dica "color": os três maiores grupos só podiam ser "red", "green" e "blue", e cada senha descoberta valia para todas as contas do grupo. Duas lições: cifra determinística conta quem é igual a quem, e senha não se cifra, se deriva, que é a 3.3.

## Laboratório

Na oficina, curto (uns 20 minutos) e opcional. Só `node:crypto`, sem instalar pacote. Ele escreve `~/oficina/m3/cripto.mjs`; pode pedir ao agente de lá, mas prevê cada resultado antes de rodar e explica as linhas aqui.

1. Cifre `pedido 1042: R$ 89,90` com AES-256-GCM: chave de 32 bytes e nonce de 12, ambos de `randomBytes`, e AAD `loja:7`. Decifre e imprima. *Esperado:* o texto original.
2. Vire um bit do texto cifrado e decifre, dentro de um `try/catch` que imprime a mensagem. Desfaça, troque a AAD para `loja:8` e tente de novo. *Esperado:* duas vezes `Unsupported state or unable to authenticate data`, lançado pelo `final()`. *Se decifrar sem erro:* faltou chamar `final()` ou a alteração foi feita numa cópia. *Se já o passo 1 falhar:* a decifração precisa do mesmo nonce, da mesma AAD (antes do `update`) e da tag (antes do `final()`).
3. Gere um par Ed25519, assine `versao 1.4.2`, verifique, troque um caractere e verifique de novo. *Esperado:* `true`, depois `false`.
4. Agilidade, se quiser: troque a palavra `'ed25519'` por `'ml-dsa-65'` (o Node 24 já gera) e compare os tamanhos da assinatura. *Esperado:* 64 bytes viram 3.309, e nenhuma outra linha mudou. É isso que "algoritmo num lugar só" compra.

Ele traz a saída colada. Passa se ela mostra a decifração certa, as duas adulterações recusadas (bit e AAD) e a assinatura alterada recusada, e se ele explica por que o passo 2 poderia passar em silêncio com CBC. A resposta: o CBC não tem lacre. Numa mensagem longa, mexer em quase qualquer byte sai sem erro, com o texto estragado ou trocado.

Se ele testar com CBC, vai estranhar: nesta mensagem, de dois blocos, virar um bit só passa em silêncio nos cinco primeiros bytes; nos outros dá erro, porque o enchimento do fim se estragou. É acidente, não proteção: o atacante escolhe onde mexer.

Na pasta do kit, `./kit m3 conferir 3.1` confere de fora. Sem a oficina, qualquer pasta com Node 24 serve: não há alvo.

## Para fixar

No fim, ele deveria conseguir dizer, sem olhar:

- Cifrar impede de ler; não impede de alterar. Por isso uso cifra autenticada, com nonce novo a cada mensagem.
- Hash qualquer um recalcula. Para provar origem eu preciso de chave: HMAC entre os meus, assinatura quando quem confere não pode emitir.
- Todo segredo sai de `randomBytes`; `Math.random` nunca, e UUID é nome, não segredo.
- O quântico ameaça primeiro a troca de chaves, e a defesa do meu lado é trocar algoritmo num lugar só.
- No meu sistema, o dado cifrado é ___, e quem teria a chave é ___.

Onde isso entra: na próxima vez que o agente escrever "criptografia", ele pergunta qual das três promessas aquele código cumpre.

Próxima: 3.2, TLS, certificados e PKI. Gancho: tudo de hoje se junta numa conexão HTTPS; amanhã ele vê, contra o próprio domínio, qual troca de chaves foi negociada e o que o TLS não esconde.
