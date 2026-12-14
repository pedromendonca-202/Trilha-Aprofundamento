// Quantas vezes cada arquivo mudou, por quantas pessoas, quando foi a última e quantas linhas ele tem hoje. Só lê.
import { execFileSync } from 'node:child_process'
import fs from 'node:fs'

const log = execFileSync('git', ['log', '--format=@%an|%cs', '--name-only'], { encoding: 'utf8', windowsHide: true })
const arquivos = new Map()
let pessoa = ''
let dia = ''
for (const linha of log.split('\n')) {
  if (linha.startsWith('@')) [pessoa, dia] = linha.slice(1).split('|')
  else if (linha && fs.existsSync(linha)) {
    const a = arquivos.get(linha) ?? { vezes: 0, pessoas: new Set(), ultima: dia }
    a.vezes++
    a.pessoas.add(pessoa)
    arquivos.set(linha, a)
  }
}
console.log('mudanças  pessoas  última       linhas  arquivo')
for (const [nome, a] of [...arquivos].sort((x, y) => y[1].vezes - x[1].vezes || x[0].localeCompare(y[0]))) {
  const linhas = fs.readFileSync(nome, 'utf8').split('\n').length - 1
  console.log(`${String(a.vezes).padStart(8)}  ${String(a.pessoas.size).padStart(7)}  ${a.ultima}  ${String(linhas).padStart(6)}  ${nome}`)
}
