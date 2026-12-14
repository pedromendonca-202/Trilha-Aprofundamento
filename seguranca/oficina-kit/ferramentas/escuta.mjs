// Servidor de escuta: mostra cada requisição que chega em http://localhost:4000 e não guarda nada.
// Quem chama é o ./balcao escuta, enquanto o Balcão (que traz o dele) não está na caixa.
import { createServer } from 'node:http'

const PORTA = Number(process.env.PORTA ?? 4000)
const hora = () => new Date().toLocaleTimeString('pt-BR')
// Sem os caracteres de controle, para o que o atacante manda não mexer no seu terminal.
const limpo = (s) => s.replace(/[\x00-\x08\x0b-\x1f\x7f-\x9f]/g, '?')

createServer(async (req, res) => {
  let corpo = ''
  for await (const p of req) { corpo += p; if (corpo.length > 20_000) break }
  if (req.url !== '/favicon.ico') {
    let url = req.url
    try { url = decodeURIComponent(url) } catch {}
    console.log(limpo(`${hora()}  ${req.method} ${req.url}`))
    if (url !== req.url) console.log(limpo(`          decodificado: ${url}`))
    if (corpo) console.log(limpo(`          corpo: ${corpo}`))
  }
  res.writeHead(200, { 'content-type': 'text/plain; charset=utf-8', 'access-control-allow-origin': '*' })
  res.end('Chegou na escuta.\n')
})
  .once('error', (e) => { console.error(e.code === 'EADDRINUSE' ? `A porta ${PORTA} já está em uso: a escuta deve estar aberta em outro terminal.` : e.message); process.exit(1) })
  .listen(PORTA, '127.0.0.1', () => console.log(`Escuta no ar em http://localhost:${PORTA}. Cada requisição aparece aqui. Ctrl+C encerra.`))
