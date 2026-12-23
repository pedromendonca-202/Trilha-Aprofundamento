# Referências, aula 5.3

Formato dos itens: bullet de três linhas, título, link, por que vale. É esse formato
que o `REFERENCIAS.md` da raiz lê. A prosa fora dos bullets é instrução para você,
o tutor, e não chega ao aluno.

Não há caso real nesta aula: a busca não achou um relatório público, de empresa nomeada,
sobre saga ou escrita dupla. Não invente um. As páginas foram abertas em 22 e 23/12/2026.

## Citadas

Link solto no parágrafo em que o assunto aparece. Sem convite, sem cerimônia, sem parar a aula.

**marco `outbox`**

- **Chris Richardson, *Pattern: Transactional outbox*** — microservices.io · 5 min de leitura
  https://microservices.io/patterns/data/transactional-outbox.html
  O problema e a solução numa página, com o aviso de que a mensagem pode sair mais de uma vez.

- **Confluent, *What is the Transactional Outbox Pattern?*** — vídeo, em inglês, fev/2024 · 6 min
  https://www.youtube.com/watch?v=5YLpjPmsPCA&hl=en&persist_hl=1
  A escrita dupla e a caixa de saída desenhadas. Pule o que for específico do Kafka.

**marco `saga-e-compensacao`**

- **Microsoft, *Padrão de projeto Saga*** — Azure Architecture Center, em português · 12 min de leitura
  https://learn.microsoft.com/pt-br/azure/architecture/patterns/saga
  Os três tipos de passo (com volta, pivô, só para a frente) e orquestração contra coreografia.

- **Microsoft, *Padrão de Transação Compensatória*** — Azure Architecture Center, em português · 8 min de leitura
  https://learn.microsoft.com/pt-br/azure/architecture/patterns/compensating-transaction
  O que ninguém conta sobre desfazer: também falha, também se repete, e nem sempre volta ao estado de antes.

**marco `execucao-duravel`**

- **DBOS, *Durable Workflows in TypeScript*** — documentação, licença MIT · 15 min de leitura
  https://docs.dbos.dev/typescript/tutorials/workflow-tutorial
  A ferramenta do laboratório: como a função é retomada e por que tem de ser determinística.

- **DBOS, *Versioning & Upgrading TypeScript Workflow Code*** — documentação · 8 min de leitura
  https://docs.dbos.dev/typescript/tutorials/upgrading-workflows
  Como publicar código novo com workflows no meio do caminho. Leia antes do primeiro deploy, não depois.

**marco `escolher-mecanismo`**

- **Vercel, *Workflows*** — documentação · 10 min de leitura
  https://vercel.com/docs/workflows
  A mesma ideia dentro da Vercel, sem servidor próprio. Compare com o DBOS para o seu caso.

## Sugeridas

**marco `saga-e-compensacao`**

- **Caitie McCaffrey, *Applying the Saga Pattern*** — palestra na GOTO 2015, em inglês · 34 min
  https://www.youtube.com/watch?v=xDuwrtwYHu8&hl=en&persist_hl=1
  A melhor explicação em vídeo, com a viagem de avião, hotel e carro, e o que muda quando o desfazer falha.

**marco `execucao-duravel`**

- **Hello Interview, *Temporal In System Design Interviews*** — vídeo, em inglês, dez/2026 · 17 min
  https://www.youtube.com/watch?v=xKgx4XykUp0&hl=en&persist_hl=1
  O Temporal, um dos mais usados da família, explicado para quem vai desenhar um sistema com ele.
