# Referências, aula 5.5

Formato dos itens: bullet de três linhas, título, link, por que vale. É esse formato
que o `REFERENCIAS.md` da raiz lê. A prosa fora dos bullets é instrução para você,
o tutor, e não chega ao aluno.

Se ele só for ler uma coisa, é o capítulo do livro de SRE sobre monitoração. As páginas foram abertas em 22 e 23/12/2026.

## Citadas

Link solto no parágrafo em que o assunto aparece. Sem convite, sem cerimônia, sem parar a aula.

**marco `revisao-sinais`**

- **Google, *Site Reliability Engineering*, capítulo 6, Monitoring Distributed Systems** — livro aberto · 25 min; leia "The Four Golden Signals"
  https://sre.google/sre-book/monitoring-distributed-systems/
  Os quatro sinais e por que a média de latência esconde gente esperando.

- **Grafana, *The RED Method: How to Instrument Your Services*** — blog, ago/2018 · 8 min de leitura
  https://grafana.com/blog/2018/08/02/the-red-method-how-to-instrument-your-services/
  O ponto de partida de três números por serviço, e a diferença para o USE.

**marco `correlacao-entre-fronteiras`**

- **OpenTelemetry, *Context propagation*** — documentação · 6 min de leitura
  https://opentelemetry.io/docs/concepts/context-propagation/
  O `traceparent` explicado campo a campo, e o cuidado com o contexto que vem de fora.

- **pg-boss, *OpenTelemetry*** — documentação da biblioteca · consulta
  https://github.com/timgit/pg-boss/blob/master/docs/opentelemetry.md
  A opção `propagateContext` do laboratório e o que acontece com lotes e novas tentativas.

**marco `tenant-sem-explodir`**

- **Prometheus, *Instrumentation*** — documentação · leia "Do not overuse labels"
  https://prometheus.io/docs/practices/instrumentation/
  De onde saem os limites de 10 e 100 combinações por métrica.

- **Anthropic, *A postmortem of three recent issues*** — blog de engenharia, set/2025 · 12 min de leitura
  https://www.anthropic.com/engineering/a-postmortem-of-three-recent-issues
  O caso real: por que foi difícil ligar os relatos aos defeitos.

**marco `slo-como-gatilho`**

- **Google, *Example Error Budget Policy*** — The Site Reliability Workbook, livro aberto · 5 min de leitura
  https://sre.google/workbook/error-budget-policy/
  Uma política pronta, de uma página, para copiar e encolher.

## Sugeridas

**marco `revisao-sinais`**

- **OpenTelemetry, *convenções para IA generativa*** — especificação aberta, em desenvolvimento · consulta
  https://github.com/open-telemetry/semantic-conventions-genai
  Os nomes combinados para modelo, tokens e custo em cada span de chamada de LLM.

**marco `slo-como-gatilho`**

- **Google, *Alerting on SLOs*** — The Site Reliability Workbook, livro aberto · 25 min de leitura
  https://sre.google/workbook/alerting-on-slos/
  Como transformar o orçamento de erro num alarme que não acorda ninguém à toa.
