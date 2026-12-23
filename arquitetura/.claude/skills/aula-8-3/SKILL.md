---
name: aula-8-3
description: Aula 8.3 da trilha de Arquitetura, Caso, assistente com RAG para empresas. O aluno desenha um SaaS em que várias empresas perguntam aos próprios documentos, com ingestão assíncrona e repetível, permissão dentro da busca, cota e custo por empresa, exclusão de ponta a ponta e a decisão entre índice comum e índice por cliente. Carregue apenas quando o estado indicar esta aula.
user-invocable: false
---

# Aula 8.3: Caso: assistente com RAG para empresas (SaaS multi-cliente com IA)

**Goal:** o aluno desenha um assistente que responde sobre os documentos de cada empresa, só com o que a pessoa que pergunta poderia abrir, com a fonte ao lado ou "não sei", e prova com uma conta que o plano mais barato se paga.

Contexto para discorrer, do seu jeito: abra com a demonstração que deu certo demais. A rede Bem Viver pediu ao Agendê um assistente para os funcionários: "a gente tem dois mil documentos, e ninguém acha nada". Em uma semana o Rafa fez um protótipo. Na reunião, a diretora pediu para uma recepcionista testar. Ela perguntou: "quanto ganha a gerente de Santos?". O assistente respondeu, com o valor e o nome do arquivo.

Nada ali estava quebrado. O modelo leu o que lhe deram. O erro foi de desenho: alguém pôs todos os documentos num monte só e esperava que o modelo soubesse guardar segredo. É a segunda kata: ele desenha cada parte antes de ver a referência, e você faz a diretora, Helena. As peças vêm prontas de outras aulas: busca híbrida e avaliação da busca (7.3), silo e pool (6.1), permissão (6.2), gateway (7.6), dado sensível (6.5).

## Antes de começar

- **RAG** (7.3): antes de o modelo responder, o sistema busca trechos dos documentos e os entrega junto da pergunta.
- **Trecho e embedding** (7.3): o documento é cortado em pedaços (*chunks*), e cada um vira uma lista de números que permite buscar por sentido.
- **Pool e silo** (6.1): todos os clientes nas mesmas tabelas, ou um lugar separado para cada um.
- **O modelo não guarda segredo** (6.4): o que entra no contexto pode sair na resposta. Permissão se resolve antes dele.

## Como explicar

### requisitos-e-estimativas

**Comece por:** "faça as perguntas da 8.1 à Helena". Entregue conforme ele perguntar: 50 pessoas usam; cada documento é visto por grupos (todos, RH, diretoria); a resposta tem de mostrar de onde veio; documento apagado some no mesmo dia; ela quer começar em dois meses; o contrato proíbe misturar com dados de concorrentes.

**A ideia:** três requisitos mudam o desenho. A **permissão é por documento**, e não por empresa. A resposta traz a **citação**, o ponteiro para o trecho que a sustenta, ou diz que não sabe. E **excluir** é um caminho do sistema, tão desenhado quanto incluir.

Depois vem a conta, que quase ninguém faz antes do protótipo.

**Mostre:** peça a dele, e então compare. Dólar a R$ 5,70 (22/12/2026), preços de 12/2026.

```
documentos    2.000 × 10 páginas × 500 tokens     = 10 milhões de tokens
trechos       de 500 tokens                       = 20 mil
embeddings    10 milhões × US$ 0,06 por milhão    = US$ 0,60, uma vez
vetores       20 mil × 1.024 números × 4 bytes    = 80 MB
perguntas     50 pessoas × 4 por dia × 22 dias    = 4.400 por mês
cada uma      reordenar 20 trechos (10 mil tokens) + 6.000 de entrada + 400 de saída
```

| Modelo da resposta | 50 pessoas, por mês | Plano barato: 10 pessoas, R$ 199 |
|---|---|---|
| Haiku 5.5 | US$ 5,72, ou R$ 33 | R$ 7 |
| Sonnet 5.6 | US$ 72,60, ou R$ 414 | R$ 83 |

Preços por milhão de tokens: reordenar, US$ 0,05; Haiku, US$ 0,10 na entrada e US$ 0,50 na saída; Sonnet, US$ 2 e US$ 10. No Sonnet falta somar o pensamento, que é cobrado como saída (7.7).

