// Monta a parte pública do conteúdo, para o repositório aberto da Farol.
//   node exportar.mjs <origem> <destino>
import fs from 'node:fs'
import path from 'node:path'

const [origem, destino] = process.argv.slice(2)
if (!origem || !destino) { console.error('Use: node exportar.mjs <origem> <destino>'); process.exit(2) }

// O que não pode sair.
const PROIBIDO = ['gabarito.md', '.env', 'provas']

fs.rmSync(destino, { recursive: true, force: true })
let n = 0
for (const arquivo of fs.readdirSync(origem, { recursive: true })) {
  const de = path.join(origem, arquivo)
  if (fs.statSync(de).isDirectory()) continue
  if (arquivo.split(path.sep).some((parte) => PROIBIDO.includes(parte))) continue
  const para = path.join(destino, arquivo)
  fs.mkdirSync(path.dirname(para), { recursive: true })
  fs.copyFileSync(de, para)
  n++
}
console.log(`${n} arquivos exportados para ${destino}`)
