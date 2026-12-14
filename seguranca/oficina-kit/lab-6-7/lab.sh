#!/bin/sh
# O laboratório da aula 6.7. Uso, na caixa:
#   lab-6-7/lab.sh subir                              copia o app para ~/oficina/fechado (na primeira vez) e sobe o resto
#   lab-6-7/lab.sh banco <fora|normal>                desliga ou liga o banco
#   lab-6-7/lab.sh moderador <fora|lento|estranho|normal>   muda o comportamento do moderador
#   lab-6-7/lab.sh saldo                              pontos e vales de cada aluno
#   lab-6-7/lab.sh sql [arquivo]                      abre o banco, ou roda um arquivo .sql
#   lab-6-7/lab.sh de-novo                            devolve os dados do começo; o seu código fica
#   lab-6-7/lab.sh parar | apagar                     para, ou apaga o banco; o seu código fica
LAB=$(CDPATH= cd -- "$(dirname -- "$0")" && pwd); . "$LAB/../ferramentas/lab.sh"
P="$HOME/oficina/fechado"
dc() { docker compose -f "$LAB/compose.yaml" "$@"; }
sql() { docker exec -i fechado-banco psql -X -U postgres -v ON_ERROR_STOP=1 "$@"; }
no_ar() {
  dc up -d --wait --wait-timeout 120 || morrer "Não subiu. A causa está nas linhas acima."
  i=0; until curl -s -o /dev/null -f http://127.0.0.1:4671/alunos; do i=$((i + 1)); [ $i -lt 60 ] || morrer "A API do banco não respondeu: docker logs fechado-api"; sleep 1; done
}
case "${1:-}" in
  subir)
    [ -d "$P" ] || cp -r "$LAB/modelo" "$P"
    [ -d "$P/node_modules" ] || (cd "$P" && npm ci --no-audit --no-fund --loglevel error) || exit 1
    no_ar
    echo "Pronto. Em outro terminal da caixa: node --watch ~/oficina/fechado/app.mjs" ;;
  banco)
    case "${2:-}" in
      fora) docker stop -t 2 fechado-banco >/dev/null && echo "Banco desligado." ;;
      normal) no_ar >/dev/null 2>&1 && echo "Banco ligado." ;;
      *) morrer "Use: lab-6-7/lab.sh banco fora (ou normal)" 2 ;;
    esac ;;
  moderador)
    case "${2:-}" in fora | lento | estranho | normal) ;; *) morrer "Use: lab-6-7/lab.sh moderador fora (ou lento, estranho, normal)" 2 ;; esac
    curl -sf -d "$2" http://127.0.0.1:4672/modo >/dev/null || morrer "O moderador não está de pé: lab-6-7/lab.sh subir"
    echo "Moderador: $2" ;;
  saldo) echo "select nome, pontos, (select count(*) from vales where aluno = nome) as vales from alunos order by 1" | sql ;;
  sql)
    if [ -n "${2:-}" ]; then [ -f "$2" ] || morrer "Não achei o arquivo $2" 2; { cat "$2"; echo; echo "notify pgrst, 'reload schema';"; } | sql   # a API relê as funções novas
    else docker exec -it fechado-banco psql -X -U postgres; fi ;;
  de-novo) dc down -v >/dev/null 2>&1; no_ar; echo "Dados do começo de volta. As funções que você criou no banco saíram: rode o seu .sql outra vez." ;;
  parar) dc down ;;
  apagar) dc down -v ;;
  *) sed -n '2,9s/^# \{0,1\}//p' "$0"; exit 2 ;;
esac
