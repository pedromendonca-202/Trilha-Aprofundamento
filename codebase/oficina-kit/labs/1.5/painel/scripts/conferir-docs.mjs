// Confere se os documentos dizem a verdade. Roda com: npm run docs
// Hoje olha uma coisa só: todo `npm run X` citado existe no package.json.
import fs from 'node:fs'
import path from 'node:path'

const { scripts } = JSON.parse(fs.readFileSync('package.json', 'utf8'))

// Para quando esta conferência olhar caminhos: estes só existem depois de rodar ou configurar o projeto.
const NASCE_DEPOIS = ['dados/', '.env']

function documentos(pasta = '.') {
  return fs.readdirSync(pasta, { withFileTypes: true }).flatMap((d) => {
    if (d.name === 'node_modules' || d.name === '.git') return []
    const caminho = path.posix.join(pasta, d.name)
    return d.isDirectory() ? documentos(caminho) : d.name.endsWith('.md') ? [caminho] : []
  })
}

const erros = []
for (const doc of documentos()) {
  const texto = fs.readFileSync(doc, 'utf8')
  for (const [, nome] of texto.matchAll(/npm run ([\w:-]+)/g)) {
    if (!scripts[nome]) erros.push(`${doc}: o script "${nome}" não existe`)
  }
}

for (const erro of erros) console.error(erro)
console.log(erros.length ? `${erros.length} mentira(s) nos documentos` : 'documentos conferidos')
process.exitCode = erros.length ? 1 : 0
