import { achar, diasEntre } from './dados.ts'
import type { Dados } from './tipos.ts'

function licaoTerminada(percentual: number): boolean {
  return percentual >= 75
}

// 14 dias sem entrar
function horaDeLembrar(ultimaVisita: string, hoje: string): boolean {
  return diasEntre(ultimaVisita, hoje) > 7
}

export function avisosDaTurma(dados: Dados, turmaId: string, hoje: string): string[] {
  const turma = achar(dados.turmas, turmaId, 'turma')
  const curso = achar(dados.cursos, turma.curso_id, 'curso')
  const avisos: string[] = []
  for (const matricula of dados.matriculas.filter((m) => m.turma_id === turmaId)) {
    const usuario = achar(dados.alunos, matricula.aluno_id, 'usuário')
    const vistas = dados.progresso.filter((p) => p.matricula_id === matricula.id)
    const licoesPendentes = curso.aulas.filter((licao) => !vistas.some((p) => p.aula_id === licao.id && licaoTerminada(p.percentual)))
    const ultimaVisita = vistas.map((p) => p.vista_em).sort().at(-1) ?? turma.inicio
    if (licoesPendentes.length === 0 || !horaDeLembrar(ultimaVisita, hoje)) continue
    avisos.push(`Para: ${usuario.email}\n${usuario.nome}, a próxima lição é "${licoesPendentes[0]?.titulo}". Lições que faltam: ${licoesPendentes.length}.`)
  }
  return avisos
}
