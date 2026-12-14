# Referências, aula 15.1

Formato dos itens: bullet de três linhas, título, link, por que vale. É esse formato
que o `REFERENCIAS.md` da raiz lê. A prosa fora dos bullets é instrução para você,
o tutor, e não chega ao aluno.

Esta aula costura as outras, então quase toda ferramenta já teve a sua referência na aula dela (gitleaks na 8.1, osv-scanner na 8.3, Semgrep na 8.4, zizmor na 8.6, ZAP na 6.6). Aqui entram o processo e o caso. Tudo em inglês. Todas as URLs foram conferidas em 13/12/2026. Antes de citar número de versão corrigida do React ou do Next.js, abra a página: elas são atualizadas.

## Citadas

Link solto no parágrafo em que o assunto aparece. Sem convite, sem cerimônia, sem parar a aula.

**marco `ssdf`**

- **NIST, *SP 800-218: Secure Software Development Framework (SSDF) Version 1.1*** — NIST, fev. 2022 · ~15 min para a introdução e a lista de práticas
  https://csrc.nist.gov/pubs/sp/800/218/final
  Os quatro grupos e as 19 práticas. Leia a tabela pela coluna "Practices"; a de exemplos serve para quando ele for escrever o próprio processo.

- **NIST, *SP 800-218 Rev. 1: SSDF Version 1.2*, rascunho inicial público** — NIST, 17/12/2025 · ~3 min de leitura (a página)
  https://csrc.nist.gov/pubs/sp/800/218/r1/ipd
  O que muda na próxima versão. Continua rascunho: a versão para citar a um cliente é a 1.1.

- **NIST, *SP 800-218A: Secure Software Development Practices for Generative AI and Dual-Use Foundation Models*** — NIST, jul. 2024 · ~5 min de leitura (a página e o resumo)
  https://csrc.nist.gov/pubs/sp/800/218/a/final
  O complemento para quem produz modelo. Bom para mostrar a divisão: quem só chama a API quase não aparece nele.

- **OWASP, *SAMM: The Model*** — OWASP Software Assurance Maturity Model · ~8 min de leitura
  https://owaspsamm.org/model/
  As cinco funções e as quinze práticas, cada uma com níveis. Serve para escolher o próximo passo, não para tirar nota.

**marco `pipeline`**

- **OWASP, *DevSecOps Guideline*** — repositório do projeto · ~10 min de leitura (o índice e uma etapa)
  https://github.com/OWASP/DevSecOpsGuideline
  As etapas de segurança de um pipeline, do pre-commit à imagem, sem depender de um fornecedor.

- **ZAP, *Baseline Scan*** — documentação do ZAP · ~6 min de leitura
  https://www.zaproxy.org/docs/docker/baseline-scan/
  Diz que não ataca, que tudo sai como aviso por padrão, como trocar `WARN` por `FAIL` no arquivo de configuração e o que cada código de saída significa. É onde mora a armadilha do verde falso.

- **Aqua Security, *Trivy ecosystem supply chain temporarily compromised* (GHSA-69fq-xp46-6x23, CVE-2026-33634)** — GitHub Security Advisories, 21/03/2026 · ~8 min de leitura
  https://github.com/aquasecurity/trivy/security/advisories/GHSA-69fq-xp46-6x23
  O ataque ao próprio scanner, contado pelos mantenedores: as 76 tags reescritas, o que o código malicioso procurava no runner e a recomendação de fixar ação pelo SHA completo.

**marco `revisao-e-agente`**

- **Anthropic, *claude-code-security-review*** — GitHub (MIT) · ~8 min de leitura (o README)
  https://github.com/anthropics/claude-code-security-review
  Leia o aviso de que a Action não é endurecida contra prompt injection e a lista do que o filtro descarta por padrão: é a prova de que "o revisor não achou nada" tem fronteira.

- **Claude Code Docs, *How Claude remembers your project*** — code.claude.com · ~8 min de leitura
  https://code.claude.com/docs/en/memory
  Como o `CLAUDE.md` é carregado e como escrever instrução que o agente segue; confirma que ele é contexto, e não regra imposta.

