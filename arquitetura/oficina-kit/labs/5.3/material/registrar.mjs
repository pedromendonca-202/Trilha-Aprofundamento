// É ESTE QUE VOCÊ MUDA (parte A).
//
// Uma clínica nova é gravada no banco, e o resto do Agendê fica sabendo por um aviso na fila "clinica-criada".
//   pool   o Postgres do Agendê. Para uma transação: const tx = await pool.connect(), tx.query('begin') ... tx.release()
//   boss   a fila (pg-boss), que mora no mesmo Postgres. boss.send(fila, dados, opcoes)
//          Com opcoes = { db: { executeSql: (texto, valores) => tx.query(texto, valores) } }, o envio usa a sua transação.

export async function registrar(clinica, { pool, boss }) {
  await pool.query("insert into clinicas (id, estado) values ($1, 'criando')", [clinica])
  await boss.send('clinica-criada', { clinica })
}
