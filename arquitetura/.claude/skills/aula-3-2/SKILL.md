---
name: aula-3-2
description: Aula 3.2, Contratos e versionamento. O aluno escreve o contrato de uma API e de um evento antes do código, separa mudança compatível de quebradora na entrada e na resposta, escolhe como versionar e aposentar, põe a máquina para acusar a quebra antes do merge e trata o esquema do banco como contrato no deploy e no rollback. Carregue apenas quando o estado indicar esta aula.
user-invocable: false
---

# Aula 3.2: Contratos e versionamento

**Goal:** o aluno olha uma mudança em API, evento ou tabela e diz se ela quebra alguém, com o motivo; escolhe um plano para cada quebra; e deixa uma verificação automática no lugar da própria memória.

Contexto para discorrer, do seu jeito: abra com a rede Bem Viver, que ligou o sistema dela ao Agendê em março. Lê a lista de consultas toda noite e monta a escala. Em agosto, Rafa pede ao agente para "arrumar os nomes": `observacao` vira `nota`, e a consulta em que o paciente não veio ganha a situação `faltou`. Os testes passam, a tela do Agendê funciona. Na manhã seguinte, a escala das quarenta clínicas sai vazia. O programa da Bem Viver parou na primeira `faltou`, uma palavra que não conhecia, e quem o escreveu já saiu da empresa.

O código do Agendê está certo. O que quebrou foi uma promessa que Rafa nem sabia ter feito. Contrato é tudo aquilo de que o outro lado já depende: o seu código você troca hoje; o do cliente, ele troca quando puder. Esta aula é sobre mudar o seu lado sem esperar pelo dele.

Quem fez a trilha de Codebase viu a ideia de contrato e as versões convivendo (2.2), e a mudança em três publicações (2.5). Retome em uma frase e siga; aqui entram a API para gente de fora, o evento, o prazo e o rollback. Fica para depois: entregar o evento para fora com segurança (3.3).

## Antes de começar

- **Quem consome** (3.1): tela sua muda com você; parceiro muda quando pode.
- **Evento** (2.4): o anúncio de algo que já aconteceu.
- **Deploy e rollback:** publicar a versão nova; voltar para a anterior quando algo dá errado. Enquanto se troca uma pela outra, as duas atendem ao mesmo tempo.
- **CI:** a máquina que roda as verificações a cada mudança, antes de ela entrar.

## Como explicar

### contrato-primeiro

**Comece por:** "se a Bem Viver perguntar hoje o que ela pode esperar da nossa API, o que você manda? O link do código?" Em geral, a resposta é um exemplo de JSON colado no chat.

**A ideia:** escreva o contrato **antes** do código, num formato que gente e máquina leem. Para API HTTP, é o **OpenAPI**, um arquivo que diz endereços, parâmetros, formatos e erros. Com ele, o parceiro começa antes de você terminar, o agente gera os dois lados a partir da mesma fonte, e a máquina compara a versão de hoje com a de ontem. O contrato escrito depois só descreve o que saiu.

**Mostre:** um pedaço do contrato da lista de consultas.

```yaml
openapi: 3.1.0
info: { title: Agendê, version: 2026-12-01 }
paths:
  /agendamentos:
    get:
      operationId: listarAgendamentos
      parameters:
        - { name: limite, in: query, schema: { type: integer, default: 50, maximum: 100 } }
        - { name: cursor, in: query, schema: { type: string } }
      responses:
        '200':
          description: Uma página de agendamentos
          content:
            application/json:
              schema:
                type: object
                required: [itens]
                properties:
                  itens: { type: array, items: { $ref: '#/components/schemas/Agendamento' } }
                  proximoCursor: { type: string, description: Ausente na última página }
```

O `Agendamento` fica descrito mais abaixo no mesmo arquivo, em `components`. Três escolhas ali custam pouco hoje e caro depois:

- **Objeto por fora, e não a lista pura.** Em `{ "itens": [...] }` cabe um campo novo amanhã. Em `[...]`, não cabe nada.
- **Página desde o primeiro dia.** Quem recebia tudo e passa a receber 50 perde o resto sem erro nenhum.
- **Cursor, e não número de página.** Você lê a página 1, alguém marca uma consulta no começo da lista, tudo anda uma casa, e o último item da página 1 reaparece na 2. O **cursor** é um marcador de "continue depois deste": `where (inicio, id) > ($1, $2) order by inicio, id limit 50`. Entregue-o como texto opaco, para ninguém montar o seu na mão.

