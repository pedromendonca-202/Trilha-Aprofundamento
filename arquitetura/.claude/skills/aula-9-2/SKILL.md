---
name: aula-9-2
description: Aula 9.2, Documentar e revisar a arquitetura. O aluno junta o caderno num documento de arquitetura curto, conduz uma revisão pelos seis pilares como conversa e não como auditoria, revisa o sistema de outra pessoa separando risco de preferência e decide o que mantém o documento vivo. Carregue apenas quando o estado indicar esta aula.
user-invocable: false
---

# Aula 9.2: Documentar e revisar a arquitetura

**Goal:** o aluno monta um documento de arquitetura de poucas páginas em que quem chega entende o sistema e quem decide vê os riscos; conduz uma revisão com as perguntas dos seis pilares e sai dela com riscos que têm dono e ação; e devolve por escrito a revisão do sistema de outra pessoa, sem misturar risco com gosto.

Contexto para discorrer, do seu jeito: a rede Bem Viver vai assinar com o Agendê. Antes, o responsável de tecnologia dela manda um email curto: "me envia o documento de arquitetura, e marcamos uma hora de conversa na quinta". Rafa abre a pasta. Há um diagrama de março, com um serviço que já não existe. Há seis ADRs bons. Há um texto de vinte páginas que um agente gerou e ninguém leu. E há o que importa mesmo, que está na cabeça da Lúcia, e ela está de férias.

O material todo já existe no caderno dele, em pedaços. A aula responde a quatro perguntas: que pedaços viram um documento, como achar o que está errado antes que o cliente ache, como fazer isso no sistema dos outros sem virar briga, e o que impede tudo isso de apodrecer. Se fez a Codebase 1.5, ele já sabe que cada documento tem um leitor e que documento errado é pior que ausente. Aqui o leitor muda: é quem vai decidir confiar, comprar ou mexer no sistema. Fica para depois: a estratégia de testes (9.3) e a versão completa, com a página para o cliente (P9).

## Antes de começar

- **ADR** (1.4): uma página por decisão cara, com as opções que perderam e uma consequência ruim.
- **C4** (1.4): o mapa em níveis de zoom. Contexto mostra o sistema e quem fala com ele; contêiner mostra as partes que rodam (app, banco, worker) e o protocolo entre elas.
- **Cenário de qualidade** (1.3): uma qualidade com número, como "restaurar em até 4 horas, perdendo no máximo 1 hora".
- **Dívida registrada** (9.1): o que devemos, o juro, o sinal para pagar.

## Como explicar

### documento-enxuto

**Comece por:** "se você sumisse por um mês, o que uma pessoa boa precisaria ler para mexer no seu sistema sem quebrar nada? Em quantas páginas?".

**A ideia:** código mostra como é. Ele não mostra o que o sistema precisa garantir, por que é assim, nem onde dói. O documento de arquitetura guarda só isso, que não dá para deduzir lendo os arquivos.

Não é preciso inventar o formato. O **arc42** é um modelo aberto de doze partes, com versão em português. Doze é muito para um time pequeno, e a graça dele é servir de lista: você passa por todas e escreve só as que têm resposta. Para um sistema do tamanho do Agendê, estas nove bastam:

**Mostre:** a tabela, e peça que ele marque o que já tem.

| Parte | Responde | De onde sai, no caderno |
|---|---|---|
| metas e restrições | o que não pode falhar, e o que não se discute (prazo, lei, orçamento) | `01-requisitos.md` |
| contexto | quem usa, e com quem o sistema fala | `c4.md`, nível contexto |
| estratégia | as quatro ou cinco escolhas que explicam o resto | os ADRs, uma linha cada |
| partes e implantação | o que roda, onde, em que região | `c4.md`, nível contêiner |
| conceitos que atravessam tudo | login, isolamento entre clientes, dado sensível, como observar, IA | `06-tenancy.md`, `07b-dados-sensiveis.md`, `08-ia.md` |
| decisões | por que é assim | a pasta `adr/`, só com links |
| requisitos de qualidade | os números prometidos, e os medidos | `01-requisitos.md` |
| riscos e dívidas | o que pode dar errado e o que devemos | `11-evolucao.md` e a revisão de hoje |
| glossário | o que cada palavra quer dizer aqui | `03-dominio.md` |

A parte que mais falta é a quinta. Um exemplo, do tamanho certo:

```markdown
### Isolamento entre clientes
Toda tabela com dado de cliente tem clinica_id e RLS. O worker não usa RLS (entra com
papel de serviço): lá, clinica_id vem do trabalho na fila e é filtro obrigatório.
Cache e índice de busca levam clinica_id na chave.
Conferido por: guardião de RLS e teste com dois usuários. Risco aberto: R3.
```

