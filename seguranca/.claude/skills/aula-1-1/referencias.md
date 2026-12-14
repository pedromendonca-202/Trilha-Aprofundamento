# Referências, aula 1.1

Formato dos itens: bullet de três linhas, título, link, por que vale. É esse formato
que o `REFERENCIAS.md` da raiz lê. A prosa fora dos bullets é instrução para você,
o tutor, e não chega ao aluno.

Quase tudo aqui é em inglês. Os números dos casos (Moltbook, Lovable, Tea, Exchange, teste da Wiz com agentes) foram conferidos nas fontes abaixo em 13/12/2026; cite-os como estão, com o "cerca de" quando a fonte arredonda, e não acrescente número que não está aqui.

## Citadas

Link solto no parágrafo em que o assunto aparece. Sem convite, sem cerimônia, sem parar a aula.

**marco `caso-negativo`**

- **MIT 6.566, *Introduction* (notas da aula 1), Nickolai Zeldovich** — MIT, primavera de 2026 · ~15 min de leitura (texto puro)
  https://css.csail.mit.edu/6.566/2026/lec/l01-intro.txt
  O MIT separa objetivo, modelo de ameaça e implementação, e divide a implementação em política (as regras de uma camada) e mecanismo. É também a fonte da frase que abre a aula: a parte positiva é um caminho que funciona; a negativa é nenhum caminho para quem não deve. Os exemplos (passagem executiva, Mat Honan, padrões inseguros) estão nas seções "What goes wrong" #1 a #4.

A trilha fala em política, modelo de ameaça e mecanismo, e chama de política o que o MIT chama de objetivo ("só o dono vê o faturamento"). Se ele abrir as notas e estranhar, diga isso; não atribua a nossa divisão ao MIT.

As notas são o roteiro que o professor segue no vídeo; use-as para buscar exemplos, não mande ler inteiras. A seção "What goes wrong #4" é a ponte para o marco `cascata`.

**marco `ativos-e-atacantes`**

- **Ross Anderson, *Security Engineering*, 3ª ed., cap. 2 "Who is the Opponent?"** — Universidade de Cambridge, 2020 · capítulo longo (PDF gratuito do autor)
  https://www.cl.cam.ac.uk/archive/rja14/Papers/SEv3-ch02.pdf
  O clássico sobre quem ataca e por quê: espiões, criminosos (inclusive o ataque interno), geeks e o "pântano" do abuso e do assédio, cada um com motivação, capacidade e custo diferentes. Dá ao aluno o hábito de nomear o atacante antes de discutir a defesa.

**marco `economia`**

- **Wiz Research e Irregular, *AI Agents vs Humans: Who Wins at Web Hacking in 2026?*** — wiz.io, 29/01/2026 · ~12 min de leitura
  https://www.wiz.io/blog/ai-agents-vs-humans-who-wins-at-web-hacking-in-2026
  O custo do ataque com agentes, medido: nove de dez desafios resolvidos, de menos de 1 a 10 dólares por sucesso, e custo de 2 a 2,5 vezes maior quando o agente precisa achar o alvo sozinho. Os modelos testados são de 2025; o texto avisa que os seguintes foram além.

A varredura dos 1.645 projetos, que sustenta a resposta dos "quarenta clientes", é a do Matt Palmer, citada no marco seguinte. A tabela de custos da aula é ilustrativa e não tem fonte: diga isso.

**marco `tres-ideias`**

- **Supabase Docs, *API keys*** — supabase.com · ~6 min de leitura
  https://supabase.com/docs/guides/getting-started/api-keys
  A imagem do saguão e da chave mestra, o que cada chave alcança e o aviso de aposentadoria de `anon` e `service_role` no início de 2027.

- **Matt Palmer, *Statement on CVE-2025-48757*** — mattpalmer.io, mai/2025 · ~6 min de leitura
  https://mattpalmer.io/posts/2025/05/statement-on-CVE-2025-48757/
  O caso Lovable pelo pesquisador: 303 endpoints em 170 dos 1.645 projetos varridos com RLS insuficiente, e dados pessoais e chaves de API legíveis com a chave pública do front.

- **Simon Willison, *Supabase MCP can leak your entire SQL database*** — simonwillison.net, jul/2025 · ~3 min de leitura
  https://simonwillison.net/2025/Jul/6/supabase-mcp-lethal-trifecta/
  A terceira ideia em uma página: o agente com `service_role`, que ignora RLS, lê um ticket com instruções e copia a tabela de tokens para onde o atacante vê. É um cenário demonstrado pela General Analysis, não um incidente: diga assim.

