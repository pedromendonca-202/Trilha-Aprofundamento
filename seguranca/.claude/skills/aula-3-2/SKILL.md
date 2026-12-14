---
name: aula-3-2
description: Aula 3.2, TLS, certificados e PKI pelo lado de quem ataca: o que o TLS esconde e o que vaza, o que os logs de Certificate Transparency revelam, HSTS e o trecho até a origem, sslmode verify-full do app ao banco e o que é confiar numa CA. Carregue apenas quando o estado indicar esta aula.
user-invocable: false
---

# Aula 3.2: TLS, certificados e PKI

**Goal:** o aluno sabe o que o TLS garante e o que vaza, lê a PKI como um atacante (Certificate Transparency, CAA), sabe o que a Vercel ou o Cloudflare fazem por ele e o que não fazem, audita o TLS do próprio domínio e exige validação de certificado também no trecho que ninguém olha: do app ao banco.

Contexto para discorrer, do seu jeito: revisão curta primeiro (a dona do mecanismo é a Infraestrutura 2.5; se ele fez, pule para o atacante). No TLS 1.3 (RFC 9846, jul/2026, que torna a 8446 obsoleta) o cliente manda logo a sua parte de uma troca de chaves efêmera (X25519, ou o híbrido X25519MLKEM768 da 3.1), o servidor responde com a dele, o certificado e uma assinatura sobre a conversa inteira, que prova que ele tem a chave privada daquele certificado: uma ida e volta. Chave efêmera dá sigilo futuro: roubar a chave do servidor amanhã não abre o tráfego gravado hoje. O certificado liga um nome a uma chave pública e vale porque uma cadeia de assinaturas (folha, intermediária, raiz) chega a uma raiz que o cliente já confia; o cliente confere a cadeia, a validade e se o nome bate. Quem emite e renova sozinho é o ACME: um programa no servidor (ou a Vercel por ele) prova à CA que controla o domínio, publicando um arquivo no site ou um registro DNS, e recebe o certificado; logo, quem controla o DNS dele consegue certificado válido no nome dele. Lido por quem ataca: o TLS protege conteúdo, caminho, query, cabeçalhos e cookies; não esconde o IP de destino, o nome do site no SNI (salvo onde os dois lados usam ECH), o tamanho e o ritmo das mensagens, nem a consulta DNS sem DoH. E não diz nada sobre o servidor ser honesto nem protege o dado em repouso. A PKI é pública por desenho: desde que o Chrome passou a exigir, todo certificado de CA pública vai para logs de Certificate Transparency, append-only, e o crt.sh busca neles. Quem ataca começa por ali: `staging`, `admin`, `preview`, `n8n`, `metabase` aparecem antes de qualquer varredura (a 12.1 usa isso). O registro DNS CAA diz quais CAs podem emitir para o domínio; monitorar o CT avisa de emissão que ele não pediu. HTTPS no mundo real: o primeiro acesso por `http://` pode ser interceptado e rebaixado; HSTS manda o navegador nunca mais tentar HTTP naquele domínio, e a lista de preload resolve até o primeiro acesso, com exigências (max-age de pelo menos um ano, `includeSubDomains`, `preload`) e saída lenta. Redirecionar HTTP para HTTPS só faz sentido para navegador; API deve recusar HTTP, porque o token já foi em claro na primeira requisição. Na Vercel e no Cloudflare o TLS termina na borda, que lê tudo em claro; o que importa é o trecho borda→origem: no Cloudflare, "Flexible" vai em HTTP puro, "Full" cifra sem validar, "Full (strict)" valida. É a mesma escada do Postgres, e é aí que o público erra. No `libpq`, `sslmode=prefer` é o padrão e cai para texto claro se alguém no caminho recusar TLS; `require` cifra mas aceita qualquer certificado, então quem se põe no meio (DNS envenenado, proxy na rota) recebe a conexão; `verify-full` confere a cadeia contra a CA dada em `sslrootcert` e o nome do host. O Supabase aceita conexão sem SSL por padrão, deixa forçar SSL e indica `verify-full` com a CA baixada do painel. Cada driver interpreta a string do seu jeito: no `pg` do Node, hoje, `sslmode=require` já valida como `verify-full`, a CA do Supabase não está no repositório do Node, dá erro, e a "solução" que circula é `ssl: { rejectUnauthorized: false }`, que desliga a validação; o certo é passar a CA (`ssl: { ca }` ou `sslrootcert`). Vale para todo cliente de banco: ORM, worker no Railway, nó Postgres do n8n. mTLS é o cliente também mostrar certificado; serve entre serviços e entre a borda e a origem. Por fim, confiar numa raiz é confiar em tudo que ela assina: o mkcert instala uma CA local, e quem pegar a chave dela intercepta todo HTTPS da máquina; é o mesmo motivo de a oficina usar o navegador do Burp em vez de instalar a CA dele no sistema.

