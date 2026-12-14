---
name: aula-11-5
description: Aula 11.5, Domínio, DNS e email. O registrador como raiz de tudo, o registro que aponta para algo que não existe mais, quem pode enviar email em seu nome, o caminho de p=none a p=reject lendo os relatórios e os emails que o próprio app manda. Carregue apenas quando o estado indicar esta aula.
user-invocable: false
---

# Aula 11.5: Domínio, DNS e email

**Goal:** o aluno trata o domínio como a credencial mais forte que o cliente tem, protege registrador e zona, acha e remove registro que aponta para recurso que já não é dele, sabe o que SPF, DKIM e DMARC provam e o que não provam, leva o DMARC até `p=reject` pelos relatórios sem derrubar email legítimo, e não deixa o formulário do app virar arma.

Contexto para discorrer, do seu jeito: abra com uma pergunta de herança. Se você pudesse deixar para um ladrão uma única senha do seu cliente, qual faria mais estrago: a do banco de dados, a da hospedagem ou a do site onde ele comprou o domínio? Quase ninguém escolhe a terceira, e é ela. Com o domínio na mão, o ladrão aponta o site para outro lugar, recebe os emails e pede a senha de todo o resto.

Tudo que a trilha montou se apoia num nome, e o nome depende de duas coisas que costumam ficar esquecidas: a conta onde ele está registrado e uma lista de registros de DNS que só cresce. A aula vai de cima para baixo: quem manda no nome, o registro que sobrou apontando para o nada, quem pode mandar email em seu nome, como fechar essa porta sem derrubar o email bom, e o email que o próprio app envia.

Configurar SPF, DKIM e DMARC do zero é da Infraestrutura 4.6; aqui interessa o que cada um prova, e o que um atacante faz quando falta. Fica para depois: subdomínios como reconhecimento (12.1), alertas que chegam (13.1) e backup (13.3).

## Antes de começar

- **DNS:** a lista pública que liga nomes a destinos. Um registro `A` leva a um IP. Um `CNAME` diz "este nome é um apelido daquele outro". `MX` diz quem recebe o email. `TXT` guarda um texto qualquer.
- **Certificado, CA e logs de CT** (3.2): a CA emite certificado para quem prova controlar o nome, e toda emissão fica num registro público.
- **Site e cookie de domínio** (2.2, 2.3): um subdomínio seu é "mesmo site", e cookie com `Domain=.cliente.com` vai para todos eles.
- **Link de reset** (4.6): quem lê o email da conta troca a senha da conta.

## Como explicar

### dominio-raiz

**Comece por:** "você esqueceu a senha da conta onde comprou o domínio. Para que endereço vai o email de recuperação?". Se a resposta for `contato@cliente.com`, o próprio domínio, há um nó: quem tomar o domínio recebe o email que devolveria o domínio.

**A ideia:** há duas contas, e muita gente só lembra de uma. O **registrador** é onde o nome está em nome de alguém, e é ele que diz quais servidores de DNS respondem por esse nome. A **zona** é a lista de registros, e muitas vezes mora em outro lugar, como Cloudflare ou Vercel. Quem controla o registrador troca a zona inteira. Quem controla a zona troca qualquer linha dela.

**Mostre:** leia com ele, linha por linha, o que acontece se alguém trocar aquela linha.

```
no registrador:
cliente.com.                  NS     ns1.provedor.example.     → troca isto e controla tudo abaixo

na zona:
cliente.com.                  A      203.0.113.10              → o site passa a ser outro
cliente.com.                  MX     10 mx.provedor.example.   → os emails, inclusive os de reset, vão para ele
_acme-challenge.cliente.com.  TXT    "x7Gk..."                 → sai um certificado válido, com cadeado
cliente.com.                  CAA    0 issue "letsencrypt.org" → só esta autoridade pode emitir
```

