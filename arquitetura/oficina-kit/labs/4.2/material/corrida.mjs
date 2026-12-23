// NÃO MEXA. Dispara pedidos ao mesmo tempo e conta o que sobrou no banco.
//   node corrida.mjs creditos     50 pedidos, saldo 10, em cada técnica de gastar.mjs; depois, a vazão
//   node corrida.mjs agenda       20 pares de horários que se sobrepõem
import * as tecnicas from './gastar.mjs'
import { agendar } from './agendar.mjs'
import { abrirBanco } from './banco.mjs'

const qual = process.argv[2]
if (!['creditos', 'agenda'].includes(qual)) {
  console.error('Rode: node corrida.mjs creditos   ou   node corrida.mjs agenda')
  process.exit(1)
}
const banco = await abrirBanco()

if (qual === 'creditos') {
  const disparar = async (pool, gastar, pedidos, saldo) => {
    await banco.sql('insert into creditos values (1, $1) on conflict (clinica_id) do update set saldo = excluded.saldo', [saldo])
    const inicio = performance.now()
    const r = await Promise.allSettled(Array.from({ length: pedidos }, () => gastar(pool, 1)))
    const ms = performance.now() - inicio
    const [{ saldo: sobrou }] = await banco.sql('select saldo from creditos where clinica_id = 1')
    return { gastos: r.filter((x) => x.value === 'gasto').length, erro: r.find((x) => x.reason)?.reason.message, sobrou, porSegundo: Math.round((pedidos / ms) * 1000) }
  }
  const linhas = []
  for (const nome of ['ingenua', 'condicional', 'trava', 'serializavel']) {
    const pool = banco.pool({ max: 20, connectionTimeoutMillis: 15_000, statement_timeout: 10_000, idle_in_transaction_session_timeout: 5_000 })
    await Promise.all(Array.from({ length: 20 }, () => pool.query('select 1')))
    const r = await disparar(pool, tecnicas[nome], 50, 10)
    if (r.erro) { linhas.push({ 'técnica': nome, gastos: '-', 'saldo final': '-', 'pedidos/s': r.erro }); continue }
    // A vazão se mede com saldo de sobra, para todo pedido gastar de verdade. A fila é longa, e numa máquina lenta 15 s não bastam.
    pool.options.connectionTimeoutMillis = 45_000
    const v = await disparar(pool, tecnicas[nome], 1000, 1000)
    linhas.push({ 'técnica': nome, gastos: r.gastos, 'saldo final': r.sobrou, 'pedidos/s': v.erro ?? v.porSegundo })
  }
  console.log('50 pedidos ao mesmo tempo, com saldo 10. A última coluna usa 1000 pedidos na mesma linha.')
  console.table(Object.fromEntries(linhas.map(({ 'técnica': t, ...resto }) => [t, resto])))
} else {
  const pool = banco.pool({ max: 20 })
  const hora = (h, m) => `2027-03-10T${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}:00-03:00`
  const contagem = { 'só um entrou': 0, 'os dois entraram': 0, 'nenhum entrou': 0, 'deu erro': 0 }
  for (let p = 1; p <= 20; p++) {
    await Promise.all([pool.query('select pg_sleep(0.01)'), pool.query('select pg_sleep(0.01)')]) // as duas conexões já abertas
    const r = await Promise.allSettled([
      agendar(pool, { profissionalId: p, inicio: hora(10, 0), fim: hora(10, 30) }),
      agendar(pool, { profissionalId: p, inicio: hora(10, 15), fim: hora(10, 45) }),
    ])
    const erro = r.find((x) => x.reason)?.reason
    if (erro && !contagem['deu erro']) console.log(`Primeiro erro: ${erro.code ?? ''} ${erro.message}`)
    contagem[erro ? 'deu erro' : ['nenhum entrou', 'só um entrou', 'os dois entraram'][r.filter((x) => x.value === 'marcado').length]]++
  }
  console.log('20 pares de pedidos simultâneos, 10:00 a 10:30 contra 10:15 a 10:45:')
  console.table(contagem)
}
await banco.parar()
process.exit()
