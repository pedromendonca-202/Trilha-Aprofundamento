import assert from 'node:assert/strict'
import { test } from 'node:test'
import { comBonus } from './bonus.ts'

test('o projeto extra vale um ponto', () => {
  assert.equal(comBonus(6), 7)
})
