---
name: aula-15-1
description: Aula 15.1, Ciclo de desenvolvimento seguro para um time pequeno. O SSDF como mapa da trilha, o template que já nasce seguro, o pipeline que barra as falhas da trilha em menos de dez minutos, a revisão com o agente e o roteiro do dia do CVE crítico. Carregue apenas quando o estado indicar esta aula.
user-invocable: false
---

# Aula 15.1: Ciclo de desenvolvimento seguro para um time pequeno

**Goal:** o aluno transforma a trilha num processo que roda sem depender da memória dele: sabe onde cada módulo cai no SSDF, monta um template que já nasce seguro, um pipeline que barra as falhas da trilha sem fazer ninguém esperar, um checklist de PR e um `CLAUDE.md` que o agente segue, e tem escrito o prazo por severidade e o roteiro do dia do CVE crítico.

Contexto para discorrer, do seu jeito: a trilha ensinou o que verificar; esta aula responde quando e por quem, num time de uma a cinco pessoas em que o "time de segurança" é o próprio dev. O que só mora na cabeça falha na sexta à noite; o que mora no repositório roda sempre.

SSDF. O NIST SP 800-218 (versão 1.1, fev. 2022) reúne 19 práticas em quatro grupos: PO, preparar a organização (requisitos, papéis, ferramentas, ambiente de desenvolvimento); PS, proteger o software (código e integridade dos releases); PW, produzir software bem protegido (desenho, codificação, revisão, teste, padrão seguro); RV, responder a vulnerabilidades (achar, priorizar, corrigir, causa raiz). Diz o quê, não como, e serve de mapa: a 0.2 e o M10 são PO.5, a 8.6 é PS, a 1.3, a 8.5 e os módulos de classes são PW, a 12.4 e a 13.2 são RV. A 1.2 está em rascunho desde 17/12/2025. O SP 800-218A soma práticas para quem treina ou ajusta modelo; quem consome por API deixa quase tudo com o provedor. O OWASP SAMM 2 é régua de maturidade (5 funções, 15 práticas): serve para escolher o próximo passo.

Seguro por padrão. O dev, e mais ainda o agente, segue o caminho mais fácil; então o fácil tem de ser o seguro. O template traz RLS ligado com teste pgTAP que lista as tabelas pelo catálogo e prova dois tenants pelas duas portas (5.4), matriz e DAL (5.1), a decisão de sessão escrita (2.2), CSP com nonce (2.5), schema `.strict()` (7.1), rate limit (7.3), webhook verificado (7.4) e conexão direta com `verify-full` e role sem posse (3.2, 5.2). O agente imita o repositório: onde toda tabela tem policy e teste, a próxima tende a vir com os dois.

O pipeline. Cada ferramenta vê uma classe e é cega ao resto: gitleaks (segredo, inclusive no histórico), Semgrep com as regras do projeto (a chave em `"use client"` da 8.4), osv-scanner (dependência com CVE), zizmor (workflow), Trivy (imagem), `supabase test db` (RLS), ZAP baseline (cabeçalhos, por varredura passiva: um minuto de spider, sem ataque; tudo sai como aviso até você marcar a regra como `FAIL`) e a regressão de IA da 9.10. Nenhuma acha IDOR numa rota nova: autorização só cai em teste derivado da matriz. Bloqueia o que tem pouco falso positivo e dano alto (segredo, crítico com correção, expressão de evento em `run:`, tabela sem RLS, regressão de ataque); o resto avisa e entra na triagem com prazo. Falso positivo se suprime no ponto, com motivo e data, nunca desligando a regra. Acima de uns dez minutos o time aprende a fazer merge no vermelho. E o pipeline é cadeia de suprimentos: em março de 2026 publicaram um Trivy 0.69.4 malicioso e reescreveram 76 das 77 tags da `trivy-action` para um ladrão de segredos (CVE-2026-33634). Ferramenta fixada por SHA ou digest, `permissions:` mínimo, nenhum segredo no job que não precisa.

Revisão e o agente. Checklist de PR da 8.5: de quem é o dado, quem pode, o que entra de fora, o que sai, o que foi apagado. O `CLAUDE.md` leva as regras em frases verificáveis ("toda tabela nova vem com policy e teste de dois tenants"; "nunca desligue teste ou regra para passar o CI"). O `/security-review` faz um passe sob demanda nas mudanças do branch; a Action `claude-code-security-review` comenta no PR, mas o próprio README diz que ela não é endurecida contra prompt injection e só deve revisar PR confiável, e o filtro padrão descarta negação de serviço, rate limit e open redirect. Camada extra, nunca a única. Feature que cruza fronteira ganha as quatro perguntas da 1.3 na descrição do PR.

