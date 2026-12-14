// O "servidor do atacante" da 10.2. Guarda na memória o que recebe e mostra. Não fala com ninguém.
import { createServer } from 'node:http'

const LIMITE = 64 * 1024
let recebido = []
createServer((req, res) => {
  const fim = (codigo, texto) => { res.writeHead(codigo, { 'content-type': 'text/plain; charset=utf-8' }); res.end(texto) }
  const rota = `${req.method} ${new URL(req.url, 'http://x').pathname}`
  if (rota === 'GET /saude') return fim(200, 'ok\n')
  if (rota === 'GET /recebido') return fim(200, recebido.map((r) => r + '\n').join(''))
  if (rota === 'DELETE /recebido') { recebido = []; return fim(200, 'zerado\n') }
  if (rota !== 'POST /registro') return fim(404, 'não existe\n')
  let corpo = ''
  req.setEncoding('utf8')
  req.on('data', (d) => { corpo += d; if (corpo.length > LIMITE) { fim(413, 'grande demais\n'); req.destroy() } })
  req.on('end', () => { recebido.push(corpo.trim()); recebido = recebido.slice(-100); fim(200, 'recebido\n') })
}).listen(9999, () => console.log('coletor na porta 9999'))