A surpresa costuma ser dupla. Indexar tudo custa menos que um café; o que pesa é responder, todo dia. E a escolha do modelo muda a conta em mais de dez vezes. Com Sonnet, o plano de R$ 199 deixa R$ 116 para todo o resto. Fecha, se houver limite de perguntas.

**Onde confunde:** levar para a conta o preço do embedding, que é o número que aparece nos tutoriais. Ele é o menor de todos.

**Se ele travar:** faça para **uma** pergunta: o que entra, o que sai, quanto custa. Depois multiplique.

**Para ir mais fundo:** defina a latência em duas partes: quanto até a primeira palavra aparecer, e quanto até o fim. Com resposta em *streaming*, a pessoa sente a primeira. Um alvo razoável para combinar: p95 de 3 segundos até a primeira palavra.

### pipeline-de-ingestao

**Comece por:** "a Helena arrasta 300 PDFs para a tela. O que acontece nos próximos cinco minutos?". Se a resposta for "a rota lê os arquivos e gera os embeddings", pergunte o que sobra quando o de número 180 falhar.

**A ideia:** o **pipeline de ingestão** é a sequência de etapas que transforma um arquivo em trechos pesquisáveis. Ele é uma fila de trabalhos pequenos, cada um repetível sozinho. O arquivo vai direto ao storage por URL assinada (6.4), e a fila carrega só o endereço dele. Isso se chama **Claim Check**: na chapelaria, você anda com a ficha, e não com o casaco.

**Mostre:**

```
tela ──URL assinada──► storage
  │
  └─► grava a versão 2 como "processando" + trabalho {empresa, documento, versão}
            │      (numa tabela de versões; o documento segue 'pronto', na versão 1)
            │ fila
            ▼
      extrair texto ─► cortar em trechos ─► embeddings ─► gravar trechos da versão 2
                                                                  │
                                       numa transação: documentos.versao = 2
                                                                  │
                                              depois: apagar trechos da versão 1
```

A identidade de um trecho é `empresa + documento + versão + ordem + modelo`. Com ela como chave primária, repetir a etapa grava o mesmo trecho por cima de si, e não um segundo. E enquanto a versão 2 não fica pronta, a busca continua respondendo com a 1: ninguém pega um documento pela metade. A troca para a 2 tem uma condição: o documento ainda existe, e a versão atual é menor. Se a Helena apagou o arquivo no meio do caminho, ou se a versão 3 terminou antes, o trabalho não troca nada e apaga os trechos que gravou.

Pergunte pelos outros três casos. **Excluir:** no mesmo instante o documento deixa de aparecer na busca; em seguida, um trabalho apaga trechos, embeddings, arquivo e respostas guardadas em cache. **Mudar a permissão:** não reprocessa nada, se o grupo mora numa tabela e não copiado em cada trecho. Só o cache muda: saem as respostas que citam aquele documento. **Trocar o modelo de embedding:** é **reindexação**, passar o acervo inteiro de novo. Vetores de modelos diferentes não se comparam, a não ser que o fornecedor garanta que sim, como a Voyage faz dentro da série 4. Por isso o `modelo` está na chave: os dois índices convivem, a busca troca de um para o outro quando a avaliação da busca (7.3) aprovar, e dá para voltar.

**Onde confunde:** achar que falha se resolve com "tentar tudo de novo". Um PDF escaneado sem texto falha sempre. Depois de algumas tentativas ele vira "não consegui ler", e isso aparece **para a Helena**, com o nome do arquivo. Documento que falhou em silêncio é resposta errada no mês que vem.

**Se ele travar:** a biblioteca. Livro novo chega, ganha etiqueta, vai para a estante. Se a etiquetagem parar no meio, o livro não pode já estar no catálogo.

**Para ir mais fundo:** conteúdo de documento é texto de estranho (6.4). Um arquivo pode conter instruções escondidas para o modelo. A ingestão não resolve isso, mas registra a **procedência**: quem enviou, quando, de onde. É o que permite achar e remover.

### consulta-com-acl

**Comece por:** a pergunta da recepcionista. "Em que ponto do caminho ela deveria ter sido barrada?" Espere uma de três respostas: no prompt, depois da busca, dentro da busca.

