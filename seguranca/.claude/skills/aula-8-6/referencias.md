# Referências, aula 8.6

Formato dos itens: bullet de três linhas, título, link, por que vale. É esse formato que o `REFERENCIAS.md` da raiz lê. A prosa fora dos bullets é instrução para você, o tutor, e não chega ao aluno.

Tudo aqui é em inglês. O GitHub muda o Actions com frequência e as datas desta aula são recentes: as mudanças do `pull_request_target` (08/12/2025, 18/06/2026 e 02/12/2026) e o lockfile de workflow (28/10/2026) estão nas páginas abaixo, conferidas em dezembro de 2026. Se ele relatar uma tela diferente, mande para a página, não para a sua memória. O bloqueio por padrão do `pull_request_target` em repositório público entrou em vigor em 02/12/2026, data que o GitHub confirmou no changelog do próprio dia.

## Citadas

Link solto no parágrafo em que o assunto aparece. Sem convite, sem cerimônia, sem parar a aula.

**marco `ci-e-alvo`**

- **GitHub Docs, *Secure use reference*** — docs.github.com · ~25 min (inteira); ~5 min no índice
  https://docs.github.com/en/actions/reference/security/secure-use
  A página de referência de segurança do Actions: segredos, injeção, ações de terceiros, OIDC, CODEOWNERS, runners auto-hospedados. É o checklist da aula na voz do GitHub.

**marco `injecao-expressao`**

- **GitHub Docs, *Secure use reference*, seção "Good practices for mitigating script injection attacks"** — docs.github.com · ~5 min (a seção)
  https://docs.github.com/en/actions/reference/security/secure-use
  O exemplo do título do PR passado por variável de ambiente intermediária, e a lista de contextos que o atacante controla.

**marco `pr-target-2026`**

- **GitHub Docs, *Securely using pull_request_target*** — docs.github.com · ~10 min de leitura
  https://docs.github.com/en/actions/reference/security/securely-using-pull_request_target
  Os riscos do evento, a política padrão, quando usar e como endurecer um workflow que precisa dele.

- **GitHub Changelog, *Actions pull_request_target and environment branch protections changes*** — 07/11/2025, efetivo em 08/12/2025 · ~3 min
  https://blog.github.com/changelog/2025-11-07-actions-pull_request_target-and-environment-branch-protections-changes/
  O workflow e o checkout padrão sempre do branch padrão, e o `GITHUB_REF` apontando para ele.

- **GitHub Changelog, *Safer pull_request_target defaults for GitHub Actions checkout*** — 18/06/2026, atualizado em 15/07/2026 · ~4 min
  https://blog.github.com/changelog/2026-06-18-safer-pull_request_target-defaults-for-github-actions-checkout/
  O `actions/checkout` que recusa código de PR de fork, o que a recusa não cobre, a opção `allow-unsafe-pr-checkout` e a chegada às versões anteriores em 20/07/2026 (quem fixou SHA antigo fica de fora).

- **Wiz, *The Pwn Request Reckoning: What Still Works Against GitHub Actions*** — wiz.io, 26/10/2026 · ~15 min de leitura
  https://www.wiz.io/blog/github-actions-security-pwn-request-reckoning
  A lista do que continua aberto depois das mudanças de 2026, com um exemplo de cada: SHA antigo do checkout, `gh pr checkout`, `issue_comment`, artefato envenenado e a aprovação que não vale para o `pull_request_target`.

- **GitHub Changelog, *pull_request_target blocked by default December 2*** — 02/11/2026 · ~3 min
  https://blog.github.com/changelog/2026-11-02-pull_request_target-blocked-by-default-december-2/
  O bloqueio por padrão em repositório público (Free, Team, Enterprise Cloud), a exceção por política de eventos, o modo de avaliação e o que não é afetado (privado, interno, Enterprise Server).

- **GitHub Changelog, *pull_request_target enforcement begins December 2*** — 02/12/2026 · ~1 min
  https://blog.github.com/changelog/2026-12-02-github-actions-will-block-pull-request-target-by-default-in-affected-public-repo/
  A confirmação, no dia em que o bloqueio começou: privado e interno ficam de fora, e a liberação pode valer só para arquivos específicos.

- **GitHub Docs, *Control workflow execution*** — docs.github.com · ~8 min de leitura
  https://docs.github.com/en/actions/how-tos/administer/control-workflow-execution
  Onde fica a política de eventos (Settings, Actions, Policies), o modo Evaluate e o Policy insights: o passo 4 do laboratório. Na mesma página está a política "Require lockfile".

**marco `pin-e-permissoes`**

- **GitHub Docs, *Workflow dependency lockfiles*** — docs.github.com · ~8 min de leitura
  https://docs.github.com/en/actions/concepts/security/workflow-dependency-lockfiles
  O `actions.lock` gerado pelo `gh actions-lock`: fixa ações diretas e transitivas, confere a identidade do repositório na execução e dispensa o pin no arquivo do workflow; e o que ele não cobre (workflows reutilizáveis, entradas, imagem do runner).

