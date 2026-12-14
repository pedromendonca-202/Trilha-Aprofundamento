# Referências, aula 13.2

Formato dos itens: bullet de três linhas, título, link, por que vale. É esse formato que o `REFERENCIAS.md` da raiz lê. A prosa fora dos bullets é instrução para você, o tutor, e não chega ao aluno.

Prazo e critério de comunicação são norma e podem mudar: antes de afirmar, abra a página da ANPD. Você explica o que a regra pede do sistema e do relógio; enquadrar um caso concreto é do jurídico. Todas as URLs foram conferidas em 14/12/2026.

## Citadas

Link solto no parágrafo em que o assunto aparece. Sem convite, sem cerimônia, sem parar a aula.

**marco `ciclo`**

- **NIST, *SP 800-61 Rev. 3: Incident Response Recommendations and Considerations for Cybersecurity Risk Management*** — NIST, abr/2025 · ~8 min na seção 2.1
  https://csrc.nist.gov/pubs/sp/800/61/r3/final
  A seção 2.1 explica por que o círculo antigo não serve mais e mostra o modelo sobre o CSF 2.0 (figura 2); a tabela 1 traduz as fases antigas para as funções novas.

**marco `plano`**

- **Counteractive Security, *Incident Response Plan Template*** — GitHub, Apache-2.0 · ~15 min em `during.md`
  https://github.com/counteractive/incident-response-plan-template
  O modelo que a fluência adapta: `during.md` é o plano, e a pasta `playbooks` tem roteiros de identidade, ransomware e cadeia de suprimentos. Ele corta até caber numa página.

- **PagerDuty, *Incident Response Guide*** — PagerDuty Ops Guides · ~5 min na página de entrada
  https://docs.pagerduty.com/ops-guides/incident-response-guide
  Papéis, severidade e a conduta durante o incidente, da empresa que vive disso. É a revisão curta de quem não fez a aula de incidentes da Infraestrutura.

O modelo da Counteractive foi feito para empresa com time de segurança. Se ele tentar preencher todos os campos, pare: uma página que ele abre às 3h vale mais que trinta que ninguém leu.

**marco `conter`**

- **PagerDuty, *Security Incident Response*** — PagerDuty Ops Guides · ~10 min de leitura
  https://docs.pagerduty.com/ops-guides/incident-response-guide/security-incident
  A lista de 14 passos, com o aviso que a aula repete: desligue a instância, mas não a apague, porque a perícia vai precisar dela; e o canal separado, porque o ataque pode ser de dentro.

- **CISA, *#StopRansomware Guide* — parte 2, "Ransomware and Data Extortion Response Checklist"** — CISA, com FBI, NSA e MS-ISAC · ~10 min (a lista)
  https://www.cisa.gov/stopransomware/ransomware-guide
  Isolar de forma coordenada e por canal fora da banda, para o atacante não perceber antes da hora; a mesma página volta na 13.3.

- **Vercel, *Instant Rollback*** — Vercel Docs · ~4 min de leitura
  https://vercel.com/docs/instant-rollback
  A confirmação de que o rollback não atualiza variável de ambiente: ótimo para um bug, armadilha depois de uma chave rotacionada.

- **Vercel, *Runtime Logs* — seção "Limits"** — Vercel Docs · ~2 min (a seção)
  https://vercel.com/docs/logs/runtime
  O relógio da prova: 1 hora de log no Hobby, 1 dia no Pro.

**marco `comunicar`**

- **ANPD, *Comunicação de Incidente de Segurança*** — gov.br/anpd · ~10 min de leitura
  https://www.gov.br/anpd/pt-br/canais_atendimento/agente-de-tratamento/comunicado-de-incidente-de-seguranca-cis
  As perguntas e respostas oficiais: o que comunicar, em 3 dias úteis, o que fazer sem informação completa, o papel do operador e o que tem de constar no aviso ao titular.

- **ANPD, *Resolução CD/ANPD nº 15/2024* (texto do regulamento), arts. 5, 6, 9 e 10** — reprodução na LegisWeb · ~8 min (os artigos)
  https://www.legisweb.com.br/legislacao/?id=458235
  Os critérios de risco relevante (art. 5), de quando o prazo é contado (art. 6, § 1º), o prazo em dobro (art. 6, § 8º) e o registro por 5 anos (art. 10).

