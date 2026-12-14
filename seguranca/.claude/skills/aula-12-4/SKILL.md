---
name: aula-12-4
description: Aula 12.4, Relatório, severidade, priorização e divulgação. As partes de um relatório que o dono entende e o dev reproduz, o vetor CVSS v4.0 com contexto, a fila de correção com KEV, EPSS e exposição, e como receber um relatório sobre o próprio produto. Carregue apenas quando o estado indicar esta aula.
user-invocable: false
---

# Aula 12.4: Relatório, severidade, priorização e divulgação

**Goal:** o aluno escreve um relatório que o dono entende e o dev reproduz sem perguntar nada, dá a severidade com um vetor CVSS v4.0 e o contexto do sistema, monta a fila de correção com evidência de exploração em vez de susto e sabe receber um relatório de vulnerabilidade sobre o próprio produto.

Contexto para discorrer, do seu jeito: um teste vale o que o relatório faz acontecer. Falha provada que ninguém corrige é só um arquivo a mais dizendo como invadir o cliente (guarde e envie cifrado). São dois leitores. O dono lê um parágrafo: o que foi testado, o que pode acontecer com o negócio dele, o que fazer primeiro, sem sigla. O dev lê os achados. As partes: sumário executivo; escopo, método e período; o que ficou de fora (12.3); achados; plano de correção; reteste. Cada achado tem título que diz o efeito ("Cliente logado lê contratos de outros clientes", não "IDOR"), severidade com vetor, pré-requisitos do ataque, passos numerados a partir de um estado conhecido (que conta, que tela, que requisição), evidência com dado mascarado, causa, correção **específica** e referência (ID do WSTG, requisito do ASVS). "Validar a entrada" não é correção; "na rota de contratos, filtrar por `cliente_id` da sessão, e o teste que falha hoje" é. Reteste é repetir o ataque, não ler o diff: a correção pode ter fechado só o payload do relatório.

Severidade. O CVSS v4.0 descreve uma falha em quatro grupos de métricas. **Base**: o que não muda, ou seja, como se ataca (`AV` de onde, `AC` complexidade, `AT` condição necessária, como ganhar uma corrida, `PR` privilégio, `UI` interação da vítima) e o estrago no sistema vulnerável (`VC/VI/VA`) e nos que dependem dele (`SC/SI/SA`). **Threat**: a exploração conhecida (`E`). **Environmental**: o peso no seu ambiente. **Supplemental**: contexto que não muda a nota. O resultado é um vetor, e a nota sem ele não diz nada. O rótulo conta o que entrou: CVSS-B é só a base; CVSS-BTE, os três. Campo em branco conta como o pior caso.

Um exemplo, conferido na implementação do FIRST. A falha de partida é um cliente logado que lê os registros de todos; só mudam `PR` (precisa de login?) e `VI` (altera dados?):

- Com login, só lê: `CVSS:4.0/AV:N/AC:L/AT:N/PR:L/UI:N/VC:H/VI:N/VA:N/SC:N/SI:N/SA:N` = **7.1, alta**.
- Sem login, só lê: `CVSS:4.0/AV:N/AC:L/AT:N/PR:N/UI:N/VC:H/VI:N/VA:N/SC:N/SI:N/SA:N` = **8.7, alta**.
- Com login, lê e altera tudo: `CVSS:4.0/AV:N/AC:L/AT:N/PR:L/UI:N/VC:H/VI:H/VA:N/SC:N/SI:N/SA:N` = **8.6, alta**.
- Sem login, lê e altera tudo: `CVSS:4.0/AV:N/AC:L/AT:N/PR:N/UI:N/VC:H/VI:H/VA:N/SC:N/SI:N/SA:N` = **9.3, crítica**.

Agora o contexto, sobre a primeira linha: num sistema em que o sigilo pouco importa, acrescente `/CR:L` ao fim do vetor, e os mesmos 7.1 viram 5.7 (média). Mesmo código, pesos diferentes. Duas armadilhas: cadastro gratuito **não** transforma `PR:L` em `PR:N` (a especificação põe fora da métrica o modo de conseguir a conta), então diga no texto que qualquer um cria conta; e CVSS mede severidade, não risco: não sabe quantos clientes ele tem, nem o que a LGPD cobra.

Priorizar. Para componente de terceiro com CVE, há evidência pública. O **KEV**, da CISA, lista o que foi explorado de fato: 1.826 entradas em 11/12/2026, coisa de 0,5% dos CVEs, e o stack dele está lá (React Server Components, n8n, Langflow, Vite). O **EPSS** estima a chance de haver exploração observada nos próximos 30 dias, recalculada todo dia. É probabilidade, não nota de escola: a mediana fica abaixo de 1%, e 5% já é dos 10% mais altos. Contraste de 13/12/2026: React2Shell, CVSS 10, no KEV, EPSS de 99,5%; o CVE do Lovable (5.2), CVSS 9.3, fora do KEV, EPSS de cerca de 1%. (As duas notas são CVSS v3.1, a versão que a maioria dos CVEs ainda traz: não compare com uma nota v4.0 sem olhar o começo do vetor.) A própria CISA trocou a conta em 2026: a diretiva 26-04 manda as agências federais americanas decidirem por quatro perguntas (está exposto na internet? está no KEV? dá para automatizar? dá controle total?), e o prazo vai de 3 dias a "na próxima atualização". Copie as perguntas, não a obrigação. E não espere a nota cair do céu: desde 15/04/2026 o NVD só detalha CVEs prioritários, então o alerta pode chegar sem CVSS. Já a falha que ele achou no **próprio código** não tem CVE, nem KEV, nem EPSS, e nunca vai ter: a evidência é a prova dele, e a fila sai de estrago × exposição × facilidade, dividido pelo custo de corrigir. Nada é "crítico" sem prova.

