import assert from 'node:assert/strict'
import { DatabaseSync } from 'node:sqlite'
import { test } from 'node:test'
import { migrar } from '../ferramentas/migrar.mjs'
import { cadastrar, listar } from '../src/alunos.ts'

test('quem se cadastra aparece na lista com o nome', () => {
  const banco = new DatabaseSync(':memory:')
  migrar(banco)
  cadastrar(banco, { nome: 'Dora Lima', email: 'dora@exemplo.test' })
  assert.deepEqual(listar(banco).map((a) => a.nome), ['Dora Lima'])
})
