// Não mexa. As três rotas do atendimento, na porta 4750. No Agendê, `por` viria da sessão de quem clicou, nunca do corpo.
import http from 'node:http'
import { iniciar, receber, decidir, situacao } from './agente.mjs'

await iniciar()
http.createServer(async (req, res) => {
  const responder = (status, corpo) => { res.writeHead(status, { 'content-type': 'application/json' }); res.end(JSON.stringify(corpo)) }
  try {
    let texto = ''
    for await (const d of req) texto += d
    const corpo = texto ? JSON.parse(texto) : {}
    const [, rota, id] = req.url.split('/')
    if (req.method === 'POST' && rota === 'pedidos') { await receber(corpo); return responder(200, { recebido: true }) }
    if (req.method === 'POST' && rota === 'aprovacoes') { const r = await decidir(id, corpo); return responder(r?.ok ? 200 : 409, r ?? {}) }
    if (req.method === 'GET' && rota === 'pedidos') { const s = await situacao(id); return responder(s ? 200 : 404, s ?? { motivo: 'não conheço esse pedido' }) }
    responder(404, {})
  } catch (e) { responder(500, { erro: e.message }) }
}).listen(4750, '127.0.0.1')