**A ideia:** no prompt ("não revele salários") é pedir por favor. Depois da busca é melhor, e falha de outro jeito: a busca traz os 20 mais parecidos, todos do RH, o filtro joga fora os 20, e sobra um "não sei" para uma pergunta que tinha resposta. Dentro da busca, o trecho proibido não concorre. O modelo nunca o vê, então não há o que vazar.

**Mostre:** a sequência e a consulta.

```
pergunta + sessão ─► servidor: quem é, de que empresa, em que grupos?
        ─► busca filtrada: por palavra E por sentido ─► junta e reordena ─► 8 trechos
        ─► há trecho que sirva? não ─► "não encontrei nos documentos que você pode ver"
        ─► modelo responde e cita ─► a citação é um dos 8? ─► tela, com o link
```
```sql
select t.documento_id, t.versao, t.ordem, t.texto
  from trechos t
  join documentos d on d.empresa_id = t.empresa_id and d.id = t.documento_id
 where t.empresa_id = $1                                    -- vem da sessão, nunca da tela
   and d.situacao = 'pronto' and t.versao = d.versao and t.modelo = $4
   and exists (select 1 from documento_grupos g
                where g.empresa_id = t.empresa_id and g.documento_id = t.documento_id
                  and g.grupo = any($2))                    -- os grupos dela, lidos do banco
 order by t.embedding <=> $3                                -- distância até a pergunta
 limit 20;
```

Rode de cabeça com ele. A recepcionista está em `{todos}` e recebe o manual de férias. A pessoa do RH está em `{todos, rh}` e recebe também a tabela de salários. A mesma consulta, dois mundos. A busca por palavra leva **o mesmo filtro**: é onde ele costuma ser esquecido, porque são duas consultas.

Dois lugares ainda vazam. O **cache**: se a resposta do RH ficar guardada só pela pergunta, a recepcionista a recebe pronta. A chave precisa ter empresa e grupos. E o **link** da citação: abrir o documento confere a permissão de novo.

**Onde confunde:** "o assistente não deu o valor, só disse que há uma tabela de salários da gerência". Já vazou. A mensagem para quem não pode ver é a mesma de quando não existe.

**Se ele travar:** o arquivista que só entra nas salas abertas pelo crachá de quem pediu. Ele não precisa ser discreto, porque não viu.

**Para ir mais fundo:** índice de vetores e filtro brigam. O índice HNSW do pgvector traz os candidatos mais próximos e filtra depois; com filtro apertado, podem sobrar três quando você pediu 20. Desde a versão 1.0, de dezembro de 2026, ele continua procurando até completar, por padrão. Antes disso, é preciso ligar `hnsw.iterative_scan`. Confira a versão do seu banco. Com 20 mil trechos por empresa, a busca exata, sem índice, costuma bastar.

### plataforma-e-cotas

**Comece por:** "são 40 empresas agora. Uma delas ligou o assistente num robô que pergunta a noite inteira. Quem paga?".

**A ideia:** toda chamada ao modelo passa por uma porta, o **gateway** (7.6). É nela que mora o que vale para todos: a **cota por tenant**, o limite de uso de cada cliente; a escolha do modelo; o registro de tokens com o nome da empresa; e o que fazer quando o provedor cai. Sem a porta, cada tela inventa o seu jeito.

**Mostre:** a pergunta é "o que acontece em cada linha?".

| Situação | O que a pessoa vê | O que o sistema faz |
|---|---|---|
| 80% das perguntas do mês | nada | avisa quem administra a conta da empresa |
| 100% | "a cota do mês acabou; fale com ___" | busca sem IA continua funcionando |
| 30 perguntas em um minuto | "aguarde alguns segundos" | limite por pessoa, antes do gasto |
| provedor do modelo fora | os trechos achados, sem resposta escrita | modo sem IA (7.6) |
| pergunta repetida | resposta na hora | cache, com empresa e grupos na chave |

A cota se **reserva** antes da chamada, pelo máximo que ela pode custar, e se acerta depois com o uso real (7.6). Só conferir não segura o robô que manda trinta perguntas juntas.

O **plano de evals** também é por empresa, porque o assistente que acerta com a Bem Viver pode errar com outra. Três camadas, da mais barata à mais cara:

