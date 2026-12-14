// Um teste por célula da matriz de autorização (5.1). Rota que não está na matriz não é testada.
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import test from 'node:test'
import { app } from '../src/servidor.mjs'

const matriz = JSON.parse(readFileSync(new URL('matriz.json', import.meta.url)))
const COOKIE = { anonimo: '', 'loja A': 'sessao=sessao-da-ana', 'loja B': 'sessao=sessao-da-carla' }
await new Promise((ok) => app.listen(0, '127.0.0.1', ok))
const base = `http://127.0.0.1:${app.address().port}`
test.after(() => app.close())

for (const { rota, ...celulas } of matriz) for (const [quem, esperado] of Object.entries(celulas)) {
  test(`${rota} para ${quem}: ${esperado}`, async () => {
    const r = await fetch(base + rota, { headers: { cookie: COOKIE[quem], connection: 'close' } })
    assert.equal(r.status, esperado)
  })
}
