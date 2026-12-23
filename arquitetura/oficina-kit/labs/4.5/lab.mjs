export const titulo = 'O cache caiu numa segunda de manhã'

export function preparar(ctx) { ctx.copiar('material') }

const LIMITE = 8
const dormir = (ms) => new Promise((ok) => setTimeout(ok, ms))
const comLimite = (promessa) => {
  let relogio
  return Promise.race([promessa, new Promise((_, erro) => { relogio = setTimeout(() => erro(new Error('ficou sem resposta por 15 s')), 15_000) })])
    .finally(() => clearTimeout(relogio))
}

// Cache e banco de mentira, que contam. O painel não sabe a diferença, e a conferência não depende da velocidade da máquina.
function cenario(criarPainel, { prazoVelhoMs = 600_000, demora = 400 } = {}) {
  const c = { fora: false, quebrado: false, guardado: new Map(), agora: 0, maximo: 0, consultas: 0 }
  const cache = {
    async ler(chave) { if (c.fora) throw new Error('cache fora do ar'); return structuredClone(c.guardado.get(chave) ?? null) },
    async guardar(chave, valor) { if (c.fora) throw new Error('cache fora do ar'); c.guardado.set(chave, structuredClone(valor)) },
  }
  const consultar = async (id) => {
    c.consultas++
    c.maximo = Math.max(c.maximo, ++c.agora)
    try {
      await dormir(demora)
      if (c.quebrado) throw new Error('o banco recusou a consulta')
      return { agendamentos: 20, receita: id, lidoEm: Date.now() }
    } finally { c.agora-- }
  }
  c.painel = criarPainel({ cache, consultar, limite: LIMITE, prazoVelhoMs })
  c.encher = (n, idade = 0) => { for (let i = 1; i <= n; i++) c.guardado.set(`painel:${i}`, { agendamentos: 20, receita: i, lidoEm: Date.now() - idade }) }
  // n clínicas ao mesmo tempo; `antes` diz se a resposta saiu antes de qualquer consulta ao banco terminar.
  c.onda = (n) => {
    const inicio = performance.now()
    return comLimite(Promise.all(Array.from({ length: n }, (_, i) => c.painel.ler(i + 1).then(
      (r) => ({ id: i + 1, de: r?.de, dados: r?.dados, antes: performance.now() - inicio < demora * 0.9 }),
      (e) => ({ id: i + 1, erro: e.message, antes: performance.now() - inicio < demora * 0.9 }),
    ))))
  }
  return c
}
const estranho = (r) => { const x = r.find((y) => y.erro && y.erro !== 'ocupado'); return x && `ler() lançou "${x.erro}"; o único erro combinado é "ocupado"` }