**marco `vulnerabilidades`**

- **CISA, *BOD 26-04: Prioritizing Security Updates Based on Risk*** — CISA, 10/06/2026 · ~10 min de leitura (a seção "Background" e a tabela 1, no fim)
  https://www.cisa.gov/news-events/directives/bod-26-04-prioritizing-security-updates-based-risk
  As quatro perguntas e o prazo de cada combinação, escritos para o governo dos Estados Unidos, mas copiáveis. Substitui a 22-01, que ainda aparece em muito material.

- **CISA, *Known Exploited Vulnerabilities Catalog*** — CISA · consulta de 1 min
  https://www.cisa.gov/known-exploited-vulnerabilities-catalog
  Busque CVE-2025-55182 e leia a linha: data de entrada, prazo e o campo de uso em ransomware.

- **GitHub Docs, *Dependabot options reference*, seção "cooldown"** — GitHub · ~4 min de leitura (a seção)
  https://docs.github.com/en/code-security/reference/supply-chain-security/dependabot-options-reference
  O padrão de três dias de espera, como mudar, e a frase que importa: vale só para atualização de versão, não para a de segurança.

**Caso real**

- **The React Team, *Critical Security Vulnerability in React Server Components*** — react.dev, 03/12/2025, atualizado em 26/01/2026 · ~6 min de leitura
  https://react.dev/blog/2025/12/03/critical-security-vulnerability-in-react-server-components
  A fonte do caso: o que é afetado, as versões corrigidas, a linha do tempo no fim e as falhas que vieram depois.

- **Vercel, *React2Shell Security Bulletin*** — Vercel, dez. 2025 · ~10 min de leitura
  https://vercel.com/kb/bulletin/react2shell
  O roteiro do dia do CVE escrito por quem hospeda: patch, deploys antigos, limite do WAF e a rotação de segredos para quem ficou exposto.

- **CJ Moses (AWS), *China-nexus cyber threat groups rapidly exploit React2Shell vulnerability*** — AWS Security Blog, 04/12/2025 · ~7 min de leitura
  https://aws.amazon.com/blogs/security/china-nexus-cyber-threat-groups-rapidly-exploit-react2shell-vulnerability-cve-2025-55182/
  "Horas depois da divulgação" com evidência, e a observação de que muitos atacantes usavam exploits públicos que nem funcionavam: volume antes de qualidade.

- **Next.js, *Unauthenticated Remote Code Execution in Image Optimization API when SVG files are used* (GHSA-2464-fhr4-w9xw)** — GitHub Security Advisories, 14/10/2026 · ~2 min de leitura
  https://github.com/vercel/next.js/security/advisories/GHSA-2464-fhr4-w9xw
  Prova de que o dia volta, e desta vez a falha está numa dependência da dependência: quem só olha o próprio `package.json` não a vê.

## Sugeridas

Regra do relógio: curto (até uns cinco minutos) pode pausar a aula colado ao marco; longo, um só, no fechamento.

**marco `template-seguro`**

- **Tanya Janca, *Threat Modeling Developer Behaviour: The Psychology of Bad Code*** — YouTube, canal OWASP Foundation, dez. 2025 · 46 min 19 s no total, trecho de 3 min, de 10:00 a 13:00
  https://www.youtube.com/watch?v=7wuakh21VVk&hl=en&persist_hl=1&t=600
  Padrão seguro contra intenção segura: por que "vou lembrar de usar consulta parametrizada" falha e "a biblioteca não deixa fazer de outro jeito" funciona.

Ofereça depois da previsão do marco. Se ele gostar, o trecho de 19:30 a 22:00 fala do código feito com IA e do viés de automação.

**fechamento**

- **Semgrep, *Common Vulnerabilities in GitHub Actions - And How to Protect Against Them*** — YouTube, canal Semgrep, jun. 2025 · 42 min 26 s
  https://www.youtube.com/watch?v=MpTqyYyvHk0&hl=en&persist_hl=1
  Para quem vai pôr o pipeline no ar: injeção no workflow, permissões, execução de código de PR e endurecimento, em capítulos. Se ele já viu na 8.6, pule.
