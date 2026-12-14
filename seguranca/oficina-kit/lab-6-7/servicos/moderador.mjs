// O "modelo que modera", de mentira. Normal: recusa texto com a palavra "ofensa" e aprova o resto.
// POST /modo com um destes no corpo troca o comportamento: normal, fora, lento, estranho.
import { createServer } from 'node:http'
let modo = 'normal'
createServer(async (req, res) => {
  let texto = ''
  for await (const parte of req) texto += parte
  if (req.url === '/modo') {
    if (['normal', 'fora', 'lento', 'estranho'].includes(texto)) modo = texto
    return res.end(modo + '\n')
  }
  if (modo === 'fora') return req.socket.destroy()          // a conexão cai
  if (modo === 'lento') return                              // aceita o pedido e não responde
  res.setHeader('content-type', 'application/json')
  res.end(JSON.stringify(modo === 'estranho' ? { veredito: 'ok' } : { aprovado: !/ofensa/i.test(texto) }))
}).listen(4672, () => console.log('moderador de pé'))
