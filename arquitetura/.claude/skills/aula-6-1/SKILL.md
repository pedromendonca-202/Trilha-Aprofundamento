---
name: aula-6-1
description: Aula 6.1 da trilha de Arquitetura, Modelos de tenancy e isolamento. O aluno define quem é o tenant do sistema dele, escolhe silo, pool ou bridge camada por camada com custo e operação na conta, faz o contexto do cliente chegar a cache, fila, arquivo, log e IA, e decide o que muda para um cliente corporativo sem criar um fork. Carregue apenas quando o estado indicar esta aula.
user-invocable: false
---

# Aula 6.1: Modelos de tenancy e isolamento

**Goal:** o aluno diz quem é o tenant do sistema dele, escolhe por camada o que é dedicado e o que é compartilhado, sabendo o preço de cada escolha, e aponta, em toda camada, de onde vem e onde é conferido o cliente do pedido.

Contexto para discorrer, do seu jeito: abra com a ligação que a Lúcia recebeu. A rede Bem Viver, de 40 clínicas, quer contratar o Agendê, e a diretora pergunta: "os nossos dados ficam junto com os dos outros?". A resposta honesta hoje é sim: mesma tabela, com uma coluna que diz de quem é cada linha. O Rafa propõe dar um banco só para eles. Parece simples, e a pergunta seguinte já não é: e para o próximo cliente grande? E para os duzentos salões que pagam a mensalidade mais barata?

Um SaaS é um sistema só atendendo clientes que não podem se ver. Quase tudo que torna o negócio viável vem de compartilhar, e quase todo acidente grave vem de compartilhar mal. A aula percorre: quem conta como cliente, as três formas de separar, por que se escolhe por camada, como o cliente certo chega a todas elas, e o que fazer com o cliente que paga mais. Fica para depois: quem, dentro de um cliente, pode ver o quê (6.2) e como cobrar (6.3). O ataque e o teste de isolamento são da Segurança 5.4; se ele fez, `silo-pool-bridge` anda rápido, porque lá a pergunta era "onde o atacante entra" e aqui é "quanto custa manter".

## Antes de começar

- **RLS** (*row level security*): regra que o Postgres aplica a cada linha antes de entregá-la, por exemplo "só linhas deste cliente". Quem não fez a Segurança 5.2 precisa só disto: a regra mora no banco, e existe um tipo de usuário de banco que passa por cima dela, como a `service_role` do Supabase.
- **Vizinho barulhento** (5.6): o cliente cuja carga deixa os outros lentos.
- **Restaurar um cliente só** (5.7): com todos na mesma tabela, voltar um deles para ontem exige um banco paralelo e cópia de linhas.

## Como explicar

### o-que-e-tenant

**Comece por:** "quantos clientes o Agendê ganha com a Bem Viver: um ou quarenta?". Deixe ele defender um número.

**A ideia:** **tenant** é quem contrata e não pode ver os dados dos outros. Não é o usuário: a Clínica Aurora é um tenant com três usuários, e a mesma recepcionista pode trabalhar em dois tenants. Quando a pergunta "de quem é este dado?" tem como resposta um contrato, você achou o tenant.

Em venda para empresas, costuma ser a empresa. Só que uma empresa grande tem partes, e a definição decide coisas que depois custam caro mudar: o que se vê junto, o que se cobra, o que se apaga quando alguém sai. Se cada clínica da Bem Viver for um tenant, o relatório da rede vira uma consulta que atravessa a parede. Se a rede for um tenant com quarenta **unidades** dentro, a parede fica em volta da rede, e "a clínica Norte não vê a Centro" vira permissão, assunto da 6.2.

Falta uma segunda separação: **tenant** é uma ideia do negócio; **implantação** é uma cópia do sistema no ar (banco, funções, filas). Um pode morar com cem numa implantação, ou sozinho em outra. O que liga os dois é uma tabela.

**Mostre:**

```
tenant        plano         implantação
aurora        clínica       principal ─┐
praca         solo          principal ─┤  um banco, muitos clientes
...                                    ┘
bem-viver     corporativo   dedicada-1    um banco, um cliente

pedido → quem é? → de que tenant? → em que implantação ele mora? → banco certo
```

