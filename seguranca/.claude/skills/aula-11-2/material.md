# Laboratório da 11.2: roteiro

Duas horas, com calma. Duas máquinas: a **`vps`**, que é o alvo e vai ser endurecida, e a **de fora**, de onde saem o `nmap` e o ssh-audit. A de fora é a VM `oficina` (o kit instala os dois lá). Se a `oficina` não alcançar o IP da `vps` (acontece com o Multipass sobre VirtualBox, que isola as VMs), meça do host. Nunca meça de dentro da própria `vps`: o `nmap` contra si mesmo não passa pelo firewall e mente.

O kit tem `~/oficina/kit/lab-11-2/medir.sh <ip> <rotulo>`, que roda os comandos de fora e guarda em `~/oficina/evidencias/11-2-<rotulo>/`. Faça a primeira medição à mão para ver o que ele roda.

## 1. Subir e medir antes

No host:

```
multipass launch 24.04 --name vps --cpus 2 --memory 2G --disk 10G
multipass stop vps
multipass snapshot vps --name crua     # a sua volta ao começo; só funciona com a VM parada
multipass start vps
multipass info vps                     # anote o IPv4
```

Se ficar trancado do lado de fora em qualquer passo: `multipass stop vps`, `multipass restore vps.crua`, `multipass start vps`.

Dentro da `vps` (`multipass shell vps`):

```
sudo apt update && sudo apt install -y lynis
sudo lynis audit system --quick | tail -40     # anote o "Hardening index"
sudo ss -tulpn
```

De fora:

```
nmap -p- <ip-da-vps>
ssh-audit <ip-da-vps>
```

**Esperado:** a 22 `open` e todas as outras `closed` (ainda não há firewall: a máquina responde "ninguém aqui"). O ssh-audit traz algumas linhas `[fail]`, quase todas sobre curvas `nistp` e SHA-1. O Lynis termina com um índice de dois dígitos. Se o `nmap` disser que a máquina parece desligada, repita com `-Pn`; se continuar sem resposta, a máquina de fora não alcança a `vps`: use o host.

Perguntas para responder antes de seguir: quais linhas do `ss` aparecem no `nmap`, quais não, e por quê? No `ss` há uma porta 53 em `127.0.0.53`, do resolvedor de nomes do Ubuntu: ela é um bom primeiro caso.

## 2. SSH

1. Crie um usuário próprio com `sudo` e uma chave só deste laboratório, gerada na máquina de fora (`ssh-keygen -t ed25519 -f ~/.ssh/lab-11-2`). Não use a chave do seu GitHub: a oficina não tem credencial sua.
2. Ponha a chave pública em `~/.ssh/authorized_keys` do usuário e **entre com ela** numa segunda janela. Confira ali que `sudo whoami` responde `root`, antes de desligar qualquer coisa. Deixe essa janela aberta até o fim.
3. Crie `/etc/ssh/sshd_config.d/10-endurecer.conf`:

```
PasswordAuthentication no
KbdInteractiveAuthentication no
PermitRootLogin no
```

4. `sudo sshd -t && sudo systemctl restart ssh`, e confira o que vale: `sudo sshd -T | grep -Ei 'passwordauth|kbdinter|permitroot'`. **Esperado:** `no` nas três. Se alguma disser outra coisa, há um arquivo que vem antes do seu: `sudo grep -ri passwordauth /etc/ssh/sshd_config.d/`.
5. Prove de fora que a senha morreu: `ssh -o PubkeyAuthentication=no <usuario>@<ip>`. **Esperado:** `Permission denied (publickey).`, sem nem perguntar a senha.
6. Algoritmos: leia o que o ssh-audit marcou como `[fail]` e peça à própria ferramenta o conserto para o seu sistema:

```
ssh-audit --get-hardening-guide "Ubuntu 24.04 Server"
```

Rode os blocos como root na `vps` (`sudo -i`), lendo cada um, **até o reinício do SSH, e pare ali**. O último bloco, o que limita conexões com `iptables`, instala o `iptables-persistent`, e no Ubuntu 24.04 esse pacote **remove o ufw**, que é o próximo passo deste roteiro. É um bom exemplo de por que não se cola guia sem ler. Rode o ssh-audit de novo. **Esperado:** nenhuma linha `[fail]`; avisos podem ficar.

O guia gera novas chaves de identidade do servidor, então o seu cliente vai avisar que "REMOTE HOST IDENTIFICATION HAS CHANGED". Hoje você sabe o motivo: `ssh-keygen -R <ip>` e entre de novo. Num dia em que você não mexeu em nada, esse aviso se investiga. Se o `multipass shell` parar de entrar depois disso, o cliente do Multipass guarda a identidade antiga ou não fala os algoritmos que sobraram: use a sua chave, e anote a lição (endurecer quebra cliente antigo, e se descobre testando).

O `multipass shell` entra por SSH com o usuário `ubuntu`. Se você usar `AllowUsers`, inclua os dois usuários; se esquecer, volte ao snapshot.

## 3. Firewall, atualização e fail2ban

```
sudo ufw default deny incoming
sudo ufw default allow outgoing
sudo ufw allow OpenSSH          # antes do enable
sudo ufw enable
sudo ufw status verbose
```

**Esperado:** no `nmap -p-` de fora, a 22 `open` e o resto `filtered`. A varredura agora demora mais: cada porta é silêncio.

- Abra 80 e 443 só se for pôr algo lá. Porta liberada no firewall sem serviço aparece `closed` no `nmap`, não some.
- `systemctl status unattended-upgrades` e `cat /etc/apt/apt.conf.d/20auto-upgrades`: confira que está ligado. Veja em `50unattended-upgrades` de quais origens ele atualiza, e o que fica de fora.
- `ls /var/run/reboot-required`: se existir, há correção instalada que só vale depois de reiniciar.
- `sudo apt install -y fail2ban` e `sudo fail2ban-client status sshd`.

## 4. A porta que fura o firewall

Instale o Docker pelo repositório oficial (o kit traz `~/oficina/kit/lab-11-2/instalar-docker.sh`, para copiar à `vps` com `multipass transfer`). Depois, na `vps`:

```
sudo docker run -d --name banco -e POSTGRES_PASSWORD=so-deste-lab -p 5432:5432 postgres:17
sudo ufw status            # a 5432 não está liberada em lugar nenhum
sudo ss -tlnp | grep 5432  # em que endereço escuta?
```

**Esperado:** o `ss` mostra `docker-proxy` em `0.0.0.0:5432` e em `[::]:5432`. De fora, `nmap -p 5432 <ip>`: **open**. Guarde a saída. Se der `filtered`, o contêiner ainda não subiu (`sudo docker ps`) ou você está medindo de dentro de uma rede que filtra antes. Agora corrija:

```
sudo docker rm -f banco
sudo docker run -d --name banco -e POSTGRES_PASSWORD=so-deste-lab -p 127.0.0.1:5432:5432 postgres:17
```

De fora de novo: **filtered**. De dentro, o `ss` mostra `127.0.0.1:5432`, e o banco continua respondendo ali. Pergunta para pensar: se quem usa o banco é outro contêiner, por que publicar a porta?

## 5. Medir depois

Repita as quatro medições e monte a tabela: medida, antes, depois, o que mudou. Escolha três sugestões do Lynis que você **não** vai seguir e escreva por quê.

## 6. Limpar

`multipass delete vps --purge`, no host. Guarde só a pasta de evidências.
