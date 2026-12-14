---
name: aula-1-2
description: Aula 1.2, Princípios de projeto seguro. Os princípios clássicos (menor privilégio, mediação completa, falhar fechado, defesa em profundidade, separação de privilégios e companhia) traduzidos para Next.js e Supabase, com a violação de cada um. Carregue apenas quando o estado indicar esta aula.
user-invocable: false
---

# Aula 1.2: Princípios de projeto seguro

**Goal:** o aluno conhece os princípios de Saltzer e Schroeder e os que vieram depois, reconhece a violação de cada um num sistema Next.js com Supabase, sabe por que duas camadas que dependem uma da outra contam como uma, e identifica onde o estado pode mudar entre a checagem e o uso.

Contexto para discorrer, do seu jeito: retome o problema que a 1.1 deixou aberto. Segurança é não haver caminho nenhum para quem não deve, e ninguém consegue listar todos os caminhos. Então como proteger o caminho que você esqueceu? Em 1975, antes da web existir, Jerome Saltzer e Michael Schroeder escreveram oito respostas curtas para essa pergunta. Não são ferramentas, são hábitos de desenho. Meio século depois, uma falha séria do Next.js deixou de porta aberta justamente quem tinha ignorado um deles; ela é o caso da aula.

Para quem constrói com IA, os princípios servem de régua. O agente escreve o código e diz que está pronto; quem conhece os princípios lê aquilo e pergunta "o que acontece quando esta parte falha?". O fio dos marcos é esse: quanto estrago cada peça pode fazer, quem confere cada pedido, o que acontece quando a conferência dá erro, o que sobra quando uma camada cai, e se a resposta ainda vale na hora de usar.

Sala, sem oficina. Fica para depois: sessão por dentro (4.2), RLS a fundo (5.2), falhar fechado na prática (6.7), a corrida como ataque (7.7) e isolar agentes (9.5 e módulo 10).

## Antes de começar

- **O atacante manda a requisição, não usa a tela** (1.1): ele copia o pedido que o navegador faria e muda um pedaço.
- **Chave publicável e chave secreta do Supabase** (1.1): a publicável obedece às regras do banco, a RLS; a secreta (a antiga `service_role`) passa por cima de todas.
- **Server action:** uma função que mora no servidor e que a página chama num clique. Por baixo, o clique vira uma requisição POST, como qualquer outra.
- **Middleware:** um código que roda antes das páginas, como um porteiro, em cada pedido das rotas configuradas (todas, se ninguém configurar). No Next.js 16 o arquivo passou a se chamar `proxy`; use o nome da versão dele.

## Como explicar

Os oito princípios de 1975, para você se orientar. Não leia a tabela em aula: cada linha aparece dentro de um marco, com exemplo. Mostre-a no fim, se ele quiser o mapa.

| Princípio | A pergunta que ele faz | Onde entra |
|---|---|---|
| Menor privilégio | esta peça precisa de todo esse poder? | `menor-privilegio` |
| Mediação completa | todo pedido é conferido, sempre? | `mediacao-completa` |
| Economia de mecanismo | dá para ler a parte que protege numa sentada? | `mediacao-completa` |
| Desenho aberto | continua seguro se o atacante ler o código? | `mediacao-completa` |
| Mecanismo comum mínimo | o que é dividido entre clientes pode vazar de um para outro? | `mediacao-completa` |
| Padrão seguro | o que ninguém previu é negado? | `falhar-fechado` |
| Aceitabilidade psicológica | as pessoas vão usar ou vão contornar? | `falhar-fechado` |
| Separação de privilégio | o que é grave pede duas chaves? | `defesa-em-profundidade` |

### menor-privilegio

**Comece por:** um hotel. A camareira tem um cartão que abre os quartos do andar dela, e o gerente tem um que abre tudo. Por que não dar logo o do gerente para todo mundo? Seria mais simples. Deixe ele responder: porque cartão se perde.

**A ideia:** cada peça do sistema recebe só o poder de que precisa para a tarefa dela, e nada além. Repare no que isso compra. O cartão restrito não é mais difícil de perder; ele só vale menos para quem achar. Menor privilégio **não diminui a chance da falha, diminui o custo dela**. É um princípio para quem aceita que vai errar em algum lugar.

Num sistema, as peças são chaves, tokens, funções e agentes. A pergunta para cada uma é: se esta cair na mão errada hoje, até onde a pessoa chega?

**Mostre:** o mesmo erro com duas chaves. Alguém esqueceu de filtrar pela loja:

```ts
const { data } = await db.from('pedidos').select('*')   // faltou o filtro da loja
```

| Como `db` foi criado | O que esse erro devolve |
|---|---|
| com a chave secreta | os pedidos de **todas** as lojas |
| com a sessão da pessoa logada, e RLS na tabela | só os pedidos da loja dela |

O erro é idêntico, e nas duas versões ele vai para produção. Numa é um vazamento; na outra, quase ninguém nota. Daí a regra: a chave secreta só no servidor, nunca numa variável `NEXT_PUBLIC_`, e só na função que não tem como trabalhar sem ela.

E se uma peça precisa mesmo de muito poder? **Divida a peça.** O exemplo clássico é o OpenSSH, o programa por onde se entra em servidores. Ele precisa de poder total (root) para conferir senhas, e também precisa ler mensagens de qualquer estranho da internet, que é onde moram os bugs. A solução foi separar:

```
estranho ──► processo sem privilégio ──"esta senha confere?"──► monitor com root
             lê a rede, interpreta,      poucas perguntas,       pequeno; responde sim
             decifra: onde há bugs       lista fechada           ou não, nunca entrega a chave
```

Quem explora um bug no primeiro processo não vira root: fica preso num lugar que só sabe fazer algumas perguntas. Guarde esse desenho. É o mesmo que separa o modelo de IA que lê texto de estranhos do componente que tem as ferramentas (9.5) e que contém o agente de código na máquina dele (módulo 10).

**Onde confunde:** achar que o princípio é sobre desconfiar de pessoas. A maior parte do poder que sobra está em coisas: o token do GitHub que a automação usa para abrir uma issue e que também apaga repositórios, a ferramenta do agente que só precisava ler e também escreve.

**Se ele travar:** pegue uma chave do sistema dele e pergunte duas coisas: "o que ela faz no dia a dia?" e "o que ela **consegue** fazer?". A distância entre as duas respostas é o privilégio sobrando.

**Para ir mais fundo:** no GitHub, o token de escopo fino escolhe repositórios e permissões um a um. No Supabase, as chaves novas permitem uma secreta por componente: se uma vaza, troca-se só aquela. O monitor do OpenSSH também é desconfiado: assume que o processo do outro lado já foi tomado, só assina com a chave do servidor em vez de entregá-la, e aceita certos pedidos uma única vez.

### mediacao-completa

**Comece por:** a pergunta de previsão do marco. O botão "excluir loja" só aparece para o dono. Um atendente consegue excluir a loja? Deixe ele apostar antes de você mostrar qualquer código.

**A ideia:** consegue. Esconder o botão mudou a tela; o servidor continua atendendo quem pedir. *Mediação* aqui quer dizer ter alguém no meio conferindo, e *completa* quer dizer sempre: **todo acesso, a todo objeto, é conferido toda vez**, no servidor, por quem vai executar a ação.

Conferir são duas perguntas, e a segunda é a mais esquecida. Quem é você? E você pode fazer isto **com este item**? Estar logado responde só à primeira.

**Mostre:** o que o atendente envia, sem botão nenhum na tela:

```http
POST /painel/lojas HTTP/1.1
Host: app.exemplo.com
Cookie: sessao=<a sessão do próprio atendente>
Next-Action: <identificador da função, que vai no JavaScript do site>

["loja-12"]
```

E os dois lados no código (`lerSessao` e `papelNaLoja` são funções do próprio app):

```ts
'use server'

// ERRADO: confia que só o dono viu o botão
export async function excluirLoja(lojaId: string) {
  await db.lojas.delete(lojaId)
}

// CERTO: a própria função confere, toda vez
export async function excluirLojaSegura(lojaId: string) {
  const sessao = await lerSessao()
  if (!sessao) throw new Error('Entre na sua conta')             // quem é você?
  const papel = await papelNaLoja(sessao.usuarioId, lojaId)
  if (papel !== 'dono') throw new Error('Sem permissão')         // pode, nesta loja?
  await db.lojas.delete(lojaId)
}
```

Três hábitos ajudam a fazer isso sem esquecer ninguém. Dê um por vez, e depois do primeiro pare e pergunte onde a checagem mora no sistema dele:

- **Pouco código guardando a porta** (economia de mecanismo). Se a checagem está copiada em cem arquivos, um deles vai esquecer. O Next.js recomenda uma *Data Access Layer*: uma pasta pequena, por onde passa todo acesso a dados e onde a checagem mora.
- **Supor que o atacante leu o código** (desenho aberto). Uma rota chamada `/admin-x7k` não está protegida, está escondida. O único segredo do sistema deve ser a chave, porque chave se troca em minutos e endereço espalhado, não.
- **Cuidado com o que é dividido entre clientes** (mecanismo comum mínimo). Um cache que guarda a resposta do faturamento sem separar por loja entrega a de uma para a outra, e nem chega à função que conferiria.

**Onde confunde:** "a página já verifica se é dono". A página e a função são duas portas. A documentação do Next.js é explícita: a checagem feita na página não se estende às server actions definidas dentro dela.

**Se ele travar:** um restaurante tira do cardápio o prato que só funcionário pode pedir. Se a cozinha prepara qualquer pedido que chega, basta saber o nome do prato. Quem tem de perguntar é a cozinha.

**Para ir mais fundo:** o Next.js dificulta o atalho: cifra os identificadores das actions, refaz a cada build e remove as que ninguém usa. E ainda assim manda tratar toda action como alcançável por POST direto. A ideia de que o segredo deve ser só a chave é o princípio de Kerckhoffs; a versão de Shannon é "o inimigo conhece o sistema".

### falhar-fechado

**Comece por:** falta luz no prédio. A porta da saída de emergência deve destrancar ou trancar? E a porta do cofre? As duas respostas são óbvias e opostas. Todo controle precisa de uma resposta para "e quando eu falhar?", e quem não escolhe recebe uma por acidente.

**A ideia:** quando a conferência dá erro, o sistema não sabe se a pessoa pode. **Falhar fechado é tratar "não sei" como "não"**. Falhar aberto é tratar "não sei" como "sim". Em decisão de acesso, de dinheiro ou de dado, a resposta é fechado.

O atacante adora o falhar aberto por um motivo simples: ele não precisa vencer a checagem, só precisa quebrá-la. Sobrecarregar um serviço costuma ser mais fácil do que adivinhar uma senha.

**Mostre:**

```ts
async function podeExportar(usuarioId: string) {
  try {
    const plano = await buscarPlano(usuarioId)   // serviço externo; pode cair
    return plano === 'pro'
  } catch (erro) {
    return true      // ERRADO: "para não atrapalhar o cliente"
    // CERTO:        registrarErro(erro); return false
  }
}
```

Essa linha passa em todo teste, porque nos testes o serviço está de pé.

A mesma ideia vale antes de qualquer erro, no que ninguém previu. É o **padrão seguro**: escreva a lista do que pode, não a do que não pode.

```ts
if (papel === 'atendente') negar()   // em março criaram o papel 'estagiario': ele passa
if (papel !== 'dono') negar()        // papel novo, desconhecido ou vazio: negado
```

O Postgres já vem assim: com a RLS ligada e nenhuma regra escrita, quem está sujeito a ela não vê linha nenhuma. O app "quebra", o agente sugere `using (true)`, que libera tudo, e o app volta a funcionar. Aquela tela vazia era a proteção trabalhando.

**Onde confunde:** achar que falhar fechado é derrubar o app inteiro. Nega-se só aquela ação, com uma mensagem honesta ("não conseguimos confirmar seu plano, tente em alguns minutos"); o resto continua. E existe limite para o outro lado: controle que irrita é contornado. Se o sistema pede aprovação a toda hora, a pessoa aprende a clicar em "sim" sem ler. Isso também é princípio de 1975, a aceitabilidade psicológica: o jeito seguro precisa ser o jeito fácil.

**Se ele travar:** o porteiro liga para o apartamento e ninguém atende. Um deixa o visitante subir "para não ser chato"; o outro pede que ele espere. O ladrão escolhe o prédio do primeiro, e escolhe a hora em que o interfone está com defeito.

**Para ir mais fundo:** a OWASP criou para isso uma categoria na lista de 2025, a A10, *Mishandling of Exceptional Conditions*; falhar aberto é a CWE-636. Ela inclui outra forma: a operação interrompida no meio, que debita e não credita; ali, falhar fechado é desfazer tudo. O argumento original a favor da lista do que pode é prático: quando ela está errada, alguém é barrado e reclama no mesmo dia; quando a lista do que não pode está errada, ninguém reclama.

### defesa-em-profundidade

**Comece por:** "quantas camadas protegem o painel do seu sistema?". Deixe ele contar em voz alta: login, middleware, checagem, banco. Depois: "agora desligue uma. Quais ainda dizem não sozinhas?".

