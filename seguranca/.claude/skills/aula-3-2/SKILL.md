---
name: aula-3-2
description: Aula 3.2, TLS, certificados e PKI pelo lado de quem ataca: o que o TLS esconde e o que vaza, o que os logs de Certificate Transparency revelam, HSTS e o trecho até a origem, sslmode verify-full do app ao banco e o que é confiar numa CA. Carregue apenas quando o estado indicar esta aula.
user-invocable: false
---

# Aula 3.2: TLS, certificados e PKI

**Goal:** o aluno sabe o que o TLS garante e o que vaza, lê a PKI como um atacante (Certificate Transparency, CAA), sabe o que a Vercel ou o Cloudflare fazem por ele e o que não fazem, audita o TLS do próprio domínio e exige validação de certificado também no trecho que ninguém olha: do app ao banco.

Contexto para discorrer, do seu jeito: abra pelo cadeado. Ele publica o site, a plataforma cuida do HTTPS, o navegador mostra que a conexão é segura, e o assunto parece encerrado. Agora desenhe o caminho inteiro de um pedido: navegador, borda da plataforma, servidor, banco. São três trechos, e o navegador só opina sobre o primeiro. Nos outros dois, quem liga a conexão é o código ou a configuração dele, e é comum que ela esteja cifrada sem que ninguém tenha conferido quem está do outro lado.

A pergunta que costura a aula é essa: **cifrado com quem?** Primeiro, o que uma conexão TLS prova e o que ela deixa à vista. Depois, a lista pública que entrega os subdomínios dele, os buracos do HTTPS no mundo real, a conexão com o banco, que é onde quase todo mundo erra, e o que significa confiar numa autoridade.

Fica para depois: verificação de JWT (3.4), borda e caminho até a origem (11.4), DNS e CAA na prática (11.5), reconhecimento (12.1). Se o tempo apertar, encurte o `ca-local`, nunca o `app-banco`. Os "Para ir mais fundo" são consulta, sobretudo a lista do `app-banco`.

## Antes de começar

Duas perguntas práticas. Ele fez a Infraestrutura 2.5, a aula dona do mecanismo do TLS? Se fez, o primeiro marco vira a pergunta de previsão e três perguntas rápidas; se não, são dez minutos. E ele tem um domínio próprio publicado? O laboratório usa um, e ele só audita o que é dele; domínio de cliente, só com autorização por escrito (1.4).

Três peças da 3.1, uma frase cada:

- **Troca de chaves:** dois lados chegam ao mesmo segredo sem enviá-lo. Sozinha, não diz com quem você combinou.
- **Assinatura:** só quem tem a chave privada assina; qualquer um confere com a pública.
- **Alguém no meio:** quem está no caminho (a rede do café, um DNS adulterado) pode ler e alterar, ou responder no lugar do destino.

## Como explicar

### revisao-tls

**Comece por:** a previsão do café, antes de explicar. Alguém grava todo o tráfego HTTPS do painel da Imobiliária Casa Clara. O que essa pessoa fica sabendo? Peça uma lista.

**A ideia:** no começo da conexão há uma conversa curta, o **handshake**, que resolve duas coisas.

1. *Que chave vamos usar?* Cada lado sorteia uma chave descartável e os dois fazem a troca da 3.1. Como ela é jogada fora no fim, quem roubar a chave do servidor amanhã não abre o tráfego gravado hoje. Isso se chama **sigilo futuro**.
2. *Com quem estou falando?* O servidor manda um **certificado** e assina a conversa inteira. O certificado diz "este nome pertence a esta chave pública"; a assinatura prova que quem está ali tem a chave privada dela.

E quem garante o certificado? Outra assinatura, de uma **autoridade certificadora (CA)**. Essa, por sua vez, foi assinada por outra, até chegar a uma **raiz** que já veio instalada no navegador ou no sistema. O cliente confere três coisas: a corrente de assinaturas, a validade e se o nome bate.

**Mostre:** uma conexão real, de dezembro de 2026, com o `openssl` (linhas escolhidas). Ele repete com o domínio dele.