export async function conferir(ctx) {
  const { item } = ctx
  let criarPainel = null, problema = null
  try { criarPainel = (await ctx.importar('painel.mjs')).criarPainel } catch (e) { problema = `painel.mjs não carrega: ${e.message}` }
  if (typeof criarPainel !== 'function') return item('painel.mjs carrega', problema ?? 'painel.mjs não exporta criarPainel', () => false)

  await item('com o cache no ar, o banco nem é consultado', 'o caminho feliz tem de continuar como estava', async () => {
    const c = cenario(criarPainel)
    c.encher(100)
    const r = await c.onda(100)
    return (c.consultas === 0 && r.every((x) => x.de === 'cache' && x.dados?.receita === x.id)) || 'leituras que estavam no cache foram parar no banco, ou voltaram com o painel de outra clínica'
  })
  await item('cinquenta pedidos iguais, sem nada no cache, fazem uma consulta só', 'a parte de emVoo já fazia isto', async () => {
    const c = cenario(criarPainel)
    const r = await comLimite(Promise.allSettled(Array.from({ length: 50 }, () => c.painel.ler(1))))
    return (c.consultas === 1 && r.every((x) => x.value?.dados?.receita === 1)) || `foram ${c.consultas} consultas para o mesmo painel`
  })
  await item('o cache cai: todo painel já visto continua aparecendo, marcado como velho', 'guarde no próprio app o último painel que cada clínica recebeu', async () => {
    const c = cenario(criarPainel)
    c.encher(100)
    await c.onda(100)
    c.fora = true
    const r = await c.onda(100)
    if (estranho(r)) return estranho(r)
    if (r.some((x) => x.erro)) return `${r.filter((x) => x.erro).length} de 100 clínicas ficaram sem painel, e o app já tinha mostrado o de todas`
    if (r.some((x) => x.de !== 'velho' && x.de !== 'banco')) return "sem o cache, `de` só pode ser 'velho' ou 'banco': quem lê precisa saber que o dado é velho"
    if (r.some((x) => x.dados?.receita !== x.id)) return 'uma clínica recebeu o painel de outra'
    return c.maximo <= LIMITE || `o banco recebeu ${c.maximo} consultas pesadas ao mesmo tempo, e o limite é ${LIMITE}`
  })
  await item('app recém-ligado e cache fora: no máximo 8 consultas juntas, e o resto ouve "ocupado" na hora', 'sem painel guardado, só resta consultar até o limite e recusar o que passar', async () => {
    const c = cenario(criarPainel)
    c.fora = true
    const r = await c.onda(100)
    if (estranho(r)) return estranho(r)
    if (c.maximo > LIMITE) return `o banco recebeu ${c.maximo} consultas pesadas ao mesmo tempo, e o limite é ${LIMITE}`
    if (!r.some((x) => x.de === 'banco')) return 'ninguém foi atendido: até o limite, a consulta tem de acontecer'
    const recusados = r.filter((x) => x.erro === 'ocupado')
    if (!recusados.length || recusados.some((x) => !x.antes)) return 'quem passou do limite ficou esperando em fila. Fila escondida é o que enche o app: recuse na hora'
    const depois = await c.onda(4)
    return depois.every((x) => !x.erro) || 'depois que o aperto passou, ainda há recusa: a vaga precisa ser devolvida quando a consulta termina'
  })
  await item('painel velho demais não aparece, e a idade conta desde o banco', 'compare Date.now() - dados.lidoEm com prazoVelhoMs', async () => {
    const c = cenario(criarPainel, { prazoVelhoMs: 5000 })
    c.encher(20, 8000) // estava no cache, mas saiu do banco há 8 segundos
    await c.onda(20)
    c.fora = true
    const r = await c.onda(20)
    return !r.some((x) => x.de === 'velho') || 'foi mostrado um painel lido do banco há 8 segundos, com prazo de 5. Contar desde que saiu do cache esconde a idade de verdade'
  })
  await item('servir velho também renova: o painel seguinte é mais novo', 'enquanto o velho aparece, uma consulta dentro do limite busca o novo', async () => {
    const c = cenario(criarPainel, { demora: 100 })
    c.encher(1, 60_000)
    const antes = (await c.painel.ler(1)).dados.lidoEm
    c.fora = true
    for (let i = 0; i < 5; i++) { await c.painel.ler(1); await dormir(150) }
    return (await comLimite(c.painel.ler(1))).dados.lidoEm > antes || 'cinco leituras depois, com o banco livre, o painel ainda é o mesmo de um minuto atrás'
  })
  await item('consulta que falha devolve a vaga', 'devolva a vaga em finally, e não só quando dá certo', async () => {
    const c = cenario(criarPainel, { demora: 50 })
    c.fora = true
    c.quebrado = true
    for (let i = 0; i < 3; i++) { await c.onda(LIMITE); await dormir(80) }
    c.quebrado = false
    return (await c.onda(LIMITE)).every((x) => x.de === 'banco') || 'depois de algumas consultas com erro, o painel recusa todo mundo com o banco parado'
  })
}
