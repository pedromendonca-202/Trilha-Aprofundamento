---
name: aula-6-4
description: Aula 6.4, upload e armazenamento de arquivos, do tipo real do arquivo ao SVG que executa script, bucket privado com URL assinada, processamento com limites e o arquivo que nem deveria ser guardado. Carregue apenas quando o estado indicar esta aula.
user-invocable: false
---

# Aula 6.4: Upload e armazenamento de arquivos

**Goal:** o aluno recebe arquivo de usuário sem transformar o próprio domínio em hospedagem de XSS ou de malware: confere o tipo pelo conteúdo e por allowlist, recusa ou rasteriza SVG, gera o nome e o caminho no servidor, guarda em bucket privado com policy por tenant, serve por URL assinada curta (ou por outro domínio, ou como download), processa com limites de tamanho, de pixels e de descompactação, e apaga o que já cumpriu a finalidade.

Contexto para discorrer, do seu jeito: "cada loja pode enviar o próprio logo". É o pedido mais inocente do mundo, e o agente entrega em dois minutos: um botão, um bucket, a imagem aparece no topo. Agora olhe a mesma frase com os olhos de quem ataca: *um desconhecido pode gravar um arquivo qualquer no meu sistema, e o meu sistema vai entregar esse arquivo a outras pessoas, do meu endereço.* É isso que um upload é.

A aula segue o arquivo no caminho dele. Ele chega, e alguém diz o que ele é: quem? Ele é aberto por outra pessoa, e pode fazer alguma coisa: o quê? Ele mora em algum lugar, e alguém consegue o endereço. O servidor o abre para processar, e abrir já é risco. E, no fim, a pergunta que quase ninguém faz: precisava ter guardado? Fica para depois: consumo de recursos e limites (7.3), armazenamento do lado da nuvem (11.1) e LGPD (14.1). Se ele fez a 7.3 da trilha de Infraestrutura (armazenamento de objetos), passe rápido pela mecânica do bucket e fique no ataque.

## Antes de começar

- **XSS armazenado** (2.4): o atacante grava algo uma vez, e aquilo roda como script na sua origem, no navegador de quem abrir. Quem roda na sua origem age como a vítima.
- **`Content-Type`** (2.1): cabeçalho que diz que tipo de coisa vem no corpo. Na resposta, é ele que decide se o navegador desenha, executa ou baixa.
- **Bucket e policy** (5.3): bucket é uma pasta de arquivos na nuvem. No Supabase, quem pode o quê é decidido por policies na tabela `storage.objects`, e o padrão é uma pasta por loja. Bucket público entrega a qualquer um que tenha o caminho.
- **Path traversal** (6.2): um nome com `../` que faz o servidor sair da pasta onde devia ficar.

## Como explicar

### tres-tipos

**Comece por:** a pergunta de previsão do marco. Deixe ele dizer o que o atacante muda, antes de mostrar a requisição.

**A ideia:** um upload diz o que ele é em três lugares, e dois deles foram escritos por quem enviou. A **extensão** é um pedaço do nome, e nome se escolhe. O **`Content-Type`** é um cabeçalho, e cabeçalho se digita. Só o **conteúdo** pertence ao arquivo.

Como olhar o conteúdo? A maioria dos formatos começa com uma assinatura fixa, os **magic bytes**. É o que as bibliotecas de detecção leem.

```
89 50 4E 47   PNG            25 50 44 46 2D  (%PDF-)  PDF
FF D8 FF      JPEG           50 4B           (PK)     zip, e também .xlsx e .docx
```

HTML e SVG não têm assinatura: são texto. Para eles a detecção responde "não sei", ou no máximo "é XML". As duas respostas estão fora da sua lista, e o que está fora da lista não entra.

**Mostre:** a mesma requisição, com as três respostas.

```http
POST /api/logo HTTP/1.1
Content-Type: multipart/form-data; boundary=corte

--corte
Content-Disposition: form-data; name="logo"; filename="logo.png"    ← 1. quem envia escreveu
Content-Type: text/html                                             ← 2. quem envia escreveu

<!doctype html><script>alert(document.domain)</script>              ← 3. o arquivo
--corte--
```

