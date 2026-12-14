import { test } from 'node:test'
import assert from 'node:assert/strict'
import { resumir } from '../src/eventos/resumo.mjs'

const turma = { aulas: 3, alunos: [{ id: 'a1', nome: 'Aluno 1' }] }
const concluiu = (aula) => ({ tipo: 'aula_concluida', aluno: 'a1', aula })

test('a mesma aula concluída duas vezes conta uma', () => {
  assert.deepEqual(resumir([concluiu(1), concluiu(1), concluiu(2)], turma), [{ aluno: 'Aluno 1', concluidas: 2, total: 3 }])
})

test('abrir a aula não é concluir', () => {
  assert.equal(resumir([{ tipo: 'aula_aberta', aluno: 'a1', aula: 1 }], turma)[0].concluidas, 0)
})
