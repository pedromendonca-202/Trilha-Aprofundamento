import type { DatabaseSync } from 'node:sqlite'

export type Aluno = { id: number; nome: string; email: string }

export function cadastrar(banco: DatabaseSync, aluno: { nome: string; email: string }): void {
  banco.prepare('INSERT INTO alunos (nome, email) VALUES (?, ?)').run(aluno.nome, aluno.email)
}

export function listar(banco: DatabaseSync): Aluno[] {
  return banco.prepare('SELECT id, nome, email FROM alunos ORDER BY id').all() as Aluno[]
}
