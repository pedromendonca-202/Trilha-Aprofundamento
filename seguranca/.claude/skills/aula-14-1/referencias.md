# Referências, aula 14.1

Formato dos itens: bullet de três linhas, título, link, por que vale. É esse formato que o `REFERENCIAS.md` da raiz lê. A prosa fora dos bullets é instrução para você, o tutor, e não chega ao aluno.

Três cuidados que valem para a aula inteira. Tudo aqui foi aberto e conferido em dezembro de 2026, e quase tudo é em português e oficial. O texto da lei no Planalto mostra redações antigas riscadas ao lado da vigente: leia a última, com a nota "Redação dada pela Lei". E os guias da ANPD orientam, não são lei: cite como "o guia recomenda". A ANPD deixou de ser Autoridade e passou a ser Agência Nacional de Proteção de Dados; documento antigo traz o nome antigo.

## Citadas

Link solto no parágrafo em que o assunto aparece. Sem convite, sem cerimônia, sem parar a aula.

**marco `conceitos`**

- **Serpro, *O que são dados pessoais, segundo a LGPD*** — serpro.gov.br, sem data · ~1 min de leitura
  https://www.serpro.gov.br/lgpd/menu/protecao-de-dados/dados-pessoais-lgpd
  A porta de entrada para quem nunca leu a lei: a definição em linguagem comum e uma lista de exemplos que inclui IP, cookie e histórico de pagamentos.

- **Serpro, *O que são dados anonimizados, segundo a LGPD*** — serpro.gov.br, sem data · ~1 min de leitura
  https://www.serpro.gov.br/lgpd/menu/protecao-de-dados/dados-anonimizados-lgpd
  A pergunta da previsão respondida em um parágrafo: se dá para reconstruir o caminho até a pessoa, o dado é só pseudonimizado e a lei vale.

- **Lei 13.709/2018 (LGPD), arts. 5, 11, 12 e 14** — Planalto, texto compilado · ~6 min de leitura (os quatro artigos)
  https://www.planalto.gov.br/ccivil_03/_ato2015-2018/2018/lei/l13709.htm
  A fonte da aula inteira. O art. 5 tem as definições em uma linha cada; o art. 12 diz quando o dado anonimizado volta a ser pessoal; o art. 11, § 1º, estende a proteção ao tratamento que revela dado sensível.

- **ANPD, *Enunciado sobre o tratamento de dados pessoais de crianças e adolescentes*** — gov.br/anpd, 24/05/2023 · ~3 min de leitura
  https://www.gov.br/anpd/pt-br/assuntos/noticias/anpd-divulga-enunciado-sobre-o-tratamento-de-dados-pessoais-de-criancas-e-adolescentes
  A leitura da ANPD para o art. 14: as bases legais da LGPD podem servir também para dado de menor, não só o consentimento dos pais, desde que o melhor interesse dele prevaleça, caso a caso.

A lei é uma página enorme e não tem índice: dê o número do artigo e mande buscar por "Art. 5º". O Enunciado corrige uma ideia comum, a de que dado de criança só se trata com consentimento dos pais.

**marco `bases-legais`**

- **ANPD, *Guia orientativo: Hipóteses legais de tratamento de dados pessoais, legítimo interesse*** — gov.br/anpd, versão 1.0, fev/2024 · a página leva ao PDF; ~5 min o exemplo 1 e o teste de balanceamento
  https://www.gov.br/anpd/pt-br/centrais-de-conteudo/materiais-educativos-e-publicacoes/guia_orientativo_hipoteses_legais_tratamento_de_dados_pessoais_legitimo_interesse
  Traz o modelo do teste de balanceamento em três fases (finalidade; necessidade; balanceamento e salvaguardas) e, no exemplo 1, uma clínica que não pode usar legítimo interesse para dado de saúde.

O modelo do teste é o que ele copia quando a linha do inventário diz "legítimo interesse". Se o resultado do teste ficar inconclusivo, o guia manda não usar essa base.

**marco `papeis-e-provedores`**

- **ANPD, *Titular de Dados*** — gov.br/anpd, sem data · ~2 min de leitura
  https://www.gov.br/anpd/pt-br/assuntos/titular-de-dados
  Titular, controlador, operador e encarregado em um parágrafo cada, escritos para quem não é da área. Serve também para o marco `direitos-como-feature`.

- **ANPD, *Guia orientativo para definições dos agentes de tratamento de dados pessoais e do encarregado*** — gov.br/anpd, versão de abr/2022 · a página leva ao PDF de 26 páginas; a seção 5, "Suboperador", tem duas
  https://www.gov.br/anpd/pt-br/centrais-de-conteudo/materiais-educativos-e-publicacoes/guia-orientativo-para-definicoes-dos-agentes-de-tratamento-de-dados-pessoais-e-do-encarregado
  De onde vêm as duas frases da aula: o operador pode escolher o meio técnico sem virar controlador, e "suboperador" é termo do guia, não da lei, com a recomendação de autorização do controlador. O exemplo 11 é uma contratação de nuvem.

- **Supabase, *Data Processing Addendum*** — supabase.com, sem data · ~5 min para achar o que importa
  https://supabase.com/legal/customer-resources/data-processing-addendum
  Um DPA de verdade de um provedor que ele usa. Procure as categorias de dado, os subprocessadores e o que acontece com o dado no fim do contrato.

