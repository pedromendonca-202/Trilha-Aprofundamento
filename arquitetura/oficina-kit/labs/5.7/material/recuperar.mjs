// NÃO MEXA. Sobe a cópia no instante pedido e chama o seu restaurar.mjs.
//   node recuperar.mjs 2026-12-22T23:59:00.123+00:00              ensaio: desfaz no fim, nada muda na produção
//   node recuperar.mjs 2026-12-22T23:59:00.123+00:00 --valendo    grava
import fs from 'node:fs'
import path from 'node:path'
import pg from 'pg'
import { iniciarCopia, contar, faltando, CLINICAS } from './nao-mexa/cenario.mjs'
import { configDaCopia, devolver } from './restaurar.mjs'

const [instante, modo] = process.argv.slice(2)
if (!instante || Number.isNaN(Date.parse(instante))) {
  console.error('Diga o instante, como a manutenção o escreveu: node recuperar.mjs 2026-12-22T23:59:00.123+00:00')
  process.exit(1)
}
const valendo = modo === '--valendo'
const dados = path.join(import.meta.dirname, '.dados', 'aula')
const c = new pg.Client('postgres://postgres@127.0.0.1:4579/postgres')
try { await c.connect() } catch { console.error('A produção não está de pé. Em outra janela, nesta pasta: node producao.mjs'); process.exit(1) }
const producao = { cliente: () => c, sql: async (t, v) => (await c.query(t, v)).rows }
const relogio = performance.now()
const passo = (t) => console.log(`${((performance.now() - relogio) / 1000).toFixed(1).padStart(5)} s  ${t}`)

let copia
try {
  copia = await iniciarCopia({ dados, producao, porta: 4578, config: configDaCopia(instante) })
  const la = await contar(copia)
  passo(`cópia de pé na porta 4578: ${CLINICAS.map((k) => `${k} ${la[k].agendamentos}`).join(' | ')}`)
  const antes = await contar(producao)
  const sessao = await copia.cliente()
  await c.query('begin')
  await devolver(sessao, c, 'aurora')
  const depois = await contar(producao)
  passo('o que a produção ganhou ou perdeu (só o que a sua função fez, fora a escrita que continua):')
  for (const k of CLINICAS) console.log(`           ${k.padEnd(9)} ${String(antes[k].agendamentos).padStart(4)} -> ${String(depois[k].agendamentos).padStart(4)} agendamentos`)
  await c.query(valendo ? 'commit' : 'rollback')
  passo(valendo ? 'gravado.' : 'era um ensaio: desfeito, nada mudou. Para gravar, repita com --valendo')
  if (valendo) {
    const f = await faltando(producao, dados)
    console.log(`\nDo diário, ainda faltam: ${CLINICAS.map((k) => `${k} ${f[k]}`).join(' | ')}`)
    const { instante: quando } = JSON.parse(fs.readFileSync(path.join(dados, 'acidente.json'), 'utf8'))
    const ultimo = la.aurora.ultimo
    if (ultimo) console.log(`RPO medido: ${((Date.parse(quando) - ultimo.getTime()) / 1000).toFixed(1)} s (do último agendamento da aurora na cópia até o acidente)`)
    console.log(`RTO medido: ${Math.round((Date.now() - Date.parse(quando)) / 1000)} s (do acidente até agora)`)
  }
} catch (e) {
  await c.query('rollback').catch(() => {})
  console.error(`\nParou: ${e.message}`)
  process.exitCode = 1
} finally {
  await copia?.parar()
  await c.end()
}
