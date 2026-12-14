# Kit da oficina: trilha Segurança

Os arquivos prontos dos laboratórios. Tudo aqui roda **dentro da caixa** montada na aula 0.2, nunca direto no seu computador: os alvos são vulneráveis de propósito.

**O que esta versão traz:** a caixa e os laboratórios dos módulos 0 a 4 que não usam o Balcão, o app da trilha, o da 6.7 (falhar fechado), o da 7.5 (automação com n8n), os do Módulo 8 (8.1, 8.3, 8.4 e 8.6), os do Módulo 10 (10.2 e 10.3), os do Módulo 11 (11.2 a 11.5) e os da 13.1, 13.3, 14.2 e 15.1. O Balcão e os módulos seguintes chegam em atualizações; até lá, a aula diz o que dá para fazer.

## Montar a caixa

Siga o roteiro da aula 0.2 com o tutor. Há dois caminhos, e os comandos de dentro da caixa são os mesmos nos dois. Rode a partir da pasta da sala (`seguranca`), que é a que contém esta `oficina-kit`.

**Com o Docker Desktop** (é o caminho de quem tem Windows e não usa Multipass; detalhes em [devcontainer/README.md](devcontainer/README.md)):

```
node oficina-kit/devcontainer/caixa.mjs subir
node oficina-kit/devcontainer/caixa.mjs entrar
```

**Com uma máquina virtual do Multipass** (isolamento mais forte):

```
multipass launch 24.04 --name oficina --cpus 4 --memory 8G --disk 40G --timeout 1800 --cloud-init oficina-kit/cloud-init.yaml
multipass transfer -r oficina-kit oficina:/home/ubuntu/oficina/kit
multipass shell oficina
```

## Usar

Dentro da caixa, sempre a partir da pasta do kit:

```
cd ~/oficina/kit
bash verificar-0-2.sh        # confere a montagem (e arruma as permissões dos comandos)
./oficina ajuda              # os alvos e o que cada comando faz
./oficina subir              # Juice Shop
./oficina status
./oficina conferir 1.3       # confere o laboratório de uma aula
./kit m3                     # laboratórios do Módulo 3
lab-8-1/gitleaks.sh <pasta>  # os laboratórios com pasta própria; cada uma tem um LEIA.md
./balcao escuta              # mostra o que chega em http://localhost:4000 (2.4 e 4.3)
```

Os alvos não voltam sozinhos quando a caixa religa: rode `./oficina subir <alvo>` de novo. Suba um por vez e pare o que não estiver usando (`./oficina parar tudo`).

## Do lado do seu computador

Com o Docker Desktop, `node oficina-kit/devcontainer/caixa.mjs` sem mais nada lista os comandos da caixa (`entrar`, `parar`, `trazer`, `atualizar`...). Com a VM do Multipass:

| Comando | Para quê |
|---|---|
| `node oficina-kit/verificar-host-0-2.mjs` | confere que a VM não monta pasta sua e que o snapshot `limpa` existe |
| `node oficina-kit/tunel.mjs` | abre o Balcão, o Keycloak e as passkeys em `http://localhost` (a VM precisa dele; deixe a janela aberta) |

## Se algo der errado

| Aparece | O que é |
|---|---|
| `Permission denied` ao rodar `./oficina` | a cópia a partir do Windows perdeu a permissão de execução: `sh ferramentas/ajustar.sh` |
| `Você está fora da caixa da oficina` | o comando foi rodado no seu computador; entre na caixa |
| `O Docker não respondeu` com `docker` recém-instalado | saia da caixa e entre de novo |
| `cannot assign requested address` | o IP da caixa mudou; saia e entre de novo (o `OFICINA_IP` é recalculado) e suba o alvo outra vez |
| 502 logo depois de subir | a borda já está de pé e o alvo ainda não; espere um minuto |
| `toomanyrequests` | limite de downloads do Docker Hub (por hora, por IP); espere e rode de novo |
| pouca memória | `./oficina parar tudo` e suba só o alvo da aula |

Licenças de terceiros: as listas em `m3/aluno/listas/` são do SecLists (MIT; detalhes em `ORIGEM.md` na mesma pasta). Juice Shop, Threat Dragon, vulnerable-node, n8n, Mailpit, PostgREST, SimpleWebAuthn, Keycloak, testssl.sh, hashcat e jwt_tool são baixados dos projetos originais, em versões fixadas.