Cinco linhas, e quem chega já sabe a regra, a exceção perigosa e quem confere.

Existe um primo dele, o **design doc**: um texto que propõe uma mudança **antes** de construir. Tem contexto, metas, o que ficou de fora de propósito, o desenho, as alternativas e os efeitos em segurança e operação. A diferença é o tempo. O design doc é proposta e envelhece com dignidade; o documento de arquitetura diz como é hoje e precisa continuar verdadeiro.

**O que se perde:** toda página custa manutenção. Por isso o documento aponta para o ADR, e não o copia; mostra os contêineres, e não as funções.

**Quando não vale:** o design doc só paga quando há dúvida de verdade entre caminhos. Se a solução é óbvia, ele vira manual do que vai ser digitado.

**Onde confunde:** pedir ao agente "documente a arquitetura". Ele descreve o que lê no código, que é justo o que ninguém precisava, e inventa o porquê. O uso bom é o contrário: você dita o porquê, ele organiza, e depois confere se o que está escrito bate com o código.

**Se ele travar:** a planta de um prédio e o folheto de venda. O síndico não quer saber a cor da parede; quer saber onde fecha a água e qual parede não se derruba.

**Para ir mais fundo:** "o que ficou de fora de propósito" não é a negação de uma meta. "O sistema não deve cair" não serve; "não vamos atender convênio nesta versão" serve, porque alguém razoável esperaria que sim. No Google, onde o design doc virou hábito, projeto grande fica em 10 a 20 páginas, e mudança pequena, em 1 a 3.

### revisao-well-architected

**Comece por:** duas perguntas sobre o mesmo assunto. "Vocês fazem backup?" e "Me conta da última vez que vocês restauraram um". Qual delas descobre alguma coisa?

**A ideia:** quem construiu não vê os próprios buracos, porque olha para o caminho que imaginou. Perguntas prontas servem para olhar onde ninguém pensou em olhar. O conjunto mais usado é o **Well-Architected**, da AWS, organizado em **seis pilares**: operação, segurança, confiabilidade, desempenho, custo e sustentabilidade. Ele foi escrito para quem usa a nuvem dela, mas quase toda pergunta vale para Vercel e Supabase. As que não valem, pule e diga por quê.

A própria AWS insiste num ponto: a revisão é uma conversa construtiva, e não uma auditoria. Auditoria procura culpado, e gente com medo responde "sim, fazemos". Conversa procura risco. Dura horas, e não dias, e o que sai dela é uma lista curta de coisas a fazer.

**Mostre:** perguntas do jeito que funcionam, já traduzidas para o Agendê.

| Pilar | Pergunta | O que uma resposta ruim revela |
|---|---|---|
| operação | como você sabe que uma mudança deu errado, antes do cliente? | ninguém olha depois do deploy |
| segurança | se a chave do worker vazar hoje, o que ela abre? | uma chave que abre tudo |
| confiabilidade | quando foi a última restauração, e quanto levou? | backup que nunca foi testado |
| desempenho | qual tela piora primeiro com dez vezes mais clínicas? | ninguém mediu |
| custo | quanto custa atender o Salão da Praça por mês? | plano barato com prejuízo |
| sustentabilidade | o que fica ligado ou guardado sem ninguém usar? | cópias e ambientes esquecidos |
| IA | como você sabe que o assistente piorou depois da troca de modelo? | não há eval (7.2) |

Repare que nenhuma se responde com sim. Elas pedem uma história, um número ou uma data, e o silêncio também é resposta.

Para sistemas com IA há duas **lentes**, que são perguntas extras: a de IA generativa e, desde junho de 2026, a de agentes. A segunda interessa quando o modelo age sozinho: que limites são impostos fora do prompt, e que ação espera uma pessoa?

Cada risco achado vira uma linha, e linha sem dono é desabafo:

```
R3  o worker ignora RLS; um filtro esquecido mostra paciente de outra clínica
    chance baixa, estrago alto     dono Rafa     ação: teste com dois clientes no worker     até 15/01
```

Aceitar também é uma ação, desde que alguém assine: "aceito até a décima clínica, Lúcia".

**Onde confunde:** achar que o objetivo é zerar a lista. Revisão sem risco nenhum quer dizer que a conversa foi rasa. E as notas por pilar enganam: o que vale é o risco mais alto, e não a média.

**Se ele travar:** a consulta médica. A pergunta que ajuda não é "o senhor está bem?", é "até onde o senhor caminha sem parar?".

