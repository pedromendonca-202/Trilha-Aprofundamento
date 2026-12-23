---
name: aula-6-2
description: Aula 6.2 da trilha de Arquitetura, Autorização, onde a decisão mora e como ela cresce. O aluno escolhe entre RLS, serviço e motor de permissão para cada decisão, modela compartilhamento de pasta e documento como relação, e faz busca, job e agente respeitarem o que a pessoa pode ver. Com laboratório de permissão por relação em Postgres. Carregue apenas quando o estado indicar esta aula.
user-invocable: false
---

# Aula 6.2: Autorização: onde a decisão mora e como ela cresce

**Goal:** o aluno aponta, para cada decisão de permissão do sistema dele, um lugar só (banco, serviço ou motor de permissão) com o custo da escolha, reconhece quando papel deixa de bastar e modela o acesso como relação, inclusive na busca, no job e no agente.

Contexto para discorrer, do seu jeito: abra com quatro pedidos que a rede Bem Viver fez em dois meses. "A recepção vê a agenda, não vê o laudo." "A coordenação do Centro vê os laudos do Centro." "O contador, que é de fora, vê só o contrato do aluguel." "O assistente de IA responde sobre os documentos, mas só os que a pessoa poderia abrir." O Rafa resolveu o primeiro com uma coluna `papel`. O segundo pediu um papel novo. No terceiro ele criou `contador_so_aluguel_centro`, e ali dá para sentir que alguma coisa está errada. No quarto, a IA respondeu com um trecho de laudo a quem não podia ver.

A parede entre clientes é da 6.1 e já está de pé. Aqui a pergunta é dentro de um cliente: **quem pode fazer o quê com qual coisa, e em que lugar do sistema isso é decidido?** O fio vai dos modelos em uma frase, para o lugar da decisão, para a permissão que nasce da relação, e termina onde quase todo mundo esquece, em quem age sem uma pessoa na frente. Como se ataca e se testa autorização é da Segurança (5.1 a 5.4). Permissão dentro do índice de IA volta na 7.3, e as ferramentas do agente, na 7.4.

## Antes de começar

Uma conversa curta, com pergunta, e não uma leitura. Se ele fez a Segurança 4 e 5, basta confirmar.

- **Autenticação x autorização:** a primeira diz quem é você; a segunda, o que você pode. O login só resolve a primeira, e não se constrói do zero: use um serviço pronto (Supabase Auth, Clerk, Auth0).
- **Sessão x token:** na sessão, o servidor guarda quem você é e consulta a cada pedido. No token (JWT), o dado viaja assinado com você e vale até vencer. Por isso, papel escrito dentro do token continua valendo por um tempo depois de ser retirado.
- **Checklist mínimo de RLS** (a regra por linha do Postgres): ligada em toda tabela que o navegador alcança; uma política para cada operação; o dono do dado vem de lugar que a pessoa não edita; a chave que ignora RLS fica só no servidor; e um teste com duas pessoas.

## Como explicar

### revisao-autorizacao

**Comece por:** os três primeiros pedidos da rede. Peça que ele diga, para cada um, de que informação a resposta depende. Do cargo? De um dado da coisa? Do vínculo entre a pessoa e a coisa?

**A ideia:** são três formas de pensar permissão, e cada uma responde bem a um tipo de pergunta.

- **RBAC**, por papel: "recepção vê agenda". A resposta depende do cargo.
- **ABAC**, por atributo: "só enquanto a consulta não foi encerrada". Depende de um dado da coisa, da pessoa ou do momento.
- **ReBAC**, por relação: "o contador lê **este** contrato". Depende do vínculo entre aquela pessoa e aquele objeto.

Sistema de verdade mistura as três. O erro é forçar uma a fazer o trabalho da outra.

**Mostre:** de onde pode vir o papel, num app com Supabase:

| De onde sai | Quem escreve ali | Serve para decidir? |
|---|---|---|
| `user_metadata`, no perfil do usuário | o próprio usuário | nunca |
| `app_metadata`, que viaja no token | só o servidor | sim, com atraso: a mudança só chega quando o token renova |
| tabela `membros(tenant, usuario, papel)` | só o servidor | sim, e vale na consulta seguinte |

**Onde confunde:** achar que RLS é um modelo de permissão. RLS é um **lugar** onde a regra roda. Dentro dela cabe papel, atributo ou relação.

**Se ele travar:** volte ao contador. "Que cargo ele tem na clínica?" Nenhum. O que ele tem é um vínculo com um papel de aluguel.

**Para ir mais fundo:** a chave secreta do Supabase ignora RLS quando o pedido não leva o token de uma pessoa. Por isso, a rota de servidor que usa essa chave precisa decidir sozinha: a regra do banco não está lá para ela.

