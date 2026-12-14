# Laboratório da 11.2: roteiro

Duas horas, com calma. Duas máquinas: a **`vps`**, que é o alvo e vai ser endurecida, e a **de fora**, de onde saem o `nmap` e o ssh-audit. A de fora é a caixa da oficina, que já tem os dois. Nunca meça de dentro da própria `vps`: o `nmap` contra si mesmo não passa pelo firewall e mente.

A `vps` é um servidor descartável que o kit cria dentro da caixa, com o endereço `10.77.0.10`. Ela nasce como muito provedor entrega: senha aceita no SSH, root liberado, nenhum firewall. Por baixo é um contêiner, mas tem systemd, SSH, firewall e um Docker próprio, e para este roteiro se comporta como a máquina alugada. (Quem usa o Multipass pode criar uma segunda VM no lugar; a troca dos comandos está em `lab-11-2/LEIA.md`.)

Para começar, no computador, na pasta da sala:

```
node oficina-kit/devcontainer/caixa.mjs subir
node oficina-kit/devcontainer/caixa.mjs entrar
```

Use **dois terminais**, os dois dentro da caixa, em `~/oficina/kit`. No roteiro, "na caixa" é o primeiro; "na `vps`" é o segundo, depois de `lab-11-2/vps.sh entrar`. O `entrar` faz o papel do console que o provedor dá no painel: não passa pelo SSH, e por isso abre mesmo que você se tranque do lado de fora.

## 1. Subir e medir antes

Na caixa:

```
cd ~/oficina/kit
lab-11-2/vps.sh subir        # na primeira vez, um ou dois minutos
```

**Esperado:** `vps no ar em 10.77.0.10`. Se algo der muito errado em qualquer passo: `lab-11-2/vps.sh de-novo` joga a máquina fora e devolve a crua.

No outro terminal, na `vps`:

```
lab-11-2/vps.sh entrar       # a partir daqui, este terminal está na vps
sudo apt update && sudo apt install -y lynis
sudo lynis audit system --quick | tail -40     # anote o "Hardening index"
sudo ss -tulpn
```

Na caixa:

```
nmap -Pn -p- 10.77.0.10
ssh-audit 10.77.0.10
```

**Esperado:** a 22 `open` e todas as outras `closed` (ainda não há firewall: a máquina responde "ninguém aqui"). O ssh-audit traz algumas linhas `[fail]`, quase todas sobre curvas `nistp` e SHA-1. O Lynis termina com um índice de dois dígitos, por volta de 64.

Perguntas para responder antes de seguir: quais linhas do `ss` aparecem no `nmap`, quais não, e por quê? No `ss` há uma porta 53 em `127.0.0.53`, do resolvedor de nomes do Ubuntu: ela é um bom primeiro caso. (As linhas em `127.0.0.11` são do DNS do Docker.)

## 2. SSH

1. Na caixa, gere uma chave só deste laboratório e veja a metade pública. Não use a chave do seu GitHub: a oficina não tem credencial sua.

   ```
   mkdir -p ~/.ssh && ssh-keygen -t ed25519 -N '' -f ~/.ssh/lab-11-2
   cat ~/.ssh/lab-11-2.pub
   ```

2. Na `vps`, crie o usuário `ana`, com `sudo` e essa chave. Na terceira linha, troque o texto entre aspas pela linha que o `cat` mostrou:

   ```
   sudo adduser --disabled-password --gecos '' ana
   sudo install -d -m 700 -o ana -g ana /home/ana/.ssh
   echo 'COLE AQUI A LINHA ssh-ed25519' | sudo tee /home/ana/.ssh/authorized_keys
   echo 'ana ALL=(ALL) NOPASSWD:ALL' | sudo tee /etc/sudoers.d/91-ana
   ```

3. Na caixa, **entre com ela** antes de desligar qualquer coisa: `ssh -i ~/.ssh/lab-11-2 ana@10.77.0.10`. Na primeira vez, responda `yes`. Ali, `sudo whoami` tem de responder `root`. Saia com `exit`. *Se pedir senha:* a chave não foi colada inteira.
4. Com a entrada funcionando, guarde a medição de antes. O `medir.sh` repete o que você fez à mão e grava em `~/oficina/evidencias/11-2-antes/`:

   ```
   VPS_SSH=ana@10.77.0.10 lab-11-2/medir.sh 10.77.0.10 antes
   ```

5. Na `vps`, crie o arquivo com `sudo nano /etc/ssh/sshd_config.d/10-endurecer.conf`:

   ```
   PasswordAuthentication no
   KbdInteractiveAuthentication no
   PermitRootLogin no
   ```

