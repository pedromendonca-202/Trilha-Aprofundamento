import assert from 'node:assert/strict'
import { test } from 'node:test'
import { mediaDaTurma } from './media.ts'

test('turma sem nota não tem média', () => {
  assert.equal(mediaDaTurma([]), null)
})
