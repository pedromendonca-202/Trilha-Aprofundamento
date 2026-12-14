import type { Turma } from '../tipos.ts'

export function emailsDaTurma(turma: Turma) {
  return turma.alunos.map((aluno) => aluno.email)
}
