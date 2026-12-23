// Não mexa. O provedor de pagamento: cria pagamentos, avisa o Agendê por webhook e responde quando perguntam por um pagamento.
// Ele é de fora: na vida real, você não vê este código.
import http from 'node:http'
import { createHmac, randomUUID } from 'node:crypto'

const LIMITE_MS = 1000        // quanto o provedor espera a resposta do Agendê antes de contar como falha
const VAGAS = 10              // entregas ao mesmo tempo
const ACELERACAO = 1000       // a espera entre tentativas corre mil vezes mais rápido

const dormir = (ms) => new Promise((ok) => setTimeout(ok, ms))

export function assinar(segredo, id, quando, corpo) {
  const chave = Buffer.from(segredo.replace('whsec_', ''), 'base64')
  return `v1,${createHmac('sha256', chave).update(`${id}.${quando}.${corpo}`).digest('base64')}`
}

export async function iniciarProvedor({ porta, destino, segredo, decidir }) {
  const pagamentos = new Map()
  const avisos = []
  const tentativas = []
  let ligado = true
  let voando = 0

  // A consulta: GET /pagamentos/:id. Um em cada quatro pagamentos demora 1,5 s para responder.
  const servidor = http.createServer(async (req, res) => {
    const pagamento = pagamentos.get(req.url.split('/')[2])
    if (pagamento) await dormir(pagamento.lento ? 1500 : 20)
    res.writeHead(pagamento ? 200 : 404, { 'content-type': 'application/json' })
    res.end(JSON.stringify(pagamento ? { id: pagamento.id, situacao: 'pago', valorCentavos: pagamento.valorCentavos } : { erro: 'não existe' }))
  })
  await new Promise((ok, erro) => servidor.once('error', erro).listen(porta, '127.0.0.1', ok))

  async function mandar({ id, corpo, quando = Math.floor(Date.now() / 1000), segredo: outro = segredo }) {
    const inicio = performance.now()
    let status = null
    try {
      const r = await fetch(destino, {
        method: 'POST', body: corpo, signal: AbortSignal.timeout(LIMITE_MS),
        headers: { 'content-type': 'application/json', connection: 'close', 'webhook-id': id, 'webhook-timestamp': String(quando), 'webhook-signature': assinar(outro, id, quando, corpo) },
      })
      status = r.status
      await r.arrayBuffer()
    } catch { /* ninguém respondeu a tempo: status continua null */ }
    return { status, ms: performance.now() - inicio, em: Date.now() }
  }

  async function entregar(aviso) {
    voando++
    aviso.tentativa++
    const r = await mandar(aviso)
    tentativas.push(r)
    const { acao, emSegundos } = decidir({ tentativa: aviso.tentativa, status: r.status, idadeSegundos: ((Date.now() - aviso.criadoEm) / 1000) * ACELERACAO })
    aviso.estado = { entregue: 'entregue', repetir: 'pendente' }[acao] ?? 'desistido'
    aviso.proxima = Date.now() + (Math.max(0, Number(emSegundos) || 0) * 1000) / ACELERACAO
    voando--
  }

  const laco = (async () => {
    while (ligado) {
      const prontos = avisos.filter((a) => a.estado === 'pendente' && a.proxima <= Date.now()).sort((a, b) => a.proxima - b.proxima)
      for (const a of prontos.slice(0, VAGAS - voando)) { a.estado = 'indo'; entregar(a).catch((e) => { a.estado = 'desistido'; console.error('politica.mjs falhou:', e.message) }) }
      await dormir(10)
    }
  })()

  return {
    async criarPagamentos(quantos, duranteMs) {
      for (let i = 0; i < quantos; i++) {
        const pagamento = { id: `pag_${String(pagamentos.size + 1).padStart(3, '0')}`, valorCentavos: 1000 + pagamentos.size * 10, lento: i % 4 === 0 }
        pagamentos.set(pagamento.id, pagamento)
        // O aviso é fino: diz qual pagamento mudou, e não quanto vale.
        const corpo = JSON.stringify({ type: 'pagamento.confirmado', timestamp: new Date().toISOString(), data: { pagamentoId: pagamento.id } })
        avisos.push({ id: `msg_${randomUUID()}`, corpo, estado: 'pendente', tentativa: 0, criadoEm: Date.now(), proxima: 0 })
        await dormir(duranteMs / quantos)
      }
    },
    // A entrega é "pelo menos uma vez": o mesmo aviso, com o mesmo id, pode chegar de novo.
    reenviar(quantos) {
      const de = avisos.filter((a) => a.estado === 'entregue').slice(0, quantos)
      for (const a of de) Object.assign(a, { estado: 'pendente', tentativa: 0, criadoEm: Date.now(), proxima: 0 })
      return de.length
    },
    mandar, avisos, tentativas, pagamentos,
    parado: () => voando === 0 && !avisos.some((a) => a.estado === 'pendente' || a.estado === 'indo'),
    async parar() { ligado = false; await laco; servidor.closeAllConnections(); await new Promise((ok) => servidor.close(ok)) },
  }
}
