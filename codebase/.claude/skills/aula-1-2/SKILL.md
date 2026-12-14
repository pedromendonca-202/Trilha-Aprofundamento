---
name: aula-1-2
description: Aula 1.2, Pastas e arquivos. O aluno corta um sistema pelas decisões que podem mudar, e não pelas etapas nem pelo tipo de arquivo, diz quem pode importar quem, reconhece `utils` como sintoma e decide quando dividir um arquivo grande e quando deixar, com prova do histórico. Carregue apenas quando o estado indicar esta aula.
user-invocable: false
---

# Aula 1.2: Pastas e arquivos

**Goal:** diante de um pedido de mudança, o aluno diz em que pasta ele deveria caber e por quê; desenha as setas de quem importa quem sem nenhuma volta; e defende, com o histórico na mão, se um arquivo grande do projeto dele deve ser dividido agora, onde seria o corte e o que vai ficar junto de propósito.

Contexto para discorrer, do seu jeito: abra com uma segunda-feira na Farol. A Ana quer uma situação nova no boletim, "Recuperação". A Bia quer trocar o verde da aprovação por azul. Dois pedidos que não têm nada a ver um com o outro, duas pessoas, dois agentes trabalhando ao mesmo tempo. No fim do dia, os dois esbarram no mesmo trecho do mesmo arquivo. E, pior, um terceiro pedaço do sistema, em que ninguém mexeu, para de funcionar. Qual é, ele descobre no laboratório; não conte.

Cada um fez certo o que pediram. Quem errou foi a organização: duas decisões sem relação moravam juntas, e uma terceira dependia de um detalhe de uma delas. Pasta parece assunto de capricho; a aula mostra que é a escolha de quem vai esbarrar em quem. São quatro passos: onde cortar, como agrupar, para que lado as setas apontam e quando não mexer. Nomes de função e variável ficam para a 1.3; a máquina que cobra a regra das setas, para a 1.4; arrumar um sistema sem teste, para a 3.1.

## Antes de começar

- **Ponto quente** (1.1): o arquivo que muda muito, já é grande e muda por motivos diferentes. Na 1.1 ele achou um; hoje decide o que fazer com ele.
- **`import` e `export`:** em TypeScript, cada arquivo é uma peça separada. O que ele exporta os outros podem usar; o que não exporta é só dele.
- **Conflito do Git:** duas branches mexeram no mesmo trecho e o Git pede que alguém escolha. Ele já resolveu conflito; hoje a pergunta é por que ele aconteceu.

## Como explicar

### o-que-muda-junto

**Comece por:** o boletim que a Farol manda por email toda sexta. O programa lê as notas, calcula a média, monta o texto e envia. "Em quantos arquivos você dividiria, e quais?". Quase todo mundo responde quatro: ler, calcular, montar, enviar. Anote a resposta dele sem corrigir.

**A ideia:** essa divisão segue a ordem em que as coisas acontecem. É a que vem primeiro à cabeça, e foi justamente a que um artigo de 1972 usou como exemplo do que evitar. David Parnas pegou um programa pequeno, dividiu de dois jeitos e perguntou: se uma decisão mudar, quantas peças eu abro? Cortado por etapa, trocar a forma de guardar os dados mexia em todas. Cortado por decisão, mexia em uma.

Daí a regra da aula: **liste primeiro o que pode mudar, e faça uma peça para esconder cada decisão dessas.** Essa peça é o que se chama de *módulo*: pode ser um arquivo, uma pasta ou uma função. Ele tem duas partes. A *interface* é tudo que quem usa precisa saber. O resto é detalhe, e detalhe pode mudar sem avisar ninguém. Módulo bom tem interface pequena e muito trabalho escondido atrás dela.

**Mostre:** o mesmo boletim, cortado dos dois jeitos. Cubra as duas últimas colunas e peça que ele conte.

| O que a Farol pode pedir | Cortado por etapa: abre | Cortado por decisão: abre |
|---|---|---|
| a nota passa a ser guardada de 0 a 100 | ler, calcular e montar | `notas` |
| aprovar com 6, e não com 7 | calcular, e montar, que destaca quem passou | `notas` |
| trocar o serviço de email | enviar, e montar, que seguia o formato do serviço antigo | `correio` |
| o texto fica mais simpático | montar | `boletim` |

E a interface, vista por quem usa:

```ts
// Rasa: para mandar um email, eu preciso saber como o correio funciona por dentro.
const cliente = abrirCorreio(process.env.CORREIO_CHAVE)
await enviar(cliente, montarCorpo(texto, { html: true }), { tentativas: 3 })

// Funda: eu digo o que quero. Chave, formato e novas tentativas são problema do correio.
await mandarEmail({ para: aluno.email, assunto, texto })
```

