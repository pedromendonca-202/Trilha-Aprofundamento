# Referências, aula 6.3

Formato dos itens: bullet de três linhas, título, link, por que vale. É esse formato
que o `REFERENCIAS.md` da raiz lê. A prosa fora dos bullets é instrução para você,
o tutor, e não chega ao aluno.

Tudo em inglês. As páginas foram abertas em 22/12/2026. Preço de modelo muda: refaça a
conta da margem com a página de preços do dia, e com o câmbio do dia.

## Citadas

Link solto no parágrafo em que o assunto aparece. Sem convite, sem parar a aula.

**marco `control-plane`**

- **AWS, *Control plane vs. application plane*** — SaaS Architecture Fundamentals · ~5 min
  https://docs.aws.amazon.com/whitepapers/latest/saas-architecture-fundamentals/control-plane-vs.-application-plane.html
  A separação entre gerenciar clientes e atender clientes. A AWS marca o texto como referência histórica; o conceito é o mesmo.

**marco `medicao-e-custo-por-tenant`**

- **Microsoft, *Pricing models for a multitenant solution*** — Azure Architecture Center, 11/10/2026 · ~15 min
  https://learn.microsoft.com/en-us/azure/architecture/guide/multitenant/considerations/pricing-models
  Oito formas de cobrar e o que cada uma exige medir, inclusive quando o preço é fixo.

- **Anthropic, *Pricing*** — Claude Docs · consulta
  https://platform.claude.com/docs/en/about-claude/pricing
  Os preços por milhão de tokens usados na tabela da margem.

- **Stripe Docs, *Record usage for billing*** — docs.stripe.com · ~8 min
  https://docs.stripe.com/billing/subscriptions/usage-based/recording-usage-api
  O identificador por evento, que impede a contagem em dobro, num sistema de cobrança de verdade.

**marco `pronto-para-enterprise`**

- **EnterpriseReady, *Audit Logs*** — enterpriseready.io · ~8 min
  https://www.enterpriseready.io/features/audit-log/
  As colunas que o cliente corporativo espera, por quanto tempo guardar e como exportar.

- **GitHub, *Behind GitHub's new authentication token formats*** — GitHub Blog · ~5 min
  https://blog.github.com/engineering/platform-security/behind-githubs-new-authentication-token-formats/
  Por que uma chave tem prefixo: para que um robô a reconheça quando ela vaza.

**Caso real**

- **Fórum da Netlify, *Netlify billing horror story*** — answers.netlify.com, fev. 2024 · ~5 min
  https://answers.netlify.com/t/netlify-billing-horror-story/113392
  O relato, e a resposta do presidente da empresa, na mesma página.

## Sugeridas

Para depois da aula, uma de cada vez, conforme o interesse dele.

**marco `pronto-para-enterprise`**

- **Supabase Docs, *Single Sign-On with SAML 2.0*** — supabase.com · ~15 min
  https://supabase.com/docs/guides/auth/enterprise-sso/auth-sso-saml
  O que o SSO do Supabase faz, em que plano, e o que ele não faz. Leia antes de prometer a um cliente.

- **BoxyHQ, *SaaS Starter Kit*** — Apache-2.0 · consulta
  https://github.com/boxyhq/saas-starter-kit
  Um SaaS em Next.js com SAML, SCIM e auditoria montados. Para ler o desenho, e não para copiar.
