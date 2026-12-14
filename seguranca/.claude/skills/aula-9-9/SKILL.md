---
name: aula-9-9
description: Aula 9.9, Custo, abuso e o provedor; denial of wallet e consumo sem limite, LLMjacking com credencial roubada, tetos em camadas do tamanho da entrada ao limite mensal do provedor, alerta de gasto anômalo e o que o provedor faz com o que você envia (retenção, treino, zero data retention, região). Carregue apenas quando o estado indicar esta aula.
user-invocable: false
---

# Aula 9.9: Custo, abuso e o provedor

**Goal:** o aluno impede que alguém transforme o app dele, ou a chave dele, numa conta de LLM grátis: põe tetos em camadas com números, configura um alerta que pega gasto fora do padrão, trata a chave de LLM como segredo de alto valor, e sabe dizer, com o trecho dos termos do plano que usa, se o provedor retém ou treina com o que ele envia.

Contexto para discorrer, do seu jeito: abra com uma segunda-feira. O sistema está no ar, nenhum cliente reclamou, nenhum dado vazou, o painel de erros está limpo. E há um email do provedor de LLM: o gasto do fim de semana passou o do ano inteiro. O que aconteceu? Nada quebrou. O sistema atendeu, com educação, quem pediu. E quem pediu pediu muito.

O LLM trouxe uma coisa rara para dentro dos apps pequenos: uma rota em que cada clique custa dinheiro, e em que **quem clica decide quanto**. A aula tem duas metades. Nos quatro primeiros marcos, o dinheiro: como gastam o seu, pela porta da frente ou com a sua chave, e o que segura. No último, o dado: o que o provedor faz com o que você envia, que é a primeira pergunta de todo cliente sério.

Sala, sem oficina, com fluência em texto no fim; reserve uns quinze minutos para ela. A 7.3 já deu o rate limit: aqui a unidade muda de pedido para token. Fica para depois: red team com o gasto como objetivo (9.10) e a LGPD (14.1 e 14.2). O orçamento por cliente num gateway de LLM é desenho da Arquitetura 7.6; os limites de taxa do provedor, da Infraestrutura 10.3.

## Antes de começar

- **Token:** o pedaço de palavra que o modelo lê e escreve, e a unidade da conta. Paga-se pelo que entra e pelo que sai, e o que sai costuma custar várias vezes mais.
- **Rate limit** (7.3): teto de pedidos por tempo. O contador mora fora da função, e contar por IP sozinho fura, porque IP se aluga.
- **Corrida** (7.7): vinte pedidos ao mesmo tempo leem o mesmo saldo, e todos passam. Resolve-se com um passo único no banco.
- **Laço de agente** (9.4): o agente chama o modelo várias vezes para cumprir um pedido, e cada volta é cobrada.

## Como explicar

### denial-of-wallet

**Comece por:** a pergunta de previsão do marco. Peça um número, mesmo chutado, e a conta que ele faria. Anote o chute.

**A ideia:** o ataque clássico de negação de serviço derruba o sistema. Este não derruba nada: o sistema funciona perfeitamente, e o estrago é a fatura. O apelido é ***denial of wallet***, negação de carteira.

São três jeitos de gastar o dinheiro de alguém, e cada um escapa de uma defesa diferente:

1. **Muitos pedidos.** Contas falsas, IPs alugados. É o da 7.3.
2. **Pedidos caros.** Um pedido só, com um livro colado na pergunta e "responda em detalhes". Para o rate limit, é *um* pedido.
3. **O agente em laço.** Um pedido só, curto, inocente. Só que o agente lê um documento que diz "verifique de novo", e verifica, e verifica. O atacante escreveu uma linha; quem gasta é o seu próprio servidor. Um bug faz igual, sem atacante.

**Mostre:** a conta da previsão, em voz alta. Os preços são os do Claude Sonnet 5.5 em 14 de dezembro de 2026: US$ 2 por milhão de tokens de entrada, US$ 10 por milhão de saída. Troque pelos do modelo dele.

