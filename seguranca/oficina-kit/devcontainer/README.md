# A caixa em contêiner (Docker Desktop)

Para quem tem o Docker Desktop e não usa, ou não consegue usar, a VM do Multipass. Só precisa do Docker Desktop, ou do Docker Engine no Linux, e do Node que a sala já usa.

## Antes: o que você perde

A VM tem um kernel só dela. Esta caixa é um contêiner **privilegiado**, porque rodar Docker dentro dela exige isso. Quem tomar conta da caixa, com acesso de root, tem um caminho até a máquina virtual do Docker Desktop e, dali, até as pastas que o Docker Desktop enxerga. No Linux sem Docker Desktop é pior: o caminho leva direto ao seu computador.

O que continua valendo: nenhuma pasta sua é montada, o `docker.sock` do seu computador não entra, nenhuma credencial entra, e toda porta abre só em `127.0.0.1`. Para os alvos dos módulos 0 a 4 é um risco aceitável. Para rodar código de estranho de propósito (módulos 9 e 10), prefira a VM, nem que seja num computador emprestado.

Baixa cerca de 1 GB na montagem. Até o Módulo 4, com todos os alvos, ocupa uns 10 GB de disco; 25 GB livres dão folga. Peça 6 GB de memória liberados para o Docker; com 4 GB, suba um alvo de cada vez.

## Subir e entrar

No seu computador, com o Docker Desktop aberto, num terminal na pasta da sala (`seguranca`, a que contém a `oficina-kit`):

```
node oficina-kit/devcontainer/caixa.mjs subir
node oficina-kit/devcontainer/caixa.mjs entrar
```

A primeira vez demora de 3 a 15 minutos, conforme a internet. O `entrar` abre um terminal dentro da caixa, com o usuário `ubuntu` e o kit já em `~/oficina/kit`. Dali em diante o roteiro da 0.2 vale a partir do bloco 2. Onde uma aula falar da VM, troque assim:

| Na VM | Aqui |
|---|---|
| `multipass shell oficina` | `node oficina-kit/devcontainer/caixa.mjs entrar` |
| `multipass transfer oficina:/home/ubuntu/<arquivo> <pasta>` | `node oficina-kit/devcontainer/caixa.mjs trazer <arquivo> <pasta>` |
| abrir `http://<IP-DA-VM>:3000` | abrir `http://127.0.0.1:3080` |

`OFICINA_IP` já vem preenchido na caixa (é o IP dela, e só ela o alcança). O snapshot `limpa` não existe aqui: voltar ao zero é `caixa.mjs apagar --sim` e `caixa.mjs subir`. Traga antes o que quiser guardar.

## Portas no seu navegador de laboratório

| Endereço | O que é |
|---|---|
| `http://127.0.0.1:3080` | Juice Shop |
| `http://127.0.0.1:8888` | vulnerable-node |
| `http://127.0.0.1:8082` | Threat Dragon |
| `http://127.0.0.1:4304` | serviço de tokens da 3.4 |
| `http://localhost:4000` | a escuta (`./balcao escuta`) |
| `http://localhost:8000` | exemplo de passkeys |
| `http://localhost:8180` | Keycloak |
| `http://localhost:5678` | n8n (7.5) |
| `http://localhost:8025` | caixa de email da 7.5 |

As portas do Balcão entram aqui quando ele for publicado.

Use `127.0.0.1` ou `localhost` como está na tabela. Para o navegador são dois endereços diferentes, e os cookies de um não vão para o outro.

Se aparecer `port is already allocated` ou `ports are not available`, algum programa seu já usa aquela porta (um servidor seu na 8000, por exemplo). Feche-o e suba de novo.

## VS Code (opcional)

O jeito acima não passa pelo VS Code, e por isso nada do seu computador vaza para dentro. Se quiser abrir a caixa no VS Code, a extensão Dev Containers repassa três coisas por padrão: o seu `.gitconfig`, o seu credential helper do git e o seu agente SSH. Antes de abrir:

1. Nas suas configurações de usuário do VS Code (não na pasta), ponha:
   ```json
   "dev.containers.copyGitConfig": false,
   "dev.containers.gitCredentialHelperConfigLocation": "none",
   "dev.containers.dockerCredentialHelper": false
   ```
2. Abra a pasta `oficina-kit/devcontainer` e escolha "Reopen in Container". O `devcontainer.json` de lá zera o agente SSH (`SSH_AUTH_SOCK`).
3. Copie o kit para dentro: `node oficina-kit/devcontainer/caixa.mjs atualizar`.
4. No terminal do VS Code, rode `bash ~/oficina/kit/verificar-0-2.sh`. Os itens "sem agente SSH repassado" e "git sem credential helper" têm de dar `OK`. Se um falhar, feche o VS Code e use o `caixa.mjs entrar`.