O erro também tem formato, o **Problem Details** (RFC 9457):

```
HTTP 409   Content-Type: application/problem+json
{ "type": "https://agende.test/erros/horario-ocupado",
  "title": "Horário ocupado", "status": 409,
  "detail": "Já existe consulta com a Dra. Lia às 15h.",
  "pedido": "req_9f2c" }
```

O programa do outro lado decide pelo `type`, que é estável. O `detail` é para gente, e pode mudar de redação. O `pedido` é extensão sua: o número com que o suporte acha a linha no registro. Erro para fora não leva mensagem do banco.

Evento é contrato igual, com um agravante: fica guardado, e será lido por código que ainda não existe. Por isso vai num envelope, e o mais comum é o **CloudEvents**:

```json
{ "specversion": "1.0", "id": "ev_5521", "source": "https://agende.test/agenda",
  "type": "test.agende.consulta.confirmada.v1", "time": "2026-12-22T14:03:11Z",
  "dataschema": "https://agende.test/esquemas/consulta-confirmada/1-2",
  "data": { "consultaId": "ag_81", "clinicaId": "cl_12" } }
```

`id` com `source` identifica o evento, e é por eles que se percebe a repetição.

**Onde confunde:** `specversion` é a versão do *CloudEvents*, e não a do seu evento. A sua mora no `type`, quando quebra, e no `dataschema`, a cada mudança.

**Se ele travar:** a tomada. O fabricante da geladeira nunca viu a sua casa, e funciona, porque os dois seguiram o mesmo desenho, feito antes.

**Para ir mais fundo:** o OpenAPI está na 3.2.1, de setembro de 2026; use a versão que as suas ferramentas leem. Para eventos existe o AsyncAPI, com a mesma ideia. **Quando não vale:** API que só a sua tela consome, no mesmo repositório. Ali o tipo compartilhado é o contrato.

### compatibilidade

**Comece por:** a previsão do marco.

**A ideia:** mudança **quebradora** é a que faz um cliente que funcionava parar de funcionar, sem ele ter mudado nada. O que a decide é a direção:

- no que você **recebe**, pode pedir menos, nunca mais;
- no que você **responde**, pode dar mais, nunca menos nem diferente.

**Mostre:** cubra a última coluna.

| Mudança | Onde | Quebra? |
|---|---|---|
| campo opcional novo | entrada | não |
| campo obrigatório novo | entrada | **sim**: ninguém o manda |
| aceitar 200 por página em vez de 100 | entrada | não: aceita mais |
| recusar nome com menos de 3 letras | entrada | **sim**: aperta o que passava |
| campo novo | resposta | não, para quem ignora o que não conhece |
| tirar ou renomear campo | resposta | **sim**: renomear é tirar um e pôr outro |
| valor novo numa lista fechada de situações | resposta | **sim**, para quem trata só as que conhecia |
| padrão de 50 por página vira 20 | os dois | **sim**: quem nunca escreveu o número muda de resultado |
| `preco` era em reais e vira centavos | resposta | **sim, e é a pior**: mesmo nome, mesmo tipo, outro sentido |

A linha "campo novo não quebra" depende de o cliente ser um **leitor tolerante**: lê o que usa e ignora o resto. Diga isso no contrato, e seja um quando o cliente é você. Lista que vai crescer também se avisa: "podem surgir outras situações; trate a desconhecida como `outra`".

**Onde confunde:** compatível em qual sentido? Com evento guardado, há dois. **Para trás:** o código novo lê o dado velho. **Para a frente:** o código velho lê o dado novo. Numa API, você controla o servidor e precisa que os clientes velhos sigam. Num evento ou numa tabela, durante a troca, precisa dos dois.

**Se ele travar:** a receita do bolo. Ingrediente opcional a mais não incomoda ninguém. "Uma colher" que passa a significar a de sopa estraga todos, e a receita parece igual.

**Para ir mais fundo:** Google e Zalando publicam regras assim, e discordam em detalhe. O Google pede cautela com valor novo em lista de resposta; a Zalando proíbe, a menos que a lista tenha nascido aberta. Escolha uma linha e escreva.

### versionamento

**Comece por:** "a mudança quebra, e você precisa dela. E agora?" A primeira resposta costuma ser criar `/v2`. Pergunte: quem mantém a `/v1`, e até quando?

**A ideia:** versionar é o último recurso, porque cada versão viva é código para manter. Antes, tente crescer: campo novo ao lado do velho, os dois preenchidos. Quando não dá, há três lugares para a versão:

