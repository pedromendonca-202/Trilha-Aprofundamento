---
name: aula-1-1
description: Aula 1.1, Nivelamento, o caminho de uma requisição. O aluno rastreia um pedido do navegador ao banco e ao LLM no sistema dele, diz onde mora o estado, quanto custa cada salto e onde a operação pode parar pela metade, e marca as fronteiras de confiança. Traz o checklist mínimo de RLS. Carregue apenas quando o estado indicar esta aula.
user-invocable: false
---

# Aula 1.1: Nivelamento: o caminho de uma requisição

**Goal:** o aluno desenha o caminho de uma requisição crítica do sistema dele, do navegador ao banco e ao LLM; diz o que é cada peça, onde mora cada dado, a ordem de grandeza de cada salto e em que ponto "executou ou não?" fica sem resposta; e marca onde o pedido deixa de ser confiável.

Contexto para discorrer, do seu jeito: abra com uma mensagem. São 14h02, e uma paciente da Clínica Aurora manda no WhatsApp: "consigo passar minha consulta de quinta para sexta?". Seis segundos depois chega a resposta: "Pronto, sexta às 15h". Parece uma conversa entre duas pontas. No meio, o pedido passou por sete ou oito programas, de cinco empresas diferentes, e qualquer um deles podia ter parado no meio sem avisar os outros.

Quem constrói com agente costuma ver só as duas pontas, porque a biblioteca esconde o resto. Tudo funciona, até o dia em que não funciona, e aí ninguém sabe em que pedaço olhar. Esta aula abre o caminho e dá o vocabulário que todas as outras usam. São cinco perguntas sobre o mesmo desenho: por onde passa, onde fica guardado, quanto demora, onde quebra, e em quem se pode acreditar. Fica para depois: medir os requisitos (1.3), desenhar direito (1.4), sobreviver às falhas (5.1 e 5.2).

## Antes de começar

- **Cliente e servidor:** o cliente pede, o servidor responde. O navegador é cliente da função dele; a função, por sua vez, é cliente do banco. O mesmo programa faz os dois papéis.
- **API:** um endereço que outro programa pode chamar, com um formato combinado de pedido e de resposta.
- **O checklist mínimo de RLS.** Isto não espera a aula do assunto. RLS (*row level security*) é a regra que o Postgres aplica linha por linha: "este usuário pode ver esta linha?". Cada regra se chama **política**. No Supabase, o navegador consegue falar direto com o banco usando a chave publicável, que é pública por natureza, e então a RLS é a única coisa entre um estranho e os dados. Peça que ele confira hoje, no sistema dele:
  1. **RLS ligada em toda tabela que a API enxerga** (o esquema `public`, em geral). No editor de SQL do Supabase, esta consulta lista as tabelas, com as desprotegidas primeiro:

     ```sql
     select c.relname as tabela, c.relrowsecurity as rls_ligada, count(p.oid) as politicas
     from pg_class c left join pg_policy p on p.polrelid = c.oid
     where c.relnamespace = 'public'::regnamespace and c.relkind in ('r', 'p')
     group by 1, 2 order by 2, 1;
     ```

     `rls_ligada = false` é urgente. `true` com zero políticas é seguro: com a chave publicável, ninguém lê nada. A lista não mostra as *views*, que por padrão ignoram a RLS das tabelas que leem; se ele tem alguma, ela precisa de `security_invoker = true`.
  2. **Nenhuma chave secreta no navegador.** A chave `sb_secret_...`, e a antiga `service_role`, passam por cima da RLS. Elas só existem no servidor; nunca numa variável que começa com `NEXT_PUBLIC_` ou `VITE_`, porque essas vão dentro do JavaScript da página.
  3. **Política testada com dois usuários.** Entre como A, tente ler um registro de B, e espere não ver nada. "RLS ligada" não prova isso: uma política escrita `using (true)` também conta como ligada.

  O assunto inteiro está na trilha de Segurança (5.2 a 5.4). Se ele achar algo aberto, a aula espera.

## Como explicar

### caminho-da-requisicao

**Comece por:** "quando a recepcionista abre a agenda do dia, quantos programas trabalham até a tela aparecer?". Aceite qualquer número e vá abrindo.

