---
name: aula-14-2
description: Aula 14.2, Privacy by design, decisões automatizadas e provedores de IA. Minimizar, separar e apagar no código, o que muda quando o prompt sai do país, o direito de revisão de quem foi julgado por um sistema, rastreamento e LINDDUN. Carregue apenas quando o estado indicar esta aula.
user-invocable: false
---

# Aula 14.2: Privacy by design, decisões automatizadas e provedores de IA

**Goal:** o aluno implementa exclusão e retenção que apagam de verdade, decide o que vai ao provedor de LLM e com que amparo, dá caminho de revisão a quem foi afetado por uma decisão automática e acha ameaças de privacidade com o LINDDUN.

Contexto para discorrer, do seu jeito: abra com um clique. Bruno entra na loja, vai em "Minha conta" e aperta "excluir". O código que quase todo agente escreve para esse botão faz `excluido = true` e mostra uma mensagem simpática. Bruno continua na tabela, nas conversas, no arquivo que enviou, no índice de busca do assistente, no log, no provedor de email e em sete dias de backup. O botão mudou o que a loja *mostra*, não o que ela *tem*.

Na 14.1 ele fez o inventário de onde o dado está. Hoje o inventário vira código. *Privacy by design* quer dizer isto: o sistema foi desenhado de um jeito em que apagar é barato, porque se coletou pouco, se sabe onde está e tudo tem prazo. O fio dos marcos é o caminho do dado: como ele sai do seu banco, como ele sai do país dentro de um prompt, como ele vira uma decisão sobre alguém, como ele escapa pelo navegador, e como achar o próximo vazamento antes de ele existir.

A sala ocupa uns 55 minutos, com `privacidade-no-codigo` levando perto de vinte, e `rastreamento` e `linddun` uns oito cada; o laboratório é à parte, e pede umas três horas. Dúvida de direito vai ao jurídico, como na 14.1. Fica para depois: o processo que impede isso tudo de se perder no mês seguinte (15.1).

## Antes de começar

- **Conta inativa** (4.2): o crachá de acesso (JWT) já emitido vale até vencer, mesmo com o usuário apagado. Por isso o servidor confere a coluna `ativo` a cada pedido.
- **Trabalho que falha no meio** (6.7): toda etapa tem de poder rodar de novo sem estragar nada.
- **Pseudônimo** (14.1): um código no lugar do nome, com um caminho de volta guardado à parte. Ainda é dado pessoal, até o caminho sumir.
- **Trilha de auditoria** (13.1): a tabela de "quem fez o quê", que só aceita linha nova; ninguém edita nem apaga.

## Como explicar

### privacidade-no-codigo

**Comece por:** a pergunta de previsão do marco, a do backup. Anote o palpite; a resposta vem no fim do bloco.

**A ideia:** apagar uma pessoa é difícil quando ela está espalhada. Então o trabalho começa antes, em quatro hábitos:

1. **Coletar menos.** Cada campo novo responde para quê e até quando, ou não entra.
2. **Separar quem é a pessoa do que ela fez.** Nome, email e CPF ficam numa tabela só; o resto do sistema usa o ID. A coluna mais delicada vai cifrada, com a chave fora do banco (8.2).
3. **Dar um código às ferramentas de fora.** Analytics e log recebem um identificador sorteado, nunca o hash do email ou do CPF, que se refaz (14.1).
4. **Inventar os dados de teste.** Uma cópia da produção no notebook é um segundo banco, sem RLS e sem prazo.

**Mostre:** o segundo hábito, porque é ele que paga a conta depois.

```
clientes      (id, loja_id, criado_em)                 ← pedidos, relatórios e analytics usam só isto
clientes_pii  (cliente_id, nome, email, cpf_cifrado)   ← regra de acesso própria
Apagar a pessoa do cadastro = apagar UMA linha de clientes_pii. Os relatórios nem percebem.
```

Depois, o **prazo**. Retenção não é uma frase na política de privacidade; é um job. No Supabase, a extensão `pg_cron` roda um SQL na hora marcada:

```sql
select cron.schedule('retencao-conversas', '0 3 * * *',
  $$ delete from mensagens where criada_em < now() - interval '90 days' $$);
```

Como saber se funciona, sem esperar noventa dias? Mova a data da linha:

```sql
begin;
create temp table mensagens (id int, criada_em timestamptz);
insert into mensagens values (1, now() - interval '91 days'), (2, now() - interval '89 days');
delete from mensagens where criada_em < now() - interval '90 days';
select id from mensagens;      -- só a 2. A 1 venceu, a 2 ainda não
rollback;
```

As duas linhas importam: a de 91 prova que apaga, a de 89 prova que não apaga demais.

Agora o botão. A exclusão atravessa sistemas que não têm um "desfazer" em comum, então a **ordem** faz parte da segurança. Peça que ele diga o que daria errado se trocasse cada passo de lugar:

| Passo | Por que aqui |
|---|---|
| 1. pedir a senha de novo e gravar o pedido, com o estado e os códigos da pessoa em cada provedor | quem roubou a sessão não apaga a conta; se cair a luz, alguém sabe onde parou; e o passo 5 vai precisar dos códigos |
| 2. conta inativa, sessões derrubadas | ninguém cria dado novo enquanto você apaga |
| 3. arquivos, pela API do Storage | por SQL some só o registro, e o arquivo fica órfão no disco |
| 4. linhas, trechos e embeddings, memória do assistente, o vínculo do pseudônimo | é o grosso. O que está no Postgres sai numa transação só; cache de fora, logo depois |
| 5. pedir a exclusão aos provedores que guardam (email, pagamento, analytics) | pode falhar e repetir, sem segurar o grosso; usa os códigos do passo 1, porque as linhas já saíram; no fim, apague-os do registro |
| 6. o usuário do Auth, só depois dos arquivos | o Supabase recusa apagar quem ainda é dono de arquivo |
| 7. o ID na lista de excluídos, fora do banco | sem isso, a próxima restauração traz a pessoa de volta |

Vai falhar no meio um dia. Cada passo pode rodar de novo, o estado está gravado e um job retoma. Terminado tudo, o registro fica só com o ID, e sai quando vence o último backup que contém a pessoa. O que a lei manda guardar fica só com o necessário, com o motivo e o prazo escritos.

O passo 4 esconde uma armadilha. A exclusão procura pelo ID, e há texto que fala da pessoa **sem** ter o ID: um resumo, um relatório, um documento que um job escreveu a partir das conversas. Isso é **dado derivado**, e continua sendo dela. Só dá para achar se, na hora de criar o texto, ficou gravado de quem ele fala, ou se ele já nasceu sem o nome.

Dois lugares resistem:

- **A auditoria** não aceita edição. Se cada evento guarda só o pseudônimo, basta apagar a linha que liga o pseudônimo à pessoa, e a trilha segue inteira.
- **O backup** ninguém edita. Aqui está a resposta da previsão:

```
seg 02h   backup da semana               Bruno está nele
ter       Bruno exclui a conta           tudo certo, todos os passos concluídos
sex       o banco corrompe → volta a cópia de segunda
          Bruno voltou: nome, email, conversas. Ninguém é avisado.
```

Com backup diário é igual: basta a cópia escolhida ser de antes da exclusão. A defesa é o passo 7: a lista está **fora do banco**, então não volta no tempo junto com ele, e você reaplica a exclusão a cada ID dela depois de toda restauração. E diga à pessoa até quando ela ainda existe nas cópias.

**Onde confunde:** "exclusão é um `DELETE`". É um processo que dura até o último backup vencer. O outro engano é o `excluido = true`: serve para esconder da tela enquanto o resto roda, não para dizer que apagou.

**Se ele travar:** mudar de casa. Entregar a chave não tira os móveis, não muda o endereço no banco e não avisa o correio. A analogia quebra num ponto: na mudança você vê o que ficou; aqui, só acha o que estiver no inventário.

**Para ir mais fundo:** no Supabase, a cópia diária alcança 7 dias no Pro, 14 no Team e até 30 no Enterprise, e não traz os arquivos do Storage. Em bucket com versionamento, apagar pela API guarda a versão anterior. Cada execução do `pg_cron` fica em `cron.job_run_details`; job que falha calado é dado que nunca sai, então vira alerta (13.1). Uma auditoria sem o vínculo ainda é dado pessoal se o IP ou o texto do evento apontam alguém: ou sai do evento, ou tem prazo.

### llm-suboperador

**Comece por:** "o seu banco está em São Paulo. Os dados do seu cliente saem do Brasil?". Quase todo mundo responde que não.