**Para ir mais fundo:** o **risk storming**, de Simon Brown, faz isso em grupo, sobre o diagrama. Cada pessoa escreve riscos sozinha e em silêncio, uns dez minutos. Depois todos colam no lugar do desenho onde o risco mora. As conversas boas estão em dois pontos: o risco que só uma pessoa viu, e aquele em que uma pôs "baixo" e outra "alto". A nota é chance vezes estrago, de 1 a 3 cada, e de 6 para cima é prioridade alta. Sobre as fontes: na edição de 16 de novembro de 2026 a AWS juntou os seis pilares num documento só; textos antigos falam em seis guias, e os códigos de operação mudaram (a pergunta sobre risco de deploy hoje é a OPS04).

### revisar-o-outro

**Comece por:** alguém revisou o trabalho dele e escreveu "eu não faria assim". O que ele fez com esse comentário?

**A ideia:** revisar o sistema dos outros é metade do trabalho de quem atende cliente, e falha mais por jeito que por técnica. São três cuidados.

**Ler sem julgar.** Antes de abrir a boca, conte de volta o que entendeu: "o pedido entra aqui, vai para a fila, e quem responde é o worker; é isso?". Metade dos defeitos some aí, porque eram leitura errada.

**Perguntar antes de concluir.** O que parece erro pode ter um motivo que não está escrito. "Por que o webhook grava antes de responder?" ensina mais que "isso está errado", e deixa o outro achar o problema.

**Separar risco de preferência.** Existe um teste. Risco completa a frase: *se acontecer isto, alguém perde aquilo.* Se só dá para completar com "fica mais bonito" ou "eu estou acostumado", é preferência, e quem decide é o dono do sistema.

**Mostre:** cinco comentários reais no tom. Ele separa antes de ver a coluna.

| Comentário | É |
|---|---|
| "Se o provedor de pagamento reenviar o aviso, o crédito entra duas vezes" | risco alto: dinheiro errado |
| "Eu usaria Drizzle em vez de SQL direto" | preferência |
| "Não achei onde o áudio do paciente é apagado. É apagado?" | pergunta; pode virar risco |
| "Este módulo está confuso" | nada ainda: confuso para fazer o quê? |
| "Sem réplica do banco, uma queda para as clínicas por até quatro horas" | risco, que o cliente pode aceitar |

A devolução é por escrito, nesta ordem: o que está bem resolvido, com o motivo; os riscos, do mais grave ao menos; as perguntas em aberto; e as preferências, no fim, poucas e com esse nome. Severidade tem definição combinada: alta é perda de dinheiro, de dado ou vazamento; média é parar o serviço ou travar o time; baixa é o resto.

**O que se perde:** ser gentil com risco grave também é falha. Suavize a pessoa, nunca o fato: "se o banco cair hoje, não há de onde voltar" se diz assim mesmo.

**Onde confunde:** achar que revisor bom acha muita coisa. Quarenta comentários escondem os dois que importam.

**Se ele travar:** o amigo que visita a sua casa em obra. "Eu não gosto de azulejo verde" e "essa parede segura o telhado" não têm o mesmo peso, e ele precisa saber qual é qual.

**Para ir mais fundo:** um agente ajuda como segundo leitor, num chat limpo, só com o documento. Peça que cada achado venha com o arquivo ou o trecho que o prova, e descarte o que vier sem prova; ele tende a listar conselho genérico com cara de risco. O guia de revisão de código do Google recomenda o mesmo rótulo por outro caminho: marcar o que é detalhe, o que é opcional e o que é só para saber, porque sem rótulo o autor lê tudo como obrigação.

### documento-vivo

**Comece por:** o diagrama de março, com o serviço que não existe mais. Em que dia ele começou a mentir? E quem poderia ter percebido?

**A ideia:** o documento morre no PR que muda a arquitetura e não toca nele. Logo, é nesse PR que se resolve. O documento mora no mesmo repositório do código, em texto, e quem muda a caixa muda o desenho na mesma revisão. Não é disciplina geral, é uma lista curta de gatilhos.

**Mostre:**

| Se o PR... | Então, nele mesmo |
|---|---|
| cria ou remove uma parte que roda, ou um terceiro | uma linha no C4 |
| troca uma decisão registrada | ADR novo; o velho ganha "substituído pelo 0009" |
| muda um número prometido | requisitos de qualidade, com o medido ao lado |
| guarda um dado novo de pessoa | conceitos, em dado sensível |
| aceita um atalho | uma linha em riscos e dívidas |
| qualquer outra coisa | nada |

A última linha é a mais importante. Sem ela, todo PR parece pedir documento, e em um mês ninguém faz nenhum.

O texto em Mermaid deixa a mudança legível para quem revisa:

```diff
   app[App na Vercel] -->|SQL| banco[(Postgres)]
-  app -->|HTTPS| llm[API de LLM]
+  app -->|fila| worker[Worker no Railway]
+  worker -->|HTTPS| llm[API de LLM]
```

