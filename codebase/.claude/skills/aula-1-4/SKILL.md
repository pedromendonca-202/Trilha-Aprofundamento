---
name: aula-1-4
description: Aula 1.4, Padrões automáticos. O aluno separa pedir, avisar e impedir, sabe que erro cada ferramenta pega (formatador, linter, tipos e testes), fixa versões para que toda máquina dê a mesma resposta, liga tudo num projeto que já existe sem um PR gigante e decide por escrito o que a máquina cobra e o que fica com as pessoas. Carregue apenas quando o estado indicar esta aula.
user-invocable: false
---

# Aula 1.4: Padrões automáticos

**Goal:** o aluno diz, para cada regra do projeto, se ela é pedido, aviso ou trava e quem consegue passar por cima; monta um comando só, `npm run verificar`, que confere formato, lint, tipos e testes sem alterar nada e roda igual na máquina dele e na CI; liga isso num projeto antigo em passos pequenos; e defende o que deixou de fora.

Contexto para discorrer, do seu jeito: abra com uma revisão de PR na Farol. A Bia mandou vinte linhas com o texto do certificado. Voltaram nove comentários: aspas simples ou duplas, uma linha comprida, um recuo torto. Ela consertou os nove, o Caio aprovou, e o certificado foi ao ar com o nome do curso errado. Ninguém viu: estavam todos olhando as aspas.

A atenção de quem revisa é o recurso mais caro de um time de quatro. Tudo que tem resposta certa e repetível deve sair dela e ir para uma máquina, que não cansa e não escolhe de quem vai reclamar. Com agentes escrevendo, isso vale em dobro: chega mais código, e o agente conserta sozinho o que um comando souber reprovar. A aula vai da diferença entre pedir e impedir até a decisão de onde a máquina para. Fica para depois: documento conferido por máquina (1.5), a regra na `main` e os planos do GitHub (2.4), o verde separado que quebra junto (2.5).

## Antes de começar

- **CI:** uma máquina que roda as conferências do projeto a cada PR. Ele já montou uma mínima; hoje a pergunta é o que ela impede de verdade.
- **Teste automático:** um programa que chama o seu código e compara o resultado com o esperado. Aqui ele é uma das quatro conferências, não a única.
- **Lockfile** (1.1): o arquivo gerado com a versão exata de cada dependência, inclusive as que você não escolheu.

## Como explicar

### pedir-avisar-impedir

**Comece por:** "No projeto de vocês, alguém consegue pôr na `main` um código com teste quebrado? Como?". Deixe ele achar o caminho.

**A ideia:** uma regra existe em três forças, e quase todo time acha que tem uma mais forte do que tem.

| Força | Exemplo | Quem passa por cima |
|---|---|---|
| **Pedir** | uma linha no guia ou no `CLAUDE.md` | qualquer um, sem perceber |
| **Avisar** | aviso amarelo, hook de commit, CI vermelha sem regra que a exija | qualquer um, de propósito: `git commit --no-verify`, ou o botão de merge |
| **Impedir** | a CI roda **e** uma regra da `main` exige aquele check verde | ninguém, ou quem estiver na lista de exceção |

O ponto que engana é o meio. A CI sozinha só informa: ela pinta o PR de vermelho e o botão de merge continua lá. Quem obriga é a regra da `main`, que fica nas configurações do GitHub e não num arquivo do projeto. São duas peças, e faltando a segunda a primeira é enfeite.

O `CLAUDE.md` é pedido. O agente costuma seguir, sem garantia. Se a regra não pode falhar, ela precisa de uma máquina do outro lado.

**Mostre:** a CI da Farol antes da aula. Peça que ele ache por que ela não impede nada, antes de você apontar.

```yaml
name: lint
on: [push]                                              # não olha o PR
jobs:
  lint:
    runs-on: ubuntu-latest
    continue-on-error: true                             # falhou? termina verde
    steps:
      - uses: actions/checkout@v7
      - uses: actions/setup-node@v7
      - run: npm install
      - run: npx @biomejs/biome@latest check --write .  # conserta em vez de conferir
```

A última linha é a mais traiçoeira. O `--write` corrige o arquivo na máquina da CI, o comando termina satisfeito e a máquina é apagada com a correção dentro. Na CI se confere; na sua máquina se conserta. Daí os dois comandos da trilha: `npm run arrumar` altera arquivos, `npm run verificar` só diz sim ou não.

