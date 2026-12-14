# Referências, aula 8.1

Formato dos itens: bullet de três linhas, título, link, por que vale. É esse formato que o `REFERENCIAS.md` da raiz lê. A prosa fora dos bullets é instrução para você, o tutor, e não chega ao aluno.

Dois cuidados para a aula inteira. Tudo aqui é em inglês; para quem tem pouco inglês, os vídeos têm legenda automática. E as páginas da Vercel e do Supabase mudam com frequência: a Vercel trocou "Sensitive" por dois tipos, Config e Secret (a página tem a seção das legadas), e o Supabase dá só "início de 2027" para a descontinuação das chaves legadas, sem dia. Não invente data mais precisa que a da página.

## Citadas

Link solto no parágrafo em que o assunto aparece. Sem convite, sem cerimônia, sem parar a aula.

**marco `segredo-x-publico`**

- **Next.js Docs, *How to use environment variables in Next.js*** — nextjs.org · ~8 min de leitura
  https://nextjs.org/docs/app/guides/environment-variables
  A regra do prefixo na voz do framework: variável sem `NEXT_PUBLIC_` só existe no servidor; com o prefixo, o valor é copiado no JavaScript do navegador no build.

- **Supabase Docs, *Understanding API keys*** — supabase.com · ~10 min de leitura
  https://supabase.com/docs/guides/api/api-keys
  A tabela dos quatro tipos de chave (publicável, secreta, `anon`, `service_role`), o que cada um pode, e a frase de que a publicável é segura para expor e a secreta ignora o RLS.

**marco `como-vaza`**

- **Truffle Security, *Anyone can Access Deleted and Private Repository Data on GitHub*** — trufflesecurity.com, jul/2024 · ~12 min de leitura
  https://trufflesecurity.com/blog/anyone-can-access-deleted-and-private-repo-data-github
  O *Cross Fork Object Reference*: commit de fork apagado continua acessível pela rede de forks; 40 chaves válidas achadas assim, e a conclusão de que o único conserto é rotacionar.

- **cr0hn/vulnerable-node, *Lab 12: Secret still in git history*** — GitHub, documento do lab · ~3 min de leitura
  https://github.com/cr0hn/vulnerable-node/blob/master/docs/labs/12-secrets-in-git.md
  O `git log -p --all -S` que acha o valor "apagado", e a ordem certa na correção: rotacionar antes de reescrever o histórico.

- **Vercel Docs, *Config and Secret environment variables*, seção "Build log redaction"** — vercel.com · ~2 min (a seção)
  https://vercel.com/docs/environment-variables/sensitive-environment-variables
  A página só promete mascarar o log de build, e só para Secret com 32 caracteres ou mais. Sobre o log de execução ela não diz nada: não conte com máscara ali.

**marco `onde-mora`**

- **OWASP Cheat Sheet Series, *Secrets Management Cheat Sheet*** — cheatsheetseries.owasp.org · ~25 min de leitura (inteira); ~8 min nas seções de ciclo de vida e de CI/CD
  https://cheatsheetseries.owasp.org/cheatsheets/Secrets_Management_Cheat_Sheet.html
  A referência neutra de fornecedor: centralizar, menor privilégio no acesso ao segredo, auditoria de quem leu, e por que segredo não fica em código nem em imagem.

- **The Twelve-Factor App, *III. Config*** — 12factor.net · ~3 min
  https://12factor.net/config
  De onde vem o hábito de pôr configuração em variável de ambiente. Use para mostrar o que ele resolve (tirar do código) e o que não resolve (quem lê o processo lê a variável).

- **Supabase Docs, *Vault*** — supabase.com · ~6 min de leitura
  https://supabase.com/docs/guides/database/vault
  O lugar para o segredo que o próprio banco usa, guardado cifrado e lido por uma view.

- **Next.js Docs, *How to think about data security*** — nextjs.org · ~12 min de leitura; ~3 min na parte da camada de acesso a dados
  https://nextjs.org/docs/app/guides/data-security
  De onde vem a regra de só a camada de acesso a dados ler `process.env`, e o `server-only`, que faz o build falhar quando um componente de cliente importa o módulo do servidor.

**marco `chaves-supabase`**