Hoje a coluna "implantação" pode ter o mesmo valor em todas as linhas. Ter a tabela é o que permite mudar um cliente de lugar sem reescrever o código.

**Onde confunde:** usar `user_id` como dono do dado. Funciona com um usuário por conta, e quebra no dia em que a dona do salão contrata alguém: a agenda pertence ao salão, não a quem a digitou.

**Se ele travar:** pergunte quem assina o contrato e quem ficaria furioso se visse o dado aparecendo para fora. Quase sempre é a mesma resposta.

**Para ir mais fundo:** em produto para pessoas (B2C), o tenant pode ser a família ou o grupo. E um cliente pode querer dois tenants de propósito: um de produção e um de teste.

### silo-pool-bridge

**Comece por:** a proposta do Rafa, um banco por cliente. "Quanto custa, e quem aplica a migração na terça-feira?"

**A ideia:** são três modelos, e o nome diz o que se divide.

- **Pool:** todos nos mesmos recursos. Cada linha leva um `tenant_id`, e uma regra separa.
- **Silo:** recursos dedicados a um cliente, por exemplo um banco só dele.
- **Bridge:** mistura. Parte do sistema é pool e parte é silo.

O pool é barato e fácil de operar: uma migração, um backup, um painel. O preço é que a separação depende de uma regra certa em toda tabela, que um cliente pesado atrapalha os outros, e que um erro na mudança atinge todos de uma vez. O silo inverte: vazamento por filtro esquecido deixa de existir ali, o cliente pesado só atrapalha a si, dá para restaurar só ele. Em troca, tudo se multiplica pelo número de clientes.

**Mostre:** a conta, com o preço do Supabase em 22/12/2026, em que cada projeto é um Postgres dedicado.

| | 200 clientes em pool | 200 clientes em silo |
|---|---|---|
| computação do banco | 1 projeto Medium, uns US$ 60 por mês | 200 projetos Micro, uns US$ 2.000 por mês |
| uma migração | roda uma vez | roda 200 vezes, e a de número 137 falha |
| conexões | um conjunto para todos | um conjunto por banco |
| "quantos agendamentos houve ontem?" | uma consulta | 200 consultas, ou uma cópia central |
| cliente pede para voltar a ontem | banco paralelo e cópia de linhas | restaura o banco dele |

Pergunte qual linha assusta mais. O dinheiro é a menor: 200 bancos na versão 41 do esquema e um na 40 é que tira o sono, porque o código precisa funcionar com os dois.

**Onde confunde:** ler "silo" como "seguro". O silo tira a parede de dentro da tabela e a põe em **quem escolhe o banco**. Um erro na tabela de implantações manda um cliente inteiro para o banco de outro. E cache, fila, login e painel de suporte costumam continuar compartilhados.

**Se ele travar:** prédio e bairro de casas. No prédio, um encanador atende todos, e o vazamento do quinto andar molha o quarto. No bairro ninguém molha ninguém, e são duzentos telhados para consertar.

**Para ir mais fundo:** silo ainda é SaaS se o cadastro, a versão e a operação são os mesmos para todos; a AWS separa isso do serviço gerenciado, em que cada cliente tem a sua versão.

### isolamento-por-camada

**Comece por:** a previsão do marco: dar um banco próprio à Bem Viver. O que dela continua junto com os outros?

**A ideia:** ninguém escolhe "silo" para o sistema. Escolhe por camada, com três perguntas:

1. **O contrato ou a lei exige separar?** Então é silo ali, e o preço entra na proposta.
2. **Um cliente consegue atrapalhar os outros nesta camada?** Banco e fila de IA, sim. O site estático, não.
3. **Quanto custa operar a mais?** Um bucket por cliente custa quase nada. Um banco por cliente custa uma rotina.

**Mostre:** a decisão do Agendê. Tampe a última coluna e peça o motivo.

| Camada | Clientes comuns | Bem Viver | Por quê |
|---|---|---|---|
| funções na Vercel | pool | pool | sem estado; separar compra pouco |
| banco | pool, com RLS | silo | contrato, restauração própria, relatório pesado |
| arquivos (laudos) | pool, pasta por cliente | silo | vem junto com o projeto do banco |
| fila de lembretes | pool, limite por cliente | pool, limite por cliente | o limite já segura o vizinho barulhento |
| índice de busca da IA | pool, filtro por cliente | silo | mora no mesmo Postgres |
| login | pool | pool, com o SSO deles (entrar com a conta da empresa) | a pessoa é uma só; o SSO é da 6.3 |