```ts
// errado: confere o nome e repassa o tipo que veio de fora
if (!logo.name.endsWith('.png')) return recusar()
await bucket.upload(logo.name, logo, { contentType: logo.type })    // o tipo gravado é o que o atacante escreveu

// certo: o conteúdo decide, e o tipo e o nome são seus
const tipo = await fileTypeFromBuffer(bytes)                        // biblioteca file-type
if (!tipo || !['image/png', 'image/jpeg', 'image/webp'].includes(tipo.mime)) return recusar()
await bucket.upload(`${loja.id}/${crypto.randomUUID()}.${tipo.ext}`, bytes, { contentType: tipo.mime })
```

Num bucket comum, o arquivo do código errado abre como página, com o script rodando, mesmo se chamando `logo.png`. O navegador não olha o final do nome: obedece ao `Content-Type` da resposta, e esse valor o atacante escolheu na subida.

O Storage do Supabase tem uma trava para este caso: entrega `text/html` como texto puro. Se o aluno testar lá, vai ver o código na tela, e isso não quer dizer que o código errado é seguro. Para SVG a trava não existe, e é o próximo marco.

Daí a regra em duas metades: **uma lista curta do que a funcionalidade precisa, conferida pelo conteúdo; e o tipo com que você serve é escolhido por você, nunca copiado da requisição.**

**Onde confunde:** "o `accept="image/png"` do formulário já filtra". Ele só muda a janela de escolher arquivo; o atacante não usa o formulário. E "o bucket do Supabase tem lista de tipos permitidos": tem, e é uma camada útil, mas compara o tipo *declarado*. O laboratório mostra isso.

**Se ele travar:** uma encomenda na portaria. A etiqueta diz "livros", o entregador diz "livros", e as duas coisas vieram de quem mandou. Só abrindo a caixa você sabe. E, se a sua regra for "só entra livro", caixa que ninguém consegue identificar volta.

**Para ir mais fundo:** magic bytes também enganam. Cole um HTML no fim de um PNG válido e a detecção continua dizendo PNG: é um arquivo **poliglota**, válido em dois formatos. Servido como `image/png` ele não roda, e reescrever a imagem (quarto marco) joga o resto fora. Se a resposta sai *sem* `Content-Type`, o navegador adivinha pelo conteúdo, e aí o HTML roda; `X-Content-Type-Options: nosniff` (2.5) manda não adivinhar. No ASVS 5.0, o 5.2.2 (nível 1) pede que extensão e conteúdo combinem.

### svg-executa

**Comece por:** "qual é a diferença entre uma foto e um desenho feito com instruções?". Um PNG é uma grade de pontos. Um SVG é um texto que diz "faça um círculo aqui".

**A ideia:** SVG é XML, da mesma família do HTML, e o formato aceita `<script>` e atributos como `onload`. Não é defeito, é especificação: ele foi feito para ser interativo. Se roda ou não depende de **como o navegador o abre**:

- Como **imagem**, dentro de um `<img>`: o navegador desenha e proíbe script.
- Como **documento**: alguém abre o endereço do arquivo, ou a página o põe num `<iframe>` ou `<object>`. Aí o SVG é uma página, e o script roda **na origem de onde foi servido**.

Essa última frase é a aula. Se a origem é a do seu app, o logo virou XSS armazenado com outra porta de entrada: lê o token de sessão, se ele fica num cookie que o JavaScript enxerga (o caminho A da 2.2), e chama a sua API como a vítima (2.4).

**Mostre:**

```xml
<svg xmlns="http://www.w3.org/2000/svg" width="100" height="100">
  <script>alert(document.domain)</script>
  <circle cx="50" cy="50" r="40"/>
</svg>
```

| Como chega ao navegador | O script roda? |
|---|---|
| `<img src="/logos/12/logo.svg">` no topo da loja | não |
| alguém abre `https://app.loja.com.br/logos/12/logo.svg` | **sim, como `app.loja.com.br`** |
| `<iframe>` ou `<object>` apontando para ele | **sim** |
| a mesma URL com `Content-Disposition: attachment` | não: o navegador baixa |
| a mesma URL servida de um domínio sem sessão nenhuma | roda, e não encontra nada seu para roubar |

A tabela já traz as saídas, da mais simples para a mais trabalhosa: **recusar** SVG (logo em PNG resolve quase todo caso); **rasterizar** no servidor, ou seja, desenhar o SVG e guardar só o PNG; ou, se o cliente precisa do vetor, limpar com uma biblioteca própria para isso *e* servir de outro domínio, como download.

