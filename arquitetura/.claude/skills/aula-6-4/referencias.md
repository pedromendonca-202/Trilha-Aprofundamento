# Referências, aula 6.4

Formato dos itens: bullet de três linhas, título, link, por que vale. É esse formato
que o `REFERENCIAS.md` da raiz lê. A prosa fora dos bullets é instrução para você,
o tutor, e não chega ao aluno.

Tudo em inglês. As páginas foram abertas em 22 e 23/12/2026. Se perguntarem como a falha
do Next.js se explorava, a resposta fica no princípio: a trilha é de desenho e defesa.

## Citadas

Link solto no parágrafo em que o assunto aparece. Sem convite, sem parar a aula.

**marco `zero-trust`**

- **NIST, *SP 800-207: Zero Trust Architecture*** — Rose, Borchert, Mitchell e Connelly, ago. 2020 · seção 2, ~10 min
  https://csrc.nist.gov/pubs/sp/800/207/final
  Os sete princípios, em uma página. Serve também para responder à planilha de um cliente corporativo.

**marco `padroes-de-seguranca`**

- **Microsoft, *Valet Key pattern*** — Azure Architecture Center, 30/11/2026 · ~10 min
  https://learn.microsoft.com/en-us/azure/architecture/patterns/valet-key
  Quando usar, quando não usar e o que ainda precisa ser conferido depois do envio.

- **Microsoft, *Gatekeeper pattern*** — Azure Architecture Center, 19/11/2026 · ~6 min
  https://learn.microsoft.com/en-us/azure/architecture/patterns/gatekeeper
  A peça pobre na frente da peça que tem as chaves, com o custo dito com franqueza.

- **Supabase Docs, *Create signed upload URL*** — supabase.com · ~3 min
  https://supabase.com/docs/reference/javascript/storage-from-createsigneduploadurl
  A função do exemplo, com o prazo de validade do link de envio.

**Caso real**

- **NVD, *CVE-2025-29927*** — NIST, 21/03/2025 · ~3 min
  https://nvd.nist.gov/vuln/detail/CVE-2025-29927
  A nota da falha e as versões corrigidas.

- **Vercel, *Postmortem on Next.js Middleware bypass*** — vercel.com, mar. 2025 · ~6 min
  https://vercel.com/blog/postmortem-on-next-js-middleware-bypass
  Quem foi atingido e a recomendação de não deixar o middleware como única proteção.

- **Brian Krebs, *What We Can Learn from the Capital One Hack*** — KrebsOnSecurity, 02/08/2019 · ~8 min
  https://krebsonsecurity.com/2019/08/what-we-can-learn-from-the-capital-one-hack/
  O alcance da credencial, contado por quem apurou. Os números oficiais estão na página da empresa, capitalone.com/digital/facts2019.

## Sugeridas

Para depois da aula, uma de cada vez, conforme o interesse dele.

**marco `ameacas-no-desenho`**

- **Adam Shostack, *Threat Modeling in the Age of AI*** — DEF CON 32, 2024 · 26 min
  https://www.youtube.com/watch?v=tYOJeChUM4M&hl=en&persist_hl=1
  As quatro perguntas na voz de quem as popularizou, com sistemas de IA no exemplo.

- **OWASP Threat Dragon** — ferramenta gratuita · consulta
  https://owasp.org/www-project-threat-dragon/
  Desenha o diagrama com as fronteiras e guarda as ameaças de cada seta. Opcional na fluência.
