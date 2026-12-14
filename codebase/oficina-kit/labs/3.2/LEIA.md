# Laboratório 3.2: a estreia

Aqui não há projeto da Farol. O material é o que você construiu: `modelo/` e `guia/`. Você fecha os dois, corta o que ninguém vai seguir e entrega a alguém que nunca os viu. Essa pessoa faz uma mudança pequena, do clone ao PR, sem a sua ajuda. O que ela perguntar é defeito do repositório. Uns 60 minutos, mais o que estiver faltando das aulas anteriores.

O que há nesta pasta:

- `tarefa.md`: a mudança que a estreia vai fazer. Não mexa nela.
- `novato.md`: o que dizer a quem estreia, pessoa ou chat novo.
- `pr.md` e `perguntas.md`: o que a estreia deixa.
- `molde-indice.md`: o molde do `README.md` do guia.

Todos os comandos rodam na pasta da oficina (`oficina-codebase`), no PowerShell ou no bash, salvo onde estiver dito. Se o PowerShell recusar o `npm`, escreva `npm.cmd`.

## 1. Onde você está (10 min)

**Preveja:** dos itens do `modelo/` e do `guia/`, quais vão faltar? Depois rode:

```
node ../codebase/oficina-kit/kit.mjs conferir 3.2
```

*Esperado:* as três linhas de "estreia" faltando, as do índice do guia, e mais algumas. Cada falta diz a aula de onde a peça vem. Feche as do modelo primeiro, começando pelo `npm run verificar` num clone limpo: sem ele, a estreia trava no primeiro minuto. Se faltar muita coisa, faça as de **1.4, 1.5 e 2.4** e siga; o resto pode entrar depois da estreia.

## 2. Corte (15 min)

Abra o guia página por página. Para cada regra, pergunte:

1. Ela já evitou um problema nosso, ou evitaria um provável?
2. Quem cobra? Uma máquina, ou uma pessoa em que momento?
3. Alguém do time a seguiria numa sexta às seis da tarde?

Sem resposta, a regra sai. Corte **pelo menos uma**: se nenhuma merece, você ainda não leu como quem vai obedecer. A mesma regra em duas páginas também se corta: fica numa, e a outra aponta. Comece por `github.md` e `trabalho-em-time.md`, que falam os dois de quem revisa o quê.

Copie as partes do `molde-indice.md` para `guia/README.md`, mantendo a linha que você escreveu na 0.1. Preencha a tabela, com todas as páginas, e as quatro seções. Na coluna "Quem cobra", uma linha de máquina fica assim: ``máquina: `npm run verificar` ``.

No `README.md` do modelo, escreva `## Projeto novo`, uma lista curta com duas coisas: o que trocar depois de copiar (o nome, o que é exemplo da Farol, o que fala de outro projeto) e o que não vem na cópia e se liga à mão (a regra da `main`, os segredos, os times).

## 3. O guia também é um repositório (3 min)

Mudar o padrão é um PR, e PR pede Git:

```
git -C guia init -b main
git -C guia add -A
git -C guia commit -m "Guia do time"
```

No modelo, feche com `npm run arrumar`, `npm run verificar` e commit. `git -C modelo status` e `git -C guia status` têm de dizer que não há nada a commitar.

## 4. Prepare a estreia (2 min)

```
git clone modelo ../../modelo-estreia
git clone guia ../../guia-estreia
```

As cópias ficam fora da trilha de propósito: o Claude Code lê também o CLAUDE.md das pastas de cima, e quem estreia não pode ter essa ajuda.

**Preveja, por escrito, em que ponto ela vai parar.**

## 5. A estreia (15 min)

Siga `novato.md`. Com uma pessoa é melhor; com um chat novo, abra `modelo-estreia` numa janela nova do Claude Code. Marque a hora.

**Você não fala.** Nem "olha no README". Se ela perguntar, responda "anota e segue". Anote cada pergunta, cada volta e cada palpite.

Termina quando o ramo `estreia/duracao-em-texto` aparece no seu modelo:

```
git -C modelo branch
```

*Se sair diferente:* travou mais de dez minutos no mesmo ponto? Pare. Já é o resultado: conserte o repositório, apague a cópia, clone de novo e recomece com outro chat.

## 6. Revise e junte (5 min)

Cole em `pr.md` o texto do PR. Leia a mudança como revisor:

```
git -C modelo diff main...estreia/duracao-em-texto
```

O arquivo ficou na pasta que o seu guia manda? Com o nome que ele usa? Se não ficou, a falha é de quem escreveu o guia. Na pasta `modelo`, vá para o ramo, rode `npm ci` e `npm run verificar`, e volte:

```
git switch estreia/duracao-em-texto
npm ci
npm run verificar
git switch main
git merge --no-ff -m "Junta a estreia" estreia/duracao-em-texto
```

## 7. Pergunta vira correção (10 min)

Em `perguntas.md`, uma linha por pergunta, trava ou palpite, com o arquivo que você corrigiu. Corrija no repositório, e não no chat: uma explicação falada conserta uma pessoa, uma linha no lugar certo conserta todas. Às vezes a correção é apagar, ou fazer a máquina cobrar: se o documento mentiu, o `npm run docs` da 1.5 pode entrar no `verificar` do modelo. Faça os commits.

Apague `modelo-estreia` e `guia-estreia` e rode o `conferir 3.2` de novo. Ele leva uns trinta segundos: clona o modelo, instala, planta quatro erros e vê se são barrados. A última linha tem de ser `3.2: passa (18 de 18)`.

## Em dupla

A outra pessoa estreia no seu modelo e você no dela, ao mesmo tempo, cada um em silêncio. É o teste de verdade: um agente adivinha onde uma pessoa travaria. Comparem o tempo até o `verificar` passar e o número de perguntas, e fiquem com a melhor solução de cada um, num modelo só.

Opcional, com conta no GitHub: suba o modelo, marque **Template repository** em Settings e faça a estreia por um PR de verdade. Se o repositório for privado, quem estreia precisa de acesso antes de começar.
