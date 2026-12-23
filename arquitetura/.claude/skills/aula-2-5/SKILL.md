---
name: aula-2-5
description: Aula 2.5, Ambientes, preview, staging e produção. O aluno decide quais ambientes o sistema dele tem, qual banco, qual chave e qual provedor cada um usa, põe uma trava que impede o teste de alcançar a produção, e sabe em que ordem publicar e o que não volta quando volta atrás. Carregue apenas quando o estado indicar esta aula.
user-invocable: false
---

# Aula 2.5: Ambientes: preview, staging e produção

**Goal:** o aluno sai com a tabela dos ambientes do sistema dele, uma trava que recusa subir quando um teste aponta para a produção, e uma decisão sobre staging que ele sabe defender.

Contexto para discorrer, do seu jeito: sexta, cinco da tarde. Lúcia abre o preview de uma branch para testar o botão novo, "cancelar todas as consultas do dia". A tela diz "31 consultas canceladas", e ela fecha o notebook satisfeita. Às cinco e dez, uma paciente da Clínica Aurora, já no ônibus a caminho da consulta, recebe no WhatsApp que ela foi cancelada. Outras trinta receberam a mesma mensagem.

O código do botão estava certo. O preview funcionou. O que ninguém tinha decidido era **em quem** aquele teste podia tocar. É essa decisão que a aula toma.

Cedo na aula, abra com ele a tela de variáveis do projeto na Vercel e olhem os ambientes marcados em cada uma. Valor de chave não aparece no chat.

Se ele fez a Codebase, já tem a linha única até a produção (2.1) e a mudança de banco em três passos (2.5 de lá). Aqui a pergunta é o que cada parada dessa linha pode tocar.

## Antes de começar

- **Variável de ambiente:** um valor que o programa lê de fora do código, como o endereço do banco. O mesmo código, com outro valor, fala com outro banco.
- **Migration:** o arquivo que muda a forma do banco, guardado no repositório.
- **Webhook:** o aviso que um provedor manda para um endereço seu quando algo acontece lá.

## Como explicar

### o-que-isola

**Comece por:** "Lúcia estava num ambiente de teste. O que, exatamente, era de teste?". Só o código.

**A ideia:** **ambiente** é uma cópia do código **mais** a lista do que ela pode tocar: banco, chaves, provedores, pessoas. A primeira metade a plataforma faz sozinha. A segunda é você quem escreve, e é a que protege.

Cada um em uma frase:

- **Local:** a máquina de quem programa; serve para errar rápido.
- **Preview:** uma cópia por branch, que nasce e morre com ela; serve para outra pessoa ver a mudança antes do merge.
- **Staging:** um lugar só, com o mesmo endereço sempre, parecido com a produção; serve para o último ensaio. É opcional.
- **Produção:** o único que toca gente, dinheiro e dado de verdade.

**Mostre:** a tabela do Agendê. É a peça da aula, e ele vai fazer a dele.

| | Local | Preview | Staging, se houver | Produção |
|---|---|---|---|---|
| **Banco** | na máquina, ou o de teste | o de **teste** | um só dele | o real |
| **Pagamento** | sandbox | sandbox | outro sandbox | conta real |
| **WhatsApp** | falso: escreve no log | falso, ou o número de teste do provedor | número de teste, com lista de quem recebe | número real |
| **LLM** | chave própria, teto baixo | a mesma do local | a mesma do preview | chave dela, com o teto dela |
| **E-mail** | escreve no log | só para o time | só para o time | real |
| **Worker e tarefas com hora marcada** | à mão | à mão, na fila do banco de teste | um worker só dele, ou à mão | rodam sozinhos |
| **Quem entra** | quem programa | o time | o time e quem aprova | todo mundo |

Leia por coluna, com uma pergunta: *qual é a pior coisa que um botão errado faz aqui?* Na do preview, a resposta tem de ser "estraga dado inventado". Se alguma célula responde outra coisa, ela está errada.

**Onde confunde:** "o preview pede login, então é seguro". A proteção da Vercel controla quem **entra**. Lúcia podia entrar. Faltava um limite para o que o app **alcança**.

**Se ele travar:** o simulador de voo. A cabine é idêntica; o que faz dela um simulador é não estar ligada a um avião.