**A ideia:** uma **requisição** é um pedido que sai de um programa e espera resposta. Ela anda em **saltos**: cada vez que sai de uma máquina e entra em outra, é um salto. As peças que ela encontra, na ordem:

- **DNS:** a lista telefônica. Transforma `app.agende.test` no número da máquina que atende.
- **CDN:** máquinas espalhadas pelo mundo com cópias do que é igual para todos (imagem, CSS, JavaScript). A ponta mais perto da pessoa se chama borda (*edge*). O que está pronto ali nem chega ao servidor.
- **Função:** o código dele, no servidor da Vercel. Liga quando chega pedido e pode ser desligada depois. No Railway, no lugar dela há um **processo**, um programa que fica ligado o tempo todo.
- **Pool de conexões:** falar com o Postgres exige uma conexão aberta, que custa a abrir e existe em número limitado. O pool mantém algumas abertas e empresta.
- **Banco:** onde os dados ficam.
- **Fila:** uma lista de trabalhos para depois. Quem pede deixa o recado e vai embora; outro programa, o *worker*, pega e faz.
- **Storage:** o lugar dos arquivos (foto, PDF, áudio), que não cabem bem em linha de tabela.
- **API de terceiro:** pagamento, WhatsApp, LLM. É de outra empresa: você não controla nem quando ela cai.

**Mostre:** os dois caminhos do Agendê, um curto e um longo.

```
A. A recepção abre a agenda do dia
   navegador ──► DNS ──► borda da CDN ──► função ──► pool ──► banco
                          (JS e CSS          │
                           saem daqui)       └──► devolve a página

B. A paciente pede para remarcar
   celular ──► WhatsApp ──► provedor ──► função 1 ──► banco (guarda a mensagem)
                                            └──► fila (deixa o trabalho e responde "recebi")

   worker ◄── fila
     ├──► banco (consultas da paciente, horários livres)
     ├──► LLM   (entende o pedido e propõe o horário)
     ├──► banco (muda a consulta)
     └──► provedor ──► WhatsApp ──► celular
```

Repare no B: a função 1 responde logo e vai embora, e o trabalho demorado fica com outro programa. Peça que ele aponte cada seta que troca de empresa. São as que mais importam no resto da aula.

**Onde confunde:** achar que a biblioteca é o caminho. `await supabase.from('consultas').select()` parece uma linha de código e é uma viagem: sai da máquina, atravessa a rede, espera a vez no banco e volta. Toda linha com `await` para fora do próprio programa é um salto.

**Se ele travar:** um pedido no restaurante. Garçom, cozinha, estoque, caixa: cada passagem de mão leva tempo e pode dar errado. A analogia quebra num ponto que vai importar: o garçom percebe quando a cozinha não ouviu; um programa não percebe.

**Para ir mais fundo:** com a biblioteca do Supabase, a função não abre conexão com o Postgres. Ela fala HTTP com a API de dados, que tem o pool dela. Quem usa SQL direto (`pg`, Drizzle, Prisma) numa função deve ligar no pool em modo transação, porta 6543, porque cada cópia da função abriria as próprias conexões.

### onde-mora-o-estado

**Comece por:** a pergunta de previsão do marco. Deixe ele se comprometer antes de explicar.

**A ideia:** **estado** é o que o sistema precisa lembrar entre um pedido e o próximo: a consulta marcada, quem está logado, quantas tentativas já houve. Para cada dado, a pergunta é: *se esta máquina sumir agora, isto ainda existe?*

Um programa que não guarda nada entre pedidos se chama **stateless** (sem estado). A função da Vercel deve ser assim, e a vantagem é grande: qualquer cópia atende qualquer pedido, e a plataforma pode ligar dez ou desligar todas. O preço é que tudo o que importa mora fora dela.

| Onde | Some quando | Serve para |
|---|---|---|
| Banco | alguém apaga | a verdade |
| Storage | alguém apaga | arquivos; no banco fica só o endereço |
| Cache | vence, enche ou reinicia | cópia rápida do que mora em outro lugar |
| Cookie | vence, ou o usuário limpa | provar quem é a pessoa, naquele navegador |
| Memória da função | a cópia desliga, sem aviso | só durante o próprio pedido |

Há sempre cópias: a tela aberta, o cache, a planilha exportada. Só uma pode ser a dona da verdade, o **sistema de registro**. O teste é: se duas discordam, qual se conserta? No Agendê, se o Google Agenda do dentista diz 15h e o banco diz 16h, alguém tem de ter decidido antes quem ganha.

