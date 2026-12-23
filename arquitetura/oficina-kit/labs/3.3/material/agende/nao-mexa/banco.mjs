// Não mexa.
import pg from 'pg'

export const pool = new pg.Pool({ connectionString: process.env.BANCO_URL, max: 10 })
pool.on('error', () => {})

export async function emTransacao(fazer) {
  const cliente = await pool.connect()
  try {
    await cliente.query('begin')
    const r = await fazer(cliente)
    await cliente.query('commit')
    return r
  } catch (e) {
    await cliente.query('rollback').catch(() => {})
    throw e
  } finally {
    cliente.release()
  }
}