**Onde confunde:** o erro duplo. Um lado acha que o perigo é o `<img>`, e não é. O outro testa no `<img>`, vê que não roda e conclui que está seguro. O atacante não espera a sua página mostrar o logo: ele manda o link do arquivo para a dona da loja, com "o seu logo está saindo torto, olha aqui".

**Se ele travar:** abra o SVG num editor de texto, ao lado de um arquivo HTML. Os dois são texto com tags. Pergunte o que ele faria se o usuário pudesse enviar o segundo.

**Para ir mais fundo:**

- O `next/image` recusa SVG por padrão. A opção que libera se chama `dangerouslyAllowSVG`, e a documentação explica o nome: o otimizador serve a imagem pelo domínio do app. Quem liga deve manter os dois padrões que vêm junto, `contentDispositionType: 'attachment'` e a CSP que proíbe script.
- Em novembro de 2026 o Next.js corrigiu (16.4.5 e 15.5.29) um jeito de furar essa recusa: um SVG que se passava por AVIF chegava ao decodificador do servidor. É o marco anterior dentro do próprio framework: tipo mal detectado.
- Rasterizar é abrir XML no servidor, e aí vale a 6.2: parser sem DTD nem entidades externas.
- Servir do Supabase direto (`<ref>.supabase.co`) já é outra origem. Deixa de ser quando o app repassa o arquivo por uma rota ou um rewrite dele.

### bucket-privado

**Comece por:** "o contrato de um cliente seu está no sistema. Qual é o endereço dele? E se eu tiver esse endereço, entro?".

**A ideia:** três decisões, e as três são do servidor.

**Onde guarda.** Nunca na pasta pública do app: o que está em `public/` é servido como está, a quem pedir. O lugar é um bucket **privado**, em que ninguém baixa nada sem uma policy ou um link emitido por você.

**Com que nome.** O servidor inventa: `id-da-loja/uuid.webp`. O id vem da sessão, não do formulário. O nome original, se fizer falta, vira um campo de texto no banco. Isso resolve de uma vez o nome com `../`, dois clientes com `contrato.pdf` e a sequência `nota-1043.pdf`, `nota-1044.pdf`, que convida a trocar o número (é o IDOR da 5.1, agora em arquivo). O UUID só *dificulta* adivinhar; quem decide é a policy.

**Como entrega.** Por uma **URL assinada**: o servidor confere se a pessoa pode ver e só então gera um link com prazo. O link carrega a permissão. Quem o tiver entra, sem login, até o prazo acabar.

**Mostre:**

```ts
// subida: a loja vem da sessão; o caminho nasce aqui
const caminho = `${loja.id}/${crypto.randomUUID()}.webp`
await supabase.storage.from('documentos').upload(caminho, imagem, { contentType: 'image/webp' })

// exibição: a policy de SELECT é conferida agora; depois, quem manda é o prazo
// (aqui, `supabase` é o cliente da sessão do usuário)
const { data } = await supabase.storage.from('documentos').createSignedUrl(caminho, 300)
// https://<ref>.supabase.co/storage/v1/object/sign/documentos/7f3a…/9c1e….webp?token=eyJ…
```
```
minuto 0    a dona abre a tela, o link nasce             → 200
minuto 2    ela cola o link no grupo da família          → todos veem
minuto 6    alguém clica                                 → recusado: expirou
```

O minuto 2 é o preço. Um link assinado é como a pulseira da 2.2: não pergunta quem está usando. Por isso prazo curto, e o link não vai para log nem para e-mail que alguém abre daqui a um mês; para o e-mail, mande o endereço de uma tela que pede login e gera o link na hora.

Volte ao código e repare no comentário entre parênteses. Com a chave secreta no lugar da sessão, comum em código gerado por IA, nenhuma policy é conferida e o link sai para qualquer arquivo. Aí a checagem de dono tem de estar no seu código, antes do `createSignedUrl`.

**Onde confunde:** "então todo bucket público é erro?". Não. Foto de produto na vitrine é pública por natureza. O erro é morar lá o que não é público. E público não quer dizer listável: quem deixa listar é uma policy de `SELECT` larga, como `using (bucket_id = 'logos')`. Com ela, o atacante nem precisa adivinhar nomes: pede a lista e baixa tudo.

**Se ele travar:** o guarda-volumes de um museu. Bucket público é uma mesa no corredor. Bucket privado é o armário. A URL assinada é um vale com hora marcada: quem apresenta o vale leva, e o funcionário não pede documento.

