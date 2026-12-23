// Não mexa. Roda os quatro guardiões, sempre os quatro, e termina com 1 se algum reprovar: é esse número que o CI olha.
import path from 'node:path'
import { spawn } from 'node:child_process'
import { fileURLToPath } from 'node:url'

const aqui = path.dirname(fileURLToPath(import.meta.url))
const GUARDIOES = ['estrutura', 'rls', 'contrato', 'evals']

const rodar = (nome) => new Promise((ok) => {
  const p = spawn(process.execPath, [path.join(aqui, `${nome}.mjs`)], { cwd: path.join(aqui, '..'), windowsHide: true })
  let texto = ''
  p.stdout.on('data', (d) => (texto += d))
  p.stderr.on('data', (d) => (texto += d))
  p.on('close', (codigo) => ok({ nome, codigo, texto: texto.trim() }))
})

const resultados = await Promise.all(GUARDIOES.map(rodar))
for (const r of resultados) {
  console.log(`${r.codigo === 0 ? 'ok    ' : 'BARROU'}  ${r.nome}`)
  if (r.texto) console.log(r.texto.split('\n').map((l) => `          ${l}`).join('\n'))
}
const barraram = resultados.filter((r) => r.codigo !== 0).map((r) => r.nome)
console.log(barraram.length ? `\nO PR não entra: ${barraram.join(', ')}` : '\nPode entrar.')
process.exitCode = barraram.length ? 1 : 0
