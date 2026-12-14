#!/bin/bash
# O template da 15.1 em ~/oficina/template-15-1, num repositório git com um commit. Uso: lab-15-1/preparar.sh [--de-novo]
LAB=$(CDPATH= cd -- "$(dirname -- "$0")" && pwd); . "$LAB/../ferramentas/lab.sh"
R="$HOME/oficina/template-15-1"
if [ -e "$R" ]; then
  [ "${1:-}" = --de-novo ] || morrer "$R já existe. Para apagar e começar outra vez: lab-15-1/preparar.sh --de-novo"
  rm -rf "$R"
fi
node "$KIT/ferramentas/oficina.mjs" ferramentas 15.1 || exit 1
cp -r "$LAB/template" "$R" && cd "$R" || exit 1
chmod +x ci/rodar.sh
npm ci --ignore-scripts --no-audit --no-fund --loglevel error || morrer "O npm ci falhou. A caixa está com internet? Rode de novo com --de-novo."
git init -q -b main; git config user.name 'Aluno da oficina'; git config user.email aluno@oficina.invalid
git add . && git commit -qm 'Template'
echo "Template em $R. Agora: cd $R && npm test"
