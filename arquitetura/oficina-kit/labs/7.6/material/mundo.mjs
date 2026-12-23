// Não mexa. Os dois provedores de mentira (4761 e 4762) e a porta do gateway (4760).
import http from 'node:http'
import { iniciarLlmFalso } from '../../apoio/llm-falso.mjs'

export const SISTEMAS = {
  aurora: 'Você atende a Clínica Aurora. Horário: segunda a sexta, das 8h às 18h.',
  praca: 'Você atende o Salão da Praça. Horário: terça a sábado, das 10h às 20h.',
}

// O modelo de mentira repete o horário que está nas instruções. Uma mensagem com [invalido] é um pedido errado: status 400.
const cabeca = (quem) => ({ corpo, texto }) => {
  if (texto.includes('[invalido]')) return { status: 400, latenciaMs: 20 }
  return `(${quem}) ${/Horário: (.*)\./.exec(corpo.system ?? '')?.[1] ?? 'sem instruções'}. Posso ajudar em algo mais?`
}

export async function subirMundo() {
  const subir = { principal: () => iniciarLlmFalso({ porta: 4761, latenciaMs: 120, responder: cabeca('modelo-a') }), secundario: () => iniciarLlmFalso({ porta: 4762, latenciaMs: 120, responder: cabeca('modelo-b') }) }
  const mundo = { principal: await subir.principal(), secundario: await subir.secundario(), gateway: null }
  mundo.cair = async (nome) => { await mundo[nome]?.parar(); mundo[nome] = null }
  mundo.voltar = async (nome) => { mundo[nome] ??= await subir[nome]() }
  mundo.abrirGateway = async (atender) => {
    const s = http.createServer(async (req, res) => {
      let texto = ''
      for await (const d of req) texto += d
      let r
      try { r = await atender(req.headers['x-api-key'], JSON.parse(texto)) } catch (e) { r = { status: 500, corpo: { erro: e.message } } }
      if (!res.destroyed) { res.writeHead(r.status, { 'content-type': 'application/json' }); res.end(JSON.stringify(r.corpo)) }
    })
    await new Promise((ok, erro) => s.once('error', erro).listen(4760, '127.0.0.1', ok))
    mundo.gateway = { parar: () => new Promise((ok) => { s.closeAllConnections(); s.close(ok) }) }
  }
  mundo.parar = async () => { for (const n of ['gateway', 'principal', 'secundario']) await mundo.cair(n) }
  return mundo
}

let n = 0
// Um pedido novo do cliente. Com `mensagem`, manda exatamente essa.
export const pedido = (cliente, mensagem = `Mensagem número ${++n}: qual é o horário?`) => ({ system: SISTEMAS[cliente], max_tokens: 150, messages: [{ role: 'user', content: mensagem }] })
export const textoDe = (r) => r.corpo?.content?.[0]?.text ?? JSON.stringify(r.corpo)

// Chama o gateway e nunca lança: erro e demora viram um rótulo.
export async function tentar(atender, chave, p, limiteMs = 6000) {
  const t = performance.now()
  let r
  let relogio
  try { r = await Promise.race([atender(chave, p), new Promise((ok) => { relogio = setTimeout(() => ok({ status: 'sem resposta' }), limiteMs) })]) } catch (e) { r = { status: 'erro', corpo: { erro: e.message } } }
  clearTimeout(relogio)
  return { ...r, ms: performance.now() - t }
}
