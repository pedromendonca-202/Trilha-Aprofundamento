# Referências, aula 8.1

Formato dos itens: bullet de três linhas, título, link, por que vale. É esse formato que o `REFERENCIAS.md` da raiz lê. A prosa fora dos bullets é instrução para você, o tutor, e não chega ao aluno.

Dois cuidados para a aula inteira. Tudo aqui é em inglês. E as páginas da Vercel e do Supabase mudam com frequência: a Vercel trocou "Sensitive" por dois tipos, Config e Secret (a página tem a seção das legadas), e o Supabase dá só "início de 2027" para a descontinuação das chaves legadas, sem dia. Não invente data mais precisa que a da página.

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
  O mascaramento só vale no log de build e para Secret com 32 caracteres ou mais: é a prova de que log não é lugar seguro para segredo curto, nem o de runtime.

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

**marco `chaves-supabase`**

- **Supabase Docs, *Understanding API keys*, as seções sobre a chave secreta no navegador e a das chaves legadas** — supabase.com · ~4 min (as seções)
  https://supabase.com/docs/guides/api/api-keys
  O 401 por `User-Agent` de navegador (proteção contra engano, não fronteira), a descontinuação das legadas no início de 2027, e que criar as novas não revoga as antigas.

A página da rotação do Supabase entra na 8.2; aqui só o que muda para quem vaza.

**marco `varredura`**

- **gitleaks/gitleaks** — GitHub, README · ~10 min
  https://github.com/gitleaks/gitleaks
  Os comandos `git` e `dir`, o `--redact` (para a evidência não carregar o segredo), o baseline para repositório antigo e o hook de pre-commit.

- **trufflesecurity/trufflehog** — GitHub, README · ~10 min
  https://github.com/trufflesecurity/trufflehog
  O que muda com a verificação: `--results=verified` testa a credencial no provedor. Lembre a 1.4: testar chave alheia é usá-la.

- **GitHub Docs, *About push protection*** — docs.github.com · ~6 min de leitura
  https://docs.github.com/en/code-security/secret-scanning/introduction/about-push-protection
  As duas push protections (para pessoas, ligada por padrão em repositório público; por repositório, desligada por padrão e dependente do Secret Protection), o bypass com motivo e o limite: só padrões reconhecidos.

## Caso real

- **Truffle Security, *Research finds 12,000 'Live' API Keys and Passwords in DeepSeek's Training Data*** — trufflesecurity.com, fev/2025 · ~10 min de leitura
  https://trufflesecurity.com/blog/research-finds-12-000-live-api-keys-and-passwords-in-deepseek-s-training-data
  Os números da aula: 2,67 bilhões de páginas do Common Crawl de dezembro de 2024, 11.908 segredos vivos de 219 tipos, o Mailchimp no topo, e por que um modelo treinado nisso não distingue chave válida de exemplo.

A página mostra 2025 no texto e uma data de 2026 nos metadados; a data do estudo é fevereiro de 2025.

## Sugeridas

**marco `como-vaza`**

- **OWASP WrongSecrets** — owasp.org, página do projeto · ~5 min
  https://owasp.org/www-project-wrongsecrets/
  O jogo do laboratório: dezenas de desafios de "como não guardar segredo", do código ao contêiner e à nuvem. Para quem não fizer o laboratório, a lista de desafios já é um catálogo de lugares onde segredo se esconde.

Não há vídeo longo bom para o fechamento desta aula: os cursos universitários tratam segredos de passagem. A leitura longa é o cheat sheet da OWASP.
