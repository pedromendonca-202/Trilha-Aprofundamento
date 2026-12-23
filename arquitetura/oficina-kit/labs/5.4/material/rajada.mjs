// NÃO MEXA. Virada do mês: 40 clínicas pedem o relatório no mesmo segundo.
import { carga } from '../../apoio/carga.mjs'
import { comSistema } from './nao-mexa/medidas.mjs'

const dormir = (ms) => new Promise((ok) => setTimeout(ok, ms))
await comSistema(async ({ banco, pdf }) => {
  const inicio = performance.now()
  const r = await carga({ pedido: (i) => ({ alvo: `http://127.0.0.1:4540/relatorios?clinica=${1 + i}`, metodo: 'POST' }), taxa: 40, segundos: 1 })
  console.log(`${r.total} pedidos em 1 s: ${r.boas} aceitos, ${r.total - r.boas} com erro | p95 da resposta ${Math.round(r.p95)} ms | o serviço de PDF recusou ${pdf.recusados}`)
  for (;;) {
    const [{ prontos, na_fila }] = await banco.sql('select (select count(*)::int from relatorios where pronto) as prontos, (select count(*)::int from fila) as na_fila')
    console.log(`  ${((performance.now() - inicio) / 1000).toFixed(1)} s  prontos: ${prontos}  na fila: ${na_fila}`)
    if (!na_fila || performance.now() - inicio > 20_000) break
    await dormir(1000)
  }
})
process.exit()
