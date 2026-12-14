# Referências, aula 11.5

Formato dos itens: bullet de três linhas, título, link, por que vale. É esse formato
que o `REFERENCIAS.md` da raiz lê. A prosa fora dos bullets é instrução para você,
o tutor, e não chega ao aluno.

Todas as URLs foram conferidas em 14/12/2026. Quase todo tutorial de DMARC na internet ainda ensina a RFC 7489: se o aluno trouxer um `pct=`, mostre o apêndice A.6 da RFC 9989. O crt.sh cai, demora ou responde 429 (pedidos demais) com frequência; se não responder, siga com a lista que ele tem no painel de DNS e volte depois. A página do Gmail responde 404 ao pedido `HEAD` (o `curl -I`) e 200 ao `GET`: abre normalmente no navegador.

## Citadas

Link solto no parágrafo em que o assunto aparece. Sem convite, sem cerimônia, sem parar a aula.

**marco `dominio-raiz`**

- **Let's Encrypt, *Certification Authority Authorization (CAA)*** — letsencrypt.org · ~5 min de leitura
  https://letsencrypt.org/docs/caa/
  O que escrever no registro, como a CA procura subindo pelo nome e os erros que fazem a renovação falhar.

- **Vercel, *Troubleshooting domains*, seção "Missing CAA records"** — Vercel Docs · ~2 min (a seção)
  https://vercel.com/docs/domains/troubleshooting
  As três autoridades que a Vercel usa e a linha exata de CAA para cada uma. Confira a lista antes de publicar: ela muda.

- **RFC 8659, *DNS Certification Authority Authorization (CAA) Resource Record*** — IETF, nov/2019 · consulta; a seção 3 em 3 min
  https://www.rfc-editor.org/rfc/rfc8659.html
  A regra de subir até o domínio de cima, na fonte.

- **crt.sh, *Certificate Search*** — crt.sh · ferramenta
  https://crt.sh/
  A busca nos logs de CT já usada na 3.2; aqui ela lista os subdomínios do laboratório.

**marco `registro-pendurado`**

- **OWASP, *Subdomain Takeover Prevention Cheat Sheet*** — OWASP Cheat Sheet Series · ~8 min de leitura
  https://cheatsheetseries.owasp.org/cheatsheets/Subdomain_Takeover_Prevention_Cheat_Sheet.html
  A ordem de ligar e desligar recurso e registro, e o inventário que torna a conferência possível.

- **MDN, *Subdomain takeover*** — MDN Web Docs · ~5 min de leitura
  https://developer.mozilla.org/en-US/docs/Web/Security/Attacks/Subdomain_takeover
  O que o atacante ganha além da página: cookies do domínio, XSS e CSP contornada. Com a comparação da tomada, boa para explicar ao cliente.

- **OWASP, *Test for Subdomain Takeover* (WSTG-CONF-10)** — Web Security Testing Guide v4.2 · ~6 min de leitura
  https://wstg.owasp.org/v4.2/4-Web_Application_Security_Testing/02-Configuration_and_Deployment_Management_Testing/10-Test_for_Subdomain_Takeover
  O teste no formato que a 12.1 vai usar, com a variante do `NS` pendurado. A parte de reivindicar o recurso não se faz nesta aula.

- **EdOverflow/can-i-take-over-xyz** — GitHub · consulta
  https://github.com/EdOverflow/can-i-take-over-xyz
  A lista por serviço, com o próprio aviso de que não garante exatidão. Vários estão como "edge case", inclusive Vercel, Netlify e GitHub Pages: motivo a mais para não contar com a plataforma.

- **GitHub, *Verifying your custom domain for GitHub Pages*** — GitHub Docs · ~3 min de leitura
  https://docs.github.com/en/pages/configuring-a-custom-domain-for-your-github-pages-site/verifying-your-custom-domain-for-github-pages
  O TXT de verificação que impede outra conta de publicar no seu nome: exemplo da defesa do lado da plataforma.

**marco `spf-dkim-dmarc`**

- **RFC 7208, *Sender Policy Framework (SPF)*, seção 4.6.4** — IETF, abr/2014 · 3 min (a seção)
  https://www.rfc-editor.org/rfc/rfc7208.html
  O teto de 10 termos com consulta e o `permerror` quando passa.

- **RFC 6376, *DomainKeys Identified Mail (DKIM) Signatures*** — IETF, set/2011 · consulta; ~5 min na introdução e no `d=`/`s=`
  https://www.rfc-editor.org/rfc/rfc6376.html
  O que a assinatura cobre e para que serve o seletor. Para conferir, não para ler inteira.

- **RFC 9989, *Domain-Based Message Authentication, Reporting, and Conformance (DMARC)*** — IETF, mai/2026 · ~10 min nas seções 4.4, 4.7, 7.4 e no apêndice A.6
  https://www.rfc-editor.org/rfc/rfc9989.html
  O padrão atual: alinhamento, as marcas `p`, `np` e `t`, por que `pct` saiu, e a seção 7.4, sobre `p=reject`: nunca só com SPF, e a ressalva para domínio de gente que escreve em listas de discussão, com o mês em cada degrau.