6. `sudo sshd -t && sudo systemctl restart ssh`, e confira o que vale: `sudo sshd -T | grep -Ei 'passwordauth|kbdinter|permitroot'`. **Esperado:** `no` nas três. Há outro arquivo na pasta, o `50-provedor.conf`, que diz `yes`; o seu ganha porque o nome vem antes, e no SSH vale o primeiro. Se alguma disser outra coisa, confira o nome do seu: `sudo grep -ri passwordauth /etc/ssh/sshd_config.d/`.
7. Prove, da caixa, que a senha morreu: `ssh -o PubkeyAuthentication=no ana@10.77.0.10`. **Esperado:** `Permission denied (publickey).`, sem nem perguntar a senha.
8. Algoritmos: peça à própria ferramenta o conserto para o seu sistema, na caixa, e abra o que ela escreveu:

   ```
   ssh-audit --get-hardening-guide "Ubuntu 24.04 Server" > ~/oficina/guia.sh
   nano ~/oficina/guia.sh
   ```

   Leia cada bloco. **Apague tudo depois da linha `service ssh restart`.** O último bloco, o que limita conexões com `iptables`, instala o `iptables-persistent`, e no Ubuntu 24.04 esse pacote **remove o ufw**, que é o próximo passo deste roteiro. É um bom exemplo de por que não se cola guia sem ler. Salve, leve e rode:

   ```
   lab-11-2/vps.sh levar ~/oficina/guia.sh      # na caixa
   sudo bash guia.sh                            # na vps
   ```

   Rode `ssh-audit 10.77.0.10` de novo, na caixa. **Esperado:** nenhuma linha `[fail]`; avisos podem ficar.

O guia gera novas chaves de identidade do servidor, então o seu cliente vai avisar que "REMOTE HOST IDENTIFICATION HAS CHANGED". Hoje você sabe o motivo: `ssh-keygen -R 10.77.0.10` e entre de novo com a chave. Num dia em que você não mexeu em nada, esse aviso se investiga.

## 3. Firewall, atualização e fail2ban

Na `vps`:

```
sudo ufw default deny incoming
sudo ufw default allow outgoing
sudo ufw allow OpenSSH          # antes do enable
sudo ufw enable                 # se perguntar, responda y
sudo ufw status verbose
```

**Esperado:** na caixa, `nmap -Pn -p 22,80,5432 10.77.0.10` mostra a 22 `open` e as outras `filtered`. A varredura de todas as portas agora demora uns dois minutos: cada porta é silêncio. Sem o `-Pn`, o `nmap` diria que a máquina está desligada.

- Abra 80 e 443 só se for pôr algo lá. Porta liberada no firewall sem serviço aparece `closed` no `nmap`, não some.
- `systemctl status unattended-upgrades` e `cat /etc/apt/apt.conf.d/20auto-upgrades`: confira que está ligado. Veja em `50unattended-upgrades` de quais origens ele atualiza, e o que fica de fora.
- `ls /var/run/reboot-required`: se existir, há correção instalada que só vale depois de reiniciar. Aqui ele não aparece; numa máquina alugada, confira toda semana.
- `sudo apt install -y fail2ban` e, uns segundos depois, `sudo fail2ban-client status sshd`.

## 4. A porta que fura o firewall

Instale o Docker na `vps` pelo repositório oficial, com o script do kit:

```
lab-11-2/vps.sh levar lab-11-2/instalar-docker.sh     # na caixa
sudo bash instalar-docker.sh                          # na vps
```

Depois, na `vps`:

```
sudo docker run -d --name banco -e POSTGRES_PASSWORD=so-deste-lab -p 5432:5432 postgres:17.12-alpine3.25
sudo ufw status            # a 5432 não está liberada em lugar nenhum
sudo ss -tlnp | grep 5432  # em que endereço escuta?
```

**Esperado:** o `ss` mostra `docker-proxy` em `0.0.0.0:5432` e em `[::]:5432`. Da caixa, `nmap -Pn -p 5432 10.77.0.10`: **open**. Guarde a prova, que o conferidor procura (dois minutos):

```
lab-11-2/medir.sh 10.77.0.10 furo
```

Se der `filtered`, o contêiner ainda não subiu: `sudo docker ps`, na `vps`. Agora corrija:

```
sudo docker rm -f banco
sudo docker run -d --name banco -e POSTGRES_PASSWORD=so-deste-lab -p 127.0.0.1:5432:5432 postgres:17.12-alpine3.25
```

Da caixa de novo: **filtered**. Na `vps`, o `ss` mostra `127.0.0.1:5432`, e o banco continua respondendo ali. Pergunta para pensar: se quem usa o banco é outro contêiner, por que publicar a porta?

## 5. Medir depois

```
VPS_SSH=ana@10.77.0.10 lab-11-2/medir.sh 10.77.0.10 depois
./oficina conferir 11.2
```

**Esperado:** o índice do Lynis sobe alguns pontos (na nossa medição, de 64 para 68) e a conferência termina em `11.2: passa`. Monte a tabela: medida, antes, depois, o que mudou. Escolha três sugestões do Lynis que você **não** vai seguir e escreva por quê.

## 6. Limpar

`lab-11-2/vps.sh apagar`, na caixa. As medições ficam em `~/oficina/evidencias/`.
