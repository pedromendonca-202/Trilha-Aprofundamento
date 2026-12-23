import fs from 'node:fs'
import http from 'node:http'
import { listarAgenda, marcarConsulta } from './src/agenda.mjs'
import { verSaldo } from './src/creditos.mjs'
import { lembretesDoDia } from './src/lembretes.mjs'
import { receberPagamento } from './src/pagamentos.mjs'
import { criarResumo, verResumo } from './src/resumo.mjs'
import { clinicaDoPedido } from './src/sessao.mjs'

const TELAS = { '/': ['painel/index.html', 'text/html'], '/painel.js': ['painel/painel.js', 'text/javascript'] }

async function atender(req, url, corpo) {
  const rota = `${req.method} ${url.pathname}`
  if (rota === 'POST /webhooks/pagamento') return receberPagamento(corpo, req.headers['x-assinatura'])

  const clinica = clinicaDoPedido(req)
  if (rota === 'GET /agenda') return listarAgenda(clinica)
  if (rota === 'POST /agenda') return marcarConsulta(clinica, JSON.parse(corpo))
  if (rota === 'GET /lembretes') return lembretesDoDia(clinica, url.searchParams.get('dia'))
  if (rota === 'GET /creditos') return verSaldo(clinica)
  if (rota === 'POST /resumos') return criarResumo(clinica, JSON.parse(corpo).consulta_id)
  if (req.method === 'GET' && url.pathname.startsWith('/resumos/')) return verResumo(clinica, Number(url.pathname.split('/')[2]))
  throw Object.assign(new Error('rota desconhecida'), { status: 404 })
}

const servidor = http.createServer(async (req, res) => {
  const url = new URL(req.url, 'http://interno')
  const responder = (status, dado, tipo = 'application/json') => {
    res.writeHead(status, { 'content-type': `${tipo}; charset=utf-8` })
    res.end(tipo === 'application/json' ? JSON.stringify(dado) : dado)
  }
  try {
    const tela = TELAS[url.pathname]
    if (tela) return responder(200, fs.readFileSync(new URL(tela[0], import.meta.url), 'utf8'), tela[1])
    let corpo = ''
    for await (const parte of req) corpo += parte
    responder(200, await atender(req, url, corpo))
  } catch (e) {
    if (!e.status) console.error(e)
    responder(e.status ?? 500, { erro: e.status ? e.message : 'erro interno' })
  }
})

servidor.listen(Number(process.env.PORTA ?? 3000), '127.0.0.1')
