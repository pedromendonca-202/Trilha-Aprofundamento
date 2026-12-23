// Não mexa. O Agendê: cria as tabelas, liga a fila e só então abre a porta.
import fs from 'node:fs'
import http from 'node:http'
import { pool } from './banco.mjs'
import { iniciarFila, naFila, repetirTarefas } from './fila.mjs'
import { receberAviso } from '../webhook.mjs'
import { processar } from '../trabalhador.mjs'

const rotas = {
  'POST /webhooks/pagamento': async (req) => {
    const partes = []
    for await (const p of req) partes.push(p)
    return receberAviso({ corpoCru: Buffer.concat(partes), cabecalhos: req.headers })
  },
  // As duas de baixo são do laboratório: o cenário usa para medir.
  'GET /laboratorio': async () => ({ status: 200, corpo: { creditos: (await pool.query('select aviso_id, pagamento_id, valor_centavos from creditos')).rows, naFila: await naFila() } }),
  'POST /laboratorio/repetir': async () => ({ status: 200, corpo: await repetirTarefas(5) }),
}

await pool.query(fs.readFileSync(new URL('../tabelas.sql', import.meta.url), 'utf8'))
await iniciarFila(processar)

http.createServer(async (req, res) => {
  let r
  try { r = await rotas[`${req.method} ${req.url}`]?.(req) ?? { status: 404 } } catch (e) {
    console.error('webhook:', e.message)
    r = { status: 500 }
  }
  res.writeHead(r.status ?? 200, { 'content-type': 'application/json' })
  res.end(r.corpo === undefined ? '' : JSON.stringify(r.corpo))
}).listen(Number(process.env.PORTA), '127.0.0.1')
