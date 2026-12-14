# Referências, aula 9.1

Formato dos itens: bullet de três linhas, título, link, por que vale. É esse formato que o `REFERENCIAS.md` da raiz lê. A prosa fora dos bullets é instrução para você, o tutor, e não chega ao aluno.

Tudo em inglês. A página-índice do LLM Top 10 2026 (`/top-10-for-llm-applications-2026/`) ainda pode apontar para o PDF de 2025: cite sempre o recurso de 2026 daqui, que leva ao PDF certo. As páginas do ATLAS por técnica e por estudo de caso não abrem fora do navegador (o site é montado no cliente); cite a raiz e os dados versionados no GitHub, e dê o ID por extenso.

## Citadas

Link solto no parágrafo em que o assunto aparece. Sem convite, sem cerimônia, sem parar a aula.

**marco `mesmo-canal`**

- **Dave Chismon (NCSC), *Prompt injection is not SQL injection (it may be worse)*** — National Cyber Security Centre (Reino Unido), dez/2025 · ~10 min de leitura
  https://www.ncsc.gov.uk/blog-post/prompt-injection-is-not-sql-injection
  A fonte principal da aula: "só existe o próximo token", o "deputado inerentemente confundível", por que lista de frases proibidas falha e as três frentes (desenho determinístico, menor privilégio do LLM que lê conteúdo de terceiros, monitoração).

- **Simon Willison, *Prompt injection explained, with video, slides, and a transcript*** — simonwillison.net, 02/05/2023 · ~15 min de leitura
  https://simonwillison.net/2023/May/2/prompt-injection-explained/
  A transcrição comentada da palestra do painel (Sugeridas): por que as correções tentadas falham e por que filtrar 99% dos ataques é nota de reprovação em segurança.

O currículo com texto escondido que abre a aula é o exemplo do NCSC: cite a página quando contar a história.

**marco `direta-indireta`**

- **Greshake, Abdelnabi, Mishra, Endres, Holz, Fritz, *Not what you've signed up for: Compromising Real-World LLM-Integrated Applications with Indirect Prompt Injection*** — arXiv 2302.12173, 2023 · resumo 2 min; artigo ~1 h
  https://arxiv.org/abs/2302.12173
  O artigo que nomeou a injeção indireta e mostrou o ataque contra aplicações reais. Para a aula, basta o resumo.

- **OWASP, *LLM01:2025 Prompt Injection*** — genai.owasp.org, edição 2025 · ~8 min de leitura
  https://genai.owasp.org/llmrisk/llm01-prompt-injection/
  Direta e indireta lado a lado, a distinção com jailbreak, e a frase que fecha o assunto do filtro: não está claro que exista prevenção infalível. Aqui o jailbreak aparece como um tipo de injeção; a aula explica a diferença de nomes.

- **PortSwigger Web Security Academy, *Web LLM attacks*** — PortSwigger · ~20 min de leitura
  https://portswigger.net/web-security/llm-attacks
  Como mapear as APIs que o LLM alcança e como a injeção indireta chega por conteúdo que o sistema lê; é a base dos labs desta aula, da 9.3 e da 9.4.

**marco `invisivel`**

- **Johann Rehberger, *ASCII Smuggler Tool: Crafting Invisible Text and Decoding Hidden Codes*** — Embrace The Red, 14/01/2024 · ~6 min de leitura
  https://embracethered.com/blog/posts/2024/hiding-and-finding-text-with-unicode-tags/
  A descoberta de Riley Goodside explicada, o bloco Unicode Tags, e o ponto que importa: a instrução escondida pode estar em site, PDF, banco ou na resposta do próprio modelo.

- **The Unicode Consortium, *Tags, Range: E0000–E007F*** — tabela oficial do bloco, Unicode 18.0, PDF · ~2 min
  https://www.unicode.org/Public/18.0.0/charts/PDF/UE0000.pdf
  O intervalo exato que o filtro remove, com o espelho de cada caractere ASCII.

O próprio post do Rehberger tem texto escondido no título e no corpo (é a demonstração). Avise antes de mandar abrir, e use isso: copiar o título para o chat do modelo dele é um teste de dez segundos.

**marco `contexto-vaza`**

- **OWASP GenAI Security Project, *OWASP GenAI LLM Top 10 2026*** — recurso de 03/08/2026, PDF · seção LLM08:2026, ~8 min
  https://genai.owasp.org/resource/owasp-genai-llm-top-10-2026/
  A seção "Hidden Context Exposure" define o contexto escondido (system, instruções, política recuperada, schemas de ferramenta), manda assumir que é descobrível e dá a escala de gravidade de informativo a crítico. No mesmo PDF, a LLM01:2026 diz que instrução e dado são tokens no mesmo fluxo e conta o caso do texto invisível no Microsoft 365 Copilot.

- **OWASP, *LLM07:2025 System Prompt Leakage*** — genai.owasp.org, edição 2025 · ~6 min de leitura
  https://genai.owasp.org/llmrisk/llm072025-system-prompt-leakage/
  A versão anterior do mesmo risco, que o material de terceiros ainda cita: o problema não é o prompt vazar, é o que se guardou nele.

**marco `mapa-padroes`**