**Mostre:** um defeito que passa em todo teste feito por uma pessoa só. A variável está fora da função, então vive na memória daquela cópia, e não naquele pedido.

```js
let clinicaAtual = null                          // uma só, para todos os pedidos desta cópia

async function abrirAgenda(clinica) {
  clinicaAtual = clinica
  await espera(20)                               // a ida ao banco
  return `agenda de ${clinicaAtual}`
}
```

```
pedido da Clínica Aurora    clinicaAtual = Aurora ... esperando o banco
pedido do Salão da Praça              clinicaAtual = Praça ... esperando o banco
Clínica Aurora recebe       "agenda de Salão da Praça"      ← o dado do vizinho
Salão da Praça recebe       "agenda de Salão da Praça"
```

Hoje a Vercel atende vários pedidos ao mesmo tempo na mesma cópia, então isso acontece de verdade. A correção é uma: `const`, dentro da função.

**Onde confunde:** "na memória funcionou quando testei". Funciona, porque é um usuário e uma cópia. A memória erra para os dois lados: divide o que deveria separar (o exemplo) e separa o que deveria dividir (cada cópia tem a sua contagem).

**Se ele travar:** peça uma lista de cinco dados do sistema dele. Para cada um, "se eu desligar tudo e ligar de novo, volta?".

**Para ir mais fundo:** guardar na memória da função o que é igual para todos e pode sumir (uma conexão, uma tabela de feriados) é bom e comum. O defeito é guardar ali algo de um usuário, ou algo que precisa ser verdade.

### numeros-de-latencia

**Comece por:** "o que demora mais: ler um milhão de números da memória ou fazer uma pergunta a um servidor na Virgínia?". Quase empata: um décimo de segundo cada um. Um milhão contra uma.

**A ideia:** **latência** é quanto tempo uma operação leva, do pedido à resposta. Ninguém precisa decorar números. Precisa saber a *família* de cada operação, porque entre uma família e outra há saltos de mil vezes, e é isso que decide o desenho.

**Mostre:** a última coluna estica o tempo. Se ler um número da memória levasse um segundo, quanto levaria o resto?

| Operação | Tempo de verdade | Na escala esticada |
|---|---|---|
| Ler um número da memória | 0,0001 ms | 1 segundo |
| Consulta com índice, conexão já aberta, na mesma máquina | 0,6 ms | 1 hora e 40 minutos |
| Ir e voltar entre máquinas da mesma região | 2 ms | 5 horas e meia |
| Abrir uma conexão nova com o Postgres | 50 ms | 6 dias |
| Ir e voltar de São Paulo à Virgínia | 114 ms | 13 dias |
| Consulta sem índice em 2 milhões de linhas | 120 ms | 2 semanas |
| Ir e voltar de São Paulo a Tóquio | 260 ms | 1 mês |
| Um LLM rápido começar a responder | 5 s | 1 ano e 7 meses |

(**Índice** é uma lista ordenada que leva direto à linha, como o índice de um livro. Sem ele, o banco lê a tabela inteira.)

Três leituras saem daí. A primeira: dentro da máquina é de graça; o que se conta são as viagens. A segunda: a distância pesa mais que o servidor. O que leva 2 ms na mesma região leva 114 até a Virgínia, e nenhum plano mais caro encurta o oceano. A Vercel põe projeto novo em Washington (`iad1`), a não ser que alguém mude; com o banco em São Paulo, cada pergunta paga a viagem inteira. A função fica na região do banco, porque conversa muito com ele e uma vez só com a pessoa. E a região do banco se escolhe pelos usuários, no primeiro dia: no Supabase ela não muda depois. A terceira: o LLM é de outra família. Perto dele, o resto quase some, e por isso o que tem LLM no meio pede outro desenho: mostrar o texto enquanto sai, ou responder depois.

Falta como resumir muitas medidas em um número. A **média** engana. Cem pessoas abriram a agenda: 94 esperaram 0,2 s, quatro esperaram 2 s, e duas, 9 s. A média dá 0,45 s, um tempo que *ninguém* viveu. Use **percentis**: põe-se as medidas em fila, da menor para a maior.