Pare na quarta linha, a do `_acme-challenge`. A CA não pergunta quem é o dono da empresa. Ela pede "ponha este texto no DNS" e confere. Para a CA, controlar o DNS **é** ser o dono. Por isso o cadeado não denuncia o ladrão.

A última linha é uma defesa pequena e barata. O registro **CAA** diz quais autoridades podem emitir para o nome. Sem ele, qualquer CA pública pode. Ele não protege de quem já controla o DNS, porque esse apaga o CAA. Para ver uma emissão que você não pediu, existem os logs de CT.

O que fazer nas duas contas: passkey ou MFA forte (4.5); email de contato que **não** dependa do próprio domínio; trava de transferência, onde existir (impede levar o domínio para outro registrador sem você destravar antes); renovação automática com cartão válido, porque domínio expirado outra pessoa compra. E domínio de cliente fica em nome do cliente, não no seu.

**Onde confunde:** "meu DNS é no Cloudflare, com MFA, então está protegido". A zona está. O registrador, que pode mandar o mundo ignorar o Cloudflare, talvez seja uma conta de 2014 com a senha de sempre.

**Se ele travar:** a escritura e a portaria. O registrador é o cartório, onde está escrito de quem é a casa. A zona é o porteiro, que diz para onde cada visita vai. Subornar o porteiro é ruim. Trocar a escritura é pior, porque o ladrão contrata outro porteiro.

**Para ir mais fundo:**
- Ao publicar CAA, liste **todas** as autoridades que os seus provedores usam, ou a renovação falha numa madrugada. A Vercel tenta a Let's Encrypt e, se falhar, passa para outras duas; em dezembro de 2026 são `letsencrypt.org`, `pki.goog` e `sectigo.com`.
- A CA procura o CAA no nome pedido e vai subindo até achar. O registro de `cliente.com` vale para `app.cliente.com`, a não ser que este tenha o seu.
- DNSSEC assina as respostas do DNS, para ninguém adulterá-las no caminho. Não ajuda quando o ladrão entrou na sua conta: ele assina junto.

### registro-pendurado

**Comece por:** peça que ele conte quantos projetos de teste, landing pages e promoções já pôs no ar com um subdomínio. E quantos registros de DNS apagou depois.

**A ideia:** `natal.cliente.com` é um CNAME, um apelido para um projeto numa hospedagem. A promoção acaba e alguém apaga o projeto. O apelido fica: ele aponta para um nome que não é mais de ninguém. Se a plataforma deixar outra pessoa criar um recurso com aquele nome, ela passa a servir o que quiser em `natal.cliente.com`. Isso se chama **subdomain takeover**, e repare: nada foi invadido. O cliente continua dizendo ao mundo "confie no que está ali".

**Mostre:** as duas caras do problema, só com consulta pública.

```
$ dig +short CNAME natal.cliente.com
promo-natal.hospedagem.example.

$ dig promo-natal.hospedagem.example
;; ->>HEADER<<- opcode: QUERY, status: NXDOMAIN      ← o destino não existe: suspeito

ou: status NOERROR, e o navegador mostra a página de erro DA PLATAFORMA
    ("não há site aqui")                             ← o destino existe, o seu projeto não
```

O que o atacante ganha vai muito além de uma página falsa. Pergunte, uma por uma, por que cada coisa acontece:

- um golpe com o **domínio verdadeiro**, e em geral com cadeado, porque a plataforma pede o certificado sozinha;
- os **cookies** marcados com `Domain=.cliente.com`, que o navegador da vítima manda para lá. `HttpOnly` não ajuda: quem recebe é o servidor dele;
- ser **mesmo site**, o que fura o `SameSite` (2.3);
- entrar em toda lista que aceita `*.cliente.com`: CORS, CSP, retorno de OAuth.

A correção é uma questão de ordem. Ao desligar: **primeiro o registro, depois o recurso**. Entre um e outro, espere o **TTL** do registro, o tempo em que os outros servidores de DNS ainda guardam a resposta antiga. Se você apaga o recurso antes e deixa o DNS "para depois", a porta fica aberta o tempo todo entre um e outro, que costuma ser para sempre. E, a cada três meses, alguém confere a zona linha por linha: o que é, de quem é, ainda existe?

