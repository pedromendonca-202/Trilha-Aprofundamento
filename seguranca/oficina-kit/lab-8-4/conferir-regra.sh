#!/bin/sh
# Roda a SUA regra contra os arquivos de lab-8-4/testes e diz se ela disparou onde devia.
# Uso: lab-8-4/conferir-regra.sh regra.yml      (ou: ./oficina conferir 8.4 regra.yml)
LAB=$(CDPATH= cd -- "$(dirname -- "$0")" && pwd); . "$LAB/../ferramentas/lab.sh"
[ -f "${1:-}" ] || morrer "Diga o arquivo da regra. Ex.: $0 regra.yml" 2
exec node "$KIT/ferramentas/oficina.mjs" conferir 8.4 "$(readlink -f -- "$1")"