```
p50 = 0,2 s     metade foi atendida em até isto: o caso comum
p95 = 2 s       95 em cada 100 foram atendidas em até isto
p99 = 9 s       a cauda: 1 em cada 100 espera isto ou mais
```

**Onde confunde:** "p99 é exceção, não importa". Quem abre a agenda cem vezes num dia encontra o p99, em média, uma vez por dia. E o cliente com mais dados costuma ser o mais lento, e é o que mais paga.

**Se ele travar:** meça da mesa dele. O comando mostra só o tempo de abrir uma conexão, que é uma ida e volta:

```
curl -s -o NUL -w "%{time_namelookup} %{time_connect}\n" https://dynamodb.sa-east-1.amazonaws.com/ping
curl -s -o NUL -w "%{time_namelookup} %{time_connect}\n" https://dynamodb.us-east-1.amazonaws.com/ping
```

(Em macOS e Linux, `/dev/null` no lugar de `NUL`. No PowerShell, `curl.exe`.) O segundo número menos o primeiro é a viagem. Numa casa no Brasil deu uns 25 ms até São Paulo e uns 150 até a Virgínia.

**Para ir mais fundo:**

- De onde vêm: memória e discos, da lista clássica do *system-design-primer*; regiões, a mediana entre regiões da AWS no CloudPing (113 a 114 ms São Paulo–Virgínia; 1,6 e 2,0 ms dentro de cada uma; 260 ms até Tóquio), lida em 22/12/2026; Postgres, medido na oficina desta trilha, numa máquina comum com Windows, onde abrir conexão custa mais que em Linux. A máquina dele dá outros valores, da mesma família.
- LLM: o Claude Haiku 5.5 levava 4,8 s até o primeiro pedaço da resposta no esforço mais baixo, 9,6 s no padrão e 169 s no máximo (Artificial Analysis, 22/12/2026). O botão de esforço muda a família da operação.
- A cauda cresce com o número de chamadas. Uma tela que espera 20 chamadas, cada uma lenta 1 vez em 100, é lenta em 18 de cada 100 aberturas (1 − 0,99²⁰).
- Latência é quanto *um* pedido demora; **vazão** é quantos pedidos saem por segundo. Lento com um usuário só é problema de desempenho; rápido com um e lento com mil é problema de escala (5.4).

### falha-parcial

**Comece por:** Lúcia clica em "cobrar sinal de R$ 80". A função chama o provedor de pagamento, espera dez segundos, não vem resposta. "A paciente foi cobrada?" Deixe ele responder antes de seguir.

**A ideia:** dentro de um programa, uma função ou termina ou dá erro, e você fica sabendo. Entre dois programas existe um terceiro resultado: **silêncio**. E o silêncio é igual em situações opostas.

**Mostre:** quatro histórias que, do lado da função, são idênticas.

```
1. o pedido se perdeu na ida          função ──✗        provedor            não cobrou
2. o provedor caiu antes de cobrar    função ──► provedor ✗                 não cobrou
3. o provedor cobrou, e a resposta    função ──► provedor (cobrou)
   se perdeu na volta                        ✗──                            COBROU
4. o provedor está lento e vai        função ──► provedor ............      VAI COBRAR
   cobrar daqui a três segundos       desistiu aos 10 s

O que a função vê nas quatro: "timeout".
```

Isso é **falha parcial**: uma parte do sistema falhou e a outra seguiu, e ninguém tem a visão completa. *Timeout* quer dizer "eu cansei de esperar"; não quer dizer "não aconteceu". Agora o código que quase todo agente escreve, e o que ele deveria saber dizer:

```js
// mente: transforma "não sei" em "não"
try { await cobrar(sinal) } catch { return 'Não foi possível cobrar. Tente de novo.' }

// honesto: três respostas, e não duas
const r = await cobrar(sinal)                  // devolve 'pago', 'recusado' ou 'sem-resposta'
if (r === 'sem-resposta') {
  await marcar(sinal.id, 'a-confirmar')        // e alguém pergunta ao provedor depois
  return 'Estamos confirmando o pagamento.'
}
```

Com a primeira versão, na história 3, Lúcia clica de novo e a paciente paga duas vezes. Repetir com segurança exige que o segundo pedido seja reconhecido como o mesmo; isso é a 5.2. Hoje basta parar de mentir.