Isso é um bridge. E note o que decidiu: contrato, carga e operação, nessa ordem. "É mais seguro" não aparece sozinho em linha nenhuma.

**Onde confunde:** dar o banco dedicado e responder "seus dados estão isolados". O log, o e-mail e o prompt da IA continuam passando por lugares compartilhados. A resposta certa para a diretora é a tabela, linha por linha.

**Se ele travar:** pegue uma camada só, a fila, e pergunte o que a Bem Viver consegue fazer de ruim com ela para o Salão da Praça. Depois repita com a próxima.

**Para ir mais fundo:** a Microsoft usa outros nomes para o bridge: partição **vertical**, quando alguns clientes têm uma implantação inteira só deles, e **horizontal**, quando a aplicação é comum e só o banco é por cliente.

### contexto-em-todas-camadas

**Comece por:** o pedido abaixo. "Nina é dona da Aurora. O que o servidor deve fazer?"

```http
GET /api/pacientes?clinica=praca
Cookie: sessao=<login da Nina, conferido>
```

**A ideia:** o login foi conferido; `clinica=praca` é só um texto que alguém digitou. Ele serve para **escolher** entre as clínicas da Nina, nunca para provar que ela é de lá. O servidor confere o vínculo, fixa o tenant uma vez, no começo, e daí em diante ninguém o recebe de fora.

O problema de desenho é o "daí em diante". Se cada consulta depende de o programador lembrar do filtro, um dia ele esquece, e o agente que escreve o código também. Então a regra é: **o jeito fácil de escrever tem de ser o jeito certo**. Uma função abre o contexto, e o resto do código não sabe que há vários clientes.

**Mostre:**

```js
// O único lugar que fixa o tenant. `usuario` vem da sessão conferida; `tenantPedido`, da URL.
export async function comTenant({ usuario, tenantPedido }, fazer) {
  const banco = await pool.connect()           // role app_rw: não é dona das tabelas nem ignora RLS
  try {
    await banco.query('begin')
    const { rowCount } = await banco.query(
      'select 1 from membros where tenant_id = $1 and user_id = $2', [tenantPedido, usuario])
    if (!rowCount) throw new NaoEncontrado()   // responde 404: não conta que a clínica existe
    await banco.query("select set_config('app.tenant', $1, true)", [tenantPedido])
    const r = await fazer(banco)
    await banco.query('commit')
    return r
  } catch (e) { await banco.query('rollback'); throw e } finally { banco.release() }
}
```

```sql
create policy do_tenant on agendamentos to app_rw
  using (tenant_id = current_setting('app.tenant', true));
```

Rodando com Nina, `select * from agendamentos`, sem filtro nenhum, traz só a Aurora. Pedindo a Praça, dá 404. E uma consulta feita fora de `comTenant` devolve **zero linhas**: esquecer deixa a tela vazia, em vez de cheia com o dado dos outros. O `true` do `set_config` quer dizer "só nesta transação"; sem ele, a conexão volta ao conjunto com o cliente anterior grudado.

Mas o banco é uma camada só. Percorram as outras:

| Onde | Como o tenant chega | Quem confere |
|---|---|---|
| cache | dentro da chave: `aurora:agenda:2026-12-22` | o código que monta a chave, num lugar só |
| fila | gravado na tarefa pelo servidor, depois de conferir | o worker abre `comTenant` com ele |
| arquivo | no caminho, `aurora/laudos/7.pdf` | a política do bucket; o caminho sozinho não protege |
| log e trace | um campo em toda linha | o painel filtra; serve também para medir custo |
| índice de busca da IA | uma coluna em cada trecho | o filtro dentro da consulta de semelhança |
| memória do agente | na chave, com o usuário junto | o código que a lê, nunca o modelo |
| ferramenta do agente | da sessão, e nunca como parâmetro que o modelo preenche | a própria ferramenta |

