# Referências, aula 5.1

Formato dos itens: bullet de três linhas, título, link, por que vale. É esse formato
que o `REFERENCIAS.md` da raiz lê. A prosa fora dos bullets é instrução para você,
o tutor, e não chega ao aluno.

Se ele só for ler uma coisa, é o artigo do Marc Brooker. As páginas foram abertas em
22 e 23/12/2026.

## Citadas

Link solto no parágrafo em que o assunto aparece. Sem convite, sem cerimônia, sem parar a aula.

**marco `timeout-e-orcamento`**

- **Marc Brooker, *Tempos limite, novas tentativas e recuo com jitter*** — Amazon Builders' Library, dez/2019, em português · 15 min de leitura
  https://aws.amazon.com/pt/builders-library/timeouts-retries-and-backoff-with-jitter/
  De onde saem o limite escolhido pelo percentil, o "retry é egoísta" e as 243 chamadas. A tradução é dura; o original em inglês é claro.

**marco `retry-com-jitter`**

- **Documentação da Claude, *SDK de TypeScript*** — Anthropic · consulta, os trechos de retries e timeouts
  https://platform.claude.com/docs/en/cli-sdks-libraries/sdks/typescript
  O que o SDK já repete sem você pedir, o limite de 10 minutos por tentativa e como desligar.

**marco `amplificacao`**

- **Google, *Site Reliability Engineering*, capítulo 22, Addressing Cascading Failures** — livro aberto · 40 min; leia "Retries" e "Latency and Deadlines"
  https://sre.google/sre-book/addressing-cascading-failures/
  A conta das 64 chamadas, o orçamento de retry e o prazo que passa de um serviço ao outro.

- **Google Cloud, *relatório do incidente de 12 de junho de 2025*** — página de status · 8 min de leitura
  https://status.cloud.google.com/incidents/ow5i3PPK96RduMcb1SsW
  O caso real por quem o viveu, com o efeito manada na volta de `us-central1`.

**marco `circuit-breaker-e-bulkhead`**

- **Microsoft, *Padrão de Disjuntor*** — Azure Architecture Center, em português · 12 min de leitura
  https://learn.microsoft.com/pt-br/azure/architecture/patterns/circuit-breaker
  Os três estados com desenho, e a lista de quando não usar.

- **cockatiel** — biblioteca de TypeScript, licença MIT · consulta
  https://github.com/connor4312/cockatiel
  As quatro peças da aula, retry, limite de tempo, disjuntor e bulkhead, com exemplo de cada uma. É a do laboratório.

**marco `fallback-e-estabilidade`**

- **Jacob Gabrielson, *Avoiding fallback in distributed systems*** — Amazon Builders' Library, dez/2019 · 12 min de leitura
  https://builder.aws.com/content/3EuS9Sakq7L3VLQIF3qzfMfke1Y/avoiding-fallback-in-distributed-systems
  A história do cache que derrubou a loja, e o que fazer no lugar do plano B que ninguém testa.

## Sugeridas

**marco `timeout-e-orcamento`**

- **Martin Kleppmann, *Distributed Systems 2.3: System models*** — vídeo, em inglês · 21 min
  https://www.youtube.com/watch?v=y8f7ZG_UnGI&hl=en&persist_hl=1
  O que se pode supor sobre rede e máquinas que falham. Uma aula de universidade, calma e com desenho.

**marco `fallback-e-estabilidade`**

- **David Yanacek, *Implementação de verificações de integridade*** — Amazon Builders' Library, em português · 20 min de leitura
  https://aws.amazon.com/pt/builders-library/implementing-health-checks/
  Como um health check bem-intencionado tira a frota inteira do ar, e o raso contra o profundo.