**Quando não vale:** impedir custa. Cada trava pode parar o time num domingo, com o site fora do ar. Se o erro é barato e fácil de desfazer, avisar basta. O sinal para subir de aviso para trava: o mesmo erro passou duas vezes.

**Onde confunde:** "o preview da Vercel subiu, então está bom". O preview publica também o PR com o teste quebrado. Ele mostra que o código roda, não que está certo.

**Se ele travar:** a placa de velocidade, o radar e a lombada. A placa pede, o radar cobra depois, a lombada não deixa. A analogia quebra num ponto: a lombada atrasa todo mundo, e a boa trava só atrasa quem errou.

**Para ir mais fundo:** no GitHub, um job pulado (por uma condição `if:`, por exemplo) é relatado como sucesso e libera o merge mesmo quando é obrigatório. Se a sua CI pula etapas, confira o que acontece com o check exigido. Regra na `main` é grátis em repositório público; em privado, pede plano pago (2.4).

### quatro-perguntas

**Comece por:** a previsão do marco: quatro trechos, quatro erros, qual ferramenta pega cada um?

**A ideia:** são quatro ferramentas porque são quatro perguntas, e nenhuma responde pela outra.

| Ferramenta | A pergunta | Não vê |
|---|---|---|
| **Formatador** | está escrito no formato combinado? | se funciona |
| **Linter** | há uma construção conhecida por dar errado? | o que a regra do negócio pede |
| **Tipos** | as peças encaixam? o campo existe? pode faltar? | se a conta está certa |
| **Testes** | nestes exemplos, o resultado é o esperado? | o exemplo que ninguém escreveu |

O formatador tem uma virtude que não é estética: acaba com a opinião. Todo mundo, inclusive o agente, produz o mesmo texto, e a diferença no PR mostra só o que mudou. Por isso vale aceitar o padrão dele sem discutir.

**Mostre:** quatro PRs da Farol. Cada um passa em três ferramentas e cai em uma.

```ts
// Bia: só o formato
export function textoDoCertificado( aluno:Aluno,curso:string ){

// Caio: Aluno não tem email. O Node apaga os tipos e roda: sairia [undefined, undefined]
return turma.alunos.map((aluno) => aluno.email)
//   error TS2339: Property 'email' does not exist on type 'Aluno'.

// Téo: formatado, tipado, e devolve a turma inteira
return alunos.filter((aluno) => aluno.nome === aluno.nome)
//   lint/suspicious/noSelfCompare

// Ana: turma sem nota deveria dar null, e 0 / 0 dá NaN
return soma / notas.length
//   o teste "turma sem nota não tem média" falha
```

Agora o quinto, da Bia: quem entrega o projeto extra ganha um ponto. `return nota + 1`, com um teste que confere que 6 vira 7. Tudo verde. O README diz que a nota vai até 10. Pergunte o que sai para quem tinha 9,5. Nenhuma das quatro ferramentas falhou: ninguém contou a elas essa regra. **Verde quer dizer "nada do que perguntamos deu errado".** Isso é o trabalho da pessoa que revisa, e é para isso que se tirou o resto da frente dela.

**Quando não vale:** num script de uma tarde, a quarta pergunta pode bastar, ou nenhuma. O que não vale em projeto nenhum é achar que uma responde pelas outras.

**Onde confunde:** "roda, então os tipos estão certos". O Node executa TypeScript jogando os tipos fora, sem conferir. Quem confere é o `tsc`. E no linter há uma pegadinha: regra em nível de aviso (*warning*) aparece na tela e o comando termina em sucesso. No Biome 2.6, usar `any` é só aviso. Para reprovar, ponha a regra como `error` ou rode com `--error-on-warnings`.

**Se ele travar:** um texto para publicar. Um confere a diagramação, outro caça vícios de linguagem, outro vê se as referências existem, outro lê um trecho e pergunta se faz sentido. Ninguém nessa fila sabe se a notícia é verdadeira.

**Para ir mais fundo:** o `strict` do TypeScript já vem ligado desde a versão 6, mas não avisa que um item de lista pode não existir. `notas[notas.length - 1].valor` quebra com a lista vazia, e só `noUncheckedIndexedAccess` faz o compilador reclamar. É uma linha de configuração que, no laboratório, acha um erro que está no ar.

