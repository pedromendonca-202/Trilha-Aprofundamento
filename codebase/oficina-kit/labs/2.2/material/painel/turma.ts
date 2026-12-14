// O que a equipe vê: a última entrega de cada aluno.
import { banco } from '../banco.ts'

export function turma() {
  const alunos = [...new Set(banco.entregas.map((e) => e.aluno))]
  return alunos.map((aluno) => {
    const e = banco.entregas.findLast((x) => x.aluno === aluno)!
    const media = Number((0.6 * e.testes + 0.4 * e.clareza).toFixed(1))
    return { aluno, nota: media, situacao: media >= 7 ? 'aprovado' : 'reprovado' }
  })
}
