---
name: aula-2-2
description: Aula 2.2, Como os sistemas conversam. O aluno dá um dono a cada dado, escreve a regra de negócio num lugar só, trata como contrato tudo de que o outro lado já depende, confere esse contrato por máquina na porta, convive com programas velhos que ele não consegue atualizar e decide por escrito até quando aceita a versão antiga. Carregue apenas quando o estado indicar esta aula.
user-invocable: false
---

# Aula 2.2: Como os sistemas conversam

**Goal:** o aluno aponta o dono de cada dado do projeto dele e sabe quando uma cópia é aceitável, separa quem mede de quem conclui, põe a conferência na porta do sistema em vez de confiar no tipo, sabe o que fazer com o que chega velho, estranho ou quebrado, e defende uma data para parar de aceitar a versão antiga.

Contexto para discorrer, do seu jeito: abra com uma aluna da Farol. A Lia entregou um exercício. Na tela dela está escrito "aprovada, 7,1". Na tela da equipe, sobre a mesma entrega, está "reprovada, 6,8". Nenhum dos dois programas tem erro: cada um faz a conta que lhe mandaram fazer, e em março alguém mudou os pesos num deles. Pergunte quem está certo. A resposta honesta é que ninguém sabe dizer, e esse é o defeito.

Enquanto o projeto é um programa só, uma mudança se espalha sozinha. Quando vira site, painel e um programa no computador do aluno, cada ligação entre eles é uma promessa, quase sempre feita sem ninguém perceber. A aula percorre as quatro perguntas de qualquer ligação: de quem é este dado, onde mora a regra, o que o outro lado já supõe, e o que fazer com quem ficou na versão de ontem. Fica para depois: se esses sistemas moram no mesmo repositório (2.3) e como mudar o banco sem parar ninguém (2.5).

## Antes de começar

- **Evento:** um aviso de que algo aconteceu ("a Lia entregou a aula 1.2"), em texto JSON, enviado pela rede. É assim que o `motor`, no computador do aluno, fala com o `site`.
- **Interface** (1.2): o pedaço de um módulo que os outros usam. Aqui é a mesma ideia, com uma diferença que muda tudo: os dois lados não são publicados juntos.
- **Regra duplicada que diverge** (1.3): duas cópias da mesma regra, e um dia só uma muda. Hoje as cópias estão em programas diferentes.

## Como explicar

### um-dono

**Comece por:** "o nome da turma mudou de Turma A para Turma da Manhã. Em quantos lugares ele está escrito?". Deixe ele listar os da Farol e depois os de um dado do projeto dele.

**A ideia:** para cada dado, um sistema é o **dono**: só ele grava. Os outros leem do dono ou pedem a ele que mude. Com dois donos, a pergunta "qual está certo?" não tem resposta, e todo conserto vira adivinhação.

Isso não proíbe cópia. Cópia serve para ser rápido, para funcionar com o outro fora do ar, ou para guardar como era num certo dia. O que se proíbe é cópia escondida. A **cópia declarada** diz três coisas: de quem veio, de quando é, e o que acontece quando o original muda.

**Mostre:** a tabela da Farol. Cubra a última coluna e peça que ele a preencha.

| Dado | Dono | Cópia | Quando o original muda |
|---|---|---|---|
| nome da turma | painel | cabeçalho do site, refeito a cada 10 minutos | a cópia é trocada; pode ficar 10 minutos atrás |
| medida dos critérios | motor | o evento guardado no site | não muda: é o que foi medido naquele dia |
| nota da entrega | site | impressa no certificado | o certificado **não** muda: vale a do dia da emissão |

A primeira e a última linha são cópias, com regras opostas, e as duas estão certas. Errado seria não saber qual é qual.

**Onde confunde:** "todos usam o mesmo banco, então o dado já está num lugar só". O lugar é um, e os donos são três: se site, painel e motor gravam na mesma tabela, qualquer um estraga o dado do outro, e ninguém muda uma coluna sem combinar com todos. Um banco, sim; a pergunta é quem **grava** em cada tabela.

**Se ele travar:** a ficha de matrícula numa secretaria. Todo mundo pode tirar xerox, mas só a secretaria corrige a original, e a xerox tem data. A analogia quebra num ponto: no computador ninguém escreve "xerox" na cópia, e por isso é preciso declarar.

**Para ir mais fundo:** dois programas gravando no mesmo banco é o *integration database* do Fowler. Ele reconhece o ganho (tudo sincronizado, sem camada no meio) e diz que a maioria dos arquitetos que respeita recomenda evitar, porque a ligação fica funda demais. Para cinco pessoas com um Supabase, o meio-termo é um banco com um dono por tabela, anotado.