Pergunte em quantos lugares do sistema cada versão obriga a mexer quando o serviço de email mudar.

**Onde confunde:** "uma responsabilidade" soa como "faz uma coisa só", e aí tudo vira pedacinho. A pergunta que funciona é outra: *quem pediria uma mudança aqui?* Se são pessoas diferentes, por motivos diferentes, são dois módulos. Se é sempre a mesma razão, é um, mesmo comprido.

**Se ele travar:** uma tomada. Você liga a geladeira sem saber se a energia vem de usina ou de placa solar, e a companhia troca uma pela outra sem trocar a sua geladeira. A analogia quebra num ponto: a tomada tem norma, e a sua interface quem inventa é você, então dá para errar o formato.

**Para ir mais fundo:** parte da interface não aparece no tipo. "Precisa chamar `abrir` antes", "grava no disco", "devolve em ordem alfabética" também são coisas de que os outros dependem. John Ousterhout, que deu nome a "módulo fundo", chama a divisão pela ordem de execução de decomposição temporal, e diz que é uma das causas mais comuns de detalhe que vaza.

### por-assunto

**Comece por:** a Bia pediu a data de entrega no boletim. Mostre as duas árvores e pergunte, em cada uma, quais pastas ela abre.

**Mostre:**

```
Por tipo de arquivo                    Por assunto
src/                                   src/
  components/  TabelaDoBoletim.tsx       boletim/
               BotaoDoCertificado.tsx      regra.ts        nota, presença, situação
  hooks/       useBoletim.ts               regra.test.ts
               useCertificado.ts           consulta.ts     busca no banco
  services/    boletim.ts                  tabela.tsx      o que aparece
               certificado.ts            certificado/
  types/       boletim.ts                  ...
  utils/       formatarNota.ts           ui/               botão e tabela sem assunto
```

À esquerda, cinco pastas para um pedido, e cada uma com arquivos de todos os assuntos. À direita, uma.

**A ideia:** o que muda junto deve morar junto. Um pedido quase nunca chega como "mexa nos hooks"; chega como "mexa no boletim". Por isso a primeira pasta diz o assunto, com as palavras que a equipe usa. Quem chega lê `src/` e descobre do que o sistema trata. Por tipo, descobre só que ele usa React. Dentro de cada assunto, separar por tipo é bom: regra, consulta e tela são coisas diferentes do mesmo boletim.

**Quando a regra não vale.** Três casos, e vale ele conhecer os três:

- **Projeto pequeno.** Com uma dúzia de arquivos, qualquer arranjo se lê. Um assunto com um arquivo só não precisa de pasta.
- **Peça sem assunto.** O botão e a tabela servem a todos. Esses moram juntos por tipo, em `ui/`, e não sabem o que é um aluno.
- **O que a ferramenta manda.** No Next.js, `app/` é organizado pelo endereço da página. Deixe ali a rota curta, que chama o assunto, e o resto em `src/`. O próprio Next.js diz que não tem opinião sobre onde você põe os outros arquivos.

**Onde confunde:** "por assunto" não é "por página". A regra da nota aparece na tela da turma, no certificado e na planilha. Ela é um assunto; as três usam.

**Se ele travar:** peça os três últimos pedidos que o projeto dele recebeu e faça contar as pastas que cada um tocou. Se os três tocaram as mesmas cinco, a pasta está cortada no sentido errado.

**Para ir mais fundo:** Martin Fowler separa as duas escalas: tela, regra e dados são uma ótima divisão dentro de uma peça pequena, e uma divisão ruim para o primeiro nível quando o sistema cresce. O manual de Node.js do governo britânico dá a mesma ordem em uma frase: organize em volta de funcionalidades, e não de papéis, com o teste ao lado do código.

### quem-importa-quem

**Comece por:** no site da Farol, a aula 7 só abre para quem fez a 6. A regra está no botão. Pergunte o que acontece com quem digita o endereço da aula 7.

**Mostre:**

```tsx
// src/aula/BotaoDaAula.tsx: a tela decide
const liberada = aula.ordem === 1 || feitas.includes(aula.ordem - 1)
return <button disabled={!liberada}>Abrir</button>
```

```ts
// src/aula/liberada.ts: a regra decide, e não sabe que existe botão
export function liberada(ordem: number, feitas: number[]): boolean {
  return ordem === 1 || feitas.includes(ordem - 1)
}
```