**Para ir mais fundo:**

- **Upload direto do navegador.** Para arquivo grande, o servidor confere a permissão e emite uma URL assinada *de upload* (`createSignedUploadUrl`), para um caminho que ele escolheu; no Supabase ela vale 2 horas. O detalhe que se esquece: assim os bytes não passam pelo seu código, então ninguém conferiu o conteúdo. Faça esse caminho ser uma sala de espera: um prefixo que ninguém consegue abrir, de onde o servidor lê, confere, reescreve e só então grava no lugar definitivo.
- **`upsert: true`** sobrescreve, e pede permissão de `SELECT`, `INSERT` e `UPDATE`. Policy de `UPDATE` frouxa deixa uma loja trocar o arquivo da outra, inclusive um PDF que o cliente dela vai abrir.
- **Não se revoga um link só.** Apaga-se, move-se ou renomeia-se o arquivo, ou troca-se a chave que assina, e aí caem todos.
- **Três jeitos de servir com segurança:** URL assinada; outro domínio, sem sessão nenhuma (é por isso que grandes serviços entregam conteúdo de usuário fora do domínio principal); ou `Content-Disposition: attachment` com `nosniff`. No Supabase, a opção `download` do `createSignedUrl` liga o *attachment*.

### processar

**Comece por:** "um arquivo de 48 KB consegue derrubar o seu servidor?". Consegue.

**A ideia:** depois de conferir o tipo, o melhor que se faz com uma imagem é **não guardar a que chegou**. Abra, e grave outra a partir dos pontos dela. O que foi colado no arquivo some, o poliglota morre, e somem os metadados, inclusive o **EXIF**, onde o celular escreve o modelo da câmera e muitas vezes a localização de onde a foto foi tirada.

Só que abrir é trabalho, e é o atacante quem escolhe o tamanho do trabalho. Um arquivo tem três tamanhos, e o limite comum confere só o primeiro:

1. **Os bytes que chegaram.** É o limite de upload que todo mundo põe.
2. **Os pixels que ele declara.** Para abrir uma imagem, a memória é largura × altura, não o peso do arquivo.
3. **O que sai de dentro,** se for um arquivo compactado.

**Mostre:**

```
PNG todo branco, 20.000 × 20.000     no disco: 48 KB
                                     aberto inteiro na memória: 400 milhões de pixels × 4 bytes = 1,6 GB
gzip de 100 MB de zeros              no disco: 100 KB
```
```ts
async function prepararLogo(bytes: Buffer) {
  if (bytes.length > 2 * 1024 * 1024) throw new Error('arquivo grande demais')
  const tipo = await fileTypeFromBuffer(bytes)
  if (!tipo || !['image/png', 'image/jpeg', 'image/webp'].includes(tipo.mime)) throw new Error('formato não aceito')
  return sharp(bytes, { limitInputPixels: 25_000_000 })
    .autoOrient()                                  // aplica a rotação do EXIF antes de o EXIF sumir
    .resize(512, 512, { fit: 'inside', withoutEnlargement: true })
    .webp()
    .toBuffer()                                    // imagem nova: só os pontos sobrevivem
}
```

Um arquivo compactado traz ainda outro ataque, o **Zip Slip**. Cada item dentro do zip carrega o próprio nome, e o nome pode ser um caminho:

```ts
path.join('/app/importados', '../../app/server.js')     // → /app/server.js  (por cima do seu código)

const alvo = path.resolve(DESTINO, item.nome)
if (!alvo.startsWith(DESTINO + path.sep)) throw new Error('item fora da pasta')
```

É o path traversal da 6.2, agora na escrita. A correção é a mesma, ou uma melhor: ignore o nome do item e gere outro.

**Onde confunde:** "eu limitei a 2 MB, estou protegido". O PNG acima tem 48 KB e passa. E "planilha não é zip": `.xlsx` e `.docx` são zips de XML, então a importação de planilha herda a bomba, o Zip Slip e o XXE.

**Se ele travar:** esponja prensada. Ela entra no envelope e, molhada, ocupa a sala. O porteiro que só pesa o envelope deixa passar.

**Para ir mais fundo:**

