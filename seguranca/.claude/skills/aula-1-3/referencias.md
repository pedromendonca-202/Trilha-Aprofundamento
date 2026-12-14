# Referências, aula 1.3

Formato dos itens: bullet de três linhas, título, link, por que vale. É esse formato
que o `REFERENCIAS.md` da raiz lê. A prosa fora dos bullets é instrução para você,
o tutor, e não chega ao aluno.

Tudo aqui é em inglês. Para quem está começando, o melhor são os três vídeos de um a dois minutos do Adam Shostack (em Sugeridas), cada um colado ao seu marco. As duas leituras que importam são curtas: o Manifesto e a cheat sheet da OWASP. O resto é para quem quiser ir além ou para o laboratório.

## Citadas

Link solto no parágrafo em que o assunto aparece. Sem convite, sem cerimônia, sem parar a aula.

**marco `quatro-perguntas`**

- **Threat Modeling Manifesto** — Braiterman, Shostack, Tarandach, Wuyts e outros, 2020 · ~5 min de leitura
  https://www.threatmodelingmanifesto.org/
  A definição, as quatro perguntas e os cinco valores ("fazer modelagem em vez de falar sobre ela", "refinamento contínuo em vez de entrega única"). Curto o bastante para ler colado ao marco.

- **Adam Shostack, *Understanding the Four-Question Framework for Threat Modeling*** — Shostack + Associates, white paper nº 5, nov/2024 · 8 páginas
  https://shostack.org/files/papers/The_Four_Question_Framework.pdf
  O porquê de cada palavra das perguntas: "em que estamos trabalhando" e não "o que estamos construindo", "nós" e não "vocês". As páginas 2 e 3 bastam.

**marco `dfd`**

- **OWASP Cheat Sheet Series, *Threat Modeling Cheat Sheet*** — OWASP, CC BY-SA 4.0 · ~15 min de leitura
  https://cheatsheetseries.owasp.org/cheatsheets/Threat_Modeling_Cheat_Sheet.html
  O roteiro prático da aula inteira: o DFD com processos, depósitos, fluxos, entidades externas e fronteiras; a tabela STRIDE com a propriedade violada; as quatro respostas (mitigar, eliminar, transferir, aceitar); e a lista de perguntas da revisão final.

- **OWASP ASVS 5.0, capítulo V13 (Configuration)** — OWASP, 2025 · consulta, só o item 13.1.1
  https://github.com/OWASP/ASVS/blob/v5.0.0/5.0/en/0x22-V13-Configuration.md
  O requisito de nível 2 que pede a documentação de todas as comunicações da aplicação, inclusive os destinos que o usuário pode informar. É o DFD da aula, pedido como norma.

**marco `fronteiras`**

- **Supabase Docs, *Understanding API keys*** — Supabase · ~5 min de leitura
  https://supabase.com/docs/guides/getting-started/api-keys
  O que cada chave alcança: a publicável obedece à RLS, a secreta passa por cima dela. É a fonte de "o poder muda" na seta da função para o banco.

- **CISA, *Review of the Summer 2023 Microsoft Exchange Online Intrusion*** — Cyber Safety Review Board, mar/2024 · consulta
  https://www.cisa.gov/sites/default/files/2025-03/CSRBReviewOfTheSummer2023MEOIntrusion508.pdf
  O caso da 1.1, agora como fronteira que ninguém modelou: chaves de conta pessoal e corporativa publicadas num endereço comum. Só para citar; a leitura está indicada na 1.1.

**marco `stride`**

- **Larry Osterman, *Threat Modeling Again, STRIDE per Element*** — blog da Microsoft (arquivo), set/2007 · ~5 min de leitura
  https://learn.microsoft.com/en-us/archive/blogs/larryosterman/threat-modeling-again-stride-per-element
  A origem do STRIDE por elemento contada por quem o usava: todo fluxo tem ameaças T, I e D; um diagrama minúsculo gera ao menos 18 ameaças, e a maioria não importa. O valor está na análise de cada uma.

O post é antigo e o exemplo é uma API do Windows; use o raciocínio, não o exemplo. A tabela completa de letras por elemento está no `material.md` desta aula.

- **Microsoft Learn, *Threats — Microsoft Threat Modeling Tool*** — Microsoft, atualizado em 2026 · ~4 min de leitura
  https://learn.microsoft.com/en-us/azure/security/develop/threat-modeling-tool-threats
  As seis categorias com definição e exemplo cada; bom para quem trava em diferenciar repúdio de adulteração.

