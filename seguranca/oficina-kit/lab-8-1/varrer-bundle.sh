#!/bin/sh
# Baixa o JavaScript que o site entrega ao navegador e procura formato de chave. Imprime achado redigido.
# Uso: lab-8-1/varrer-bundle.sh <endereço> [--email <conta> --senha <senha>] [--cookie "<nome=valor>"]
# O endereço é o site da aula (http://localhost:3002) ou o SEU app publicado. Nunca o de outra pessoa.
LAB=$(CDPATH= cd -- "$(dirname -- "$0")" && pwd); . "$LAB/../ferramentas/lab.sh"
exec node "$LAB/varrer-bundle.mjs" "$@"