- O sharp já recusa acima de 268.402.689 pixels (0x3FFF ao quadrado), alto demais para um logo; declare o seu. Ele confia nas dimensões que o arquivo declara. E trabalha aos pedaços: sem limite nenhum, reduzir o PNG do exemplo usou cerca de 240 MB num teste. A conta de 1,6 GB é de quem abre a imagem inteira, como fazem muitas bibliotecas.
- Num zip, limite o total descompactado **e** o número de itens, e conte enquanto extrai: o tamanho escrito no cabeçalho também é do atacante. Recuse links simbólicos. No ASVS, 5.2.3 (nível 2), 5.2.5, 5.2.6 e 5.3.3 (nível 3).
- O programa que abre o arquivo é superfície de ataque. Em 2016, o **ImageTragick** dava execução de comando no ImageMagick com uma imagem preparada. Biblioteca atualizada, tempo máximo, e processo separado quando o volume ou o risco crescer.
- O contrato em PDF do marco anterior não passa pelo sharp. Para ele sobram as outras camadas: conferir a assinatura, limitar o tamanho, bucket privado, e baixar em vez de abrir na página. Antivírus entra aqui, para o que *outras pessoas* vão baixar (PDF, planilha). Ele reconhece o malware conhecido; "passou no antivírus" não prova nada.

### minimizar

**Comece por:** a pergunta de aplicação do marco. O Balcão vai verificar a identidade do dono da loja com uma foto do documento. A loja foi aprovada. E a foto?

**A ideia:** tudo que veio antes protege um arquivo guardado. Existe uma proteção melhor do que todas, e é de graça: não ter o arquivo. Bucket mal configurado, link vazado, funcionário curioso, backup esquecido: nada disso vaza o que não está lá.

A pergunta é **para que você precisa do arquivo**, e ela tem duas partes. *Para quê* é a finalidade. *Até quando* é o dia em que a finalidade acaba. A foto do documento serve para alguém conferir uma vez. Conferiu, o que o sistema precisa saber é o resultado.

**Mostre:**

```
Guardar "por via das dúvidas"              Guardar o resultado
documentos/loja-12/rg-frente.jpg           verificacoes
documentos/loja-12/rg-verso.jpg              loja_id      12
documentos/loja-12/selfie.jpg                resultado    aprovada
(para sempre, e ninguém lembra)              quando       2026-12-14
                                             por quem     ana@balcao
                                           + a foto: apagada na decisão, ou N dias depois,
                                             por uma tarefa agendada que alguém confere
```

**Onde confunde:** "mas e se a gente precisar depois?". Então a finalidade é outra, e precisa ser escrita: qual, por quanto tempo, quem acessa. Às vezes a resposta é legítima (um prazo de contestação, uma obrigação legal) e aí existe um número. "Vai que" não é finalidade. E apagar a linha do banco não apaga o arquivo: são dois lugares.

**Se ele travar:** pergunte qual arquivo, no sistema dele, mais o assustaria ver num fórum. Depois: quando foi a última vez que alguém precisou abrir esse arquivo?

**Para ir mais fundo:** a LGPD chama isso de princípio da necessidade (14.1). Lembre dos backups: o arquivo apagado hoje continua lá até o backup vencer, e isso entra no prazo que você promete. E há quem terceirize: um serviço de verificação confere o documento e devolve só o resultado; o risco muda de casa, e o contrato precisa dizer o que ele guarda.

## Marcos

`node .claude/scripts/trilha.js milestone 6.4 <id>`:

- `tres-tipos`: ele separa extensão, cabeçalho e conteúdo, e serve com tipo escolhido por ele. *Previsão, antes:* o upload confere que o nome termina em `.png` e que o `Content-Type` é `image/png`; o que o atacante muda para subir um HTML? (Só o conteúdo: os outros dois ele digita como a regra quer. O bucket passa a guardar um HTML com nome de imagem, e o estrago depende do tipo com que alguém o servir depois.) Caça quem confia no que o cliente declara.
- `svg-executa`: ele sabe quando o SVG roda script e onde. *Conceito:* o logo SVG com `<script>` aparece no topo da loja por `<img>`; o script roda? E quando alguém abre a URL do logo direto, servida pelo domínio do app? Caça quem acha que SVG em `<img>` é o perigo, ou que, por não rodar ali, está seguro.
- `bucket-privado`: ele guarda em bucket privado com caminho gerado no servidor e serve por URL assinada que expira, sabendo que o link vale para quem o tiver.
- `processar`: ele reescreve a imagem e limita tamanho, pixels e descompactação, e sabe o que é Zip Slip.
- `minimizar`: ele decide o que nem guardar. *Aplicação:* o Balcão vai verificar a identidade do dono da loja por foto de documento; o que fica guardado depois da verificação, onde e por quanto tempo? Caça quem guarda "por via das dúvidas".

