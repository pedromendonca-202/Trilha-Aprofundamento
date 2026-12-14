import assert from 'node:assert/strict'
import { DatabaseSync } from 'node:sqlite'
import { test } from 'node:test'
import { migrar } from '../ferramentas/migrar.mjs'
import { lancar, media } from '../src/notas.ts'

test('a média respeita o peso de cada nota', () => {
  const banco = new DatabaseSync(':memory:')
  migrar(banco)
  banco.exec("INSERT INTO alunos (id, email) VALUES (1, 'dora@exemplo.test')")
  banco.exec("INSERT INTO matriculas (id, aluno_id, turma) VALUES (1, 1, 'manha')")
  lancar(banco, 1, 10, 1)
  lancar(banco, 1, 7, 2)
  assert.equal(media(banco, 1), 8)
})
