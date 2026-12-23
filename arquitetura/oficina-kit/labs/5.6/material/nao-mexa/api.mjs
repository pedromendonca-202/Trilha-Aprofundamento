// NÃO MEXA. A api. Rodam duas iguais (portas 4560 e 4561), como na Vercel sob carga: o que uma guarda na memória, a outra não vê.
import http from 'node:http'
import pg from 'pg'
import { deixarPassar } from '../limitador.mjs'
import { colocarNaFila } from '../fila.mjs'
import { abrirFila, BANCO } from './banco.mjs'

const porta = Number(process.argv[2])
const pool = new pg.Pool({ connectionString: BANCO, max: 8 })
const boss = await abrirFila()
const PLANOS = { free: { capacidade: 10, porMinuto: 10 }, pro: { capacidade: 100, porMinuto: 100 } }

// POST /resumos?clinica=praca
http.createServer(async (req, res) => {
  const responder = (status, corpo, cab) => res.writeHead(status, { 'content-type': 'application/json', ...cab }).end(JSON.stringify(corpo))
  try {
    const clinica = new URL(req.url, 'http://agende.test').searchParams.get('clinica')
    const { rows: [c] } = await pool.query('select plano from clinicas where id = $1', [clinica])
    if (!c) return responder(404, {})
    const r = await deixarPassar(pool, clinica, PLANOS[c.plano])
    if (!r.passa) return responder(429, { erro: 'limite do plano' }, { 'retry-after': String(r.esperar) })
    await colocarNaFila(boss, { clinica })
    responder(202, {})
  } catch (e) {
    console.error(e.message)
    responder(500, { erro: e.message })
  }
}).listen(porta, '127.0.0.1')
