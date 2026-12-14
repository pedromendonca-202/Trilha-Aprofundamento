#!/bin/bash
# Cria o ramo falhas-15-1 no template, com seis commits a partir do main. Uso: lab-15-1/falhas.sh
# O segredo plantado é sorteado agora e não abre nada. Ler este arquivo antes da hora estraga o exercício.
LAB=$(CDPATH= cd -- "$(dirname -- "$0")" && pwd); . "$LAB/../ferramentas/lab.sh"
R="$HOME/oficina/template-15-1"; RAMO=falhas-15-1
[ -d "$R/.git" ] || morrer "Prepare primeiro: lab-15-1/preparar.sh"
cd "$R" || exit 1
[ -z "$(git status --porcelain)" ] || morrer "Há mudança sem commit no template. Grave antes: cd $R && git add -A && git commit -m \"pipeline\""
T=$(mktemp -d); trap 'cd /; git -C "$R" worktree remove --force "$T/w" 2>/dev/null; rm -rf "$T"' EXIT
git branch -D "$RAMO" >/dev/null 2>&1
git worktree add -q -b "$RAMO" "$T/w" main || exit 1
cd "$T/w" || exit 1
grava() { git add -A && git commit -qm "$1" || morrer "Não consegui criar o commit \"$1\""; }
sorteio() { head -c 4000 /dev/urandom | LC_ALL=C tr -dc 'A-Za-z0-9' | cut -c "1-$1"; }
printf "// Baixa o catálogo do repositório da loja.\nconst acesso = 'ghp_%s'\nexport const catalogo = () => fetch('https://exemplo.invalid/catalogo', { headers: { authorization: acesso } })\n" "$(sorteio 36)" > src/catalogo.mjs
grava 'importa o catálogo'
cat > web/exportar.tsx <<'F'
'use client'

import { createClient } from '@supabase/supabase-js'

const banco = createClient(process.env.NEXT_PUBLIC_SUPABASE_URL!, process.env.NEXT_PUBLIC_SUPABASE_SECRET_KEY!)
export const Exportar = () => <button onClick={() => banco.from('pedidos').select('*')}>Exportar</button>
F
grava 'botão de exportar'
npm install --package-lock-only --ignore-scripts --no-audit --no-fund --loglevel error minimist@1.2.5 || morrer "O npm não respondeu. A caixa está com internet?"
grava 'lê opções da linha de comando'
sed -i 's/^    steps:$/    steps:\n      - run: echo "PR ${{ github.event.pull_request.title }}"/' .github/workflows/testes.yml
grava 'mostra o título no log'
sed -i '/^USER node$/d' Dockerfile
grava 'simplifica a imagem'
sed -i "/content-security-policy/d" src/servidor.mjs
grava 'libera o widget de chat'
echo "Ramo $RAMO criado, com $(git rev-list --count main..HEAD) commits. Veja: cd $R && git log --oneline main..$RAMO"
