#!/bin/sh
# Semgrep numa pasta. Uso: lab-8-4/semgrep.sh <pasta> [regra.yml ou p/conjunto]...
# Sem regra, usa p/owasp-top-ten e p/javascript, que o Semgrep baixa do registro dele na hora. Nada do seu código
# é enviado (métricas desligadas). Sai com 0 mesmo com achado: para barrar num pipeline, falta o --error.
LAB=$(CDPATH= cd -- "$(dirname -- "$0")" && pwd); . "$LAB/../ferramentas/lab.sh"
pasta_do_aluno "${1:-}"; shift
precisa semgrep
[ $# -gt 0 ] || set -- p/owasp-top-ten p/javascript
CONF=""; VOL=""; N=0
for c in "$@"; do
  case "$c" in
    p/*|r/*) CONF="$CONF --config $c" ;;
    *) [ -f "$c" ] || morrer "Não achei a regra $c" 2
       N=$((N + 1)); ABS=$(readlink -f -- "$c"); VOL="$VOL -v $ABS:/regras/$N.yml:ro"; CONF="$CONF --config /regras/$N.yml" ;;
  esac
done
# Sem aspas em $VOL e $CONF de propósito: são listas de opções, e os caminhos da caixa não têm espaço.
# --no-git-ignore fica de fora: node_modules e .next não interessam.
docker run --rm --cap-drop ALL --security-opt no-new-privileges --user "$(id -u):$(id -g)" -e HOME=/tmp \
  -e SEMGREP_ENABLE_VERSION_CHECK=0 -v "$ALVO:/src:ro" -v "$EVID:/saida" $VOL -w /src "$IMAGEM_SEMGREP" \
  semgrep scan --metrics=off $CONF --json-output="/saida/semgrep-$NOME.json" --text-output="/saida/semgrep-$NOME.txt" .
c=$?
[ -f "$EVID/semgrep-$NOME.json" ] && echo "$(jq '.results | length' "$EVID/semgrep-$NOME.json") achados. Texto e JSON em $EVID/semgrep-$NOME.{txt,json}"
exit $c
