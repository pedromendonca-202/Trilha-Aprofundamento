# Referências, aula 3.2

Formato dos itens: bullet de três linhas, título, link, por que vale. É esse formato
que o `REFERENCIAS.md` da raiz lê. A prosa fora dos bullets é instrução para você,
o tutor, e não chega ao aluno.

A dona do mecanismo do TLS é a Infraestrutura 2.5; aqui as fontes do handshake são só para a revisão curta. O que é desta aula é o ângulo de quem ataca e o trecho do app ao banco, e é aí que as citadas se concentram. Quase tudo em inglês; os quadrinhos das sugeridas estão em português.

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

- **Vercel, *Encryption and TLS*** — vercel.com, documentação · ~5 min de leitura
  https://vercel.com/docs/cdn-security/encryption
  O que a plataforma faz sozinha: redirecionamento 308 que não se desliga, grupo híbrido, ECH, o HSTS de cada tipo de domínio e o certificado curinga de `*.vercel.app`.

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

- **MDN, *Certificate Transparency*** — developer.mozilla.org · ~4 min de leitura
  https://developer.mozilla.org/en-US/docs/Web/Security/Defenses/Certificate_Transparency
  Quais navegadores recusam certificado público fora dos logs: Chrome, Safari e, desde a versão 135, o Firefox.

- **Vercel, *Troubleshooting domains*, seção "Missing CAA records"** — vercel.com, documentação · ~2 min a seção
  https://vercel.com/docs/domains/troubleshooting
  As três CAs que o CAA precisa autorizar para a Vercel renovar sem susto: Let's Encrypt, Google Trust Services e ZeroSSL.

O crt.sh às vezes demora ou devolve erro em horário de pico; não é o domínio dele, é a fila do serviço. Tente de novo antes de concluir que não há certificados.

**marco `https-real`**

- **MDN, *Strict-Transport-Security header*** — developer.mozilla.org · ~6 min de leitura
  https://developer.mozilla.org/en-US/docs/Web/HTTP/Reference/Headers/Strict-Transport-Security
  As diretivas do HSTS e o problema do primeiro acesso que o preload resolve.

- **hstspreload.org, *HSTS Preload List Submission*** — Chromium · ~4 min de leitura
  https://hstspreload.org/
  As exigências para entrar na lista (max-age de pelo menos um ano, `includeSubDomains`, `preload`), o aviso de que sair leva meses e a frase dos mantenedores: HSTS é recomendado, preload não.

- **Google Security Blog, *HTTPS by default*** — Google, out/2025 · ~5 min de leitura
  https://security.googleblog.com/2025/10/https-by-default.html
  O anúncio de que o Chrome 154, de outubro de 2026, pede permissão antes do primeiro acesso a um site público sem HTTPS.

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
  Como o `pg` 8 do Node traduz `sslmode` (`require` vira validação completa) e a opção `uselibpqcompat` para a semântica da libpq, que será o padrão na versão 9.

- **node-postgres, *SSL*** — node-postgres.com, documentação · ~3 min de leitura
  https://node-postgres.com/features/ssl
  O exemplo com `ca` e o aviso de que o objeto `ssl` é descartado quando a string traz `sslmode`.

- **Postgres.js, README, seção "SSL"** — GitHub, porsager/postgres · ~2 min a seção
  https://github.com/porsager/postgres#ssl
  O outro driver comum do Node, em que `require` cifra sem conferir; a própria seção avisa que `rejectUnauthorized: false` deixa a porta aberta para quem está no meio.

- **n8n, *Postgres credentials*** — docs.n8n.io · ~3 min de leitura
  https://docs.n8n.io/integrations/builtin/credentials/postgres/
  As opções de SSL da credencial, o campo da CA (desde a 2.47.0) e o "Ignore SSL Issues (Insecure)", que desliga a conferência.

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

- **Mozilla Security Blog, *DigiNotar Removal Follow Up*** — Mozilla, 02/09/2011 · ~4 min de leitura
  https://blog.mozilla.org/security/2011/09/02/diginotar-removal-follow-up/
  Por que a remoção foi total: a CA sabia havia seis semanas e não avisou, foram mais de 200 certificados para mais de 20 domínios, e parte sem registro.

## Sugeridas

**marco `revisao-tls`**

- **DNSimple, *Como HTTPS funciona*** — história em quadrinhos, em português · ~15 min de leitura
  https://dnsimple.com/comics/how-https-works/pt-br/
  Chaves, handshake e autoridade certificadora contados por um gato, um navegador e um computador; a melhor porta de entrada para quem nunca viu o assunto.

- **kubucation, *How does HTTPS work? What's a CA? What's a self-signed Certificate?*** — YouTube, abr/2018 · 11:02
  https://www.youtube.com/watch?v=T4Df5_cojAs&hl=en&persist_hl=1
  Do zero e sem matemática: cifra, assinatura, quem é a CA e por que um certificado autoassinado cifra mas não prova nada.

- **Hussein Nasser, *Transport Layer Security, TLS 1.2 and 1.3 (Explained by Example)*** — YouTube, jun/2019 · 24:20
  https://www.youtube.com/watch?v=AlE5X1NlHgg&hl=en&persist_hl=1
  A diferença entre o handshake de duas idas e voltas do 1.2 e o de uma do 1.3, desenhada; para quem não fez a Infraestrutura 2.5.

Os quadrinhos e o kubucation são para quem está vendo TLS pela primeira vez; um dos dois, antes de seguir para o `ct-logs`, se a revisão não fechou. O do Hussein, só a quem não fez a 2.5, e para depois da aula: são 24 minutos.

No fechamento, para quem quiser um longo só:

- **Stanford CS253 Web Security, aula 11 "Transport Layer Security"** — YouTube, Feross Aboukhadijeh, out/2019 · 1:35:40
  https://www.youtube.com/watch?v=S8-rnPHjyxs&hl=en&persist_hl=1
  TLS pelo lado da web: certificados, CAs que erraram, HSTS e preload, o ataque de rebaixamento; a versão longa desta aula.
