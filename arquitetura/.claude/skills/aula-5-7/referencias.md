# Referências, aula 5.7

Formato dos itens: bullet de três linhas, título, link, por que vale. É esse formato
que o `REFERENCIAS.md` da raiz lê. A prosa fora dos bullets é instrução para você,
o tutor, e não chega ao aluno.

Se ele só for ler uma coisa, é a página de backups do Supabase, com o plano dele na mão. As páginas foram abertas em 22 e 23/12/2026.

## Citadas

Link solto no parágrafo em que o assunto aparece. Sem convite, sem cerimônia, sem parar a aula.

**marco `estrategias-de-dr`**

- **AWS, *Opções de recuperação de desastres na nuvem*** — whitepaper, em português · 15 min de leitura
  https://docs.aws.amazon.com/pt_br/whitepapers/latest/disaster-recovery-workloads-on-aws/disaster-recovery-options-in-the-cloud.html
  As quatro estratégias com desenho, e o aviso de que replicação não protege de dado corrompido.

**marco `replicacao-nao-e-backup`**

- **PostgreSQL, *Continuous Archiving and Point-in-Time Recovery*** — documentação oficial · 25 min de leitura
  https://www.postgresql.org/docs/current/continuous-archiving.html
  Como a cópia base e o diário viram uma volta no tempo. É o que o laboratório faz à mão.

- **GitLab, *Postmortem of database outage of January 31*** — blog, fev/2017 · 20 min de leitura
  https://about.gitlab.com/blog/2017/02/10/postmortem-of-database-outage-of-january-31/
  Cada mecanismo de cópia e o motivo de ele não ter funcionado naquela noite.

**marco `o-que-o-provedor-restaura`**

- **Supabase, *Database Backups*** — documentação · 8 min de leitura
  https://supabase.com/docs/guides/platform/backups
  O que cada plano guarda, por quantos dias, e o que fica de fora.

- **Supabase, *Backup and restore using the CLI*** — documentação · consulta
  https://supabase.com/docs/guides/platform/migrating-within-supabase/backup-restore
  Os três comandos da exportação completa e a lista do que é preciso refazer no projeto novo.

- **Supabase, *Restore to a new project*** — documentação · 5 min de leitura
  https://supabase.com/docs/guides/platform/clone-project
  O caminho para abrir uma cópia sem tocar na produção, com o aviso sobre o `pg_cron`.

**marco `restaurar-um-tenant`**

- **Atlassian, *Post-incident review on the April 2022 outage*** — blog de engenharia, abr/2022 · 25 min de leitura
  https://www.atlassian.com/blog/atlassian-engineering/post-incident-review-april-2022-outage
  O caso real: como se restauram centenas de clientes no meio de outros que seguem trabalhando.

## Sugeridas

**marco `mapa-de-dependencias`**

- **Amazon, *resumo da interrupção do DynamoDB em us-east-1*** — out/2025 · 12 min de leitura
  https://aws.amazon.com/message/101925/
  Como um defeito num serviço derruba outros na mesma região: a dependência de segunda mão.

**marco `estrategias-de-dr`**

- **AWS Well-Architected, *Plan for Disaster Recovery*** — em inglês · consulta
  https://docs.aws.amazon.com/wellarchitected/latest/reliability-pillar/plan-for-disaster-recovery-dr.html
  As cinco práticas, com a de ensaiar e a de vigiar a deriva do lugar reserva.
