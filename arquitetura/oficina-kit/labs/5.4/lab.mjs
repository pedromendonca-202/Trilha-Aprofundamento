import path from 'node:path'

export const titulo = 'Achar o joelho sem se enganar'

export function preparar(ctx) {
  ctx.copiar('material')
}

const dormir = (ms) => new Promise((ok) => setTimeout(ok, ms))

export async function conferir(ctx) {
  const { item } = ctx
  await item('há uma medida de antes e uma de depois, e o joelho subiu', 'rode node medir.mjs antes com o servidor original e node medir.mjs depois com as correções', () => {
    const [antes, depois] = ['antes', 'depois'].map((n) => JSON.parse(ctx.ler(path.join('resultados', `${n}.json`)) ?? 'null'))
    if (!antes) return 'falta resultados/antes.json: meça o servidor original primeiro (preparar 5.4 --recomecar devolve ele)'
    if (!depois) return 'falta resultados/depois.json: node medir.mjs depois'
    return depois.joelho > antes.joelho || `o joelho foi de ${antes.joelho} para ${depois.joelho} pedidos/s`
  })

  ctx.copiar('material/nao-mexa', 'nao-mexa')
  const { subirBanco, subirPdf } = await ctx.importar('nao-mexa/sistema.mjs')
  const { carga } = await ctx.apoio('carga')
  let banco, pdf, servidor
  try {
    banco = await subirBanco()
    pdf = await subirPdf()
    const ligar = () => ctx.subir(['servidor.mjs'], { porta: 4540 })
    await item('o servidor.mjs sobe na porta 4540', 'veja o erro que ele imprime com node servidor.mjs', async () => Boolean(servidor = await ligar()))
    if (!servidor) return

    // As estatísticas do Postgres chegam com até um segundo de atraso.
    const estado = async () => {
      await dormir(1200)
      const [r] = await banco.sql(`select (select sessions from pg_stat_database where datname = 'postgres')::int as sessoes,
        seq_scan::int as varreduras, (seq_tup_read + coalesce(idx_tup_fetch, 0))::bigint as linhas from pg_stat_user_tables where relname = 'agendamentos'`)
      return r
    }
    const antes = await estado()
    const r = await carga({ alvo: 'http://127.0.0.1:4540/agenda?clinica=7&dia=2026-12-22', taxa: 20, segundos: 5, limiteMs: 20_000 })
    const depois = await estado()
    await item('GET /agenda não abre uma conexão por pedido', 'o cliente do banco nasce e morre dentro do pedido. Quem pode nascer uma vez só, fora dele?', () => {
      if (r.boas < r.total) return `${r.total - r.boas} de ${r.total} pedidos falharam`
      const n = depois.sessoes - antes.sessoes
      return n <= 30 || `${r.total} pedidos abriram ${n} conexões. O cliente nasce e morre dentro do pedido: quem pode nascer uma vez só, fora dele?`
    })
    await item('GET /agenda lê só as linhas de que precisa', 'olhe as duas colunas do where', () => {
      const lidas = Number(depois.linhas - antes.linhas) / r.total
      if (lidas <= 60) return true
      return depois.varreduras > antes.varreduras + 5
        ? `cada pedido lê ${Math.round(lidas)} linhas para devolver 20: o banco percorre a tabela inteira. Falta um caminho até as linhas, em indices.sql`
        : `melhorou, mas cada pedido ainda lê ${Math.round(lidas)} linhas para devolver 20. Olhe as duas colunas do where`
    })

    const pedidos = Array.from({ length: 40 }, async (_, i) => {
      const resposta = await fetch(`http://127.0.0.1:4540/relatorios?clinica=${i + 1}`, { method: 'POST', signal: AbortSignal.timeout(20_000) }).catch(() => null)
      return resposta?.ok ? (await resposta.json()).id : null
    })
    const ids = (await Promise.all(pedidos)).filter((x) => x != null)
    const prontosNaHora = pdf.prontos.length
    await item('40 relatórios no mesmo segundo: todos aceitos', 'o pedido ainda faz o trabalho lento dentro dele: anote o que há para fazer, responda, e deixe outro fazer', () =>
      ids.length === 40 && prontosNaHora < 40 ? true : `${ids.length} aceitos de 40, com ${prontosNaHora} já prontos. O pedido ainda faz o trabalho lento dentro dele: anote o que há para fazer, responda, e deixe outro fazer`)

    // O servidor cai no meio da fila, como num deploy.
    await servidor.parar()
    await dormir(500) // o serviço de PDF ainda termina os que o servidor antigo tinha pedido, e eles contam nos 4
    servidor = await ligar()
    let prontos = 0
    for (const fim = Date.now() + 20_000; ids.length && Date.now() < fim && prontos < ids.length; await dormir(300)) {
      const estados = await Promise.all(ids.map((id) => fetch(`http://127.0.0.1:4540/relatorios/${id}`).then((x) => x.json()).catch(() => ({}))))
      prontos = estados.filter((e) => e.pronto).length
    }
    await item('o servidor reinicia no meio e nenhum relatório aceito se perde', 'o que foi aceito e ainda não foi feito precisa morar fora da memória do processo', () =>
      ids.length === 40 && prontos === 40 ? true : `${prontos} de ${ids.length} aceitos ficaram prontos. O que foi aceito precisa morar fora da memória do processo`)
    await item('o serviço de PDF nunca recusou', 'ele atende 4 por vez. Quem decide quantos vão ao mesmo tempo é a quantidade de consumidores', () =>
      pdf.recusados === 0 || `ele recusou ${pdf.recusados} chamadas: atende 4 por vez. Quem decide quantas vão ao mesmo tempo é a quantidade de consumidores`)
  } finally {
    await servidor?.parar()
    await pdf?.parar()
    await banco?.parar()
  }
}
