#!/bin/bash
# Copia o repositório de teste da 8.6 para ~/oficina/repo-teste, com o primeiro commit feito.
# Uso: lab-8-6/preparar.sh [--de-novo]
LAB=$(CDPATH= cd -- "$(dirname -- "$0")" && pwd); . "$LAB/../ferramentas/lab.sh"
R="$HOME/oficina/repo-teste"
if [ -e "$R" ]; then
  [ "${1:-}" = --de-novo ] || morrer "$R já existe. Para apagar e começar outra vez: lab-8-6/preparar.sh --de-novo"
  rm -rf "$R"
fi
cp -r "$LAB/repo-teste" "$R" && cd "$R" || exit 1
git init -q -b main
git config user.name 'Aluno da oficina'; git config user.email aluno@oficina.invalid   # só deste repositório
git add . && git commit -qm 'repositório de teste'
echo "Repositório de teste em $R. Os dois workflows estão em .github/workflows/"
