// É ESTE QUE VOCÊ MUDA (parte A).
//
// Quem recebe o aviso da fila e soma os créditos. A fila entrega cada aviso uma ou mais vezes.
// `tx` é uma transação já aberta: o que você fizer com ela entra tudo junto ou não entra.

export async function creditar({ compra, clinica, creditos }, tx) {
  await tx.query('update clinicas set creditos = creditos + $2 where id = $1', [clinica, creditos])
}