```
$ openssl s_client -connect cloudflare.com:443 -servername cloudflare.com </dev/null
 0 s:CN=cloudflare.com                          ← o certificado do site (folha)
   i:C=US, O=Google Trust Services, CN=WE1      ← assinado por esta intermediária
 1 s:C=US, O=Google Trust Services, CN=WE1
   i:C=US, O=Google Trust Services LLC, CN=GTS Root R4   ← assinada por esta raiz
Negotiated TLS1.3 group: X25519MLKEM768         ← a troca híbrida da 3.1
Verification: OK
```

A linha do grupo pede OpenSSL 3.5 ou mais novo. O da oficina é mais antigo, não conhece o grupo híbrido e mostra `Server Temp Key: X25519`; o limite é do programa, não do site.

Agora responda ao café (`.example` é um final reservado para exemplos; a imobiliária não existe):

```
Quem grava vê                                        Não vê
o IP de destino e a porta                            o caminho e a query: /contratos/1042?cpf=...
o nome painel.casaclara.example (SNI e DNS)          cabeçalhos, cookies, senha
o horário, o tamanho e o ritmo das mensagens         o conteúdo das páginas
```

O nome vaza porque o mesmo IP atende muitos sites, e o navegador precisa dizer qual quer antes de haver chave. Esse campo se chama **SNI**. A consulta DNS, feita antes, costuma ir aberta também.

**Onde confunde:** "tem cadeado, então o site é confiável". O cadeado diz que a conversa é privada e que o outro lado é o dono daquele nome. Um site de golpe tem certificado válido para o nome dele. E o TLS não protege o dado depois que chega: no banco, é outra conversa.

**Se ele travar:** uma ligação telefônica em código. Ninguém na linha entende, mas a conta mostra para quem você ligou, quando e por quanto tempo. O certificado é a pessoa do outro lado provar quem é antes de você contar o segredo.

**Para ir mais fundo:** a especificação atual do TLS 1.3 é a RFC 9846 (julho de 2026), que torna a 8446 obsoleta; o handshake completo leva uma ida e volta. Quem emite e renova sozinho é o **ACME**: um programa prova à CA que controla o domínio, pondo um arquivo no site ou um registro no DNS. Consequência: quem controla o DNS dele consegue um certificado válido no nome dele. Contra o vazamento do SNI existe o ECH, que cifra o nome; a Vercel o liga quando dá, e só funciona se o navegador e o DNS dele ajudarem. DNS cifrado (DoH) esconde a consulta de quem está no café.

### ct-logs

**Comece por:** "se eu souber só o seu domínio, sem mandar um pacote ao seu servidor, consigo listar os seus subdomínios?". Quase todos dizem que não.

**A ideia:** qualquer CA em que o navegador confia pode emitir certificado para qualquer nome. Se uma errar ou for invadida, como o dono do domínio fica sabendo? A resposta foi tornar tudo público: cada certificado de CA pública vai para um registro aberto, onde só se acrescenta e nada se apaga. É o **Certificate Transparency (CT)**, e Chrome, Safari e Firefox recusam certificado público que não esteja lá.

É ótimo para o dono, que pode vigiar. E é ótimo para quem ataca, porque certificado traz nome. O ataque começa pela leitura, antes de qualquer varredura.

**Mostre:** o que o `crt.sh` devolve para uma empresa fictícia.

```
https://crt.sh/?q=%25.casaclara.example

www.casaclara.example          o site
painel.casaclara.example       o sistema
staging.casaclara.example      ← cópia de teste; com a senha de teste?
n8n.casaclara.example          ← automações, com credencial de tudo dentro
metabase.casaclara.example     ← relatórios do banco inteiro
```

O atacante não invadiu nada e já sabe por onde começar. Apagar o subdomínio não apaga a linha.

A defesa tem três partes. Proteger o que aparece, com login e rede fechada, porque nome difícil não é proteção. Vigiar o CT, para saber de certificado que você não pediu. E publicar um **CAA**, um registro de DNS que diz quais CAs podem emitir para o seu domínio:

```
casaclara.example.   CAA   0 issue "letsencrypt.org"
```

**Onde confunde:** "então vou esconder o certificado". Não dá, e não é o problema. O log mostra nomes, não dá acesso. O problema é o `staging` aberto, que também seria achado por outro caminho.

**Se ele travar:** o CT é o cartório de imóveis. Qualquer um consulta o que está no seu nome; é assim que você descobre uma escritura falsa, e é assim que um ladrão lista as suas casas. O cartório não dá a chave de nenhuma.