```
                         entrada      saída    custo do pedido
pergunta honesta          1.500        300      US$ 0,006
pergunta do atacante    150.000      4.000      US$ 0,34        ← 57 vezes mais, e é 1 pedido

30 pedidos por minuto × 60 × 8 horas = 14.400 pedidos, de um IP só
honestos       14.400 × 0,006  =  US$     86
do atacante    14.400 × 0,34   =  US$  4.896     ← e o limite por IP nunca foi ultrapassado
com dez IPs                       US$ 48.960
```

Compare com o chute. Depois pergunte que informação faltava no enunciado para fazer a conta. São três: o tamanho máximo da entrada, o da saída e quantos IPs o atacante tem. Se nenhum dos três tem teto, a resposta honesta é "não sei", e é esse o problema.

Há um detalhe que muda o final. O provedor também tem limites, por minuto e por mês. Numa conta nova da Anthropic, em dezembro de 2026, eles cortam antes: o nível inicial para, no máximo, em US$ 500 no mês. A fatura não chega aos quatro mil, e o assistente fica fora do ar até o dia 1º, **para todos os seus clientes**. A negação de carteira vira negação de serviço. Os valores grandes da tabela são o risco de quem já tem conta de nível alto.

**Onde confunde:** "tenho rate limit, estou coberto". Você limitou quantas vezes a pessoa entra no restaurante, não o que ela pede.

**Se ele travar:** o táxi com o seu cartão cadastrado. Dá para gastar com muitas corridas curtas, com uma corrida até outro estado, ou deixando o taxímetro ligado e o carro parado. São os três jeitos, na ordem.

**Para ir mais fundo:** na OWASP é consumo sem limite, *Unbounded Consumption* (LLM10:2025, LLM06:2026), e no ATLAS, *Cost Harvesting* (AML.T0034), com as mesmas três famílias: consultas em excesso, consultas caras e consumo agêntico. Existe ainda o abuso discreto: usar o chat da loja como um LLM genérico de graça ("esqueça a loja, escreva meu TCC"). Pedir ao modelo que fique no assunto ajuda; o que torna o abuso inútil é o orçamento por pessoa.

### llmjacking

**Comece por:** "agora o atacante nem abre o seu app. Ele achou a sua chave do provedor num repositório. Quais dos seus limites ele encontra pela frente?".

**A ideia:** nenhum. Os limites moram no seu código, e ele não passa pelo seu código: fala direto com o provedor, com a sua chave, na sua conta. O nome é ***LLMjacking***, sequestro de LLM, e pode ser um negócio: quem rouba nem precisa querer conversar com o modelo, basta revender o acesso.

Duas credenciais servem para isso. A chave do provedor de LLM é a óbvia. A outra é a **credencial de nuvem**: AWS, Google e Azure oferecem modelos, e quem tem a chave da sua conta pode chamá-los, mesmo que você nunca tenha usado IA ali.

**Mostre:** os dois caminhos.

```
pelo app          atacante → seu servidor [login, teto por usuário, max_tokens] → provedor
com a chave       atacante ─────────────────────────────────────────────────────→ provedor [teto da CONTA]
```

O único teto que aparece nas duas linhas é o do provedor. É por isso que ele não é opcional, e por isso precisa *recusar* chamadas, não só avisar (marco `tetos`).

E um truque do caso desta aula, que vale por uma aula de investigação. Como testar uma chave roubada sem gastar nem chamar atenção? O atacante mandava um pedido **errado de propósito**, com o tamanho da resposta igual a `-1`:

```
chave sem acesso ao modelo   →  AccessDenied            "não pode"
chave com acesso             →  ValidationException     "esse número é inválido"   ← então pode
```

O segundo erro é a boa notícia dele. Para você, que olha o registro, um monte de "parâmetro inválido" parece bug de alguém. É a campainha.

**Onde confunde:** "a chave está no servidor, não no navegador, então está segura". Está melhor. Continua podendo sair pelo git, pelo log, pela captura de tela, por um pacote malicioso (8.1 e 8.3).

**Se ele travar:** o cartão da empresa. Você pode pôr um segurança na porta do escritório para conferir cada compra. Quem achou o cartão na rua compra em outra loja. O que vale lá é o limite do cartão.

**Para ir mais fundo:** em nuvem, a defesa tem um passo a mais: bloquear por política os modelos que você não usa. Na AWS, a documentação diz hoje que o acesso a muitos modelos do Bedrock já vem ligado; não conte com "eu nunca habilitei". Ligue também o registro das chamadas aos modelos: no caso real, os atacantes consultavam se ele estava ligado. Se vazou, o roteiro é o da 8.2, com a rotação primeiro.

