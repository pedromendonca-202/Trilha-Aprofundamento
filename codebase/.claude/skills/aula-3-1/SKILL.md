---
name: aula-3-1
description: Aula 3.1, Arrumar um sistema bagunçado sem quebrar. Por que não reescrever do zero e quando sim, a foto do comportamento antes de mexer, arrumação separada de mudança, por onde começar e o que deixar feio, por escrito. Carregue apenas quando o estado indicar esta aula.
user-invocable: false
---

# Aula 3.1: Arrumar um sistema bagunçado sem quebrar

**Goal:** o aluno pega um módulo que funciona e ninguém entende, fotografa o que ele faz hoje, arruma em passos pequenos sem mudar o resultado, atende a um pedido em um commit separado e registra o que decidiu não arrumar.

Contexto para discorrer, do seu jeito: até aqui a trilha montou o repositório novo e bem cuidado. O projeto dele não é esse. Tem um arquivo que todo mundo evita, escrito às pressas, talvez por um agente, talvez por ele há três meses. A vontade é pedir: "reescreva isso direito, com testes". O agente entrega em dez minutos, bonito, tudo verde. Na segunda, a secretaria liga.

A aula parte de uma mudança de definição. **Legado não é código velho: é código que você não consegue mudar com confiança.** Um arquivo da semana passada pode ser legado. E o que devolve a confiança não é beleza, é conseguir perceber que algo mudou. Pastas, nomes e divisão de arquivo ficaram na 1.2 e na 1.3; aqui o assunto é como chegar até eles partindo de um sistema em uso.

## Antes de começar

- **Teste automático:** ele já usa, no modo comum: escrevo o que deveria acontecer e confiro. Hoje o modo é outro, porque ninguém sabe o que deveria acontecer.
- **Refatorar:** mudar como o código está escrito sem mudar o que ele faz. Se o resultado mudou, não foi refatoração, foi mudança.
- **O que muda junto e o que muda toda semana** (1.1 e 1.2): o histórico do Git mostra onde o time gasta tempo.
- **Contrato** (2.2): tudo de que alguém já depende, inclusive o que ninguém escreveu.

## Como explicar

### reescrever-ou-arrumar

**Comece por:** "se fosse começar hoje, você faria diferente?". Todo mundo faria. Pergunte então o que ele perderia jogando fora o código atual.

**A ideia:** perderia o que está escondido nos `if`. Cada condição esquisita é a resposta a um dia ruim: um professor que digitou vírgula, um aluno com dois cadastros, um sistema vizinho que exige um campo vazio. O código feio é também a única lista completa dessas respostas. Quem reescreve do zero joga a lista fora e a refaz, um cliente irritado por vez.

Há um segundo custo, o do relógio. Enquanto o novo não chega ao ponto do velho, o time mantém dois sistemas, ou para de entregar. E ninguém sabe estimar a reescrita daquilo que não entende.

A IA barateou a digitação. Não barateou saber o que o código antigo fazia.

**Mostre:** três linhas de um sistema da Farol, e a pergunta "o que some se eu limpar?".

```ts
if (a.email.endsWith('@farol.test')) continue        // ?
const fim = mes === 12 ? '12-20' : ultimoDia(mes)    // ?
nome = nome.replace(/\s+/g, ' ')                     // ?
```

Ele vai chutar bem: conta de teste da equipe, recesso de fim de ano, nome colado de planilha. Aí pergunte a que custa caro: "qual das três você apagaria sem perguntar a ninguém?".

**Quando reescrever é a resposta certa:** é pequeno a ponto de você rodar o velho e o novo lado a lado com as mesmas entradas; ou a regra do negócio mudou e o antigo está respondendo à pergunta errada; ou a base morreu e não recebe mais correção. Mesmo assim, prefira trocar por partes: o novo assume uma fatia, o velho atende o resto, até não sobrar nada. Custa código de transição, que será jogado fora, e compensa porque dá para parar no meio.

**Onde confunde:** "está feio" vira "está errado". Feio é como se lê; errado é o que sai. São consertos diferentes, com riscos diferentes.

**Se ele travar:** a casa habitada. Ninguém derruba a casa com a família dentro porque a fiação é velha. Troca um cômodo por vez, e a luz da sala continua acesa.

**Para ir mais fundo:** o exemplo clássico é o Netscape, contado por Joel Spolsky em 2000: quase três anos entre a versão 4 e o primeiro beta da 6, reescrita do zero, com o mercado indo embora. É um artigo de opinião, e um texto bom para discordar.

### foto-do-comportamento

**Comece por:** esta função diz até quando o aluno tem acesso. Sem rodar: quem começa em 31 de janeiro, com um mês, tem acesso até que dia?

