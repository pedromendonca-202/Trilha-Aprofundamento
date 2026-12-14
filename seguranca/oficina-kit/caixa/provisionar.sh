#!/bin/bash
# Instala o núcleo da oficina numa Ubuntu 24.04, com tudo em versão fixada.
# Quem chama: o cloud-init.yaml (VM) e o devcontainer/Dockerfile (contêiner).
# Uso: provisionar.sh vm|conteiner      (como root)
# Não instala gh, vercel, AWS CLI nem nada que guarde credencial.
set -euo pipefail

TIPO="${1:?uso: provisionar.sh vm|conteiner}"
USUARIO=ubuntu
CASA="/home/$USUARIO"

DOCKER_CE='5:29.10.2-1~ubuntu.24.04~noble'
CONTAINERD='2.4.3-1~ubuntu.24.04~noble'
BUILDX='0.39.1-1~ubuntu.24.04~noble'
COMPOSE='5.8.1-1~ubuntu.24.04~noble'
CHAVE_DOCKER_SHA256='1500c1f56fa9e26b9b8f42452a553675796ade0807cdce11975eb98170b3a570'
NODE='24.24.0'
SUPABASE='3.6.0'
CLAUDE='2.1.346'
PNPM='11.29.0'
PNPM_SHA256='2910b640d6504f682a11b4b3bca9668ff812d41dd7a23cd1596944c44214db71'
SSH_AUDIT='3.9.0'
SSH_AUDIT_SHA256='3dad48d4678e0de31f6332cc7674f9d7dd1805f86babf3796f41c2fd879cb812'
RESTIC='0.20.0'

case "$(dpkg --print-architecture)" in
  amd64)
    ARQ=amd64; NODE_ARQ=x64; CLAUDE_ARQ=linux-x64
    NODE_SHA256='e18f625c59096773a08eabc889e41a9b44a265478ca3ad36441b66f8216dde17'
    SUPABASE_SHA256='05c518c3256577bac8f01f3962151816990daad4bad5d376ebeb031a49730336'
    CLAUDE_SHA256='b76dfbed1b73751a5485bb8d44ea15325854909ac82010a77143b6210c220d06'
    RESTIC_SHA256='0ccd9fa7885074a24603b051e01bf9bd8b5e45d6a1791e9d9887e9e9372107f7' ;;
  arm64)
    ARQ=arm64; NODE_ARQ=arm64; CLAUDE_ARQ=linux-arm64
    NODE_SHA256='1d72b6c0f94bed300f455af7a57c373b1b899cf6768c51176b336a200db5de31'
    SUPABASE_SHA256='d99e8e0fc3e2c6e499221ba279a0199dd5aa61b61795e124e2d523a64851b534'
    CLAUDE_SHA256='da5e5a2b886c5d1322ceaeb7f187007f7fb43bed5420e570d8de7f136d2f9efb'
    RESTIC_SHA256='1188daded239bccb5952a01d2ad33e77a0d3dc34f9d9fc1e7fdda618d44938ef' ;;
  *) echo "Arquitetura sem suporte: $(uname -m)" >&2; exit 1 ;;
esac

etapa() { echo; echo "== oficina: $*"; }
TMP="$(mktemp -d)"
trap 'rm -rf "$TMP"' EXIT

# baixar <url> <destino> <sha256>
baixar() {
  curl -fsSL --retry 5 --retry-delay 3 --retry-all-errors -o "$2" "$1"
  echo "$3  $2" | sha256sum -c --quiet - || { echo "O arquivo baixado não bate com o hash esperado: $1" >&2; exit 1; }
}

etapa "pacotes do Ubuntu"
export DEBIAN_FRONTEND=noninteractive
apt-get update -q
apt-get install -yq --no-install-recommends \
  ca-certificates curl git jq unzip xz-utils python3 python3-venv \
  bubblewrap socat iproute2 iputils-ping dnsutils nano less procps sudo \
  nmap make bzip2 postgresql-client

etapa "Docker Engine $DOCKER_CE"
install -m 0755 -d /etc/apt/keyrings
baixar https://download.docker.com/linux/ubuntu/gpg /etc/apt/keyrings/docker.asc "$CHAVE_DOCKER_SHA256"
chmod a+r /etc/apt/keyrings/docker.asc
echo "deb [arch=$ARQ signed-by=/etc/apt/keyrings/docker.asc] https://download.docker.com/linux/ubuntu noble stable" \
  > /etc/apt/sources.list.d/docker.list
mkdir -p /etc/docker
# Log dos contêineres com teto, para o disco não encher com a trilha.
echo '{ "log-driver": "local", "log-opts": { "max-size": "10m", "max-file": "3" } }' > /etc/docker/daemon.json
apt-get update -q
apt-get install -yq --no-install-recommends iptables \
  "docker-ce=$DOCKER_CE" "docker-ce-cli=$DOCKER_CE" "containerd.io=$CONTAINERD" \
  "docker-buildx-plugin=$BUILDX" "docker-compose-plugin=$COMPOSE"