**A ideia:** o banco fica parado; o **prompt viaja**. Quando o servidor monta a mensagem com a conversa do cliente e chama uma API nos Estados Unidos, aquele pedaço do dado foi para lá. Na LGPD, isso se chama **transferência internacional**, e ela só é permitida por um dos caminhos da lista da lei. Três aparecem na prática:

1. **O destino foi reconhecido pela ANPD como adequado.** Em dezembro de 2026, só a União Europeia foi. Os Estados Unidos, não.
2. **O contrato traz as cláusulas-padrão da ANPD.** É um texto pronto, que precisa entrar **inteiro e sem mudar uma palavra**; mexeu, deixou de valer por esse caminho.
3. **É necessário para cumprir um contrato com a própria pessoa**, entre outras hipóteses que o jurídico avalia.

Escolher o caminho é do jurídico. O trabalho do dev vem antes e vale mais: **mandar menos**.

**Mostre:** o caminho do dado e, depois, o que dá para tirar dele.

```
navegador ──► seu servidor ──► Supabase (São Paulo)        o banco não saiu
                   │
                   └──► API do LLM (Estados Unidos)         o prompt saiu, a cada mensagem
```

```js
function mascarar(texto) {
  const mapa = new Map();
  const trocar = (tipo) => (valor) => {
    const marca = `[${tipo}_${mapa.size + 1}]`;
    mapa.set(marca, valor);
    return marca;
  };
  const limpo = texto
    .replace(/\d{3}\.?\d{3}\.?\d{3}-?\d{2}/g, trocar("CPF"))
    .replace(/[\w.+-]+@[\w-]+(\.[\w-]+)+/g, trocar("EMAIL"));
  return { limpo, mapa };   // o mapa fica no servidor e religa a resposta na volta
}

mascarar("Sou a moça do 302 que fez a cirurgia, CPF 123.456.789-09").limpo;
// "Sou a moça do 302 que fez a cirurgia, CPF [CPF_1]"
```

Leia a saída com ele. O CPF saiu, e a pessoa continua ali, com a saúde junto: expressão regular acha formato, não acha sentido. (Um celular de 11 dígitos também viraria `[CPF_1]`, pelo mesmo motivo.) Por isso a primeira defesa é não mandar o que não precisa. O assistente que responde "cadê meu pedido" precisa do status do pedido, não do cadastro inteiro.

**Onde confunde:** olhar a região do banco e achar que respondeu. Pergunte sempre pelas duas: onde o dado *dorme* e por onde ele *passa*.

**Se ele travar:** troque o LLM por um fax. O arquivo está trancado numa sala em São Paulo, e a cada pergunta alguém manda uma página para um escritório em Nova York, que responde e guarda a cópia por um mês.

**Para ir mais fundo:** as cláusulas-padrão são da Resolução CD/ANPD 19/2024, e o prazo para pô-las nos contratos venceu em agosto de 2025. A resolução separa da transferência a *coleta direta*, quando quem está fora coleta da própria pessoa. A União Europeia é a Resolução 32/2026; a lista inteira de caminhos é o art. 33. Um exemplo de provedor, em dezembro de 2026: a API da Anthropic pode processar em países selecionados dos EUA, Europa, Ásia e Austrália, guarda nos EUA e apaga em até 30 dias, com exceções; abra a página do provedor dele. Uso para treino e acordo de não retenção (ZDR) dependem do plano, e são da 9.9. A exclusão alcança tudo o que nasceu do prompt: trecho do RAG, memória, cache e o embedding, que é o texto com outra roupa (9.8).

### decisao-automatizada

**Comece por:** "um sistema seu recusa o cadastro de alguém. A pessoa liga e pergunta por quê. O que você responde?".

**A ideia:** o art. 20 da LGPD diz que, quando uma decisão que afeta a pessoa foi tomada **unicamente** por tratamento automatizado, ela pode pedir **revisão** e saber **os critérios**. Vale para crédito, triagem de currículo, bloqueio por fraude, com LLM ou com um `if`. Para atender, o produto precisa de quatro peças:

1. um **botão** para pedir;
2. uma **fila**, com prazo e dono;
3. uma **pessoa** com poder de mudar o resultado e informação para discordar;
4. o **registro** do que pesou, gravado *na hora da decisão*.

A quarta é a que sempre falta, e sem ela as outras não funcionam.

**Mostre:** uma marca de cosméticos recusou o cadastro de uma revendedora autônoma. Dois bancos de dados, depois da mesma recusa:

```
Banco A    cadastro 771 · recusado

Banco B    cadastro 771 · recusado · 2026-12-02 14:03
           usou       experiência com vendas: 4 meses
           regra      mínimo de 12 meses
           modelo     extrator-v3, prompt 12 (só leu o currículo)
           revisão    pedida em 03/12 · Carla reviu em 04/12 · aceito, com 90 dias de teste
```

No A, alguém propõe: "pergunto ao modelo por que ele recusou". Ele responde na hora, com um texto convincente. Só que esse texto foi **escrito agora**; não é a causa do que aconteceu ontem, é uma justificativa plausível para ela. Só dá para explicar o que foi registrado quando aconteceu. O B explica em uma frase.

**Onde confunde:** "pus uma pessoa clicando em confirmar, então não é automática". Se ela confirma tudo sem olhar, quem decidiu foi o sistema, e o clique só esconde isso. O teste é prático: ela vê o que pesou? tem tempo? já discordou alguma vez? E rodar o mesmo modelo de novo não é revisão: repete o erro com a mesma cara.

**Se ele travar:** uma prova corrigida por máquina. Pedir revisão é alguém abrir a *sua* prova. Passar o cartão na leitora outra vez não é.

**Para ir mais fundo:** muito texto diz que a lei exige revisão "por pessoa natural". A redação de 2018 dizia; a que vale hoje não diz, e a ANPD ainda trabalhava na regulamentação do artigo em dezembro de 2026. A pessoa é recomendação de desenho desta aula, não citação da lei; se um clique de confirmação tira o caso do art. 20 é pergunta para o jurídico. A lei protege segredo comercial ao explicar critérios, mas recusar a explicação por esse motivo permite à ANPD auditar o sistema em busca de discriminação (§ 2º). Registre só o que pesou: copiar o cadastro inteiro cria mais um lugar para apagar.

### rastreamento

**Comece por:** peça que ele abra um site próprio, vá à aba Rede do DevTools, recarregue e conte quantos endereços **não** são dele. Cada um recebeu alguma coisa sobre o visitante.

**A ideia:** um **pixel** é uma imagem invisível hospedada em outra empresa. Para baixá-la, o navegador do visitante faz um pedido àquela empresa, e junto vão o IP e o cookie que ela mesma gravou antes. Quem monta o pedido é o trecho de script que ela mandou colar no site, e ele põe o endereço da página dentro. Um trecho colado, e outra empresa sabe quem visitou o quê.

**Mostre:**

```http
GET /pixel.gif?ev=PageView&url=https%3A%2F%2Fclinica.exemplo.com%2Fagendar%2Foncologia HTTP/1.1
Host: anuncios.exemplo.net
Cookie: uid=9f31c2
User-Agent: Mozilla/5.0 (...)
```

Não há nome, CPF nem formulário. E a empresa de anúncios acabou de saber que o navegador `9f31c2`, o mesmo que ela já viu em outros sites, está marcando oncologia. Naquele endereço, a URL **é** dado de saúde. A clínica não vendeu nada; colou um trecho de marketing.

E apagar cookies? Existe o ***fingerprint***: tela, fontes, fuso, idioma e versão, somados, formam uma combinação rara o bastante para reconhecer o navegador. Não há arquivo para limpar.

O que fazer, em três decisões: tirar o que ninguém usa; não pôr terceiros em página sensível; e, no que sobrar, carregar o script **só depois do sim**. O banner honesto é aquele em que recusar dá tanto trabalho quanto aceitar.

**Onde confunde:** "tenho banner, então estou em dia". Abra a aba Rede *antes* de clicar em qualquer botão dele. Se o pixel já disparou, o banner é decoração.

**Se ele travar:** o carteiro que anota quem recebe carta de qual remetente. Ele não abre nenhuma, e em um mês sabe quem está doente e quem está devendo.

**Para ir mais fundo:** a base, pelo guia de cookies da ANPD: o estritamente necessário e a medição de audiência com dado agregado podem caber em legítimo interesse; publicidade dificilmente cabe, sobretudo com cookie de terceiros e perfil, e o caminho é o consentimento. Botão único, "recusar" escondido e opção já ligada estão na lista do que evitar. Em abril de 2025 o Google anunciou que o Chrome mantém os cookies de terceiros como escolha do usuário.

### linddun