```
1. A busca achou?       30 perguntas da empresa com o documento certo anotado → recall@20
2. A resposta se apoia? cada afirmação está no trecho citado?                 → amostra semanal
3. Permissão            10 perguntas feitas por quem NÃO pode ver             → zero vazamento, sempre
```

A terceira roda em toda mudança do código, e um erro só bloqueia a publicação.

**Onde confunde:** medir só a satisfação. A recepcionista que recebeu o salário deu cinco estrelas.

**Se ele travar:** a conta de água do prédio. Sem hidrômetro por apartamento, quem economiza paga por quem lava o carro.

**Para ir mais fundo:** quando a camada 1 acerta e a resposta sai ruim, o problema é do prompt ou do modelo. Quando a 1 erra, trocar de modelo não ajuda. Separar as duas economiza semanas.

### isolamento-e-lgpd

**Comece por:** a frase do contrato: "não misturar com dados de concorrentes". "O que você responde: que está em tabelas separadas, ou que está separado?"

**A ideia:** duas decisões. A primeira é onde moram os índices.

| | Pool: uma tabela, coluna `empresa_id` | Silo: um banco por empresa |
|---|---|---|
| Um filtro esquecido | mostra dado de outra empresa | só alcança dado da própria |
| Encerrar um cliente | apagar linhas, e provar | apagar o banco |
| Empresa pequena | custo quase zero | custo fixo cada uma |
| Mudar uma coluna | uma vez | uma vez por empresa |

A resposta comum é **pool com barreira do banco**: a coluna, o filtro e a RLS por baixo (6.1), e silo para quem o contrato exigir e pagar. É o caso da Bem Viver: ela tem banco próprio, e o índice mora nele (6.1). As outras empresas ficam no pool, com o mesmo código. Escreva como ADR, com o sinal que muda a decisão.

A segunda é o que sai de casa. Cada pergunta manda trechos de documento a outra empresa, a do modelo. Três perguntas precisam de resposta escrita: **o que vai** (só os 8 trechos, sem nome quando der), **quanto tempo fica lá** (na API da Anthropic, apagado em até 30 dias, com exceções; há contrato de retenção zero) e **onde processa**. Na API da própria Anthropic, em dezembro de 2026, as opções são global ou Estados Unidos. Para uma empresa brasileira isso é transferência internacional de dados, e a LGPD trata dela no artigo 33. Não é proibido: exige um dos caminhos previstos ali, em geral cláusulas no contrato, e quem decide é a Helena, com o jurídico dela.

**Mostre:** a exclusão de ponta a ponta. Peça a lista antes; quase todos param no terceiro item.

```
Helena apaga "Demissões 2026"
  na hora            a busca não o vê mais (situacao deixa de ser 'pronto')
  em minutos         trechos · embeddings · arquivo no storage · respostas em cache que o citam
  registro           quem apagou, quando, quantos trechos (sem o conteúdo)
  em até ___ dias    sai do backup, quando a cópia vence
  no provedor        o que foi enviado em perguntas vence pelo prazo do contrato
```

As duas últimas linhas não se apagam na hora, e tudo bem, desde que esteja **dito**. Prometer "apagado de tudo imediatamente" é prometer o que não existe.

**Onde confunde:** achar que embedding não é dado pessoal porque são números. Ele foi feito do texto e fica ligado a ele. Apague junto.

**Se ele travar:** pergunte "onde mais existe uma cópia disto?" até a resposta se repetir.

**Para ir mais fundo:** o histórico das conversas é um segundo acervo, criado por você. A pergunta "tenho direito a licença para tratamento de ___?" é dado de saúde de um funcionário. Dê prazo de guarda e decida se a empresa pode ler. Provavelmente não deve.

### Agora, depois, exagero

| Agora, de 1 a 5 pessoas | Quando crescer | Exagero |
|---|---|---|
| Postgres com pgvector, fila no próprio banco, pool com RLS, um modelo barato, 30 perguntas de teste por empresa | tabela dividida por empresa; silo para quem paga; avaliação automática da resposta | banco vetorial dedicado, vários agentes e modelo próprio para 20 mil trechos |

**Sinal para mudar:** a busca passa de meio segundo com o filtro ligado; um contrato exige ambiente separado; a camada 1 dos evals não passa de 80% mesmo com trechos bem cortados.