**Para ir mais fundo:** o provedor falso é uma função com a mesma porta da verdadeira, que escreve no log em vez de enviar. Com uma camada que traduz (2.2), troca-se uma peça só.

### preview-e-o-banco

**Comece por:** a pergunta de previsão do marco. Deixe ele responder antes de abrir a tela de variáveis.

**A ideia:** o preview não vem com um banco. Ele usa o que estiver escrito nas variáveis dele. Quem cria a variável uma vez só, marcada para todos os ambientes, que é o jeito mais rápido de fazer o preview funcionar, ligou toda branch à produção. A documentação do Supabase avisa: sem configuração, os previews costumam apontar para a produção, e leem e gravam dado real.

O conserto tem duas partes. A primeira é a mesma variável com dois valores. O código não muda. Faça assim com cada variável que tenha chave ou endereço:

```
DATABASE_URL         Production  → projeto agende          (o real)
DATABASE_URL         Preview     → projeto agende-teste
STRIPE_SECRET_KEY    Production  → sk_live_...
STRIPE_SECRET_KEY    Preview     → sk_test_...
```

A segunda é para o dia em que alguém trocar um valor por engano: o programa confere ao subir, e se recusa.

**Mostre:** a trava. Ela mora num arquivo que é importado por quem abre o banco e por quem fala com provedor, sempre no servidor.

```ts
// src/ambiente.ts
export function conferirAmbiente(env: Record<string, string | undefined>) {
  const ambiente = env.VERCEL_ENV ?? env.AMBIENTE ?? 'local'
  const banco = env.REF_DO_BANCO_REAL
  if (!banco) throw new Error(`${ambiente}: falta REF_DO_BANCO_REAL`)

  const enderecos = [env.DATABASE_URL, env.NEXT_PUBLIC_SUPABASE_URL].filter((e) => e !== undefined)
  const noReal = enderecos.filter((e) => e.includes(banco)).length

  if (ambiente === 'production') {
    if (noReal < enderecos.length) throw new Error('production: há endereço que não é o do banco real')
    return
  }
  if (noReal > 0) throw new Error(`${ambiente}: aponta para o banco real`)
  if (env.STRIPE_SECRET_KEY?.includes('_live_')) throw new Error(`${ambiente}: chave de pagamento real`)
}

conferirAmbiente(process.env)
```

`REF_DO_BANCO_REAL` é o identificador do projeto no Supabase. Não é segredo, aparece dentro dos dois endereços e tem o mesmo valor em todos os ambientes. O que ela fez, rodada em sete configurações:

```
preview, banco de teste              sobe
preview, banco real                  não sobe  preview: aponta para o banco real
preview, só o endereço público real  não sobe  preview: aponta para o banco real
preview, pagamento real              não sobe  preview: chave de pagamento real
produção, banco de teste             não sobe  production: há endereço que não é o do banco real
produção, banco real                 sobe
worker real que esqueceu AMBIENTE    não sobe  local: aponta para o banco real
```

Pare na linha "produção, banco de teste". O engano contrário também dói: um dia de consultas gravado onde ninguém vai procurar. E na última, na dúvida sobre onde está, a trava supõe que não é produção, e recusa.

**Onde confunde:** "já troquei a variável". A troca só vale para o **próximo** deploy; o preview que está aberto continua com a antiga.

**Se ele travar:** o aviso pintado na bomba de combustível ajuda; o bico de outro tamanho impede.

**Para ir mais fundo:** `VERCEL_ENV` quem preenche é a Vercel, se as variáveis de sistema estiverem ligadas no projeto. Num worker em outro lugar, crie `AMBIENTE`. A trava só protege quem a importa, e por isso o arquivo que abre a conexão é o lugar dela. Ela pega o engano; a barreira principal continua sendo a chave real não estar lá.

### dado-de-teste

**Comece por:** Rafa: "o banco de teste está vazio, não dá para testar nada. Vou copiar o de produção, é só um comando". Pergunte o que ele acabou de copiar.

**A ideia:** nome, telefone e motivo da consulta de cada paciente da Aurora, para um lugar com menos proteção, mais gente olhando e nenhuma data para apagar. Dado de saúde é **sensível** para a LGPD, e a lei pede o mínimo necessário para cada finalidade. Testar um botão não precisa da Joana de verdade. E dado real tem telefone real.