### mesma-resposta

**Comece por:** "passa na minha máquina". O que pode ser diferente entre a sua e a do colega, se o código é o mesmo?

**A ideia:** uma conferência só serve se der a mesma resposta em todo lugar. Quando ela fica vermelha sem culpa de quem abriu o PR, o time aprende a ignorá-la, e uma trava ignorada é pior que nenhuma, porque passa confiança. Quatro coisas variam de uma máquina para outra, e cada uma se trava num arquivo:

1. **O Node.** O `.nvmrc` diz a versão, e a CI lê dele. `engines` no `package.json` só avisa. `devEngines` impede: o npm se recusa a instalar e a rodar.
2. **As ferramentas.** Versão exata, sem `^` nem `latest`. Um formatador novo pode formatar diferente, e aí cada um desfaz o trabalho do outro.
3. **Todo o resto que foi instalado.** É o lockfile, dentro do Git. Na CI, `npm ci` e não `npm install`: o primeiro obedece à lista e para se ela discordar do `package.json`; o segundo pode mudar a lista.
4. **O fim de linha.** O Git no Windows costuma trocar o fim de linha de todo arquivo ao clonar. O `.gitattributes` com `* text=auto eol=lf` encerra o assunto.

**Mostre:** o mesmo commit da Farol, clonado numa máquina Windows com a configuração comum do Git.

```
sem .gitattributes    Checked 14 files.  Found 14 errors.     todos "mal formatados"
com .gitattributes    Checked 14 files.  No fixes applied.
```

Ninguém escreveu nada errado. E a recusa do `devEngines`, com Node 24 num projeto que pede o 20:

```
npm error code EBADDEVENGINES
npm error EBADDEVENGINES Invalid semver version "20.x" does not match "v24.18.0" for "runtime"
```

Fixar não é congelar. A versão muda por um PR que só faz isso: dá para ver o que quebrou e para voltar.

**Quando não vale:** uma biblioteca que outros instalam precisa aceitar uma faixa de versões, senão não convive com mais nada. O que vocês constroem é aplicação: exata.

**Onde confunde:** escrever `"node": ">=22"` por generosidade. Na Vercel, esse campo escolhe o Node da produção, e uma faixa aberta vai para a versão mais nova que ela oferece: hoje, a 26. Um dia ela muda sozinha.

**Se ele travar:** a receita que diz "farinha" e a que diz "300 g de farinha tipo 1". As duas dão bolo; só a segunda dá o mesmo bolo na casa do outro.

**Para ir mais fundo:** em dezembro de 2026, o Node 26 é a versão com suporte ativo; a 24 e a 22 só recebem manutenção, até abril de 2028 e de 2027. Projeto novo, 26, desde que todos e a hospedagem tenham. Gerenciador de pacotes: o npm que vem com o Node, que é uma peça a menos. O Corepack, que muito tutorial manda ligar para usar pnpm ou Yarn, não vem mais com o Node a partir do 25.

### projeto-que-ja-existe

**Comece por:** "Liguei o linter no projeto antigo e apareceram 400 erros. E agora?". As duas respostas comuns são desligar, ou um PR de 400 consertos que ninguém consegue ler.

**A ideia:** separe em três movimentos, cada um no seu commit ou PR.

1. **Formatar tudo, e só isso.** O programa faz o mesmo antes e depois; quem revisa confere o comando, não as linhas. Escolha um dia sem branches abertas, e depois diga ao Git para pular esse commit no `git blame`.
2. **Ligar as conferências e consertar o que é erro de verdade.** São poucos, e cada um é uma descoberta.
3. **Congelar o resto.** O código novo obedece; o velho fica como está, numa exceção pequena, com endereço.

**Mostre:** por que o dia sem branches. A Ana formatou um arquivo de cinco linhas; o Caio, no ramo dele, acrescentou um desconto na última.

```
<<<<<<< HEAD
	let t = 0;
	for (const i of itens) t += i.preco;
	return t;
=======
    let t = 0;
    for (const i of itens) t += i.preco;
    return t * 0.9
>>>>>>> caio/desconto
```

