#!/bin/sh
# Registro npm local da 8.3.
#   ./subir.sh            sobe o registro e publica cores-utilitarias 1.0.0
#   ./subir.sh publicar   publica a 1.0.1 agora (passo do cooldown)
#   ./subir.sh parar      para e apaga o registro
LAB=$(CDPATH= cd -- "$(dirname -- "$0")" && pwd); . "$LAB/../ferramentas/lab.sh"
REG=http://127.0.0.1:4873/
publicar() {
  if npm view "cores-utilitarias@$1" version --registry "$REG" 2>/dev/null | grep -q .; then echo "cores-utilitarias $1 já estava publicada."; return; fi
  T=$(mktemp -d); cp -r "$LAB/pacote/." "$T"; trap 'rm -rf "$T"' EXIT
  cd "$T" || exit 1
  [ "$1" = 1.0.0 ] || npm version "$1" --no-git-tag-version >/dev/null
  # O npm exige um token qualquer para publicar; este registro não confere nenhum.
  printf 'registry=%s\n//127.0.0.1:4873/:_authToken=lab-sem-valor\n' "$REG" > .npmrc
  npm publish --ignore-scripts --no-provenance >/dev/null 2>"$T/erro" || { cat "$T/erro" >&2; exit 1; }
  echo "Publicada no registro local: cores-utilitarias $1"
}
case "${1:-subir}" in
  subir)
    docker compose -f "$LAB/compose.yaml" up -d --wait || exit 1
    publicar 1.0.0
    echo "Registro em $REG (só nesta caixa). Agora: cd $LAB/app && npm install" ;;
  publicar) publicar 1.0.1 ;;
  parar) docker compose -f "$LAB/compose.yaml" down -v ;;
  *) morrer "Uso: ./subir.sh [publicar|parar]" 2 ;;
esac
