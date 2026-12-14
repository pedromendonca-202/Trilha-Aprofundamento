#!/bin/sh
# Confere o que a 8.3 pede no projeto app/. Uso: lab-8-3/verificar.sh   (o mesmo que ./oficina conferir 8.3)
LAB=$(CDPATH= cd -- "$(dirname -- "$0")" && pwd); . "$LAB/../ferramentas/lab.sh"
exec node "$KIT/ferramentas/oficina.mjs" conferir 8.3
