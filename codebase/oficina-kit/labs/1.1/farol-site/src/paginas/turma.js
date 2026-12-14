import { molde, escapar, cidadeDe, media, situacao } from '../utils.js'
import { turma } from '../dados/exemplo.js'

export function paginaTurma() {
  const linhas = turma.alunos.map((a) => `<tr><td>${escapar(a.nome)}</td><td>${cidadeDe(a.cidade)}</td><td>${media(a.notas)}</td><td>${situacao(a.notas)}</td></tr>`)
  return molde('Turma', `<h1>Turma ${escapar(turma.nome)}</h1><table>${linhas.join('')}</table>`)
}
