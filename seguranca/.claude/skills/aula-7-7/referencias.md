# Referências, aula 7.7

Formato dos itens: bullet de três linhas, título, link, por que vale. É esse formato que o `REFERENCIAS.md` da raiz lê. A prosa fora dos bullets é instrução para você, o tutor, e não chega ao aluno.

Três cuidados para a aula inteira. O texto de Kettle é a fonte de quase tudo aqui; ele é longo e técnico, então cite sempre a seção, nunca "leia o artigo". A página da PortSwigger Research responde 404 a requisições `HEAD` e 200 a `GET` (foi conferida com `GET`); se o aluno disser que o link "deu erro" num verificador, é isso. E a parte de defesas é revisão: a aula dona é a Arquitetura 4.2 (Transações e isolamento). Se ele fez, não reabra os níveis de isolamento; se não fez, a página do Postgres basta para hoje.

## Citadas

Link solto no parágrafo em que o assunto aparece. Sem convite, sem cerimônia, sem parar a aula.

**marco `janela`**

- **PortSwigger Web Security Academy, *Race conditions*, seção "Limit overrun race conditions"** — portswigger.net · ~4 min de leitura (a seção)
  https://portswigger.net/web-security/race-conditions#limit-overrun-race-conditions
  A janela entre checar e usar desenhada passo a passo, com a lista de limites que se ultrapassam (vale-presente, cupom, avaliação, saque).

- **James Kettle, *Smashing the state machine: the true potential of web race conditions*, seção "Race condition fundamentals"** — PortSwigger Research, 09/08/2023 · ~3 min de leitura (a seção)
  https://portswigger.net/research/smashing-the-state-machine#fundamentals
  O resumo de quem criou a técnica, incluindo a frase sobre Node: sistemas single-thread ficam um pouco menos expostos, mas continuam vulneráveis. É a resposta da pergunta de previsão; cite depois que ele responder.

**marco `pacote-unico`**

- **James Kettle, *Smashing the state machine*, seção "Single-packet attack"** — PortSwigger Research, 09/08/2023 · ~6 min de leitura (a seção)
  https://portswigger.net/research/smashing-the-state-machine#single-packet-attack
  A técnica e a tabela de medição: 20 requisições de Melbourne a Dublin, espalhamento mediano de 4 ms com last-byte sync e de 1 ms com pacote único; numa falha real, 30 segundos contra mais de duas horas.

- **PortSwigger Web Security Academy, *Race conditions*, seção "Detecting and exploiting limit overrun race conditions with Burp Repeater"** — portswigger.net · ~3 min de leitura (a seção)
  https://portswigger.net/web-security/race-conditions#detecting-and-exploiting-limit-overrun-race-conditions-with-burp-repeater
  Como o Burp escolhe a técnica (last-byte sync no HTTP/1, pacote único no HTTP/2) e por que mandar 20 a 30 requisições em vez de duas.

**marco `defesas-revisao`**

- **PostgreSQL Documentation, *13.2. Transaction Isolation*, seção "Read Committed Isolation Level"** — postgresql.org, versão atual · ~6 min de leitura (a seção)
  https://www.postgresql.org/docs/current/transaction-iso.html#XACT-READ-COMMITTED
  O parágrafo que sustenta o UPDATE condicional: a segunda transação espera a primeira e reavalia o `WHERE` sobre a versão atualizada da linha. A seção de SERIALIZABLE, logo abaixo, traz o `40001` e a obrigação de repetir.

- **PostgreSQL Documentation, *13.3. Explicit Locking*, seção "Row-Level Locks"** — postgresql.org, versão atual · ~4 min de leitura (a seção)
  https://www.postgresql.org/docs/current/explicit-locking.html#LOCKING-ROWS
  O que `FOR UPDATE` trava e até quando.

- **James Kettle, *Smashing the state machine*, seção "Defence"** — PortSwigger Research, 09/08/2023 · ~2 min de leitura (a seção)
  https://portswigger.net/research/smashing-the-state-machine#defence
  As quatro regras: não misturar dado de fontes diferentes, mudança de estado atômica numa transação, restrição única como defesa em profundidade, e não usar uma camada de armazenamento para proteger outra.

A pergunta de conceito (transação com SELECT simples) tem a resposta no parágrafo da Read Committed: um SELECT sem `FOR UPDATE` vê o que estava confirmado quando a consulta começou, e não trava nada. Mostre o parágrafo depois da resposta dele.

**marco `alem-do-saldo`**

- **James Kettle, *Smashing the state machine*, seção "Methodology"** — PortSwigger Research, 09/08/2023 · ~8 min de leitura (a seção)
  https://portswigger.net/research/smashing-the-state-machine#methodology
  Prever, sondar, provar: que objetos têm controle de segurança, que rotas escrevem neles, como o estado é guardado, se a rota edita ou acrescenta, e a recomendação de usar o método mesmo com o código aberto.

- **PortSwigger Web Security Academy, *Race conditions*, seção "Partial construction race conditions"** — portswigger.net · ~3 min de leitura (a seção)
  https://portswigger.net/web-security/race-conditions#partial-construction-race-conditions
  O objeto criado em duas instruções e o instante em que ele existe sem o campo que o protege: é a pergunta de aplicação do marco.

**caso real**

- **Egor Homakov, *Hacking Starbucks for unlimited coffee*** — sakurity.com, 21/05/2015 · ~4 min de leitura
  https://sakurity.com/blog/2015/05/21/starbucks.html
  A corrida na transferência entre cartões-presente, com as duas sessões, o pseudocódigo do ataque e a sexta tentativa que deu certo.

O texto diz que "o único jeito certo" é a trava pessimista (`FOR UPDATE`). Corrija com cuidado: é um jeito certo, não o único; o UPDATE condicional e a restrição única também fecham. E não deixe o caso virar modelo de conduta: ele testou em produção de terceiro, e a resposta da empresa foi falar em fraude. A 1.4 já disse onde se testa.

## Sugeridas

**marco `pacote-unico`**

- **James Kettle, *Smashing the State Machine: The True Potential of Web Race Conditions*** — Black Hat, YouTube, palestra da Black Hat USA 2023 · 38 min 11 s no total, trecho de 5 min 37 s, de 6:22 a 11:59 (capítulo "The single packet attack")
  https://www.youtube.com/watch?v=VzqG_-a8_Jo&t=382&hl=en&persist_hl=1
  O próprio autor mostrando o jitter, o last-byte sync e o pacote único, com os diagramas da pesquisa.

Ofereça depois que ele explicar o jitter com as palavras dele. Corte em 11:59, onde começa a metodologia.

**fechamento**

- **James Kettle, *Smashing the State Machine: The True Potential of Web Race Conditions*, palestra inteira** — Black Hat, YouTube, Black Hat USA 2023 · 38 min 11 s
  https://www.youtube.com/watch?v=VzqG_-a8_Jo&hl=en&persist_hl=1
  Sub-estados, pacote único, metodologia, os casos (GitLab, Devise) e a demonstração ao vivo: a aula inteira contada por quem fez a pesquisa.

Um só no fechamento. Existe também a versão da DEF CON 31 (42 min), com o mesmo conteúdo; a da Black Hat é mais curta e tem capítulos.
