// NÃO MEXA. A manhã de segunda: 120 painéis por segundo, de 200 clínicas, e 10 marcações por segundo, enquanto se conta o banco.
import { carga, percentil } from '../../apoio/carga.mjs'

export async function medir({ url, banco, segundos }) {
  const paineis = []
  let maximo = 0, medindo = true
  const olhar = (async () => { while (medindo) { maximo = Math.max(maximo, await banco.paineisAgora()); await new Promise((ok) => setTimeout(ok, 50)) } })()
  const acao = async (i) => {
    const inicio = performance.now()
    const r = await fetch(`${url}/painel/${((i * 37) % 200) + 1}`)
    const corpo = await r.json()
    paineis.push({ status: r.status, de: r.headers.get('x-cache'), idade: corpo.lidoEm ? Date.now() - corpo.lidoEm : null, ms: performance.now() - inicio })
    return r.status
  }
  const [, marcacoes] = await Promise.all([
    carga({ acao, taxa: 120, segundos }),
    carga({ pedido: (i) => ({ alvo: `${url}/agendar/${(i % 200) + 1}`, metodo: 'POST' }), taxa: 10, segundos, limiteMs: 30_000 }),
  ])
  medindo = false
  await olhar
  const conta = (f) => paineis.filter(f).length
  return {
    paineis, total: paineis.length, maximo,
    cache: conta((p) => p.de === 'cache'), banco: conta((p) => p.de === 'banco'), velho: conta((p) => p.de === 'velho'),
    recusados: conta((p) => p.status === 503), erros: conta((p) => p.status === 500),
    painelP95: percentil(paineis.map((p) => p.ms), 95), marcarP95: marcacoes.p95,
  }
}