**Comece por:** o `modelo-de-ameacas.md` da 1.3. Pergunte: "em qual linha dele está o pixel da clínica?". Em nenhuma. O STRIDE pergunta o que um atacante faz, e ali não há atacante.

**A ideia:** o **LINDDUN** é o STRIDE da privacidade, criado na KU Leuven, na Bélgica. São sete perguntas para fazer a cada seta do diagrama. A diferença de fundo: aqui a ameaça pode ser **o próprio sistema funcionando como foi projetado**. Não leia as sete como lista a decorar; leve uma loja com assistente e faça três em voz alta, com a terceira entre elas. As outras ele lê.

**Mostre:**

| Categoria | A pergunta | Na loja |
|---|---|---|
| **L**inking (ligar) | dá para juntar ações da mesma pessoa? | o analytics liga três visitas pelo mesmo ID |
| **I**dentifying (identificar) | dá para saber quem é? | o "comentário anônimo" conta o cargo e o bairro |
| **N**on-repudiation (não poder negar) | fica uma prova contra a pessoa? | "visto às 23h12" mostrado ao lojista |
| **D**etecting (perceber) | dá para saber que o dado *existe*? | "este email já tem conta" na tela de cadastro |
| **D**ata disclosure (dado demais) | coleta ou espalha mais que o preciso? | o prompt leva o cadastro inteiro |
| **U**nawareness (não saber, não poder intervir) | ela sabe, e consegue mudar? | a conversa é lida por IA e ninguém avisou |
| **N**on-compliance (fora da regra) | descumpre lei ou boa prática? | conversa de 2022 ainda guardada, sem prazo |

A quarta pede um curioso do lado de fora. As outras acontecem num dia normal, sem invasor nenhum.

Repare na terceira: é a inversão que mais ensina. No STRIDE, *não poder negar* é **desejável**, porque você quer provar quem apagou o pedido. Aqui é **ameaça**, porque a prova pesa contra a pessoa: pense em quem fez uma denúncia. O mesmo log é defesa numa lista e risco na outra, e quem decide o equilíbrio é você: guarde a prova da ação do administrador, não do hábito do cliente.

A modelagem termina no papel. O que o código não resolve, o contrato cobre: que dado o provedor trata, o aviso de incidente (13.2), e devolução ou exclusão no fim.

**Onde confunde:** "já fiz STRIDE, e ele tem vazamento de informação". O I do STRIDE é alguém ver o que não devia. O LINDDUN pergunta também pelo que você mesmo faz com quem tem direito de ver.

**Se ele travar:** uma pergunta só, para cada seta: "a pessoa ficaria surpresa se soubesse?".

**Para ir mais fundo:** o nome completo da sexta categoria é *unawareness and unintervenability*. No material oficial há um exemplo perfeito de *detecting*: tentar abrir o prontuário de uma celebridade numa clínica de reabilitação e receber "acesso negado" já conta que ela se tratou ali. É a mensagem de login da 4.1 vista pelo lado da privacidade. Para time pequeno, o LINDDUN GO é um baralho: um desenho do sistema e as cartas.

## Marcos

`node .claude/scripts/trilha.js milestone 14.2 <id>`:

- `privacidade-no-codigo`: ele descreve a ordem da exclusão e o que fica, por quê e até quando. *Previsão, antes:* a loja faz um backup por semana, na segunda. Uma conta foi apagada na terça, com tudo certo; na sexta o banco corrompe e volta a cópia de segunda. O que acontece com essa pessoa? Caça quem trata exclusão como um DELETE que termina.
- `llm-suboperador`: ele decide o que vai no prompt e diz o amparo da transferência. *Conceito:* um escritório de advocacia de Manaus guarda tudo no Supabase em São Paulo e resume petições por uma API dos EUA. Há transferência internacional? O que muda se ele trocar por um provedor que processa e guarda só na União Europeia? Caça quem olha a região do banco e esquece a do prompt. (Nos dois casos há; no segundo, o destino já é reconhecido como adequado.)
- `decisao-automatizada`: ele desenha pedido, fila, registro e explicação. *Aplicação:* uma imobiliária usa LLM para recusar fichas de locação; um corretor clica "confirmar" em 200 por dia. Alguém pede revisão: o que existe para mostrar, e o que você muda? Caça quem acha que o clique tira a decisão do art. 20.
- `rastreamento`: ele abre a aba Rede do próprio site e diz o que sai, para quem e com que base.
- `linddun`: ele acrescenta ao `modelo-de-ameacas.md` ao menos três ameaças de categorias diferentes, uma sem invasor.