No primeiro caso, a página da aula 7 abre: ela não tem como perguntar ao botão. Ou alguém copia a conta para a página, e agora há duas. No segundo, o botão e a página chamam a mesma função, e o teste dela é uma linha, sem navegador.

**A ideia:** um `import` é uma dependência. Se A importa B, mudar B pode quebrar A, e A não funciona sem B. Então a seta deve apontar **do que muda muito para o que muda pouco**: a tela depende da regra, e a regra não depende da tela. Cor, texto e posição mudam toda semana; "aprova com 7" muda uma vez por ano.

```
página ou comando  ──►  assunto: tela ──► regra  ──►  tipos e peças sem assunto
        (junta tudo)       (aparência)   (decisão)        (não conhecem ninguém)
```

Três regras curtas bastam para um time de cinco:

1. A regra recebe os dados prontos. Não lê arquivo, não consulta banco, não escreve na tela.
2. Um assunto que precisa de outro importa a **regra** dele, e nunca a tela.
3. Nenhuma volta. Se `boletim` importa `certificado` e `certificado` importa `boletim`, os dois viraram um módulo só, escrito em duas pastas.

**`utils` é sintoma.** Um nome que não diz o assunto aceita qualquer coisa. Cada um guarda ali o que não soube onde pôr, todo mundo importa, e em seis meses é o arquivo que mais muda: na 1.1, o `utils.js` da Farol estava em 21 dos 34 commits. A saída não é proibir a palavra; é perguntar *de quem é isto?* `formatarNota` é do boletim. `diasEntre` não é de ninguém, e o arquivo certo se chama `datas.ts`.

**Onde confunde:** achar que a regra não depender do banco quer dizer não usar dados. Ela usa; só não vai buscar. Quem chama entrega.

**Se ele travar:** pergunte "dá para testar isto sem abrir o navegador e sem ligar o banco?". Se não dá, siga o `import` que obriga a ligar: ali está a seta errada.

**Para ir mais fundo:** o bulletproof-react, um modelo aberto bem conhecido, é mais duro: um assunto nunca importa de outro, e quem junta os dois é a página. Ele cobra isso com uma regra de linter, `import/no-restricted-paths`. É mais limpo e custa mais cerimônia. Para cinco pessoas, "pode, se for a regra e se estiver no mapa" costuma bastar.

### dividir-ou-deixar

**Comece por:** dois arquivos do `site`. `textos.ts` tem 1.800 linhas com todas as frases da interface. `turma.ts` tem 260. Qual dividir? Espere a resposta e só então dê o resto: o primeiro teve quatro commits no ano; o segundo, trinta e um, de quatro pessoas.

**A ideia:** tamanho não decide. O que condena um arquivo é guardar várias decisões, e o histórico mostra isso melhor que a contagem de linhas. Dois sinais pedem divisão:

- **muda por motivos diferentes:** leia só as mensagens dos commits dele. Se elas falam de assuntos que não se conhecem, há mais de um módulo ali;
- **duas pessoas se esbarram:** ramos abertos ao mesmo tempo, por pedidos sem relação, no mesmo arquivo.

E dois sinais pedem para deixar:

- **é comprido e tem um motivo só:** textos, tipos, uma folha de estilo, uma tabela de cidades;
- **para entender um pedaço é preciso ler o outro.** Se você já separou e vive pulando entre os dois arquivos, junte de volta. Dividir demais existe.

**Mostre:** os dois comandos que respondem, rodados no painel da Farol.

```
git shortlog -sn HEAD -- src/painel.ts
     4  Bia
     3  Ana
     2  Caio
     2  Teo

git log --format="%an: %s" -- src/painel.ts
Bia: Tela da turma: versão para imprimir
Teo: Aviso não se repete na mesma semana
Ana: Atividade não entregue conta como zero na nota
Caio: Motor reenvia evento: a aula repetida não conta de novo
...
```

São menos de 300 linhas. Pergunte: grande ou pequeno? É o arquivo do laboratório.

**Como dividir sem travar o time.** Um assunto por commit, com os testes passando em cada um. Mover é uma coisa, melhorar é outra: no mesmo commit, quem revisa não consegue ver a melhoria no meio da mudança de lugar. E avise antes. Se alguém tem uma branch aberta naquele arquivo, ela edita o que você está apagando, e o conflito que sai daí é dos piores de resolver.

**A decisão dele.** Peça o arquivo que mais incomoda no projeto dele. Ele roda os dois comandos e escreve quatro linhas: divido agora ou deixo; qual é o primeiro corte; o que vai ficar junto de propósito; o sinal que me faria mudar de ideia. Depois defende. Faça o papel do colega que discorda: se ele quer dividir, "funciona há um ano, para que mexer?"; se quer deixar, "eu me esbarrei nele duas vezes este mês".