### onde-mora-a-decisao

**Comece por:** "a mesma regra, 'coordenação não apaga laudo', está na tela, na rota e na política do banco. Mudou a regra. Quantos lugares?". E se um for esquecido?

**A ideia:** separe dois trabalhos. **Decidir** é responder sim ou não; quem faz isso se chama **PDP** (*policy decision point*). **Aplicar** é barrar de fato; é o **PEP** (*policy enforcement point*). Aplicar pode acontecer em vários lugares. Decidir, em um só: a rota, a tela e o job perguntam ao mesmo decisor.

São três endereços possíveis para ele:

| | No banco (RLS) | No serviço (uma camada de acesso a dados) | Motor de permissão (OpenFGA, SpiceDB) |
|---|---|---|---|
| Ganha | vale para toda porta, até o SQL de um relatório | regra em código, com teste e mensagem clara | regra de relação rica, a mesma para vários sistemas |
| Paga | difícil de explicar e de depurar; regra pesada roda por linha | a porta que não passa pela camada não tem regra | mais um serviço no ar, e os vínculos precisam ser copiados para ele |
| Se falha | tela vazia | depende de quem escreveu a rota | sem ele, ninguém entra |
| Bom para | separar clientes; dono da linha | ação de negócio: "pode reembolsar?" | pasta, grupo e compartilhamento em vários produtos |

**Mostre:** o Agendê, com cada decisão num lugar:

```
"este dado é deste cliente?"           → banco (RLS)      vale para todo código, menos para a chave que ignora RLS
"pode cancelar a assinatura?"          → serviço          depende do papel e da situação do plano
"pode abrir este laudo?"               → serviço, com uma função no banco que segue os vínculos
"mostro o botão de apagar?"            → a tela pergunta ao serviço; esconder botão não protege
```

Repare que há duas camadas no caminho do laudo, e elas **não** decidem a mesma coisa. A RLS responde "é deste cliente?"; o serviço, "é desta pessoa?". Camadas com perguntas diferentes somam proteção. Camadas com duas versões da mesma pergunta criam o bug em que a tela mostra e o clique nega.

**Onde confunde:** colocar tudo em RLS porque é o mais seguro. "Só reembolsa até sete dias, e a gerente pode passar por cima com motivo" vira uma política que ninguém consegue ler, e o erro chega à pessoa como lista vazia. O contrário também confunde: decidir tudo no serviço e deixar a tabela aberta para o navegador.

**Se ele travar:** peça uma decisão real do sistema dele e faça três perguntas. Existe outra porta para esse dado? A regra muda por negócio ou por estrutura? Quem precisa ler a regra e entender?

**Para ir mais fundo:** o motor separado se paga quando dois ou mais produtos dividem as mesmas permissões, ou quando o cliente quer montar as próprias regras. Antes disso, duas funções de SQL bem testadas resolvem, e é o que o laboratório constrói.

### permissao-por-relacao

**Comece por:** `contador_so_aluguel_centro`. "São 40 clínicas, 5 cargos e 3 tipos de documento. Se cada combinação virar um papel, quantos são?" Seiscentos. Isso é a **explosão de papéis**.

**A ideia:** troque papéis por fatos. Cada fato é uma **tupla**: *sujeito* tem *relação* com *objeto*. "Teo é leitor do documento aluguel-centro." "A pasta laudos-centro está dentro da pasta centro." Ninguém escreve "Nina pode ver o laudo da Ana": o sistema **descobre**, seguindo os fatos.

**Mostre:**

```
objeto                  relação   sujeito
pasta:centro            leitor    grupo:equipe-centro#membro
grupo:equipe-centro     membro    usuario:nina
pasta:laudos-centro     pai       pasta:centro
documento:laudo-ana     pai       pasta:laudos-centro
documento:aluguel-centro leitor   usuario:teo

Nina pode ver laudo-ana?
  laudo-ana → laudos-centro → centro → quem lê? equipe-centro → Nina é membro → sim
Teo pode ver laudo-ana?
  laudo-ana → laudos-centro → centro → Teo não aparece em nenhum → não
```

Clínica nova: algumas tuplas, e nenhum papel. Tirar o contador: apagar uma linha.

Há duas perguntas, e elas andam em sentidos opostos:

- ***check***, "esta pessoa pode ver este documento?": parte do documento e **sobe** até achar alguém. Rápida.
- ***list objects***, "quais documentos esta pessoa pode ver?": parte da pessoa e **desce** por tudo. Pode devolver milhares.

