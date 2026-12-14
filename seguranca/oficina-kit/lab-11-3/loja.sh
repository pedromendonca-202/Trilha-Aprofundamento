#!/bin/sh
# A imagem da 11.3. Uso, na caixa:
#   lab-11-3/loja.sh preparar   copia a loja para ~/oficina/loja-11-3 e sorteia os segredos (falsos)
#   lab-11-3/loja.sh antes      constrói loja:antes, com o Dockerfile como veio
#   lab-11-3/loja.sh depois     constrói loja:depois, com o SEU Dockerfile; o token entra por --secret
#   lab-11-3/loja.sh apagar     apaga as duas imagens e a lista de falhas que o Trivy baixou (cerca de 2 GB)
LAB=$(CDPATH= cd -- "$(dirname -- "$0")" && pwd); . "$LAB/../ferramentas/lab.sh"
R="$HOME/oficina/loja-11-3"; TOKEN="$HOME/oficina/token-11-3.txt"
sorteio() { head -c 4000 /dev/urandom | LC_ALL=C tr -dc 'A-Za-z0-9' | cut -c "1-$1"; }
case "${1:-}" in
  preparar)
    [ ! -e "$R" ] || morrer "$R já existe. Para começar outra vez, apague a pasta antes: rm -rf $R"
    cp -r "$LAB/loja" "$R"
    printf 'GITHUB_TOKEN=ghp_%s\nWEBHOOK_SENHA=loja-%s\n' "$(sorteio 36)" "$(sorteio 6)" > "$R/.env"
    printf 'npm_%s' "$(sorteio 36)" > "$TOKEN"
    echo "Loja em $R, com um .env de mentira. O token do build está em $TOKEN, fora da pasta do projeto." ;;
  antes|depois)
    [ -d "$R" ] || morrer "Prepare primeiro: lab-11-3/loja.sh preparar"
    cd "$R" || exit 1
    if [ "$1" = antes ]; then docker build --build-arg "NPM_TOKEN=$(cat "$TOKEN")" -t loja:antes . || exit 1
    else docker build --secret "id=token_registro,src=$TOKEN" -t loja:depois . || exit 1; fi
    echo; docker images loja ;;
  apagar) docker rmi loja:antes loja:depois 2>/dev/null; rm -f "$HOME/.cache/oficina-imagem.tar" "$HOME/.cache/oficina-imagem.tar.id"; rm -rf "$HOME/.cache/trivy"; echo "Imagens e lista de falhas do Trivy apagadas." ;;
  *) morrer "Uso: lab-11-3/loja.sh preparar|antes|depois|apagar" 2 ;;
esac