| Onde | A favor | Contra |
|---|---|---|
| no endereço: `/v2/agendamentos` | qualquer um entende; testa no navegador | tudo ou nada: muda um campo, dobra a API |
| num cabeçalho | o endereço continua sendo o mesmo recurso | esquecem de mandar; mais difícil de ver |
| por data, fixada por cliente | cada um fica onde entrou; mudanças pequenas | você traduz para as antigas, para sempre |

**Mostre:** a terceira é a que a Stripe contou em 2017. O sistema só conhece o formato atual; cada mudança que quebra ganha uma função que a desfaz, aplicada na saída.

```js
const atual = { id: 'ag_81', inicio: '2027-02-10T15:00:00-03:00', profissional: { id: 'pr_3', nome: 'Lia' } }

const mudancas = [   // a mais nova primeiro
  { versao: '2027-01-15', desfazer: ({ profissional, ...r }) => ({ ...r, profissional: profissional.nome }) },
  { versao: '2026-08-01', desfazer: ({ inicio, ...r }) => ({ ...r, data: inicio.slice(0, 10), hora: inicio.slice(11, 16) }) },
]
const paraVersao = (resposta, doCliente) =>
  mudancas.filter((m) => m.versao > doCliente).reduce((r, m) => m.desfazer(r), resposta)

paraVersao(atual, '2026-08-01')   // { id, inicio, profissional: 'Lia' }
paraVersao(atual, '2026-03-10')   // { id, profissional: 'Lia', data: '2027-02-10', hora: '15:00' }
```

A regra de negócio fica com um formato só, e o passado mora numa lista. O preço aparece quando a mudança não é de formato: se o comportamento mudou, não há função que desfaça.

**Aposentar** é a outra metade. Sem ela, versão velha é eterna. São quatro passos: **anunciar** com data; **avisar em cada resposta** (`Deprecation: @1798761600` diz desde quando está em aposentadoria; `Sunset: Wed, 30 Jun 2027 23:59:59 GMT`, quando sai do ar); **medir quem ainda usa**, por cliente; e só então **desligar**.

**Onde confunde:** a data não desliga nada. Quem desliga é a medida. Se no dia 30 a Bem Viver ainda chama a versão velha, desligar é derrubar quarenta clínicas para cumprir um calendário. Você liga para ela antes.

**Se ele travar:** rua que muda de nome. A placa antiga fica embaixo da nova por um tempo, e o correio entrega pelos dois.

**Para ir mais fundo:** com dois ou três parceiros, o modelo da Stripe é exagero: campo ao lado do velho e um telefonema resolvem. O sinal para mudar é não conseguir mais ligar para todos.

### compatibilidade-no-ci

**Comece por:** "quem, no Agendê, ia perceber que `faltou` quebrava a Bem Viver?" Ninguém: os testes são do Agendê, e o Agendê sabe o que é `faltou`.

**A ideia:** a regra da tabela é mecânica, então a máquina a aplica. São três verificações diferentes, e elas não se substituem:

| Verificação | Pergunta | Ferramenta |
|---|---|---|
| estilo | o contrato segue as nossas regras? | Spectral |
| quebra | o contrato novo quebra quem usa o de ontem? | oasdiff |
| consumidor | o que **este** cliente usa continua lá? | Pact |

**Mostre:** suponha quatro mudanças naquele contrato: `limite` virou obrigatório, `situacao` ganhou `faltou`, `observacao` saiu e `profissionalId` entrou. No CI:

```
oasdiff breaking --fail-on ERR origin/main:openapi.yaml openapi.yaml

2 changes: 2 error, 0 warning, 0 info
error  [request-parameter-became-required]     the `query` request parameter `limite` became required
error  [response-property-enum-value-added]    added the new `faltou` enum value to the `itens/items/situacao` ...
```

Saiu com código 1, e o merge para. Agora a pergunta boa: **e a `observacao`, que sumiu?** Não está ali. Como era opcional no contrato, a ferramenta a trata como informação, e só o comando `changelog` mostra. O mesmo acontece com o padrão que muda de 50 para 20. E reais que viram centavos não aparecem em lugar nenhum, porque o contrato não mudou uma letra.

**Onde confunde:** verde no CI quer dizer "nenhuma quebra das que a máquina conhece". Duas consequências: marque como obrigatório, na resposta, o campo que você sempre manda; e mudança de sentido se pega em revisão, com a regra "sentido novo, nome novo".

**Se ele travar:** o corretor ortográfico. Acusa "agendmento", e deixa passar "às 15h" quando era às 16h.

