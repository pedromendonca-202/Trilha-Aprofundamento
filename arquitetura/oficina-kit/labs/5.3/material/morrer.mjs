// Não mexa. Chama o seu registrar() e derruba o processo logo depois da n-ésima ida ao banco.
//   node morrer.mjs clinica-3 3
import pg from 'pg'
import { PgBoss } from 'pg-boss'
import { registrar } from './registrar.mjs'

const [clinica, n] = [process.argv[2], Number(process.argv[3])]
const url = 'postgres://postgres@127.0.0.1:4539/postgres'
const pool = new pg.Pool({ connectionString: url })
const boss = new PgBoss({ connectionString: url, supervise: false, schedule: false })
boss.on('error', () => {})
await boss.start()

let idas = 0
const contar = (nome) => {
  if (++idas !== n) return
  process.send(nome)
  process.kill(process.pid, 'SIGKILL')
}
const curto = (texto) => String(texto).trim().split('\n')[0].toLowerCase()
const contado = (alvo) => async (texto, valores) => {
  const r = await alvo.query(texto, valores)
  contar(/pgboss|\bjob/i.test(String(texto)) ? 'o envio para a fila' : curto(texto).startsWith('insert') ? 'o insert da clínica' : `o ${curto(texto).split(/[\s;]/)[0]}`)
  return r
}
await registrar(clinica, {
  pool: { query: contado(pool), connect: async () => { const c = await pool.connect(); return { query: contado(c), release: () => c.release() } } },
  boss: { send: async (fila, dados, opcoes) => { const r = await boss.send(fila, dados, opcoes); if (!opcoes?.db) contar('o envio para a fila'); return r } },
})
process.send('fim')
process.exit()
