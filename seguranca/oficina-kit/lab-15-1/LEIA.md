# Laboratório da 15.1: o pipeline

Na caixa, em `~/oficina/kit`:

| Comando | O que faz |
|---|---|
| `lab-15-1/preparar.sh` | instala as ferramentas e cria o projeto em `~/oficina/template-15-1` |
| `lab-15-1/falhas.sh` | cria nele o ramo `falhas-15-1`, com seis commits. Não leia o arquivo antes: ele é o gabarito |
| `./oficina conferir 15.1` | roda o seu pipeline no `main`, em cada falha isolada e na sétima (um ou dois minutos) |

O `ci/rodar.sh` roda na raiz do projeto, com as ferramentas que o `preparar.sh` instalou: `gitleaks`, `semgrep`, `osv-scanner`, `zizmor` e `trivy`. Se o terminal disser `command not found`, saia da caixa e entre de novo.