O Google publicou esse desenho em 2019 com o nome **Zanzibar**. É ele que decide quem abre o quê no Drive, no Calendar e no YouTube, com milhões de perguntas por segundo. OpenFGA e SpiceDB são versões abertas da mesma ideia.

E há uma armadilha: **guardar a resposta**. A pergunta é repetida, então dá vontade de pôr um cache de cinco minutos. Aí alguém tira o contador às 14h, e ele baixa o contrato às 14h04. Permissão retirada precisa valer antes da próxima leitura do que é sensível. Se for guardar, guarde o que pode atrasar, por pouco tempo, e saiba dizer quanto.

**Onde confunde:** pensar que relação substitui papel. "Dona da conta" continua sendo um papel, e bom. Relação entra quando a permissão é **por objeto**: documento, pasta, projeto, conversa.

**Se ele travar:** use o Google Drive dele. A pasta compartilhada com a turma, o arquivo solto mandado a um amigo, e o que acontece com um arquivo novo criado dentro da pasta.

**Para ir mais fundo:** o artigo do Zanzibar dá nome a um problema fino, o *new enemy*: tiro o acesso da pessoa e, **depois**, escrevo algo novo na pasta; se o sistema consultar uma cópia antiga dos vínculos, ela lê o texto novo. O SpiceDB resolve com um carimbo de versão que acompanha a pergunta. O OpenFGA deixa escolher, por consulta, entre menor atraso e maior consistência.

### autorizacao-fora-da-requisicao

**Comece por:** a previsão do marco: a busca da Nina, que volta vazia.

**A ideia:** no clique há uma pessoa na frente, e é dela a permissão. No job, no webhook e no agente não há, e a pergunta passa a ser: **em nome de quem isto age?** Três respostas honestas:

- **De uma pessoa:** "exporte os meus laudos". A tarefa leva quem pediu, e a permissão é conferida **quando roda**, não só quando entrou na fila. Entre as duas coisas a pessoa pode ter sido desligada.
- **Do cliente:** "lembrete das consultas de amanhã". Age pela clínica inteira, com o tenant fixado e só com o que a tarefa precisa.
- **Do sistema:** "feche a fatura de todos". Tem credencial própria, com a menor lista de tabelas possível.

O agente de IA que conversa age sempre em nome de quem está do outro lado. Se é a Nina, alcança o que a Nina alcança; se é um paciente no WhatsApp, só o que é daquele paciente. Escrever no prompt "não mostre laudos de outra unidade" não é permissão: é um pedido, e o modelo já recebeu o texto. O que a pessoa não pode ver não pode **chegar** ao modelo.

**Mostre:** a mesma busca, em três desenhos. Os números são do laboratório: 24 documentos na rede, página de 5, Nina lê só o Centro.

| Desenho | O que Nina recebe ao buscar "laudo" |
|---|---|
| sem filtro de pessoa | 5 títulos da unidade Norte, que ela não pode abrir |
| traz os 5 mais novos e depois tira os proibidos | **0 resultados**, embora haja 2 laudos dela |
| filtra pelo que ela pode ver e depois pega 5 | os 2 laudos do Centro |

O segundo parece correto, passa no teste com três documentos e quebra na rede com milhares. **O filtro vem antes do limite.** Na IA é a mesma regra: buscar os trechos parecidos já filtrando por permissão, e só então mandar ao modelo.

**Onde confunde:** achar que título não é dado. "Laudo HIV, Ana P." numa lista já contou tudo, mesmo que o clique dê erro.

**Se ele travar:** pergunte "se a Nina abrisse este documento pelo link, abriria?". Se não abriria, ele não pode aparecer em busca, resumo, notificação nem resposta de IA.

**Para ir mais fundo:** com poucos resultados, dá para buscar e perguntar um a um, desde que se continue buscando até encher a página. Com até uns mil objetos por pessoa, peça a lista e filtre por ela. Com muito mais, copie os vínculos para dentro do índice e aceite um atraso. São as três saídas que a documentação do OpenFGA descreve.

### Agora, depois, exagero

| Agora, de 1 a 5 pessoas | Quando crescer | Exagero |
|---|---|---|
| RLS para separar clientes; papel numa tabela; ação de negócio decidida num lugar do serviço | tuplas e duas funções no Postgres, quando houver pasta, grupo ou compartilhamento | OpenFGA com três papéis e um produto |
| busca e IA filtradas pelo que a pessoa pode ver | motor separado, quando dois produtos dividem a mesma permissão | um editor de papéis que nenhum cliente pediu |

**Sinal para mudar:** o terceiro papel com nome de pessoa ou de lugar dentro; o primeiro pedido de "compartilhar só este"; ou a mesma regra corrigida em dois arquivos no mesmo mês.