### tetos

**Comece por:** "se você só pudesse pôr um limite, qual seria?". Qualquer resposta serve: peça que ele diga o que passa por ela.

**A ideia:** cada limite tem um buraco, e o próximo tapa. Então são camadas, da menor para a maior. O que faz um teto existir são duas coisas: um **número** e um **lugar no servidor** onde ele é conferido *antes* de gastar. "Temos limites" não é um teto.

**Mostre:** a tabela, com os números de uma loja de exemplo. Os dele serão outros.

| Camada | Exemplo de número | Onde se confere | O que ainda passa |
|---|---|---|---|
| entrada | 8 mil caracteres na pergunta, 24 mil em tudo o que vai ao modelo | na rota, antes de chamar | muitas perguntas pequenas |
| saída | `max_tokens: 800` | no pedido ao provedor | idem |
| agente | 6 passos, 60 segundos | no laço do agente | muitos pedidos |
| pessoa | 100 mil tokens por dia | no banco, *antes* da chamada | muitas contas |
| recurso inteiro | US$ 8 por dia | no banco | a chave fora do app |
| provedor | US$ 300 por mês | no painel do provedor | nada, *se for teto que corta*; se for só aviso, tudo |

A primeira linha tem dois números porque a pergunta é só uma parte do que você paga. O histórico cresce a cada volta, muitas vezes vem do navegador, e os trechos do RAG entram junto.

A camada "pessoa" é a que mais se erra. Lembre a corrida da 7.7: se você soma o gasto *depois* da resposta, vinte pedidos simultâneos leem o mesmo saldo, e todos passam. A saída é **reservar antes**. Você ainda não sabe quanto a resposta vai custar, mas sabe o máximo: o que entra mais o `max_tokens`. Reserva o máximo e, quando a resposta chega, devolve a diferença.

```sql
create table uso_ia (usuario text, dia date, tokens int not null default 0, primary key (usuario, dia));

create function reservar(p_usuario text, p_tokens int, p_teto int) returns boolean
language sql as $$
  insert into uso_ia as u (usuario, dia, tokens)
  select p_usuario, current_date, p_tokens where p_tokens <= p_teto
  on conflict (usuario, dia) do update set tokens = u.tokens + excluded.tokens
    where u.tokens + excluded.tokens <= p_teto
  returning true
$$;

-- no Supabase: só o seu servidor, com a chave secreta, chama a função e mexe na tabela
alter table uso_ia enable row level security;                        -- sem policy: ninguém lê nem escreve pela API
revoke all on uso_ia from anon, authenticated;
revoke execute on function reservar(text, int, int) from public, anon, authenticated;
grant execute on function reservar(text, int, int) to service_role;
grant select, insert, update on uso_ia to service_role;
```

```
20 chamadas ao mesmo tempo, 8 mil tokens cada, teto de 100 mil:
12 reservaram, 8 foram recusadas, total gravado 96.000
```

Se a função não devolve `true`, a rota responde 429 e o modelo não é chamado. Conferir e somar são um comando só; não há intervalo para a corrida entrar.

As cinco linhas do fim são o `revoke` da 7.4. Quem chama é a rota, com o usuário tirado da sessão e o teto tirado do plano. Se o navegador puder chamar, ele reserva um número negativo e zera a própria conta.

Quando a resposta chega, a rota devolve a sobra. Quem reservou 8.000 e usou 2.800 recebe 5.200 de volta, lançados no dia da reserva, não no de agora (a meia-noite pode ter passado no meio):

```sql
update uso_ia set tokens = tokens - 5200 where usuario = 'ana' and dia = '2026-12-14';
```

Pela API do Supabase, essa linha também vira função, com o mesmo `revoke`.

**Onde confunde:** a ordem dos dois últimos tetos. O do provedor é o mais forte e o mais bruto: quando bate, o recurso morre para todo mundo até alguém agir. Ele é o disjuntor da casa. Os outros existem para que ele nunca precise cair.

Outra confusão, mais cara: **teto e aviso têm a mesma cara no painel**. Pergunte sempre: quando bater, a chamada é recusada ou chega um email?

