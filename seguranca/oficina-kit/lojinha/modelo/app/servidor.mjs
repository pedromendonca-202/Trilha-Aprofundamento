// A lojinha: um sistema pequeno para várias lojas, com clientes e pedidos. Dados inventados.
import { createHmac, randomBytes, randomUUID } from 'node:crypto'
import { createServer } from 'node:http'
import { registrar } from './auditoria.mjs'
import { consultar } from './banco.mjs'
import { anotarPedido } from './logger.mjs'

const sessoes = new Map()
// Quando a conta não existe, a trilha guarda um código do que foi digitado, nunca o texto: muita gente digita a senha ali.
const segredoDoCodigo = randomBytes(32)
const codigoDe = (texto) => createHmac('sha256', segredoDoCodigo).update(texto).digest('hex').slice(0, 12)
const cookieDe = (req) => /(?:^|;\s*)sessao=([\w-]+)/.exec(req.headers.cookie ?? '')?.[1]

async function entrar({ corpo, ip, requisicao }) {
  const { email = '', senha = '' } = corpo
  const [u] = await consultar('select id, loja_id from usuarios where email = $1 and senha_hash = crypt($2, senha_hash)', [String(email), String(senha)])
  const [conta] = u ? [u] : await consultar('select id from usuarios where email = $1', [String(email)])
  const alvo = conta ? `conta ${conta.id}` : `conta desconhecida ${codigoDe(String(email))}`
  await registrar({ quem: u ? `conta ${u.id}` : null, acao: 'login', alvo, resultado: u ? 'ok' : 'falha', ip, requisicao })
  if (!u) return { status: 401, json: { erro: 'email ou senha incorretos' } }
  const sessao = randomUUID()
  sessoes.set(sessao, u)
  return { status: 200, json: { ok: true }, cookie: `sessao=${sessao}; HttpOnly; SameSite=Lax; Path=/` }
}

async function buscarPorCpf({ usuario, cpf }) {
  const linhas = await consultar('select id, nome, email from clientes where loja_id = $1 and cpf = $2 and not arquivado', [usuario.loja_id, String(cpf)])
  return { status: 200, json: linhas }
}

async function exportarClientes({ usuario, ip, requisicao }) {
  const quem = `conta ${usuario.id}`
  const linhas = await consultar('select id, nome, email from clientes where loja_id = $1 order by nome', [usuario.loja_id])
  await registrar({ quem, acao: 'exportar', alvo: 'clientes', resultado: 'ok', ip, requisicao })
  // 13.1, passo 4: confira aqui se a isca (process.env.ISCA_ID) está em "linhas" e registre a ação 'leu_isca'.
  return { status: 200, json: linhas }
}

async function verPedido({ usuario, id, ip, requisicao }) {
  const [p] = await consultar('select id, loja_id, total, criado_em from pedidos where id = $1', [id])
  if (!p || p.loja_id !== usuario.loja_id) {
    await registrar({ quem: `conta ${usuario.id}`, acao: 'ver_pedido', alvo: `pedido ${id}`, resultado: 'negado', ip, requisicao })
    return { status: 404, json: { erro: 'pedido não encontrado' } }
  }
  return { status: 200, json: p }
}

async function rotear(ctx) {
  const { req, url } = ctx
  const rota = `${req.method} ${url.pathname}`
  if (rota === 'GET /saude') return { status: 200, json: { ok: true } }
  if (rota === 'POST /entrar') return entrar(ctx)
  ctx.usuario = sessoes.get(cookieDe(req))
  if (!ctx.usuario) return { status: 401, json: { erro: 'entre primeiro' } }
  // 13.1, passo 3: o CPF não pode ir na URL. Troque por POST /clientes/buscar, com o CPF no corpo (ctx.corpo.cpf).
  if (rota === 'GET /clientes') return buscarPorCpf({ ...ctx, cpf: url.searchParams.get('cpf') })
  if (rota === 'GET /clientes/exportar') return exportarClientes(ctx)
  const pedido = /^GET \/pedidos\/(\d{1,9})$/.exec(rota)
  if (pedido) return verPedido({ ...ctx, id: Number(pedido[1]) })
  return { status: 404, json: { erro: 'não existe' } }
}

createServer(async (req, res) => {
  const requisicao = `r-${randomUUID().slice(0, 8)}`
  let corpo = {}, r
  try {
    let texto = ''
    for await (const parte of req) { texto += parte; if (texto.length > 10_000) break }
    if (texto) corpo = JSON.parse(texto)
    // O endereço de quem pediu vem do proxy, que é o único que fala com o app.
    const ip = String(req.headers['x-forwarded-for'] ?? req.socket.remoteAddress).split(',').pop().trim()
    r = await rotear({ req, url: new URL(req.url, 'http://lojinha'), corpo, ip, requisicao })
  } catch (e) {
    console.error(JSON.stringify({ requisicao, erro: e.message }))
    r = { status: e instanceof SyntaxError ? 400 : 500, json: { erro: 'não deu certo', requisicao } }
  }
  res.writeHead(r.status, { 'content-type': 'application/json; charset=utf-8', ...(r.cookie ? { 'set-cookie': r.cookie } : {}) })
  res.end(JSON.stringify(r.json) + '\n')
  if (req.url !== '/saude') anotarPedido({ req, corpo, status: r.status, requisicao })
}).listen(8080, () => console.log('lojinha na porta 8080'))
process.on('SIGTERM', () => process.exit(0))