- **ANPD, *Resolução CD/ANPD nº 2/2022* (agentes de pequeno porte), arts. 2, 3, 4 e 14** — gov.br/anpd · ~6 min (os artigos)
  https://www.gov.br/anpd/pt-br/acesso-a-informacao/institucional/atos-normativos/regulamentacoes_anpd/resolucao-cd-anpd-no-2-de-27-de-janeiro-de-2022
  Quem é pequeno porte, quem fica de fora (alto risco, receita acima do teto) e o prazo em dobro. Ser pequeno não basta: dado de saúde em larga escala tira do regime.

- **Brasil, *Lei 13.709/2018 (LGPD)*, art. 48** — Planalto · ~2 min (o artigo)
  https://www.planalto.gov.br/ccivil_03/_ato2015-2018/2018/lei/l13709.htm
  A obrigação na lei. O § 3º interessa a quem constrói: dado que vazou cifrado e ilegível pesa na avaliação da gravidade.

- **David Bradbury (Okta), *October Customer Support Security Incident: Update and Recommended Actions*** — Okta Security, 29/11/2023 · ~6 min de leitura
  https://sec.okta.com/articles/october-security-incident-recommended-actions/
  Como se corrige em público um alcance subestimado: o que mudou, como descobriram, o que o cliente deve fazer.

- **CERT.br, *Vazamento de Dados* (fascículo da Cartilha de Segurança para Internet)** — CERT.br/NIC.br · ~5 min de leitura, em português
  https://cartilha.cert.br/fasciculos/vazamento-de-dados/fasciculo-vazamento-de-dados.pdf
  O outro lado do aviso: o que a pessoa cujos dados vazaram precisa saber e fazer. Escrito para leigo, ajuda a redigir o comunicado ao titular.

**marco `de-dentro`**

- **Bruno Andrade (Tecnoblog), *Suspeito de ataque hacker ao Pix é preso pela Polícia Civil*** — Tecnoblog, 04/07/2025 · ~3 min de leitura
  https://tecnoblog.net/noticias/suspeito-de-ataque-hacker-ao-pix-e-preso-pela-policia-civil/
  O caso brasileiro: a credencial cedida por alguém da C&M Software, segundo a polícia. O valor é R$ 5 mil para liberar o acesso e mais R$ 10 mil depois, para ajudar nos desvios. Trate como suspeita, que é o que a matéria descreve, e não cite o nome da pessoa.

**Caso real**

- **Connor Jones (The Register), *Coinbase confirms insiders handed over data of 70K users*** — The Register, 21/05/2025 · ~4 min de leitura
  https://www.theregister.com/security/2025/05/21/coinbase-confirms-insider-breach-affects-70000-users/308970
  Os 69.461 clientes, as datas da violação e da descoberta, a lista do que saiu e o que não saiu, e o custo estimado.

- **Connor Jones (The Register), *Coinbase extorted for $20M. Support staff bribed. Customers scammed. One hell of a SNAFU*** — The Register, 15/05/2025 · ~4 min de leitura
  https://www.theregister.com/security/2025/05/15/hackers-scam-coinbase-users-and-ransom-data-for-20m/782105
  O lado da extorsão: o email de 11 de maio, a recusa em pagar, a recompensa e o trecho da SEC em que a empresa diz que já tinha detectado e demitido gente nos meses anteriores.

## Sugeridas

Regra do relógio: curto (até uns cinco minutos) pode pausar a aula colado ao marco; longo, um só, no fechamento.

**marco `conter`**

- **Mike Chapple, *CertMike Explains Incident Response Process*** — YouTube, mai/2023 · 11 min 54 s no total, trecho de 2 min 50 s, de 5:00 a 7:50
  https://www.youtube.com/watch?v=-uwENcQzXj8&hl=en&persist_hl=1&t=300
  Segmentar, isolar, remover: as três formas de conter e o que cada uma avisa ao atacante.

O vídeo segue a revisão anterior do 800-61, com as quatro fases. O trecho continua valendo; o desenho do ciclo é o do marco `ciclo`. Corte em 7:50.

**fechamento**

- **Max Burkhardt, *Information security in real life*, aula convidada do 6.858** — MIT, YouTube, abr/2020 · 1 h 30 min 08 s no total, trecho de 7 min, de 54:12 a 61:12
  https://www.youtube.com/watch?v=iGh-P3lEU_0&hl=en&persist_hl=1&t=3252
  "Respond, don't react", de quem respondia a incidentes no Airbnb, e o que o prazo de notificação do GDPR fez com o trabalho: em poucas horas é preciso saber o que saiu e de quem. Troque GDPR por LGPD e o problema é o mesmo.