**A ideia:** toda camada falha um dia. Defesa em profundidade é ter outra atrás, para que a primeira queda não seja a última. Só funciona se as camadas forem **independentes**: cada uma decide por conta própria, com a informação que ela mesma conferiu. Camada que confia na anterior não é segunda camada; é a primeira, contada duas vezes.

O teste cabe numa pergunta: *se esta cair, a outra decide sozinha?*

**Mostre:**

```
Encadeadas: contam como UMA               Independentes: contam como TRÊS
middleware  "tem sessão?"                 middleware  "tem sessão?"
    │ passou                                  │ passou
função      "o middleware já viu"         função      confere sessão e papel
    │ confia e executa                        │
banco       obedece à função              banco       a RLS confere a linha
middleware cai → não sobra nada           middleware cai → duas ainda dizem não
```

Camada independente pode morar até fora do servidor. A CSP (2.5) é uma regra que o site manda ao navegador dizendo quais scripts podem rodar. Se a função e o banco deixarem passar um texto malicioso, o navegador ainda pode se recusar a executá-lo.

Conte aqui o caso real, em que o middleware caiu de verdade; a pergunta de aplicação do marco entra no meio dele, onde está indicado.

Uma ideia vizinha, para o que é grave: exigir **duas chaves**. Publicar em produção pede revisão de uma pessoa *e* os testes verdes; um estorno alto pede duas pessoas. É o cofre de banco, e o nome em 1975 é *separação de privilégio*. Nas camadas, cada uma cobre a falha da outra; aqui, um erro ou uma pessoa sozinha nunca basta.

**Onde confunde:** contar ferramentas em vez de decisões. "Tenho login, middleware e Supabase" são três produtos; se só o middleware pergunta quem pode, é uma decisão.

**Se ele travar:** cinto e airbag. São bons juntos porque um funciona quando o outro falha. Um airbag que só abrisse com o cinto preso seria uma proteção, não duas.

**Para ir mais fundo:** profundidade tem retorno decrescente: depois de cem muralhas, a seguinte não paga o próprio custo, e nenhuma para um canhão. No Next.js, a própria documentação avisa que mudar o `matcher` (a lista de rotas em que o proxy roda), ou mover uma server action de rota, pode tirar a cobertura sem aviso. Cuidado com o vocabulário: "separação de privilégio" em 1975 são duas chaves para uma ação; "separação de privilégios" no caso do OpenSSH é dividir o programa. Mesmo nome, ideias diferentes.

### toctou

**Comece por:** dois caixas eletrônicos, uma conta com 100 reais, e duas pessoas pedindo 100 no mesmo segundo. O que pode dar errado se cada caixa primeiro consulta o saldo e depois paga?

**A ideia:** toda checagem tem um **onde** e um **quando**.

O *onde* é a **fronteira de confiança**: o ponto em que o dado passa de um dono para outro. Do navegador para o seu servidor, do n8n do cliente para a sua API, do modelo de IA para a sua função. O que cruza chega sem garantia e é conferido do lado de cá. Se o navegador manda `{"produto": 5, "preco": 1}`, o servidor usa o produto e busca o preço no banco.

O *quando* é o mais traiçoeiro. Checar é tirar uma foto; usar é agir sobre o mundo. Entre a foto e a ação existe um intervalo, e nele o mundo pode mudar. Isso se chama TOCTOU, *time of check to time of use*.

**Mostre:**

```
      Pedido A                  Pedido B                  saldo no banco
t1    lê o saldo: 100                                     100
t2                              lê o saldo: 100           100
t3    100 basta → paga 100                                0
t4                              100 basta → paga 100      0      ← saíram 200
```

Cada pedido fez a conferência e cada um acertou, com uma foto velha. A correção é fazer a checagem e o uso virarem um passo só:

```sql
-- ERRADO: duas idas ao banco, com um intervalo no meio
select saldo from contas where id = 7;
update contas set saldo = 0 where id = 7;

-- CERTO: confere e desconta na mesma instrução
update contas set saldo = saldo - 100 where id = 7 and saldo >= 100;
```

Se a segunda forma alterou uma linha, o saque vale; se alterou zero, recusa. O banco faz o segundo pedido esperar o primeiro e confere o saldo de novo. Um passo que não dá para partir ao meio se chama **atômico**.

O intervalo nem sempre dura milissegundos. A sessão que diz "é admin" foi gravada no login; se o papel foi retirado ontem, ela ainda diz. A regra é a mesma: confira na hora de usar, e não guarde a decisão.

**Onde confunde:** "ninguém clica tão rápido". Um script envia vinte pedidos juntos. E conferir duas vezes antes de usar não resolve, só encurta o intervalo.