- **RFC 8461, *SMTP MTA Strict Transport Security (MTA-STS)*** — IETF, set/2018 · consulta; 2 min no resumo e na introdução
  https://www.rfc-editor.org/rfc/rfc8461.html
  O extra que pede TLS conferido a quem entrega email para você. Só para quem perguntar.

- **BIMI Group** — bimigroup.org · consulta
  https://bimigroup.org/
  O outro extra: o logotipo na caixa de entrada. Só depois do DMARC em `quarantine` ou `reject`.

**marco `ate-reject`**

- **RFC 9990, *DMARC Aggregate Reporting*** — IETF, mai/2026 · consulta
  https://www.rfc-editor.org/rfc/rfc9990.html
  O formato do relatório que chega no `rua`, para quem quiser ler o XML à mão uma vez.

- **domainaware/parsedmarc** — GitHub, licença Apache-2.0 · ~4 min no README
  https://github.com/domainaware/parsedmarc
  O leitor aberto que transforma os XML em tabela: é onde os três grupos aparecem.

- **Google, *Email sender guidelines*** — Gmail Help · ~8 min de leitura
  https://support.google.com/a/answer/81126
  As exigências de quem manda mais de 5 mil mensagens por dia, desde 01/02/2024. Repare que a política pode ser `none`.

**marco `email-do-app`**

- **Nodemailer, *Message configuration*** — nodemailer.com · ~4 min de leitura
  https://nodemailer.com/message
  Os campos `from`, `replyTo` e `subject` como valores separados: é usar isso, e não concatenar texto, que fecha a injeção de cabeçalho.

- **GitLab, *Postmortem of database outage of January 31*** — GitLab Blog, 10/02/2017 · ~2 min no trecho sobre os emails
  https://about.gitlab.com/blog/postmortem-of-database-outage-of-january-31/
  "Why were the Emails rejected?": os avisos do backup barrados pelo DMARC. O caso inteiro é da 13.3.

**Caso real**

- **Nati Tal e Oleg Zaytsev (Guardio Labs), *"SubdoMailing": Thousands of Hijacked Major-Brand Subdomains Found Bombarding Users With Millions of Malicious Emails*** — guard.io, 26/02/2024 · ~15 min de leitura
  https://guard.io/labs/subdomailing-thousands-of-hijacked-major-brand-subdomains-found-bombarding-users-with-millions
  A investigação inteira, com as consultas DNS na tela: o CNAME da MSN e o SPF da Swatch. Vale refazer o raciocínio, nunca a reivindicação.

**Laboratório**

- **domainaware/checkdmarc** — GitHub, licença Apache-2.0 · ~4 min no README
  https://github.com/domainaware/checkdmarc
  Confere SPF (com a contagem de consultas) e DMARC, já com as regras da RFC 9989. Não confere DKIM, porque o seletor não se descobre de fora.

## Sugeridas

Regra do relógio: curto (até uns cinco minutos) pode pausar a aula colado ao marco; longo, um só, no fechamento.

**marco `registro-pendurado`**

- **NetworkChuck, *subdomain takeover (stealing websites)*** — YouTube, 14/11/2022 · trecho de 2 min 15 s, de 0:18 a 2:33
  https://www.youtube.com/watch?v=GH6O3oBZLK8&t=18&hl=en&persist_hl=1
  A ideia e o perigo em dois capítulos curtos. Corte em 2:33, onde começa o patrocínio; a demonstração que vem depois não se repete contra domínio alheio.

**marco `spf-dkim-dmarc`**

- **Learn and Test DMARC** — learndmarc.com · ~5 min, interativo, gratuito
  https://www.learndmarc.com/
  O melhor começo para quem nunca viu isso: ele manda um email para o endereço que a página mostra e assiste à conversa entre os servidores, com SPF, DKIM e DMARC conferidos um a um. Também aceita o cabeçalho colado. Use um email de teste, sem dado de cliente.

- **Jason Rebholz, *What is SPF, DKIM, DMARC, and BIMI*** — YouTube, canal Teach Me Cyber, 17/02/2024 · trecho de 3 min 31 s, de 0:30 a 4:01
  https://www.youtube.com/watch?v=IXF3YucGy7M&t=30&hl=en&persist_hl=1
  Os três registros, um capítulo para cada. É anterior à RFC 9989: se falar em porcentagem, é a marca que saiu.

**fechamento**

- **Solyd Offensive Security, *Subdomain Takeover: Tomando Controle de Subdomínios*** — YouTube, em português, 09/09/2022 · 10 min 41 s
  https://www.youtube.com/watch?v=md6gWVICglo&hl=en&persist_hl=1
  O mesmo ataque demonstrado em ambiente do próprio instrutor, do registro órfão à página no ar. Assista pelo lado de quem vai limpar a zona depois.