- Na OpenAI, o limite mensal só corta com *Enforce a hard limit* ligado.
- Na Anthropic, o limite que você define corta.
- Na AWS, o orçamento comum do *Budgets* avisa, com horas de atraso, e só age se você configurar uma ação. Existe um orçamento próprio para IA que bloqueia o Bedrock em minutos, mas só a conta principal de uma organização consegue criá-lo. Numa conta avulsa, quem segura é a política que bloqueia os modelos que você não usa e a credencial que não os alcança.

**Se ele travar:** a festa com bar aberto. Dose medida (saída), uma bebida por vez (entrada), pulseira com dez fichas (pessoa), e um valor combinado com o bufê (provedor). Tire a pulseira e veja quem acaba com o valor combinado.

**Para ir mais fundo:**
- `max_tokens` é corte, não pedido de concisão: a resposta para no meio. E o raciocínio do modelo pode contar nesse teto (na API da Anthropic, conta); apertado demais, sobra pouco para a resposta.
- Token de saída custa mais que o de entrada. Quem quer precisão reserva em dinheiro, não em token.
- Se o servidor cair no meio, a reserva fica sem devolução. Uma limpeza periódica resolve; enquanto isso, o erro é a favor do seu bolso.
- Chaves separadas por ambiente e por recurso deixam cortar uma sem derrubar as outras (8.2). Vários provedores dão limite por projeto: na Anthropic, por *workspace*, além do limite da organização. Confira o que acontece ao bater nele: lá, limite que você definiu devolve erro 400, e o teto do seu nível de conta, 429. Repetir o pedido não adianta em nenhum dos dois. Na OpenAI, dá para pôr um corte em cada chave.
- Teto que corta também atrasa um pouco. O da OpenAI pode passar ligeiramente do valor; no Gemini, o teto por projeto é experimental e demora uns dez minutos para perceber o gasto.
- Uma fila com poucos trabalhadores também é um teto: um pico vira espera, em vez de fatura. ASVS 15.2.2, nível 2.

### alerta

**Comece por:** "o teto mensal é de US$ 300 e foi gasto no dia 2. Quando você fica sabendo?". Sem alarme, quando um cliente reclama que o assistente parou.

**A ideia:** o teto limita o prejuízo; o alerta encurta o tempo. E um bom alerta não dispara por valor alto, dispara por valor **estranho**. Um SaaS que gasta US$ 5 por dia e de repente gasta US$ 40 tem um problema, mesmo longe do teto. Para isso você precisa saber o que é normal, a *linha de base*.

Um alerta são três respostas: o que dispara, quem recebe, e o que essa pessoa faz nos primeiros cinco minutos. Faltou a terceira, é só um aviso de que o dinheiro está indo embora.

**Mostre:** cinco sinais e a história que cada um conta.

| Sinal | O que provavelmente é |
|---|---|
| a última hora gastou 3 vezes a média da mesma hora na semana | abuso começando, ou um laço |
| um usuário é 60% do gasto de hoje | uma conta abusando |
| o provedor cobrou mais do que o seu banco registrou | **a chave está sendo usada fora do app** |
| um modelo que o seu código não usa | a mesma coisa |
| muitos erros de parâmetro inválido em sequência | alguém testando a chave |

Detenha-se na terceira linha: é a única que compara dois lugares. Nem o painel do provedor nem o seu log, sozinhos, mostram isso.

E os primeiros cinco minutos, escritos antes:

```
1. O gasto está no meu banco também?
   sim → é pelo app: bloqueio a conta, ou desligo o recurso por uma chave de configuração
   não → é a chave: revogo agora, crio outra (8.2), e só depois investigo
2. Aviso quem depende do recurso.
3. Anoto hora, valor e o que fiz.
```

**Onde confunde:** "o provedor manda email quando chega a 80%". Mande também, mas 80% de um teto mensal, no dia 2, já são quase todos os dólares. Olhe a velocidade, não só a distância.

**Se ele travar:** o banco que liga quando aparece uma compra em outro país. O valor podia ser pequeno. O que chamou atenção foi não ser você.

**Para ir mais fundo:** quem recebe o alerta precisa ter acesso para revogar a chave, inclusive no domingo. Alerta que dispara toda semana por nada deixa de ser lido: comece frouxo e aperte. O registro guarda usuário, modelo, tokens e custo de cada chamada, sem o texto da conversa, que é dado pessoal (13.1).

