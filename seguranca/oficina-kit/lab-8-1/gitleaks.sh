#!/bin/sh
# gitleaks em todo o histórico de um repositório, com o valor escondido (REDACTED).
# Uso: lab-8-1/gitleaks.sh <pasta do repositório> [opções do gitleaks]
# Sai com 1 quando acha algo: não é defeito. Se a pasta tiver .gitleaks.toml, ele vale.
LAB=$(CDPATH= cd -- "$(dirname -- "$0")" && pwd); . "$LAB/../ferramentas/lab.sh"
pasta_do_aluno "${1:-}"; shift
git -C "$ALVO" rev-parse --git-dir >/dev/null 2>&1 || morrer "$ALVO não é um repositório git."
precisa gitleaks
cd "$ALVO" || exit 1
"$BIN/gitleaks" git --no-banner --redact -v --report-path "$EVID/gitleaks-$NOME.json" "$@" .
c=$?
echo "Relatório em $EVID/gitleaks-$NOME.json"
exit $c
