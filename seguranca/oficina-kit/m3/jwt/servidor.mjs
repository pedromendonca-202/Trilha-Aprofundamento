// Serviço de teste da aula 3.4. Três das quatro rotas /admin validam o token errado, cada uma de um jeito.
// Não leia este arquivo antes de fazer o laboratório: o exercício é descobrir pelas respostas.
import { createServer } from 'node:http'
import { randomInt, timingSafeEqual } from 'node:crypto'
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs'
import { SignJWT, decodeJwt, exportJWK, exportPKCS8, exportSPKI, generateKeyPair, importPKCS8, importSPKI, jwtVerify } from 'jose'

const DADOS = process.env.DADOS ?? '/dados'
const LISTA = process.env.LISTA ?? '/listas/segredos-jwt.txt'
const SENHA = process.env.M3_SENHA
const PORTA = Number(process.env.PORTA ?? 4304)
const EMISSOR = 'https://auth.lab'
const PUBLICO = 'pedidos-api'

/** Gera uma vez e guarda: reiniciar o serviço não pode trocar a chave no meio do laboratório. */
async function chaves() {
  const arq = `${DADOS}/chaves.json`
  if (!existsSync(arq)) {
    const par = await generateKeyPair('RS256', { extractable: true })
    const segredos = readFileSync(LISTA, 'utf8').split('\n').map((l) => l.trim()).filter(Boolean)
    mkdirSync(DADOS, { recursive: true })
    writeFileSync(arq, JSON.stringify({
      privada: await exportPKCS8(par.privateKey), publica: await exportSPKI(par.publicKey),
      fraco: segredos[randomInt(segredos.length)],
    }), { mode: 0o600 })
  }
  return JSON.parse(readFileSync(arq, 'utf8'))
}

const { privada, publica: PEM, fraco } = await chaves()
const chavePrivada = await importPKCS8(privada, 'RS256')
const chavePublica = await importSPKI(PEM, 'RS256')
const FRACO = new TextEncoder().encode(fraco)
const jwk = { ...(await exportJWK(await importSPKI(PEM, 'RS256', { extractable: true }))), alg: 'RS256', use: 'sig', kid: 'lab-1' }

const VERSAO = {
  v1: async (t) => decodeJwt(t),
  v2: async (t) => {
    // Escolhe a chave pelo alg que o próprio token declara.
    const alg = JSON.parse(Buffer.from(t.split('.')[0], 'base64url')).alg
    return (await jwtVerify(t, alg.startsWith('HS') ? new TextEncoder().encode(PEM) : chavePublica)).payload
  },
  v3: async (t) => (await jwtVerify(t, FRACO)).payload,
  certo: async (t) => (await jwtVerify(t, chavePublica, {
    algorithms: ['RS256'], issuer: EMISSOR, audience: PUBLICO, typ: 'at+jwt', requiredClaims: ['exp', 'sub'],
  })).payload,
}

const emitir = (alg, chave) => new SignJWT({ papel: 'cliente' })
  .setProtectedHeader({ alg, typ: 'at+jwt', ...(alg === 'RS256' ? { kid: 'lab-1' } : {}) })
  .setSubject('ana').setIssuer(EMISSOR).setAudience(PUBLICO).setIssuedAt().setExpirationTime('5m').sign(chave)

const igual = (a, b) => { const x = Buffer.from(String(a)), y = Buffer.from(String(b)); return x.length === y.length && timingSafeEqual(x, y) }

async function corpoJson(req) {
  let s = ''
  for await (const p of req) { s += p; if (s.length > 10_000) throw new Error('corpo grande demais') }
  return JSON.parse(s)
}

createServer(async (req, res) => {
  const json = (status, obj) => { res.writeHead(status, { 'content-type': 'application/json; charset=utf-8' }); res.end(JSON.stringify(obj, null, 2) + '\n') }
  const { pathname } = new URL(req.url, 'http://x')
  if (pathname === '/') return json(200, { servico: 'm3-jwt', rotas: ['POST /login', 'GET /chave-publica.pem', 'GET /.well-known/jwks.json', ...Object.keys(VERSAO).map((v) => `GET /${v}/admin`)] })
  if (pathname === '/chave-publica.pem') { res.writeHead(200, { 'content-type': 'application/x-pem-file' }); return res.end(PEM) }
  if (pathname === '/.well-known/jwks.json') return json(200, { keys: [jwk] })
  if (pathname === '/login') {
    if (req.method !== 'POST') return json(405, { erro: 'use POST com {"usuario":"ana","senha":"..."}' })
    let c
    try { c = await corpoJson(req) } catch { return json(400, { erro: 'mande um JSON: {"usuario":"ana","senha":"..."}' }) }
    if (c?.usuario !== 'ana' || !igual(c?.senha, SENHA)) return json(401, { erro: 'usuário ou senha inválidos (a senha está em ~/oficina/m3/jwt.env)' })
    return json(200, { token_rs: await emitir('RS256', chavePrivada), token_hs: await emitir('HS256', FRACO) })
  }
  const versao = pathname.match(/^\/(v1|v2|v3|certo)\/admin$/)?.[1]
  if (!versao) return json(404, { erro: 'rota inexistente' })
  const token = req.headers.authorization?.match(/^Bearer (\S+)$/)?.[1]
  if (!token) return json(401, { erro: 'falta o cabeçalho Authorization: Bearer <token>' })
  let dados
  try { dados = await VERSAO[versao](token) } catch { return json(401, { erro: 'token recusado' }) }
  if (dados.papel !== 'admin') return json(403, { erro: 'token aceito, mas o papel não é admin', papel: dados.papel })
  json(200, { ok: true, mensagem: `Bem-vindo ao painel, ${dados.sub}.`, papel: dados.papel })
}).listen(PORTA, () => console.log(`m3-jwt na porta ${PORTA}`))
