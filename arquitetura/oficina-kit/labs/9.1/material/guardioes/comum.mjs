// Não mexa. O que os guardiões usam em comum.
import fs from 'node:fs'
import path from 'node:path'
import { createHash } from 'node:crypto'
import { fileURLToPath, pathToFileURL } from 'node:url'
import pg from 'pg'

export const RAIZ = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..')
export const ler = (arquivo) => fs.readFileSync(path.join(RAIZ, arquivo), 'utf8').replace(/\r\n/g, '\n')
export const lerJson = (arquivo) => JSON.parse(ler(arquivo))

// Cada problema vira uma linha, e basta um para reprovar.
export function terminar(problemas) {
  for (const p of problemas) console.log(p)
  process.exitCode = problemas.length ? 1 : 0
}

// A gravação tem o nome da impressão digital do prompt: mudou uma vírgula do prompt, é outra gravação.
export const digital = (texto) => createHash('sha256').update(texto.replace(/\r\n/g, '\n')).digest('hex').slice(0, 12)

export const migracoes = () => fs.readdirSync(path.join(RAIZ, 'banco', 'migracoes')).filter((f) => f.endsWith('.sql')).sort()

// Cria um banco vazio, aplica todas as migrações na ordem, entrega uma conexão e joga o banco fora no fim.
// Na sua máquina ele sobe o Postgres da oficina. No CI, usa o que estiver em BANCO_URL.
export async function comBanco(fazer) {
  const servidor = process.env.BANCO_URL ? null : await subirLocal()
  const url = process.env.BANCO_URL ?? servidor.url
  const nome = `guardiao_${process.pid}_${Date.now()}`
  const chefe = new pg.Client({ connectionString: url })
  await chefe.connect()
  try {
    await chefe.query(`create database ${nome}`)
    const endereco = new URL(url)
    endereco.pathname = `/${nome}`
    const banco = new pg.Client({ connectionString: endereco.href })
    await banco.connect()
    try {
      for (const m of migracoes()) {
        try { await banco.query(ler(`banco/migracoes/${m}`)) } catch (e) { throw new Error(`a migração ${m} não aplicou: ${e.message}`) }
      }
      return await fazer(banco)
    } finally { await banco.end() }
  } finally {
    await chefe.query(`drop database if exists ${nome} with (force)`)
    await chefe.end()
    await servidor?.parar()
  }
}

export async function subirLocal() {
  let pasta = RAIZ
  while (!fs.existsSync(path.join(pasta, 'apoio', 'postgres.mjs'))) {
    if (path.dirname(pasta) === pasta) throw new Error('não achei o Postgres da oficina. Fora dela, diga em BANCO_URL qual banco de teste usar')
    pasta = path.dirname(pasta)
  }
  const { iniciarPostgres } = await import(pathToFileURL(path.join(pasta, 'apoio', 'postgres.mjs')).href)
  return iniciarPostgres({ pasta: path.join(RAIZ, '.dados', 'pg'), porta: 4919 })
}