**Onde confunde:** "se está dando erro 404, não tem perigo". O 404 é justamente o sinal. Está quebrado para você e livre para outro.

**Se ele travar:** você mudou de casa e deixou no site da empresa o endereço antigo para entregas. Ninguém roubou nada. O novo morador só abre a porta, assina e recebe.

**Para ir mais fundo:**
- Várias plataformas pedem um TXT de verificação, e aí o nome solto não basta. Outras entregam a quem chegar primeiro; o bucket S3 apagado é o exemplo conhecido. A lista `can-i-take-over-xyz` mostra como isso varia, e muda: não conte com a plataforma.
- Duas versões piores. O CNAME aponta para um **domínio** que expirou: basta comprá-lo. Ou um `NS` delega um pedaço da zona a servidores que já não existem: quem os assumir controla a zona inteira daquele pedaço.
- Achou um pendurado? Remova. Não "teste" reivindicando, nem no seu: a prova é o destino que não existe.

### spf-dkim-dmarc

**Comece por:** "quem escreve o remetente de um email?". Quem envia. O protocolo, o SMTP, aceita o que vier escrito. Qualquer servidor do mundo pode mandar um email dizendo que é `financeiro@cliente.com`.

**A ideia:** pense numa carta de papel. Existe o endereço no **envelope**, que o correio usa, e o nome no **papel timbrado** de dentro, que a pessoa lê. No email também são dois: o do envelope, invisível para o leitor, e o `From`, que aparece na tela. Não precisam ser iguais. Os três mecanismos existem por causa disso, e cada um responde a uma pergunta:

| | Pergunta | Olha para |
|---|---|---|
| **SPF** | este servidor pode enviar por este domínio? | o domínio do **envelope** |
| **DKIM** | esta mensagem foi assinada por quem, e mudou no caminho? | o domínio de quem **assinou** (`d=`) |
| **DMARC** | algum dos dois passou **e** é do mesmo domínio do `From`? | o `From`, que a pessoa lê |

SPF é uma lista de servidores no DNS. DKIM é uma chave pública no DNS e uma assinatura em cada mensagem. Sozinhos, os dois deixam um buraco: um golpista passa nos dois com o domínio **dele** no envelope e na assinatura, e escreve o seu no `From`. O DMARC fecha, exigindo que bata com o que a pessoa lê. Isso se chama **alinhamento**. Ele também diz o que fazer com quem reprova e para onde mandar relatórios.

**Mostre:** os cabeçalhos de um email bom ("mostrar original", no webmail). Ache com ele as três ocorrências do domínio.

```
Return-Path: <retorno-881@mail.cliente.com>                         ← envelope
From: "Cliente" <pedidos@cliente.com>                               ← o que a pessoa lê
DKIM-Signature: v=1; a=rsa-sha256; d=cliente.com; s=k1; ...         ← quem assinou, com que chave
Authentication-Results: mx.destino.example;
   spf=pass  smtp.mailfrom=mail.cliente.com;
   dkim=pass header.d=cliente.com;
   dmarc=pass header.from=cliente.com
```

E os registros que sustentam isso:

```
mail.cliente.com.            TXT  "v=spf1 include:_spf.provedor.example -all"
k1._domainkey.cliente.com.   TXT  "v=DKIM1; k=rsa; p=MIIBIjANBg..."
_dmarc.cliente.com.          TXT  "v=DMARC1; p=reject; rua=mailto:dmarc@cliente.com"
```

**Onde confunde:** duas coisas. "SPF passou, então é verdadeiro": o SPF só falou do envelope. E "DMARC passou, então é confiável": passou quer dizer que veio mesmo daquele domínio. O domínio pode ser `cIiente.com`, com um `i` maiúsculo no lugar do `l`, que tem o DMARC dele em perfeita ordem.

