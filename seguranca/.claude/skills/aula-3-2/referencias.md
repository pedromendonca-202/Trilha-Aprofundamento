# Referências, aula 3.2

Formato dos itens: bullet de três linhas, título, link, por que vale. É esse formato
que o `REFERENCIAS.md` da raiz lê. A prosa fora dos bullets é instrução para você,
o tutor, e não chega ao aluno.

A dona do mecanismo do TLS é a Infraestrutura 2.5; aqui as fontes do handshake são só para a revisão curta. O que é desta aula é o ângulo de quem ataca e o trecho do app ao banco, e é aí que as citadas se concentram. Tudo em inglês.

## Citadas

Link solto no parágrafo em que o assunto aparece. Sem convite, sem parar a aula.

**marco `revisao-tls`**

- **IETF, RFC 9846, *The Transport Layer Security (TLS) Protocol Version 1.3*** — rfc-editor.org, jul/2026 · referência, não leitura
  https://www.rfc-editor.org/rfc/rfc9846.html
  A especificação atual do TLS 1.3, que torna a RFC 8446 obsoleta; cite para a data e o nome, não mande ler.

- **Michael Driscoll, *The Illustrated TLS 1.3 Connection*** — tls13.xargs.org · ~20 min de leitura
  https://tls13.xargs.org/
  Cada byte de uma conexão real explicado: ClientHello com a chave efêmera, certificado, a assinatura sobre a conversa, Finished.

- **Berkeley CS161, *Transport Layer Security (TLS)*** — textbook.cs161.org, livro aberto · ~20 min de leitura
  https://textbook.cs161.org/network/tls.html
  O handshake montado com as primitivas da 3.1 e a discussão do que o TLS protege e do que fica de fora.

- **Let's Encrypt, *How It Works*** — letsencrypt.org · ~5 min de leitura
  https://letsencrypt.org/how-it-works/
  O ACME passo a passo: como o programa do servidor prova à CA que controla o domínio, por arquivo no site ou registro DNS, e recebe o certificado sem ninguém no meio.

**marco `ct-logs`**

- **Projeto Certificate Transparency, *Certificate Transparency*** — certificate.transparency.dev · ~5 min de leitura
  https://certificate.transparency.dev/
  O que são os logs, quem escreve neles e por que todo certificado público acaba registrado.

- **crt.sh, busca nos logs de CT** — Sectigo, ferramenta web
  https://crt.sh/
  A busca que o laboratório usa: `%.seudominio.com.br` lista todo nome que já teve certificado público.

- **Let's Encrypt, *Certificate Authority Authorization (CAA)*** — letsencrypt.org · ~4 min de leitura
  https://letsencrypt.org/docs/caa/
  O registro DNS que limita quem pode emitir certificado para o domínio, com exemplos prontos.

O crt.sh às vezes demora ou devolve erro em horário de pico; não é o domínio dele, é a fila do serviço. Tente de novo antes de concluir que não há certificados.

**marco `https-real`**

- **MDN, *Strict-Transport-Security header*** — developer.mozilla.org · ~6 min de leitura
  https://developer.mozilla.org/en-US/docs/Web/HTTP/Reference/Headers/Strict-Transport-Security
  As diretivas do HSTS e o problema do primeiro acesso que o preload resolve.

- **hstspreload.org, *HSTS Preload List Submission*** — Chromium · ~4 min de leitura
  https://hstspreload.org/
  As exigências para entrar na lista (max-age de pelo menos um ano, `includeSubDomains`, `preload`) e o aviso de que sair é lento.

- **Cloudflare, *Encryption modes*** — developers.cloudflare.com · ~5 min de leitura
  https://developers.cloudflare.com/ssl/origin-configuration/ssl-modes/
  Os modos do trecho borda→origem lado a lado; a página de "Flexible" diz que esse trecho vai em HTTP, e a de "Full" que qualquer certificado serve.

Se o aluno usa só a Vercel, diga que o trecho borda→função é da plataforma, e que o trecho dele é o de saída (função→banco, função→APIs). Se usa Cloudflare na frente de uma VPS ou do Railway, a escada dos modos é exatamente a do `sslmode`.