## Marcos

`node .claude/scripts/trilha.js milestone 6.2 <id>`:

- `revisao-autorizacao`: ele separa papel, atributo e relação pelo que a resposta depende, e sabe de onde o papel pode vir. Caça quem lê papel de `user_metadata` e quem acha que login resolve permissão.
- `onde-mora-a-decisao`: ele dá um endereço para cada decisão e diz o que paga. *Aplicação:* "a gerente reembolsa até R$ 200; acima disso, só a dona": banco, serviço ou motor, e por quê? (Serviço: é regra de negócio, muda, precisa de mensagem clara.) Caça quem decide a mesma coisa em dois lugares.
- `permissao-por-relacao`: ele escreve as tuplas de um compartilhamento e segue o caminho até o sim ou o não. *Conceito:* o cliente tirou o acesso do contador às 14h; o que, no seu desenho, ainda poderia dizer sim às 14h04? Caça quem cria papel por documento e quem guarda a resposta sem saber por quanto tempo.
- `autorizacao-fora-da-requisicao`: ele diz em nome de quem o job e o agente agem, e filtra antes do limite. *Previsão, antes de explicar:* a rede tem 20 laudos novos do Norte e 2 antigos do Centro; a busca pega os 5 mais novos e tira os que Nina não pode ver; o que aparece para ela? (Nada.) Caça quem resolve a permissão da IA com uma frase no prompt.

## Caso real

**Base44, julho de 2025.** A Base44 é uma plataforma em que se cria aplicativo conversando com IA. Pesquisadores da Wiz notaram que duas rotas de cadastro pediam só o `app_id`, um código que aparece no endereço público de cada aplicativo. Com ele, dava para criar uma conta confirmada num aplicativo **privado** de outra empresa, mesmo quando ela exigia login corporativo. Avisada em 9 de julho, a empresa corrigiu em menos de 24 horas e não achou sinal de abuso.

Conte depois de `onde-mora-a-decisao`, e fique no desenho; o caso inteiro é da Segurança 5.1. A tela barrava, o login corporativo barrava, e a pergunta "esta pessoa pode entrar **neste** aplicativo?" não tinha dono: cada peça supôs que outra a fazia. Um identificador público fez papel de permissão. Pergunte: no seu sistema, quem responde essa pergunta, e em que arquivo?

## Laboratório

O laboratório 6.2 leva de 35 a 45 minutos, no computador. É opcional para concluir a aula, e é nele que a ideia assenta. Na pasta `oficina-arquitetura`:

```
node ../arquitetura/oficina-kit/kit.mjs preparar 6.2
```

Ele abre `labs/6.2/LEIA.md` e segue os passos com o Claude da oficina. A rede Bem Viver tem pastas, grupos e um contador de fora, guardados como tuplas num Postgres de verdade. Há três defeitos de desenho: a permissão da pasta não desce, a busca mostra o que a pessoa não pode ver, e a permissão retirada continua valendo. Antes de rodar, ele escreve o que espera para cada pessoa.

Depois de corrigir, `node ver.mjs` mostra Nina com dois laudos na busca, Teo com nenhum, e Teo perdendo o contrato no instante em que a tupla some. Por fim, ele preenche `caderno/06b-autorizacao.md`: pelo menos três decisões do sistema dele, onde cada uma mora, por quê, e o custo ou o risco. Então:

```
node ../arquitetura/oficina-kit/kit.mjs conferir 6.2
```

A conferência usa outra rede, com outros nomes e duas pastas que apontam uma para a outra. Quando ele voltar, pergunte: qual dos três defeitos você teria deixado passar numa revisão, e por quê? Em produção, quando tipos e regras crescem, quem faz esse trabalho é o OpenFGA ou o SpiceDB. Pelo celular, discuta a tabela dos três desenhos de busca, e o laboratório fica para depois.

## Para fixar

No fim, ele deveria conseguir dizer, sem olhar:

- Papel responde por cargo; relação responde por objeto. Se o nome do papel tem uma pessoa ou um lugar dentro, eu queria uma relação.
- Vários lugares barram, um só decide. Cada decisão minha tem endereço.
- *Check* sobe do documento até a pessoa; a lista desce da pessoa até os documentos.
- Filtro de permissão vem antes do limite, na busca e na IA.
- No meu sistema, o job ou agente que hoje age sem dono é ___.

Próxima: 6.3, Plano de controle: onboarding, planos, medição e o cliente corporativo. Gancho: agora cada um vê só o que pode. Falta decidir o que cada plano dá direito a usar, e descobrir se o plano mais barato paga a conta de IA que ele gera.
