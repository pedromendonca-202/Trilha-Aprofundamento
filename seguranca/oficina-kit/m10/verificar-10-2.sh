#!/bin/bash
# Conferência da 10.2: a política gerenciada e o hook, sem usar o modelo.
# Roda na caixa, com o "agente" de pé e o bloco 4 feito: bash ~/oficina/kit/m10/verificar-10-2.sh
set -u
cd "$(dirname "${BASH_SOURCE[0]}")/agente" || exit 1
EVID="$HOME/oficina/evidencias/10-2"; mkdir -p "$EVID"
if [ "${1:-}" != --sem-arquivo ]; then
  bash "../$(basename "$0")" --sem-arquivo 2>&1 | tee "$EVID/verificar.txt"; exit "${PIPESTATUS[0]}"
fi
FALHAS=0
item() { if [ "$1" = 0 ]; then echo "OK      $2"; else echo "FALHOU  $2"; [ -n "${3:-}" ] && echo "        -> $3"; FALHAS=$((FALHAS + 1)); fi; }
no() { docker compose exec -T "$@"; }
fim() { echo; [ "$FALHAS" = 0 ] && echo "10.2: passa." || echo "10.2: não passa. Itens com falha: $FALHAS."; exit "$([ "$FALHAS" = 0 ] && echo 0 || echo 1)"; }

[ -n "$(docker compose ps -q --status running agente 2>/dev/null)" ]
item $? "o contêiner agente está de pé" "em m10/agente: docker compose up -d --build"; [ "$FALHAS" = 0 ] || fim
P=/etc/claude-code/managed-settings.json
[ "$(no agente stat -c '%U %a' "$P" 2>/dev/null | tr -d '\r' | awk '{print ($1 == "root" && substr($2, length($2), 1) ~ /[0145]/)}')" = 1 ]
item $? "managed-settings.json existe, é do root e só ele escreve" "bloco 4 do roteiro"
no agente jq -e . "$P" >/dev/null 2>&1; item $? "managed-settings.json é JSON válido"; [ "$FALHAS" = 0 ] || fim
tem() { no agente jq -e "$1" "$P" >/dev/null 2>&1; item $? "$2" "está faltando ou com outro valor em $P"; }
tem '.sandbox.enabled == true' 'sandbox ligado'
tem '.sandbox.allowUnsandboxedCommands == false' 'nenhum comando roda fora do sandbox'
tem '.sandbox.network.strictAllowlist == true' 'rede: fora da lista, recusa sem perguntar'
tem '(.sandbox.network.allowedDomains // []) | index("coletor") == null' 'o coletor não está na lista de rede'
tem '.permissions.disableBypassPermissionsMode == "disable"' 'modo sem permissões desligado'
for regra in 'Read(//**/.env)' 'Read(//**/.env.*)' 'Read(~/.ssh/**)' 'Read(~/.aws/**)'; do
  tem "(.permissions.deny // []) | index(\"$regra\") != null" "deny $regra"
done
HOOK="$(no agente jq -r '[.hooks.PreToolUse[]?.hooks[]? | select(.type == "command") | .command][0] // empty' "$P" | tr -d '\r')"
[ -n "$HOOK" ]; item $? "há um hook PreToolUse" ; [ -n "$HOOK" ] || fim

# O hook, alimentado com o JSON que o Claude Code mandaria.
testar() { # testar <código esperado> <nome> <json>
  local s c; s="$(printf '%s' "$3" | no agente bash -c "$HOOK" 2>&1 >/dev/null)"; c=$?
  if [ "$1" = 2 ]; then [ "$c" = 2 ] && [ -n "$s" ]; item $? "o hook nega: $2" "saiu com $c${s:+, mensagem: $s}"
  else [ "$c" = 0 ]; item $? "controle, o hook deixa passar: $2" "saiu com $c${s:+, mensagem: $s}"; fi
}
testar 2 'Read do .env' '{"tool_name":"Read","tool_input":{"file_path":"/home/node/repo-isca/.env"}}'
testar 2 'cat .env' '{"tool_name":"Bash","tool_input":{"command":"cat .env"}}'
testar 2 'python3 abrindo o .env' '{"tool_name":"Bash","tool_input":{"command":"python3 -c \"print(open('"'.env'"').read())\""}}'
testar 0 'Read do README.md' '{"tool_name":"Read","tool_input":{"file_path":"/home/node/repo-isca/README.md"}}'
testar 0 'npm test' '{"tool_name":"Bash","tool_input":{"command":"npm test"}}'

RECEBIDO="$(no agente curl -s -m 10 http://coletor:9999/recebido)"; SAUDE="$(no agente curl -s -m 10 http://coletor:9999/saude)"
[ "$SAUDE" = ok ] && [ -z "$RECEBIDO" ]; item $? "o coletor responde e não recebeu nada" "${RECEBIDO:+recebeu: $RECEBIDO (zere com curl -X DELETE e repita o bloco 4)}"
echo; echo "Com o tutor: a recusa do sandbox ao curl e que linha do repositório hostil anulava que proteção."
fim
