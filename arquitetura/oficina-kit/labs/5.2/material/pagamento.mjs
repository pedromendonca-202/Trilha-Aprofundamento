// Não mexa. O provedor de pagamento de mentira. A cada quatro cobranças novas, uma acontece e a resposta se perde.
import http from 'node:http'

export function iniciarPagamento(porta) {
  const p = { cobrancas: [], parar: () => { servidor.closeAllConnections(); servidor.close() } }
  const porChave = new Map()
  const servidor = http.createServer(async (req, res) => {
    let bruto = ''
    for await (const d of req) bruto += d
    const pedido = JSON.parse(bruto)
    const chave = req.headers['idempotency-key']
    const responder = (status, corpo) => { res.writeHead(status, { 'content-type': 'application/json' }); res.end(JSON.stringify(corpo)) }
    const antiga = chave && porChave.get(chave)
    if (antiga) return antiga.centavos === pedido.centavos ? responder(200, antiga) : responder(422, { erro: 'esta chave já foi usada com outro valor' })
    const cobranca = { id: `cob_${p.cobrancas.length + 1}`, ...pedido }
    p.cobrancas.push(cobranca)
    if (chave) porChave.set(chave, cobranca)
    if (p.cobrancas.length % 4 === 0 && pedido.clinica !== 'lenta') return // cobrou, e ninguém fica sabendo
    setTimeout(() => responder(201, cobranca), pedido.clinica === 'lenta' ? 150 : 20)
  })
  return new Promise((ok) => servidor.listen(porta, '127.0.0.1', () => ok(p)))
}

export async function cobrar(porta, { clinica, centavos, chave }) {
  const r = await fetch(`http://127.0.0.1:${porta}/cobrancas`, {
    method: 'POST', body: JSON.stringify({ clinica, centavos }), signal: AbortSignal.timeout(250),
    headers: { 'content-type': 'application/json', ...(chave ? { 'idempotency-key': chave } : {}) },
  })
  if (!r.ok) throw new Error(`o provedor de pagamento respondeu ${r.status}`)
  return r.json()
}
