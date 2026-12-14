#!/bin/sh
# A lojinha das aulas 13.1, 13.3 e 14.2. Uso, na caixa:
#   lojinha/lojinha.sh subir           copia o código para ~/oficina/lojinha (na primeira vez) e sobe
#   lojinha/lojinha.sh refazer         sobe de novo depois de você editar o código
#   lojinha/lojinha.sh sql [arquivo]   abre o banco como dono, ou roda um arquivo .sql
#   lojinha/lojinha.sh sql-app         abre o banco com a conta do app (app_rw)
#   lojinha/lojinha.sh logs [borda]    o que o app escreveu, ou o proxy na frente dele
#   lojinha/lojinha.sh atacar <senhas|varredura|negados|exportar>     13.1
#   lojinha/lojinha.sh cofre           sobe o cofre dos backups                          13.3
#   lojinha/lojinha.sh desastre <plantar|apagar>                                         13.3
#   lojinha/lojinha.sh banco-novo      sobe um Postgres vazio, para a volta              13.3
#   lojinha/lojinha.sh sql-novo [arquivo]   o mesmo que sql, no banco novo               13.3
#   lojinha/lojinha.sh titular         cria uma cliente de teste espalhada pelo sistema  14.2
#   lojinha/lojinha.sh excluir <id>    roda o seu app/excluir.mjs                        14.2
#   lojinha/lojinha.sh parar           para, guardando os dados
#   lojinha/lojinha.sh de-novo         apaga o banco e recomeça com os dados do começo; o seu código fica
#   lojinha/lojinha.sh apagar          apaga banco, cofre e imagens; o seu código fica
LAB=$(CDPATH= cd -- "$(dirname -- "$0")" && pwd); . "$LAB/../ferramentas/lab.sh"
export LOJINHA_PASTA="$HOME/oficina/lojinha"
dc() { docker compose -f "$LAB/compose.yaml" "$@"; }
preparar() { [ -d "$LOJINHA_PASTA" ] || cp -r "$LAB/modelo" "$LOJINHA_PASTA"; }
precisa_de_pe() { [ -n "$(docker ps -q -f name='^lojinha-banco$')" ] || morrer "A lojinha não está de pé. Suba com: lojinha/lojinha.sh subir"; }
no_ar() {
  dc up -d --build --wait --wait-timeout 120 "$@" banco app borda || { docker logs --tail 15 lojinha-app 2>&1; morrer "Não subiu. A causa está nas linhas acima; depois de editar o código, em geral é erro de digitação."; }
}
sql() { docker exec -i lojinha-banco psql -X -U postgres -d loja -v ON_ERROR_STOP=1 "$@"; }
TTY=-i; [ -t 0 ] && TTY=-it
case "${1:-}" in
  subir) preparar; no_ar
    echo "Lojinha em http://localhost:3003 (só dentro da caixa). Código e SQL em $LOJINHA_PASTA
Contas: ana@flordesal.test e beto@flordesal.test (loja 1), carla@paonosso.test e davi@paonosso.test (loja 2). Senha de todas: senha-do-lab" ;;
  refazer) precisa_de_pe; no_ar --force-recreate --no-deps; echo "Lojinha no ar com o seu código." ;;
  sql) precisa_de_pe
    if [ -n "${2:-}" ]; then [ -f "$2" ] || morrer "Não achei o arquivo $2" 2; sql < "$2"; else docker exec $TTY lojinha-banco psql -X -U postgres -d loja; fi ;;
  sql-novo) [ -n "$(docker ps -q -f name='^lojinha-banco-novo$')" ] || morrer "O banco novo não está de pé: lojinha/lojinha.sh banco-novo"
    if [ -n "${2:-}" ]; then [ -f "$2" ] || morrer "Não achei o arquivo $2" 2; docker exec -i lojinha-banco-novo psql -X -q -U postgres -d loja -v ON_ERROR_STOP=1 < "$2"; else docker exec $TTY lojinha-banco-novo psql -X -U postgres -d loja; fi ;;
  sql-app) precisa_de_pe; docker exec $TTY -e PGPASSWORD=so-deste-lab lojinha-banco psql -X -h lojinha-banco -U app_rw -d loja ;;
  logs) docker logs "lojinha-${2:-app}" 2>&1 ;;
  atacar) precisa_de_pe; shift; exec node "$LAB/atacar.mjs" "$@" ;;
  cofre | desastre | banco-novo) precisa_de_pe; . "$LAB/volta.sh"; "$(echo "$1" | tr - _)" "${2:-}" ;;
  titular) precisa_de_pe; exec node "$LAB/titular.mjs" ;;
  excluir) precisa_de_pe; [ -n "${2:-}" ] || morrer "Diga o ID da cliente: lojinha/lojinha.sh excluir <id>" 2
    [ -f "$LOJINHA_PASTA/app/excluir.mjs" ] || morrer "Falta o arquivo $LOJINHA_PASTA/app/excluir.mjs"
    exec docker exec lojinha-app node /app/codigo/excluir.mjs "$2" ;;
  parar) preparar; dc --profile volta rm -sfv banco-novo >/dev/null 2>&1; dc --profile cofre --profile volta down ;;
  de-novo) preparar; dc --profile cofre --profile volta down -v; rm -f "$HOME/.cache/oficina-13-3.txt"; no_ar; echo "Banco recomeçado. O seu código em $LOJINHA_PASTA não mudou; para voltar o original, apague a pasta e suba de novo." ;;
  apagar) preparar; dc --profile cofre --profile volta down -v --rmi local; rm -f "$HOME/.cache/oficina-13-3.txt" ;;
  *) sed -n '2,19s/^# \{0,1\}//p' "$0"; exit 2 ;;
esac
