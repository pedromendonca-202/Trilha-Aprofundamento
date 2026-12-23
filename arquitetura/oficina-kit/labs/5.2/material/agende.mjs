// Não mexa. A porta de entrada do Agendê: recebe POST /creditos e chama o seu comprar().
import http from 'node:http'
import { comprar } from './comprar.mjs'

export function iniciarAgende(porta, mundo) {
  let boas = 0
  const servidor = http.createServer(async (req, res) => {
    let bruto = ''
    for await (const d of req) bruto += d
    const responder = (status, corpo) => { res.writeHead(status, { 'content-type': 'application/json' }); res.end(JSON.stringify(corpo)) }
    const chave = req.headers['idempotency-key']
    if (!chave) return responder(400, { erro: 'falta o cabeçalho Idempotency-Key' })
    try {
      const r = await comprar({ chave, pedido: JSON.parse(bruto), ...mundo })
      // De vez em quando a internet do cliente cai na hora da resposta: o trabalho foi feito, e ele não soube.
      if (r.status === 201 && ++boas % 7 === 0) return req.socket.destroy()
      responder(r.status, r.corpo)
    } catch (e) { responder(504, { erro: e.message }) }
  })
  return new Promise((ok) => servidor.listen(porta, '127.0.0.1', () => ok({ parar: () => { servidor.closeAllConnections(); servidor.close() } })))
}
