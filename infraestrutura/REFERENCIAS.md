# Referências da trilha

Tudo aqui é opcional. A aula se sustenta sozinha: isto é para quem quer ir além, na hora ou depois. Você também pode pedir ao Claude, na sala: `/referencias`.

As **sugeridas** são o que o tutor oferece abrir ao lado durante a aula, cada uma no seu momento; se você for ver só uma coisa de uma aula, é uma delas. As **citadas** são a fonte do que foi dito na aula.

> Arquivo gerado por `node .claude/scripts/trilha.js dev referencias`. Para mudar algo, edite o `referencias.md` da aula e gere de novo.

## Módulo 0

### 0.1 Como funciona a trilha

**Citadas na aula**

- **Anthropic, *Models, usage, and limits in Claude Code*** — Central de Ajuda do Claude · 10 min de leitura
  https://support.claude.com/en/articles/14552983-models-usage-and-limits-in-claude-code
  Em que modelo você está, como trocar, e o que fazer quando o limite do plano bate.

- **Anthropic, *Interactive mode*, seção "Wait for a usage limit to reset"** — documentação do Claude Code · 3 min a seção
  https://code.claude.com/docs/en/interactive-mode#wait-for-a-usage-limit-to-reset
  O mecanismo do "nunca perde trabalho": o Claude Code espera o limite renovar e retoma do ponto em que parou.

- **Anthropic, *Commands*** — documentação do Claude Code · consulta
  https://code.claude.com/docs/en/commands
  A lista oficial dos comandos. É aqui que se confere quando um comando que viu num vídeo antigo não existe mais.

- **Docker, *Get Docker*** — documentação do Docker · consulta
  https://docs.docker.com/get-started/get-docker/
  A instalação oficial do Docker Desktop (Windows e macOS) e do Docker Engine (Linux), para quando a conferência falhar.

- **Docker, *Overview of installing Docker Compose*** — documentação do Docker · consulta
  https://docs.docker.com/compose/install/
  Como ter o Compose v2, o subcomando `docker compose`, que todos os laboratórios usam.

- **AWS, *AWS Well-Architected Framework*** — documentação da AWS · 10 min a introdução
  https://docs.aws.amazon.com/wellarchitected/latest/framework/welcome.html
  Os seis pilares, com o vocabulário de workload, que a trilha usa para julgar um sistema.

- **Google, *Site Reliability Engineering*, sumário** — livro gratuito do Google · consulta
  https://sre.google/sre-book/table-of-contents/
  O livro que deu nome ao SRE: confiabilidade como meta medida, e não como 100%.

- **Adam Wiggins, *The Twelve-Factor App*** — site · 20 min de leitura
  https://12factor.net/
  Doze regras de app que roda bem em qualquer plataforma; um checklist que a trilha usa desde o primeiro deploy.

- **DORA, *DORA's software delivery performance metrics*** — dora.dev · 10 min de leitura
  https://dora.dev/guides/dora-metrics/
  As métricas de entrega de software que a trilha usa para medir se o processo de deploy melhora.
