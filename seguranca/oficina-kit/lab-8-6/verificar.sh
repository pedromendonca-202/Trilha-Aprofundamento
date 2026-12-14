#!/bin/sh
# Confere os workflows corrigidos. Uso: lab-8-6/verificar.sh <pasta>      (ou: ./oficina conferir 8.6 <pasta>)
LAB=$(CDPATH= cd -- "$(dirname -- "$0")" && pwd); . "$LAB/../ferramentas/lab.sh"
pasta_do_aluno "${1:-}"
exec node "$KIT/ferramentas/oficina.mjs" conferir 8.6 "$ALVO"