### regra-num-lugar

**Comece por:** "a partir de segunda, a nota também conta a explicação do aluno". Pergunte em quantos lugares da Farol se mexe.

**A ideia:** são três: o motor calcula para mostrar na hora, o site calcula para a página do aluno, o painel calcula para a equipe. Dois se consertam com uma publicação. O terceiro está instalado no computador de cada aluno, e só muda quando cada um atualizar. Uma regra que mora lá não se corrige: espera-se que ela vá embora.

Daí sai um corte útil para qualquer sistema: **quem está na ponta mede, quem é dono conclui.** "Oito dos dez testes passaram" é medida; continua verdade para sempre. "Nota 7,1" é conclusão; depende de uma regra que vai mudar. Envie a medida e conclua num lugar só.

**Mostre:**

```
antes    motor → {"aluno":"lia","testes":8,"clareza":5,"nota":7.1}
         a conta está no motor, no site e no painel. Regra nova: três sistemas, um deles fora de alcance.

depois   motor → {"aluno":"lia","testes":8,"clareza":5}
         site e painel chamam calcularNota(), de regras/nota.ts. Regra nova: um arquivo.
```

Peça que ele classifique, do projeto dele, três campos que um sistema manda para outro: medida ou conclusão?

**Onde confunde:** achar que todo cálculo repetido é esta doença. Se o motor mostra ao aluno uma prévia da nota, tudo bem, desde que ela apareça como prévia e ninguém a guarde como nota.

**Se ele travar:** pergunte "se a regra mudar amanhã, este valor guardado continua verdadeiro?". Se não, é conclusão.

**Para ir mais fundo:** regra num lugar só traz uma pergunta nova: e as notas de ontem? Recalcular na leitura muda o passado sem avisar. Se o passado não pode mudar, guarde o resultado junto com a versão da regra que o produziu. No laboratório, a entrega antiga fica com a regra antiga porque não traz o critério novo. E quando `site` e `painel` não moram juntos para importar o mesmo arquivo, a regra fica com um deles, e o outro lê a nota pronta **do dono**.

### contrato

**Comece por:** a previsão. Mostre as duas primeiras partes do código abaixo e pergunte em que linha dá erro.

**A ideia:** contrato é **tudo de que o outro lado já depende**, tenha você prometido ou não. O nome do campo, se a data é texto ou número, a ordem da lista, a frase da mensagem de erro. Isso tem nome, Lei de Hyrum: com usuários suficientes, todo comportamento que dá para observar vira dependência de alguém.

Se é promessa, alguém precisa conferir. E o tipo do TypeScript não confere: ele some quando o programa roda. Quem escreve `as Conclusao` não verificou nada; pediu ao compilador que parasse de perguntar.

**Mostre:**

```ts
type Conclusao = { aluno: string; aula: string; feitoEm: string }

const texto = '{"aluno":"lia","aula":"1.2","feitoEm":1773190800000}'   // o motor mandou um número
const evento = JSON.parse(texto) as Conclusao                           // nenhum erro aqui
console.log(evento.feitoEm.slice(0, 10))                                // TypeError: evento.feitoEm.slice is not a function
```

O erro aparece na terceira parte, talvez dias depois, em outra tela, longe de quem mandou o dado. A conferência na porta traz o erro para a hora e o lugar certos:

```ts
export function lerConclusao(texto: string) {
  let e: Record<string, unknown>
  try { e = JSON.parse(texto) } catch { return { ok: false, motivo: 'o texto não é JSON' } }
  const { aluno, aula, feitoEm } = e ?? {}
  if (typeof aluno !== 'string' || typeof aula !== 'string') return { ok: false, motivo: 'falta aluno ou aula' }
  if (typeof feitoEm !== 'string') return { ok: false, motivo: `feitoEm: esperava texto, veio ${typeof feitoEm}` }
  return { ok: true, conclusao: { aluno, aula, feitoEm } }   // só o que usamos; campo a mais fica para trás
}
```

São duas decisões nesse código. Ele confere **o que usa** e ignora o resto, para que um campo novo não quebre ninguém. E ele recusa com um motivo em vez de completar: `feitoEm ?? hoje` não daria erro nunca, e encheria o banco de datas inventadas.