## Caso real

Tea, julho de 2025, agora pela minimização (a 5.3 viu pela autorização). Conte depois do marco `minimizar`. O Tea é um aplicativo de segurança para encontros, só para mulheres, e para garantir isso pedia selfie e foto do documento no cadastro. Em 2023 a empresa deixou de exigir o documento. O requisito acabou; as fotos ficaram, num armazenamento "legado" que não foi migrado, com dados de antes de fevereiro de 2024.

Quando esse armazenamento desprotegido foi encontrado, saíram cerca de 72 mil imagens, entre elas cerca de 13 mil selfies e documentos. Muitas fotos traziam a localização no EXIF, e apareceram mapas com as usuárias. Passe os marcos pelo caso com ele: bucket privado teria barrado; reescrever a imagem teria tirado a localização; apagar em 2023 teria deixado quase nada para levar. A lição: o arquivo que você não guarda não vaza.

## Laboratório

**O que dá para fazer hoje.** Os passos 1 a 4 usam o Balcão e o script `upload-cru.mjs`, que ainda não foram publicados. Hoje a prática é no upload de um projeto dele, em `localhost`. Sem projeto com upload, o último parágrafo desta seção mostra o SVG com dois arquivos.

- **Conferir:** envie o SVG do segundo marco e abra o endereço do arquivo direto no navegador. O `alert` aparece? O servidor olhou os bytes ou só o tipo declarado?
- **Corrigir:** tipo pelos magic bytes com lista fixa, imagem reescrita com o `prepararLogo` da aula, bucket privado e URL assinada curta.
- **Como saber que ficou certo:** o SVG é recusado, um PNG de verdade continua passando, e a URL assinada para de abrir depois do prazo.

**Corrigir o que atacou.** Sem projeto com upload, ele ainda prova a correção num arquivo, sem app nenhum. Em qualquer pasta com Node 22 ou mais novo:

```bash
npm init -y && npm install sharp file-type
```

```js
// upload.mjs
import sharp from 'sharp'
import { fileTypeFromBuffer } from 'file-type'

// cole aqui a prepararLogo do marco "processar", trocando (bytes: Buffer) por (bytes)

const svg = Buffer.from('<svg xmlns="http://www.w3.org/2000/svg" width="100" height="100"><script>alert(1)</script><circle cx="50" cy="50" r="40"/></svg>')
const branco = (lado) => sharp({ create: { width: lado, height: lado, channels: 3, background: 'white' }, limitInputPixels: false }).png().toBuffer()
const casos = { 'SVG com script': svg, 'PNG de 20.000 x 20.000': await branco(20000), 'PNG de verdade': await branco(800) }

for (const [nome, bytes] of Object.entries(casos)) {
  try { console.log('ACEITO  ', nome, '→', (await sharp(await prepararLogo(bytes)).metadata()).format) }
  catch (e) { console.log('RECUSADO', nome + ':', e.message) }
}
```

- **Procure:** qual linha da `prepararLogo` barra cada caso. Peça a previsão antes de rodar `node upload.mjs`. *Esperado:* o SVG para em `formato não aceito`, o PNG gigante em `Input image exceeds pixel limit`, e o PNG de verdade sai como `webp`.
- **Corrija por tentativa:** ele apaga a linha da lista de tipos, roda de novo e vê o SVG ser aceito e virar `webp`. O script não sobrevive, mas o programa que abriu o arquivo do estranho foi o seu. Depois devolve a linha.
- **Entendeu se** ele diz por que o nome `logo.png` e o `Content-Type` não aparecem em lugar nenhum desse código, e o que ainda falta quando houver um bucket: caminho gerado no servidor, bucket privado e URL assinada.

