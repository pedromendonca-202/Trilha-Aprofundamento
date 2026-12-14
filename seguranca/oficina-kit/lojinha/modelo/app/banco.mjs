// A ligação com o banco. O app entra como app_rw, que não é dona de nada.
import pg from 'pg'
export const banco = new pg.Pool({ connectionString: process.env.DATABASE_URL, max: 5 })
export const consultar = async (sql, valores) => (await banco.query(sql, valores)).rows
