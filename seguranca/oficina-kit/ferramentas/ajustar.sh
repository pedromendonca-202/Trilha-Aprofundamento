#!/bin/sh
# Devolve o bit de execução dos comandos do kit. Cópia feita a partir do Windows chega sem ele.
# Pode rodar quantas vezes quiser; o verificar-0-2.sh já chama.
KIT=$(CDPATH= cd -- "$(dirname -- "$0")/.." && pwd)
cd "$KIT" || exit 1
chmod +x oficina kit balcao 2>/dev/null
find . -name node_modules -prune -o -name '*.sh' -type f -exec chmod +x {} +
