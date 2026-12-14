// Faz com os arquivos de cliente/ o que o "next build" faz: troca process.env.NEXT_PUBLIC_X pelo valor do .env e
// grava o resultado onde o navegador baixa. Variável sem o prefixo vira undefined. Não precisa mexer aqui.
import { createHash } from 'node:crypto'
import { mkdirSync, readFileSync, readdirSync, writeFileSync } from 'node:fs'
import { join } from 'node:path'
import { parseEnv } from 'node:util'

const env = parseEnv(readFileSync('.env', 'utf8'))
const saida = join(process.env.SAIDA, 'chunks')
mkdirSync(saida, { recursive: true })
const paginas = readdirSync('cliente').filter((f) => f.endsWith('.js')).sort()
const scripts = paginas.map((f) => {
  const js = readFileSync(join('cliente', f), 'utf8')
    .replace(/^\s*\/\/.*\n/gm, '')
    .replace(/process\.env\.(\w+)/g, (_, nome) => (nome.startsWith('NEXT_PUBLIC_') ? JSON.stringify(env[nome]) : 'undefined'))
  const nome = `${f.slice(0, -3)}-${createHash('sha256').update(js).digest('hex').slice(0, 12)}.js`
  writeFileSync(join(saida, nome), js)
  return `<script src="/_next/static/chunks/${nome}" defer></script>`
})
writeFileSync(join(process.env.SAIDA, 'index.html'), `<!doctype html><html lang="pt-BR"><meta charset="utf-8"><title>Painel da loja</title>
<h1>Painel da loja</h1><p id="hoje">Carregando...</p><button id="exportar">Exportar pedidos</button><pre id="csv"></pre>
${scripts.join('\n')}</html>`)