**Onde confunde:** pedir ao agente "divida em arquivos menores". Ele entrega dez arquivos e nenhuma decisão escondida: para mudar a nota, abrem-se os mesmos dez. O pedido bom nomeia o assunto e quem pode importar quem.

**Se ele travar:** "se vocês fossem duas pessoas e cada uma só pudesse abrir metade deste arquivo, onde passaria a linha?".

**Para ir mais fundo:** um estudo juntou pares de PRs feitos por agentes ao mesmo tempo no mesmo repositório aberto. Deram conflito de texto 19,8% dos pares do mesmo agente e 41,7% dos pares de agentes diferentes; 84,4% dos arquivos em conflito eram código, e não lockfile. E cerca de quatro em cada dez conflitos não eram de linha, e sim de lugar: um apagou o arquivo que o outro editava, ou os dois criaram o mesmo. São projetos abertos, de dezembro de 2024 a julho de 2025, e não um time de cinco que conversa.

### Agora, depois, exagero

| Agora, com cinco pessoas | Quando crescer | Exagero |
|---|---|---|
| `src/` por assunto, com as palavras da equipe | um dono por pasta (2.4) | pasta para assunto de um arquivo só |
| a regra sem tela e sem banco, com teste ao lado | o linter cobra as setas | quatro camadas com nome de livro em todo assunto |
| o mapa em uma tabela: pasta, assunto, de onde importa | assunto que vira pacote, se outro sistema usar (2.3) | `index.ts` em toda pasta só para encurtar `import` |
| dividir o arquivo em que duas pessoas já se esbarraram | medir pontos quentes a cada trimestre | limite de linhas por arquivo, sem olhar o motivo |

## Marcos

`node .claude/scripts/trilha.js milestone 1.2 <id>`:

- `o-que-muda-junto`: ele corta por decisão que pode mudar e mede a divisão pelo número de peças que cada mudança abre. *Previsão, antes:* a divisão do boletim em arquivos. *Aplicação:* liste três coisas que podem mudar no projeto dele no próximo semestre; hoje, quantos arquivos cada uma abre? Caça quem divide na ordem em que as coisas executam e quem lê "uma responsabilidade" como "uma função".
- `por-assunto`: ele escolhe o primeiro nível por assunto e sabe dizer os três casos em que não. *Aplicação:* onde moram, no Next.js dele, a rota da página da turma, a regra da nota e o botão? Caça quem faz uma pasta por página e quem quer mover o botão genérico para dentro de um assunto.
- `quem-importa-quem`: ele desenha as setas do projeto dele, acha uma ao contrário e explica o custo. *Conceito:* um arquivo `utils.ts` com doze funções; o que você faz com ele? Caça quem responde "divido em `utils/`", quem põe consulta ao banco dentro da regra e quem aceita volta porque "funciona".
- `dividir-ou-deixar`: a **decisão**. Com a saída dos dois comandos, ele escreve as quatro linhas e defende. Pergunte o que ele vai deixar comprido e por quê. Caça quem decide por número de linhas, quem divide sem avisar quem tem branch aberta e quem não consegue dizer o sinal que o faria mudar de ideia.

## Caso real

Excalidraw e tldraw são dois quadros brancos de código aberto, e cada um tem um arquivo enorme no centro: `App.tsx`, com cerca de 11.400 linhas, e `Editor.ts`, com cerca de 12.000. Olhando o tamanho, o problema é o mesmo. Olhando o histórico, não: entre dezembro de 2025 e dezembro de 2026, o `App.tsx` foi tocado em 122 dos 326 commits do Excalidraw, 37%; o `Editor.ts`, em 137 dos 2.103 do tldraw, 6,5%. Num deles, mais de uma em cada três mudanças passa pela mesma porta.

O Excalidraw está dividindo, e o jeito é a lição. Em 8 de dezembro de 2026, um PR tirou do `App.tsx` um assunto só, o menu do botão direito: quatro arquivos, umas 320 linhas a menos. A descrição diz que o código foi movido sem alteração e lista as três exceções, uma por uma. Antes disso faltava teste para o toque longo, então vieram dois. Ninguém "refatorou o `App.tsx`". Conte depois do marco `dividir-ou-deixar`, e pergunte por que o autor listou as exceções.

## Laboratório

**Objetivo:** dividir um arquivo da Farol em que quatro pessoas se esbarram, sem mudar nada do que ele faz, e provar que a divisão serviu: dois pedidos que brigavam passam a se juntar sozinhos. **Tempo:** 40 minutos, e mais uns 10 para levar ao modelo e ao guia. Da pasta da oficina:

```
node ../codebase/oficina-kit/kit.mjs preparar 1.2
```

Isso cria `labs/1.2/` com o `LEIA.md`, o `DIVISAO.md`, onde ele escreve, e `painel/`, um repositório com cinco meses de histórico e dois ramos prontos, `ana` e `bia`. É a segunda-feira do começo da aula.

1. **Prever.** Ele lê o histórico e os dois ramos e responde às três perguntas do `DIVISAO.md` antes de rodar `git merge-tree --write-tree --name-only ana bia`, que simula a junção sem tocar em nada. *Esperado:* `CONFLICT (content): Merge conflict in src/painel.ts`; e, no ramo `bia`, a Marina, aprovada com 8,3, sem certificado.
2. **Decidir o mapa.** A tabela com cada pasta ou arquivo, o assunto e de onde pode importar, e o que fica junto de propósito. *Esperado:* escrito antes de mover. O Claude da oficina pode discutir; o mapa é dele.
3. **Dividir**, um assunto por commit, na `main`, com `node --test testes/painel.test.ts` passando em todos. *Esperado:* `pass 7` sempre. A nota e a aparência estão na mesma volta do `for`: ali ele separa primeiro e move depois. Se o painel disser que não achou o arquivo de dados, o caminho dele é calculado a partir da pasta do código que mudou de lugar.
4. **Refazer os dois pedidos** em `pedido-ana` e `pedido-bia`, saindo da `main` dividida, sem juntar. *Esperado:* o mesmo `merge-tree` agora mostra só o código da árvore, sem `CONFLICT`. No da Bia, o teste da tela falha, e o esperado é corrigido à mão, no mesmo commit.
5. **O sinal, o modelo e o guia.**

Ele confere com `node ../codebase/oficina-kit/kit.mjs conferir 1.2`. Leva uns dez segundos.

**Conferido se:** a saída é esta.

```
ok     Você previu antes de mexer
ok     Na main, o painel faz exatamente o que fazia
ok     Todo arquivo de src tem lugar no mapa
ok     Os imports obedecem ao mapa, sem volta
ok     A regra da nota roda sem arquivo e sem tela
ok     O pedido da Ana (Recuperação) foi feito no lugar da regra
ok     O pedido da Bia (azul e vírgula) ficou só na tela
ok     Os dois pedidos se juntam sem conflito
ok     A decisão está escrita
ok     O repositório-modelo tem src por assunto
ok     O guia tem a página pastas.md

1.2: passa (11 de 11)
```

A conferência compara com o painel original, com dados que ele não viu, e cobra o mapa **dele**. O que ela não julga é seu: peça que mostre o mapa e responda a três perguntas. Por que o certificado depende da regra, e não da tela? O que ficou comprido, e por quê? Se a secretaria pedir a planilha em outro formato, qual arquivo abre? Se aparecer um `utils.ts`, pergunte de quem é cada função dele.

**O que entra no modelo e no guia.** Em `modelo/src/`: a regra da nota e quem a usa, uma pasta por assunto, pelo menos duas. Em `guia/pastas.md`: onde mora cada coisa, quem importa quem, quando dividir e quando deixar, escritos para o projeto dele. Se `modelo/` não existir, a conferência avisa e o resto vale do mesmo jeito.

**Em dupla:** cada um escreve o próprio mapa, em silêncio, por cinco minutos, e só então comparam. Onde discordarem, perguntem "quem pediria essa mudança?". Uma pessoa divide; depois, cada uma faz um dos dois pedidos, ao mesmo tempo, sem combinar nada. Se precisaram conversar no meio, o mapa ainda tem um assunto partido.

## Para fixar

No fim, ele deveria conseguir dizer, sem olhar:

- Corto pelo que pode mudar, e não pela ordem em que as coisas acontecem. A nota da divisão é quantas peças uma mudança abre.
- A primeira pasta diz o assunto; por tipo, só dentro dele ou para peça que não tem assunto.
- A seta vai do que muda muito para o que muda pouco. A tela conhece a regra; a regra não sabe que existe tela.
- Tamanho não condena arquivo: motivos diferentes e gente se esbarrando, sim.
- No meu projeto, eu vou dividir ___ porque ___, e deixar ___ comprido porque ___.

Próxima: 1.3, Nomes e código que se explica. Gancho: com cada coisa no seu lugar, aparece o problema seguinte. No painel já dividido, a mesma pessoa é `aluno` num arquivo, `estudante` no outro e `usuario` no terceiro, e a regra de aula concluída existe três vezes, com dois números.
