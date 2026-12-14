// O que o aluno vê ao abrir a página dele.
import { banco } from '../banco.ts'

export function paginaDoAluno(aluno: string) {
  const entrega = banco.entregas.findLast((e) => e.aluno === aluno)
  if (!entrega) return null
  const nota = Math.round((entrega.testes * 0.7 + entrega.clareza * 0.3) * 10) / 10
  return { aluno, nota, situacao: nota >= 7 ? 'aprovado' : 'reprovado' }
}
