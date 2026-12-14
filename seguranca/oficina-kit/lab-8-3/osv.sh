#!/bin/sh
# osv-scanner nos lockfiles de uma pasta. Uso: lab-8-3/osv.sh <pasta>
# Sai com 1 se há vulnerabilidade e com 128 se não achou pacote nenhum (procure o lockfile).
LAB=$(CDPATH= cd -- "$(dirname -- "$0")" && pwd); . "$LAB/../ferramentas/lab.sh"
pasta_do_aluno "${1:-}"; shift
precisa osv-scanner
"$BIN/osv-scanner" scan source -r "$@" "$ALVO" > "$EVID/osv-$NOME.txt" 2>&1
c=$?
cat "$EVID/osv-$NOME.txt"
[ "$c" = 128 ] && echo "Nenhum pacote lido: não é 'sem vulnerabilidade', é 'não olhei nada'. A pasta tem lockfile?"
echo "Saída guardada em $EVID/osv-$NOME.txt"
exit $c
