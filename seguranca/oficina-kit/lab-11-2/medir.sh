#!/bin/sh
# Mede a "vps" de fora e, com uma conta nela, de dentro. Guarda tudo em ~/oficina/evidencias/11-2-<rotulo>/.
# Uso: lab-11-2/medir.sh <ip> <rotulo>                       só de fora: nmap e ssh-audit
#      VPS_SSH=usuario@ip lab-11-2/medir.sh <ip> <rotulo>    também de dentro: ss, ufw, sshd -T e Lynis
# A chave é ~/.ssh/lab-11-2 (ou a de VPS_CHAVE). Rótulos que o comparar.sh usa: antes e depois.
LAB=$(CDPATH= cd -- "$(dirname -- "$0")" && pwd); . "$LAB/../ferramentas/lab.sh"
IP=${1:-}; ROTULO=${2:-}
[ -n "$ROTULO" ] || morrer "Uso: lab-11-2/medir.sh <ip> <rotulo>     Ex.: medir.sh 10.1.2.3 antes" 2
echo "$ROTULO" | grep -qE '^[a-z0-9-]+$' || morrer "Rótulo só com letras minúsculas, números e hífen." 2
# Só endereço privado (RFC 1918): varrer a porta dos outros sem autorização é o que a aula 1.4 proíbe.
echo "$IP" | grep -qE '^(10(\.[0-9]{1,3}){3}|192\.168(\.[0-9]{1,3}){2}|172\.(1[6-9]|2[0-9]|3[01])(\.[0-9]{1,3}){2})$' ||
  morrer "$IP não é um endereço privado. Este script só mede a sua VM de laboratório." 2
[ "$IP" != "${OFICINA_IP:-}" ] || morrer "Esse é o IP da própria caixa. Meça a vps: de dentro, o nmap não passa pelo firewall e mente." 2
D="$EVID/11-2-$ROTULO"; mkdir -p "$D"
echo "nmap em todas as portas (com firewall, demora alguns minutos)..."
nmap -Pn -p- -T4 -oN "$D/nmap.txt" "$IP" >/dev/null; grep -E '^[0-9]+/|^Not shown|^All ' "$D/nmap.txt"
echo "ssh-audit..."
ssh-audit -n "$IP" > "$D/ssh-audit.txt" 2>&1; echo "  linhas [fail]: $(grep -c '\[fail\]' "$D/ssh-audit.txt")"
if [ -n "${VPS_SSH:-}" ]; then
  CHAVE=${VPS_CHAVE:-$HOME/.ssh/lab-11-2}
  [ -f "$CHAVE" ] || morrer "Não achei a chave $CHAVE (passo 2 do roteiro)."
  dentro() { ssh -i "$CHAVE" -o IdentitiesOnly=yes -o StrictHostKeyChecking=accept-new -o ConnectTimeout=10 "$VPS_SSH" "sudo -n sh -c '$1'"; }
  dentro true || morrer "Não entrei em $VPS_SSH com sudo sem senha. Rode estas medidas à mão dentro da vps."
  dentro 'ss -tulpn' > "$D/ss.txt"
  dentro 'ufw status verbose' > "$D/ufw.txt" 2>&1
  dentro 'sshd -T' | grep -Ei '^(passwordauthentication|kbdinteractiveauthentication|permitrootlogin) ' > "$D/sshd.txt"; cat "$D/sshd.txt"
  echo "Lynis (um ou dois minutos)..."
  dentro 'command -v lynis >/dev/null && lynis audit system --quick --no-colors' > "$D/lynis.txt" 2>&1
  grep -i 'hardening index' "$D/lynis.txt" || echo "  sem índice: instale o lynis na vps"
else
  echo "Sem VPS_SSH: medi só de fora. O sshd -T e o índice do Lynis, rode dentro da vps e guarde em $D/sshd.txt e $D/lynis.txt"
fi
echo "Guardado em $D"
