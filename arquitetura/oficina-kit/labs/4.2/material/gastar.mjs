// É ESTE QUE VOCÊ MUDA, no passo 3.
// Cada função gasta 1 crédito da clínica, se houver, e devolve 'gasto' ou 'sem saldo'.
import { setTimeout as pausa } from 'node:timers/promises'

// Como está no Agendê hoje. Deixe esta como está: ela é o "antes" da sua medida.
export async function ingenua(pool, clinicaId) {
  const { rows: [conta] } = await pool.query('select saldo from creditos where clinica_id = $1', [clinicaId])
  if (conta.saldo < 1) return 'sem saldo'
  await pausa(20) // o app faz outras coisas aqui; a pausa existe para a corrida aparecer em toda máquina
  await pool.query('update creditos set saldo = $2 where clinica_id = $1', [clinicaId, conta.saldo - 1])
  return 'gasto'
}

// Um UPDATE só, com a condição dentro dele.
export async function condicional(pool, clinicaId) {
  throw new Error('ainda não escrita')
}

// Ler travando a linha, decidir e gravar, tudo na mesma transação e na mesma conexão.
export async function trava(pool, clinicaId) {
  throw new Error('ainda não escrita')
}

// Ler, decidir e gravar em Serializable, repetindo a transação quando o banco pedir.
export async function serializavel(pool, clinicaId) {
  throw new Error('ainda não escrita')
}
