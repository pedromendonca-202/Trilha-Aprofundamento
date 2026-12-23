// NÃO MEXA. Sobe tudo, aumenta a taxa de chegada em degraus e procura o joelho.
//   node medir.mjs antes       grava resultados/antes.json
//   node medir.mjs depois      grava resultados/depois.json
//   node medir.mjs usuarios    o mesmo servidor, medido dos dois jeitos: com quem espera a resposta e com taxa fixa
import fs from 'node:fs'
import path from 'node:path'
import { carga } from '../../apoio/carga.mjs'
import { comSistema, agenda } from './nao-mexa/medidas.mjs'

const nome = process.argv[2]
if (!['antes', 'depois', 'usuarios'].includes(nome)) { console.error('Use: node medir.mjs antes | depois | usuarios'); process.exit(1) }
const DEGRAUS = [10, 20, 40, 60, 80, 120, 160, 240, 320]
const ms = (x) => `${Math.round(x)} ms`.padStart(9)

await comSistema(async ({ banco }) => {
  await carga({ pedido: agenda, taxa: 5, segundos: 1 }) // aquecimento
  if (nome === 'usuarios') {
    const f = await carga({ pedido: agenda, usuarios: 5, segundos: 6 })
    console.log(`5 usuários que esperam a resposta: ${f.porSegundo.toFixed(0)} pedidos/s, p95 ${Math.round(f.p95)} ms, ${f.total - f.boas} erros`)
    const r = await carga({ pedido: agenda, taxa: 80, segundos: 6, limiteMs: 60_000 })
    console.log(`80 pedidos/s, esperando ou não:    p50 ${Math.round(r.p50)} ms, p95 ${Math.round(r.p95)} ms, ${r.total - r.boas} erros`)
    return
  }
  const linhas = []
  let joelho = 0
  console.log(' pedidos/s      p50       p95       p99    erros   conexões abertas')
  for (const taxa of DEGRAUS) {
    const sessoes = async () => Number((await banco.sql("select sessions from pg_stat_database where datname = 'postgres'"))[0].sessions)
    const antes = await sessoes()
    const r = await carga({ pedido: agenda, taxa, segundos: 4, limiteMs: 5000 })
    const linha = { taxa, p50: r.p50, p95: r.p95, p99: r.p99, erros: r.total - r.boas, total: r.total, conexoes: await sessoes() - antes }
    linhas.push(linha)
    console.log(`${String(taxa).padStart(10)}${ms(r.p50)} ${ms(r.p95)} ${ms(r.p99)} ${String(linha.erros).padStart(8)} ${String(linha.conexoes).padStart(12)}`)
    if (r.p95 > 300 || linha.erros > r.total * 0.01) break // passou do joelho: não adianta martelar
    joelho = taxa
  }
  console.log(`\nJoelho: ${joelho} pedidos/s é o maior degrau com p95 até 300 ms e menos de 1% de erro${joelho === DEGRAUS.at(-1) ? ' (e a escada acabou antes dele)' : ''}`)
  fs.mkdirSync(path.join(import.meta.dirname, 'resultados'), { recursive: true })
  fs.writeFileSync(path.join(import.meta.dirname, 'resultados', `${nome}.json`), JSON.stringify({ joelho, linhas }, null, 2))
})
process.exit()
