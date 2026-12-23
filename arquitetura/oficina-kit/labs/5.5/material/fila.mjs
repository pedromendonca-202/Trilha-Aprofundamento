// É ESTE QUE VOCÊ MUDA. A fila entre a API e o worker: os dois processos usam este arquivo.
import { PgBoss } from 'pg-boss'

export const FILA = 'responder'
export async function abrirFila() {
  const boss = new PgBoss({ connectionString: 'postgres://postgres@127.0.0.1:4559/postgres', max: 4 })
  boss.on('error', (e) => console.error('pg-boss:', e.message))
  await boss.start()
  await boss.createQueue(FILA)
  return boss
}
