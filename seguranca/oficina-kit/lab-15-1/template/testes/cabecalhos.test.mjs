// Os cabeçalhos que o navegador precisa receber (2.5 e 6.6).
import assert from 'node:assert/strict'
import test from 'node:test'
import { app } from '../src/servidor.mjs'

await new Promise((ok) => app.listen(0, '127.0.0.1', ok))
const r = await fetch(`http://127.0.0.1:${app.address().port}/`, { headers: { connection: 'close' } })
test.after(() => app.close())

test('CSP presente, sem unsafe-inline', () => {
  const csp = r.headers.get('content-security-policy') ?? ''
  assert.match(csp, /default-src/); assert.doesNotMatch(csp, /unsafe-inline/)
})
test('nosniff', () => assert.equal(r.headers.get('x-content-type-options'), 'nosniff'))
