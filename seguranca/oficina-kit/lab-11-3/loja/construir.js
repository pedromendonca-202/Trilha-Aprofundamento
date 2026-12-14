// Faz o papel do "npm ci" com pacote privado seguido do "npm run build": sem o token do registro, o build para.
const { mkdirSync, writeFileSync } = require('node:fs')
if (!process.env.NPM_TOKEN) { console.error('construir.js: falta NPM_TOKEN, o token do registro privado'); process.exit(1) }
mkdirSync('dist', { recursive: true })
writeFileSync('dist/vitrine.json', JSON.stringify([{ nome: 'Pão de mel', preco: '6,00' }, { nome: 'Bolo de fubá', preco: '28,00' }]))
console.log('dist/vitrine.json gravado')
