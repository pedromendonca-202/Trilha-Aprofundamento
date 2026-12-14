// Aplica num banco as migrations que ainda não passaram por ele. A versão é o número no começo do nome do arquivo.
import fs from 'node:fs'
import path from 'node:path'
import { DatabaseSync } from 'node:sqlite'
import { fileURLToPath } from 'node:url'

const PASTA = path.join(import.meta.dirname, '..', 'migrations')

export function migrar(banco, pasta = PASTA) {
  banco.exec('CREATE TABLE IF NOT EXISTS historico (versao TEXT PRIMARY KEY)')
  const aplicadas = new Set(banco.prepare('SELECT versao FROM historico').all().map((l) => l.versao))
  const novas = []
  for (const arquivo of fs.readdirSync(pasta).filter((a) => a.endsWith('.sql')).sort()) {
    const versao = arquivo.split('_')[0]
    if (aplicadas.has(versao)) continue
    banco.exec('BEGIN')
    try {
      banco.exec(fs.readFileSync(path.join(pasta, arquivo), 'utf8'))
      banco.prepare('INSERT INTO historico (versao) VALUES (?)').run(versao)
      banco.exec('COMMIT')
    } catch (erro) {
      banco.exec('ROLLBACK')
      throw new Error(`${arquivo}: ${erro.message}`)
    }
    aplicadas.add(versao)
    novas.push(arquivo)
  }
  return { novas, versao: [...aplicadas].sort().at(-1) }
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  if (!process.argv[2]) {
    console.error('uso: node ferramentas/migrar.mjs ../producao.db')
    process.exit(2)
  }
  const banco = new DatabaseSync(process.argv[2])
  try {
    const { novas, versao } = migrar(banco)
    for (const arquivo of novas) console.log(`aplicada ${arquivo}`)
    console.log(`banco em dia, versão ${versao}`)
  } catch (erro) {
    console.error(`PAROU em ${erro.message}`)
    process.exitCode = 1
  } finally {
    banco.close()
  }
}