O mesmo vale para o próprio programa dele. A função pode ser encerrada no meio (na Vercel, ao passar do tempo máximo, 300 s se ninguém mudou): cobrou, e morreu antes de gravar no banco. Entre dois efeitos em dois lugares, sempre cabe uma queda.

**Onde confunde:** "deu erro, então não aconteceu". Há dois erros diferentes. "Cartão recusado" é uma resposta: o outro lado decidiu. "Timeout" é falta de resposta. O código precisa separar os dois.

**Se ele travar:** você manda "pode cancelar a reserva?" pelo WhatsApp e fica um tracinho só. A pessoa não recebeu, recebeu e não leu, ou já cancelou e está sem sinal para avisar? Mandar de novo é inofensivo se a pergunta for "cancelou?", e nem tanto se for "transfere mil reais".

**Para ir mais fundo:**

- Um artigo da Amazon desmonta uma única ida e volta em oito passos, do envio até quem pediu atualizar o próprio estado, e mostra que cada um falha por si. O único caso certo é falhar antes de conectar: aí o servidor com certeza não recebeu.
- As **falácias da computação distribuída** são oito suposições que todo mundo faz sem notar, listadas na Sun nos anos 1990: a rede é confiável; a latência é zero; a banda é infinita; a rede é segura; a topologia não muda; há um só administrador; transportar não custa nada; a rede é homogênea. As duas primeiras são os últimos dois marcos. "Um só administrador" é a que surpreende: o provedor de WhatsApp muda uma regra na terça, e ninguém pergunta a você.

### fronteira-de-confianca

**Comece por:** o desenho do primeiro marco. "Em qual destas setas alguém mal-intencionado consegue escrever o que quiser?"

**A ideia:** **fronteira de confiança** é o lugar do caminho onde o dado chega de alguém que você não controla. Dali para dentro, nada do que veio é verdade até ser conferido. São duas perguntas, e a ordem importa. **Autenticar:** quem é? **Autorizar:** esta pessoa pode fazer isto, com este registro? O sistema que só faz a primeira deixa a recepcionista da Clínica Aurora, logada de verdade, ler a agenda do Salão da Praça.

A regra para o desenho: a conferência acontece **depois** da fronteira, do lado que você controla. O navegador é do usuário. Esconder um botão, validar no formulário ou filtrar por clínica na tela ajuda quem é honesto e não segura ninguém.

**Mostre:** o caminho A, com as fronteiras marcadas, e o atalho.

```
navegador ═══╪═══► função ───────► banco            a função confere quem é e o que pode
             ╪
navegador ═══╪═══════════════════► banco            o atalho: sem função no meio,
                                                    quem confere é o banco (RLS), ou ninguém

╪ = daqui para a esquerda, qualquer um escreve o que quiser
```

O atalho é legítimo, e o Supabase é feito para ele, desde que a autorização more no dado. O erro de arquitetura mais comum de quem constrói com agente é o atalho sem nada do outro lado: a tela funciona, o teste passa, e a regra "cada clínica vê o seu" existe só no código que roda no computador do visitante.

O caminho B tem mais três fronteiras: o provedor de WhatsApp (o pedido que chega na função 1 veio mesmo dele?), o texto da paciente (vai parar dentro do LLM) e a resposta do LLM (é um palpite sobre o que fazer, e não uma ordem).

**Onde confunde:** "a chave está na página, então o problema é a chave". A chave publicável pode estar lá: ela diz qual é o projeto, e não quem é a pessoa. O problema é ela abrir mais do que deveria.

**Se ele travar:** o balcão da clínica. Do lado de fora, a pessoa pode dizer que é quem quiser. A recepção confere o documento e olha se aquele prontuário é dela. Deixar o arquivo do lado de fora do balcão, com um aviso "pegue só o seu", é o atalho sem RLS.

**Para ir mais fundo:** ponha a fronteira no desenho mesmo entre peças suas, quando muda o *poder*. A função com a chave secreta lê tudo; se ela obedece a um número de clínica que veio na URL, o poder dela foi emprestado a quem escreveu a URL. Isso volta na 6.4.

## Marcos

`node .claude/scripts/trilha.js milestone 1.1 <id>`:

- `caminho-da-requisicao`: ele segue um pedido do sistema dele peça por peça, diz o que cada uma faz e quais setas trocam de empresa. Caça quem conta a biblioteca como se fosse local.
- `onde-mora-o-estado`: ele diz, para um dado qualquer, onde mora, o que o faz sumir e quem é o sistema de registro. *Previsão, antes:* Rafa limita o login a cinco tentativas por minuto contando numa variável do código da função; no computador dele funciona; o que acontece em produção, com movimento? Caça quem acha que a variável é uma só para o sistema inteiro, e quem acha que ela zera a cada pedido.
- `numeros-de-latencia`: ele põe cada operação na família certa (memória, mesma região, outro continente, LLM), explica por que a função fica perto do banco, e lê p50, p95 e p99. Caça quem decora número e quem responde com a média.
- `falha-parcial`: ele sabe que sem resposta não quer dizer que não executou. *Conceito:* o lembrete de consulta sai às 8h; o provedor de WhatsApp demora, a função desiste, e o código marca "não enviado" e tenta de novo às 8h05. O que a paciente recebe? Que palavra deveria estar no lugar de "não enviado"? Caça quem trata timeout como "não aconteceu".
- `fronteira-de-confianca`: ele marca as fronteiras no próprio desenho e separa autenticar de autorizar. *Aplicação:* no sistema dele, ou no Agendê, a tela pede ao banco `consultas` com o filtro `clinica_id = 12`, direto do navegador. Troca-se o 12 por 13. O que decide se vem alguma coisa, e onde isso está escrito? Caça quem responde "o login" ou "a tela não deixa".

## Caso real

Lovable, 2025. A plataforma gera aplicativos em que o navegador fala direto com o Supabase, o atalho do último marco. Em março, um levantamento olhou 1.645 projetos feitos com ela: em 170, cerca de 10,3%, a proteção das tabelas faltava ou era insuficiente, em 303 endereços ao todo. Dava para alcançar nome e e-mail de usuários, dado de pagamento e chave de outros serviços. Virou a CVE-2025-48757, publicada em 29 de maio de 2025.

Conte depois do marco `fronteira-de-confianca`. O que falhou não foi um código difícil: os aplicativos funcionavam, e a pergunta "quem confere, do outro lado da fronteira?" nunca foi feita. É uma decisão de arquitetura que ninguém tomou. O checklist do começo da aula é a resposta a ela.

## Fluência

No caderno, em `caderno/00-caminho.md`, uns 25 minutos: o caminho de **uma** requisição crítica do sistema-âncora (a que dá dinheiro, ou a que para o cliente se cair). Uma tabela basta, ou um diagrama em texto com a tabela embaixo:

| # | De, para | Onde roda (empresa e região) | Ordem de grandeza | Se ficar sem resposta aqui |
|---|---|---|---|---|

Depois da tabela, três linhas: onde mora a verdade desse pedido; o salto em que "executou ou não?" fica sem resposta, e o que o sistema faz hoje; e as fronteiras de confiança que o pedido atravessa. A região da função aparece no painel da Vercel, nas configurações de funções; a do banco, nas configurações do projeto no Supabase. O que ele não achar, escreve "não sei": é informação.

**Passa se:** (1) todo salto de rede aparece, inclusive os de terceiros; (2) cada salto tem uma ordem de grandeza e uma região, ou "não sei" com onde descobrir; (3) o ponto de falha parcial é de fato uma chamada a outro programa, e ele diz o que acontece se ela executou e a resposta não voltou.

Registre com `fluencia 1.1 passou|nao-passou <tentativas>` e o motivo.

## Para fixar

No fim, ele deveria conseguir dizer, sem olhar:

- Cada `await` para fora do meu programa é uma viagem, com distância, preço e chance de se perder.
- Memória da função não é lugar de guardar nada que precise existir no próximo pedido.
- Função perto do banco, banco perto de quem usa; e a média não descreve ninguém, o p95 e o p99 sim.
- Sem resposta não quer dizer que não aconteceu; meu código precisa ter a palavra "não sei".
- No meu sistema, quem confere se o usuário pode ver aquele registro é ___, e isso está escrito em ___.

Próxima: 1.2, O que é arquitetura (e por que tudo é trade-off). Gancho: ele acabou de achar pontos fracos no caminho; consertar cada um custa alguma coisa, e a próxima aula é sobre como escolher.
