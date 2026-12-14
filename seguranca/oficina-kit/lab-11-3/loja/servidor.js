// A loja: lê o que o build gravou e guarda um contador de visitas em disco.
const { createServer } = require('node:http')
const { readFileSync, writeFileSync } = require('node:fs')
const { tmpdir } = require('node:os')
const { join } = require('node:path')

const itens = JSON.parse(readFileSync(join(__dirname, 'dist', 'vitrine.json'), 'utf8'))
const contador = join(tmpdir(), 'visitas.txt')
let visitas = 0
writeFileSync(contador, '0')

createServer((_req, res) => {
  writeFileSync(contador, String(++visitas))
  res.setHeader('content-type', 'text/html; charset=utf-8')
  res.end(`<h1>Vitrine</h1><ul>${itens.map((i) => `<li>${i.nome}: R$ ${i.preco}</li>`).join('')}</ul><p>Visita ${visitas}</p>\n`)
}).listen(8080, () => console.log('loja na porta 8080'))
process.on('SIGTERM', () => process.exit(0))
