# Módulo 10: o agente contido e a máquina do dev

| Pasta ou arquivo | Aula | O que é |
|---|---|---|
| `agente/` | 10.2 | contêiner descartável com o Claude Code e o bubblewrap, e o servidor `coletor`, que faz o papel do atacante |
| `./oficina conferir 10.2` | 10.2 | confere a política gerenciada e o hook, sem usar o modelo |
| `armadilha.bundle` | 10.3 | o "teste técnico" com cinco gatilhos inofensivos. Clone com `git clone`, na caixa; nunca leve o clone para o seu computador |
| `localhost/` | 10.3 | o servidor de desenvolvimento e a página hostil do bloco 6 |
| `./oficina conferir 10.3` | 10.3 | repete os `curl` do bloco 8 e confere os `PWNED` |

## O que o contêiner `agente` abre mão

O bubblewrap, que faz o sandbox do Claude Code, precisa criar um *user namespace* e montar pastas. O perfil padrão do Docker nega as duas coisas. O `compose.yaml` afrouxa só isso: um perfil de seccomp que é o padrão do Docker com as chamadas `clone`, `unshare`, `setns`, `mount`, `umount2` e `pivot_root` liberadas, e o AppArmor padrão desligado para este contêiner. O custo: mais código do kernel ao alcance de quem rodar algo aqui dentro. Não usa `privileged`, não monta pasta da caixa nem o `docker.sock`, e não tem capability além das padrão.

Se você entrar com a sua conta do Claude ali dentro, o login é a única credencial do laboratório. Encerre com `/logout` antes do `docker compose down`: apagar o contêiner apaga a cópia do token, não o token. Os blocos 0, 2 e 4 funcionam sem login.

## Endereços no navegador

Com o Docker Desktop, o navegador fala com a 10.3 por `http://127.0.0.1:4011` (a página) e `http://127.0.0.1:4010/estado` (o servidor), porque a 4000 do seu computador é do servidor de escuta. Depois da correção, abrir a 4010 no navegador responde `host recusado`: esse endereço não está na sua lista, e é isso que se quer. Dentro da caixa, os endereços são os da aula.
