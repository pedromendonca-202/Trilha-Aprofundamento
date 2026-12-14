#!/bin/bash
# Conferência da aula 0.2. Roda na caixa: bash ~/oficina/kit/verificar-0-2.sh
# Um OK ou FALHOU por item; a saída fica em ~/oficina/evidencias/verificar-0-2.txt.
set -u
KIT="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
. "$KIT/ferramentas/versoes.env"
EVIDENCIAS="$HOME/oficina/evidencias"
mkdir -p "$EVIDENCIAS"
# Tudo que a conferência imprime vai para a tela e para o arquivo de evidência.
if [ "${1:-}" != --sem-arquivo ]; then
  bash "${BASH_SOURCE[0]}" --sem-arquivo 2>&1 | tee "$EVIDENCIAS/verificar-0-2.txt"
  exit "${PIPESTATUS[0]}"
fi
sh "$KIT/ferramentas/ajustar.sh"

FALHAS=0
ok()     { echo "OK      $1"; }
falhou() { echo "FALHOU  $1"; [ $# -gt 1 ] && echo "        -> $2"; FALHAS=$((FALHAS + 1)); }
terminar() {
  echo
  if [ "$FALHAS" -eq 0 ]; then echo "0.2: passa. Todos os itens OK."; else echo "0.2: não passa. Itens com falha: $FALHAS."; fi
  echo "Saída guardada em $EVIDENCIAS/verificar-0-2.txt"
  [ "$FALHAS" -eq 0 ]
  exit
}

echo "Conferência da aula 0.2 em $(hostname), $(date '+%d/%m/%Y %H:%M')"
TIPO="$(cat /etc/oficina-caixa 2>/dev/null)"
if [ -z "$TIPO" ]; then
  falhou "esta máquina não é a caixa da oficina" "entre na caixa primeiro; isto não roda no seu computador"
  terminar
fi
[ "$TIPO" = conteiner ] && echo "Caixa em contêiner: o isolamento é mais fraco que o da VM (devcontainer/README.md)."
IP="${OFICINA_IP:-$(ip -4 route get 1.1.1.1 2>/dev/null | sed -n 's/.* src \([0-9.]*\).*/\1/p' | head -n 1)}"
echo "IP da caixa: ${IP:-desconhecido}"
echo

# 1. Rede interna
if [ "$(docker network inspect lab --format '{{.Internal}}' 2>/dev/null)" = true ]; then
  ok "rede lab existe e é interna"
else
  falhou "rede lab interna" "crie com: docker network create --internal lab (se ela existir sem --internal, apague antes)"
fi

# 2. O alvo só na rede interna
REDES="$(docker inspect -f '{{range $n, $r := .NetworkSettings.Networks}}{{$n}} {{end}}' juice-shop 2>/dev/null | xargs)"
if [ "$REDES" = lab ]; then ok "juice-shop ligado só à rede lab"
else falhou "juice-shop ligado só à rede lab" "redes encontradas: ${REDES:-nenhuma (o contêiner está de pé?)}"; fi

# 3. Porta 3000 só no IP da caixa, respondendo pela borda.
# 127.0.0.1:3000 é aceito: é onde o Balcão escuta, e só a própria caixa alcança.
ESCUTAS="$(ss -Htln 'sport = :3000' | awk '{print $4}' | sort -u | xargs)"
ABERTAS="$(echo "$ESCUTAS" | tr ' ' '\n' | grep -vxF -e "$IP:3000" -e '127.0.0.1:3000' -e '[::1]:3000' | xargs)"
# O Juice Shop leva de 10 a 60 segundos para responder depois de subir: insiste antes de reprovar.
for _ in $(seq 1 20); do
  CODIGO="$(curl -s -o /dev/null -m 10 -w '%{http_code}' "http://$IP:3000/")"
  [ "$CODIGO" = 502 ] || break
  sleep 3
done
if [ -n "$ABERTAS" ]; then falhou "porta 3000 só no IP da caixa" "também escuta em: $ABERTAS"
elif [ "$CODIGO" = 200 ]; then ok "porta 3000 só em $IP, respondendo 200 pela borda"
else falhou "Juice Shop em http://$IP:3000" "resposta: $CODIGO; escutas na 3000: ${ESCUTAS:-nenhuma}"; fi

# 4. Saída bloqueada, com controle
TESTE="fetch('https://example.com',{signal:AbortSignal.timeout(15000)}).then(r=>console.log('SAIU',r.status),e=>console.log('BLOQUEADO',e.cause?.code||e.name))"
CONTROLE="$(docker run --rm "$IMAGEM_NODE_SLIM" node -e "$TESTE" 2>/dev/null | tail -n 1)"
ALVO="$(docker exec juice-shop /nodejs/bin/node -e "$TESTE" 2>/dev/null | tail -n 1)"
if [ "$CONTROLE" != 'SAIU 200' ]; then falhou "saída do alvo bloqueada" "sem internet na caixa (controle: ${CONTROLE:-sem resposta}): o teste não prova nada"
else case "$ALVO" in
  BLOQUEADO*) ok "juice-shop sem saída ($ALVO); controle fora da lab saiu" ;;
  SAIU*) falhou "saída do alvo bloqueada" "o juice-shop alcançou a internet" ;;
  *) falhou "saída do alvo bloqueada" "não consegui rodar o teste dentro do juice-shop" ;;
