// É ESTE QUE VOCÊ MUDA. A API do Agendê, reduzida a duas rotas e uma consulta de estado.
import http from 'node:http'
import pg from 'pg'
import { enfileirar, consumir } from './nao-mexa/fila.mjs'

const BANCO = 'postgres://postgres@127.0.0.1:4549/postgres'
const PDF = 'http://127.0.0.1:4541'

async function noBanco(sql, valores) {
  const cliente = new pg.Client(BANCO)
  await cliente.connect()
  try { return (await cliente.query(sql, valores)).rows } finally { await cliente.end() }
}

// Pede o PDF ao serviço de fora e marca o relatório como pronto.
async function gerar(id) {
  const r = await fetch(`${PDF}/${id}`)
  if (!r.ok) throw new Error(`o serviço de PDF respondeu ${r.status}`)
  await noBanco('update relatorios set pronto = true where id = $1', [id])
}

const servidor = http.createServer(async (req, res) => {
  const responder = (status, corpo) => res.writeHead(status, { 'content-type': 'application/json' }).end(JSON.stringify(corpo))
  const url = new URL(req.url, 'http://agende.test')
  const clinica = Number(url.searchParams.get('clinica'))
  try {
    // GET /agenda?clinica=7&dia=2026-12-22: a agenda do dia
    if (req.method === 'GET' && url.pathname === '/agenda') {
      return responder(200, await noBanco('select id, horario, paciente from agendamentos where clinica_id = $1 and dia = $2 order by horario', [clinica, url.searchParams.get('dia')]))
    }
    // POST /relatorios?clinica=7: gera o PDF do mês
    if (req.method === 'POST' && url.pathname === '/relatorios') {
      const [{ id }] = await noBanco('insert into relatorios (clinica_id) values ($1) returning id', [clinica])
      await gerar(id)
      return responder(200, { id, pronto: true })
    }
    // GET /relatorios/12: já ficou pronto?
    const pedido = url.pathname.match(/^\/relatorios\/(\d+)$/)
    if (req.method === 'GET' && pedido) {
      const [r] = await noBanco('select id, pronto from relatorios where id = $1', [pedido[1]])
      return responder(r ? 200 : 404, r ?? {})
    }
    responder(404, {})
  } catch (e) {
    responder(500, { erro: e.message })
  }
})
servidor.listen(4540, '127.0.0.1')
