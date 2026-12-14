import assert from 'node:assert/strict'
import { test } from 'node:test'
import { contarEventos } from './contar.ts'

test('conta as aulas concluídas', () => {
    const eventos = [
        { matricula: 'm1', tipo: 'aula_aberta', aula: '1.1' },
        { matricula: 'm1', tipo: 'aula_concluida', aula: '1.1' },
    ] as const
    assert.equal(contarEventos([...eventos]).concluidas, 1)
})
