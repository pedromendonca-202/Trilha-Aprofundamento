import { boletimDaClasse } from './boletim.ts'
import type { Dados } from './tipos.ts'

export function planilhaDosEstudantes(dados: Dados, classeId: string, hoje: string): string {
  const linhas = boletimDaClasse(dados, classeId, hoje).map((l) => `${l.estudanteId};${l.nome};${l.licoesConcluidas};${l.situacao}`)
  return ['codigo;nome;concluidas;situacao', ...linhas].join('\n')
}
