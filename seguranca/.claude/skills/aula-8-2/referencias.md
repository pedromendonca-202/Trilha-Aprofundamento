# Referências, aula 8.2

Formato dos itens: bullet de três linhas, título, link, por que vale. É esse formato que o `REFERENCIAS.md` da raiz lê. A prosa fora dos bullets é instrução para você, o tutor, e não chega ao aluno.

Tudo aqui é em inglês. Limites de gasto e prazos de log mudam: diga o que a página mostrar no dia. Um cuidado: o guia de rotação do Supabase abre com "corrija a causa antes de rotacionar", e o aluno pode achar que isso contradiz o "rotacionar primeiro" da aula. Não contradiz: corrigir a causa é fechar a torneira (a chave nova não pode ir para o mesmo bundle), e é o passo "conter" do roteiro; limpar o histórico é outra coisa e vem depois. Diga isso antes de ele tropeçar.

## Citadas

Link solto no parágrafo em que o assunto aparece. Sem convite, sem cerimônia, sem parar a aula.

**marco `rotacionar-primeiro`**

- **GitHub Docs, *Removing sensitive data from a repository*** — docs.github.com · ~12 min de leitura; ~3 min na abertura e na lista de efeitos colaterais
  https://docs.github.com/en/authentication/keeping-your-account-and-data-secure/removing-sensitive-data-from-a-repository
  O próprio GitHub manda revogar ou rotacionar primeiro e diz que, revogado o segredo, em geral nem é preciso reescrever o histórico; lista por que reescrever não basta (clones, forks, commit acessível por SHA) e avisa que o suporte só ajuda a remover quando trocar a credencial não resolve.

- **Supabase Docs, *Rotate a leaked or compromised API key*** — supabase.com · ~8 min de leitura
  https://supabase.com/docs/guides/security/rotate-leaked-api-keys
  O roteiro aplicado à chave secreta e às legadas: conter, criar a nova, migrar, confirmar, apagar a secreta ou desligar as legadas, e como conferir que a velha morreu (o `id` sumiu da lista; `enabled: false`). No fim, o passo esquecido: revogar também o segredo que assina as legadas.

- **OWASP Cheat Sheet Series, *Secrets Management Cheat Sheet*, seção 9 "Incident Response"** — cheatsheetseries.owasp.org · ~4 min (a seção)
  https://cheatsheetseries.owasp.org/cheatsheets/Secrets_Management_Cheat_Sheet.html
  Documentar, remediar e registrar: a parte do cheat sheet que trata do segredo que já vazou.

- **Supabase Docs, *Logs in Studio*** — supabase.com · ~5 min de leitura; ~1 min na tabela de retenção
  https://supabase.com/docs/guides/observability/logs
  Onde investigar o uso da chave velha, com filtro por período, caminho e status, e por quantos dias o log existe em cada plano.

**marco `duas-chaves`**

- **Vercel Docs, *Rotating environment variables*** — vercel.com · ~8 min de leitura
  https://vercel.com/docs/environment-variables/rotating-secrets
  A troca sem queda na plataforma do aluno: gerar a nova sem invalidar a velha, atualizar, refazer o deploy, conferir e só então invalidar; e a armadilha de que deploys antigos (rollback, preview) continuam com o valor velho.

A seção "Old deployments still use the old credential" é a que mais surpreende quem usa Vercel: mostre-a quando ele perguntar por que algo quebrou depois de invalidar a chave.

**marco `raio-de-explosao`**

- **Supabase Docs, *Understanding API keys*** — supabase.com · ~2 min no trecho
  https://supabase.com/docs/guides/api/api-keys
  A recomendação de uma chave secreta por componente de backend, para que o vazamento de um só exija rotacionar aquela.

- **OpenAI Docs, *Spend limits*** — developers.openai.com · ~4 min de leitura
  https://developers.openai.com/api/docs/guides/spend-limits
  A tabela que separa alerta de limite rígido: um avisa e deixa passar, o outro recusa com 429. Teto por organização, projeto ou chave.

- **Claude Docs, *Workspaces*, seção "Workspace limits"** — platform.claude.com · ~2 min (a seção)
  https://platform.claude.com/docs/en/manage-claude/workspaces
  O mesmo na Anthropic: teto mensal por workspace, alerta por e-mail, e o aviso de que o limite no workspace padrão pode não contar parte do uso.

**marco `oidc`**

- **Vercel Docs, *OpenID Connect (OIDC) Federation*** — vercel.com · ~5 min de leitura
  https://vercel.com/docs/oidc
  Token curto que identifica o workload, trocado na AWS, no GCP ou no Azure por credencial temporária, com o acesso decidido pelas claims (projeto, ambiente); "nada para vazar nem rotacionar", na voz da plataforma.

- **Vercel Docs, *OIDC Federation Reference*** — vercel.com · ~4 min na parte do token
  https://vercel.com/docs/oidc/reference
  O token por dentro: o formato do `sub` (dono, projeto, ambiente), que é o que a regra da nuvem confere no exemplo da aula.

- **GitHub Docs, *OpenID Connect* (Actions)** — docs.github.com · ~10 min de leitura
  https://docs.github.com/en/actions/security-for-github-actions/security-hardening-your-deployments/about-security-hardening-with-openid-connect
  O mesmo mecanismo no CI, que volta na 8.6: o job pede um token e a nuvem confia nas claims do repositório e do branch.

**marco `inventario-cripto`**

- **OWASP Cheat Sheet Series, *Key Management Cheat Sheet*, seção "Key Management Lifecycle Best Practices"** — cheatsheetseries.owasp.org · ~12 min (a seção)
  https://cheatsheetseries.owasp.org/cheatsheets/Key_Management_Cheat_Sheet.html
  O ciclo de vida inteiro, da geração à destruição, com guarda, período de uso e rotação, e o que fazer quando a chave é comprometida.

- **AWS Docs, *AWS KMS key cryptography*, seção "Envelope encryption"** — docs.aws.amazon.com · ~2 min (a seção)
  https://docs.aws.amazon.com/kms/latest/developerguide/kms-cryptography.html
  A definição do envelope na voz da AWS: uma chave cifra o dado, outra cifra essa chave, e a de cima nunca sai do serviço.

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

- **CloudWolf AWS, *AWS Envelope Encryption Explained | Data Encryption Keys (DEK) & KMS*** — YouTube · 4:38
  https://www.youtube.com/watch?v=OPCzAwY3Wj4&hl=en&persist_hl=1
  As duas chaves do envelope desenhadas passo a passo, para quem não pegou no diagrama. Cabe no meio da aula; até 3:00 basta, o resto é dica de prova da AWS.

- **OWASP Cheat Sheet Series, *Secrets Management Cheat Sheet*, seções 6.2 "Dynamic vs Static Use Cases" e 7 "Encryption"** — cheatsheetseries.owasp.org · ~10 min (as seções)
  https://cheatsheetseries.owasp.org/cheatsheets/Secrets_Management_Cheat_Sheet.html
  Segredo dinâmico contra estático e onde guardar a chave de cifra: o aprofundamento da parte de gestão de chaves para quem quer ir além da aula.

O relatório da CircleCI, no caso real, é a leitura longa do fechamento.