```ts
export function acessoAte(inicio: string, meses: number) {
  const dia = new Date(inicio + 'T00:00:00Z')
  dia.setUTCMonth(dia.getUTCMonth() + meses)
  return dia.toISOString().slice(0, 10)
}
```

**A ideia:** você não sabe, e não precisa saber. Deixe o código contar. O **teste de caracterização** registra o que o sistema faz hoje, e não o que deveria fazer. É uma foto: serve para notar que algo mudou, não para dizer que estava certo. A receita é do Michael Feathers: chame o teste de `x`, espere um absurdo, rode e copie o que saiu.

**Mostre:**

```ts
test('x', () => assert.equal(acessoAte('2026-01-31', 1), 'x'))
```

```
'2026-03-03' !== 'x'
```

Três de março. Fevereiro não tem dia 31, e o JavaScript transborda para o mês seguinte. Agora o valor entra no teste, e o teste ganha nome: `31 de janeiro mais um mês cai em 3 de março`.

É defeito? Pare aqui e deixe ele responder. Alguém já recebeu um recibo dizendo "acesso até 03/03". É a lei de Hyrum, que ele viu na 2.2 entre sistemas: todo comportamento que dá para observar acaba virando dependência de alguém. A foto não absolve o comportamento: ela impede que ele mude **sem querer**.

Uma foto pode ser cega. Uma versão "corrigida" dessa função, que para no último dia do mês, dá o mesmo resultado em 358 dos 365 dias de 2026. Se os seus exemplos caírem só nesses, tudo fica verde e sete datas mudaram. Duas defesas:

- **Estrague de propósito.** Troque um `>=` por `>` e rode. Se nada ficou vermelho, falta um caso.
- **Rode os dois lado a lado.** Guarde o antigo, sorteie milhares de entradas e compare as saídas. Foi assim que apareceram as sete datas. A conferência do laboratório faz as duas coisas.

**Onde confunde:** pedir ao agente "refatore e crie os testes". Os testes nascem olhando para o código **novo** e confirmam o que ele faz. Provam nada sobre o antigo. A ordem é foto, commit, arrumação.

**Se ele travar:** o funileiro fotografa o carro antes de começar. A foto não diz que o risco na porta é bonito. Diz que ele já estava lá.

**Para ir mais fundo:** o Node guarda a foto sozinho: `t.assert.snapshot(valor)`, criada com `node --test --test-update-snapshots`, e o arquivo `.snapshot` vai para o Git. O risco é a facilidade: atualizar a foto sem ler a diferença é apagar a prova. Antes de fotografar, tire da saída o que muda sozinho, como data e hora.

### passos-pequenos

**Comece por:** um PR com 600 linhas chamado "melhora o acesso". Dentro dele, arquivos mudaram de lugar, nomes mudaram, e uma regra também. Pergunte quanto tempo ele levaria para achar a regra.

**A ideia:** são dois trabalhos, e nunca ao mesmo tempo. Quando você **arruma**, o resultado não muda e nenhum teste muda. Quando você **muda**, o resultado muda de propósito e um teste muda junto. Quem revisa uma arrumação pergunta só "continua igual?", e a máquina responde. Quem revisa uma mudança lê dez linhas e discute a regra. Misturados, ninguém consegue fazer nenhuma das duas perguntas.

A ordem que funciona vem do Kent Beck: primeiro torne a mudança fácil (isso pode ser difícil), depois faça a mudança fácil. A arrumação para quando o pedido cabe em um lugar só. Ela não tem outro objetivo.

**Mostre:**

```
ruim                                bom
a1 melhora o acesso (600 linhas)    a1 foto do acesso de hoje             só testes
                                    a2 separa a conta dos meses           foto verde, intacta
                                    a3 regra de prazo em um lugar só      foto verde, intacta
                                    a4 bolsista tem dois meses a mais     um teste novo
```

No "bom", se algo quebrar na sexta, você desfaz um commit pequeno e os outros ficam.

Às vezes nem dá para fotografar, porque a função busca a data de hoje ou o banco lá dentro. Crie uma **emenda**: um lugar por onde o teste entra sem mexer no resto.

```ts
export function diasRestantes(ate: string, hoje = new Date()) {
  return Math.ceil((Date.parse(ate + 'T00:00:00Z') - hoje.getTime()) / 86_400_000)
}
```

Quem já chamava `diasRestantes(ate)` não percebe nada. O teste passa a data que quiser.

**Onde confunde:** achou um defeito no meio da arrumação e conserta "já que estou aqui". É a armadilha mais comum, e o agente cai nela o tempo todo, com boa vontade. Anote, termine, e abra outro PR. Na instrução ao agente, escreva: "o resultado não pode mudar; se achar defeito, liste, não conserte".

