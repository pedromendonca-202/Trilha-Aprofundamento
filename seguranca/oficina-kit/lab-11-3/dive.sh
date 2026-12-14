#!/bin/sh
# dive: as camadas de uma imagem, uma a uma. Uso: lab-11-3/dive.sh <imagem>     Ex.: loja:antes
# Teclas: setas mudam de camada, Tab vai para a árvore de arquivos, Ctrl+U esconde o que não mudou, Ctrl+C sai.
LAB=$(CDPATH= cd -- "$(dirname -- "$0")" && pwd); . "$LAB/../ferramentas/lab.sh"; . "$LAB/imagem.sh"
[ -n "${1:-}" ] || morrer "Diga a imagem. Ex.: $0 loja:antes" 2
precisa dive; salvar_imagem "$1"; shift
exec "$BIN/dive" "docker-archive://$TAR" "$@"