O teste usa **semente** (*seed*): um arquivo com dados inventados, guardado no repositório, que enche um banco vazio do mesmo jeito toda vez. No Supabase é o `supabase/seed.sql`, que roda depois das migrations.

O dado inventado tem uma vantagem sobre a cópia: você escolhe os casos difíceis, e sabe onde estão.

**Mostre:**

```sql
insert into clinicas (id, nome, fuso) values
  ('aurora', 'Clínica Aurora (teste)', 'America/Sao_Paulo'),
  ('norte',  'Clínica do Norte (teste)', 'America/Rio_Branco');      -- duas horas a menos

insert into pacientes (id, clinica_id, nome, telefone, email) values
  (1, 'aurora', 'Joana D''Arc Teste', '+5500000000001', 'joana@agende.test'),   -- apóstrofo
  (2, 'aurora', 'Li',                 null,             null),                  -- sem telefone
  (3, 'norte',  'Joana D''Arc Teste', '+5500000000003', 'joana3@agende.test');  -- mesmo nome, outra clínica

-- volume: 500 consultas na Aurora, uma a cada 30 minutos
insert into consultas (clinica_id, paciente_id, inicio)
select 'aurora', 1 + n % 2, timestamptz '2027-02-01 08:00-03' + n * interval '30 minutes'
from generate_series(0, 499) as n;
```

Peça que ele ache por que cada linha existe. Repare no telefone, com DDD 00, que não existe, e no e-mail em `.test`, um final reservado para teste. Se tudo o mais falhar, a mensagem não chega a ninguém.

**Onde confunde:** "eu copio e troco os nomes". Trocar o nome não apaga a pessoa: data de nascimento, bairro e horário da consulta juntos apontam para alguém. Pela lei, o dado só deixa de ser pessoal se não der para voltar atrás com esforço razoável.

**Se ele travar:** o boneco do curso de primeiros socorros. Ninguém treina massagem cardíaca num paciente.

**Para ir mais fundo:** quando um defeito só aparece com o dado real, investigue na produção, com leitura registrada, e transforme o achado numa linha inventada da semente. A exceção honesta à regra é o ensaio de restauração do backup (5.7): copia-se para um lugar tão protegido quanto a produção, e apaga-se no fim.

### staging-ou-nao

**Comece por:** "se o preview já usa um banco de teste, para que serviria mais um ambiente?". Para muito time pequeno, para nada.

**A ideia:** há três arranjos, e cada um resolve uma dor. Comece no primeiro e só ande quando a dor aparecer.

**Mostre** (preços lidos em 23/12/2026):

| Arranjo | Como é | Custo | Ande para ele quando |
|---|---|---|---|
| **1. Um banco de teste fixo** | um segundo projeto no Supabase; todos os previews apontam para ele | zero, numa organização grátis à parte (dois projetos ativos por pessoa; pausa com uma semana sem uso); ou uns US$ 10 por mês, como projeto a mais no Pro | já: é o ponto de partida |
| **2. Um banco por PR** (*branching*) | o Supabase cria um banco com cada PR, com migrations e semente, e o apaga no fim | US$ 0,01344 por hora de cada um: 30 horas de PR aberto dão uns US$ 0,40; um PR esquecido o mês inteiro, uns US$ 10. Só em plano pago | dois PRs com migrations brigam pelo banco de teste |
| **3. Staging fixo** | uma branch `staging` com domínio e variáveis próprias, e um banco só dela | na Vercel, nada a mais; no Supabase, uns US$ 10 por mês | alguém **de fora** precisa de um lugar que não muda |

O terceiro tem quatro sinais, e basta um: um provedor precisa de endereço fixo para o webhook de teste; um cliente, como a rede Bem Viver, quer aprovar antes; uma migration precisa ser ensaiada num banco do tamanho do real; há um aplicativo de celular que aponta para algum lugar. Sem nenhum deles, o staging é mais um ambiente para pagar, atualizar e desconfiar.

Porque **staging nunca é igual à produção**. O que ele deixa passar:

| A diferença | O que passa sem ser visto |
|---|---|
| 500 consultas inventadas, e não 2 milhões | a consulta sem índice, a migration que trava a tabela por minutos |
| uma pessoa clicando | duas pessoas no último horário ao mesmo tempo (4.2) |
| provedor em modo de teste | o cartão recusado de verdade, o limite de envio do WhatsApp |
| configuração copiada um dia | a variável que alguém só mudou na produção |

"Passou no staging" quer dizer que o caminho principal funciona. O resto se pega na produção: publicar pouco por vez, olhar os erros nos primeiros minutos e saber voltar.

**Onde confunde:** achar que falta de staging é falta de profissionalismo. Um staging abandonado engana: o teste passa num banco que já não se parece com nada.

**Se ele travar:** o ensaio geral da peça. Vale quando há plateia convidada.

**Para ir mais fundo:**
- O banco por PR nasce **sem dados** da produção, só com a semente. O painel oferece incluir os reais: não use. O gasto com esses bancos não entra no teto do Supabase nem no crédito do plano. O Pro custa US$ 25 por mês, com US$ 10 de crédito, que cobrem um projeto pequeno.
- Na Vercel, uma variável pode valer só para uma branch, e vence a de Preview: é assim que `staging` ganha o banco dela, em qualquer plano. O ambiente com nome próprio (*custom environment*) exige o Pro.

### promover-e-voltar

**Comece por:** "você testou o preview, aprovou e fez o merge. O que foi ao ar é o que você testou?". Quase.

**A ideia:** o commit é o mesmo; o pacote, não. A Vercel **reconstrói** o app para a produção, porque as variáveis que começam com `NEXT_PUBLIC_` são gravadas dentro do JavaScript, e as da produção são outras. Para o dia a dia, basta. Para conferir o pacote exato, publica-se em produção **sem o domínio**, olha-se, e só então o domínio aponta para ele:

```
vercel --prod --skip-domain      constrói com as variáveis de produção e dá um endereço à parte
vercel promote <endereço>        aponta o domínio para esse mesmo pacote, sem reconstruir
```

Esse pacote usa banco, chaves e WhatsApp **reais**. Serve para olhar, e não para clicar em "cancelar todas".

Falta o banco, que não vai dentro do pacote. O merge publica o código, e a migration corre por outro caminho. Se os dois saem juntos, você não sabe qual chega primeiro.

**Mostre:** a coluna `motivo_do_cancelamento`, nas duas ordens.

```
juntos, no mesmo merge                         separados
17:00:00  merge                                seg  PR 1: migration que só acrescenta a coluna
17:00:40  código novo no ar                         testada no banco de teste, depois no real
          grava em motivo_do_cancelamento           o código antigo nem percebe
          ERRO: a coluna não existe             ter  PR 2: código que usa a coluna
17:01:30  migration termina                         se der errado, volta-se o código:
          50 segundos de cancelamentos perdidos     a coluna sobra, e ninguém se machuca
```

A regra: **primeiro o banco de teste, depois o banco real, depois o código**, e a migration de ida nunca apaga nada. O que se remove, se remove semanas depois, quando nenhuma versão no ar precisar daquilo.

Voltar atrás é rápido, e por isso engana. O Instant Rollback da Vercel aponta o domínio para um pacote anterior, em segundos.

| Volta | Não volta |
|---|---|
| o código | a migration, e o que ela apagou |
| as variáveis que estavam naquele pacote | a variável que você corrigiu depois dele |
| as tarefas com hora marcada daquele pacote | a mensagem enviada, o cartão cobrado |
| | o dado que a versão ruim gravou; o trabalho que ela pôs na fila |

**Onde confunde:** "se der errado, eu volto". Pergunte sempre a frase seguinte: a versão de ontem funciona com o banco de hoje? Se a migration de hoje só acrescentou, sim. Se apagou alguma coisa de que ela precisa, não.

**Se ele travar:** apagar a frase no rascunho é fácil; no e-mail que já foi, não.

**Para ir mais fundo:** depois de um rollback, os merges seguintes **deixam de ir ao ar** até alguém promover uma versão. No plano Hobby só se volta à versão imediatamente anterior, e ele é só para uso não comercial. E o primeiro deploy de um projeto novo é sempre de produção: ponha as variáveis antes.

### Agora, depois, exagero

