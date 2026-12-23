import { conectar } from './banco.mjs'

async function lerSaldo(banco, clinica) {
  const { rows } = await banco.query('select saldo from creditos where clinica_id = $1', [clinica])
  return rows[0].saldo
}

export async function verSaldo(clinica) {
  const banco = await conectar()
  try { return { saldo: await lerSaldo(banco, clinica) } } finally { await banco.end() }
}

export async function gastarCredito(banco, clinica) {
  const saldo = await lerSaldo(banco, clinica)
  if (saldo < 1) throw Object.assign(new Error('sem créditos'), { status: 402 })
  await banco.query('update creditos set saldo = $2 where clinica_id = $1', [clinica, saldo - 1])
}

export async function somarCreditos(banco, clinica, quantos) {
  const saldo = await lerSaldo(banco, clinica)
  await banco.query('update creditos set saldo = $2 where clinica_id = $1', [clinica, saldo + quantos])
}
