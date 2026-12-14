# Referências, aula 2.1

Formato dos itens: bullet de três linhas, título, link, por que vale. É esse formato
que o `REFERENCIAS.md` da raiz lê. A prosa fora dos bullets é instrução para você,
o tutor, e não chega ao aluno.

Quase tudo aqui é documentação oficial em inglês, e curta. Em português, o Twelve-Factor (em Sugeridas) é a leitura que mais rende. Plano, preço e limite foram lidos em 14/12/2026: antes de ele decidir algo de verdade, abram a página juntos.

## Citadas

Link solto no parágrafo em que o assunto aparece. Sem convite, sem cerimônia, sem parar a aula.

**marco `onde-roda`**

- **Vercel, *Vercel Functions Limits*** — documentação oficial · ~5 min, a primeira tabela basta
  https://vercel.com/docs/functions/limitations
  O tempo máximo por plano, o tamanho e a memória. É a página para abrir quando a pergunta for "isto cabe numa função?".

- **Railway, *Services*** — documentação oficial · ~5 min
  https://docs.railway.com/services
  Os tipos de serviço (sempre ligado, com hora marcada, site) e o aviso de que arquivo fora de um volume não sobrevive à próxima publicação.

- **Railway, *Volumes*** — documentação oficial · consulta, a seção "Caveats"
  https://docs.railway.com/volumes/reference
  O preço de guardar arquivo no servidor: um volume por serviço, sem réplicas, e uma parada curta a cada publicação.

**marco `distancia`**

- **Vercel, *Configuring regions for Vercel Functions*** — documentação oficial · ~3 min
  https://vercel.com/docs/functions/configuring-functions/region
  Diz que projeto novo nasce em Washington, recomenda rodar perto da fonte de dados e mostra a linha do `vercel.json`.

- **Supabase, *Available regions*** — documentação oficial · ~2 min
  https://supabase.com/docs/guides/platform/regions
  A lista de cidades, com São Paulo, e a frase que obriga a escolher certo na primeira vez: a região não muda depois.

- **Microsoft, *Azure network round-trip latency statistics*** — documentação oficial, dados de julho de 2026 · consulta
  https://learn.microsoft.com/en-us/azure/networking/azure-network-latency
  De onde saíram os 118 ms entre São Paulo e a Virgínia. Serve para estimar qualquer outro par de cidades.

**marco `conta-e-dono`**

- **Vercel, *Account Management*, seção de aprovação de novos membros** — documentação oficial · ~3 min
  https://vercel.com/docs/accounts#collaboration-settings
  Como um push vira uma vaga paga sem confirmação, e onde trocar para aprovação manual.

- **Supabase, *Database Backups*** — documentação oficial · ~5 min
  https://supabase.com/docs/guides/platform/backups
  O que cada plano guarda, por quantos dias, e o que fica de fora: os arquivos. Apagar o projeto apaga as cópias.

- **Railway, *Incident Report: May 19, 2026*** — relato do fornecedor · ~8 min
  https://blog.railway.com/p/incident-report-may-19-2026-gcp-account-outage
  O caso real da aula, contado por quem viveu, com a linha do tempo minuto a minuto.

**marco `uma-linha`**

- **Vercel, *Performing an Instant Rollback on a Deployment*** — documentação oficial · ~5 min
  https://vercel.com/docs/instant-rollback
  O que volta em segundos, o que não volta, e por que os próximos merges param de ir ao ar até você desfazer a volta.

- **Supabase, *Database Migrations*** — documentação oficial · a seção sobre trabalhar em equipe
  https://supabase.com/docs/guides/deployment/database-migrations
  A regra de nunca mudar o banco remoto direto, e o que quebra quando alguém muda.

## Sugeridas

Para depois da aula. Ofereça uma, a que combinar com o projeto dele.

- **The Twelve-Factor App, *Processos* e *Configurações*** — Adam Wiggins, em português · ~5 min cada
  https://12factor.net/pt_br/processes
  Por que um programa publicado não guarda nada no próprio disco. Antigo e ainda certo. A página de configurações é a vizinha, no mesmo menu.

- **Martin Fowler, *Continuous Integration*** — artigo, versão de 2024 · ~40 min, em inglês
  https://martinfowler.com/articles/continuousIntegration.html
  O argumento completo para uma linha só até a produção, incluindo tornar visível qual versão está no ar.

- **Vercel, *Vercel Pro Plan*** — documentação oficial · ~5 min
  https://vercel.com/docs/plans/pro-plan
  Quantas pessoas, quanto custa cada uma e o que o crédito cobre. Leia antes de convidar o time.

- **Supabase, *About billing on Supabase*** — documentação oficial · ~5 min
  https://supabase.com/docs/guides/platform/billing-on-supabase
  Por que a cobrança é por organização, e o que cada projeto a mais acrescenta.

- **Railway, *Pricing Plans*** — documentação oficial · ~5 min
  https://docs.railway.com/pricing/plans
  O preço por memória e processador, com dois exemplos de conta no fim do mês.
