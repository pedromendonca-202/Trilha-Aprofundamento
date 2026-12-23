import pg from 'pg'

export async function conectar() {
  const banco = new pg.Client({ connectionString: process.env.BANCO_URL })
  await banco.connect()
  return banco
}