- **Supabase Docs, *Understanding API keys*, as seções sobre a chave secreta no navegador e a das chaves legadas** — supabase.com · ~4 min (as seções)
  https://supabase.com/docs/guides/api/api-keys
  O 401 por `User-Agent` de navegador (proteção contra engano, não fronteira), a descontinuação das legadas no início de 2027, e que criar as novas não revoga as antigas.

- **Supabase Docs, *Migrating to new API keys*** — supabase.com · ~8 min de leitura; ~2 min nos passos 5 e 6
  https://supabase.com/docs/guides/getting-started/migrating-to-new-api-keys
  Desligar as legadas é um passo separado, no fim; não há indicador automático de uso, e a página lista quem costuma ser esquecido (aplicativo já instalado, CI, webhooks, cron).

A página da rotação do Supabase entra na 8.2; aqui só o que muda para quem vaza.

**marco `varredura`**

- **gitleaks/gitleaks** — GitHub, README · ~10 min
  https://github.com/gitleaks/gitleaks
  Os comandos `git` e `dir`, o `--redact` (para a evidência não carregar o segredo), o baseline para repositório antigo, o hook de pre-commit e, em "Configuration", o `.gitleaks.toml` com `[extend]` e regra própria, que a aula usa para a chave secreta do Supabase. O README avisa, no topo, que a ferramenta está completa e só recebe correção de segurança.

- **trufflesecurity/trufflehog** — GitHub, README · ~10 min
  https://github.com/trufflesecurity/trufflehog
  O que muda com a verificação: `--results=verified` testa a credencial no provedor. Do Supabase, ele só reconhece o token de conta (`sbp_`), não a chave secreta. Lembre a 1.4: testar chave alheia é usá-la.

- **GitHub Docs, *About push protection*** — docs.github.com · ~6 min de leitura
  https://docs.github.com/en/code-security/secret-scanning/introduction/about-push-protection
  As duas push protections (para pessoas, ligada por padrão em repositório público; por repositório, desligada por padrão e dependente do Secret Protection), o bypass com motivo e o limite: só padrões reconhecidos.

- **GitHub Docs, *Supported secret scanning patterns*** — docs.github.com · ~3 min (busque o nome do provedor na página)
  https://docs.github.com/en/code-security/reference/secret-security/supported-secret-scanning-patterns
  A lista do que o GitHub reconhece e, por item, se barra no push. Busque Supabase, Stripe e o provedor de LLM do aluno. A lista muda: vale o que a página mostrar no dia.

## Caso real

- **Truffle Security, *Research finds 12,000 'Live' API Keys and Passwords in DeepSeek's Training Data*** — trufflesecurity.com, fev/2025 · ~10 min de leitura
  https://trufflesecurity.com/blog/research-finds-12-000-live-api-keys-and-passwords-in-deepseek-s-training-data
  Os números da aula: 2,67 bilhões de páginas do Common Crawl de dezembro de 2024, 11.908 segredos vivos de 219 tipos, o Mailchimp no topo, e por que um modelo treinado nisso não distingue chave válida de exemplo.

A página mostra 2025 no texto e uma data de 2026 nos metadados; a data do estudo é fevereiro de 2025.

## Sugeridas

**marco `como-vaza`**

- **GitHub, *Introduction to secret leaks and getting started with GitHub Secret Protection*** — YouTube, canal do GitHub · 3:11
  https://www.youtube.com/watch?v=vMhDkt5JNN0&hl=en&persist_hl=1
  Curto e para iniciante: o que é um segredo vazado e como barrar antes do push. Cabe no meio da aula; é do próprio fornecedor, então há propaganda do produto.

- **OWASP WrongSecrets** — owasp.org, página do projeto · ~5 min
  https://owasp.org/www-project-wrongsecrets/
  O jogo do laboratório: dezenas de desafios de "como não guardar segredo", do código ao contêiner e à nuvem. Para quem não fizer o laboratório, a lista de desafios já é um catálogo de lugares onde segredo se esconde.

**fechamento**

- **IBM Technology, *Secrets Management: Secure Credentials & Avoid Data Leaks* (Jeff Crume)** — YouTube · 9:40
  https://www.youtube.com/watch?v=BqekRTA6VCs&hl=en&persist_hl=1
  Num quadro, para quem nunca viu o assunto: os tipos de segredo, por que eles se espalham e o que um cofre resolve. Usa como exemplo as 12 mil chaves do caso real desta aula.

Quem preferir ler em vez de ver fica com o cheat sheet da OWASP, citado em `onde-mora`.