**Se ele travar:** esqueça as siglas. Pergunte: "o golpista consegue escrever `From: voce@seudominio`?". Sim. "Consegue que o seu provedor assine a mensagem dele?". Não. O DMARC só liga as duas respostas.

**Para ir mais fundo:**
- O SPF só pode ter 10 termos que consultam o DNS (`include`, `a`, `mx` e companhia, contando os de dentro). Passou disso, dá erro permanente, como se não houvesse SPF. Cada fornecedor novo gasta um ou mais.
- O `s=` do DKIM é o **seletor**, o nome da chave. Com ele, dá para ter duas chaves no ar e trocar sem parar o email: publica a nova, passa a assinar com ela, tira a velha.
- Um subdomínio conta como alinhado por padrão: assinar com `d=mail.cliente.com` vale para `From: ...@cliente.com`.
- Desde maio de 2026 o DMARC é a RFC 9989, que aposentou a 7489. A marca `pct` saiu, porque quase ninguém a aplicava direito. Entrou `t=y`, modo de teste, que pede um degrau abaixo da política escrita. Tutorial com `pct=25` é velho.
- Extras, para depois de tudo isso: MTA-STS pede que os outros só entreguem email a você com TLS conferido, e BIMI mostra o seu logotipo na caixa de entrada. Nenhum dos dois substitui o DMARC.

### ate-reject

**Comece por:** a pergunta de previsão do marco. Deixe ele apostar em quem reclama primeiro.

**A ideia:** o DMARC tem três políticas. `none`: não faça nada, só me conte. `quarantine`: mande para o spam. `reject`: peça para recusar. É um pedido: quem recebe pesa isso com outros sinais e decide. Quem publica `p=none` e para ali não protegeu ninguém; só ligou os relatórios. Quem pula direto para `reject` descobre, pelos gritos, quem mandava email em seu nome: o emissor de nota fiscal, o CRM, a ferramenta de boletos que alguém do financeiro contratou.

O caminho entre os dois é **ler**. Os provedores que recebem email mandam relatórios, em geral um por dia, para o endereço do `rua`. Essa caixa precisa existir. E, se ela fica em outro domínio, esse outro domínio tem de autorizar, com um TXT `v=DMARC1` em `cliente.com._report._dmarc.outro-dominio.example`. Sem isso os relatórios não vêm, e nenhum erro aparece. Um Gmail pessoal não serve, porque ninguém publica TXT no domínio do Google.

Os relatórios são arquivos XML feios. O parsedmarc transforma em tabela, e nela tudo cai em três grupos.

**Mostre:**

```
quem enviou              por dia   SPF alinhado   DKIM alinhado   DMARC
Google Workspace           420     sim            sim             passa      1. seu e certo
emissor-de-nota.example    180     não            não             reprova    2. seu e ERRADO
203.0.113.77              2300     não            não             reprova    3. não é seu
```

Pergunte o que fazer com cada linha, antes de responder. A primeira, nada. A segunda é o trabalho: ligar, na ferramenta, a assinatura DKIM com o **seu** domínio. Na prática, a ferramenta mostra um ou mais registros, você os cola no DNS e clica em verificar. A terceira é quem você quer barrar, e ela não vai sumir por conta própria.

Quando o grupo 2 zera, suba para `quarantine`, espere, e depois `reject`. A cada degrau, continue lendo.

```
_dmarc.cliente.com.  TXT  "v=DMARC1; p=none; rua=mailto:dmarc@cliente.com"         ← hoje
                          "v=DMARC1; p=quarantine; rua=mailto:dmarc@cliente.com"   ← grupo 2 zerado
                          "v=DMARC1; p=reject; rua=mailto:dmarc@cliente.com"       ← um mês limpo
```

