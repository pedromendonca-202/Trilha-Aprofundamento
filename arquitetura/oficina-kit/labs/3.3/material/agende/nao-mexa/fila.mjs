// Não mexa. Uma fila guardada no próprio Postgres (pg-boss). Tarefa que falha volta; tarefa de um programa que caiu, também.
import { PgBoss } from 'pg-boss'
import { pool } from './banco.mjs'

const FILA = 'avisos-de-pagamento'
const boss = new PgBoss({ connectionString: process.env.BANCO_URL, superviseIntervalSeconds: 1, monitorIntervalSeconds: 1 })
boss.on('error', (e) => console.error('fila:', e.message))

export async function iniciarFila(processar) {
  await boss.start()
  // Depois de 4 s sem terminar, a tarefa é dada como perdida e volta para a fila.
  await boss.createQueue(FILA, { retryLimit: 10, retryDelay: 1, expireInSeconds: 4 })
  await boss.work(FILA, { localConcurrency: 10, pollingIntervalSeconds: 0.5 }, async ([t]) => {
    try { await processar(t.data) } catch (e) { console.error('trabalhador:', e.message); throw e }
  })
}

// Recebe o `cliente` da sua transação: a tarefa só existe se o resto da transação valer.
export async function enfileirar(cliente, tarefa) {
  if (typeof cliente?.query !== 'function') throw new Error('enfileirar(cliente, tarefa): falta o cliente da transação')
  await boss.send(FILA, tarefa, { db: { executeSql: (texto, valores) => cliente.query(texto, valores) } })
}

// Usado pelo cenário: a fila também entrega "pelo menos uma vez".
export async function repetirTarefas(quantas) {
  const { rows } = await pool.query("select data from pgboss.job where name = $1 and state = 'completed' order by created_on limit $2", [FILA, quantas])
  for (const { data } of rows) await boss.send(FILA, data)
  return rows.length
}

export const naFila = async () => (await pool.query("select count(*)::int as n from pgboss.job where name = $1 and state in ('created', 'retry', 'active')", [FILA])).rows[0].n
