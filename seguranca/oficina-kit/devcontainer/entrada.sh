#!/bin/bash
# Processo 1 da caixa em contêiner: liga o Docker de dentro e as passagens das portas "de localhost".
set -euo pipefail

# cgroup v2: para o Docker de dentro poder limitar memória e CPU, a raiz não pode ter processos.
if [ -f /sys/fs/cgroup/cgroup.controllers ]; then
  mkdir -p /sys/fs/cgroup/init
  xargs -rn1 < /sys/fs/cgroup/cgroup.procs > /sys/fs/cgroup/init/cgroup.procs 2>/dev/null || true
  sed -e 's/ / +/g' -e 's/^/+/' < /sys/fs/cgroup/cgroup.controllers > /sys/fs/cgroup/cgroup.subtree_control || true
fi

rm -f /var/run/docker.pid /run/containerd/containerd.pid

# Porta da caixa 1NNNN -> 127.0.0.1:NNNN. O compose publica 127.0.0.1:NNNN do host em 1NNNN daqui.
# É o que, na VM, o túnel (tunel.mjs) faz: serviço que só escuta em localhost abre em localhost no host.
for porta in ${OFICINA_PASSAGENS:-}; do
  socat "TCP-LISTEN:$((10000 + porta)),fork,reuseaddr" "TCP:127.0.0.1:$porta" 2>/dev/null &
done

exec dockerd