A política vale também para os subdomínios, como `loja.cliente.com`, a não ser que eles tenham registro próprio ou que o seu traga `sp=`, a política só deles. Quem envia por um subdomínio entra na leitura também.

Um domínio que **não envia** email nenhum, como o `.com.br` comprado só para proteger a marca, vai direto, hoje: SPF `v=spf1 -all` e DMARC `p=reject`.

**Onde confunde:** esperar o grupo 3 sumir para subir a política. Ele só para quando você barra. Olhe para o 2.

**Se ele travar:** a lista de convidados de uma festa. `none` é um porteiro que deixa entrar todo mundo e anota os nomes. Você lê a lista, descobre que esqueceu de convidar a sua tia, corrige, e só então manda barrar quem não está nela.

**Para ir mais fundo:**
- A RFC 9989 proíbe quem publica `reject` de depender só de SPF. Quando alguém encaminha um email, o servidor que entrega passa a ser outro e o SPF quebra; a assinatura DKIM em geral sobrevive.
- A mesma RFC tem uma ressalva honesta: domínio de pessoas que escrevem em **listas de discussão** não deveria ir a `reject`, porque a lista altera a mensagem e o email delas some. Quem quiser ir mesmo assim passa pelo menos um mês em `none` e outro em `quarantine`. O mês é um bom ritmo para todo mundo, e `quarantine` é um ponto de parada legítimo para esse caso.
- Envio transacional (reset, recibo) e marketing em subdomínios separados: uma campanha denunciada como spam não queima a reputação do reset.
- Desde fevereiro de 2024, quem manda mais de 5 mil mensagens por dia para contas do Gmail precisa de SPF, DKIM e DMARC, e de descadastro em um clique no marketing. A política pode ser `none`. Cumprir a regra do Gmail não é estar protegido.

### email-do-app

**Comece por:** abra o formulário de contato de um site dele. O visitante escreve o email, e o dono recebe uma mensagem. Em que campo o código pôs o email do visitante?

**A ideia:** o seu app também envia email, e há três jeitos de ele virar problema.

1. **O visitante no `From`.** Parece natural, "a mensagem é dela". Mas é o seu servidor dizendo que é `ana@empresa-dela.com`: você está falsificando a Ana, e o DMARC dela reprova. O certo é `From` seu e o visitante em `Reply-To`.
2. **Entrada que vira cabeçalho.** Cabeçalho de email é texto, uma linha por campo. Se alguém põe uma **quebra de linha** no assunto, a linha seguinte é um cabeçalho novo, escolhido por ele. É a mesma família da 6.2: dado virando estrutura.
3. **Convite com texto livre.** "Convide um colega e escreva uma mensagem" é um disparador de golpe com a assinatura do seu domínio. Use modelo fixo e limite de envios (7.3).

**Mostre:** o segundo, do jeito errado e do certo.

```js
// errado: o cabeçalho é montado à mão
const bruto = `From: site@cliente.com\r\nTo: contato@cliente.com\r\nSubject: ${assunto}\r\n\r\n${texto}`

// assunto = "Oi\r\nBcc: lista@golpe.example"
From: site@cliente.com
To: contato@cliente.com
Subject: Oi
Bcc: lista@golpe.example        ← quem envia lendo os cabeçalhos manda cópia para cá
```

```js
// certo: cada coisa no seu campo. O Nodemailer tira a quebra de linha do assunto
await transporte.sendMail({
  from: 'Site <site@cliente.com>',
  to: 'contato@cliente.com',
  replyTo: email,               // já validado como email (7.1)
  subject: assunto,
  text: texto,
})
```

**Onde confunde:** "uso um serviço de envio, então isso é com eles". O serviço assina o que você mandar. Se o `From` e o conteúdo vêm do visitante, é o seu domínio que assina o golpe.

**Se ele travar:** um formulário de papel com um campo "assunto" de uma linha. O visitante escreve duas, e a segunda cai no campo "enviar cópia para".

