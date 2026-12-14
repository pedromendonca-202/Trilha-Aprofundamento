import type { Nota } from '../tipos.ts'

// Média da turma. Turma sem nenhuma nota não tem média: devolve null.
export function mediaDaTurma(notas: Nota[]): number | null {
  const soma = notas.reduce((total, nota) => total + nota.valor, 0)
  return soma / notas.length
}
