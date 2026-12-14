# Referências, aula 8.2

Formato dos itens: bullet de três linhas, título, link, por que vale. É esse formato que o `REFERENCIAS.md` da raiz lê. A prosa fora dos bullets é instrução para você, o tutor, e não chega ao aluno.

Tudo aqui é em inglês. Um cuidado: o guia de rotação do Supabase abre com "corrija a causa antes de rotacionar", e o aluno pode achar que isso contradiz o "rotacionar primeiro" da aula. Não contradiz: corrigir a causa é fechar a torneira (a chave nova não pode ir para o mesmo bundle), e é o passo "conter" do roteiro; limpar o histórico é outra coisa e vem depois. Diga isso antes de ele tropeçar.

## Citadas

Link solto no parágrafo em que o assunto aparece. Sem convite, sem cerimônia, sem parar a aula.

**marco `rotacionar-primeiro`**

- **GitHub Docs, *Removing sensitive data from a repository*** — docs.github.com · ~12 min de leitura; ~3 min na abertura e na lista de efeitos colaterais
  https://docs.github.com/en/authentication/keeping-your-account-and-data-secure/removing-sensitive-data-from-a-repository
  O próprio GitHub manda revogar ou rotacionar primeiro e diz que, revogado o segredo, em geral nem é preciso reescrever o histórico; e lista por que reescrever não basta (clones, forks, commit acessível por SHA).

- **Supabase Docs, *Rotate a leaked or compromised API key*** — supabase.com · ~8 min de leitura
  https://supabase.com/docs/guides/security/rotate-leaked-api-keys
  O roteiro aplicado à chave secreta e às legadas: conter, criar a nova, migrar, confirmar, apagar a secreta ou desligar as legadas, e como conferir que a velha morreu (o `id` sumiu da lista; `enabled: false`).

- **OWASP Cheat Sheet Series, *Secrets Management Cheat Sheet*, seção 9 "Incident Response"** — cheatsheetseries.owasp.org · ~4 min (a seção)
  https://cheatsheetseries.owasp.org/cheatsheets/Secrets_Management_Cheat_Sheet.html
  Documentar, remediar e registrar: a parte do cheat sheet que trata do segredo que já vazou.

**marco `duas-chaves`**

- **Vercel Docs, *Rotating environment variables*** — vercel.com · ~8 min de leitura
  https://vercel.com/docs/environment-variables/rotating-secrets
  A troca sem queda na plataforma do aluno: gerar a nova sem invalidar a velha, atualizar, refazer o deploy, conferir e só então invalidar; e a armadilha de que deploys antigos (rollback, preview) continuam com o valor velho.

A seção "Old deployments still use the old credential" é a que mais surpreende quem usa Vercel: mostre-a quando ele perguntar por que algo quebrou depois de invalidar a chave.

**marco `raio-de-explosao`**

- **Supabase Docs, *Understanding API keys*** — supabase.com · ~2 min no trecho
  https://supabase.com/docs/guides/api/api-keys
  A recomendação de uma chave secreta por componente de backend, para que o vazamento de um só exija rotacionar aquela.

**marco `oidc`**

- **Vercel Docs, *OpenID Connect (OIDC) Federation*** — vercel.com · ~5 min de leitura
  https://vercel.com/docs/oidc
  Token curto que identifica o workload, trocado na AWS, no GCP ou no Azure por credencial temporária, com o acesso decidido pelas claims (projeto, ambiente); "nada para vazar nem rotacionar", na voz da plataforma.

- **GitHub Docs, *OpenID Connect* (Actions)** — docs.github.com · ~10 min de leitura
  https://docs.github.com/en/actions/security-for-github-actions/security-hardening-your-deployments/about-security-hardening-with-openid-connect
  O mesmo mecanismo no CI, que volta na 8.6: o job pede um token e a nuvem confia nas claims do repositório e do branch.

**marco `inventario-cripto`**

- **OWASP Cheat Sheet Series, *Key Management Cheat Sheet*, seção "Key Management Lifecycle Best Practices"** — cheatsheetseries.owasp.org · ~12 min (a seção)
  https://cheatsheetseries.owasp.org/cheatsheets/Key_Management_Cheat_Sheet.html
  O ciclo de vida inteiro, da geração à destruição, com guarda, período de uso e rotação, e o que fazer quando a chave é comprometida.

- **getsops/sops** — GitHub, README · ~10 min
  https://github.com/getsops/sops
  Cifra só os valores de YAML, JSON e `.env`, com age, KMS ou PGP, mantendo a estrutura legível no diff.

- **FiloSottile/age** — GitHub, README · ~4 min
  https://github.com/FiloSottile/age
  A ferramenta de cifra simples, de chaves pequenas e sem configuração, que o sops usa e que a 12.3 usa para guardar o gabarito.

## Caso real

- **CircleCI, *CircleCI incident report for January 4, 2023 security incident*** — circleci.com, 12/01/2023 · ~12 min de leitura
  https://circleci.com/blog/jan-4-2023-incident-report/
  O relatório de referência: a sessão com 2FA roubada por malware, a chave de cifra tirada de um processo em execução, a linha do tempo, a janela de investigação e a lista do que cada cliente devia rotacionar.

## Sugeridas

**marco `inventario-cripto`**

- **OWASP Cheat Sheet Series, *Secrets Management Cheat Sheet*, seções 6.2 "Dynamic vs Static Use Cases" e 7 "Encryption"** — cheatsheetseries.owasp.org · ~10 min (as seções)
  https://cheatsheetseries.owasp.org/cheatsheets/Secrets_Management_Cheat_Sheet.html
  Segredo dinâmico contra estático e onde guardar a chave de cifra: o aprofundamento da parte de gestão de chaves para quem quer ir além da aula.

Não há vídeo bom e conferido para esta aula; o relatório da CircleCI é a leitura longa do fechamento.