**Para ir mais fundo:** um certificado curinga, `*.casaclara.example`, aparece como uma linha só e não lista os nomes; a emissão exige prova por DNS. É por isso que os endereços `*.vercel.app` não aparecem um por um: a Vercel usa um curinga. CAA errado também machuca: se não incluir a CA da plataforma, a renovação falha. A Vercel pede `letsencrypt.org` e, para as reservas, `pki.goog` e `sectigo.com`. O CAA é obedecido pela CA na hora de emitir; o navegador não o confere.

### https-real

**Comece por:** o primeiro acesso. A pessoa digita `casaclara.example` no Wi-Fi do aeroporto, sem `https://`. Para onde vai a primeira mensagem, e quem pode respondê-la?

**A ideia, parte 1, do navegador à borda:** se essa primeira mensagem for por HTTP, vai aberta. O servidor até responde "venha por HTTPS", mas quem está no meio responde antes, ou engole o redirecionamento, e mantém a vítima em HTTP enquanto conversa com o site verdadeiro. O redirecionamento chega tarde demais para defender.

O **HSTS** fecha quase tudo isso: é um cabeçalho com que o site diz "por dois anos, só fale comigo por HTTPS". O navegador guarda e, dali em diante, nem tenta HTTP.

```http
Strict-Transport-Security: max-age=63072000; includeSubDomains
```

Sobra um buraco: o primeiro acesso de todos, quando o navegador ainda não viu o cabeçalho. Para isso existe o **preload**, uma lista de domínios que já vem dentro do navegador. Sair dela leva meses, e os mantenedores hoje recomendam o HSTS e não o preload.

Redirecionar serve para gente com navegador. Para um programa que chama a sua API, é armadilha: o token já foi aberto no primeiro pedido, o redirecionamento faz tudo funcionar, e ninguém descobre. API deve recusar HTTP. Na Vercel ele não consegue, porque o redirecionamento é automático e não se desliga; ali, o que resta é escrever `https://` em todo cliente e trocar o token que tenha ido por HTTP.

**A ideia, parte 2, da borda à origem:** com a Vercel ou o Cloudflare na frente, o TLS do visitante termina na borda. Ela abre a mensagem, lê e, se precisar, faz uma *segunda* conexão até o servidor de verdade. Essa segunda tem as próprias regras, e o visitante não a vê. No Cloudflare, um dos modos se chama "Flexible": nele, essa segunda conexão vai em HTTP. Diga só isso e faça a pergunta de conceito, antes de mostrar o quadro.

**Mostre:** os modos do Cloudflare para a segunda conexão.

```
visitante ══ HTTPS, cadeado ══► Cloudflare ──── ? ────► sua VPS

Flexible         ──── HTTP ────►   em claro; qualquer um na rota lê
Full             ════ HTTPS ═══►   cifrado, mas aceita qualquer certificado
Full (strict)    ════ HTTPS ═══►   cifrado, e confere quem respondeu
```

Guarde esta escada de três degraus: nada, cifrado sem conferir, cifrado e conferido. Ela volta igual no banco.

**Onde confunde:** "o navegador mostra o cadeado, então está cifrado até o fim". O cadeado fala de uma conexão só, a dele com a borda.

**Se ele travar:** carro-forte até a agência, e dali o dinheiro segue de bicicleta. Quem olha da calçada só viu o carro-forte.

**Para ir mais fundo:** na Vercel o redirecionamento é um 308, e o HSTS já vem ligado no domínio próprio, mas só para aquele nome, sem `includeSubDomains`. Entrar na lista de preload exige max-age de ao menos um ano, `includeSubDomains` e `preload`; ela não é recomendada porque o ganho é mínimo e um subdomínio sem HTTPS para de abrir. Os navegadores também passaram a tentar HTTPS primeiro; o Google anunciou que o Chrome 154, de outubro de 2026, pede permissão antes de abrir site público sem HTTPS. E **mTLS** é quando o cliente também mostra certificado: serve entre serviços e entre a borda e a origem (11.4).

### app-banco

**Comece por:** peça que ele abra a string de conexão do banco de um projeto, sem colar a senha, e leia o fim dela. Tem `sslmode`? O que está escrito?

**A ideia:** o worker no Railway fala com o banco no Supabase pela internet. É a mesma escada de antes, com outros nomes. No `psql` e em tudo que usa a `libpq`, a biblioteca oficial de conexão do Postgres:

| `sslmode` | Cifra? | Confere quem é? | Quem está no meio consegue |
|---|---|---|---|
| `prefer` (padrão) | se der | não | responder "não falo TLS", e a conexão segue aberta |
| `require` | sim | **não** | fingir que é o banco |
| `verify-full` | sim | sim: a CA e o nome | derrubar a conexão, e só |

O degrau do meio é o que engana. `require` parece exigente, e exige cifra. Mas cifrar com um impostor é contar o segredo a ele com todo o cuidado. Se o DNS for envenenado ou houver um proxy na rota, o app conecta no servidor errado, que repassa ao verdadeiro, lê tudo, e nada falha.

**Mostre:** o mesmo nome, `banco.lab`, levando a um impostor com certificado feito em casa. Nos dois bancos, a tabela `origem` diz quem respondeu. Saídas reais, encurtadas; as reticências são usuário e senha.

```
$ psql "host=banco.lab sslmode=require ..." -c "select quem from origem"
impostor                                          ← conectou, sem um aviso

$ psql "host=banco.lab sslmode=verify-full sslrootcert=ca-kit.crt ..." -c "select quem from origem"
SSL error: certificate verify failed              ← recusou antes de mandar usuário e senha
```

O `sslrootcert` é a CA em que você decidiu confiar. No Supabase, baixa-se no painel, nas configurações do banco. Ela é pública e pode ir para o repositório.

Agora o Node, onde mora o erro mais copiado da internet. O driver `pg`, na versão 8, trata `require` como `verify-full`. Ele não conhece a CA do Supabase e falha com `self-signed certificate in certificate chain` ou `unable to verify the first certificate`. A pessoa procura o erro e acha isto:

```js
// ERRADO: o erro some porque a conferência sumiu
new pg.Pool({ connectionString, ssl: { rejectUnauthorized: false } })

// CERTO: a conferência passa porque você disse em quem confiar
new pg.Pool({
  connectionString,                                    // sem sslmode na string
  ssl: { ca: readFileSync('certs/prod-ca-2021.crt', 'utf8') },
})
```

**Onde confunde:** "cifrado" e "autenticado" parecem a mesma palavra. Cifrado é ninguém mais ouvir; autenticado é saber com quem se fala. A frase que desfaz: *cifrado com quem?*

**Se ele travar:** uma ligação com o "seu banco" pedindo a senha. A linha pode ser perfeita, sem ninguém ouvindo. O problema é quem ligou.

**Para ir mais fundo:**
- Cada driver lê a string do seu jeito, então escreva `verify-full` por extenso e teste. O `pg` sem nenhuma opção de SSL conecta em texto claro. O `pg` 8 avisa que, na versão 9, `require` passará a seguir a `libpq`, ou seja, deixará de conferir. O `postgres` (postgres.js) já é assim.
- Um ORM conecta por um driver; descubra qual, e vale a regra dele. O Drizzle, por exemplo, usa o `pg` ou o `postgres`.
- No `pg`, se a string traz `sslmode` ou `sslrootcert`, o objeto `ssl` é descartado: use um ou outro. A forma em string é `?sslmode=verify-full&sslrootcert=certs/prod-ca-2021.crt`.
- O Supabase aceita conexão sem SSL por padrão. Há uma opção para exigir. Ligá-la derruba as conexões diretas sem SSL, e ligar ou desligar derruba todas as do pooler compartilhado: escolha a hora. E ela só obriga a cifrar: conferir é sempre trabalho do cliente.
- O `require` da `libpq` confere a CA se achar um arquivo de raiz (`~/.postgresql/root.crt`), por compatibilidade. A documentação pede que não se conte com isso. `verify-ca` confere a corrente e não o nome.
- No n8n, a armadilha se chama "Ignore SSL Issues (Insecure)"; as versões recentes têm um campo para o certificado da CA.
- O impostor ainda escolhe como pede a senha: a `libpq` aceita, por padrão, qualquer método, inclusive mandá-la em texto.

### ca-local

**Comece por:** na 2.1 o Burp leu tráfego HTTPS porque o navegador de laboratório confia na CA dele. O que aconteceria se essa CA estivesse no navegador do dia a dia?

