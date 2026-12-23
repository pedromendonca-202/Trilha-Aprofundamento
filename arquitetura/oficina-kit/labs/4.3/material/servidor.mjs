// NÃO MEXA. A API da agenda: grava no primário e pergunta ao leitura.mjs de onde ler.
//   POST /agendamentos  {"cliente":"Dora"}     grava no primário
//   GET  /agendamentos                          devolve a lista e diz, em x-lido-de, de qual banco ela veio
import http from 'node:http'

export async function iniciarServidor({ porta = 4430, primario, replica, leitura }) {
  const pools = { primario: primario.pool({ max: 5 }), replica: replica.pool({ max: 5 }) }
  const servidor = http.createServer(async (req, res) => {
    const enviar = (status, corpo, cab = {}) => { res.writeHead(status, { 'content-type': 'application/json; charset=utf-8', ...cab }); res.end(JSON.stringify(corpo)) }
    try {
      let bruto = ''
      for await (const d of req) bruto += d
      if (req.url !== '/agendamentos') return enviar(404, { erro: 'só /agendamentos' })
      if (req.method === 'POST') {
        const { rows: [novo] } = await pools.primario.query('insert into agendamentos (cliente) values ($1) returning id, cliente', [JSON.parse(bruto).cliente])
        const recado = await leitura.aoGravar({ primario: pools.primario })
        return enviar(201, novo, recado ? { 'set-cookie': `recado=${encodeURIComponent(recado)}; Path=/; HttpOnly; SameSite=Lax` } : {})
      }
      const cookie = /(?:^|;\s*)recado=([^;]+)/.exec(req.headers.cookie ?? '')?.[1]
      const banco = await leitura.deOndeLer({ recado: cookie ? decodeURIComponent(cookie) : null, replica: pools.replica })
      if (!pools[banco]) return enviar(500, { erro: `deOndeLer devolveu ${JSON.stringify(banco)}, e só pode ser 'primario' ou 'replica'` })
      const { rows } = await pools[banco].query('select id, cliente from agendamentos order by id')
      enviar(200, rows, { 'x-lido-de': banco })
    } catch (e) { enviar(500, { erro: e.message }) }
  })
  await new Promise((ok, erro) => servidor.once('error', erro).listen(porta, '127.0.0.1', ok))
  return { url: `http://127.0.0.1:${porta}/agendamentos`, parar: () => new Promise((ok) => { servidor.closeAllConnections(); servidor.close(ok) }) }
}

// Um navegador de mentira: guarda o cookie que recebe e o devolve nos pedidos seguintes.
export function novoNavegador(url) {
  let cookie = null
  const pedir = async (opcoes = {}) => {
    const r = await fetch(url, { ...opcoes, headers: cookie ? { cookie } : {} })
    const recebido = r.headers.get('set-cookie')
    if (recebido) cookie = recebido.split(';')[0]
    const corpo = await r.json()
    if (!r.ok) throw new Error(corpo.erro)
    return { corpo, de: r.headers.get('x-lido-de') }
  }
  return { marcar: async (cliente) => (await pedir({ method: 'POST', body: JSON.stringify({ cliente }) })).corpo, listar: () => pedir() }
}