Sala e oficina. A 3.1 já foi dada (troca de chaves, assinatura, híbrido): referencie. Fica para depois: cabeçalhos de segurança além do HSTS (2.5 já viu a CSP), reconhecimento por CT (12.1), domínio, DNS e CAA na prática (11.5), borda e caminho até a origem (11.4).

## Antes de começar

Pergunte se ele fez a Infraestrutura 2.5. Se fez, a revisão vira três perguntas rápidas; se não, são dez minutos. Pergunte também se ele tem um domínio próprio publicado: o laboratório precisa de um, e ele só audita o que é dele. Sem domínio próprio, ele faz só os passos 3 e 4; domínio de cliente só com autorização por escrito (a 1.4).

## Marcos

`node .claude/scripts/trilha.js milestone 3.2 <id>`:

- `revisao-tls`: ele sabe o que o handshake prova, o que o sigilo futuro compra e o que o TLS não esconde. *Previsão, antes:* no Wi-Fi de um café, alguém grava todo o tráfego HTTPS do painel da Imobiliária Casa Clara; o que essa pessoa consegue saber? Caça quem acha que HTTPS esconde tudo, inclusive para onde se vai.
- `ct-logs`: ele sabe que todo certificado público fica num log aberto, o que isso entrega a quem ataca e o que CAA e monitoramento fazem.
- `https-real`: ele sabe o que HSTS e preload resolvem e onde o TLS termina no stack dele. *Conceito:* o site está atrás do Cloudflare, o navegador mostra o cadeado, e o modo é "Flexible"; o que trafega em claro, e entre quem? Caça quem acha que o cadeado do navegador cobre o caminho até a origem.
- `app-banco`: ele sabe a diferença entre `require` e `verify-full` e corrige a string do próprio sistema. *Aplicação:* o worker no Railway conecta com `sslmode=require` e funciona; o que alguém no meio do caminho consegue, e o que muda com `verify-full`? Caça quem acha que cifrado quer dizer autenticado.
- `ca-local`: ele sabe que instalar uma raiz é dar poder sobre todo o tráfego, e onde guarda (e não guarda) a chave do mkcert.

## Caso real

DigiNotar, 2011: uma CA holandesa invadida emitiu um certificado falso para domínios do Google, usado contra pessoas principalmente no Irã. O Chrome detectou: desde a versão 13 ele trazia embutida a lista curta de CAs que podiam responder pelo Gmail, e a DigiNotar não estava nela. Depois disso os navegadores pararam de confiar em todas as CAs da DigiNotar. Lição: qualquer CA confiável pode emitir para qualquer nome, e o que muda isso é transparência (CT), CAA e detecção. Fontes no `referencias.md`.

## Laboratório

Na oficina (`../oficina-seguranca`), só contra o que é dele:

1. TLS do próprio domínio: `docker run --rm -it ghcr.io/testssl/testssl.sh <seu-dominio>` (imagem fixada pelo kit). Ele marca protocolos oferecidos, grupos de troca de chaves e o HSTS. O testssl.sh, da versão 3.2 em diante, testa os grupos híbridos com ML-KEM; para ver o que o navegador negocia, a aba Security do DevTools do navegador de laboratório mostra o grupo.
2. CT: `https://crt.sh/?q=%25.<seu-dominio>` e a lista de subdomínios, cada um marcado como "deveria existir" ou "esqueci".
3. Banco: `./kit m3 tls` sobe um Postgres com certificado de uma CA do kit e um impostor com certificado próprio; `./kit m3 tls trocar` faz o nome `banco.lab` apontar para o impostor. Antes e depois de trocar, ele roda `psql "host=banco.lab sslmode=require ..."` e `psql "host=banco.lab sslmode=verify-full sslrootcert=ca-kit.crt ..."` e mostra quem respondeu (`select quem from origem`).
4. A string de produção dele (sem senha) com `verify-full` e a CA do provedor; no Node, sem `rejectUnauthorized: false`.

Passa se ele explica dois achados do testssl, lista o que o CT revelou dizendo o que não deveria existir, mostra o `require` conectando no impostor e o `verify-full` recusando, e cola a string de produção corrigida.

Próxima: 3.3, Senhas: guardar e quebrar. Gancho: a conexão agora é de quem diz ser; amanhã ele guarda o segredo do usuário e quebra, com as próprias mãos, o jeito errado de guardar.