Os dois concordam em tudo, e o Git não tem como saber. Multiplique por todos os arquivos do projeto.

E a exceção com endereço, no `biome.json`:

```json
"linter": { "rules": { "preset": "recommended", "suspicious": { "noExplicitAny": "error" } } },
"overrides": [
  { "includes": ["src/legado/**"], "linter": { "rules": { "suspicious": { "noExplicitAny": "off" } } } }
]
```

Compare com a saída preguiçosa, desligar `noExplicitAny` para todo mundo: some o barulho, e some também a proteção do código que ainda vai ser escrito.

**Quando não vale:** se são quinze erros, conserte os quinze hoje. E se o projeto morre em três meses, nem comece.

**Onde confunde:** pôr o conserto de um erro dentro do commit de formatação, "já que eu estava lá". Vira uma linha que importa no meio de trezentas que não importam.

**Se ele travar:** pintar a casa e trocar a fiação no mesmo dia, pelo mesmo orçamento. Se a luz não acender, você procura onde?

**Para ir mais fundo:** a exceção por pasta tem um furo: lá dentro, o problema pode crescer. O conserto chama-se **catraca**: guarda-se a contagem de hoje, e o PR que a aumenta é reprovado. O Supabase pôs uma em novembro de 2025, com um robô que baixa a marca toda semana quando alguém melhora; em setembro de 2026, dez regras que chegaram a zero viraram erro direto. O ESLint traz algo parecido pronto, o `--suppress-all`, que grava as violações de hoje num arquivo.

### o-que-a-maquina-cobra

**Comece por:** peça três coisas que ele corrige sempre na revisão, de gente ou de agente. Para cada uma, a máquina consegue dizer sim ou não?

**A ideia:** esta é a decisão da aula. Uma regra vai para a máquina quando passa em três perguntas:

1. **Já doeu aqui?** Regra que previne um problema que vocês nunca tiveram é custo sem retorno.
2. **A resposta é sempre sim ou não?** Se às vezes a regra erra, o time aprende a contornar, e contorna também quando ela acerta.
3. **Quem foi barrado sabe o que fazer?** A mensagem mostra o conserto, ou um comando conserta.

O que não passa fica com as pessoas: se a regra do negócio está certa, se o nome diz o que a coisa é, se a peça está no lugar, se aquilo precisava existir. Duas tentações comuns: limite de linhas por arquivo, que faz cortar no lugar errado (1.2), e porcentagem mínima de teste, que se atinge com teste que não confere nada.

**Mostre:** a lista da Farol.

| O que se repetia na revisão | Para onde foi |
|---|---|
| aspas, recuo, ordem dos imports | formatador |
| `any` em código novo | linter, como erro |
| item de lista que pode faltar | tipos, com `noUncheckedIndexedAccess` |
| nota acima de 10 | teste, **depois** que uma pessoa pegou o caso do ponto extra |
| "este nome confunde" | pessoa, com o glossário da 1.3 ao lado |
| "arquivo grande demais" | pessoa; recusaram o limite de linhas |

A quarta linha mostra o caminho: a pessoa acha uma vez, a máquina guarda para sempre.

Falta a ferramenta. Duas escolhas boas em dezembro de 2026:

| | Biome | ESLint mais Prettier |
|---|---|---|
| Peças | uma ferramenta, um arquivo | duas, mais um pacote para não brigarem |
| Regras prontas | menos | muito mais, inclusive as do Next |
| TypeScript | pode ser o 7 | fique no 6: o `typescript-eslint` 8.76 só aceita até antes do 6.1 |

A trilha usa Biome por ter menos peças. Quem já tem ESLint funcionando não ganha nada trocando. O que não se faz é ligar as duas para a mesma regra: uma desfaz a outra.

Ele escreve em `guia/padroes.md` e defende uma linha de cada: o que trava, o que só avisa, o que fica com gente.

**Onde confunde:** "quanto mais regra, mais profissional". A conta certa é quantas regras uma pessoa precisa **lembrar**. A que a máquina cobra e conserta custa quase nada; a que mora num texto custa de todo mundo, todo dia.

**Se ele travar:** pegue o último comentário que ele fez num PR e passe pelas três perguntas juntos.