- **Vercel, *Data Processing Addendum*** — vercel.com, sem data · ~5 min
  https://vercel.com/legal/dpa
  O mesmo exercício no outro provedor do stack dele: duas leituras bastam para ele aprender a achar os mesmos três pontos em qualquer DPA.

DPA muda. Não cite cláusula de memória: ele abre e lê o trecho.

**marco `direitos-como-feature`**

- **Lei 13.709/2018 (LGPD), arts. 16, 18 e 19** — Planalto · ~4 min de leitura
  https://www.planalto.gov.br/ccivil_03/_ato2015-2018/2018/lei/l13709.htm
  A lista dos direitos, os prazos do acesso (simplificado na hora, completo em até 15 dias) e o que pode ser guardado depois do fim do tratamento.

**marco `obrigacao`**

- **Resolução CD/ANPD nº 2, de 27/01/2022 (agentes de pequeno porte)** — gov.br/anpd, texto com as alterações da Resolução 15/2024 · ~8 min de leitura
  https://www.gov.br/anpd/pt-br/acesso-a-informacao/institucional/atos-normativos/regulamentacoes_anpd/resolucao-cd-anpd-no-2-de-27-de-janeiro-de-2022
  Quem é pequeno porte (art. 2), o que faz perder o benefício (arts. 3 e 4, o alto risco), registro simplificado (art. 9), dispensa de encarregado com canal (art. 11) e prazo em dobro (art. 14), que leva a resposta completa ao titular de 15 para 30 dias.

- **ANPD, *Guia orientativo sobre segurança da informação para agentes de tratamento de pequeno porte*** — gov.br/anpd, a página leva ao guia, ao checklist e ao modelo de registro em Excel e PDF · ~3 min na página
  https://www.gov.br/anpd/pt-br/centrais-de-conteudo/materiais-educativos-e-publicacoes/guia-orientativo-sobre-seguranca-da-informacao-para-agentes-de-tratamento-de-pequeno-porte
  O formulário-modelo de registro das operações da própria ANPD, que serve de molde para o inventário da fluência.

- **Agência Senado, *ECA Digital, para proteção on-line de crianças e adolescentes, entra em vigor*** — Senado Notícias, 17/03/2026 · ~4 min de leitura
  https://www12.senado.leg.br/noticias/materias/2026/03/17/eca-digital-para-protecao-on-line-de-criancas-e-adolescentes-entra-em-vigor
  O resumo oficial do que a Lei 15.211/2025 cobra: verificação de idade sem autodeclaração, contas vinculadas a responsável e multa de até 10% do faturamento.

- **Lei 15.211/2025 (ECA Digital), arts. 1º, 9º, 22, 24, 26 e 35** — Planalto · ~5 min de leitura (os seis artigos)
  https://www.planalto.gov.br/ccivil_03/_ato2023-2026/2025/lei/l15211.htm
  O texto por trás do resumo: o que é "acesso provável", a proibição da autodeclaração de idade, a de perfil para publicidade, a conta de até 16 anos vinculada ao responsável e as sanções.

- **ANPD, *Guia orientativo: Fornecedores de produtos ou serviços de tecnologia da informação, escopo e obrigações gerais do ECA Digital*** — gov.br/anpd, versão 1.0, out/2026 · a página leva ao PDF; leia a parte sobre "acesso provável"
  https://www.gov.br/anpd/pt-br/centrais-de-conteudo/materiais-educativos-e-publicacoes/guia-fornecedores-de-produtos-ou-servicos-de-tecnologia-da-informacao.pdf
  Os três requisitos que caracterizam "acesso provável" por menores e a lista de serviços em que a lei e o decreto já o presumem, com os sistemas que geram conteúdo a partir de instruções em linguagem natural entre eles. A presunção pode ser afastada, com justificativa.

- **Decreto 12.880/2026 (regulamenta o ECA Digital), art. 11** — Planalto · ~1 min de leitura (o artigo)
  https://www.planalto.gov.br/ccivil_03/_ato2023-2026/2026/decreto/D12880.htm
  Os deveres de quem oferece a menores um sistema que conversa em linguagem natural: mostrar que é uma máquina, não manipular, avaliar o risco e pôr salvaguardas.

No ECA Digital, pare no "isto pode te alcançar, leve ao jurídico". Enquadrar um produto é parecer, e boa parte das regras ainda está sendo detalhada pela ANPD.

## Caso real

- **ANPD, *ANPD aplica a primeira multa por descumprimento à LGPD*** — gov.br/anpd, 07/07/2023 · ~3 min de leitura
  https://www.gov.br/anpd/pt-br/assuntos/noticias/anpd-aplica-a-primeira-multa-por-descumprimento-a-lgpd
  A Telekall contada por quem multou: quais artigos, quais sanções, o limite de 2% e por que a dispensa de encarregado não valeu.

Conte só o que a página diz. A multa foi pelo art. 7 e pelo art. 5 do Regulamento de Fiscalização; a falta de encarregado rendeu advertência, não multa.

## Sugeridas

Longo, um só, no fechamento, para o tempo de estudo da semana.

- **Harvard CS50 Cybersecurity, *Lecture 4: Preserving Privacy*** (David J. Malan) — YouTube, canal CS50 · 1 h 18 min
  https://www.youtube.com/watch?v=6IeqJtudKnk&hl=en&persist_hl=1
  O outro lado do inventário: tudo o que um site aprende de alguém sem perguntar (histórico, logs, cabeçalhos, fingerprint, cookies). Quem tiver pouco tempo vê até 33 min 54 s; os cookies de terceiros e o fingerprinting voltam na 14.2.
