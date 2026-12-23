// NÃO MEXA. Uma fila mínima numa tabela do Postgres, para ver o mecanismo inteiro. Em produção, use o pg-boss, da 5.2.
const dormir = (ms) => new Promise((ok) => setTimeout(ok, ms))

export const enfileirar = (pool, dados) => pool.query('insert into fila (dados) values ($1)', [dados])

// `quantos` consumidores, cada um pegando um item por vez. O item só sai da tabela quando `fazer` termina: se o processo
// morrer no meio, a trava some com a conexão e outro consumidor pega o mesmo item. SKIP LOCKED: ninguém espera pelo item
// que o vizinho já pegou. Cada consumidor segura uma conexão do pool enquanto trabalha.
export function consumir(pool, quantos, fazer) {
  const um = async () => {
    for (;;) {
      let c
      try {
        c = await pool.connect()
        await c.query('begin')
        const { rows: [item] } = await c.query('select id, dados from fila order by id for update skip locked limit 1')
        if (item) {
          await fazer(item.dados)
          await c.query('delete from fila where id = $1', [item.id])
        }
        await c.query('commit')
        c.release()
        if (!item) await dormir(100)
      } catch (e) {
        console.error('o consumidor vai tentar de novo:', e.message)
        c?.release(true)
        await dormir(300)
      }
    }
  }
  for (let i = 0; i < quantos; i++) um()
}
