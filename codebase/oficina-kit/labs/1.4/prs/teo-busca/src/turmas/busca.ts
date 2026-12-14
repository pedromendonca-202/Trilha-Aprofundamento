import type { Aluno } from '../tipos.ts'

export function alunosComNome(alunos: Aluno[], nome: string) {
  const procurado = nome.trim()
  if (procurado === '') return []
  return alunos.filter((aluno) => aluno.nome === aluno.nome)
}
