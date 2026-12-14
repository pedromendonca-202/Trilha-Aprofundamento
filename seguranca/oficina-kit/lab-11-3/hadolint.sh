#!/bin/sh
# hadolint num Dockerfile. Uso: lab-11-3/hadolint.sh <Dockerfile>
LAB=$(CDPATH= cd -- "$(dirname -- "$0")" && pwd); . "$LAB/../ferramentas/lab.sh"
[ -f "${1:-}" ] || morrer "Diga o Dockerfile. Ex.: $0 ~/oficina/loja-11-3/Dockerfile" 2
precisa hadolint
"$BIN/hadolint" --no-color "$@" > "$EVID/hadolint.txt"
c=$?
cat "$EVID/hadolint.txt"; [ -s "$EVID/hadolint.txt" ] || echo "hadolint: nenhum aviso. Ele olha boas práticas de escrita; um Dockerfile que roda como root pode passar limpo."
exit $c