esac; fi

# 5. Sem credenciais
if ! command -v gh >/dev/null || ! gh auth status >/dev/null 2>&1; then ok "GitHub CLI ausente ou sem login"
else falhou "GitHub CLI sem login" "rode: gh auth logout"; fi
CHAVES="$(grep -rlE 'PRIVATE KEY' "$HOME/.ssh" 2>/dev/null | xargs)"
[ -z "$CHAVES" ] && ok "~/.ssh sem chave privada" || falhou "~/.ssh sem chave privada" "$CHAVES"
NUVEM=""; for d in .aws .config/gcloud .azure; do [ -e "$HOME/$d" ] && NUVEM="$NUVEM ~/$d"; done
[ -z "$NUVEM" ] && ok "sem credencial de nuvem (~/.aws, gcloud, azure)" || falhou "sem credencial de nuvem" "existe:$NUVEM"
[ -z "${SSH_AUTH_SOCK:-}" ] && ok "sem agente SSH repassado" || falhou "sem agente SSH repassado" "SSH_AUTH_SOCK=$SSH_AUTH_SOCK"
AJUDANTE="$(git config --global --get credential.helper; git config --system --get credential.helper)"
[ -z "$AJUDANTE" ] && ok "git sem credential helper" || falhou "git sem credential helper" "$AJUDANTE"
VARS="$(env | cut -d= -f1 | grep -iE 'TOKEN|SECRET|API_KEY|PASSWORD' | xargs)"
[ -z "$VARS" ] && ok "nenhuma variável de ambiente suspeita" || falhou "nenhuma variável de ambiente suspeita" "$VARS"

# 6. Nenhum .env fora do que o laboratório cria
ENVS="$(find "$HOME" \( -name node_modules -o -path "$HOME/.claude" -o -path "$HOME/alvos" -o -path "$HOME/oficina/kit" -o -path "$HOME/oficina/teste" -o -path "$HOME/oficina/balcao" -o -path "$HOME/oficina/m3" \) -prune -o -type f -name '.env*' -print 2>/dev/null | xargs)"
[ -z "$ENVS" ] && ok "nenhum .env fora da pasta de teste e dos alvos" || falhou "nenhum .env fora da pasta de teste e dos alvos" "$ENVS"

# 7. Regras do agente
REGRAS="$(node "$KIT/conferir/agente-0-2.mjs" "$HOME/.claude/settings.json" 2>&1)"
[ $? -eq 0 ] && ok "regras do agente em ~/.claude/settings.json" || falhou "regras do agente em ~/.claude/settings.json" "$REGRAS"

# 8. Sandbox
if ! command -v bwrap >/dev/null || ! command -v socat >/dev/null; then falhou "bubblewrap e socat instalados" "sudo apt-get install -y bubblewrap socat"
elif ERRO="$(bwrap --ro-bind / / --dev /dev --proc /proc --unshare-user --unshare-net --unshare-pid true 2>&1)"; then ok "bubblewrap e socat instalados, e o bubblewrap consegue isolar"
else falhou "o bubblewrap consegue isolar" "$ERRO (perfil do AppArmor: bloco 9 do roteiro)"; fi

echo
if [ "$TIPO" = conteiner ]; then echo "Fica para conferir à mão: o Claude Code recusando o .env de teste e o curl (bloco 9)."
else echo "Fica para conferir à mão: 'Mounts: --' e o snapshot limpa (no seu computador: node oficina-kit/verificar-host-0-2.mjs), e o Claude Code recusando o .env de teste e o curl (bloco 9)."; fi
terminar
