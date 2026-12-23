// NÃO MEXA. Um worker. Rodam dois iguais. Cada resumo leva 300 ms, e o começo e o fim ficam anotados na tabela execucoes.
import pg from 'pg'
import { FILA, OPCOES_DO_WORKER } from '../fila.mjs'
import { abrirFila, BANCO } from './banco.mjs'

const pool = new pg.Pool({ connectionString: BANCO, max: 6 })
const boss = await abrirFila()
await boss.work(FILA, { pollingIntervalSeconds: 0.5, burstWhenBatchFull: true, ...OPCOES_DO_WORKER }, async ([job]) => {
  const { rows: [{ id }] } = await pool.query('insert into execucoes (clinica) values ($1) returning id', [job.data.clinica])
  await new Promise((ok) => setTimeout(ok, 300)) // aqui estaria a chamada ao LLM
  await pool.query('update execucoes set fim = clock_timestamp() where id = $1', [id])
})
console.log('worker pronto')
