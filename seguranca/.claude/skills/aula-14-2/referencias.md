# Referências, aula 14.2

Formato dos itens: bullet de três linhas, título, link, por que vale. É esse formato que o `REFERENCIAS.md` da raiz lê. A prosa fora dos bullets é instrução para você, o tutor, e não chega ao aluno.

Três cuidados que valem para a aula inteira. Tudo aqui foi aberto e conferido em dezembro de 2026; termos de provedor, países reconhecidos pela ANPD e a regulamentação do art. 20 mudam, então abra a página antes de afirmar. O que é direito continua sinalizado como direito: amparo da transferência e alcance do art. 20 num caso concreto são do jurídico. E a regra do art. 20 circula errada em muito texto: a expressão "por pessoa natural" estava na redação de 2018 e não está na vigente.

## Citadas

Link solto no parágrafo em que o assunto aparece. Sem convite, sem cerimônia, sem parar a aula.

**marco `privacidade-no-codigo`**

- **Supabase, *User Management*, partes "Deleting users" e "Removing account access"** — Supabase Docs, sem data · ~4 min de leitura (as duas partes)
  https://supabase.com/docs/guides/auth/managing-user-data
  Por que não dá para apagar usuário que é dono de objeto no Storage, por que marcar "excluído" na sua tabela não tira o acesso, e por que o JWT já emitido vale até expirar.

- **Supabase, *Delete Objects*** — Supabase Docs, sem data · ~3 min de leitura
  https://supabase.com/docs/guides/storage/management/delete-objects
  O aviso que decide a ordem da exclusão: apagar objeto por SQL não remove o arquivo do bucket e o deixa órfão. Em bucket com versionamento, apagar pela API também guarda a versão anterior.

- **Supabase, *Cron*** — Supabase Docs, nov/2026 · ~3 min de leitura
  https://supabase.com/docs/guides/cron
  O pg_cron como agendador: os jobs em `cron.job`, cada execução em `cron.job_run_details`, e a recomendação de no máximo 10 minutos por job.

- **Supabase, *Database Backups*** — Supabase Docs, sem data · ~5 min de leitura
  https://supabase.com/docs/guides/platform/backups
  De onde sai o prazo a escrever para o titular: cópias diárias de 7 dias no Pro, 14 no Team e até 30 no Enterprise; e o aviso de que o backup do banco não traz os objetos do Storage.

**marco `llm-suboperador`**

- **ANPD, *Transferência Internacional de Dados*** — gov.br/anpd, sem data · ~6 min de leitura, até "Perguntas frequentes"
  https://www.gov.br/anpd/pt-br/assuntos/assuntos-internacionais/transferencia-internacional-de-dados
  Os mecanismos explicados pela ANPD, com o estado atual de cada um: a União Europeia é o único destino reconhecido como adequado (Resolução 32/2026), e as cláusulas-padrão entram sem modificação.

- **Resolução CD/ANPD nº 19, de 23/08/2024, com as cláusulas-padrão no Anexo II** — gov.br/anpd · ~5 min nos arts. 5, 6 e 16 do regulamento
  https://www.gov.br/anpd/pt-br/acesso-a-informacao/institucional/atos-normativos/regulamentacoes_anpd/resolucao-cd-anpd-no-19-de-23-de-agosto-de-2024
  O que caracteriza a transferência (exportador que passa o dado a importador no exterior), a diferença para a coleta direta por quem está fora, e a validade condicionada ao texto integral das cláusulas.

- **Anthropic, *Where are your servers located?*** — Anthropic Privacy Center, 15/06/2026 · ~1 min de leitura
  https://privacy.claude.com/en/articles/7996890-where-are-your-servers-located-do-you-host-your-models-on-eu-servers
  O que um provedor diz sobre onde processa e onde guarda: por padrão, vários países para o tráfego e armazenamento nos EUA. É a página equivalente que ele procura no provedor dele.

