// NÃO MEXA. Grava e lê como uma pessoa faria, e conta o que apareceu.
//   node provar.mjs               com a réplica 2 segundos atrás
//   node provar.mjs --atraso 6    num dia ruim, com a réplica 6 segundos atrás
//   node provar.mjs --lsn         só mostra a réplica alcançando o primário
import { abrirBancos } from './bancos.mjs'
import { iniciarServidor, novoNavegador } from './servidor.mjs'
import * as leitura from './leitura.mjs'

const dormir = (ms) => new Promise((ok) => setTimeout(ok, ms))
const i = process.argv.indexOf('--atraso')
const atraso = i > 0 ? Number(process.argv[i + 1]) : 2
if (!(atraso >= 0 && atraso <= 20)) { console.error('Use --atraso com um número de 0 a 20'); process.exit(1) }

console.log('Subindo o primário e a réplica (alguns segundos)...')
const bancos = await abrirBancos()
await bancos.atraso(atraso)
const { primario, replica } = bancos

if (process.argv.includes('--lsn')) {
  await primario.sql("insert into agendamentos (cliente) values ('Dora')")
  const [{ lsn }] = await primario.sql('select pg_current_wal_insert_lsn() as lsn')
  const inicio = Date.now()
  console.log(`\nO primário gravou Dora. Posição do log dele: ${lsn}\n`)
  for (let linhas = 0; linhas === 0;) {
    const [r] = await replica.sql('select pg_last_wal_receive_lsn() as recebeu, pg_last_wal_replay_lsn() as aplicou, (select count(*)::int from agendamentos) as linhas')
    linhas = r.linhas
    console.log(`${((Date.now() - inicio) / 1000).toFixed(1)} s   réplica recebeu até ${r.recebeu}, aplicou até ${r.aplicou}, e enxerga ${linhas} linha(s)`)
    await dormir(500)
  }
} else {
  const servidor = await iniciarServidor({ primario, replica, leitura })
  let apareceu = 0, daReplica = 0
  for (let n = 1; n <= 10; n++) {
    const pessoa = novoNavegador(servidor.url)
    const { id } = await pessoa.marcar(`cliente ${n}`)
    const { corpo, de } = await pessoa.listar()
    const viu = corpo.some((a) => a.id === id)
    if (viu) apareceu++
    if (n <= 3) console.log(`pessoa ${n}: marcou o ${id}, recarregou a lista (lida ${de === 'primario' ? 'do primário' : 'da réplica'}) e ${viu ? 'viu' : 'NÃO VIU'} o que marcou`)
  }
  for (let n = 1; n <= 10; n++) if ((await novoNavegador(servidor.url).listar()).de === 'replica') daReplica++
  const calma = novoNavegador(servidor.url)
  const { id } = await calma.marcar('cliente que volta depois')
  await dormir(Math.max(0, atraso * 1000 - 1000))
  const quase = (await calma.listar()).corpo.some((a) => a.id === id)
  await dormir(2500)
  const depois = await calma.listar()
  console.log(`
Quem acabou de gravar viu o que gravou:          ${apareceu} de 10
Quem não gravou nada leu da réplica:             ${daReplica} de 10
Um segundo antes de a réplica alcançar, viu:     ${quase ? 'sim' : 'NÃO'}
Depois que ela alcançou, voltou a ler da réplica: ${depois.de === 'replica' ? 'sim' : 'NÃO'}`)
  await servidor.parar()
}
await bancos.parar()
process.exit()
