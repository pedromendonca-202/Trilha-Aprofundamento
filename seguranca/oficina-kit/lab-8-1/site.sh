#!/bin/sh
# O site da 8.1. Uso, na caixa:
#   lab-8-1/site.sh subir      copia o código para ~/oficina/site-8-1 (na primeira vez), monta e sobe
#   lab-8-1/site.sh refazer    monta de novo depois de você editar
#   lab-8-1/site.sh parar
LAB=$(CDPATH= cd -- "$(dirname -- "$0")" && pwd); . "$LAB/../ferramentas/lab.sh"
export SITE_PASTA="$HOME/oficina/site-8-1" OFICINA_UID="$(id -u)" OFICINA_GID="$(id -g)"
dc() { docker compose -f "$LAB/compose.yaml" "$@"; }
sorteio() { head -c 4000 /dev/urandom | LC_ALL=C tr -dc 'A-Za-z0-9' | cut -c 1-31; }
case "${1:-}" in
  subir)
    if [ ! -d "$SITE_PASTA" ]; then
      cp -r "$LAB/site" "$SITE_PASTA"
      { echo "# Chaves sorteadas para este laboratório. Não abrem nada fora dele."
        echo "NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY=sb_publishable_$(sorteio)"
        echo "NEXT_PUBLIC_SUPABASE_SECRET_KEY=sb_secret_$(sorteio)"; } > "$SITE_PASTA/.env"
    fi ;;
  refazer) [ -d "$SITE_PASTA" ] || morrer "Suba primeiro: lab-8-1/site.sh subir" ;;
  parar) dc down; exit ;;
  *) morrer "Uso: lab-8-1/site.sh subir|refazer|parar" 2 ;;
esac
dc up -d --force-recreate --wait --wait-timeout 60 || { dc logs --tail 20; morrer "O site não subiu. A causa está nas linhas acima; em geral é um erro de digitação no arquivo que você editou."; }
echo "Site em http://localhost:3002 (só dentro da caixa). Código em $SITE_PASTA"
