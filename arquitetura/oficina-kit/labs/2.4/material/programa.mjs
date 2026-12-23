// NÃO MEXA. Um programa do Agendê: atende os módulos que recebeu e chama os outros pela rede.
//   node programa.mjs '{"porta":4240,"modulos":["agenda"],"onde":{"cobranca":4241},"depois":[],"fora":""}'
import http from 'node:http'

const { porta, modulos, onde, depois, fora } = JSON.parse(process.argv[2])
const agente = new http.Agent({ keepAlive: true })
const dormir = (ms) => new Promise((ok) => setTimeout(ok, ms))

// O que cada módulo faz por uma consulta marcada. O que importa aqui é que todos trabalham um pouco.
const trabalho = {
  agenda: () => ({ horario: '14:00' }),
  cobranca: () => ({ planoEmDia: true }),
  prontuario: () => ({ ficha: 'aberta' }),
  ia: () => ({ resumo: 'retorno, 14:00' }),
  aviso: () => ({ mensagem: 'enviada' }),
}
const PASSOS = ['cobranca', 'prontuario', 'ia', 'aviso']

// Um programa de verdade falha às vezes e engasga às vezes. Aqui, sorteio com semente: 1 pedido em 100 falha e 3 em 100 demoram
// 150 ms a mais. O azar é do programa, e não do módulo: quem atende cinco módulos numa peça só sorteia uma vez por pedido.
let semente = porta * 7919
const sorteio = () => {
  semente = (semente + 0x6d2b79f5) | 0
  let t = Math.imul(semente ^ (semente >>> 15), 1 | semente)
  t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t
  return ((t ^ (t >>> 14)) >>> 0) / 4294967296
}
async function azar() {
  const n = sorteio()
  if (n < 0.01) throw new Error('este programa falhou')
  if (n < 0.04) await dormir(150)
}

const conta = { saltosAntes: 0, saltosDepois: 0, pendentes: 0 }

function pelaRede(modulo) {
  return new Promise((ok, erro) => {
    const req = http.request({ host: '127.0.0.1', port: onde[modulo], path: `/${modulo}`, method: 'POST', agent: agente }, (res) => {
      res.resume()
      res.on('end', () => (res.statusCode === 200 ? ok() : erro(new Error(`${modulo} respondeu ${res.statusCode}`))))
    })
    req.on('error', erro)
    req.end()
  })
}
const executar = async (modulo, quando) => {
  if (modulos.includes(modulo)) {
    if (modulo === fora) throw new Error(`${modulo} está fora do ar`)
    return trabalho[modulo]()
  }
  if (quando) conta[quando]++
  return pelaRede(modulo)
}

const servidor = http.createServer(async (req, res) => {
  const responder = (status, corpo) => { res.writeHead(status, { 'content-type': 'application/json' }); res.end(JSON.stringify(corpo)) }
  if (req.url === '/conta') return responder(200, conta)
  const modulo = req.url.slice(1)
  try {
    await azar()
    if (modulo !== 'marcar') { await executar(modulo); return responder(200, {}) }
    trabalho.agenda()
    for (const passo of PASSOS.filter((p) => !depois.includes(p))) await executar(passo, 'saltosAntes')
    responder(200, { marcada: true })
  } catch (e) { return responder(500, { erro: e.message }) }
  // A resposta já saiu. O que falhar daqui para a frente precisa ficar anotado, para alguém refazer.
  for (const passo of PASSOS.filter((p) => depois.includes(p))) await executar(passo, 'saltosDepois').catch(() => conta.pendentes++)
})
servidor.listen(porta, '127.0.0.1')
