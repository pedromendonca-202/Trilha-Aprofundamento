import type { Dados } from './tipos.ts'

// O formato que o motor envia. O programa já está instalado no computador dos alunos.
export type Evento = { user_id: string; class_id: string; lesson_id: string; percent: number; sent_at: string }

export function registrarEventos(dados: Dados, eventos: Evento[]): number {
  let registrados = 0
  for (const evento of eventos) {
    const matricula = dados.matriculas.find((m) => m.aluno_id === evento.user_id && m.turma_id === evento.class_id)
    if (!matricula) continue
    const antes = dados.progresso.find((p) => p.matricula_id === matricula.id && p.aula_id === evento.lesson_id)
    const dia = evento.sent_at.slice(0, 10)
    if (antes) {
      // Vale o maior, e não o último: sem internet, o motor guarda os eventos e depois manda fora de ordem.
      antes.percentual = Math.max(antes.percentual, evento.percent)
      antes.vista_em = antes.vista_em > dia ? antes.vista_em : dia
    } else {
      dados.progresso.push({ matricula_id: matricula.id, aula_id: evento.lesson_id, percentual: evento.percent, vista_em: dia })
    }
    // soma 1
    registrados++
  }
  return registrados
}