Falta a outra metade: alguém perceber **antes** de publicar. Guarde um exemplo de cada formato que existe na rua e rode um teste com eles a cada PR. Mudou o nome do campo de um lado, o teste fica vermelho na hora. É a diferença entre o documento que descreve o formato e a máquina que o confere.

**Onde confunde:** "acrescentar campo quebra o outro lado". Para quem lê só o que usa, não quebra. Quebra tirar, renomear, trocar o tipo e, a mais traiçoeira, mudar o **significado** mantendo o nome: `duracao` em minutos que passou a vir em segundos passa em qualquer conferência de tipo.

**Se ele travar:** peça um dado que ele recebe de fora (um webhook, uma planilha) e pergunte o que o código dele faz se um campo vier vazio. Se a resposta for "acho que quebra depois", é esse "depois" que a porta elimina.

**Para ir mais fundo:** quando isso **não** vale: entre duas pastas do mesmo programa, publicadas juntas, o compilador já confere os dois lados, e conferir de novo em cada função é ruído. A porta é onde entra texto de fora. Bibliotecas como a Zod escrevem a conferência e o tipo de uma vez só; o princípio é o mesmo, e o laboratório faz à mão para ele ver o que elas fazem.

### versoes-convivem

**Comece por:** "você publicou o motor novo às dez da manhã. Que versões estão falando com o site às dez e um?". Todas. Uma aluna abriu o notebook que estava fechado desde março.

**A ideia:** os dois lados nunca trocam no mesmo instante. Nem na web: quem está com a aba aberta continua com o código de ontem. Logo, quem recebe entende a versão de hoje **e** a de ontem, e a ordem de publicar é fixa: primeiro quem recebe aprende o formato novo, depois quem envia passa a usá-lo.

Para isso o evento diz a versão dele. O motor antigo da Farol não diz, porque ninguém pensou nisso; então "sem versão" passa a significar versão 1. A porta traduz todas para uma forma só, e o resto do sistema nem sabe que existem duas.

E o que não dá para entender? Há dois jeitos ruins: quebrar, que perde também os eventos seguintes, e adivinhar, que é pior porque ninguém percebe. O bom tem três partes: **guarde o texto original com o motivo, responda que recebeu, e ponha na frente de alguém**.

**Mostre:** faça ele preencher a coluna do meio antes.

| O que chegou | O que a porta faz | Por quê |
|---|---|---|
| formato atual, com um campo a mais | aceita e ignora o campo | não usamos |
| sem `versao` | lê como versão 1 e traduz | é o motor que já está instalado |
| versão 1, sem a `explicacao` | aceita, com a regra de antes | ausência não é zero: ninguém mediu |
| versão 2, sem a `explicacao` | separa | quem diz que é 2 prometeu mandar |
| `"testes": "oito"` | separa | trocar por 8 é um palpite: hoje acerta, um dia erra calado |
| versão 3 | separa | vai fazer sentido quando a porta aprender a 3; aí se processa de novo |

Repare nas linhas 3 e 4: o mesmo buraco, com respostas opostas. É a versão que diz qual das duas é.

**Onde confunde:** responder erro para o que foi guardado. O motor entende o erro como "não chegou" e manda de novo, para sempre. Se você guardou, a resposta é da faixa 200. Erro é para quando você **não** conseguiu guardar.

**Se ele travar:** o correio. A carta com endereço ilegível não vai para o lixo nem para uma casa parecida; vai para uma gaveta que alguém abre. Gaveta que ninguém abre é lixo com mais passos.

**Para ir mais fundo:** quem reenvia pode entregar duas vezes a mesma coisa. Dê um `id` a cada evento, criado por quem envia, e ignore o `id` já visto. Nas filas prontas, a gaveta tem nome: *dead-letter queue*, fila de mensagens mortas. A Vercel chama a aba velha falando com o servidor novo de *version skew* e tem proteção para isso nos planos Pro e Enterprise (dezembro de 2026).

### decisao-de-contrato

**Comece por:** o caso. Um mês depois do motor novo, 3 de cada 10 alunos ainda usam o antigo. A Ana quer todo mundo no critério novo. O Caio quer apagar o código que lê a versão 1.

**A ideia:** aceitar versão velha custa pouco por dia, e o custo não acaba sozinho. Todo caminho de volta precisa de uma data **ou** de um número que o encerre, e de alguém que olhe esse número. São três saídas honestas, e ele escolhe uma:

| Opção | A favor | Contra |
|---|---|---|
| desligar a versão 1 numa data, com aviso dentro do motor | a regra volta a ser uma só; o código encolhe | quem não atualizar para no meio do curso |
| desligar quando menos de N entregas por semana vierem dela | ninguém é surpreendido | pode nunca chegar; exige contar |
| aceitar para sempre, como parte do contrato | zero atrito para o aluno | duas regras para testar a cada mudança |

**Mostre:** o que faz a decisão ser boa, com a resposta do Caio reescrita: "Aceitamos a versão 1 até 30 de junho, fim da turma atual. A partir de 1º de junho o site avisa quem ainda a usa. A Bia olha a contagem toda segunda. Se em 15 de junho ainda forem mais de 20 alunos, adiamos para a turma seguinte. Recusei desligar já, e o melhor argumento a favor era que a equipe explica duas regras de nota para a mesma turma." Aponte o que há nela: prazo, quem olha, o que faria mudar, e a opção recusada levada a sério.

**Onde confunde:** "depois a gente tira" não é decisão, é a terceira opção sem ninguém ter escolhido.

**Se ele travar:** pergunte quem sofre em cada opção, e se essa pessoa pode fazer alguma coisa a respeito.

### Agora, depois, exagero

| Agora, com cinco pessoas | Quando crescer | Exagero |
|---|---|---|
| uma tabela de quem é dono de cada dado, e uma conferência em cada porta | um schema publicado, com o histórico de versões, quando outro time consumir | um serviço só para registrar schemas |
| número de versão no evento desde o primeiro dia | contar por versão e avisar quem está na velha | versão em toda função interna |
| lista de separados numa tela que alguém abre toda semana | alerta quando a lista passar de um número | plataforma de filas para cem eventos por dia |
| exemplos de cada formato num teste que roda em todo PR | cada consumidor manda os testes dele para quem fornece | contrato assinado entre duas pastas do mesmo programa |

## Marcos

`node .claude/scripts/trilha.js milestone 2.2 <id>`:

- `um-dono`: ele dá um dono a cada dado e separa cópia declarada de cópia escondida. *Conceito:* o aluno mudou de nome, e o certificado do ano passado ainda mostra o antigo; é defeito? Depende do que foi declarado. Caça quem acha que o banco compartilhado já resolve quem é dono.
- `regra-num-lugar`: ele separa medida de conclusão e sabe por que a regra não pode morar no que ele não atualiza. *Aplicação:* o motor manda `"atrasado": true`. Medida ou conclusão, e o que ele mandaria no lugar? A data da entrega; o prazo é regra e pode mudar.
- `contrato`: ele sabe que contrato é aquilo de que o outro já depende, que `as` não confere nada, e que a porta recusa em vez de completar. *Previsão, antes de rodar:* em que linha o código do `as` quebra? Na do uso, e não na da leitura. Caça quem põe valor padrão para "não dar erro".
- `versoes-convivem`: ele sabe a ordem de publicar e o que fazer com campo a mais, versão velha e texto estranho. *Aplicação:* o motor novo vai mandar `concluidoEm` no lugar de `feitoEm`. Quem publica primeiro, e o que a porta aceita nesse dia? O site, aceitando os dois. Caça quem responde erro para o que guardou.
- `decisao-de-contrato`: ele escolheu uma das três saídas, com prazo ou número, quem olha, o que mudaria a escolha e a melhor defesa da que recusou. *Para ele defender:* fique do lado da opção recusada por um minuto. Passa se a resposta fala de quem sofre com cada uma, e não de gosto.

## Caso real

**Renomear um país no GOV.UK.** O site do governo britânico tem uma página interna de passo a passo só para quando um país muda de nome. São seis blocos de trabalho e oito repositórios relacionados: editar uma lista aqui, migrar uma tabela ali, trocar texto num terceiro, corrigir inscrições de email. Um dos blocos só pode ser feito depois de outro estar no ar, porque confere o nome com o dono. E no último são dois PRs: um para o sistema aceitar o nome velho e o novo, e outro, depois da troca, para largar o velho. Conte depois de `um-dono`. A lição não é que eles erraram. Com vários sistemas, até um nome tem dono, cópias e ordem de mudança, e a diferença está em isso estar escrito.

**Cloudflare, 18 de novembro de 2025.** Uma consulta ao banco passou a devolver linhas repetidas depois de uma mudança de permissão. Ela gerava um arquivo que outro programa, da mesma empresa, lia com um limite de 200 itens; ninguém esperava passar dos cerca de 60 de sempre. O arquivo passou do limite, e o programa parou: entre 11h28 e 14h30 (UTC), muitos sites que passam pela Cloudflare responderam com erro. Conte depois de `contrato`. O limite era um contrato que só um dos lados conhecia, e a primeira correção prometida foi conferir o arquivo feito em casa com o mesmo rigor do que vem de um usuário.

