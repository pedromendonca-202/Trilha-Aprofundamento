// É ESTE QUE VOCÊ MUDA (parte A).
//
// O dono da clínica clicou em "Comprar 100 créditos". O navegador dele repete o pedido, com a mesma chave, sempre que fica
// sem resposta ou recebe 409 ou 5xx.
//
//   chave       o cabeçalho Idempotency-Key do pedido
//   pedido      { clinica, creditos }
//   pool        o Postgres do Agendê (tabelas em tabelas.sql)
//   pagar       pagar({ clinica, centavos, chave }) cobra no provedor e devolve { id }. Se passar uma `chave`, o provedor
//               reconhece a repetição e devolve a cobrança que já fez. Depois de 250 ms sem resposta, lança um erro: a
//               cobrança pode ter acontecido ou não.
//   avisarFila  avisarFila(tx, { compra, clinica, creditos }) manda alguém creditar, dentro da transação `tx`
//
// Devolva { status, corpo }. Um erro lançado daqui vira 504 para o navegador.

export async function comprar({ chave, pedido, pool, pagar, avisarFila }) {
  const { clinica, creditos } = pedido
  const cobranca = await pagar({ clinica, centavos: creditos * 49 })
  const corpo = { cobranca: cobranca.id, creditos }

  const tx = await pool.connect()
  try {
    await tx.query('begin')
    await tx.query('insert into compras (chave, clinica, creditos, resposta) values ($1, $2, $3, $4) on conflict do nothing', [chave, clinica, creditos, corpo])
    await avisarFila(tx, { compra: chave, clinica, creditos })
    await tx.query('commit')
  } catch (e) {
    await tx.query('rollback')
    throw e
  } finally { tx.release() }
  return { status: 201, corpo }
}