**Se ele travar:** pergunte, a cada commit: "qual das duas coisas este faz?". Se a resposta tem "e", são dois commits.

**Para ir mais fundo:** peça grande, muitos lugares chamando? Ponha na frente dela uma função com a interface que você quer, leve quem chama para essa função, troque o miolo por trás e apague o velho. Tudo em commits que entram na `main`, sem branch de três semanas. Quando há dado no meio, é o expandir, migrar, contrair da 2.5.

### por-onde-comecar

**Comece por:** dois arquivos do `painel`. `cores.ts` é horrível e ninguém toca nele há dois anos. `matricula.ts` é só confuso, e muda quase toda semana, pela mão de quatro pessoas. Qual ele arruma?

**A ideia:** feiura não custa nada enquanto ninguém lê. O que custa é entender de novo, toda semana, um lugar confuso. Então o alvo é o ponto quente da 1.1, com uma condição a mais: ele **muda muito** e **dói quando muda**. O primeiro está no Git. O segundo está nas pessoas: onde dá conflito, onde só um mexe, onde todos pedem desculpa no PR.

O resto fica como está, e por escrito, com o motivo. Sem essa lista, alguém passa uma tarde arrumando `cores.ts`, ou um agente faz isso sem ninguém pedir.

**Mostre:**

| | Muda sempre | Quase não muda |
|---|---|---|
| **Dói** | comece aqui, colado ao próximo pedido | documente, e peça ajuda a quem sabe |
| **Não dói** | deixe; se a forma ajudar, use de exemplo | deixe, com uma linha no guia dizendo por quê |

E com o time trabalhando ao lado? Arrumação mexe em muita linha, e por isso é quem mais cria conflito. Três combinados resolvem: avise o arquivo antes de começar; uma pessoa por vez naquele arquivo; e cada passo entra na `main` no mesmo dia. Se a arrumação precisa de uma semana isolada, ela está grande demais.

O código novo também conta. Para a bagunça não crescer enquanto ninguém a limpa, serve a **catraca** da 1.4. Lá ela contava os erros antigos; a outra forma é marcar cada um, pelo nome, e proibir o erro no que é novo. O openstatus, um projeto aberto, fez isso com acesso direto ao banco: 34 arquivos antigos ficaram marcados, um por um, e a checagem barra o código novo que tentar o mesmo.

**A decisão:** no sistema dele, peça quatro respostas, que vão para o guia: qual é o primeiro alvo e que pedido real o justifica; o que a foto precisa cobrir; o que é feio e vai ficar; e o que teria de ser verdade para reescrever.

**Onde confunde:** "vamos tirar um mês para pagar a dívida". O mês termina com metade arrumada e nenhum pedido atendido. Arrume o caminho do próximo pedido, e no seguinte arrume mais um trecho. O lugar mais visitado melhora primeiro, sem ninguém planejar.

**Se ele travar:** "qual arquivo você torce para não precisar abrir esta semana?".

**Para ir mais fundo:** no projeto real, a ordem de menor risco é: conseguir rodar, fixar versões, um comando de checagem, foto do fluxo que mais importa, e só então a primeira arrumação. Olhe as tabelas do banco antes do código: nelas aparece o que o sistema realmente guarda.

### Agora, depois, exagero

| Agora, com cinco pessoas | Quando crescer | Exagero |
|---|---|---|
| foto antes de mexer; um defeito plantado para testar a foto | comparar velho e novo em tráfego real, antes de trocar | exigir 90% de cobertura antes de tocar em qualquer coisa |
| arrumação e mudança em commits separados | catraca na checagem para cada regra nova | um mês só de arrumação |
| lista curta do que fica feio, com motivo | trocar um sistema por partes, com os dois no ar | reescrever porque a ferramenta da moda mudou |

## Marcos

`node .claude/scripts/trilha.js milestone 3.1 <id>`:

- `reescrever-ou-arrumar`: ele explica o que se perde ao reescrever e em que caso faria assim mesmo. *Aplicação:* um colega diz que o agente refaz o módulo de matrículas em uma tarde. O que você pergunta antes de aceitar? Caça quem trata a velocidade de digitar como o custo da reescrita.
- `foto-do-comportamento`: ele escreve um teste de caracterização e sabe quando ele é cego. *Previsão, antes:* 31 de janeiro mais um mês dá que dia? *Conceito:* a foto está verde; o que isso prova, e o que não prova? Caça quem corrige o "defeito" ao fotografar.
- `passos-pequenos`: ele separa arrumação de mudança e sabe quando parar. *Aplicação:* no meio da arrumação, você acha uma média calculada errado. O que faz com ela hoje? Caça o "já que estou aqui".
- `por-onde-comecar`: ele decide o alvo do sistema dele pelo que muda e dói, e escreve o que fica como está e o sinal que o faria reescrever. Caça quem escolhe pelo mais feio.

