# Comum aos scripts de laboratório. Quem usa: LAB=$(pasta do script); . "$LAB/../ferramentas/lab.sh"
KIT=$(CDPATH= cd -- "$LAB/.." && pwd)
EVID="$HOME/oficina/evidencias"
BIN="$HOME/.local/bin"
. "$KIT/ferramentas/versoes.env"
morrer() { echo "$1" >&2; exit "${2:-1}"; }
[ -f /etc/oficina-caixa ] || [ "${OFICINA_FORA_DA_CAIXA:-}" = 1 ] || morrer "Você está fora da caixa da oficina. Na pasta da sala: node oficina-kit/devcontainer/caixa.mjs entrar (ou, na VM: multipass shell oficina). Depois rode de novo."
mkdir -p "$EVID"
# precisa <programa>: instala na primeira vez, com a versão fixada do kit.
precisa() { [ -x "$BIN/$1" ] || node "$KIT/ferramentas/oficina.mjs" ferramentas "$1" || exit 1; }
# pasta_do_aluno <caminho>: confere, e define ALVO (caminho inteiro) e NOME.
pasta_do_aluno() {
  [ -n "${1:-}" ] && [ -d "$1" ] || morrer "Diga a pasta. Ex.: $0 ~/alvos/vulnerable-node" 2
  ALVO=$(CDPATH= cd -- "$1" && pwd); NOME=$(basename "$ALVO")
}
