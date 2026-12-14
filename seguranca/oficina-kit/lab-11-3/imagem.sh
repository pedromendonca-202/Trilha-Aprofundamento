# Comum ao dive.sh e ao trivy.sh: grava a imagem num .tar e dá a eles o arquivo, não o docker.sock.
# Uma ferramenta de terceiro com o socket do Docker manda na máquina inteira (é o assunto da aula).
# O arquivo é um só e é regravado: imagem em .tar ocupa espaço.
salvar_imagem() {
  docker image inspect "$1" >/dev/null 2>&1 || morrer "Não achei a imagem $1 nesta caixa. Construa antes: lab-11-3/loja.sh antes"
  TAR="$HOME/.cache/oficina-imagem.tar"; mkdir -p "$HOME/.cache"
  ID=$(docker image inspect -f '{{.Id}}' "$1")
  [ -f "$TAR" ] && [ "$(cat "$TAR.id" 2>/dev/null)" = "$ID" ] && return 0
  echo "Gravando $1 em $TAR..." >&2
  docker save "$1" -o "$TAR" || exit 1
  echo "$ID" > "$TAR.id"
}
