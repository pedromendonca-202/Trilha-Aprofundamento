#!/bin/bash
# Instala o Docker na "vps" da 11.2 pelo repositório oficial, na mesma versão da caixa. Só para Ubuntu 24.04.
# Na vps: sudo bash instalar-docker.sh
# A versão importa: até a 27, um vizinho de rede conseguia alcançar porta publicada em 127.0.0.1.
set -euo pipefail
[ "$(id -u)" = 0 ] || { echo "Rode com sudo: sudo bash instalar-docker.sh" >&2; exit 1; }
[ -f /etc/oficina-caixa ] && { echo "Esta é a caixa da oficina, que já tem Docker. Rode na vps." >&2; exit 1; }
DOCKER_CE='5:29.10.2-1~ubuntu.24.04~noble'
CONTAINERD='2.4.3-1~ubuntu.24.04~noble'
CHAVE_DOCKER_SHA256='1500c1f56fa9e26b9b8f42452a553675796ade0807cdce11975eb98170b3a570'
export DEBIAN_FRONTEND=noninteractive
apt-get update -q
apt-get install -yq --no-install-recommends ca-certificates curl
install -m 0755 -d /etc/apt/keyrings
curl -fsSL --retry 5 --retry-all-errors -o /etc/apt/keyrings/docker.asc https://download.docker.com/linux/ubuntu/gpg
echo "$CHAVE_DOCKER_SHA256  /etc/apt/keyrings/docker.asc" | sha256sum -c --quiet -
chmod a+r /etc/apt/keyrings/docker.asc
echo "deb [arch=$(dpkg --print-architecture) signed-by=/etc/apt/keyrings/docker.asc] https://download.docker.com/linux/ubuntu noble stable" > /etc/apt/sources.list.d/docker.list
apt-get update -q
apt-get install -yq --no-install-recommends "docker-ce=$DOCKER_CE" "docker-ce-cli=$DOCKER_CE" "containerd.io=$CONTAINERD"
docker --version