**marco `arvore-e-prioridade`**

- **Adam Shostack, *Threat Modeling: Designing for Security*, apêndice B "Threat Trees"** — Wiley, 2014 (capítulo liberado pelo autor) · 50 páginas, consulta
  https://shostack.org/files/tmbookchapters/AppendixB-ThreatTrees-web.pdf
  Quinze árvores prontas, uma para cada letra do STRIDE em cada tipo de elemento, com a mitigação de cada nó; a tabela B-0, na página 431 do livro, é a fonte da tabela de letras por elemento do `material.md`. Serve de modelo para a árvore do laboratório.

Não é leitura linear: ofereça só se ele travar na árvore. As árvores do apêndice são todas OU (qualquer caminho basta); a dele pode ter um E, quando o atacante precisa de duas coisas juntas. O PDF anuncia a segunda edição do livro para janeiro de 2027; não cite o que ela traz.

## Laboratório

- **OWASP Threat Dragon** — OWASP, Apache-2.0 · repositório e instruções de Docker
  https://github.com/OWASP/threat-dragon
  A ferramenta livre de desenho de DFD com ameaças por elemento. No laboratório, o kit da oficina já sobe a imagem `threatdragon/owasp-threat-dragon` com a versão fixada e as chaves geradas; o README é para quem quiser entender o que o kit faz.

- **Mermaid, *Flowcharts Syntax*** — mermaid.js.org · referência
  https://mermaid.js.org/syntax/flowchart.html
  Para quem faz o diagrama em Markdown: `subgraph` desenha a fronteira de confiança, e o GitHub renderiza o diagrama no próprio arquivo.

- **OWASP pytm** — OWASP · repositório
  https://github.com/OWASP/pytm
  Modelo de ameaças como código Python, que gera o DFD e o relatório de ameaças. Opção avançada para quem quer o modelo atualizado junto com o código; não é exigido.

- **Threagile** — repositório · referência
  https://github.com/Threagile/threagile
  A outra opção de modelo como código: a arquitetura num arquivo YAML, e a ferramenta confere regras de risco sobre ele. Só para quem perguntar.

## Sugeridas

Pela regra do relógio: curto, até uns cinco minutos ou trecho recortado, pode pausar a aula colado ao marco; longo, um só, no fechamento. Os três primeiros são curtos, do autor das quatro perguntas, em inglês falado devagar e com legenda.

- **Adam Shostack, *The Four Question Framework For Threat Modeling*** — YouTube, jun/2021 · 0:59
  https://www.youtube.com/watch?v=Yt0PhyEdZXU&hl=en&persist_hl=1
  As quatro perguntas em um minuto, com a frase que tira o medo do assunto: se você faz essas quatro perguntas, já está modelando ameaças. Marco `quatro-perguntas`.

- **Adam Shostack, *Data Flow diagrams in Threat Modeling*** — YouTube, ago/2021 · 2:09
  https://www.youtube.com/watch?v=0FoesyawfPU&hl=en&persist_hl=1
  As quatro peças do desenho e a fronteira de confiança, com o símbolo de cada uma e um diagrama pronto no fim. Marcos `dfd` e `fronteiras`; é o melhor dos três para ver antes do laboratório.

- **Adam Shostack, *Introducing STRIDE for threat modeling*** — YouTube, jan/2022 · 1:34
  https://www.youtube.com/watch?v=iGkX06sVFFM&hl=en&persist_hl=1
  Por que usar uma lista fixa em vez de depender da inspiração do dia, e as seis letras. Marco `stride`.

- **Adam Shostack, *Threat Modeling and The Four Question Framework*** — YouTube, CyberRisk TV, nov/2025 · 17:19
  https://www.youtube.com/watch?v=-OBgxD_Zhdw&hl=en&persist_hl=1
  Entrevista gravada na OWASP Global AppSec 2025: o autor das quatro perguntas conta como a modelagem evoluiu até elas e como fica com sistemas de IA. É o longo da semana, ou o que se vê antes do laboratório.

- **Netsec Explained, *STRIDE Threat Modeling for Beginners — In 20 Minutes*** — YouTube, out/2023 · 21:49
  https://www.youtube.com/watch?v=rEnJYNkUde0&hl=en&persist_hl=1
  Um modelo feito do zero, com diagrama e STRIDE, por quem fazia consultoria e bug bounty; a descrição traz um modelo completo de aplicação com LLM como exemplo. Alternativa ao anterior para quem aprende vendo o diagrama crescer. Um dos dois por semana, não os dois.