**Para ir mais fundo:** o TypeScript 7 saiu sem a interface que outras ferramentas usam para ler código, prevista para a 7.1; é por isso que o `typescript-eslint` ainda pede o 6. Dá para instalar os dois com apelidos no `package.json`, e não vale a pena na primeira vez.

### Agora, depois, exagero

| Agora, com cinco pessoas | Quando crescer | Exagero |
|---|---|---|
| um `verificar` com as quatro conferências, igual aqui e na CI | conferir só o que o PR tocou, quando o `verificar` passar de uns cinco minutos | dezenas de regras escritas em casa |
| versões exatas, lockfile e `npm ci` | um robô que abre PR de atualização | duas ferramentas de formato no mesmo projeto |
| regra da `main` exigindo o check | catraca, quando houver legado grande | porcentagem de cobertura como meta |
| exceção com pasta e motivo | um pacote de configuração comum, com vários repositórios | hook local que roda tudo e trava o commit por um minuto |

## Marcos

`node .claude/scripts/trilha.js milestone 1.4 <id>`:

- `pedir-avisar-impedir`: ele classifica as regras do projeto dele nas três forças e sabe que a CI sozinha não impede. *Previsão, antes:* um PR tem a CI vermelha, e ninguém configurou mais nada no GitHub; o botão de merge funciona? Caça quem acha que ter CI já protege.
- `quatro-perguntas`: ele diz o que cada ferramenta vê e o que nenhuma vê. *Previsão:* mostre os trechos do Caio, do Téo e da Ana sem os comentários; qual ferramenta pega cada um? Depois o do ponto extra. Caça quem acha que "roda" quer dizer "tipos certos", e quem trata verde como "está certo".
- `mesma-resposta`: ele sabe o que fixar e onde, e por que a CI usa `npm ci`. *Conceito:* passa na sua máquina e falha na do colega, no mesmo commit; cite três causas e o arquivo que resolve cada uma. Caça quem fixa o Node só com `engines` e acha que impede.
- `projeto-que-ja-existe`: ele separa formatar, consertar e congelar. *Aplicação:* um projeto de dois anos, 400 erros do linter, três branches abertas e entrega na sexta. Qual é o primeiro PR, e quando? Caça quem desliga a regra para todos, e quem mistura conserto com formatação.
- `o-que-a-maquina-cobra`: a decisão escrita e defendida. *Defesa:* "Por que esta regra trava e aquela só avisa?" e "Alguém quer proibir arquivo com mais de 300 linhas na CI; o que você responde?". Caça quem quer automatizar julgamento, e quem não deixa nada com as pessoas.

## Caso real

openstatus, agosto de 2026, um produto aberto de monitoramento. A conferência de tipos falhava no computador de quem desenvolvia, em quinze pacotes, e passava na CI. O motivo era uma ferramenta com versão solta na CI: lá entrava uma mais nova, e nas máquinas, outra. Ao investigar, acharam coisa pior: o fluxo chamado "lint" só corrigia e gravava de volta, e o próprio relato diz que nada obrigava o lint até ali. O conserto foi o desta aula: versões exatas iguais nos dois lados e um passo que reprova. Conte depois de `mesma-resposta`, e peça que ele aponte as duas falhas com o nome que aprendeu.

## Laboratório

Na oficina, uns 45 minutos com o Claude digitando. Precisa de internet para o `npm install`. O `LEIA.md` da pasta traz cada comando e cada arquivo pronto para copiar.

`node ../codebase/oficina-kit/kit.mjs preparar 1.4` cria `labs/1.4`, com o `painel` da Farol (um repositório Git, com defeitos em produção e uma CI que não impede nada), cinco PRs na fila e um `portao.mjs`, que faz na máquina dele o que a CI faz no GitHub.