**marco `app-banco`**

- **PostgreSQL, *SSL Support*, seção "Protection Provided in Different Modes"** — postgresql.org, documentação atual · ~8 min de leitura (a seção)
  https://www.postgresql.org/docs/current/libpq-ssl.html#LIBPQ-SSL-SSLMODE-STATEMENTS
  A tabela que a aula usa: o que cada `sslmode` protege contra escuta e contra quem se põe no meio, e por que `prefer` é o padrão errado.

- **Supabase, *Postgres SSL Enforcement*** — supabase.com, atualizada em dez/2026 · ~4 min de leitura
  https://supabase.com/docs/guides/platform/ssl-enforcement
  O Supabase aceita conexão sem SSL por padrão, deixa forçar, e recomenda `verify-full` com a CA baixada nas configurações do banco.

- **node-postgres, `pg-connection-string`** — GitHub, brianc/node-postgres · ~5 min de leitura (a seção de SSL)
  https://github.com/brianc/node-postgres/tree/master/packages/pg-connection-string
  Como o `pg` do Node traduz `sslmode` hoje (`require` vira validação completa) e a opção `uselibpqcompat` para a semântica do libpq.

O detalhe do `pg` é o que mais pega o público: a validação estrita dá erro com a CA do Supabase, e a correção que aparece em fórum desliga a validação. Mostre o caminho certo (`ssl: { ca }` ou `sslrootcert`) e avise do que a documentação do node-postgres diz: com `connectionString`, o objeto `ssl` é sobrescrito quando a string traz `sslmode` ou `sslrootcert`, então é um ou outro. Comportamento de driver muda entre versões maiores; confira a versão que ele usa.

**marco `ca-local`**

- **Filippo Valsorda, mkcert** — GitHub, FiloSottile/mkcert · ~5 min o README
  https://github.com/FiloSottile/mkcert
  A CA local para HTTPS em desenvolvimento, com o aviso do próprio autor de que o `rootCA-key.pem` dá poder de interceptar qualquer requisição da máquina.

- **testssl.sh** — GitHub, testssl/testssl.sh · ~5 min o README
  https://github.com/testssl/testssl.sh
  A ferramenta do laboratório, com o comando oficial em contêiner (`ghcr.io/testssl/testssl.sh`).

**caso real**

- **Google Security Blog, *An update on attempted man-in-the-middle attacks*** — Google, 29/08/2011 · ~3 min de leitura
  https://security.googleblog.com/2011/08/update-on-attempted-man-in-middle.html
  O relato do certificado falso emitido pela DigiNotar, usado principalmente contra pessoas no Irã, detectado pelo Chrome, e a decisão de rejeitar todas as CAs da DigiNotar.

- **Chromium Blog, *New Chromium security features, June 2011*** — Chromium, jun/2011 · ~5 min de leitura
  https://blog.chromium.org/2011/06/new-chromium-security-features-june.html
  Dois meses antes do caso: a seção sobre o Chromium 13 anuncia que só um grupo pequeno de CAs podia responder pelo Gmail, a trava que pegou o certificado falso.

## Sugeridas

**marco `revisao-tls`**

- **Hussein Nasser, *Transport Layer Security, TLS 1.2 and 1.3 (Explained by Example)*** — YouTube, jun/2019 · 24:20
  https://www.youtube.com/watch?v=AlE5X1NlHgg&hl=en&persist_hl=1
  A diferença entre o handshake de duas idas e voltas do 1.2 e o de uma do 1.3, desenhada; para quem não fez a Infraestrutura 2.5.

Ofereça só a quem não fez a 2.5, e para depois da aula: são 24 minutos.

No fechamento, para quem quiser um longo só:

- **Stanford CS253 Web Security, aula 11 "Transport Layer Security"** — YouTube, Feross Aboukhadijeh, out/2019 · 1:35:40
  https://www.youtube.com/watch?v=S8-rnPHjyxs&hl=en&persist_hl=1
  TLS pelo lado da web: certificados, CAs que erraram, HSTS e preload, o ataque de rebaixamento; a versão longa desta aula.