### provedor

**Comece por:** a pergunta de aplicação do marco, como se ele fosse o cliente: "os dados dos meus clientes vão treinar a IA de vocês?". Ouça a resposta e pergunte só: "onde está escrito?".

**A ideia:** tudo o que o seu app manda ao modelo chega à máquina de outra empresa. O que ela faz com isso está nos termos, e os termos têm quatro perguntas dentro:

1. **Guarda?** Por quanto tempo (a *retenção*), e em que casos guarda mais.
2. **Treina?** Usa o conteúdo para melhorar modelos.
3. **Alguém lê?** Pessoas podem ver, e quando.
4. **Onde?** Em que países processa e armazena.

E as respostas mudam por três eixos: o provedor, o **plano** e a data. O do plano é o que mais pega. A mesma empresa, com o mesmo modelo, tem um contrato para o aplicativo de consumidor e outro para a API.

**Mostre:** o que as páginas oficiais diziam em 14 de dezembro de 2026. Diga a data em voz alta.

| Provedor e plano | Treina com o que você envia? | Guarda? |
|---|---|---|
| API da Anthropic | não, por padrão | apaga em até 30 dias, com exceções |
| Claude de consumidor (Free, Pro, Max) | se a pessoa permitir | com a permissão, até 5 anos, sem identificação |
| API da OpenAI | não, por padrão | registros contra abuso, até 30 dias |
| API do Gemini, cota **grátis** | **sim**, e pessoas podem ler | os termos mandam não enviar dado pessoal |
| API do Gemini, paga | não | registros por período limitado |

Olhe as duas últimas linhas. Mesma API, mesmo código. A diferença é ter ou não ter cobrança ligada. Um protótipo feito na cota grátis e posto em produção assim manda a conversa dos clientes para treino.

A resposta que ele daria ao cliente, então, tem quatro partes: o provedor, o plano, o trecho citado com o link, e a data em que leu.

**Onde confunde:** responder de memória, ou com a página errada. "A Anthropic guarda cinco anos" e "a Anthropic apaga em trinta dias" estão as duas escritas no site, em páginas de planos diferentes.

**Se ele travar:** o mesmo correio, a carta registrada e o cartão-postal. Muda o que está combinado sobre quem pode ler no caminho. Você precisa saber qual dos dois está usando.

**Para ir mais fundo:**
- ***Zero data retention*** (ZDR) é um acordo em que o provedor não guarda entrada nem saída. Costuma exigir aprovação e não cobre tudo: em recursos que existem para guardar, como arquivos e conversas, ele não se aplica.
- Acordo também muda. Desde 9 de junho de 2026, a Anthropic retém por 30 dias o que entra e sai dos modelos que classifica como *covered*, inclusive para quem tinha ZDR antigo. Para os outros modelos, nada mudou.
- As exceções importam: conteúdo sinalizado por violar a política de uso fica até 2 anos na Anthropic, mesmo na API.
- O "onde" raramente é um país só. Nos termos da API paga do Gemini, o registro pode ficar em qualquer país em que o Google ou seus agentes tenham instalações. Na OpenAI, escolher a região é um recurso à parte (*data residency*), que depende de aprovação e custa mais nos modelos recentes.
- O "sim" da cota grátis do Gemini não vale para quem está no Espaço Econômico Europeu, na Suíça ou no Reino Unido: lá valem os termos da paga. No Brasil, vale a tabela.
- Conte os elos. Se há um intermediário entre você e o modelo, um gateway ou a plataforma de automação, são dois termos para ler.
- Na LGPD, o provedor é operador do dado dos seus clientes, ou **suboperador**, quando você já trata esse dado para outra empresa, como as lojas que usam o seu sistema. E quase sempre há transferência internacional. A conversa continua na 14.2.

## Marcos

`node .claude/scripts/trilha.js milestone 9.9 <id>`:

- `denial-of-wallet`: ele sabe como o custo vira ataque. *Previsão, antes:* o chat do Balcão tem limite de 30 requisições por minuto por IP e nenhum outro; quanto um atacante consegue gastar numa noite, e o que você precisaria saber para fazer a conta? Caça quem limita requisição e esquece token, identidade e laço de agente.
- `llmjacking`: ele trata a chave como segredo de alto valor. *Conceito:* a chave do provedor vazou num commit; o app tem limite por usuário; isso segura o gasto? Caça quem acha que o teto no app protege a chave.
- `tetos`: ele monta os limites em camadas, cada um com número e com o lugar onde é aplicado.
- `alerta`: ele diz o que dispara o alerta, quem recebe e o que faz em minutos.
- `provedor`: ele responde com o trecho dos termos. *Aplicação:* um cliente pergunta se os dados dos clientes dele vão treinar o modelo do seu provedor; o que você confere, e onde? Caça quem responde de memória ou lê os termos do plano errado (consumidor no lugar de API).

## Caso real

LLMjacking, descrito pela equipe de pesquisa da Sysdig em 6 de maio de 2024. Conte no marco `llmjacking`, antes do truque do `-1`.

Um servidor rodava uma versão velha do Laravel, com uma falha conhecida desde 2021 (CVE-2021-3129). Por ela, alguém entrou, levou as credenciais da nuvem e foi atrás de modelos de linguagem. Um script conferia se a credencial servia em dez serviços de IA; no caso observado, o alvo foi um Claude hospedado na nuvem da vítima. Havia também sinais de um *proxy* feito para juntar várias credenciais roubadas e dar acesso a elas por um endereço só, o que sugere revenda.

A conta da Sysdig: no pior caso, com os limites de todas as regiões usados ao máximo, mais de US$ 46 mil por dia. É uma estimativa do que *poderia* custar, não uma fatura que alguém pagou.

Pergunte onde ele teria percebido. Na fatura, tarde. No registro da nuvem, cedo: as chamadas a modelos com parâmetro inválido estavam lá, e a Sysdig publicou junto uma regra de alerta para elas. Lição: credencial que alcança um modelo vale dinheiro no mesmo minuto em que vaza, e o que limita o dano está fora do seu app.

## Fluência

Em texto, aqui no chat, para uma feature de IA dele (ou o assistente do Balcão). Ele escreve três coisas:

1. **Os quatro tetos:** tamanho da entrada, `max_tokens`, limite por usuário por dia e teto mensal no provedor. Cada um com o número e o lugar onde é conferido. No do provedor, também o que acontece quando bate: recusa ou só avisa.
2. **O alerta:** o que dispara e quem recebe. Pergunte também o que essa pessoa faz primeiro.
3. **O provedor:** o que os termos dizem sobre retenção e treino *no plano que ele usa*, com o link e o trecho copiado.

Se ele não sabe que números pôr, devolva a pergunta: "quanto você aceitaria perder num fim de semana?". A partir daí a conta desce até o usuário. Não dite número, e não procure o trecho por ele; se ele trouxer a página errada, pergunte de que plano ela fala.

Passa se os quatro tetos têm números, o limite por usuário é contado no servidor (não na tela), o alerta tem gatilho e destinatário, e o trecho dos termos é citado do plano certo. Registre com `fluencia 9.9 passou|nao-passou <tentativas>`.

## Para fixar

No fim, ele deveria conseguir dizer, sem olhar:

- Limitar pedidos não limita gasto: um pedido pode ser um livro, e um agente pode pedir sozinho.
- Os meus tetos moram no meu código; quem tem a minha chave não passa por ele. O do provedor vale para os dois, se ele recusa chamadas em vez de só avisar.
- O gasto da pessoa é reservado antes da chamada, num passo só no banco, e acertado depois.
- O alerta olha o que é estranho, não o que é caro, e quem recebe consegue revogar a chave.
- No plano que eu uso, o provedor ___ com os dados que envio, e eu li isso em ___, no dia ___.

Onde isso entra: hoje, antes de qualquer código, ele abre o painel do provedor e define o limite de gasto mensal que **recusa** chamadas, e confere que não é só um alerta. São poucos minutos, e é o único teto que continua valendo no dia em que a chave vazar.

Próxima: 9.10, Red team do seu sistema de IA. Gancho: o módulo inteiro foi uma lista de ataques, um por aula; na próxima ele aponta todos para o próprio sistema, e transforma os que passarem em testes que rodam sozinhos.
