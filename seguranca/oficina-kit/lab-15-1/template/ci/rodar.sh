#!/usr/bin/env bash
# O pipeline deste projeto. Preencha cada etapa com o comando e o modo: bloqueia ou avisa. Uso: ./ci/rodar.sh
cd "$(dirname "$0")/.." || exit 1
reprovou=0; resumo=""
etapa() {                          # etapa <bloqueia|avisa> <nome> <comando...>
  local modo=$1 nome=$2 ini=$SECONDS codigo r; shift 2
  echo; echo "== $nome"
  "$@"; codigo=$?                  # roda o comando e guarda o número com que ele terminou
  if [ "$codigo" -eq 0 ]; then r="passou"
  elif [ "$modo" = bloqueia ]; then r="BARROU (saiu com $codigo)"; reprovou=1
  else r="aviso (saiu com $codigo)"; fi
  resumo+="$nome: $r, $((SECONDS - ini)) s"$'\n'
}
falta() { echo "esta etapa ainda não tem comando"; return 1; }

etapa bloqueia segredos     falta
etapa bloqueia regras       falta
etapa bloqueia dependencias falta
etapa bloqueia workflows    falta
etapa bloqueia imagem       falta
etapa bloqueia cabecalhos   falta
etapa bloqueia rotas        falta

echo; echo "== resumo"; echo -n "$resumo"; echo "tempo total: $SECONDS s"
exit $reprovou
