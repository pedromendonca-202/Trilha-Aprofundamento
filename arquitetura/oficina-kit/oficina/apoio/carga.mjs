// Gerador de carga dos laboratórios. Só contra o que é seu e está na sua máquina: outro endereço é recusado.
//
//   const r = await carga({ alvo: 'http://127.0.0.1:4540/x', taxa: 100, segundos: 10 })
//   console.log(tabela(r))
//
// Modelo aberto (`taxa`): os pedidos chegam no ritmo pedido, respondendo ou não o alvo, como usuários de verdade. A
// latência conta a partir da hora em que o pedido DEVERIA ter saído, e por isso a fila aparece no número.
// Modelo fechado (`usuarios`): cada usuário só manda o próximo pedido depois da resposta. Serve para ver o engano.
import http from 'node:http'

const LOCAL = new Set(['127.0.0.1', 'localhost', '[::1]'])
const dormir = (ms) => new Promise((r) => setTimeout(r, ms))

function pedir(alvo, { metodo = 'GET', corpo, cabecalhos = {}, limiteMs, agente }) {
  const u = new URL(alvo)
  if (!LOCAL.has(u.hostname)) throw new Error(`carga só contra a sua máquina; ${u.hostname} não é`)
  const texto = corpo === undefined ? undefined : JSON.stringify(corpo)
  return new Promise((ok) => {
    const req = http.request(u, { method: metodo, agent: agente, headers: { ...(texto ? { 'content-type': 'application/json' } : {}), ...cabecalhos }, timeout: limiteMs }, (res) => {
      res.resume()
      res.on('end', () => ok(res.statusCode))
      res.on('error', () => ok('erro'))
    })
    req.on('timeout', () => { req.destroy(); ok('timeout') })
    req.on('error', () => ok('erro'))
    req.end(texto)
  })
}

export function percentil(valores, p) {
  if (!valores.length) return NaN
  const v = [...valores].sort((a, b) => a - b)
  return v[Math.min(v.length - 1, Math.ceil((p / 100) * v.length) - 1)]
}

/**
 * @param {{ alvo?: string, pedido?: (i: number) => object, acao?: (i: number) => Promise<any>, taxa?: number, usuarios?: number,
 *   segundos: number, limiteMs?: number }} o
 *   pedido(i) devolve { alvo, metodo, corpo, cabecalhos } para variar cada chamada. acao(i) troca o HTTP por uma função sua,
 *   que devolve o status (ou qualquer rótulo). taxa pode ser uma função do segundo: (s) => 10 + s * 5.
 */
export async function carga({ alvo, pedido, acao, taxa, usuarios, segundos, limiteMs = 10_000 }) {
  if ((taxa === undefined) === (usuarios === undefined)) throw new Error('passe `taxa` (modelo aberto) ou `usuarios` (modelo fechado)')
  const agente = new http.Agent({ keepAlive: true, maxSockets: Infinity })
  const amostras = []
  const uma = async (i, deveria) => {
    let status
    try { const p = pedido?.(i) ?? {}; status = acao ? await acao(i) : await pedir(p.alvo ?? alvo, { limiteMs, agente, ...p }) } catch (e) { if (/só contra/.test(e.message)) throw e; status = 'erro' }
    amostras.push({ i, status: status ?? 'ok', ms: performance.now() - deveria, em: (deveria - inicio) / 1000 })
  }
  const inicio = performance.now()
  const fim = inicio + segundos * 1000
  const voando = []
  if (taxa !== undefined) {
    let quando = inicio
    for (let i = 0; quando < fim; i++) {
      const falta = quando - performance.now()
      if (falta > 1) await dormir(falta)
      voando.push(uma(i, quando))
      quando += 1000 / Math.max(0.1, typeof taxa === 'function' ? taxa((quando - inicio) / 1000) : taxa)
    }
  } else {
    let i = 0
    for (let u = 0; u < usuarios; u++) voando.push((async () => { while (performance.now() < fim) await uma(i++, performance.now()) })())
  }
  await Promise.all(voando)
  agente.destroy()
  return resumir(amostras, (performance.now() - inicio) / 1000)
}

export function resumir(amostras, duracao) {
  const status = {}
  for (const a of amostras) status[a.status] = (status[a.status] ?? 0) + 1
  const boas = amostras.filter((a) => a.status === 'ok' || (a.status >= 200 && a.status < 400))
  const ms = amostras.map((a) => a.ms)
  return {
    total: amostras.length, boas: boas.length, porSegundo: amostras.length / duracao, boasPorSegundo: boas.length / duracao, status,
    p50: percentil(ms, 50), p95: percentil(ms, 95), p99: percentil(ms, 99), max: percentil(ms, 100),
    media: ms.reduce((s, x) => s + x, 0) / (ms.length || 1), amostras,
  }
}

export function tabela(r, nome = '') {
  const n = (x) => `${Math.round(x)} ms`
  return `${nome ? `${nome}: ` : ''}${r.total} pedidos, ${r.boas} bons (${r.boasPorSegundo.toFixed(1)}/s) | p50 ${n(r.p50)} | p95 ${n(r.p95)} | p99 ${n(r.p99)} | máx ${n(r.max)} | ${Object.entries(r.status).map(([k, v]) => `${k}: ${v}`).join(', ')}`
}