**Para ir mais fundo:**
- Alerta também é email. No GitLab, em 2017, os avisos de que o backup estava falhando eram recusados por quem recebia, por causa do DMARC. Ninguém soube até precisar do backup (13.3). Inclua nos relatórios o servidor que só manda alerta.
- O email de reset (4.6) deve sair de um domínio seu, com DKIM alinhado. Peça que ele descubra, nos cabeçalhos, qual `d=` assina o do app dele.

## Marcos

`node .claude/scripts/trilha.js milestone 11.5 <id>`:

- `dominio-raiz`: ele diz o que se alcança com a conta do registrador e o que CAA e CT fazem.
- `registro-pendurado`: ele explica o CNAME órfão, o que se ganha com ele e a ordem de desligar. *Aplicação:* acabou a promoção, e `natal.cliente.com` aponta para um projeto que você vai apagar hoje. Em que ordem você faz o quê, e o que confere em três meses? Caça quem apaga o projeto e deixa o DNS "para depois".
- `spf-dkim-dmarc`: ele diz o que cada um confere. *Conceito:* chega um email com From `financeiro@cliente.com`, o SPF passou e o DMARC reprovou. Como os dois podem ser verdade? (O SPF passou para o domínio do envelope, que é outro.) Caça quem acha que SPF olha o remetente que a pessoa lê.
- `ate-reject`: ele lê um relatório em três grupos e escreve o plano. *Previsão, antes:* o domínio do cliente nunca teve DMARC; você publica `p=reject` numa segunda-feira. Que emails param, e quem reclama primeiro? Caça quem acha que só o golpista é barrado.
- `email-do-app`: ele corrige o formulário de contato e diz que domínio assina o reset.

## Caso real

SubdoMailing (Guardio Labs, 26/02/2024). Conte depois do marco `spf-dkim-dmarc`, porque junta os dois assuntos. Os pesquisadores pegaram um golpe que tinha caído na caixa principal das vítimas, e o SPF dizia: enviado por `marthastewart.msn.com`, aprovado. Um subdomínio da Microsoft autorizando um servidor em Kiev.

Em 2001 houve uma promoção da Martha Stewart no MSN, e o subdomínio era um CNAME para o domínio da promoção. Ela acabou, o domínio expirou, o CNAME ficou. Em setembro de 2022 alguém comprou o domínio esquecido e publicou nele um SPF com mais de 17 mil IPs. Como o CNAME é um apelido, o subdomínio da Microsoft passou a ter aquele SPF.

Havia uma segunda porta. O SPF do domínio principal da Swatch ainda citava, num `a:`, o domínio de um fornecedor inativo desde 2006; bastou comprar esse domínio. A Guardio contou mais de 8 mil domínios tomados, de marcas como VMware e eBay, e milhões de mensagens por dia. Nenhum servidor das marcas precisou ser invadido: a autorização é que estava pendurada. A lição para ele: a conferência trimestral inclui cada **domínio citado no SPF** (`include:`, `a:`, `mx:`, `redirect=`), e não só os CNAMEs.

## Laboratório

Duas partes, as duas só com consultas públicas de DNS: primeiro um domínio inventado, que o kit serve dentro da caixa, com erros de propósito; depois os domínios **dele**. Opcional, uns 40 minutos. Nada é reivindicado. Se o domínio é de um cliente, só com o cliente sabendo. Para começar, no computador, na pasta da sala: `node oficina-kit/devcontainer/caixa.mjs subir` e `node oficina-kit/devcontainer/caixa.mjs entrar` (na VM, `multipass shell oficina`). Os comandos rodam na caixa, em `~/oficina/kit`.

1. **Auditar a Confeitaria.** A `confeitaria.test` não existe na internet.

   ```bash
   ./oficina subir dns
   lab-11-5/auditar.sh confeitaria.test
   ```

   *Esperado:* o SPF aparece como `INVÁLIDO`, com 12 consultas para um limite de 10; o DMARC tem `pct`, que saiu do padrão; e o `natal.confeitaria.test` aparece como `SUSPEITO`, porque o destino não existe mais. *Se a zona não responder:* repita o `subir dns`.