Pare na última linha. Se `buscar_paciente(tenant, nome)` deixa o modelo escrever o tenant, uma mensagem maliciosa no WhatsApp pode pedir outro. A ferramenta certa é `buscar_paciente(nome)`, e o tenant vem do código em volta.

**Onde confunde:** "o RLS está ligado, então está tudo isolado". Ele vigia a porta do banco. O que saiu e foi guardado no cache com a chave `agenda:hoje` já não tem dono.

**Se ele travar:** siga um dado com o dedo: o nome do paciente sai do banco e passa por onde até a tela e o prompt? Em cada parada, pergunte "como este lugar sabe de quem é?".

**Para ir mais fundo:** o cache de prompt do provedor costuma assustar à toa. Na API da Anthropic ele só acerta com prefixo idêntico, não é dividido entre organizações nem entre workspaces, e reaproveita processamento, não respostas. O cache perigoso é o **seu**: guardar a resposta do modelo e devolvê-la a uma pergunta parecida, sem o tenant na chave. Outra: job que atende todos os clientes de propósito, como a fatura do mês, tem o próprio caminho, com usuário de banco próprio, em vez de um `if` no `comTenant`.

### tiers-e-celulas

**Comece por:** a Bem Viver quer o botão de confirmar em outra cor, um campo "convênio" e um relatório que só ela usa. O Rafa pensa em copiar o repositório para `agende-bemviver`.

**A ideia:** o **tier** é o nível de serviço que o cliente compra, e o modelo de separação acompanha: pool para os planos comuns, silo no que o cliente grande pagar. O código é o mesmo. O que varia entra como **configuração** que qualquer cliente poderia ligar: um campo extra, um tema, um relatório atrás de uma chave.

O fork resolve a semana e cobra para sempre. Toda correção passa a ser feita duas vezes, e a segunda é a que se esquece. Com três clientes assim, são três produtos e nenhum time.

Quando o pool cresce demais, há um passo antes do silo: o **stamp**, uma cópia completa da pilha que atende um grupo de clientes. Em vez de um banco para 3.000, três stamps com 1.000 cada. Se um cai ou recebe uma versão ruim, dois terços dos clientes nem notam. Isso limita o **raio de explosão**, o quanto uma falha alcança. Levado a sério, com cada cópia sem depender das outras, o nome é arquitetura em **células**.

**Mostre:**

```
hoje         [principal: todos em pool]
com a rede   [principal: pool]  [dedicada-1: bem-viver]          a mesma versão nos dois
um dia       [stamp A: 1.000]  [stamp B: 1.000]  [stamp C]  [dedicada-1]
             a versão nova entra em A, espera um dia, depois B, depois C
```

As três linhas usam a mesma tabela tenant → implantação do primeiro marco. Por isso ela vem primeiro.

**Onde confunde:** achar que stamp ou célula deixa a tela mais rápida. A mesma consulta, em outra cópia, leva o mesmo tempo. O que se ganha é espaço para crescer e falha menor. Para ficar rápido, comece pelos índices e pelo banco maior (4.4).

**Se ele travar:** ponha o pedido do cliente nesta frase: "outro cliente poderia querer isto?". Se sim, é configuração. Se só este quer e paga, é um módulo com dono e preço. Se ninguém paga, é não.

**Para ir mais fundo:** o que perguntar ao cliente grande antes de propor silo: quem é o tenant (a rede ou cada unidade); o que o contrato exige separar, com que palavras; em que país o dado precisa ficar; que disponibilidade ele cobra; em quanto tempo quer um dado de volta; e o que acontece com os dados quando sair.

### Agora, depois, exagero

| Agora, de 1 a 5 pessoas | Quando crescer | Exagero |
|---|---|---|
| pool com RLS, `tenant_id` em toda tabela, `comTenant` num lugar só | silo do banco para quem o contrato exigir, criado por script | um banco por cliente "por segurança", com 12 clientes |
| a tabela de tenants já com a coluna `implantacao` | stamps, com a versão nova entrando num de cada vez | células com 200 clientes |
| limite por cliente na fila e na IA | painel de custo e de carga por cliente | um cluster dedicado por plano |

**Sinal para mudar:** um contrato que exige; um cliente que sozinho passa de um terço da carga do banco (use como gatilho de conversa, não é lei); ou uma restauração de um cliente só que levou o dia inteiro.