**Para ir mais fundo:**

- No **teste de contrato orientado ao consumidor**, cada cliente escreve o que usa ("leio `id` e `inicio`"), e o seu CI confere se você ainda entrega. Você descobre, por exemplo, que ninguém lê `observacao`. Vale entre times ou serviços da mesma casa, e também para mensagens de fila. Não serve para API pública, em que você não conhece os consumidores.
- Contrato e código se afastam em silêncio. Feche a volta com um teste que valida respostas reais contra o arquivo.

### esquema-e-contrato

**Comece por:** Rafa renomeia a coluna `obs` para `nota_interna`. A migração leva um segundo, e o código novo sobe um minuto depois. "Quem lê essa tabela durante esse minuto? E se o código novo der problema e ele voltar atrás?"

**A ideia:** o banco tem mais de um cliente. A versão velha do app e a nova leem as mesmas tabelas durante todo deploy, e de novo no rollback. No Supabase há mais um: a Data API publica as tabelas expostas como API na hora, então a coluna renomeada muda uma API que a tela, uma automação ou um parceiro podem estar usando.

**Mostre:** o tipo de um campo muda em duas publicações, e o que cada volta custa.

```
                      lê                  grava         voltar atrás?
hoje                  formato velho       velho
1. preparar           velho e novo        velho         sim: ninguém gravou o novo
   ...dias no ar, até confiar...
2. ativar             velho e novo        novo          para a 1, sim. Para "hoje", NÃO:
                                                        hoje não sabe ler o que a 2 gravou
```

Quem faz tudo de uma vez pula direto da primeira linha para a última, e descobre que o rollback não volta. **Voltar o código não volta o dado.** Todo mundo aprende a ler antes que alguém comece a escrever. Só depois se converte o dado antigo e se apaga o caminho velho.

Para quem está de fora, ponha uma camada: a tabela é sua, a *view* é o contrato.

```sql
create view api.agendamentos with (security_invoker = true) as
  select id, inicio, obs as observacao from agendamentos;

alter table agendamentos rename column obs to nota_interna;
select id, observacao from api.agendamentos;      -- continua respondendo
```

A view segue a coluna renomeada e mantém o nome publicado, e o Postgres recusa apagar a coluna enquanto a view depende dela. Sem `security_invoker = true`, a view ignora a RLS da tabela (a regra do Postgres que mostra a cada clínica só as linhas dela) e entrega as linhas de todas as clínicas.

**Onde confunde:** "a Vercel guarda a versão velha para quem está com a aba aberta, então estou coberto". A proteção contra descompasso (*Skew Protection*, nos planos pagos) mantém a tela velha falando com o servidor velho. O banco é um só: o servidor velho encontra a tabela nova. Ela prolonga a convivência, e o cuidado aumenta.

**Se ele travar:** trocar a fechadura com três pessoas morando na casa. Primeiro todos recebem a chave nova, com as duas funcionando. Só depois se tira a velha.

**Para ir mais fundo:** travas, conversão em lotes e o passo a passo da migração são assunto da trilha de Infraestrutura. **Quando não vale:** antes do primeiro cliente, ou numa tabela que se pode esvaziar, mude de uma vez.

## Marcos

`node .claude/scripts/trilha.js milestone 3.2 <id>`:

- `contrato-primeiro`: ele descreve um recurso com página e erro, e um evento com identidade, origem, tipo e versão. *Aplicação:* no sistema dele, qual resposta devolve hoje uma lista pura ou um erro em texto livre, e o que ele teria de quebrar para consertar? Caça quem confunde contrato com documentação feita depois.
- `compatibilidade`: ele classifica pela direção, entrada ou resposta. *Previsão, antes:* duas mudanças: a API passa a **aceitar** a situação `remarcada` no cadastro, e passa a **devolver** `remarcada` na lista. Só uma quebra um cliente antigo. Qual, e por quê? Caça quem julga pelo tamanho da mudança.
- `versionamento`: ele escolhe entre crescer e versionar, e sabe aposentar. *Conceito:* faltam três dias para o desligamento anunciado há seis meses, e a medida mostra dois clientes na versão velha, um deles com 40 clínicas. O que ele faz, e o que devia ter feito antes? Caça quem responde só "cumprir a data" ou só "adiar".
- `compatibilidade-no-ci`: ele diz o que cada verificação pega e uma quebra que nenhuma pega. *Conceito:* por que o campo que sumiu da resposta não apareceu como erro? Caça quem trata CI verde como garantia.
- `esquema-e-contrato`: ele diz quem lê uma tabela durante o deploy e a partir de que ponto o rollback deixa de ser seguro. *Aplicação:* uma migração recente do sistema dele: se tivesse voltado o código dez minutos depois, o que a versão antiga encontraria? Caça quem responde "é só dar rollback".