- **Anthropic, *How long do you store my organization's data?*** — Anthropic Privacy Center, 01/07/2026 · ~2 min de leitura
  https://privacy.claude.com/en/articles/7996866-how-long-do-you-store-my-organization-s-data
  Os 30 dias da API e a lista de exceções, que é a parte que entra no prazo prometido ao titular.

- **OWASP AI Exchange, *6. AI privacy*** — owaspai.org, sem data · ~10 min de leitura
  https://owaspai.org/docs/6_privacy/
  Os princípios de privacidade aplicados a sistemas de IA, com o que muda em treino, uso e direitos do titular. Resuma com as suas palavras; a página não declara licença.

Retenção, treino e ZDR são matéria da 9.9; aqui só interessa o que vai para o inventário e para o contrato.

**marco `decisao-automatizada`**

- **Lei 13.709/2018 (LGPD), arts. 20 e 33** — Planalto, texto compilado · ~3 min de leitura
  https://www.planalto.gov.br/ccivil_03/_ato2015-2018/2018/lei/l13709.htm
  Mais de uma redação do art. 20 aparece na página: leia a que traz "Redação dada pela Lei nº 13.853, de 2019", o § 1º, dos critérios e procedimentos, e o § 2º, da auditoria quando a explicação é negada. O art. 33 lista os caminhos da transferência.

- **ANPD, *Agenda Regulatória*, item sobre inteligência artificial** — gov.br/anpd, 2025-2026 · ~2 min para achar o item
  https://www.gov.br/anpd/pt-br/assuntos/regulacao/agenda-regulatoria-1
  Onde conferir se a regulamentação do art. 20 já saiu: em dezembro de 2026 ela aparece em andamento, com parâmetros para a revisão de decisões automatizadas.

**marco `rastreamento`**

- **ANPD, *Guia orientativo: Cookies e proteção de dados pessoais*** — gov.br/anpd, out/2022 · a página leva ao PDF; ~8 min em "legítimo interesse" e "O que evitar na elaboração de banners"
  https://www.gov.br/anpd/pt-br/centrais-de-conteudo/materiais-educativos-e-publicacoes/guia_orientativo_cookies_e_protecao_de_dados_pessoais
  Que cookie cabe em que base, com exemplos, e a lista do que não fazer no banner: botão único, rejeitar escondido, opção já ligada.

- **Google, *Next steps for Privacy Sandbox and tracking protections in Chrome*** — Privacy Sandbox, 22/04/2025 · ~2 min de leitura
  https://privacysandbox.google.com/blog/privacy-sandbox-next-steps
  O anúncio de que o Chrome mantém a escolha sobre cookies de terceiros e não vai lançar um aviso novo para eles.

- **EFF, *Cover Your Tracks*, página "Learn"** — Electronic Frontier Foundation, em inglês, sem data · ~5 min de leitura
  https://coveryourtracks.eff.org/learn
  A explicação mais simples da diferença entre cookie e fingerprint, escrita para quem não é da área. A página inicial tem um teste que mostra, no navegador dele, o que o torna reconhecível.

**marco `linddun`**

- **LINDDUN, *Privacy threat types*** — linddun.org, KU Leuven, sem data · ~8 min de leitura
  https://linddun.org/threat-types/
  As sete categorias com exemplos. Em Detecting há o melhor da lista: um "acesso negado" ao prontuário de uma celebridade já conta que ela se tratou ali.

- **LINDDUN GO, *cartas e instruções*** — linddun.org, baralho de 2024 · ~3 min na página
  https://linddun.org/go/
  A versão leve do método: um desenho do sistema e as cartas, sem catálogo. É o que cabe num time de duas pessoas.

O Detecting liga com a 4.1 e a 4.6: "email não cadastrado" na tela de login é ameaça de privacidade antes de ser de segurança.

## Caso real

