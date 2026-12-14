#!/bin/sh
# zizmor (SAST de GitHub Actions) nos workflows de uma pasta, sem internet e sem token.
# Uso: lab-8-6/zizmor.sh <pasta> [opções do zizmor, ex.: --min-severity high]
# Sai com 11 a 14 conforme a severidade mais alta que achou, e com 0 quando não acha nada.
LAB=$(CDPATH= cd -- "$(dirname -- "$0")" && pwd); . "$LAB/../ferramentas/lab.sh"
pasta_do_aluno "${1:-}"; shift
[ -d "$ALVO/.github/workflows" ] || morrer "$ALVO não tem .github/workflows: não há o que analisar (e isso não é 'sem achados')." 3
precisa zizmor
# --strict-collection: workflow que ele não consegue ler vira erro, e não silêncio.
"$BIN/zizmor" --offline --strict-collection --color never "$@" "$ALVO" > "$EVID/zizmor-$NOME.txt" 2>&1
c=$?
cat "$EVID/zizmor-$NOME.txt"
echo "Saída guardada em $EVID/zizmor-$NOME.txt"
exit $c