- **zizmor, documentação das auditorias** — docs.zizmor.sh · ~10 min nas auditorias `template-injection`, `dangerous-triggers`, `excessive-permissions`, `unpinned-uses` e `artipacked`
  https://docs.zizmor.sh/audits/
  Cada auditoria com o exemplo vulnerável e a correção; é a ferramenta do laboratório e a lista do que conferir à mão.

- **zizmor, *Usage*** — docs.zizmor.sh · ~6 min
  https://docs.zizmor.sh/usage/
  Modo offline e online, `--min-severity`, as personas e o `--fix`.

**marco `trusted-publishing`**

- **npm Docs, *Trusted publishing for npm packages*** — docs.npmjs.com · ~10 min de leitura
  https://docs.npmjs.com/trusted-publishers
  OIDC no lugar do token, os provedores aceitos, as versões mínimas (npm 11.5.1, Node 22.14.0), o prazo de 2 dias para a primeira publicação, a proveniência automática no GitHub e no GitLab (não de repositório privado), o `npm stage publish` como padrão das configurações novas e a opção de proibir tokens depois.

- **npm Docs, *Staged publishing for npm packages*** — docs.npmjs.com · ~5 min
  https://docs.npmjs.com/staged-publishing
  A área de espera: o CI envia a versão e uma pessoa aprova com 2FA antes de ela ficar pública. Pede npm 11.15.0.

- **npm Docs, *Generating provenance statements*** — docs.npmjs.com · ~6 min
  https://docs.npmjs.com/generating-provenance-statements
  O que a proveniência declara (repositório, commit, workflow), como aparece para quem instala e o papel do Sigstore na assinatura.

- **SLSA, *SLSA specification* v1.2** — slsa.dev · ~10 min no nível Build
  https://slsa.dev/spec/v1.2/
  A régua de proveniência e de build, nível a nível.

## Caso real

- **Unit 42 (Palo Alto Networks), *GitHub Actions Supply Chain Attack: A Targeted Attack on Coinbase Expanded to the Widespread tj-actions/changed-files Incident*** — unit42.paloaltonetworks.com, 21/03/2025, atualizado em 02/04/2025 · ~20 min de leitura
  https://unit42.paloaltonetworks.com/github-actions-supply-chain-attack/
  A linha do tempo inteira: o token roubado por `pull_request_target` em dezembro de 2024, o `reviewdog/action-setup` como elo transitivo, a mira na Coinbase, as tags reapontadas e o payload que imprimia os segredos no log.

- **StepSecurity, *Harden-Runner detection: tj-actions/changed-files action is compromised*** — stepsecurity.io, mar/2025 · ~8 min de leitura
  https://www.stepsecurity.io/blog/harden-runner-detection-tj-actions-changed-files-action-is-compromised
  A detecção original, feita por monitoramento de rede do runner, e o que os afetados deviam fazer.

- **Nx, *S1ngularity: What Happened, How We Responded, What We Learned*** — nx.dev · ~12 min de leitura
  https://nx.dev/blog/s1ngularity-postmortem
  O postmortem de quem foi atacado: `pull_request_target` com o título do PR ecoado, token com permissão de escrita por padrão antigo, `workflow_dispatch` na publicação, e a troca para trusted publishing.

- **Wiz, *s1ngularity: supply chain attack leaks secrets on GitHub*** — wiz.io, ago/2025 · ~10 min de leitura
  https://www.wiz.io/blog/s1ngularity-supply-chain-attack
  O lado das vítimas: o `postinstall` que chamava as CLIs de IA com permissão total e publicava os segredos em repositórios públicos.

## Sugeridas

**marco `injecao-expressao`**

- **anthonywritescode, *avoiding shell injection in github actions (intermediate)*** — YouTube, anthonywritescode · 4:17
  https://www.youtube.com/watch?v=7w0Ns8C1shQ&hl=en&persist_hl=1
  A mesma falha do marco, a injeção de shell num workflow, e como evitá-la, em quatro minutos. É de 2022 e o mecanismo não mudou. Curto o bastante para o meio da aula.

**marco `pr-target-2026`**

- **GitHub Security Lab, *Keeping your GitHub Actions and workflows secure Part 1: Preventing pwn requests*** — securitylab.github.com · ~12 min de leitura
  https://securitylab.github.com/resources/github-actions-preventing-pwn-requests/
  O texto clássico que nomeou a "pwn request" e explica por que checkout do PR dentro do `pull_request_target` é o erro. É anterior às mudanças de 2025 e 2026: leia pelo mecanismo, e a Wiz (acima) pelo que ainda vale.

**fechamento**

- **DEF CON 32, *Grand Theft Actions: Abusing Self-Hosted GitHub Runners* (Adnan Khan e John Stawinski)** — YouTube, DEFCONConference · 44:23
  https://www.youtube.com/watch?v=5P7KatZBr_I&hl=en&persist_hl=1
  Dois pesquisadores mostrando, com casos reais de grandes projetos, como um PR vira execução num runner auto-hospedado e daí em segredos e publicação.
