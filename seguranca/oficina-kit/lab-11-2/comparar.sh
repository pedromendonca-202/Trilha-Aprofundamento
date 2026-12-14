#!/bin/sh
# Compara as medições "antes" e "depois" da 11.2. Uso: lab-11-2/comparar.sh   (ou: ./oficina conferir 11.2)
LAB=$(CDPATH= cd -- "$(dirname -- "$0")" && pwd); . "$LAB/../ferramentas/lab.sh"
exec node "$KIT/ferramentas/oficina.mjs" conferir 11.2