**Se ele travar:** dois atendentes vendem o último lugar do show olhando cada um a sua lista impressa de manhã. Nenhum errou a leitura. O erro é vender olhando para papel em vez de riscar o lugar no mapa único.

**Para ir mais fundo:** pôr as duas instruções numa transação não basta no modo padrão do Postgres, porque as duas transações ainda leem 100; é preciso travar a linha na leitura, com `select ... for update`, ou usar a forma atômica. Outro exemplo clássico é o arquivo verificado e trocado antes de ser aberto. E o artigo de 1975 já avisava: guardar o resultado de uma checagem para ganhar desempenho pede desconfiança.

## Marcos

`node .claude/scripts/trilha.js milestone 1.2 <id>`:

- `menor-privilegio`: ele sabe que o princípio reduz o custo da falha, não a chance, e aponta onde a `service_role` e os tokens dele têm poder demais.
- `mediacao-completa`: ele sabe que toda rota e toda server action checam por conta própria. *Previsão, antes:* o botão "excluir loja" só aparece para o dono; um atendente consegue excluir a loja? Caça quem confunde esconder na interface com controlar o acesso.
- `falhar-fechado`: ele reconhece o falhar aberto no código e no desenho. *Conceito:* a empresa de pagamento avisa o seu servidor de cada venda paga por uma requisição (um *webhook*), com uma assinatura, o carimbo que prova que foi ela quem mandou; um dia o servidor não consegue buscar a chave que confere a assinatura e processa o aviso mesmo assim, "para não perder venda"; que princípio isso viola, e por que o atacante gosta? Caça quem trata falhar aberto como gentileza com o usuário.
- `defesa-em-profundidade`: ele distingue camadas independentes de camadas encadeadas. *Aplicação:* com o CVE da aula, o app tinha o middleware checando sessão e RLS no banco; quais rotas abriram, as que consultam com o token do usuário ou as que usam `service_role` no servidor? Abriram as de `service_role`, que ignora RLS e só tinha o middleware na frente; nas outras, sem sessão, o banco continuou negando o que a política nega. Caça quem conta duas camadas onde uma depende da outra.
- `toctou`: ele sabe o que é a janela entre checar e usar, e que a defesa é checar no uso, de forma atômica.

## Caso real

CVE-2025-29927, Next.js, março de 2025. Conte dentro do marco `defesa-em-profundidade`. O middleware do Next.js podia fazer requisições para o próprio app e, para não entrar em laço, o framework marcava essas requisições com um cabeçalho interno, `x-middleware-subrequest`. Quem tinha a marca não passava pelo middleware de novo. O problema: o servidor aceitava a marca vinda de qualquer um. Bastava mandar o cabeçalho com um valor fácil de adivinhar, montado com o nome do arquivo do middleware, e o porteiro era pulado. É como entrar no prédio dizendo "já passei pela portaria".

Foi reportado em 27/02, corrigido nas versões 14.2.25 e 15.2.3 em 17 e 18/03 e tornado público em 21/03. Afetou quem hospedava o próprio Next.js (`next start` ou `output: 'standalone'`); na Vercel o roteamento roda em outro sistema, e ela ficou de fora. Quem decidia acesso só no middleware ficou sem decisão nenhuma.

Pare aqui e faça a pergunta de aplicação do marco. Depois da resposta dele, feche: quem conferia de novo na função, ou deixava o banco decidir com o token do usuário, perdeu uma camada e seguiu protegido. O postmortem da Vercel diz o princípio com as palavras dela: não recomenda o middleware como único método de proteger rotas.

## Para fixar

No fim, ele deveria conseguir dizer, sem olhar:

- Menor privilégio não evita a falha; deixa a falha mais barata.
- Nenhuma tela protege nada: toda rota e toda server action confere quem é e se pode, com aquele item.
- Se a checagem deu erro, a resposta é não.
- Duas camadas só contam como duas se uma decide sem a outra.
- Entre conferir e usar o mundo muda; por isso eu confiro na hora de usar, num passo só.

Onde isso entra: ele escolhe a ação mais perigosa do sistema dele (apagar, estornar, exportar) e responde em voz alta: quem confere, onde, e o que sobra se essa conferência cair? Peça também a chave dele com mais poder sobrando. As respostas viram matéria-prima da 1.3.

Próxima: 1.3, Modelagem de ameaças. Gancho: os princípios dizem o que vale; a modelagem diz onde, no desenho do sistema dele, cada um está faltando.