## Caso real

CircleCI, 8 de novembro de 2021. Um deploy mudou o tipo de um campo no banco do sistema que distribui os trabalhos. O código novo não conseguia ler as linhas gravadas no tipo antigo, e a distribuição parou. O time fez o rollback. Aí o código antigo encontrou o que tinha sido gravado entre os dois deploys, no tipo novo, e também não conseguia ler. Voltar não voltou. A saída foi fazer o sistema ignorar o campo. Os trabalhos ficaram bloqueados por perto de 50 minutos, e as filas demoraram mais meia hora para normalizar.

Conte no marco `esquema-e-contrato`, depois do quadro das duas publicações, e peça que ele aponte a linha que faltou. A resposta: a versão que lê os dois formatos nunca foi publicada sozinha.

## Fluência

No caderno, em `caderno/04b-contratos.md`, uns 30 minutos, em três partes sobre o sistema-âncora:

1. Um trecho de OpenAPI de um recurso, com paginação por cursor e um erro em Problem Details. Pode gerar com o agente, desde que explique cada linha.
2. O envelope de um evento, com um campo de `data` que ele decidiu **não** mandar, e por quê.
3. A classificação de oito mudanças. Você propõe, uma lista só, com os nomes trocados para o sistema dele. Para cada quebradora, ele escreve o plano.

As oito, com o gabarito, que é seu até ele terminar:

| # | Mudança | Resposta | Um plano aceitável |
|---|---|---|---|
| 1 | a resposta ganha `profissionalId` | compatível, com leitor tolerante | |
| 2 | o cadastro passa a exigir `convenio` | quebra: entrada pede mais | opcional, com um padrão; exigir só na versão nova |
| 3 | `observacao` vira `nota` na resposta | quebra: some um campo | mandar os dois, medir, tirar com data |
| 4 | `telefone` aceitava qualquer texto; agora só com DDI | quebra: aperta a entrada | aceitar e normalizar; recusar só na versão nova |
| 5 | o máximo por página sobe de 100 para 200 | compatível: aceita mais | |
| 6 | no evento de pagamento, `valor` passa de reais para centavos | quebra de sentido, e nenhuma máquina acusa | campo novo `valorCentavos`, os dois por um tempo |
| 7 | `situacao` pode voltar `faltou` | quebra, a menos que a lista tenha nascido aberta | só para quem está na versão nova; para os outros, o valor antigo mais próximo |
| 8 | some a coluna `apelido`, que a tela nova não usa e a antiga lê direto do Supabase | quebra: aba aberta e rollback ainda leem | parar de ler, esperar, medir, e só então apagar |

**Passa se:** (1) as oito estão certas, com o motivo dito pela direção ou pelo sentido (na 7, "compatível, porque a lista está declarada aberta" também vale); (2) cada quebradora tem um plano que diz quem muda primeiro e quando o velho sai; (3) o trecho tem cursor e o erro tem `type` estável; (4) o evento tem id, origem, tipo e versão do esquema.

Registre com `fluencia 3.2 passou|nao-passou <tentativas>` e o motivo.

**Se ele quiser ver a máquina trabalhar** (opcional): na pasta do contrato, um arquivo `.spectral.yaml` com a regra abaixo, e `npx @stoplight/spectral-cli lint openapi.yaml`. A regra acusa toda resposta de erro fora do formato.

```yaml
extends: ["spectral:oas"]
rules:
  erro-no-formato-padrao:
    message: Resposta de erro sai em application/problem+json
    severity: error
    given: $.paths[*][*].responses[?(@property >= 400)].content
    then: { field: application/problem+json, function: truthy }
```

## Para fixar

No fim, ele deveria conseguir dizer, sem olhar:

- Contrato é aquilo de que o outro já depende, e ele muda no tempo do outro.
- No que recebo, posso pedir menos; no que respondo, posso dar mais. Sentido novo, nome novo.
- Data de aposentadoria se anuncia; quem autoriza desligar é a medida de quem ainda usa.
- Voltar o código não volta o dado: primeiro todos aprendem a ler, depois alguém escreve.
- No meu sistema, quem depende de uma tabela ou resposta sem eu ter combinado nada é ___.

Próxima: 3.3, Webhooks nos dois sentidos.