## Caso real

Meta e ANPD, 2024. Uma nova política de privacidade, em vigor desde 26 de junho, permitia treinar IA generativa com as publicações dos usuários; a base alegada era legítimo interesse. Em 2 de julho, a ANPD mandou suspender o tratamento, com multa diária de R$ 50 mil. Os motivos: a base parecia errada, porque havia risco de dado sensível no meio e porque quem postou anos antes não esperava esse uso; faltava transparência; era difícil se opor; e havia dados de menores sem proteção. Em 30 de agosto, com um plano de conformidade, a ANPD liberou com restrições: aviso às pessoas, um formulário simples para dizer não, e nada de contas de menores até a decisão final.

Conte depois do marco `llm-suboperador`. A lição é a da 14.1, em escala gigante: já ter o dado não é ter permissão para o uso novo.

## Laboratório

Na oficina, com a **lojinha** do kit (a mesma da 13.1 e da 13.3; não é preciso ter feito aquelas), umas duas horas. Leia o `material.md` com ele: tem o roteiro, a ordem e o extra. Só com a titular fictícia que o kit cria, nunca com a conta de uma pessoa real. Os comandos rodam na caixa, em `~/oficina/kit`.

1. **A prova.** `lojinha/lojinha.sh subir` e `lojinha/lojinha.sh titular`, que cria uma cliente de teste com rastro espalhado. Escreva a consulta que acha tudo o que o sistema sabe dela. *Esperado:* ela aparece em vários tipos de lugar, incluindo texto livre e arquivo. Se só vier o cadastro, falta procurar por nome, email e CPF, e não só pelo ID.
2. **A exclusão.** Escreva `~/oficina/lojinha/app/excluir.mjs`, que recebe o ID, segue a ordem do marco e pode ser retomado, e rode com `lojinha/lojinha.sh excluir <id>`. *Esperado:* a prova do passo 1 volta só com o registro da exclusão, que guarda o ID e mais nada. Nome, email ou CPF em qualquer lugar é falha. A contagem de `eventos` não diminui.
3. **A retenção.** Crie a função `reter_lojas(dias)`, que apaga os pedidos de lojas canceladas há mais tempo que isso. *Esperado:* 91 dias some, 89 fica, loja ativa fica. Se todas sumirem, confira se a conta parte da data do cancelamento.
4. **Confira.** `./oficina conferir 14.2`. Ele cria outra titular, trava a pasta de arquivos no meio da exclusão, destrava e retoma. *Esperado:* `14.2: passa`. No fim, `lojinha/lojinha.sh parar`.
5. **A decisão, no papel.** Numa decisão automática de um sistema dele (ou a triagem de pedidos suspeitos de uma loja), ele desenha o registro, o pedido de revisão e a tela em que uma pessoa decide. *Esperado:* a decisão da pessoa aparece ao lado da automática, sem apagá-la, e a tela mostra o que a decisão usou.

Passa se o `conferir` passa, ele tem a tabela de lugares (apaga, desliga da pessoa ou guarda, por quê e até quando) e entrega, por escrito, o que fica nos backups e por quanto tempo.

Sem a caixa à mão, o exercício é no papel, com o inventário da 14.1: para cada linha, o que acontece na exclusão (apaga, desliga da pessoa, guarda), em que passo, por quê e até quando; e o parágrafo que ele mandaria ao titular sobre os backups. O SQL do teste de retenção roda em qualquer Postgres local.

## Para fixar

No fim, ele deveria conseguir dizer, sem olhar:

- Excluir é um processo com ordem, que pode ser retomado e só termina quando o último backup vence; a lista de excluídos fica fora do banco.
- O banco pode estar em São Paulo e o prompt, nos Estados Unidos. Antes do contrato, eu mando menos.
- Só consigo explicar uma decisão automática se gravei o que pesou na hora em que ela aconteceu.
- Em privacidade, o sistema funcionando certo também pode ser a ameaça.
- No meu sistema, quando alguém exclui a conta, hoje sobra ___, e eu vou resolver com ___.

Próxima: 15.1, Ciclo de desenvolvimento seguro para um time pequeno. Gancho: você fez uma vez, com atenção; a próxima aula faz isso acontecer quando ninguém está olhando.
