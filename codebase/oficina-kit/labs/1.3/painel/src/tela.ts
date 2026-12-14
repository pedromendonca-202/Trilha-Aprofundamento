import type { LinhaDoBoletim } from './boletim.ts'

export function telaDoBoletim(linhas: LinhaDoBoletim[]): string {
  if (linhas.length === 0) return 'Nenhum estudante nesta classe.'
  return linhas
    .map((l) => [`Estudante: ${l.nome}`, `  Lições concluídas: ${l.licoesConcluidas} de ${l.totalDeLicoes}`, `  Entregas atrasadas: ${l.atrasadas}`, `  Situação: ${l.situacao}`].join('\n'))
    .join('\n')
}
