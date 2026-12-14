// Quantas tentativas por segundo um núcleo faz: SHA-256 contra argon2id nos parâmetros da OWASP.
// Uso: node medir.mjs        (aula 3.3; não precisa instalar nada, é o crypto do Node 24)
import { argon2Sync, createHash, randomBytes } from 'node:crypto'

const SEGUNDOS = 3
const ARGON = { parallelism: 1, tagLength: 32, memory: 19456, passes: 2 } // 19 MiB, t=2, p=1
const sal = randomBytes(16)

function porSegundo(tentativa) {
  const fim = performance.now() + SEGUNDOS * 1000
  const inicio = performance.now()
  let n = 0
  while (performance.now() < fim) { tentativa(n); n++ }
  return n / ((performance.now() - inicio) / 1000)
}
const br = (n) => n.toLocaleString('pt-BR', { maximumFractionDigits: n < 100 ? 1 : 0 })

const sha = porSegundo((n) => createHash('sha256').update(`senha${n}`).digest())
const argon = porSegundo((n) => argon2Sync('argon2id', { ...ARGON, message: `senha${n}`, nonce: sal }))
const lista = 10_000

console.log(`Um núcleo desta máquina, ${SEGUNDOS} s para cada:`)
console.log(`  SHA-256                        ${br(sha).padStart(12)} por segundo`)
console.log(`  argon2id (19 MiB, t=2, p=1)    ${br(argon).padStart(12)} por segundo`)
console.log(`  diferença                      ${br(sha / argon).padStart(12)} vezes`)
console.log(`\nPara percorrer uma lista de ${br(lista)} senhas contra um hash:`)
console.log(`  SHA-256   ${br(lista / sha)} s      argon2id   ${br(lista / argon)} s`)
console.log('\nO hashcat faz muito mais SHA-256 por segundo que o Node (hashcat -b -m 1400): anote os dois números.')
