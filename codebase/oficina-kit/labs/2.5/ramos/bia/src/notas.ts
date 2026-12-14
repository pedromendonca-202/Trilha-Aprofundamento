import type { DatabaseSync } from 'node:sqlite'

export function lancar(banco: DatabaseSync, matriculaId: number, valor: number, peso = 1): void {
  banco.prepare('INSERT INTO notas (matricula_id, valor, peso) VALUES (?, ?, ?)').run(matriculaId, valor, peso)
}

export function media(banco: DatabaseSync, matriculaId: number): number | null {
  const linha = banco.prepare('SELECT SUM(valor * peso) / SUM(peso) AS media FROM notas WHERE matricula_id = ?').get(matriculaId)
  return (linha?.media as number | null) ?? null
}
