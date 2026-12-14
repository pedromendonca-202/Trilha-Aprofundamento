# Laboratório 1.3: um nome para cada coisa

O painel da Farol já foi dividido por assunto, e passou dois meses recebendo mudança de quatro pessoas. Cada arquivo, sozinho, parece bom. Juntos, eles discordam: três nomes para a mesma pessoa, uma regra copiada que mudou só em parte das cópias, e código que ninguém sabe se ainda serve.

Tempo: 40 minutos, e mais uns 10 para o passo 5. O Claude pode fazer as trocas; o glossário e cada "junta ou deixa" são seus.

Os comandos rodam dentro de `labs/1.3/painel`, iguais no PowerShell e no bash.

## 1. Olhe e preveja (8 min)

O Rui escreveu: "terminei tudo, ninguém me avisou de nada e não consigo o certificado". Veja o que o painel diz dele:

```
node src/painel.ts boletim T1 2026-11-03
node src/painel.ts avisos T1 2026-11-03
node src/painel.ts certificado a2 T1
```

Esperado: 3 de 4 no boletim, `Ninguém para avisar.` nos avisos, certificado negado. **Pare e responda** às três perguntas de "Minha previsão", em `labs/1.3/LIMPEZA.md`. Só depois procure:

```
git grep -n "percentual >=" -- src
git log -S "80" --format="%an: %s" -- src
```

Esperado: cinco linhas no primeiro, em cinco funções, com dois números diferentes; e no segundo, o commit que diz qual vale e com quem foi combinado.

## 2. Decida no papel (8 min)

**Os nomes.** Preencha `docs/glossario.md`. Ache os três conceitos que têm mais de um nome e escolha um para cada. Dois critérios: o que a equipe fala, e o que já está no banco (`dados/farol.json`), que não muda neste laboratório. Diga também onde fica a fronteira: o motor manda `user_id` e `lesson_id`, já está instalado no computador dos alunos e não vai mudar por sua causa.

**As repetições.** Em `LIMPEZA.md`, uma linha para cada par que se parece, com a pergunta: se a regra mudar, os dois mudam pelo mesmo motivo? Há pelo menos um "sim" e um "não" neste código.

## 3. Limpe, um tipo de mudança por commit (15 min)

Nesta ordem. Depois de cada passo, `node --test testes/painel.test.ts` e um commit.

1. **O que morreu.** Antes de apagar, procure o nome no repositório inteiro: `git grep -n "rankingDaClasse"`. Uma das coisas que parecem mortas não está.
2. **A regra repetida.** Um lugar só, e todos usam. Este commit muda o que o painel mostra: o Rui passa a receber aviso. Escreva isso na mensagem.
3. **Os nomes.** Um conceito por commit: tipos, funções, variáveis, nomes de arquivo e o que aparece na tela. Nada de comportamento junto.
4. **Os comentários.** Um deles mente, alguns repetem o código e um explica algo que o código não conta. Onde você deixou dois números iguais de propósito, escreva o porquê.

Commite também o glossário: ele mora no repositório.

Se sair diferente:

- `does not provide an export named`: o nome mudou no arquivo de origem e ficou velho em quem importa. `git grep` acha os dois.
- `Cannot access '...' before initialization`: dois nomes diferentes viraram o mesmo, e a variável escondeu a função. Um dos dois precisa dizer melhor o que é.
- `Cannot read properties of undefined`: você trocou um campo do banco (`aluno_id`, `aulas`) ou do motor (`lesson_id`). Esses ficam.
- Um teste falhou no passo dos nomes: não era só nome. Volte ao último commit e troque um conceito menor.

## 4. Prove com dois pedidos (6 min)

Um ramo para cada pedido, os dois saindo da `main` limpa, sem juntar depois. Antes de começar cada um, diga quantos arquivos vai mexer.

- **`pedido-concluida`**: aula passa a contar como concluída com 90% ou mais, no boletim, nos avisos e no certificado.
- **`pedido-lembrete`**: o lembrete sai quando passam mais de 3 dias da última visita, e não mais de 7. O prazo de entrega continua em 7.

```
git switch -c pedido-concluida main
```

Esperado: um arquivo de `src/` em cada. Se precisou de mais, ainda há cópia; se o prazo de entrega mudou junto com o lembrete, você juntou o que só se parecia.

## 5. Leve para casa

**No guia** (`oficina-codebase/guia/nomes.md`), do seu projeto e não da Farol:

- `## Glossário`, com a mesma tabela de quatro colunas e pelo menos três termos. Se o seu projeto não é de ensino, some a eles as palavras que o código do modelo usa, como aula e nota: o exemplo do modelo também fala a língua do guia
- `## Repetição` (quando juntar, quando deixar)
- `## Comentário e código morto`

**No modelo** (`oficina-codebase/modelo`): a regra de aula concluída e quem a usa entram em `src/`, com os nomes do seu glossário. O que já estava lá também passa a obedecer a ele. Faça o commit.

Feche o `LIMPEZA.md`: o que apagou e como teve certeza, e o nome ruim que deixou para depois.

## 6. Confira

Na pasta `oficina-codebase`:

```
node ../codebase/oficina-kit/kit.mjs conferir 1.3
```

Ela roda o painel com dados que você não viu e olha só o que está em commit. Leva alguns segundos.