Receber. Um dia o relatório é sobre ele. Canal que alguém lê: `security.txt` (1.4) no site; `SECURITY.md` e o relato privado do GitHub em repositório público. Roteiro: confirmar o recebimento em até dois dias úteis, reproduzir, dizer se aceita e o prazo, corrigir, avisar, agradecer e dar crédito. Nunca ameaçar quem avisou. Se a prova mostra que dado de cliente saiu, virou incidente (13.2). O **beg bounty** aponta DMARC ou cabeçalho ausente e pede dinheiro: agradeça, corrija se fizer sentido, não pague o que não prometeu. O relatório de IA hoje costuma ser longo, plausível e de gravidade inflada: peça um parágrafo humano e os passos de reprodução, e julgue pela prova, não pelo autor. CVE é para software que outros instalam: falha numa biblioteca vai ao mantenedor, em particular, e o GitHub emite o número pelo advisory; o SaaS dele, que só ele hospeda, corrige e avisa os clientes.

Bug bounty, do outro lado: o escopo do programa é contrato e autorização (1.4); fora dele, não há proteção. Ganha quem reporta primeiro, duplicata não paga, reputação se perde rápido, e com IA dos dois lados o raro é o achado que exige entender o negócio. Não é renda garantida; é treino com alvo real e permissão.

Sala, sem oficina; a prática é a fluência. A 1.4, a 8.3 (SCA e prazo), a 12.2 e a 12.3 já foram dadas: referencie. Fica para depois: resposta a incidente e comunicação à ANPD (13.2), SLA no processo do time (15.1).

## Marcos

`node .claude/scripts/trilha.js milestone 12.4 <id>`:

- `estrutura`: ele nomeia as partes, separa o que é do dono e o que é do dev e escreve correção específica.
- `cvss`: ele monta um vetor na calculadora do FIRST, diz o que entrou na nota e como o contexto muda o peso. *Conceito:* o mesmo vetor de leitura de dados alheios saiu no app de cardápio de uma hamburgueria e no prontuário de uma clínica de psicologia. A nota base é igual? E a fila de correção? Caça quem acha que a nota base já conhece o negócio.
- `priorizar`: ele usa KEV, EPSS e exposição para componente, e prova e estrago para código próprio. *Aplicação:* na mesma semana aparecem um CVE 9.8 com EPSS de 0,3% numa biblioteca que só roda no build, um CVE 7.5 no KEV no servidor que atende a internet, e um IDOR que ele mesmo provou na rota de contratos. Em que ordem, e por quê? Caça quem ordena pelo CVSS e quem procura o EPSS do IDOR.
- `receber`: ele tem canal, prazo de resposta e postura para relato sério, beg bounty e relatório de IA. *Previsão, antes:* chega um email em inglês ruim: "critical vulnerability in your site, what is bounty?". O que você faz nos primeiros dez minutos? Caça quem apaga e quem paga.
- `bounty`: ele sabe por que o escopo do programa é contrato e o que a IA mudou dos dois lados.

## Caso real

Opcional, para `estrutura`: o relatório público da Securitum sobre a Eventory (2019). Abra com ele o EVENTORY-003, o reset de senha envenenado pelo `Host` (4.6): resumo, pré-requisitos, requisição crua, trecho do log que prova, token mascarado, duas correções que se aplicam no mesmo dia. O sumário diz o que o atacante conseguiria, e a versão 1.1 registra que o reteste confirmou todas as correções. Depois escreva você um achado ruim de três linhas sobre a mesma falha ("Host header injection, severidade crítica, validar entradas") e peça que ele diga o que falta.

## Fluência

Em texto, aqui: o relatório da 12.3 (ou da 12.2, se ele não fez a 12.3). Sumário executivo de um parágrafo; três achados completos, cada um com o vetor CVSS v4.0 tirado da calculadora do FIRST (ele cola o vetor e a nota; você não calcula de cabeça); prioridade justificada, com KEV e EPSS quando o achado é de componente com CVE; e o plano de correção. Junto, o `SECURITY.md` do produto dele: canal, o que está no escopo, prazo de resposta e de correção por severidade. Leia como o dev que não estava lá e diga onde travaria; leia o sumário como o dono de uma padaria.

Passa se outra pessoa reproduziria cada achado só pelos passos, cada correção é específica (não vale "validar a entrada"), o vetor bate com o que o texto descreve e o sumário não tem jargão. Registre com `fluencia 12.4 passou|nao-passou <tentativas>`.

Próxima: Q12, Quiz do Módulo 12. Gancho: o método, o teste às cegas e o relatório misturados em cenários; depois dele, o Módulo 13 troca de cadeira: tudo o que ele fez no Balcão, alguém deveria ter percebido.
