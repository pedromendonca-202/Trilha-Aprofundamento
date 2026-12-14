import { createServer } from 'node:http'
import { fileURLToPath } from 'node:url'
import ms from 'ms'
import { pedidoDaLoja, pedidosDaLoja } from './dados.mjs'

// Sessões fixas, para os testes. Num app de verdade, elas nascem no login (4.2).
const SESSOES = { 'sessao-da-ana': { loja: 'A' }, 'sessao-da-carla': { loja: 'B' } }
const CABECALHOS = {
  'content-security-policy': "default-src 'self'; object-src 'none'; base-uri 'none'; frame-ancestors 'none'",
  'x-content-type-options': 'nosniff',
  'referrer-policy': 'no-referrer',
}

export const app = createServer((req, res) => {
  const responder = (codigo, corpo, tipo = 'application/json') => { res.writeHead(codigo, { ...CABECALHOS, 'content-type': `${tipo}; charset=utf-8` }); res.end(corpo) }
  const { pathname } = new URL(req.url, 'http://app')
  if (pathname === '/') return responder(200, `<h1>Painel</h1><p>A sessão dura ${ms(ms('8h'), { long: true })}.</p>`, 'text/html')
  const sessao = SESSOES[/sessao=([\w-]+)/.exec(req.headers.cookie ?? '')?.[1]]
  if (!sessao) return responder(401, '{"erro":"entre primeiro"}')
  if (pathname === '/pedidos') return responder(200, JSON.stringify(pedidosDaLoja(sessao.loja)))
  const id = /^\/pedidos\/(\d+)$/.exec(pathname)?.[1]
  const pedido = id && pedidoDaLoja(Number(id), sessao.loja)
  return pedido ? responder(200, JSON.stringify(pedido)) : responder(404, '{"erro":"não encontrado"}')
})

if (process.argv[1] === fileURLToPath(import.meta.url)) app.listen(8080, () => console.log('http://localhost:8080'))
