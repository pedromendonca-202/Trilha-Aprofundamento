# Laboratório da 11.3: a imagem de uma loja pequena

Tudo na caixa, em `~/oficina/kit`. Os segredos são sorteados na hora e não abrem nada.

| Comando | O que faz |
|---|---|
| `lab-11-3/loja.sh preparar` | copia a loja para `~/oficina/loja-11-3`, com um `.env` falso; o token do build fica em `~/oficina/token-11-3.txt` |
| `lab-11-3/loja.sh antes` | constrói `loja:antes`, com o Dockerfile como veio |
| `lab-11-3/dive.sh loja:antes` | as camadas, uma a uma |
| `lab-11-3/hadolint.sh ~/oficina/loja-11-3/Dockerfile` | confere a escrita do Dockerfile |
| `lab-11-3/trivy.sh loja:antes` | falhas conhecidas, segredo e configuração da imagem |
| `lab-11-3/loja.sh depois` | constrói `loja:depois`, com o seu Dockerfile; o token entra por `--secret` |
| `./oficina conferir 11.3` | confere `loja:depois` |
| `lab-11-3/loja.sh apagar` | apaga as duas imagens e a lista de falhas do Trivy, que ocupa cerca de 2 GB |

As três ferramentas são programas em versão fixada, com o hash conferido no download. O dive e o Trivy recebem a imagem num `.tar` (`docker save`), e não o `docker.sock`: quem tem o socket manda na máquina inteira.

A versão do Trivy é a 0.77.0. Em março de 2026, as versões 0.69.4, 0.69.5 e 0.69.6 saíram com código malicioso (GHSA-69fq-xp46-6x23). Uma ferramenta de segurança também é dependência: fixe, confira o hash, espere alguns dias.

Uma imagem de um projeto seu: construa no seu computador, grave com `docker save minha-imagem -o imagem.tar`, leve com `node oficina-kit/devcontainer/caixa.mjs levar imagem.tar .` e, na caixa, `docker load -i ~/imagem.tar`.
