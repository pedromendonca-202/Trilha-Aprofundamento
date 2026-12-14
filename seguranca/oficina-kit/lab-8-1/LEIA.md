# Laboratório da 8.1: segredos

Tudo na caixa, em `~/oficina/kit`. As chaves dos alvos são sorteadas na hora e não abrem nada.

| Comando | O que faz |
|---|---|
| `lab-8-1/preparar.sh` | cria o repositório de treino em `~/oficina/loja-treino` e a tabela `~/oficina/decisoes-8-1.md` |
| `lab-8-1/gitleaks.sh <pasta>` | procura no histórico inteiro; o valor sai como `REDACTED` |
| `lab-8-1/site.sh subir` | o site de treino, em `http://localhost:3002`, só dentro da caixa. O código fica em `~/oficina/site-8-1` |
| `lab-8-1/site.sh refazer` | monta o site de novo depois de você editar |
| `lab-8-1/varrer-bundle.sh http://localhost:3002` | baixa o JavaScript do site e procura formato de chave |
| `lab-8-1/varrer-bundle.sh https://seu-app.com.br` | o mesmo, no **seu** app publicado |
| `lab-8-1/trufflehog.sh <pasta>` | diz quais chaves ainda valem, **tentando usá-las**. Só nos seus repositórios |
| `./oficina conferir 8.1` | confere o treino e o site |
| `lab-8-1/site.sh parar` | para o site |

Toda saída vai também para `~/oficina/evidencias/`, sem nenhum valor inteiro.

## Levar um repositório seu para a caixa, sem token

No seu computador, dentro do projeto:

```
git bundle create ../loja.bundle --all
```

Depois, da pasta da sala, com o caminho do arquivo que você criou:

```
node oficina-kit/devcontainer/caixa.mjs levar <caminho>/loja.bundle .
```

(Na VM do Multipass: `multipass transfer <caminho>/loja.bundle oficina:/home/ubuntu/`.) O ponto no fim é a sua pasta na caixa. Lá dentro: `git clone ~/loja.bundle ~/loja`.