## Caso real

**Shopify**, texto de março de 2020. A classe `Shop`, o centro do sistema, passava de 3.000 linhas e fazia de tudo. Eles não pararam para reescrever. Uma ferramenta de medição apontou o pedaço pior, o das configurações da loja, e o time tirou **uma** responsabilidade de lá, em sete passos: definir a interface nova, trocar quem chama, criar a tabela, gravar nas duas, copiar o passado, trocar a leitura e só então apagar o antigo. A loja dos clientes ficou no ar o tempo todo. Ele vai reconhecer o miolo: é a troca de coluna da 2.5. Conte depois de `passos-pequenos`. O conselho do fim do texto serve para hoje: treine primeiro em algo pequeno e bem testado.

## Laboratório

**Objetivo:** arrumar um programa em uso, sem teste, e atender a um pedido sem mudar mais nada. **Tempo:** 60 minutos. O `LEIA.md` tem os comandos e o pedido.

Na pasta da oficina:

```
node ../codebase/oficina-kit/kit.mjs preparar 3.1
```

1. **Medir e procurar quem depende.** *Esperado:* `src/boletim.ts` com 11 mudanças de 4 pessoas; `src/feriados.ts` com 1, em 2024. No histórico e em `src/secretaria.ts`, ele acha dois comportamentos estranhos com dono: o ponto e vírgula no fim de cada linha, porque o importador conta seis campos, e a média cortada em vez de arredondada. Se ele só leu os títulos dos commits, peça para abrir o corpo.
2. **Fotografar.** *Esperado:* uma turma com um aluno por regra, colada da saída real, e `npm test` verde. Depois, o commit só dos testes e as duas primeiras linhas da conferência com `ok`. Se ela listar defeitos que passaram, cada assunto é um aluno que falta na turma. O mais esquecido é o nome com acento: a ordem atual põe "Álvaro" depois de "Zeca".
3. **Arrumar.** *Esperado:* commits pequenos, com a foto intacta. Se ficou vermelha, o passo volta. Não aceite foto refeita.
4. **O pedido, em um commit só dele.** *Esperado:* poucas linhas e um teste novo. Se o commit ficou grande, a arrumação parou cedo. A nota 7 aparecia em três lugares, um deles escrito como `> 6.9`.
5. **A conferência compara os dois programas em 3.000 turmas sorteadas.** Se uma linha sair diferente com a foto verde, a foto era cega ali. O caso mais comum é limpar o espaço do nome **antes** de ordenar. Pergunte: entra na foto? Alguém depende?

**Conferido se:** `node ../codebase/oficina-kit/kit.mjs conferir 3.1` termina assim:

```
ok     A foto do comportamento veio antes de mexer no código
ok     A foto fica vermelha quando o comportamento muda
ok     O código de hoje responde igual ao original em 3000 turmas
ok     A foto original continua verde no código de hoje
ok     O pedido da turma de férias funciona em todos os lugares
ok     A arrumação e o pedido estão em commits separados
ok     guia/arrumar.md preenchido

3.1: passa (7 de 7)
```

O programa não conta commits nem mede tamanho de arquivo. Isso é com você: peça o `git log --stat` e pergunte onde ele decidiu parar e por quê. Pergunte também o que ele achou com cara de defeito e deixou.

**O que entra no modelo e no guia:** no `modelo/`, nada; ele é novo, e esta aula é sobre o velho. No `guia/`, `arrumar.md`, escrito para o sistema dele.

**Em dupla:** uma pessoa fotografa e a outra arruma, sem ver os casos da foto. Se algo quebrou e a foto não viu, falta um aluno na turma. Depois trocam: quem fotografou faz o pedido no código que o outro arrumou, sem perguntar nada. Cada pergunta que escapar aponta um nome ou uma divisão a melhorar.

## Para fixar

No fim, ele deveria conseguir dizer, sem olhar:

- Legado é o que eu não consigo mudar com confiança. O que devolve a confiança é perceber quando algo muda.
- A foto registra o que o sistema faz, certo ou errado. Antes de confiar nela, eu estrago o código e vejo se ela acusa.
- Arrumar e mudar são dois commits. O defeito que achei no caminho vai para a lista.
- Começo pelo que muda toda semana e dói, colado ao próximo pedido. Feio que ninguém toca fica, por escrito.
- No meu sistema, o primeiro alvo é ___, e o que eu decidi deixar feio é ___, porque ___.

Próxima: 3.2, Seu padrão da casa. Gancho: o guia já tem uma página por assunto e o modelo já roda. Falta o teste que importa: alguém que nunca viu nada disso abre um PR sem perguntar nada a você.
