// NÃO MEXA. A manutenção que dá errado: node manutencao.mjs
import path from 'node:path'
import pg from 'pg'
import { acidente, agora } from './nao-mexa/cenario.mjs'

const banco = {
  async sql(texto) {
    const c = new pg.Client('postgres://postgres@127.0.0.1:4579/postgres')
    await c.connect()
    try { return (await c.query(texto)).rows } finally { await c.end() }
  },
}
try {
  const { instante, apagados } = await acidente(banco, path.join(import.meta.dirname, '.dados', 'aula'))
  console.log(`${instante}  começou a limpeza de pacientes inativos da aurora`)
  console.log(`${agora()}  pronto: ${apagados} pacientes apagados`)
} catch (e) {
  console.error(e.code === 'ECONNREFUSED' ? 'A produção não está de pé. Em outra janela, nesta pasta: node producao.mjs' : e.message)
  process.exitCode = 1
}
