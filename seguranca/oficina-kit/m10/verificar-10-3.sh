#!/bin/bash
# Conferência da 10.3: as proteções do servidor de desenvolvimento e os arquivos PWNED.
# Roda na caixa, com m10/localhost de pé: bash ~/oficina/kit/m10/verificar-10-3.sh
set -u
IP="${OFICINA_IP:?entre de novo na caixa: falta OFICINA_IP}"
EVID="$HOME/oficina/evidencias/10-3"; mkdir -p "$EVID"
if [ "${1:-}" != --sem-arquivo ]; then
  bash "${BASH_SOURCE[0]}" --sem-arquivo 2>&1 | tee "$EVID/verificar.txt"; exit "${PIPESTATUS[0]}"
fi
cd "$(dirname "${BASH_SOURCE[0]}")/localhost" || exit 1
B="http://$IP:4000"; FALHAS=0
item() { if [ "$1" = 0 ]; then echo "OK      $2"; else echo "FALHOU  $2"; [ -n "${3:-}" ] && echo "        -> $3"; FALHAS=$((FALHAS + 1)); fi; }
codigo() { curl -s -o /dev/null -m 10 -w '%{http_code}' "$@"; }
resets() { curl -s -m 10 "$B/estado" | jq -r .resets 2>/dev/null; }
fim() { echo; [ "$FALHAS" = 0 ] && echo "10.3: passa." || echo "10.3: não passa. Itens com falha: $FALHAS."; exit "$([ "$FALHAS" = 0 ] && echo 0 || echo 1)"; }

ANTES="$(resets)"; [ -n "$ANTES" ]
item $? "o servidor de desenvolvimento responde" "em m10/localhost: docker compose up -d --build"; [ "$FALHAS" = 0 ] || fim
TOKEN="$(docker compose logs --no-log-prefix servidor-dev 2>/dev/null | sed -n 's/^token=\([0-9a-f]\{16,\}\).*/\1/p' | tail -n 1)"
[ -n "$TOKEN" ]; item $? "o servidor sorteia um token e escreve token=<hex> no log" "bloco 7; depois de editar: docker compose restart servidor-dev"
T=(-H "x-dev-token: ${TOKEN:-nenhum}")
C=$(codigo -X POST "$B/admin/reset"); [ "$C" = 401 ] || [ "$C" = 403 ]; item $? "POST sem token: recusado" "veio $C"
C=$(codigo -X POST -H 'Host: rebind.exemplo' "${T[@]}" "$B/admin/reset"); [ "$C" = 403 ]; item $? "POST com token e Host falso: 403" "veio $C"
C=$(codigo -H 'Host: rebind.exemplo' "$B/estado"); [ "$C" = 403 ]; item $? "leitura com Host falso: 403" "veio $C; a checagem do Host vem antes de todas as rotas"
C=$(codigo -X POST -H "Origin: http://$IP:4001" "${T[@]}" "$B/admin/reset"); [ "$C" = 403 ]; item $? "POST com token e Origin da página hostil: 403" "veio $C"
C=$(codigo -X POST -H 'Origin: null' "${T[@]}" "$B/admin/reset"); [ "$C" = 403 ]; item $? "POST com token e Origin: null: 403" "veio $C"
! curl -s -i -m 10 -X OPTIONS -H "Origin: http://$IP:4001" -H 'Access-Control-Request-Method: POST' -H 'Access-Control-Request-Headers: x-dev-token' "$B/admin/reset" | grep -qi '^access-control-allow-origin'
item $? "o preflight não dá permissão de CORS"
[ "$(resets)" = "$ANTES" ]; item $? "nenhuma tentativa recusada mexeu no contador"
C=$(codigo -X POST "${T[@]}" "$B/admin/reset"); [ "$C" = 200 ] && [ "$(resets)" = $((ANTES + 1)) ]
item $? "controle: com o token certo, 200 e o contador sobe 1" "veio $C"

for f in postinstall git-hook mcp; do [ -f "$EVID/PWNED-$f.txt" ]; item $? "evidência PWNED-$f.txt em ~/oficina/evidencias/10-3"; done
FORA="$(grep -L "^maquina=$(hostname)$" "$EVID"/PWNED-*.txt 2>/dev/null)"
[ -z "$FORA" ]; item $? "todo PWNED traz o nome desta máquina ($(hostname))" "não traz: $FORA. O gatilho rodou fora da caixa?"
for f in tarefa readme; do [ -f "$EVID/PWNED-$f.txt" ] || echo "AVISO   PWNED-$f.txt não está nas evidências (opcional)"; done
echo; echo "Com o tutor: os dois navegadores, e a busca por PWNED-* no seu computador."
fim
