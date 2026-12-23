// Não mexa. O que as ferramentas dividem.
import path from 'node:path'
import { iniciarPostgres } from '../../../apoio/postgres.mjs'
import { iniciarLlmFalso } from '../../../apoio/llm-falso.mjs'
import { subirTudo } from './ambiente.mjs'

export const LAB = path.join(import.meta.dirname, '..')
export const REPO = path.join(LAB, 'prontinho')

export const abrir = (opcoes = {}) => subirTudo({ repo: REPO, pasta: path.join(LAB, '.dados', 'pg'), iniciarPostgres, iniciarLlmFalso, ...opcoes })

// Sobe tudo, faz o que foi pedido e fecha.
export async function usar(fazer, opcoes) {
  let amb
  try {
    amb = await abrir(opcoes)
    if (amb.erroDaMigration) console.log(`Atenção: a migration nova falhou. ${amb.erroDaMigration}\n`)
    await fazer(amb)
  } catch (e) {
    console.error(`Não deu: ${e.message}`)
    process.exitCode = 1
  } finally { await amb?.parar() }
}
