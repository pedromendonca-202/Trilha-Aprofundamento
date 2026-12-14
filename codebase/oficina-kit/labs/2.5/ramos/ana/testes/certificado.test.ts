import assert from 'node:assert/strict'
import { DatabaseSync } from 'node:sqlite'
import { test } from 'node:test'
import { migrar } from '../ferramentas/migrar.mjs'
import { concluir, podeEmitirCertificado } from '../src/certificado.ts'

test('só emite certificado de matrícula concluída', () => {
  const banco = new DatabaseSync(':memory:')
  migrar(banco)
  banco.exec("INSERT INTO alunos (id, email) VALUES (1, 'dora@exemplo.test')")
  banco.exec("INSERT INTO matriculas (id, aluno_id, turma) VALUES (1, 1, 'manha')")
  assert.equal(podeEmitirCertificado(banco, 1), false)
  concluir(banco, 1, '2026-06-30')
  assert.equal(podeEmitirCertificado(banco, 1), true)
})
