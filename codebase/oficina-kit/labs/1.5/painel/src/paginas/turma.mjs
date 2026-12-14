export function paginaDaTurma(turma, linhas) {
  const corpo = linhas.map((l) => `<tr><td>${l.aluno}</td><td>${l.concluidas} de ${l.total}</td></tr>`).join('')
  return `<!doctype html><html lang="pt-BR"><meta charset="utf-8"><title>Turma ${turma.nome}</title><h1>Turma ${turma.nome}</h1><table>${corpo}</table></html>`
}