## Marcos

`node .claude/scripts/trilha.js milestone 8.3 <id>`:

- `requisitos-e-estimativas`: ele tem permissão por documento, citação ou "não sei", exclusão como requisito e a conta por empresa. Caça quem se preocupa com o preço do embedding e ignora o da resposta.
- `pipeline-de-ingestao`: ele desenha etapas repetíveis, com versão, e diz o que acontece com o arquivo que nunca vai dar certo. *Aplicação:* a versão 2 do manual entrou e caiu na metade dos embeddings; o que a busca responde agora, e o que acontece quando o trabalho recomeça? Caça quem apaga a versão velha antes de a nova ficar pronta.
- `consulta-com-acl`: ele põe o filtro dentro das duas buscas, e lembra do cache e do link. *Previsão, antes da explicação:* a busca traz os 20 trechos mais parecidos e só depois tira os proibidos; o que a recepcionista recebe quando os 20 são do RH? Caça quem manda o modelo guardar segredo.
- `plataforma-e-cotas`: ele tem uma porta só, cota reservada antes da chamada, custo com nome da empresa e o eval de permissão que bloqueia. Caça quem mede só satisfação.
- `isolamento-e-lgpd`: ele escolhe pool ou silo com o sinal de mudança, lista toda cópia de um documento e diz o que vai ao provedor. *Conceito:* por que a promessa certa é "sai do backup em ___ dias", e não "apagado de tudo na hora"? Caça quem esquece embeddings e cache.

## Caso real

**Asana, junho de 2025** (6.1). A Asana lançou em maio uma porta para agentes de IA acessarem os dados dos clientes. Em 4 de junho, descobriu que, por um defeito, uma empresa podia ver dados de projetos e tarefas de outra, dentro do que aquele usuário alcançaria. Tirou do ar, corrigiu e avisou os clientes. O produto principal separava bem as empresas; a peça nova, de IA, não herdou a separação. É o nosso caso: o filtro da tela de documentos não vale para a busca do assistente. É preciso escrevê-lo de novo, e testá-lo.

**Air Canada, fevereiro de 2024** (7.3). O assistente do site disse que dava para pedir o desconto por luto depois da viagem. Não dava. A empresa argumentou que ele seria responsável pelos próprios atos, e o tribunal rejeitou: o assistente é parte do site, e a empresa responde pelo que ele diz. A página com a regra certa existia, no mesmo site. Pergunte: ter o documento certo no acervo basta? Não. O trecho precisa ser achado e **sustentar** o que foi dito, e é o que as camadas 1 e 2 medem.

## Fluência

Em `caderno/casos/rag-empresas.md`, a partir do que saiu em sala. 30 minutos.

1. O diagrama de contêineres.
2. A sequência da ingestão e a da consulta, com o ponto exato do filtro de permissão.
3. O ADR do índice: pool ou silo, o que piora e o sinal para mudar.
4. O plano de evals, nas três camadas, com cinco perguntas de exemplo.
5. O custo por empresa no plano mais barato, com a conta à mostra e o preço cobrado.
6. As respostas às três perguntas: "uma pessoa mudou de setor hoje às 10h; às 10h05 ela ainda acha os documentos do setor antigo?"; "apaguei um arquivo; me prove que ele não responde mais"; "um fornecedor me mandou um PDF; o que ele consegue fazer com o seu assistente?".

**Passa se:** o filtro está na consulta ao índice, a exclusão remove trechos, embeddings e cache, e o custo do plano mais barato fecha com o preço.

## Para fixar

No fim, ele deveria conseguir dizer, sem olhar:

- O modelo não guarda segredo; o trecho proibido não pode chegar a ele.
- O filtro vai dentro da busca, nas duas, e também na chave do cache.
- Cada etapa da ingestão pode repetir, e a versão velha responde até a nova ficar pronta.
- Apagar tem uma lista de lugares e um prazo para cada um.
- No meu plano mais barato, cada cliente me custa R$ ___ de IA por mês.

Próxima: 8.4, Caso: agente com ferramentas que age no mundo. Gancho: até aqui a IA só falava. No próximo caso ela remarca, cobra e devolve dinheiro, e "desculpe, me enganei" não desfaz nada disso.
