// O servidor do site. Entrega o que o montar.mjs gravou, chama servidor/rotas.mjs em /api/ e faz o papel do banco
// em /rest/v1/pedidos: com a chave secreta, entrega tudo. Não precisa mexer aqui.
import { createServer } from 'node:http'
import { readFileSync } from 'node:fs'
import { basename, join } from 'node:path'
import { parseEnv } from 'node:util'
import { rotas } from './servidor/rotas.mjs'

Object.assign(process.env, parseEnv(readFileSync('.env', 'utf8')))
const secreta = process.env.SUPABASE_SECRET_KEY ?? process.env.NEXT_PUBLIC_SUPABASE_SECRET_KEY
const PEDIDOS = [{ id: 1, cliente: 'Ana', total: '48,00' }, { id: 2, cliente: 'Bruno', total: '112,50' }, { id: 3, cliente: 'Célia', total: '19,90' }]

createServer(async (req, res) => {
  const { pathname } = new URL(req.url, 'http://x')
  const json = (codigo, corpo) => { res.writeHead(codigo, { 'content-type': 'application/json; charset=utf-8' }); res.end(JSON.stringify(corpo)) }
  try {
    if (pathname === '/rest/v1/pedidos') return req.headers.apikey === secreta ? json(200, PEDIDOS) : json(401, { erro: 'chave recusada' })
    if (pathname.startsWith('/api/')) {
      const rota = rotas[pathname]
      if (!rota) return json(404, { erro: 'rota não existe' })
      const { codigo = 200, corpo } = await rota({ sessao: /(?:^|;\s*)sessao=ana(?:;|$)/.test(req.headers.cookie ?? '') ? 'ana' : null })
      return json(codigo, corpo)
    }
    if (pathname.startsWith('/_next/static/chunks/')) {
      const js = readFileSync(join(process.env.SAIDA, 'chunks', basename(pathname)))
      res.writeHead(200, { 'content-type': 'text/javascript; charset=utf-8' }); return res.end(js)
    }
    if (pathname !== '/') return json(404, { erro: 'não existe' })
    res.writeHead(200, { 'content-type': 'text/html; charset=utf-8' }); res.end(readFileSync(join(process.env.SAIDA, 'index.html')))
  } catch (e) { if (e.code === 'ENOENT') return json(404, { erro: 'não existe' }); console.error(e); json(500, { erro: 'erro no servidor' }) }
}).listen(3002, () => console.log('site na porta 3002'))