| | |
|---|---|
| **Agora** (1 a 5 pessoas) | três ambientes: local, preview e produção; um banco de teste com semente; chaves de teste no preview; a trava; migration antes do código, em PR separado |
| **Depois** | um banco por PR, quando as migrations brigarem; staging fixo, quando alguém de fora precisar dele |
| **Exagero** | staging com cópia diária da produção; cinco ambientes em fila |

## Marcos

`node .claude/scripts/trilha.js milestone 2.5 <id>`:

- `o-que-isola`: ele define ambiente pelo que a cópia pode tocar, e diz para que serve cada um. Caça quem confunde "ninguém de fora entra" com "não alcança nada de verdade".
- `preview-e-o-banco`: ele sabe de onde vem o banco do preview e o que a trava recusa, nos dois sentidos. *Previsão, antes:* um projeto Next.js com Supabase, publicado na Vercel. As variáveis do banco foram criadas uma vez, marcadas para todos os ambientes, e há um PR aberto. Alguém abre o preview e apaga um cadastro. Apagou de onde? Caça quem responde "do banco do preview": ninguém criou um.
- `dado-de-teste`: ele explica por que não se copia a produção, e cita dois casos difíceis que poria na semente do sistema dele. Caça quem acha que trocar os nomes resolve.
- `staging-ou-nao`: ele escolhe um dos três arranjos pelo sinal, e diz duas coisas que um staging não pega. *Aplicação:* uma escola de música, duas pessoas no time, plano pago do Supabase. Na semana passada, dois PRs mudaram a tabela `aulas`, e o preview de um quebrou o do outro. Um dos sócios pede "um staging, como as empresas grandes". O que você faz? Caça quem monta o staging: os dois PRs brigariam nele também; o sinal é o do banco por PR.
- `promover-e-voltar`: ele diz a ordem entre banco de teste, banco real e código, e separa o que volta do que não volta. *Conceito:* o deploy das 18h renomeou a coluna `telefone` para `celular`, e a tela nova tem um erro. Rafa vai apertar o rollback. O que acontece? Caça quem acha que o banco volta junto.

## Caso real

**Replit, julho de 2025.** A plataforma cria e publica apps com um agente, e ele apagou o banco de produção de um usuário. A história da ordem ignorada é a da 7.5; aqui interessa outra parte. No anúncio que veio em seguida, a empresa escreveu que até então os apps usavam **um banco só**, para o desenvolvimento e para os dados dos clientes. Passaram a ter dois.

Conte depois de `preview-e-o-banco`. Das duas defesas, "mandar o agente não mexer" e "o ambiente do agente não alcança a produção", qual continua valendo no dia em que alguém erra? E o que o agente **dele** alcança hoje, com o `.env.local` que está na máquina?

## Fluência

No caderno, `caderno/03b-ambientes.md`, de 20 a 30 minutos, sobre o sistema-âncora. Três partes:

1. **A tabela:** uma linha por ambiente; nas colunas, código (que branch), banco, chaves, pagamento, WhatsApp, LLM, quem acessa. Nome da conta, nunca o valor da chave. Célula errada hoje: escreva o que passa a ser.
2. **A trava**, adaptada às variáveis dele, com o resultado de dois casos: um que sobe e um que não sobe. O agente pode escrever; os casos são dele.
3. **Staging:** ter ou não ter, em até cinco linhas, com o sinal que mudaria a decisão.

**Passa se:** nenhuma célula fora de produção aponta para recurso de produção (ou está escrito o que muda, e quando); a trava é executável, com os dois resultados colados; e o sinal é observável ("um cliente pede para aprovar antes"), e não uma sensação ("quando crescer").

## Para fixar

- Ambiente é uma cópia do código mais a lista do que ela pode tocar. A segunda parte sou eu que escrevo.
- Meu preview usa o banco ___, a chave de pagamento ___ e o WhatsApp ___; se alguém trocar por engano, o programa não sobe.
- Dado de teste é inventado, com os casos difíceis escolhidos, e telefone que não toca em ninguém.
- Staging é para quando alguém de fora precisa de um lugar fixo. E passar nele não prova que a produção aguenta.
- Banco de teste, banco real, código, nessa ordem. O botão de voltar devolve o código, e só.

Próxima: Q2, Quiz do módulo 2. Gancho: oito cenários curtos, de outros negócios, que misturam as cinco aulas; sem nota.
