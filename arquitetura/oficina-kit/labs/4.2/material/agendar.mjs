// É ESTE QUE VOCÊ MUDA, no passo 4.
// Marca um horário e devolve 'marcado', ou 'ocupado' se ele encosta em outro que ainda vale.
import { setTimeout as pausa } from 'node:timers/promises'

export async function agendar(pool, { profissionalId, inicio, fim }) {
  const { rows: [{ ocupados }] } = await pool.query(
    `select count(*)::int as ocupados from agendamentos
      where profissional_id = $1 and estado <> 'cancelado' and inicio < $3 and fim > $2`,
    [profissionalId, inicio, fim],
  )
  if (ocupados > 0) return 'ocupado'
  await pausa(20) // como em gastar.mjs: só para a corrida aparecer em toda máquina
  await pool.query('insert into agendamentos (profissional_id, inicio, fim) values ($1, $2, $3)', [profissionalId, inicio, fim])
  return 'marcado'
}
