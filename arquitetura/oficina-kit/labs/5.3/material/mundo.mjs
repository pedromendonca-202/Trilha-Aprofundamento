// Não mexa. Os serviços de fora, de mentira. Eles continuam de pé quando o Agendê cai, como na vida real.
import http from 'node:http'

// Cada serviço guarda { clinica, chave } de tudo o que fez. `aoFazer` pode devolver true: a resposta não sai.
export function iniciarServico(porta, aoFazer) {
  const s = { feitos: [], chamadas: 0, parar: () => { servidor.closeAllConnections(); servidor.close() } }
  const servidor = http.createServer(async (req, res) => {
    let bruto = ''
    for await (const d of req) bruto += d
    const responder = (status, corpo) => setTimeout(() => { res.writeHead(status, { 'content-type': 'application/json' }); res.end(JSON.stringify(corpo)) }, 30)
    s.chamadas++
    if (s.chamadas % 11 === 0) return responder(503, { erro: 'indisponível' })
    const [, tipo, alvo] = req.url.split('/')
    const clinica = alvo ?? JSON.parse(bruto).clinica
    const numero = Number(clinica.split('-')[1])
    if (req.method === 'DELETE') {
      s.feitos = s.feitos.filter((f) => !(f.tipo === tipo && f.clinica === clinica))
    } else {
      if (tipo === 'numeros' && numero % 5 === 0) return responder(422, { erro: 'não há número de WhatsApp nesta região' })
      const chave = req.headers['idempotency-key']
      if (!chave || !s.feitos.some((f) => f.tipo === tipo && f.chave === chave)) s.feitos.push({ tipo, clinica, chave })
      // Um azarado: o cliente da clinica-7 é criado, e a resposta nunca chega, por mais que se tente.
      if (tipo === 'clientes' && numero === 7) return
    }
    if (aoFazer(req.method, tipo)) return
    responder(200, { ok: true })
  })
  return new Promise((ok) => servidor.listen(porta, '127.0.0.1', () => ok(s)))
}
