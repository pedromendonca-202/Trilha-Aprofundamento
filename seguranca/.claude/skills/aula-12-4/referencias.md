# Referências, aula 12.4

Formato dos itens: bullet de três linhas, título, link, por que vale. É esse formato
que o `REFERENCIAS.md` da raiz lê. A prosa fora dos bullets é instrução para você,
o tutor, e não chega ao aluno.

Tudo em inglês. URLs abertas em 14/12/2026. O tamanho do KEV e o EPSS de um CVE mudam todo dia: os números da aula são de 11 e 13/12/2026, e vale consultar de novo ao vivo com ele. As notas CVSS do exemplo foram calculadas com a implementação de referência do FIRST; para qualquer outro vetor, use a calculadora, nunca a memória.

## Citadas

Link solto no parágrafo em que o assunto aparece. Sem convite, sem cerimônia, sem parar a aula.

**marco `estrutura`**

- **OWASP WSTG v4.2, *Reporting*** — wstg.owasp.org · ~5 min de leitura
  https://wstg.owasp.org/v4.2/5-Reporting/
  A estrutura sugerida, com o que vai no sumário do executivo e no achado do técnico, e o lembrete de cifrar o relatório.

- **Securitum, *Security report: eventory.cc*** — no repositório public-pentesting-reports, 2019, reteste em jan/2020 · 25 páginas; ~4 min nas pp. 4 e 12
  https://github.com/juliocesarfort/public-pentesting-reports/blob/master/Securitum/enventory-sample-pentest-report.pdf
  O modelo do caso real: sumário de uma página e o achado do reset por `Host`, com requisição, log e correção.

- **juliocesarfort/public-pentesting-reports** — GitHub · consulta
  https://github.com/juliocesarfort/public-pentesting-reports
  Centenas de relatórios reais publicados por consultorias. Dois ou três bastam para ele achar o formato dele.

**marco `cvss`**

- **FIRST, *CVSS v4.0 Specification Document*** — first.org, versão 1.2 · ~10 min nas métricas base
  https://www.first.org/cvss/v4.0/specification-document
  A fonte de cada métrica, do significado de CVSS-B e CVSS-BTE e da faixa de nota (alta de 7.0 a 8.9, crítica de 9.0 a 10.0).

- **FIRST, *CVSS v4.0 Calculator*** — first.org · ferramenta
  https://www.first.org/cvss/calculator/4.0
  Onde ele monta o vetor da fluência. Cada opção mostra a definição ao passar o mouse. Para abrir um vetor pronto, ponha-o no endereço depois do `#`; para copiar, clique no vetor.

- **FIRST, *CVSS v4.0 Examples*** — first.org · consulta
  https://www.first.org/cvss/v4.0/examples
  Falhas reais já pontuadas, com a justificativa de cada métrica. Procure a CVE-2022-21500: exige login, mas o cadastro é livre, e por isso recebe `PR:N`.

**marco `priorizar`**

- **CISA, *Known Exploited Vulnerabilities Catalog*** — cisa.gov · ferramenta
  https://www.cisa.gov/known-exploited-vulnerabilities-catalog
  Busque com ele o nome de algo que ele usa: React, n8n, Vite, WordPress.

- **FIRST, *Using EPSS*** — first.org · ~8 min de leitura
  https://www.first.org/epss/using-epss
  Como ler a probabilidade, por que 50% como corte ignora quase tudo, e o que o EPSS não mede (o seu ambiente e o estrago).

- **FIRST, *EPSS Frequently Asked Questions*** — first.org · ~5 min de leitura
  https://www.first.org/epss/faq
  Probabilidade contra percentil, e por que quase toda nota fica perto de zero.

- **CISA, *BOD 26-04: Prioritizing Security Updates Based on Risk*** — cisa.gov, 10/06/2026 · ~4 min na tabela 1
  https://www.cisa.gov/news-events/directives/bod-26-04-prioritizing-security-updates-based-risk
  As quatro perguntas e os prazos. Vale só para agências federais dos EUA; aqui entra como raciocínio emprestado.

