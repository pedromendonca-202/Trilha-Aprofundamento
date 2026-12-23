// NÃO MEXA. O cache compartilhado: um programa à parte, na porta 4451, que guarda texto por um tempo e esquece tudo ao cair.
// Em produção seria um Redis ou um Valkey. O provar.mjs o liga e o derruba.
import http from 'node:http'
import { pathToFileURL } from 'node:url'

// O lado de quem usa. Com o cache fora do ar, as duas funções dão erro na hora; travado, em até 1 segundo.
export function ligarNoCache(porta = 4451) {
  const pedir = async (metodo, chave, corpo) => {
    const r = await fetch(`http://127.0.0.1:${porta}/${encodeURIComponent(chave)}`, { method: metodo, body: corpo, signal: AbortSignal.timeout(1000) })
    const texto = await r.text()
    return r.status === 200 ? JSON.parse(texto) : null
  }
  return {
    ler: (chave) => pedir('GET', chave), // o valor, ou null se não está lá
    guardar: (chave, valor) => pedir('PUT', chave, JSON.stringify(valor)),
  }
}

const VALE_MS = 60_000
if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  const guardado = new Map()
  http.createServer(async (req, res) => {
    const chave = decodeURIComponent(req.url.slice(1))
    if (req.method === 'PUT') {
      let corpo = ''
      for await (const d of req) corpo += d
      guardado.set(chave, { corpo, ate: Date.now() + VALE_MS })
      return res.writeHead(204).end()
    }
    const g = guardado.get(chave)
    if (!g || g.ate < Date.now()) return res.writeHead(404).end()
    res.writeHead(200, { 'content-type': 'application/json' }).end(g.corpo)
  }).listen(Number(process.argv[2] ?? 4451), '127.0.0.1')
}
