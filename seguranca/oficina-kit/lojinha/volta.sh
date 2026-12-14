# Parte da 13.3 do lojinha.sh: o cofre, o desastre e o banco novo.
V="$HOME/oficina/13-3"; ESTADO="$HOME/.cache/oficina-13-3.txt"
sorteio() { head -c 4000 /dev/urandom | LC_ALL=C tr -dc 'A-Za-z0-9' | cut -c "1-$1"; }
cofre() {
  mkdir -p "$V"
  if [ ! -f "$V/.env" ]; then
    SENHA=$(sorteio 24)
    dc --profile cofre run --rm --entrypoint htpasswd cofre -cBb /data/.htpasswd copiador "$SENHA" >/dev/null 2>&1 || morrer "Não consegui criar o usuário do cofre. O Docker está com internet?"
    printf 'RESTIC_REPOSITORY=rest:http://copiador:%s@127.0.0.1:3005/copiador/\n' "$SENHA" > "$V/.env"; chmod 600 "$V/.env"
  fi
  dc --profile cofre up -d cofre 2>&1 | tail -n 1
  echo "Cofre no ar, só de acréscimo. O endereço, com o usuário do backup, está em $V/.env
A senha que cifra as cópias é você quem cria, em $V/senha-restic.txt"
}
desastre() {
  case "$1" in
    plantar)
      [ ! -f "$ESTADO" ] || morrer "O plantio já foi feito. Para recomeçar: lojinha/lojinha.sh de-novo (apaga o cofre também) e rm -rf $V"
      [ -f "$V/backup.sh" ] || morrer "Antes, o cofre e a sua cópia 1: $V/backup.sh"
      mkdir -p "$HOME/.cache"
      sql -At -c "select 'clientes='||(select count(*) from clientes)||' usuarios='||(select count(*) from usuarios)||' mensagens='||(select count(*) from mensagens)||' pedidos='||(select count(*) from pedidos)" > "$ESTADO.tmp" || exit 1
      sql -q < "$LAB/plantio.sql" && mv "$ESTADO.tmp" "$ESTADO" && echo "Pronto." ;;
    apagar) [ -f "$ESTADO" ] || morrer "Primeiro: lojinha/lojinha.sh desastre plantar"
      sql -q -c "drop table mensagens, clientes cascade" -c "create table leia_me (texto text)" -c "insert into leia_me values ('Os seus dados estão com a gente. Escreva para combinar o resgate.')"
      echo "Feito. Cronômetro ligado: $(date +%H:%M:%S)" ;;
    *) morrer "Uso: lojinha/lojinha.sh desastre plantar|apagar" 2 ;;
  esac
}
banco_novo() {
  dc --profile volta rm -sfv banco-novo >/dev/null 2>&1
  dc --profile volta up -d --wait banco-novo >/dev/null 2>&1 || morrer "O banco novo não subiu: docker logs lojinha-banco-novo"
  echo "Postgres vazio no ar. Para falar com ele: lojinha/lojinha.sh sql-novo [arquivo]"
}
