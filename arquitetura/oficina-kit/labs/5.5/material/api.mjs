// É ESTE QUE VOCÊ MUDA. Recebe a mensagem do paciente, põe na fila e escuta o aviso de entrega do provedor.
import http from 'node:http'
import { iniciarTelemetria, emSpan } from './nao-mexa/telemetria.mjs'
import { pool, gravarEstado, mensagemDoProvedor, linhaDoTempo } from './nao-mexa/estados.mjs'
import { contar, textoDasMetricas } from './nao-mexa/metricas.mjs'
import { abrirFila, FILA } from './fila.mjs'

iniciarTelemetria('api')
const boss = await abrirFila()
let proxima = 1

async function receber({ clinica, telefone, texto }) {
  const id = `msg-${proxima++}`
  return emSpan('POST /mensagens', { 'clinica.id': clinica, 'paciente.telefone': telefone }, async () => {
    await pool.query('insert into mensagens (id, clinica_id, telefone, texto) values ($1, $2, $3, $4)', [id, clinica, telefone, texto])
    contar('mensagens_recebidas_total', { clinica_id: clinica })
    await boss.send(FILA, { mensagemId: id })
    console.log('mensagem recebida')
    return { id }
  })
}

// O provedor avisa: { id: 'wamid.0001', status: 'delivered' } ou { id, status: 'failed', motivo }
async function avisoDeEntrega(aviso) {
  return emSpan('POST /webhooks/whatsapp', {}, async () => {
    console.log(`aviso do provedor: ${aviso.status}`)
    return 200
  })
}

http.createServer(async (req, res) => {
  const responder = (status, corpo) => res.writeHead(status, { 'content-type': 'application/json' }).end(JSON.stringify(corpo))
  try {
    let corpo = ''
    for await (const d of req) corpo += d
    const linha = req.url.match(/^\/mensagens\/([\w-]+)\/linha-do-tempo$/)
    if (req.method === 'POST' && req.url === '/mensagens') return responder(202, await receber(JSON.parse(corpo)))
    if (req.method === 'POST' && req.url === '/webhooks/whatsapp') return responder(await avisoDeEntrega(JSON.parse(corpo)), {})
    if (linha) return responder(200, await linhaDoTempo(linha[1]))
    if (req.url === '/metricas') return res.end(textoDasMetricas())
    responder(404, {})
  } catch (e) {
    console.error(e.message)
    responder(500, {})
  }
}).listen(4550, '127.0.0.1')