## Laboratório

Na oficina, de 30 a 40 minutos. O objetivo é fazer uma regra nova custar um arquivo em vez de três sistemas, sem deixar na mão quem tem o motor antigo. Da pasta `oficina-codebase`:

```
node ../codebase/oficina-kit/kit.mjs preparar 2.2
```

O `LEIA.md` da pasta `labs/2.2` tem cada passo. O caminho:

1. **Prever.** Sem rodar nada, escrever em `donos.md` quantos arquivos e de quais sistemas o critério novo mexe, e o que acontece com quem não atualizar.
2. **Ver.** `node ver.ts`, dentro de `labs/2.2`. *Esperado:* a Lia com 7.1 aprovado no site e 6.8 reprovado no painel, dois alunos com `NaN`, um envio que derruba a porta, e nada para olhar.
3. **A regra num lugar.** `regras/nota.ts`, usado pelo site e pelo painel; o motor novo manda as medidas. *Esperado:* as duas telas iguais, e o Rui com 6.9 nas duas. *Se ele saiu com 8.1*, a explicação se perdeu: o motor novo não a envia, ou a porta não a repassa.
4. **O contrato na porta.** `lerEntrega` em `contratos/entrega.ts`. *Esperado:* ninguém com `NaN`, nada cai, e três envios para alguém olhar, cada um com um motivo que dá para entender. *Se um evento bom foi separado*, a porta está recusando campo a mais.
5. **O teste do contrato.** Um exemplo de cada versão e um que deve ser separado. *Esperado:* verde; e vermelho quando ele troca o nome de um campo só no motor novo.
6. **Decidir.** O resto de `donos.md`, com um dado do projeto dele e a data da versão 1.

O Claude da oficina pode escrever as funções. A previsão, a tabela de donos e a decisão são dele.

**Conferido se:** `node ../codebase/oficina-kit/kit.mjs conferir 2.2` termina assim:

```
ok     a regra da nota está escrita num lugar só
ok     o motor novo envia o que mediu, não o que concluiu
ok     o critério novo vale no site e no painel
ok     quem não atualizou o motor continua com a regra de antes
ok     um campo a mais não atrapalha
ok     o que não foi entendido fica separado, com o texto original e o motivo
ok     a porta do site passa pelo contrato, e o teste do contrato pega quem o quebra
ok     donos.md diz quem é dono, o que já é contrato e até quando
ok     o contrato entrou no modelo
ok     guia/dados-e-contratos.md está escrito

2.2: passa (10 de 10)
```

Ela troca a regra e o contrato numa cópia da pasta para ver se os sistemas acompanham, então acertar só o número na tela não basta. O que ela não julga é com você: o motivo escrito ajudaria alguém numa segunda-feira? A decisão tem um dia ou um número, e o nome de um papel que olha? Na tabela, o dado do projeto dele tem mesmo um dono só?

**O que entra no modelo e no guia:** `modelo/src/contratos/`, com a conferência e um teste que guarda um exemplo de cada versão; e `guia/dados-e-contratos.md`, uma página com `## Donos`, `## Como se muda um contrato` e `## O que não entendemos`. Se o `modelo/` ainda não existe, ele cria a pasta e segue.

**Em dupla:** uma pessoa fica com o motor e a outra com o site. Combinam o formato em dez minutos, por escrito, e trabalham meia hora sem conversar. Ao juntar, o que não encaixou mostra o que o contrato não dizia, e isso vira exemplo no teste.

## Para fixar

No fim, ele deveria conseguir dizer, sem olhar:

- Cada dado tem um sistema que grava; cópia pode, se disser de quem veio e de quando é.
- Quem está na ponta manda o que mediu. A conclusão fica onde eu consigo mudar a regra num lugar só.
- Contrato é aquilo de que o outro já depende; o tipo não confere, quem confere é a porta, e um exemplo guardado de cada versão.
- O que não entendi eu guardo, respondo que recebi e alguém olha. Nunca completo com um palpite.
- No meu projeto, o dado com dois donos hoje é ___, e a versão velha vale até ___.

Próxima: 2.3, Um repositório ou vários. Gancho: site e painel agora importam o mesmo `regras/nota.ts`. Isso só foi possível porque moram na mesma pasta. E se fossem quatro repositórios?
