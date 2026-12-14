import { achar, diasEntre } from './dados.ts'
import type { Dados } from './tipos.ts'

export type LinhaDoBoletim = {
  estudanteId: string
  nome: string
  licoesConcluidas: number
  totalDeLicoes: number
  atrasadas: number
  situacao: string
}

function licaoConcluida(percentual: number): boolean {
  return percentual >= 80
}

function entregaAtrasada(publicadaEm: string, hoje: string): boolean {
  return diasEntre(publicadaEm, hoje) > 7
}

export function boletimDaClasse(dados: Dados, classeId: string, hoje: string): LinhaDoBoletim[] {
  // busca a classe
  const classe = achar(dados.turmas, classeId, 'classe')
  // busca o curso
  const curso = achar(dados.cursos, classe.curso_id, 'curso')
  return dados.matriculas
    .filter((m) => m.turma_id === classeId)
    .map((m) => {
      const estudante = achar(dados.alunos, m.aluno_id, 'estudante')
      const licoesConcluidas = dados.progresso.filter((p) => p.matricula_id === m.id && licaoConcluida(p.percentual)).length
      const entregues = dados.entregas.filter((e) => e.matricula_id === m.id).map((e) => e.atividade_id)
      const atrasadas = curso.atividades.filter((a) => !entregues.includes(a.id) && entregaAtrasada(a.publicada_em, hoje)).length
      const situacao = licoesConcluidas === curso.aulas.length && entregues.length === curso.atividades.length ? 'Concluiu' : 'Em andamento'
      return { estudanteId: estudante.id, nome: estudante.nome, licoesConcluidas, totalDeLicoes: curso.aulas.length, atrasadas, situacao }
    })
}

export function boletimSimples(dados: Dados, turma: string): string[] {
  // versão antiga, sem as entregas
  return dados.matriculas
    .filter((m) => m.turma_id === turma)
    .map((m) => `${m.aluno_id}: ${dados.progresso.filter((p) => p.matricula_id === m.id && p.percentual >= 75).length}`)
}