- **ANPD, *ANPD determina suspensão cautelar do tratamento de dados pessoais para treinamento da IA da Meta*** — gov.br/anpd, 02/07/2024 · ~4 min de leitura
  https://www.gov.br/anpd/pt-br/assuntos/noticias/anpd-determina-suspensao-cautelar-do-tratamento-de-dados-pessoais-para-treinamento-da-ia-da-meta
  Os quatro motivos da suspensão, em linguagem clara, e a multa diária de R$ 50 mil.

- **ANPD, *Meta cumpre exigências da ANPD e poderá retomar, com restrições, o uso de dados pessoais para treinamento de inteligência artificial*** — gov.br/anpd, 30/08/2024 · ~3 min de leitura
  https://www.gov.br/anpd/pt-br/assuntos/noticias/meta-cumpre-exigencias-da-anpd-e-podera-retomar-com-restricoes-o-uso-de-dados-pessoais-para-treinamento-de-inteligencia-artificial
  O desfecho: o que entrou no plano de conformidade e o que ficou proibido até a decisão final.

- **Wiz, *Wiz Research Uncovers Exposed DeepSeek Database Leaking Sensitive Information, Including Chat History*** — Wiz Blog, 29/01/2025 · ~5 min de leitura
  https://www.wiz.io/blog/wiz-research-uncovers-exposed-deepseek-database-leak
  O caso da 11.2 pelo lado da privacidade: o banco aberto era de logs, e o log tinha o histórico de chat em texto puro. Use se ele perguntar por que conversa de chat não entra em log.

A decisão da Meta foi preventiva e preliminar: não diga que a empresa foi condenada, e não conte o que a fiscalização concluiu depois sem abrir a fonte.

## Laboratório

- **goul4rt, *lgpd-skills*** — GitHub, licença MIT · ~10 min para ler o README e uma skill
  https://github.com/goul4rt/lgpd-skills
  Opcional: skills de agente que procuram CPF em log, dado sem cifra e falta de retenção. Vale pela crítica do resultado, e só depois de ler o que elas mandam o agente fazer.

- **Supabase, *pgTAP: Unit Testing*** — Supabase Docs, sem data · ~4 min de leitura
  https://supabase.com/docs/guides/database/extensions/pgtap
  As funções de teste usadas na prova da retenção; a suíte da 5.4 já tem a estrutura.

## Sugeridas

**marco `rastreamento`**

- **Harvard CS50 Cybersecurity, *Lecture 4: Preserving Privacy*, trecho "Fingerprinting"** (David J. Malan) — YouTube, canal CS50 · trecho de 9 min 48 s, de 16:47 a 26:35
  https://www.youtube.com/watch?v=6IeqJtudKnk&t=1007s&hl=en&persist_hl=1
  Como cabeçalhos e características do navegador, somados, identificam alguém sem cookie nenhum. Se ele já viu a aula inteira na 14.1, pule.

Longo, no fechamento, para o tempo de estudo da semana. Ofereça um dos dois: o primeiro para quem se interessou por rastreamento, o segundo para quem quer praticar o `linddun`.

- **Stanford CS253, *Lecture 08: Fingerprinting and Privacy on the Web*** (Pete Snyder, convidado) — YouTube, canal Feross · 1 h 21 min
  https://www.youtube.com/watch?v=OVh0oHbmla0&hl=en&persist_hl=1
  A aula de web security da Stanford dedicada a privacidade, com foco em fingerprinting: por que é difícil de ver e de impedir.

- **OWASP AppSecCali 2019, *Game On! Adding Privacy to Threat Modeling*** (Adam Shostack e Mark Vinkovits) — YouTube, canal OWASP Foundation · 52 min
  https://www.youtube.com/watch?v=uzOdpuAhr28&hl=en&persist_hl=1
  Um naipe de privacidade para o Elevation of Privilege, jogo de cartas baseado no STRIDE (o método da 1.3): como pôr privacidade na conversa de ameaças de um time sem virar reunião jurídica.
