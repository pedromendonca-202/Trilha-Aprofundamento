// Não mexa. O servidor do Agendê: a página chama o seu buscarStatus e devolve o que vier.
import http from 'node:http'
import { buscarStatus } from './buscar-status.mjs'

export function iniciarAgende(porta) {
  const servidor = http.createServer(async (req, res) => {
    const pagina = Number(new URL(req.url, 'http://x').searchParams.get('pagina'))
    const responder = (status, corpo) => { res.writeHead(status, { 'content-type': 'application/json' }); res.end(JSON.stringify(corpo)) }
    try { responder(200, await buscarStatus(pagina)) } catch (e) { responder(500, { erro: e.message }) }
  })
  return new Promise((ok) => servidor.listen(porta, '127.0.0.1', () => ok({ parar: () => { servidor.closeAllConnections(); servidor.close() } })))
}