- **NIST, *NIST Updates NVD Operations to Address Record CVE Growth*** — nist.gov, 15/04/2026 · ~4 min de leitura
  https://www.nist.gov/news-events/news/2026/04/nist-updates-nvd-operations-address-record-cve-growth
  Por que um CVE novo pode aparecer sem nota do NVD, e quais continuam sendo detalhados.

**marco `receber`**

- **IETF, *RFC 9116: A File Format to Aid in Security Vulnerability Disclosure*** — rfc-editor.org, abr/2022 · consulta
  https://www.rfc-editor.org/rfc/rfc9116.html
  O `security.txt` da 1.4, agora para o produto dele.

- **GitHub, *Adding a security policy to your repository*** — docs.github.com · ~3 min de leitura
  https://docs.github.com/en/code-security/how-tos/report-and-fix-vulnerabilities/configure-vulnerability-reporting/add-security-policy
  Onde mora o `SECURITY.md` e o que pôr nele.

- **GitHub, *Configuring private vulnerability reporting for a repository*** — docs.github.com · ~3 min de leitura
  https://docs.github.com/en/code-security/how-tos/report-and-fix-vulnerabilities/configure-vulnerability-reporting/configure-for-a-repository
  O canal privado em repositório público, com formulário que pode exigir prova de conceito.

- **GitHub, *About repository security advisories*** — docs.github.com · ~4 min de leitura
  https://docs.github.com/en/code-security/concepts/vulnerability-reporting-and-management/repository-security-advisories
  O GitHub como autoridade que emite CVE para projeto público: o caminho quando o problema está numa biblioteca.

- **Troy Hunt, *Beg Bounties*** — troyhunt.com, nov/2021 · ~8 min de leitura
  https://www.troyhunt.com/beg-bounties/
  Como é o pedido de dinheiro por um cabeçalho ausente, e por que mesmo assim ele mantém o `security.txt`.

- **curl, *Vulnerability Disclosure Policy*** — curl.se · ~5 min de leitura
  https://curl.se/dev/vuln-disclosure.html
  Uma política real de 2026: sem recompensa, voz humana no relato, e grave em privado com baixo e médio em público. É também onde o projeto explica por que não usa CVSS.

**marco `bounty`**

- **reddelexc/hackerone-reports** — GitHub · consulta
  https://github.com/reddelexc/hackerone-reports
  Índice de relatórios divulgados no HackerOne, por classe e por programa: como escreve quem recebe por isso.

## Sugeridas

**colado ao marco `estrutura`, se ele nunca viu um relatório**

- **The Cyber Mentor, *Writing a Pentest Report*** — YouTube, 2019 · 16 min
  https://www.youtube.com/watch?v=EOoBAq6z4Zk&hl=en&persist_hl=1
  Um profissional percorre um relatório de exemplo, parte por parte, para quem está começando. No meio da aula bastam os cinco primeiros minutos; o resto serve antes da fluência. O relatório aberto no vídeo está no link da descrição.

**colado ao marco `receber`, se ele quiser ver o outro lado**

- **Daniel Stenberg, *"ignore the slop"*** — daniel.haxx.se, 22/10/2026 · ~4 min de leitura
  https://daniel.haxx.se/blog/2026/10/22/ignore-the-slop/
  Por que descartar um relato só por ser de IA deixa falha real aberta, e o que ele pede de quem reporta.

**fechamento**

- **Max Burkhardt, *Information security in real life*** — MIT 6.858, YouTube, 2020 · 90 min
  https://www.youtube.com/watch?v=iGh-P3lEU_0&hl=en&persist_hl=1
  Aula de quem faz segurança dentro de empresa: como risco vira prioridade e conversa com o resto do time. Longo; é para a semana, não para hoje.
