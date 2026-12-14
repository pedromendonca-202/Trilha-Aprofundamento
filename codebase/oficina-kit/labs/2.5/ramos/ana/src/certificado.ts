import type { DatabaseSync } from 'node:sqlite'

export function concluir(banco: DatabaseSync, matriculaId: number, dia: string): void {
  banco.prepare('UPDATE matriculas SET concluida_em = ? WHERE id = ?').run(dia, matriculaId)
}

export function podeEmitirCertificado(banco: DatabaseSync, matriculaId: number): boolean {
  const matricula = banco.prepare('SELECT concluida_em FROM matriculas WHERE id = ?').get(matriculaId)
  return Boolean(matricula?.concluida_em)
}
