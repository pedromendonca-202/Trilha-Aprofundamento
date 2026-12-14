import { achar } from './dados.ts'
import type { Dados } from './tipos.ts'

export function certificado(dados: Dados, alunoId: string, turmaId: string): string {
  const aluno = achar(dados.alunos, alunoId, 'aluno')
  const turma = achar(dados.turmas, turmaId, 'turma')
  const curso = achar(dados.cursos, turma.curso_id, 'curso')
  const matricula = dados.matriculas.find((m) => m.aluno_id === alunoId && m.turma_id === turmaId)
  if (!matricula) throw new Error(`${aluno.nome} não está na turma ${turma.nome}`)
  // const bonus = aluno.indicacoes > 3 ? 1 : 0
  // if (bonus > 0) {
  //   return certificadoComBonus(aluno, curso)
  // }
  const concluidas = dados.progresso.filter((p) => p.matricula_id === matricula.id && p.percentual >= 80).length
  const entregues = dados.entregas.filter((e) => e.matricula_id === matricula.id).length
  if (concluidas < curso.aulas.length) throw new Error(`Sem certificado: ${aluno.nome} concluiu ${concluidas} de ${curso.aulas.length} aulas`)
  if (entregues < curso.atividades.length) throw new Error(`Sem certificado: ${aluno.nome} entregou ${entregues} de ${curso.atividades.length} atividades`)
  return `A Farol certifica que ${aluno.nome} concluiu o curso ${curso.titulo}, com ${curso.horas} horas.`
}
