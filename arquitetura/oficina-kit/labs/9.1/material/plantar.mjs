// Não mexa. Planta uma violação por vez numa cópia do projeto e mostra quem percebeu. A sua pasta não é alterada.
//   npm run plantar            todas
//   npm run plantar -- 4       só a quarta, com o que cada guardião disse
import fs from 'node:fs'
import path from 'node:path'
import { spawn } from 'node:child_process'
import { subirLocal } from './guardioes/comum.mjs'
import { violacoes } from './violacoes/lista.mjs'

const raiz = import.meta.dirname
const copias = path.join(raiz, '.copias')
const so = process.argv[2] ? Number(process.argv[2]) : null

function copiar(n) {
  const pasta = path.join(copias, String(n))
  for (const item of ['package.json', 'tsconfig.json', 'src', 'banco', 'contrato', 'evals', 'guardioes']) fs.cpSync(path.join(raiz, item), path.join(pasta, item), { recursive: true })
  const criar = (arquivo, texto) => fs.writeFileSync(path.join(pasta, arquivo), texto)
  return { pasta, criar, trocar: (arquivo, f) => criar(arquivo, f(fs.readFileSync(path.join(pasta, arquivo), 'utf8').replace(/\r\n/g, '\n'))) }
}

const guardar = (pasta, url) => new Promise((ok) => {
  const p = spawn(process.execPath, ['guardioes/rodar.mjs'], { cwd: pasta, windowsHide: true, env: { ...process.env, BANCO_URL: url } })
  let texto = ''
  p.stdout.on('data', (d) => (texto += d))
  p.stderr.on('data', (d) => (texto += d))
  p.on('close', () => ok({ texto, barraram: [...texto.matchAll(/^BARROU {2}(\w+)/gm)].map((m) => m[1]) }))
})

fs.rmSync(copias, { recursive: true, force: true })
const banco = process.env.BANCO_URL ? null : await subirLocal()
let pegas = 0
try {
  console.log(`   ${'o que foi plantado'.padEnd(54)}${'devia barrar'.padEnd(15)}o que aconteceu`)
  for (const [i, v] of violacoes.entries()) {
    if (so && so !== i + 1) continue
    const copia = copiar(i + 1)
    v.plantar(copia)
    const { texto, barraram } = await guardar(copia.pasta, process.env.BANCO_URL ?? banco.url)
    const certo = barraram.join() === (v.deviaBarrar ?? '')
    if (certo && v.deviaBarrar) pegas++
    const fim = !barraram.length ? (v.deviaBarrar ? 'PASSOU BATIDO' : 'passou, como devia') : certo ? `barrado por ${barraram}` : `barrado por ${barraram.join(', ')}  ← não era para ser assim`
    console.log(`${i + 1}  ${v.nome.padEnd(54)}${(v.deviaBarrar ?? 'ninguém').padEnd(15)}${fim}`)
    if (so) console.log(`\n${texto.trim()}`)
  }
  if (!so) console.log(`\nOs guardiões pegaram ${pegas} de ${violacoes.filter((v) => v.deviaBarrar).length} violações.`)
} finally {
  await banco?.parar()
  fs.rmSync(copias, { recursive: true, force: true, maxRetries: 5, retryDelay: 100 })
}