2. **Corrigir.** Edite `dns/zonas/confeitaria.test`, com `nano`. Os comentários do arquivo dizem quem ainda é usado. Tire do SPF quem não envia mais e o termo que não serve para nada (os emails saem pelo provedor, não pelo servidor do site), tire o `pct` e o registro pendurado, e acrescente um CAA. Rode `./oficina refazer dns` e `./oficina conferir 11.5`. *Esperado:* `11.5: passa`. *Se disser que a zona não responde:* há erro de escrita no arquivo; `./oficina logs dns` mostra a linha.
3. **O domínio dele.** `lab-11-5/auditar.sh <dominio>`. *Esperado:* as mesmas três partes. Se disser que não existe registro de SPF ou DMARC, esse é o achado. *Se o crt.sh não responder:* é comum; exporte os nomes do painel de DNS para um arquivo, um por linha, leve-o para a caixa com `node oficina-kit/devcontainer/caixa.mjs levar nomes.txt .` e rode com `--nomes ~/nomes.txt`. Ao lado de cada subdomínio, escreva: o que é, de quem é, ainda existe? Pendurado se remove, não se testa.
4. **DKIM.** Não se descobre de fora, porque falta o nome da chave. Abra um email real do sistema dele, ache `d=` e `s=` em `DKIM-Signature` e consulte `dig +short TXT <s>._domainkey.<d>`. *Esperado:* um texto com `p=` e a chave. *Se o `d=` não for o domínio dele:* o provedor assina com o nome dele mesmo, e a correção é ligar o domínio próprio.
5. **O plano.** Se não houver política melhor, publique `p=none` com `rua` numa caixa que existe, de preferência no mesmo domínio. *Esperado:* o primeiro relatório em um ou dois dias, se o domínio envia email todo dia. *Se não vier nenhum:* confira a caixa e, se ela for de outro domínio, a autorização. Para treinar a leitura, `lab-11-5/relatorio-exemplo.xml` traz três origens: uma certa, uma dele e sem alinhamento, uma que não é dele. Escreva o caminho até `reject`: quem envia, o que falta alinhar, datas e o sinal que autoriza cada degrau.

No fim, `./oficina parar dns`. Sem domínio próprio, os passos 1, 2 e 5 bastam: o plano é para a Confeitaria.

Ele traz o relatório e o plano. Passa se o `conferir` passa e, no domínio dele, o SPF é válido com no máximo 10 consultas, a chave DKIM do provedor aparece, há DMARC com política e `rua`, e todo subdomínio tem destino conhecido, sem nenhum pendurado (ou com o registro já removido).

Sem a caixa à mão, só com Docker: `docker run --rm python:3.13.9-slim-trixie sh -c "pip install -q checkdmarc==6.0.4 && checkdmarc <dominio>"` mostra o SPF e o DMARC, e `nslookup -type=CNAME <nome>`, no Windows, mostra cada destino.

## Para fixar

No fim, ele deveria conseguir dizer, sem olhar:

- Quem controla o registrador controla o site, o email e os certificados; o contato dele não pode depender do próprio domínio.
- Ao desligar algo, primeiro sai o registro, depois o recurso.
- SPF olha o envelope, DKIM olha quem assinou, e o DMARC exige que um deles bata com o `From` que a pessoa lê.
- `p=none` só me conta; eu subo quando o que é meu e estava errado chega a zero.
- No domínio do meu cliente, quem envia email hoje é ___, e a política é ___.

Onde isso entra: na entrega do próximo projeto, uma linha no contrato diz de quem é o domínio, e uma tarefa trimestral na agenda confere a zona.

Próxima: Q11, Quiz do Módulo 11. Gancho: dez cenários curtos, do firewall que não segura o Redis ao boleto que reprova no DMARC.