**A ideia:** confiar numa raiz é aceitar tudo que ela assinar, para qualquer nome, inclusive o do seu internet banking. Não existe "confio só para o `localhost`" quando se instala uma raiz comum. Então o que importa não é o certificado da raiz, que é público; é a **chave** dela. Quem tem a chave fabrica um `google.com` que a sua máquina aceita.

**Mostre:** o `mkcert`, que muita gente usa para ter HTTPS em desenvolvimento.

```
mkcert -install          instala uma raiz nova no sistema e nos navegadores
mkcert localhost         emite um certificado assinado por ela
mkcert -CAROOT           mostra a pasta onde estão:
    rootCA.pem           o certificado: pode circular
    rootCA-key.pem       ← a chave: nunca sai daqui
```

`rootCA-key.pem` não vai para o git, para imagem de Docker, para backup na nuvem nem para o colega. Cada um gera a sua. Se vazou ou não usa mais, `mkcert -uninstall` tira a raiz da lista de confiança, mas não apaga os arquivos. Apague também a pasta que `mkcert -CAROOT` mostra; senão, o próximo `mkcert -install` volta a confiar na mesma chave vazada.

**Onde confunde:** achar que o perigo é a ferramenta. O `mkcert` é bom; o próprio autor avisa que a chave dá poder completo de interceptar a máquina. O descuido é com o arquivo.

**Se ele travar:** volte à tabela de subdomínios: com a chave de uma raiz aceita, o atacante assina qualquer linha dela, e o navegador da vítima não reclama.

**Para ir mais fundo:** é o motivo de a oficina usar o navegador do Burp em vez de instalar a CA dele no sistema. Nos serviços internos vale a mesma ideia ao contrário: em vez de confiar em todas as raízes públicas, o cliente confia só na CA daquele serviço, que é o que `sslrootcert` e `ssl: { ca }` fazem. O Node ignora a raiz que o `mkcert` instalou; para ele, aponte `NODE_EXTRA_CA_CERTS` para o `rootCA.pem` ou, no Node 24, rode com `--use-system-ca`.

## Marcos

`node .claude/scripts/trilha.js milestone 3.2 <id>`:

- `revisao-tls`: ele sabe o que o handshake prova, o que o sigilo futuro compra e o que o TLS não esconde. *Previsão, antes:* no Wi-Fi de um café, alguém grava todo o tráfego HTTPS do painel da Imobiliária Casa Clara; o que essa pessoa consegue saber? Caça quem acha que HTTPS esconde tudo, inclusive para onde se vai.
- `ct-logs`: ele sabe que todo certificado público fica num log aberto, o que isso entrega a quem ataca e o que CAA e monitoramento fazem.
- `https-real`: ele sabe o que HSTS e preload resolvem e onde o TLS termina no stack dele. *Conceito:* o site está atrás do Cloudflare, o navegador mostra o cadeado, e o modo é "Flexible"; o que trafega em claro, e entre quem? Caça quem acha que o cadeado do navegador cobre o caminho até a origem.
- `app-banco`: ele sabe a diferença entre `require` e `verify-full` e corrige a string do próprio sistema. *Aplicação:* o worker no Railway conecta com `sslmode=require` e funciona; o que alguém no meio do caminho consegue, e o que muda com `verify-full`? Caça quem acha que cifrado quer dizer autenticado. (Se ele disser que depende do driver, está certo: peça os dois casos.)
- `ca-local`: ele sabe que instalar uma raiz é dar poder sobre todo o tráfego, e onde guarda (e não guarda) a chave do mkcert.

## Caso real

DigiNotar, 2011. Conte depois do marco `ct-logs`. Uma CA holandesa foi invadida, e dela saiu um certificado falso para o Google. Para os navegadores ele era bom: a DigiNotar estava na lista de raízes, e qualquer CA da lista pode assinar qualquer nome. Foi usado para entrar no meio da conexão de pessoas principalmente no Irã.

Quem percebeu foi o Chrome. Em junho, o Chromium tinha anunciado que a versão 13 traria embutida a lista curta de CAs que podiam responder pelo Gmail, e a DigiNotar não estava nela. A empresa já sabia: tinha achado e revogado parte dos certificados falsos seis semanas antes, sem avisar a Mozilla. Depois confirmou mais de 200, para mais de 20 domínios, e parte da emissão nem tinha registro, então ninguém sabia quantos existiam. Os navegadores deixaram de confiar em todas as CAs dela.