apt-mark hold docker-ce docker-ce-cli containerd.io docker-buildx-plugin docker-compose-plugin >/dev/null
usermod -aG docker "$USUARIO"

etapa "Node.js $NODE"
baixar "https://nodejs.org/dist/v$NODE/node-v$NODE-linux-$NODE_ARQ.tar.xz" "$TMP/node.tar.xz" "$NODE_SHA256"
tar -xJf "$TMP/node.tar.xz" -C /usr/local --strip-components=1 --no-same-owner \
  --exclude='*/CHANGELOG.md' --exclude='*/README.md' --exclude='*/LICENSE'

# npm 11 vem com o Node; o pnpm é o da aula 8.3.
etapa "pnpm $PNPM"
baixar "https://registry.npmjs.org/pnpm/-/pnpm-$PNPM.tgz" "$TMP/pnpm.tgz" "$PNPM_SHA256"
npm install -g --ignore-scripts --no-audit --no-fund --no-update-notifier "$TMP/pnpm.tgz" >/dev/null

etapa "ssh-audit $SSH_AUDIT e restic $RESTIC"
baixar "https://files.pythonhosted.org/packages/24/79/ce022332cf59f0eb2e1b8ff6cdab3f80502449fdf3c053f05191a5a87326/ssh_audit-$SSH_AUDIT-py3-none-any.whl" \
  "$TMP/ssh_audit.whl" "$SSH_AUDIT_SHA256"
rm -rf /opt/ssh-audit && unzip -q "$TMP/ssh_audit.whl" -d /opt/ssh-audit
printf '#!/bin/sh\nPYTHONPATH=/opt/ssh-audit exec python3 -m ssh_audit "$@"\n' > /usr/local/bin/ssh-audit
baixar "https://github.com/restic/restic/releases/download/v$RESTIC/restic_${RESTIC}_linux_$ARQ.bz2" "$TMP/restic.bz2" "$RESTIC_SHA256"
bunzip2 -c "$TMP/restic.bz2" > /usr/local/bin/restic
chmod 755 /usr/local/bin/ssh-audit /usr/local/bin/restic

etapa "Supabase CLI $SUPABASE"
baixar "https://github.com/supabase/cli/releases/download/v$SUPABASE/supabase_${SUPABASE}_linux_$ARQ.deb" \
  "$TMP/supabase.deb" "$SUPABASE_SHA256"
dpkg -i "$TMP/supabase.deb"

# O mesmo que o instalador oficial faz (baixar o binário do endereço oficial, conferir o hash e
# rodar "install"), com a versão e o hash fixados aqui em vez de lidos na hora.
etapa "Claude Code $CLAUDE"
baixar "https://downloads.claude.ai/claude-code-releases/$CLAUDE/$CLAUDE_ARQ/claude" "$TMP/claude" "$CLAUDE_SHA256"
chmod 755 "$TMP" "$TMP/claude"
(cd "$CASA" && sudo -u "$USUARIO" -H env PATH="$CASA/.local/bin:/usr/local/bin:/usr/bin:/bin" "$TMP/claude" install "$CLAUDE")

# O Ubuntu 24.04 restringe user namespaces sem privilégio, e o sandbox do Claude Code depende deles.
# Perfil da documentação ("Add an AppArmor profile for bubblewrap").
if [ "$TIPO" = vm ] && [ -d /etc/apparmor.d ]; then
  etapa "perfil do AppArmor para o bubblewrap"
  cat > /etc/apparmor.d/bwrap <<'PERFIL'
abi <abi/4.0>,
include <tunables/global>

profile bwrap /usr/bin/bwrap flags=(unconfined) {
  userns,
  include if exists <local/bwrap>
}
PERFIL
  apparmor_parser -r /etc/apparmor.d/bwrap
fi

etapa "pastas e ambiente"
install -d -o "$USUARIO" -g "$USUARIO" "$CASA/oficina" "$CASA/oficina/evidencias" "$CASA/oficina/modelos" "$CASA/alvos"
# Marca a máquina como caixa: os comandos do kit se recusam a rodar fora dela.
echo "$TIPO" > /etc/oficina-caixa
cat > /etc/profile.d/oficina.sh <<'PERFIL'
# Endereço em que os alvos da oficina publicam porta: só o IP desta caixa, nunca 0.0.0.0.
OFICINA_IP="$(ip -4 route get 1.1.1.1 2>/dev/null | sed -n 's/.* src \([0-9.]*\).*/\1/p' | head -n 1)"
[ -n "$OFICINA_IP" ] && export OFICINA_IP
case ":$PATH:" in *":$HOME/.local/bin:"*) ;; *) PATH="$HOME/.local/bin:$PATH" ;; esac
export PATH
PERFIL

rm -rf /var/lib/apt/lists/*
etapa "pronto"
