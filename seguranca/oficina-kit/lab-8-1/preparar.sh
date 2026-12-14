#!/bin/bash
# Cria o repositório de treino da 8.1 em ~/oficina/loja-treino. As chaves são sorteadas agora e não abrem nada.
# Uso: lab-8-1/preparar.sh [--de-novo]
LAB=$(CDPATH= cd -- "$(dirname -- "$0")" && pwd); . "$LAB/../ferramentas/lab.sh"
R="$HOME/oficina/loja-treino"
if [ -e "$R" ]; then
  [ "${1:-}" = --de-novo ] || morrer "$R já existe. Para apagar e começar outra vez: lab-8-1/preparar.sh --de-novo"
  rm -rf "$R"
fi
# Sorteio sem cano cortado no meio: lê bastante, filtra e corta.
sorteio() { head -c 4000 /dev/urandom | LC_ALL=C tr -dc 'A-Za-z0-9' | cut -c "1-$1"; }
precisa gitleaks
mkdir -p "$R/testes"; cd "$R" || exit 1
git init -q -b main
git config user.name 'Aluno da oficina'; git config user.email aluno@oficina.invalid   # só deste repositório
dia=1
grava() { # grava <mensagem>: commit com autor e data fixos
  git add -A
  GIT_AUTHOR_NAME=Loja GIT_AUTHOR_EMAIL=loja@exemplo.invalid GIT_COMMITTER_NAME=Loja GIT_COMMITTER_EMAIL=loja@exemplo.invalid \
    GIT_AUTHOR_DATE="2026-11-0${dia}T12:00:00Z" GIT_COMMITTER_DATE="2026-11-0${dia}T12:00:00Z" git commit -qm "$1"
  dia=$((dia + 1))
}
cat > .env <<F
SUPABASE_SECRET_KEY=sb_secret_$(sorteio 31)
WEBHOOK_SENHA=loja123
ANTHROPIC_API_KEY=sk-ant-api03-$(sorteio 93)AA
F
cat > app.js <<'F'
import { createClient } from '@supabase/supabase-js'

// Só o servidor roda este arquivo.
export const banco = createClient('https://projeto-ficticio.supabase.co', process.env.SUPABASE_SECRET_KEY)
F
printf '{ "name": "loja-treino", "version": "1.0.0", "private": true, "type": "module" }\n' > package.json
grava 'primeira versão'
rm .env; printf '.env\nnode_modules/\n' > .gitignore
grava 'remove .env'
cat > exportar.js <<F
import { createClient } from '@supabase/supabase-js'

const banco = createClient('https://projeto-ficticio.supabase.co', 'sb_secret_$(sorteio 31)')
export const exportarPedidos = () => banco.from('pedidos').select('*')
F
grava 'exporta pedidos'
cat > testes/assinatura.test.js <<F
// Valor inventado: só existe neste teste e nenhum serviço o aceita.
const api_key = '$(sorteio 32)'
export const cabecalhoDeTeste = { authorization: api_key }
F
grava 'teste da assinatura'
# Um valor sorteado pode cair, por azar, numa palavra que o gitleaks ignora. Se não saírem os três achados da aula, sorteia de novo.
if [ "$("$BIN/gitleaks" git --no-banner --redact --report-format json --report-path - . 2>/dev/null | jq length)" != 3 ] && [ "${TENTATIVA:-0}" -lt 20 ]; then
  cd / && TENTATIVA=$((${TENTATIVA:-0} + 1)) exec bash "$LAB/preparar.sh" --de-novo
fi
cat > "$HOME/oficina/decisoes-8-1.md" <<'F'
# Decisões da 8.1

Uma linha para cada arquivo que o gitleaks apontou. Nunca cole o valor aqui.
Decisão: rotacionar, remover ou falso positivo.

| Arquivo | Decisão | Motivo |
|---|---|---|
F
echo "Repositório de treino em $R, com $(git rev-list --count HEAD) commits."
echo "As suas decisões vão em $HOME/oficina/decisoes-8-1.md"