Ele traz para a sala: o resultado do SVG antes e depois, o diff e as duas respostas da URL assinada. A ideia do passo 2 (o servidor acredita no tipo declarado) está no lab gratuito [Web shell upload via Content-Type restriction bypass](https://portswigger.net/web-security/file-upload/lab-file-upload-web-shell-upload-via-content-type-restriction-bypass), da PortSwigger, nível Apprentice (o mais fácil). O laboratório é opcional e não segura a aula.

Na oficina, outra janela, Balcão com o Supabase Storage local. Uns 45 minutos. É a funcionalidade de enviar o logo da loja.

1. Como dono de uma loja de teste, envie como logo o SVG do segundo marco. Antes de abrir qualquer coisa, preveja: em qual tela o `alert` aparece? *Esperado:* na vitrine, com `<img>`, nada. Abrindo o endereço do arquivo direto, o `alert` mostra o domínio do app. *Se não aparecer:* veja no DevTools se a resposta veio com `Content-Type: image/svg+xml` e se o endereço é o do app, não o do Storage. Se o console acusar a CSP, a política da 2.5 alcançou esse endereço e barrou o script: é uma camada a mais, e a correção continua sendo o passo 3. No Balcão ela não alcança, porque o `matcher` do `proxy.ts` deixa os endereços `.svg` de fora.
2. Teste a camada do bucket. Ligue `allowedMimeTypes` só com `image/png` e, com o script `upload-cru.mjs` do kit, que deixa escolher o tipo declarado, suba o SVG duas vezes: declarado como `image/svg+xml` e declarado como `image/png`. Preveja antes. *Esperado:* o Storage recusa o primeiro e **aceita o segundo**, porque compara com a lista o tipo declarado, sem abrir o arquivo. Aberto, o segundo aparece como imagem quebrada e não roda script, porque é servido como `image/png`; mas o bucket guardou um arquivo que não é PNG.
3. Antes de corrigir, troque a lista do bucket para o formato que o seu código grava: `image/webp`, se usou o `prepararLogo`. Com a lista do passo 2, o Storage recusaria o arquivo bom. Agora corrija: tipo pelos magic bytes com allowlist (PNG, JPEG, WebP), SVG recusado ou rasterizado, imagem reescrita, limite de bytes e de pixels, bucket privado com caminho gerado no servidor e URL assinada de poucos minutos. Quem corrigiu a 5.3 já tem o bucket privado. O logo está em bucket privado para treinar o mecanismo: num app real, depois de reescrito, ele pode morar num bucket público só de imagens reescritas, e o privado fica para contrato e documento.
4. Repita o payload do passo 1. *Esperado:* recusado, ou guardado como imagem sem script nenhum. Envie também um PNG de verdade: tem de continuar funcionando. *Se o PNG de verdade for recusado:* veja se a lista do bucket ainda está só com `image/png`. Gere uma URL assinada, abra, espere o prazo e abra de novo. *Esperado:* funciona na primeira e é recusada na segunda. *Se ainda abrir:* pode ser o cache do navegador; peça com `curl -i`.

Ele traz: o `alert` de antes, as duas respostas do passo 2 com a explicação dele, o diff e as duas respostas da URL assinada. Passa se o payload executa antes e é recusado ou inofensivo depois, a URL assinada para de funcionar depois da expiração e ele explica o resultado do passo 2. `./balcao conferir 6.4` confirma de fora.

Sem o Balcão à mão, o passo 1 cabe em dois arquivos na oficina: salve o SVG como `prova.svg` e uma `pagina.html` com `<img src="prova.svg">`, rode `python3 -m http.server 8000 --bind 127.0.0.1` na pasta e abra os dois endereços no navegador de lá.

## Para fixar

No fim, ele deveria conseguir dizer, sem olhar:

- Nome e `Content-Type` são palavra de quem enviou; eu decido pelo conteúdo, com lista curta, e escolho o tipo com que sirvo.
- SVG é quase uma página. No `<img>` só desenha; aberto direto, roda script na origem de onde veio.
- O arquivo privado mora em bucket privado, com caminho que o servidor inventou, e sai por um link que vale para qualquer um, por poucos minutos.
- Eu não guardo a imagem que chegou, guardo a que eu reescrevi; e limito bytes, pixels e o que sai do zip.
- No meu sistema, o arquivo que já cumpriu a finalidade e continua guardado é ___.

Onde isso entra: em todo `upload(` do projeto ele responde quem escolheu o caminho, quem escolheu o `contentType`, e quem consegue abrir o arquivo.

Próxima: 6.5, Integridade e deserialização. Gancho: hoje o perigo era um arquivo que o navegador abre; amanhã são bytes que o seu próprio servidor abre, e só de reconstruir já executou código.
