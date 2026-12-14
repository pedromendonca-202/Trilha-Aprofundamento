#!/bin/sh
# Auditoria de um domínio só com consulta pública de DNS (aula 11.5). Uso:
#   lab-11-5/auditar.sh <domínio seu>                         nomes pelo crt.sh
#   lab-11-5/auditar.sh <domínio> --nomes <arquivo>           nomes do painel de DNS, um por linha
#   lab-11-5/auditar.sh confeitaria.test                      a zona do kit (./oficina subir dns)
# Não abre os destinos por HTTP nem pergunta se um nome está livre: reivindicar um pendurado não se testa.
LAB=$(CDPATH= cd -- "$(dirname -- "$0")" && pwd); . "$LAB/../ferramentas/lab.sh"
exec node "$LAB/auditar.mjs" "$@"
