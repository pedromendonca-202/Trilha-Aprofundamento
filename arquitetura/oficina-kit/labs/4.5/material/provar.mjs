// NÃO MEXA. A mesma manhã três vezes: com o cache, sem o cache e com o app recém-ligado sem o cache.
import path from 'node:path'
import { spawn } from 'node:child_process'
import { abrirBanco } from './banco.mjs'
import { ligarNoCache } from './cache.mjs'
import { iniciarServidor } from './servidor.mjs'
import { medir } from './medir.mjs'
import { criarPainel } from './painel.mjs'

const dormir = (ms) => new Promise((ok) => setTimeout(ok, ms))
const cache = ligarNoCache()
if (await cache.ler('x').then(() => true, () => false)) { console.error('Já há um cache na porta 4451. Feche o outro provar.mjs'); process.exit(1) }

console.log('Subindo o banco, o cache e o app (alguns segundos)...')
const banco = await abrirBanco()
const programa = spawn(process.execPath, [path.join(import.meta.dirname, 'cache.mjs')], { windowsHide: true, stdio: 'ignore' })
process.on('exit', () => programa.kill())
while (!(await cache.ler('x').then(() => true, () => false))) await dormir(50)

const ligarApp = () => iniciarServidor({ banco, painel: criarPainel({ cache, consultar: banco.consultarPainel, limite: 8, prazoVelhoMs: 600_000 }) })
let app = await ligarApp()
// Aquecer: encher o cache antes de abrir a porta, poucas clínicas por vez para não derrubar o banco no aquecimento.
for (let i = 0; i < 200; i += 10) await Promise.all(Array.from({ length: 10 }, async (_, j) => cache.guardar(`painel:${i + j + 1}`, await banco.consultarPainel(i + j + 1))))

const linhas = {}
const rodada = async (nome) => {
  console.log(`Medindo: ${nome} (6 s)`)
  const r = await medir({ url: app.url, banco, segundos: 6 })
  linhas[nome] = {
    'do cache': r.cache, 'do banco': r.banco, velhos: r.velho, recusados: r.recusados,
    'painel p95 (ms)': Math.round(r.painelP95), 'marcar p95 (ms)': Math.round(r.marcarP95), 'consultas pesadas juntas': r.maximo,
  }
  if (r.erros) linhas[nome]['erros 500'] = r.erros
}
await rodada('com o cache')
programa.kill()
await rodada('o cache caiu')
await app.parar()
await dormir(1000) // o que o app antigo pediu ao banco termina antes de medir o novo
app = await ligarApp()
await rodada('app novo, sem cache')
console.table(linhas)
await app.parar()
await banco.parar()
process.exit()