- **Simon Willison, *Official statement from Tea on their data leak*** — simonwillison.net, jul/2025 · ~3 min de leitura
  https://simonwillison.net/2025/Jul/26/official-statement-from-tea/
  A nota da empresa com os números (cerca de 72 mil imagens, 13 mil selfies e documentos) e a avaliação do Willison: como o problema vem de código anterior a fevereiro de 2024, não dá para culpar o vibe coding. É a leitura dele, não uma perícia; cite assim. A atualização de 28/07 no fim do texto registra a segunda falha, das mensagens.

Duas fontes para você, se ele perguntar. O erro `42501` nas tabelas novas, com as datas: https://supabase.com/changelog/45329-breaking-change-tables-not-exposed-to-data-and-graphql-api-automatically (changelog). A contestação do CVE pela Lovable: https://nvd.nist.gov/vuln/detail/CVE-2025-48757 (NVD).

**marco `cascata`**

- **Cyber Safety Review Board, *Review of the Summer 2023 Microsoft Exchange Online Intrusion*** — CISA/DHS, 20/03/2024 (publicado em 02/04/2024) · 34 páginas; comece pelo sumário executivo
  https://www.cisa.gov/sites/default/files/2025-03/CSRBReviewOfTheSummer2023MEOIntrusion508.pdf
  O modelo de análise de causa: a chave de consumidor de 2016 que devia ter saído em 2021, a validação que aceitava chave de consumidor para e-mail corporativo, a rotação parada sem alerta, a detecção feita pelo cliente. O sumário executivo numera sete razões para a conclusão; a aula usa a 1 (a cascata de erros evitáveis) e a 2 (a Microsoft não detectou sozinha, dependeu do cliente).

Para o marco `cascata`, a resposta está logo depois da lista de sete razões, na abertura das conclusões do Board: com rotação ou alerta de idade, a chave de 2016 não valeria em 2023; sem o erro de validação, nenhum cliente corporativo teria sido atingido, nem os Departamentos de Estado e de Comércio; um alerta de token forjado teria parado ou detectado o ataque dentro da própria Microsoft. Só do Departamento de Estado saíram cerca de 60 mil e-mails, se ele perguntar o tamanho.

O endereço antigo do PDF (pasta `2024-04`) hoje dá 404; este é o que a página oficial da CISA aponta. A seção 1.2.3.2 ("How Storm-0558 Used the 2016 MSA Key") é a que explica o defeito de validação, se ele quiser o mecanismo. Não afirme como a chave foi roubada: o relatório diz que a Microsoft não sabe, e que a hipótese do crash dump foi corrigida.

## Caso real

- **Wiz Research, *Hacking Moltbook: The AI Social Network Any Human Can Control*** — wiz.io, 02/02/2026 · ~10 min de leitura
  https://www.wiz.io/blog/exposed-moltbook-database-reveals-millions-of-api-keys
  O caso inteiro com linha do tempo em UTC: chave no bundle, nenhuma RLS, leitura e escrita sem login, as rodadas de correção em três horas e os números (1,5 milhão de tokens, 35 mil e-mails, 4.060 conversas privadas, cerca de 17 mil donos humanos).

## Sugeridas

Pela regra do relógio: curto, até uns cinco minutos ou trecho recortado, pode pausar a aula colado ao marco; longo, um só, no fechamento.

- **Bruce Schneier, *The Security Mindset*** — schneier.com, mar/2008 · ~5 min de leitura (só o texto; os comentários são longos)
  https://www.schneier.com/blog/archives/2008/03/the_security_mi_1.html
  A fonte da história do carro que abre a aula e a melhor leitura para quem nunca estudou segurança: sem termo técnico, com exemplos do dia a dia, mostra a pergunta que a aula inteira treina.

A cena do carro não aconteceu com o Schneier: ele a tira do blog de outra pessoa. Conte como "uma história que ele conta". Ofereça na abertura ou depois do marco `caso-negativo`.

- **MIT 6.566, aula 1 "Introduction", Nickolai Zeldovich** — YouTube, primavera de 2026 · 1:27:00
  https://www.youtube.com/watch?v=-Z-Z_lmA7nE&hl=en&persist_hl=1
  A aula inteira que inspira esta: objetivo, modelo de ameaça, implementação e os casos de "o que dá errado". É o longo do fechamento, para a semana; como as notas, começa pela organização do curso, que pode ser pulada.

- **MIT 6.858, *1. Introduction, Threat Models* (OpenCourseWare)** — YouTube, MIT OCW, curso de 2014 (vídeo publicado em 2015) · 1:17:13
  https://www.youtube.com/watch?v=GqmQg-cszw4&hl=en&persist_hl=1
  Versão antiga da mesma aula, com licença aberta (CC BY-NC-SA) e legendas; alternativa para quem prefere a edição do OCW.
