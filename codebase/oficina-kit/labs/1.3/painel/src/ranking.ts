import type { Dados } from './tipos.ts'

const licaoFeita = (percentual: number) => percentual >= 75

export function rankingDaClasse(dados: Dados, classeId: string): string[] {
  return dados.matriculas
    .filter((m) => m.turma_id === classeId)
    .map((m) => ({
      usuario: dados.alunos.find((a) => a.id === m.aluno_id)?.nome ?? '?',
      feitas: dados.progresso.filter((p) => p.matricula_id === m.id && licaoFeita(p.percentual)).length,
    }))
    .sort((a, b) => b.feitas - a.feitas)
    .map((linha, i) => `${i + 1}. ${linha.usuario} (${linha.feitas})`)
}