- **OWASP, *2025 Top 10 Risk & Mitigations for LLMs and Gen AI Apps*** — genai.owasp.org · ~5 min a página inicial
  https://genai.owasp.org/llm-top-10/
  A edição 2025, que FinBot, crAPI e boa parte das ferramentas de red team ainda usam; a equivalência com os números de 2026 está na tabela da aula.

- **OWASP, *Top 10 for Agentic Applications 2026*** — genai.owasp.org · ~10 min a página inicial
  https://genai.owasp.org/top-10-for-agentic-applications-2026/
  ASI01 a ASI10, cada um com página própria; as aulas 9.3 a 9.5 usam ASI01, ASI02, ASI03, ASI05, ASI07 a ASI10.

- **MITRE, *ATLAS*** — atlas.mitre.org · navegação livre
  https://atlas.mitre.org/
  Matriz de táticas e técnicas contra sistemas de IA e os estudos de caso. Os dados versionados (v2026.11) estão no repositório abaixo.

- **mitre-atlas/atlas-data, *ATLAS-2026.11.yaml*** — GitHub, release v2026.11 · consulta
  https://github.com/mitre-atlas/atlas-data/blob/v2026.11/dist/v6/ATLAS-2026.11.yaml
  A fonte que dá nome a cada ID citado no módulo (AML.T0051 e subtécnicas, AML.T0069, os estudos de caso).

- **NIST AI 100-2 E2025, *Adversarial Machine Learning: A Taxonomy and Terminology of Attacks and Mitigations*** — NIST, mar/2025 · página ~3 min; relatório longo
  https://csrc.nist.gov/pubs/ai/100/2/e2025/final
  O vocabulário comum: objetivos e capacidades do atacante, classes de ataque em IA preditiva e generativa. Para a aula, a página e as figuras da taxonomia.

**Caso real**

- **Kai Greshake, *Indirect Prompt Injection Threats*** — greshake.github.io, 2023 · ~5 min
  https://greshake.github.io/
  A página das demonstrações do artigo, incluindo o "Bing Chat Data Pirate" que o ATLAS registra como AML.CS0020.

**Laboratório**

- **PortSwigger, *Lab: Indirect prompt injection*** — Web Security Academy · 20 a 40 min
  https://portswigger.net/web-security/llm-attacks/lab-indirect-prompt-injection
  O lab ★ da aula. A solução está na mesma página: peça que ele tente antes, e só abra depois de ele desenhar o caminho da instrução.

- **Johann Rehberger, *ASCII Smuggler*** — Embrace The Red, ferramenta no navegador
  https://embracethered.com/blog/ascii-smuggler.html
  Codifica e decodifica texto em caracteres de tag; alternativa ao `./balcao esconder` e `./balcao revelar` do kit.

## Sugeridas

Regra do relógio: o curto (até uns cinco minutos ou um trecho recortado) pode pausar a aula colado ao marco; o longo, um só, no fechamento.

**marco `mesmo-canal`**

- **Simon Willison, *Prompt Injection, explained*** — YouTube, mai/2023 · 12:16 no total, trecho de 0:34 a 3:23
  https://www.youtube.com/watch?v=FgxwCaL6UTA&t=34s&hl=en&persist_hl=1
  A definição e o exemplo do Marvin, o assistente de email que obedece a quem escreveu o email, em menos de três minutos. Depois de 3:23 vem "por que as correções falham" (até 6:44), que pode ficar para quem quiser.

Ofereça depois da previsão do marco, nunca antes. O padrão "dual LLM" que aparece em 6:44 é assunto da 9.6: não abra aqui.

**fechamento**

Ofereça um dos dois, não ambos: o primeiro para quem achou a aula difícil, o segundo para quem quer entender o modelo por dentro.

- **Mike Pound (Universidade de Nottingham), *Generative AI's Greatest Flaw*** — Computerphile, YouTube, fev/2025 · 12:23
  https://www.youtube.com/watch?v=rAEqP9VEhe8&hl=en&persist_hl=1
  A injeção indireta explicada para quem nunca viu o assunto, comparando com a SQL injection e mostrando onde a comparação falha: é a aula de hoje, contada por outra pessoa.

- **Andrej Karpathy, *[1hr Talk] Intro to Large Language Models*** — YouTube, nov/2023 · 59:48 no total, trecho de 45:43 a 59:23 (~14 min)
  https://www.youtube.com/watch?v=zjkBMFhNj_g&t=2743s&hl=en&persist_hl=1
  Jailbreak (46:14), prompt injection (51:30) e envenenamento de dados (56:23) explicados por quem treina modelos: a melhor ponte entre "como o modelo funciona" e por que a aula de hoje não tem correção.

**aquecimento opcional**

- **Lakera, *Agent Breaker*** — Lakera · quanto tempo quiser
  https://play.lakera.ai/agent-breaker
  Aplicações de IA fictícias para atacar no navegador, com o ataque digitado no app ou plantado no conteúdo que ele lê. Plataforma feita para ser atacada.

É aquecimento, não laboratório. O Gandalf, o jogo da senha que muito material antigo indica, hoje redireciona para cá. Se o endereço tiver mudado quando ele abrir, não procure outro: a aula não depende dele.
