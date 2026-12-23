// NÃO MEXA. O app: o painel da clínica (pesado, com cache) e a marcação de horário (leve). Os dois dividem o banco.
//   GET  /painel/7     responde com o cabeçalho x-cache: cache, banco ou velho
//   POST /agendar/7
import http from 'node:http'

export async function iniciarServidor({ porta = 4450, painel, banco }) {
  const servidor = http.createServer(async (req, res) => {
    const enviar = (status, corpo, cab = {}) => { res.writeHead(status, { 'content-type': 'application/json; charset=utf-8', ...cab }); res.end(JSON.stringify(corpo)) }
    const [, rota, id] = req.url.split('/')
    req.resume()
    try {
      if (rota === 'agendar') { await banco.marcar(Number(id)); return enviar(201, { ok: true }) }
      if (rota !== 'painel') return enviar(404, { erro: 'só /painel e /agendar' })
      const { dados, de } = await painel.ler(Number(id))
      enviar(200, dados, { 'x-cache': de })
    } catch (e) {
      if (e.message === 'ocupado') return enviar(503, { erro: 'painel indisponível, tente em instantes' }, { 'retry-after': '5' })
      enviar(500, { erro: e.message })
    }
  })
  await new Promise((ok, erro) => servidor.once('error', erro).listen(porta, '127.0.0.1', ok))
  return { url: `http://127.0.0.1:${porta}`, parar: () => new Promise((ok) => { servidor.closeAllConnections(); servidor.close(ok) }) }
}