Pergunte que peça do marco teria mudado a história. A resposta é o registro público: com ele, o certificado falso aparece para o dono do domínio sem depender de a CA contar. A corrente de confiança é tão boa quanto a pior CA da lista; CT torna a emissão visível. O CAA não teria bastado: quem o confere é a própria CA, e uma CA invadida pode ignorá-lo.

## Laboratório

Na oficina, só contra o que é dele, uns 30 minutos. Os comandos `./kit` rodam em `~/oficina/kit`. Sem domínio próprio, faça só os passos 3 e 4.

1. **TLS do próprio domínio:** `./kit m3 testssl <seu-dominio>` (sem o kit, `docker run --rm -it ghcr.io/testssl/testssl.sh:3.2 <seu-dominio>`). Leva alguns minutos. *Esperado numa plataforma moderna:* SSL e TLS 1.0 e 1.1 não oferecidos, TLS 1.2 e 1.3 oferecidos, `X25519MLKEM768` na lista de KEMs e a linha do HSTS com o prazo. *Se sair diferente:* anote; protocolo velho ou HSTS ausente é um achado. *Se não conectar:* confira se passou só o nome, sem caminho. O testssl lista o que o site oferece; para ver o que o seu navegador negociou, abra o DevTools, aba Security (em algumas versões, "Privacy and security").
2. **CT:** abra `https://crt.sh/?q=%25.<seu-dominio>` e marque cada nome com "deveria existir" ou "esqueci". *Esperado:* ao menos o domínio principal. *Se der erro ou demorar:* é fila do serviço; tente de novo. *Se a lista vier só com `*.`:* o certificado é curinga, e os nomes não aparecem.
3. **O impostor:** `./kit m3 tls` sobe dois bancos, um verdadeiro, com certificado da CA do kit, e um impostor. O comando `psql` do kit já preenche usuário, senha e banco (estão em `~/oficina/m3/tls.env`), já acha o `ca-kit.crt` e faz sozinho a consulta `select quem from origem`. Rode as duas linhas abaixo, depois `./kit m3 tls trocar`, e rode de novo. Antes da segunda rodada, ele prevê as duas respostas.

   ```
   ./kit m3 tls psql "host=banco.lab sslmode=require"
   ./kit m3 tls psql "host=banco.lab sslmode=verify-full sslrootcert=ca-kit.crt"
   ```

   *Esperado:* na primeira rodada as duas dizem `CONECTOU. Quem respondeu: real`. Depois da troca, `require` responde `impostor`, e `verify-full` diz `NÃO CONECTOU`, com `certificate verify failed`. *Se o `verify-full` falhar já na primeira:* confira o `sslrootcert`; se ainda falhar, `./kit m3 tls destrocar`.
4. **A string de produção dele,** sem a senha: `verify-full` com a CA do provedor e, no Node, sem `rejectUnauthorized: false`. Teste a conexão. *Se der erro de certificado:* o caminho ou o arquivo da CA está errado; não desligue a conferência para "ver se passa".

Ele traz: dois achados do testssl explicados, a lista do CT marcada, as quatro respostas do passo 3 e a string corrigida. Passa se ele explica os achados, aponta o que não deveria existir no CT, mostra o `require` conectando no impostor e o `verify-full` recusando, e cola a string de produção corrigida. `./kit m3 conferir 3.2` confere o passo 3 de fora. Sem o kit, as saídas do marco `app-banco` mostram o mesmo.

## Para fixar

No fim, ele deveria conseguir dizer, sem olhar:

- HTTPS esconde o que eu digo, não com quem eu falo; e não diz se o outro lado é honesto.
- Todo nome com certificado público está numa lista aberta; proteção é login, não nome difícil.
- O cadeado fala só do trecho até a borda; o resto eu configuro.
- `require` cifra com qualquer um; `verify-full` cifra com quem eu disse. Nunca `rejectUnauthorized: false`.
- No meu sistema, o app fala com o banco com `sslmode` ___ e a CA está em ___.

Onde isso entra: em toda conexão de saída, seja banco, worker, n8n ou API de parceiro, ele pergunta "cifrado com quem?".

Próxima: 3.3, Senhas: guardar e quebrar. Gancho: a conexão agora é de quem diz ser; amanhã ele guarda o segredo do usuário e quebra, com as próprias mãos, o jeito errado de guardar.
