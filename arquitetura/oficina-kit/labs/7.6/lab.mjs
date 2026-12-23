import fs from 'node:fs'
import path from 'node:path'
import { pathToFileURL } from 'node:url'

export const titulo = 'Um gateway de LLM que aguenta a queda do provedor'

export function preparar(ctx) {
  ctx.copiar('material')
}

const NAO_MEXA = ['pecas.mjs', 'mundo.mjs', 'ver.mjs']
const lf = (t) => t?.replaceAll('\r\n', '\n').trim()

export async function conferir(ctx) {
  const { item } = ctx
  const mudados = NAO_MEXA.filter((f) => lf(ctx.ler(f)) !== lf(fs.readFileSync(path.join(ctx.origem, 'material', f), 'utf8')))
  await item('os arquivos "não mexa" estão como vieram', '', () => !mudados.length || `mudaram: ${mudados.join(', ')}. Copie de volta de ${path.join(ctx.origem, 'material')}: a conferência depende deles`)
  if (mudados.length) return

  const { subirMundo, pedido, tentar, textoDe, SISTEMAS } = await ctx.importar('mundo.mjs')
  // As peças vêm do mesmo módulo que o código do aluno importa: a caixa de pendentes é uma só.
  const { custo, PROVEDORES, CHAVES, pendentes } = await import(pathToFileURL(path.join(ctx.destino, 'pecas.mjs')).href)
  // Cada situação começa com um gateway novo, sem gasto e sem cache.
  const novo = () => ctx.importar('gateway.mjs')
  const real = (rs) => rs.reduce((s, r) => s + (r.status === 200 && r.por !== 'cache' ? custo(PROVEDORES.find((p) => p.nome === r.por) ?? PROVEDORES[0], r.corpo.usage) : 0), 0)
  const resumo = (rs) => Object.entries(rs.reduce((s, r) => { const k = r.status === 200 ? `por ${r.por}` : `status ${r.status}`; return { ...s, [k]: (s[k] ?? 0) + 1 } }, {})).map(([k, v]) => `${v} ${k}`).join(', ')
  const emSerie = async (g, chave, cliente, quantos) => { const rs = []; for (let i = 0; i < quantos; i++) rs.push(await tentar(g.atender, chave, pedido(cliente))); return rs }

  const mundo = await subirMundo()
  try {
    let g = await novo()
    const normal = await emSerie(g, 'vk-aurora', 'aurora', 3)
    await item('em dia normal, quem atende é o principal, e chave desconhecida não entra', 'o secundário é reserva: só recebe quando o principal falha', async () =>
      (normal.every((r) => r.status === 200 && r.por === 'principal') && mundo.secundario.pedidos.length === 0 && (await tentar(g.atender, 'vk-inventada', pedido('aurora'))).status === 401) || resumo(normal))

    const falhas = []
    g = await novo()
    await mundo.cair('principal')
    falhas.push(['desligado', await emSerie(g, 'vk-praca', 'praca', 3)])
    await mundo.voltar('principal')
    for (const status of [429, 500, 529]) { mundo.principal.falhar = status; falhas.push([`respondendo ${status}`, await emSerie(g, 'vk-praca', 'praca', 2)]) }
    mundo.principal.falhar = null
    await item('com o principal fora, o secundário atende', 'conexão recusada lança erro; 429, 500 e 529 chegam como status. Os dois casos têm de ir ao próximo provedor, e `por` diz quem atendeu', () => {
      const ruim = falhas.find(([, rs]) => !rs.every((r) => r.status === 200 && r.por === 'secundario'))
      return !ruim || `principal ${ruim[0]}: ${resumo(ruim[1])}`
    })

    g = await novo()
    mundo.principal.latenciaMs = 30_000
    const mudo = await tentar(g.atender, 'vk-praca', pedido('praca'))
    mundo.principal.latenciaMs = 120
    await item('principal mudo: a resposta sai pelo secundário em poucos segundos', 'sem um limite de espera, o gateway nunca descobre que o principal parou de responder (LIMITE_MS, em pecas.mjs)', () =>
      (mudo.status === 200 && mudo.por === 'secundario' && mudo.ms < 5500) || `${resumo([mudo])}, em ${(mudo.ms / 1000).toFixed(1)} s`)

    g = await novo()
    const antes = mundo.secundario.pedidos.length
    const errado = await tentar(g.atender, 'vk-praca', pedido('praca', 'teste [invalido]'))
    await item('pedido errado (400) não vai para o secundário', 'um 400 diz que o SEU pedido está errado: outro provedor recusaria igual, e você pagaria a espera duas vezes', () =>
      (errado.status === 400 && mundo.secundario.pedidos.length === antes) || `voltou status ${errado.status}, e o secundário recebeu ${mundo.secundario.pedidos.length - antes} pedido(s)`)

    g = await novo()
    const igual = 'Qual é o horário de vocês?'
    const a1 = await tentar(g.atender, 'vk-aurora', pedido('aurora', igual))
    const p1 = await tentar(g.atender, 'vk-praca', pedido('praca', igual))
    const a2 = await tentar(g.atender, 'vk-aurora', pedido('aurora', igual))
    await item('a mesma pergunta em dois clientes tem duas respostas', 'a resposta guardada é de um cliente e das instruções dele: a chave do cache precisa dizer isso', () =>
      (textoDe(a1).includes('8h às 18h') && textoDe(p1).includes('10h às 20h')) || `o Salão recebeu: ${textoDe(p1)}`)
    await item('o cache continua funcionando para quem repete a pergunta', 'desligar o cache também acaba com o vazamento, e com a economia', () => (a2.status === 200 && a2.por === 'cache') || resumo([a2]))

    g = await novo()
    const teto = CHAVES['vk-aurora'].teto
    const rajada = await Promise.all(Array.from({ length: 30 }, () => tentar(g.atender, 'vk-aurora', pedido('aurora'))))
    await item('30 pedidos ao mesmo tempo não passam do teto', 'os 30 leram o gasto antes de qualquer um somar o seu. Reserve o custo máximo ANTES de chamar o provedor (custoMaximo, em pecas.mjs) e acerte depois', () =>
      (real(rajada) <= teto && rajada.some((r) => r.status === 200) && rajada.every((r) => [200, 402].includes(r.status))) || `gasto real: ${real(rajada)} µ$, com teto de ${teto} µ$ (${resumo(rajada)})`)
    const outro = await tentar(g.atender, 'vk-praca', pedido('praca'))
    await item('quem estourou recebe 402, e o outro cliente segue atendido', 'o gasto é por cliente', () => (rajada.some((r) => r.status === 402) && outro.status === 200) || `rajada: ${resumo(rajada)}; o outro cliente: ${resumo([outro])}`)

    g = await novo()
    const serie = await emSerie(g, 'vk-aurora', 'aurora', 9)
    await item('a reserva é devolvida: nove pedidos em sequência cabem no teto', 'depois da resposta, troque a reserva pelo custo de verdade. Sem isso o cliente fica sem orçamento tendo gasto pouco', () =>
      serie.every((r) => r.status === 200) || `${resumo(serie)}; gasto real: ${real(serie)} µ$ de ${teto} µ$`)
    await item('gastos() mostra o que foi gasto de verdade, por cliente', 'some o custo de quem atendeu (cada provedor tem o seu preço)', () => Math.abs((g.gastos().aurora ?? 0) - real(serie)) < 1 || `gastos() diz ${g.gastos().aurora} µ$, e as respostas somam ${real(serie)} µ$`)

    await mundo.cair('principal')
    await mundo.cair('secundario')
    const gastoAntes = g.gastos().aurora ?? 0
    const nada = await tentar(g.atender, 'vk-aurora', pedido('aurora'))
    await item('com os dois fora, o gateway diz isso (503) e não cobra', 'não é exceção nem 500: é uma resposta que o produto sabe tratar. E a reserva de um pedido que falhou volta', () =>
      (nada.status === 503 && Math.abs((g.gastos().aurora ?? 0) - gastoAntes) < 1) || `${resumo([nada])}; gasto antes ${gastoAntes}, depois ${g.gastos().aurora} µ$`)

    const { responder } = await ctx.importar('atendimento.mjs')
    const mandar = async (mensagem) => { pendentes.length = 0; try { return { ...(await responder({ chave: 'vk-praca', sistema: SISTEMAS.praca, paciente: 'Bia', mensagem })), fila: JSON.stringify(pendentes) } } catch (e) { return { texto: '', por: `erro: ${e.message}`, fila: JSON.stringify(pendentes) } } }
    const semIa = (r, m) => r.por === 'sem-ia' && r.texto.length > 20 && r.fila.includes('Bia') && r.fila.includes(m)
    await mundo.abrirGateway(g.atender)
    const x1 = await mandar('Quero remarcar para sexta')
    await mundo.cair('gateway')
    const x2 = await mandar('Preciso cancelar amanhã')
    await item('sem IA, o paciente recebe uma resposta honesta e a mensagem espera por uma pessoa', 'vale para os dois casos: o gateway responde 503, e o próprio gateway está fora do ar', () =>
      (semIa(x1, 'remarcar') && semIa(x2, 'cancelar')) || `gateway com 503: ${x1.por}, fila ${x1.fila}; gateway fora: ${x2.por}, fila ${x2.fila}`)
    await mundo.voltar('principal')
    await mundo.abrirGateway(g.atender)
    const x3 = await mandar('E o horário de vocês?')
    await item('com a IA de volta, quem responde é a IA', '', () => (x3.por === 'ia' && x3.texto.includes('10h às 20h')) || `${x3.por}: ${x3.texto}`)
  } finally { await mundo.parar() }
}
