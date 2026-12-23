// NÃO MEXA. Sobe um Postgres só deste laboratório e monta as tabelas do esquema.sql, do zero, a cada execução.
import fs from 'node:fs'
import path from 'node:path'
import { iniciarPostgres } from '../../apoio/postgres.mjs'

const aqui = import.meta.dirname

export async function abrirBanco() {
  const banco = await iniciarPostgres({ pasta: path.join(aqui, '.dados', 'pg'), porta: 4429, zerar: true })
  await banco.sql(fs.readFileSync(path.join(aqui, 'esquema.sql'), 'utf8'))
  return banco
}