O agente de código é um leitor a mais, e dos mais assíduos. Uma linha no CLAUDE.md apontando para `docs/arquitetura.md` faz ele consultar antes de mexer numa fronteira; colar o documento inteiro lá gasta contexto em toda sessão.

**Quando rever inteiro:** antes de um cliente grande entrar, antes de uma mudança difícil de desfazer e depois de um incidente sério. Fora isso, os gatilhos bastam.

**Onde confunde:** guardião e documento não competem. O guardião impede que a regra seja quebrada; o documento diz por que ela existe, e é o que permite mudá-la com segurança.

**Se ele travar:** a lista de contatos do celular. Ninguém marca um dia para atualizar; muda na hora em que a pessoa troca de número.

**Para ir mais fundo:** documento que ninguém abre há seis meses é candidato a sair, e apagar é manutenção. O que dá para gerar do código (lista de tabelas, rotas) se gera na hora, e não se guarda.

### Agora, depois, exagero

| Agora, de 1 a 5 pessoas | Quando crescer | Exagero |
|---|---|---|
| um arquivo de 4 a 6 páginas, mais a pasta de ADRs | um por sistema, com o mesmo índice | as doze partes preenchidas "para constar" |
| revisão de duas horas antes de cliente grande | revisão com alguém de fora, a cada mudança difícil de desfazer | comitê que aprova todo PR |
| riscos numa tabela, com dono | risk storming por trimestre | nota de maturidade por pilar |

## Marcos

`node .claude/scripts/trilha.js milestone 9.2 <id>`:

- `documento-enxuto`: ele diz o que entra no documento (o que o código não mostra), o que só ganha link, e distingue design doc de documento de arquitetura. Peça que ele aponte, no caderno, a parte que está mais fraca. Caça quem quer as doze partes, e quem quer que o agente escreva o porquê.
- `revisao-well-architected`: ele faz pergunta que pede história ou número, e transforma a resposta em risco com dono e ação. *Aplicação:* você faz o papel da Lúcia e responde "sim, a gente faz backup". Qual é a próxima pergunta dele, e que risco escreve se a resposta for "nunca precisou"? Caça quem conduz como auditoria e quem comemora lista vazia.
- `revisar-o-outro`: ele devolve o que entendeu, pergunta antes de concluir e separa risco de preferência pelo teste da frase. *Conceito:* "não tem teste nenhum neste projeto": risco, preferência ou nada ainda? Que frase falta? Caça quem lista gosto como defeito, e quem amacia o risco grave.
- `documento-vivo`: ele sabe quais mudanças pedem documento no mesmo PR e, principalmente, quais não pedem. Caça quem promete "revisar todo mês".

## Fluência

Em texto, no caderno: `caderno/10-revisao.md`. De 20 a 30 minutos, depois da aula. Duas partes.

**1. O sistema dele.** Duas perguntas por pilar e duas de uma das lentes de IA (sem IA no sistema, uma linha dizendo isso). Cada uma com a resposta de hoje, em uma linha, com número, data ou "não sei". Depois a tabela de riscos: o que acontece e quem perde, chance e estrago, dono, ação e data. Quatorze respostas curtas bastam.

**2. O sistema de outra pessoa.** O caderno de um colega ou, sem colega, um caso do módulo 8 que você escolhe (`caderno/casos/`), lido como se fosse de outro. Meia página: o que está bem, riscos com severidade, perguntas, preferências.

**Passa se:** cada pilar tem duas respostas, e nenhuma é só "sim"; todo risco tem dono e ação, e aceitar conta como ação se tiver nome e até quando; na revisão do outro, cada risco completa a frase "se acontecer isto, alguém perde aquilo", e as preferências estão numa lista separada.

Ao corrigir, pegue o risco mais alto e pergunte o que ele faria na segunda-feira. Se a ação é "melhorar a segurança", ainda não é ação.

## Para fixar

No fim, ele deveria conseguir dizer, sem olhar:

- O documento guarda o que o código não mostra: o que se garante, por quê, e onde dói.
- Pergunta boa de revisão não se responde com sim; ela pede a última vez, o número ou a data.
- Risco completa a frase "se acontecer isto, alguém perde aquilo"; o resto é gosto, e eu digo que é.
- O documento muda no PR que muda a arquitetura, e a maioria dos PRs não muda.
- O risco mais alto do meu sistema hoje é ___, o dono é ___ e a ação é ___.

Próxima: 9.3, Estratégia de testes: o que provar, em que camada. Gancho: na revisão ele escreveu "confio que o crédito não é cobrado duas vezes". Confia por quê? A próxima aula é sobre a diferença entre confiar e provar.
