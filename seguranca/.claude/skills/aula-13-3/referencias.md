# Referências, aula 13.3

Formato dos itens: bullet de três linhas, título, link, por que vale. É esse formato que o `REFERENCIAS.md` da raiz lê. A prosa fora dos bullets é instrução para você, o tutor, e não chega ao aluno.

O que o Supabase guarda, por quantos dias e a que preço muda: abra a página antes de citar. Todas as URLs foram conferidas em 14/12/2026.

## Citadas

Link solto no parágrafo em que o assunto aparece. Sem convite, sem cerimônia, sem parar a aula.

**marco `backup-como-alvo`**

- **CISA, *#StopRansomware Guide* — parte 1, primeiros itens sobre backup** — CISA, com FBI, NSA e MS-ISAC · ~5 min (os itens)
  https://www.cisa.gov/stopransomware/ransomware-guide
  A frase que sustenta a aula: muitos ransomwares procuram o backup acessível para apagar ou cifrar, e por isso a cópia fica desconectada, cifrada e testada.

- **restic, *rest-server*** — GitHub, README, BSD-2 · ~6 min de leitura
  https://github.com/restic/rest-server
  O servidor do laboratório: `--append-only` aceita cópia nova e recusa apagar ou alterar as antigas, `--private-repos` separa os usuários.

- **restic, *Removing backup snapshots* — seção "Security considerations in append-only mode"** — documentação do restic · ~4 min (a seção)
  https://restic.readthedocs.io/en/stable/060_forget.html
  O ataque das cópias falsas contra a regra de retenção, passo a passo, e por que usar `--keep-within`.

- **AWS, *Locking objects with Object Lock*** — Amazon S3 User Guide · ~8 min de leitura
  https://docs.aws.amazon.com/AmazonS3/latest/userguide/object-lock.html
  Modo governance contra modo compliance: no segundo, nem o usuário root da conta apaga antes do prazo.

- **CERT.br, *Backup* (fascículo da Cartilha de Segurança para Internet)** — CERT.br/NIC.br · ~5 min de leitura, em português
  https://cartilha.cert.br/fasciculos/backup/fasciculo-backup.pdf
  O básico sem jargão, para quem nunca pensou no assunto: mais de uma cópia, em lugares diferentes, protegida contra acesso indevido. Bom ponto de partida antes do "outra autoridade" da aula.

**marco `rpo-rto`**

- **Supabase, *Database Backups*** — Supabase Docs · ~8 min de leitura
  https://supabase.com/docs/guides/platform/backups
  Retenção por plano, o que o PITR garante, o que não vem junto (Storage, senha de role) e o aviso em destaque: apagar o projeto apaga os backups.

**marco `cifrar-backup`**

- **restic, *References* — seção "Threat Model"** — documentação do restic · ~5 min (a seção)
  https://restic.readthedocs.io/en/stable/100_references.html
  A ferramenta dizendo do que não protege: o que faz quem toma a máquina que tem a senha, e quem acha a chave vazada. Poucos projetos escrevem isso com tanta clareza.

- **FiloSottile/age** — GitHub, README · ~4 min
  https://github.com/FiloSottile/age
  Cifra com chave pública: a máquina de produção grava backup que ela mesma não consegue ler.

**marco `restaurar-apos-invasao`**

- **Supabase, *Backup and Restore using the CLI*** — Supabase Docs · ~10 min de leitura
  https://supabase.com/docs/guides/platform/migrating-within-supabase/backup-restore
  Os três arquivos, com os dois `-x` que fazem o dump de dados restaurar, a ordem num projeto novo e a nota sobre a chave raiz do Vault, que nunca está no backup. A seção "Schema changes to auth and storage" diz por que os seus triggers e policies de lá não voltam sozinhos.

- **Supabase, *supabase db dump*, nota "Privilege Migration"** — referência da CLI · ~3 min de leitura
  https://supabase.com/docs/reference/cli/supabase-db-dump
  O que o dump exclui (`auth`, `storage` e os schemas de extensões) e os três comandos que impedem o banco novo de conceder mais do que o dump. O material acrescenta a `service_role`, por causa da auditoria.

- **Supabase, *Restore to a new project*** — Supabase Docs · ~4 min de leitura
  https://supabase.com/docs/guides/platform/clone-project
  Restaurar ao lado, e não por cima: o que vai junto (contas, chave raiz do Vault), o que fica de fora e o aviso de que as tarefas do `pg_cron` voltam a rodar assim que termina.

- **GitLab, *Postmortem of database outage of January 31*** — GitLab Blog, 10/02/2017 · ~6 min na seção "Broken recovery procedures"
  https://about.gitlab.com/blog/postmortem-of-database-outage-of-january-31/
  O bucket vazio, o `pg_dump` da versão errada e o email de erro rejeitado pelo DMARC. O caso inteiro é da trilha de Infraestrutura; aqui, só por que cópia não testada não conta.

**marco `extorsao`**

- **Danielle Aminov, Shahar Dorfman e Hila Ramati (Wiz), *Defending against database ransomware attacks*** — Wiz Blog, 06/10/2025 · ~8 min de leitura
  https://www.wiz.io/blog/database-ransomware-research
  O sequestro de banco sem malware, do scanner ao bilhete numa tabela, com o Postgres entre os alvos mais atingidos e a lista de sinais para procurar.

**Caso real**

- **Lucian Constantin (CSO), *Hacker puts "full redundancy" code-hosting firm out of business*** — CSO, 19/06/2014 · ~5 min de leitura
  https://www.csoonline.com/article/547572/hacker-puts-full-redundancy-codehosting-firm-out-of-business-2.html
  As frases da própria empresa, do plano "que comprovadamente funciona" ao aviso de que encerrava as atividades.

## Sugeridas

Regra do relógio: curto (até uns cinco minutos) pode pausar a aula colado ao marco; longo, um só, no fechamento.

**marco `backup-como-alvo`**

- **Jeff Crume (IBM Technology), *3-2-1 Backup Rule Explained*** — YouTube, jun/2026 · 10 min 33 s no total, trecho de 2 min 54 s, de 4:08 a 7:02
  https://www.youtube.com/watch?v=WJzsX32qMJY&hl=en&persist_hl=1&t=248
  Os dois números que faltavam à regra: 1 cópia imutável ou desconectada e 0 erros no teste de restauração. Compara imutável com desconectada e fecha com "cifre".

**marco `extorsao`**

- **David J. Malan, *CS50 Cybersecurity*, aula 1 "Securing Data", trecho "Ransomware"** — Harvard, YouTube, out/2023 · trecho de 1 min 25 s, de 1:50:59 a 1:52:24
  https://www.youtube.com/watch?v=X3DVaMnl5n8&hl=en&persist_hl=1&t=6659
  O ransomware clássico, que cifra o disco, em menos de dois minutos. Bom contraste com o sequestro de banco da aula, que não usa malware.

**fechamento**

- **The Backup Wrap-up, *What the Codespaces Hack Still Teaches Us About AWS Backup*** — YouTube, nov/2026 · 33 min 20 s no total, trecho de 14 min, de 9:16 a 23:11
  https://www.youtube.com/watch?v=8gvJEYK0ls4&hl=en&persist_hl=1&t=556
  O caso contado por quem trabalha com backup, lendo a página que a empresa deixou no ar: as senhas trocadas, os acessos de reserva do atacante, o que foi apagado e o que uma segunda conta teria mudado.

O título do vídeo escreve "Codespaces"; não tem relação com o GitHub Codespaces. O palpite deles sobre como o atacante entrou é palpite: ninguém soube.
