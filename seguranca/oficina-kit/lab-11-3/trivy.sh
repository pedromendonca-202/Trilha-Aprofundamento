#!/bin/sh
# Trivy numa imagem: vulnerabilidade, segredo e configuração. Uso: lab-11-3/trivy.sh <imagem> [opções do trivy]
# Ex.: lab-11-3/trivy.sh loja:depois --severity CRITICAL --ignore-unfixed --exit-code 1
# Para o Dockerfile: lab-11-3/trivy.sh config <pasta>
LAB=$(CDPATH= cd -- "$(dirname -- "$0")" && pwd); . "$LAB/../ferramentas/lab.sh"; . "$LAB/imagem.sh"
[ -n "${1:-}" ] || morrer "Diga a imagem. Ex.: $0 loja:antes" 2
precisa trivy
if [ "$1" = config ]; then shift; exec "$BIN/trivy" config --disable-telemetry --skip-version-check "$@"; fi
IMG=$1; salvar_imagem "$IMG"; shift
NOME=$(echo "$IMG" | tr '/:' '--')
# O Trivy esconde o valor do segredo que acha; a saída pode ir para a evidência.
"$BIN/trivy" image --input "$TAR" --scanners vuln,secret,misconfig --disable-telemetry --skip-version-check "$@" > "$EVID/trivy-$NOME.txt"
c=$?
cat "$EVID/trivy-$NOME.txt"; echo "Saída guardada em $EVID/trivy-$NOME.txt (código $c)"
exit $c