1. **Ver o que passa hoje.** `npm start -- turma-a`, `npm start -- turma-b`, `npm test`. *Esperado:* uma aluna com uma aula a mais e reprovada com 7, a turma-b quebrada, um teste vermelho.
2. **Versões.** Biome 2.6.11, TypeScript 7.0.2 e `@types/node` 24.19.5, exatos; lockfile no Git; o Node em `.nvmrc`, `engines` e `devEngines`. Ele prevê o que acontece ao pedir um Node que não tem. *Esperado:* `EBADDEVENGINES`. *Se o lockfile não aparecer no `git status`:* o `.gitignore` do projeto o esconde, de propósito.
3. **Formatar num commit só disso,** e ensinar o `git blame` a pulá-lo. *Esperado:* os testes dão o mesmo resultado de antes. Não é hora de consertar nada.
4. **Montar o `verificar`.** Ele escreve o comando, prevê quantos problemas aparecem e conserta um por vez. *Esperado:* o linter explica a aula a mais, os tipos explicam a turma-b, o teste explica o 7. A planilha antiga, com doze `any`, ganha a exceção por pasta.
5. **A CI,** no lugar da antiga. O arquivo vem pronto; o que se cobra é que ele diga o que cada linha diferente impede.
6. **O portão.** Ele preenche `previsao.md` e roda. *Esperado:*

```
PR                   resultado              sua previsão
pr/bia-certificado   bloqueado: formato     ...
pr/caio-contato      bloqueado: tipos       ...
pr/teo-busca         bloqueado: lint        ...
pr/ana-media         bloqueado: teste       ...
pr/bia-bonus         liberado               ...
```

*Se a `main` aparecer vermelha:* o portão clona, então só vê o que foi commitado. *Se um bloqueado aparecer liberado:* falta uma ferramenta no `verificar`, ou ela conserta em vez de conferir. O último passa de propósito: é dele que sai a resposta a "o que fica com as pessoas".

O Claude da oficina pode digitar tudo. As previsões, a forma da exceção e o texto do guia são dele.

**Conferido se:** a saída de `conferir 1.4` é esta.

```
ok     as versões das dependências são exatas e a lista completa está no Git
ok     o Node está fixado, e igual em todo lugar
ok     a formatação foi um commit só dela, e o git blame sabe pular esse commit
ok     a turma-a sai certa: pausa não conta como aula, e 7 aprova
ok     a turma-b, com um aluno sem nota, não quebra
ok     a planilha da secretaria continua saindo igual
ok     um clone limpo instala com npm ci e a main passa no npm run verificar
ok     o portão barra o PR mal formatado
ok     o portão barra o PR que usa um campo que não existe
ok     o portão barra a busca que compara uma coisa com ela mesma
ok     o portão barra o PR com teste quebrado
ok     o portão barra any em arquivo novo, e a planilha antiga não atrapalha
ok     a CI roda o mesmo comando, em pull request, e só confere
ok     previsao.md tem a sua resposta para os cinco PRs
ok     modelo/ tem as mesmas travas
ok     um clone limpo do modelo passa, e um erro plantado nele não passa
ok     guia/padroes.md diz o que a máquina cobra e o que fica com as pessoas

1.4: passa (17 de 17)
```

A máquina confere que ele respondeu no guia, não se respondeu bem. Pergunte o que ele viu de errado no PR do ponto extra e como a exceção da planilha vai acabar um dia.

**O que entra no modelo e no guia.** Em `modelo/`: `biome.json`, `tsconfig.json`, `.nvmrc`, `.gitattributes`, o `ci.yml` e os scripts `arrumar` e `verificar`. A exceção da planilha não vai: o modelo nasce sem legado. Em `guia/padroes.md`: o comando, o que a máquina cobra, como uma versão muda, o que fica com as pessoas, como uma exceção entra e sai.

**Em dupla:** cada um tenta passar um erro pelo `verificar` do outro. O que passar vira regra nova ou risco aceito por escrito. Opcional, num repositório público de treino no GitHub: ligar a regra que exige o check e ver o botão de merge recusar.

## Para fixar

No fim, ele deveria conseguir dizer, sem olhar:

- O texto pede, a CI informa, e só a regra na `main` impede.
- Cada ferramenta responde a uma pergunta; verde quer dizer que nada do que perguntamos deu errado.
- Versão exata, lockfile e `npm ci`: a mesma resposta em toda máquina, e mudança de versão em PR próprio.
- Em projeto antigo: formato num commit só dele, conserto do que é erro, e exceção com endereço para o resto.
- No meu projeto, a máquina cobra ___ e as pessoas olham ___, porque ___.

Próxima: 1.5, Documentação que as pessoas usam. Gancho: a regra da nota até 10 estava no README, e o PR passou mesmo assim; a próxima aula é sobre escrever o que alguém vai ler, e achar o que já virou mentira.
