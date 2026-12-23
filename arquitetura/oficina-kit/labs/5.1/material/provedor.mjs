// Não mexa. O provedor de WhatsApp de mentira. Anota cada pergunta que chega: é nele que se vê a tempestade.
import http from 'node:http'

export function iniciarProvedor(porta) {
  const p = { estado: 'saudavel', chegadas: [], parar: () => { servidor.closeAllConnections(); servidor.close() } }
  let n = 0
  const servidor = http.createServer((req, res) => {
    n++
    // Saudável: 1 em cada 10 respostas demora 300 ms, o resto 40 ms. Com soluço: 1 em cada 8 falha. Fora: todas falham.
    const falha = p.estado === 'fora' || (p.estado === 'soluco' && n % 8 === 0)
    const lenta = p.estado !== 'fora' && n % 10 === 5
    p.chegadas.push({ pagina: Number(req.headers['x-pagina']), em: performance.now(), falha, lenta })
    setTimeout(() => {
      res.writeHead(falha ? 503 : 200, { 'content-type': 'application/json' })
      res.end(JSON.stringify(falha ? { erro: 'indisponível' } : { conversas: [{ de: 'paciente 12', entregue: true }], atualizadoEm: new Date().toISOString() }))
    }, lenta ? 300 : 40)
  })
  return new Promise((ok) => servidor.listen(porta, '127.0.0.1', () => ok(p)))
}