## Marcos

`node .claude/scripts/trilha.js milestone 6.1 <id>`:

- `o-que-e-tenant`: ele define o tenant do sistema dele e separa tenant, usuário e implantação. Caça quem põe `user_id` como dono do dado da empresa.
- `silo-pool-bridge`: ele diz o que cada modelo compra e cobra, com a operação na conta. Caça quem escolhe silo "porque é mais seguro" sem dizer quem aplica 200 migrações.
- `isolamento-por-camada`: ele escolhe por camada e dá o motivo. *Previsão, antes:* a Bem Viver ganha um banco só dela; o que dela ainda passa por lugar compartilhado? (Funções, fila, login, log, e-mail, provedor de LLM.) Caça quem responde "nada".
- `contexto-em-todas-camadas`: ele sabe que o tenant é conferido uma vez contra o vínculo e segue por todas as camadas, e que esquecer deve dar vazio. *Aplicação:* o assistente tem a ferramenta `agenda_do_dia(tenant_id, data)`; o que está errado, e como fica? Caça quem confia no modelo para preencher o tenant e quem esquece o cache da resposta.
- `tiers-e-celulas`: ele responde ao cliente grande com configuração e, se for o caso, silo pago, sem fork. *Conceito:* o banco está folgado e uma tela demora; por que dividir em stamps não a deixa mais rápida, e o que a divisão compra? Caça quem copia o repositório.

## Caso real

**Asana, junho de 2025.** Em 1º de maio, a empresa lançou um servidor MCP, a ponte pela qual um assistente de IA lê o sistema dela. Em 4 de junho, achou um defeito: dados de uma organização podiam aparecer para usuários de outras que usavam a mesma ponte. O serviço ficou fora do ar de 5 a 17 de junho, e todas as conexões foram zeradas. A empresa não detalhou o erro de código, e a reportagem não achou sinal de abuso. Conte depois de `contexto-em-todas-camadas`: o produto separava clientes havia anos, e a porta nova não herdou a separação. No sistema dele, a porta nova é a próxima ferramenta que o agente escrever.

**Turso, dezembro de 2023.** Uma migração deixou 0,07% dos bancos com o identificador de backup **vazio**. Vazio também é um endereço: todos os vazios apontavam para o mesmo lugar, e ao recriar bancos daquele backup, dados se misturaram e escritas se perderam. Era silo, um banco por cliente. A parede tinha ido para o identificador. A lição cabe em uma linha de código: tenant vazio é erro, nunca valor padrão.

## Fluência

Em texto, no caderno: `caderno/06-tenancy.md`, de 20 a 30 minutos, com o sistema-âncora dele (ou o Agendê). Comecem juntos pela definição de tenant e por duas linhas da tabela.

1. Uma frase: quem é o tenant, e um caso de fronteira que ela resolve (a rede com unidades, a pessoa em duas empresas).
2. A tabela, uma linha por camada: `camada · pool ou silo · como o tenant chega · quem confere · o que acontece se faltar`.
3. Três linhas: o que muda para um cliente corporativo, quanto custa por mês e quem opera.

**Passa se:** toda camada da tabela diz como o tenant chega e onde é conferido; a camada de IA está lá (índice, cache de resposta e ferramenta, ou "não tenho", se for o caso); e a coluna "se faltar" responde vazio ou erro, e não "mostra tudo".

## Para fixar

No fim, ele deveria conseguir dizer, sem olhar:

- Tenant é quem assina o contrato; usuário é quem entra; implantação é onde o cliente mora, e uma tabela liga os três.
- Pool é barato e depende de uma regra certa em todo lugar; silo se multiplica pelo número de clientes e muda a parede de lugar.
- Eu escolho por camada, e o motivo é contrato, carga ou operação.
- O que vem do pedido escolhe; quem prova é o vínculo no servidor. Se o contexto faltar, a tela fica vazia.
- No meu sistema, a camada que hoje não sabe de quem é o dado é ___.

Próxima: 6.2, Autorização: onde a decisão mora e como ela cresce. Gancho: a parede entre clientes está de pé. Agora a recepção da clínica Norte quer abrir um laudo da Centro, e as duas são do mesmo cliente.