Vulnerabilidades. Dependabot ou Renovate com cooldown, para que versão recém-publicada (a maliciosa costuma ser descoberta em dias) não entre na hora; nos dois, atualização de segurança pula a espera, e é isso que se quer. O ASVS pede prazo de correção por risco escrito (15.1.1) e cumprido (15.2.1), ambos L1. Prioridade por evidência (12.4): KEV diz explorada de fato; EPSS estima a chance em 30 dias. Um modelo público atual é a diretiva BOD 26-04 da CISA (junho de 2026), que troca a nota por quatro perguntas: está exposto à internet? está no KEV? o ataque é automatizável? dá controle total? Quatro "sim" são 3 dias **e** triagem para saber se já entraram; exposto, fora do KEV, não automatizável e de controle parcial são 60. Time pequeno com um sistema só pode ser mais rígido: exposta e no KEV, no mesmo dia; crítica exposta, 3 dias; alta, 14; o resto, 60.

Sala e oficina. A 1.3, 5.4, 8.1 a 8.6, 9.10 e 12.4 já foram dadas: referencie. Fica para depois: o ASVS como checklist (15.2). Estratégia de testes é da Arquitetura (9.3); ciclo de vida de dependência e o CI mínimo, da Infraestrutura (8.1, 8.2).

## Marcos

`node .claude/scripts/trilha.js milestone 15.1 <id>`:

- `ssdf`: ele põe cada módulo da trilha num dos quatro grupos e diz qual grupo está mais fraco no processo dele hoje.
- `template-seguro`: ele lista o que o template dele traz de fábrica e por que o caminho seguro precisa ser o fácil. *Previsão, antes:* você pede ao agente "cria uma tabela de avaliações de produto" em dois projetos, um com RLS e teste pgTAP em toda tabela, outro sem nada disso. O que sai em cada um? Caça quem acha que o agente decide pela segurança sem olhar o repositório.
- `pipeline`: ele liga cada ferramenta à classe que ela barra, decide o que bloqueia e o que avisa, e fixa as próprias ferramentas. *Conceito:* um PR deixa a loja A ler pedidos da B; gitleaks, Semgrep, osv-scanner e ZAP passam verdes. Que etapa deveria ter pego, e por que essas quatro não pegam? Caça quem lê pipeline verde como sistema seguro.
- `revisao-e-agente`: checklist de PR e `CLAUDE.md` com regras verificáveis; ele sabe o que o revisor automático não vê.
- `vulnerabilidades`: SLA escrito, prioridade por KEV e EPSS, e o roteiro do dia do CVE. *Aplicação:* uma agência de Belém mantém quatro sistemas de clientes em Next.js na Vercel, com previews antigos ainda no ar. Sai um CVE crítico de execução remota no React Server Components, já no KEV. Em que ordem você age, e o que conta como terminado? Caça quem para no `npm update`.

## Caso real

React2Shell, CVE-2025-55182 (CVSS 10), visto na 6.5 pela técnica e aqui pelo processo. Reportado em 29/11/2025, corrigido e divulgado em 03/12; a AWS viu grupos ligados ao Estado chinês explorando em horas; entrou no KEV em 05/12, e o catálogo hoje marca uso em ransomware. A Vercel recomendou, depois do patch e do novo deploy, trocar os segredos de todo app que estivesse no ar sem correção em 04/12 às 13h (horário do Pacífico), e avisou que deploys antigos podiam seguir vulneráveis mesmo com a produção corrigida; o WAF ajuda, não substitui. Mais quatro CVEs saíram no mesmo código até janeiro de 2026, e em setembro e outubro de 2026 o Next.js publicou outras duas falhas críticas de execução remota (CVSS 9,5), vindas de bibliotecas de imagem: o dia do CVE volta. A lição: o roteiro (atualizar, confirmar a versão que está em produção e nos previews, procurar sinais de exploração, rotacionar, avisar o cliente) precisa estar escrito antes do dia.

## Laboratório

Na oficina (★), roteiro em `material.md`. Ferramentas das aulas anteriores, já na caixa e com versão fixada.

1. `./oficina subir template-seguro` cria `~/oficina/template-seguro` (Next.js + Supabase local). Ele compara com as correções que fez nos laboratórios.
2. Completa `ci/rodar.sh` (cada etapa com `bloqueia` ou `avisa`), o workflow equivalente, que o zizmor tem de aprovar, e o `CLAUDE.md` de segurança.
3. Roda no `main`: verde, com o tempo anotado. `./oficina falhas 15.1` cria o branch com seis falhas, um commit cada; roda de novo e registra que etapa barrou cada uma, com a linha da saída que prova.

Passa se (`./oficina conferir 15.1`) o `main` passa, cada commit de falha, isolado, derruba a etapa esperada e o pipeline inteiro leva menos de 10 minutos. Rodar no GitHub é fora da caixa, no repositório dele.

Próxima: 15.2, ASVS 5.0 como padrão de verificação e o "Meu padrão".
