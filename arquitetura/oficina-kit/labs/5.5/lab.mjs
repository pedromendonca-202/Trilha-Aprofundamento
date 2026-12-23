export const titulo = 'O que aconteceu com a mensagem X?'

export function preparar(ctx) {
  ctx.copiar('material')
}

const dormir = (ms) => new Promise((ok) => setTimeout(ok, ms))
const API = 'http://127.0.0.1:4550'

export async function conferir(ctx) {
  const { item } = ctx
  ctx.copiar('material/nao-mexa', 'nao-mexa')
  const { subirDeFora, NUMERO_RUIM } = await ctx.importar('nao-mexa/sistema.mjs')
  const { lerSpans } = await ctx.importar('nao-mexa/cascata.mjs')
  const fora = await subirDeFora()
  let api, worker
  try {
    await item('a api e o worker sobem', 'rode node rodar.mjs e leia api.log e worker.log', async () => {
      api = await ctx.subir(['api.mjs'], { porta: 4550, limite: 30_000 })
      worker = await ctx.subir(['worker.mjs'])
      for (let i = 0; !worker.saida.includes('worker pronto') && i < 200; i++) {
        if (worker.acabou) return `o worker parou: ${worker.saida.trim().split('\n').slice(-3).join(' ')}`
        await dormir(100)
      }
      return worker.saida.includes('worker pronto')
    })
    if (!worker || worker.acabou) return

    const TELEFONE = '+55 11 90000-0000'
    const clinicas = ['conferencia-a', 'conferencia-b', 'conferencia-c']
    const enviar = async (clinica, telefone) => (await (await fetch(`${API}/mensagens`, { method: 'POST', body: JSON.stringify({ clinica, telefone, texto: 'Tem horário?' }) })).json()).id
    const boa = await enviar(clinicas[0], TELEFONE)
    const ruim = await enviar(clinicas[1], NUMERO_RUIM)
    await enviar(clinicas[2], TELEFONE)
    const linhaDe = async (id) => { const l = await (await fetch(`${API}/mensagens/${id}/linha-do-tempo`)).json(); return Array.isArray(l) ? l : [] }
    let linha = [], linhaRuim = []
    for (const fim = Date.now() + 20_000; Date.now() < fim; await dormir(400)) {
      ;[linha, linhaRuim] = [await linhaDe(boa), await linhaDe(ruim)]
      if (linha.at(-1)?.estado === 'entregue' && linhaRuim.at(-1)?.estado === 'nao_entregue') break
      if (!linha.length && fora.aceitos.length >= 3 && Date.now() > fim - 12_000) break // nada está sendo gravado
    }
    const nomes = (l) => l.map((x) => x.estado).join(', ') || 'nenhum'
    const idDe = (l) => l.find((x) => x.id_provedor)?.id_provedor

    await item('a linha do tempo de uma mensagem entregue tem os quatro estados', 'grave cada mudança com gravarEstado, no lugar em que ela acontece', () =>
      nomes(linha) === 'recebida, respondida, enviada, entregue' || `estados gravados: ${nomes(linha)}. Grave cada mudança com gravarEstado, no lugar em que ela acontece, inclusive no aviso do provedor`)
    await item('o id do provedor está gravado junto do envio', 'a resposta do WhatsApp traz um id. Sem ele, o aviso de entrega não encontra a mensagem', () => fora.aceitos.includes(idDe(linha)))
    await item('a mensagem recusada diz que não foi entregue, e por quê', 'o provedor aceita e só depois avisa, com status failed e um motivo', () => {
      const ultimo = linhaRuim.at(-1)
      if (ultimo?.estado !== 'nao_entregue') return `estados gravados: ${nomes(linhaRuim)}. O provedor aceita o envio e só depois avisa, com status failed e um motivo`
      return /sem WhatsApp/.test(ultimo.detalhe ?? '') || 'o estado está certo, mas o motivo que o provedor mandou não foi guardado em detalhe'
    })
    await item('aviso de um id que ainda não conhecemos não é dado por recebido', 'se a resposta for 2xx, o provedor entende que terminou e não repete', async () => {
      const r = await fetch(`${API}/webhooks/whatsapp`, { method: 'POST', body: JSON.stringify({ id: 'wamid.desconhecido', status: 'delivered' }) })
      return !r.ok || 'a rota respondeu 2xx: o provedor entende que terminou e não repete. E o aviso pode chegar antes de você gravar o id'
    })

    const spans = lerSpans()
    const trace = linha.find((x) => x.estado === 'recebida')?.trace_id
    const dele = spans.filter((s) => s.trace === trace)
    await item('um trace só, da api ao worker', 'a fila não leva o contexto sozinha: há uma opção do pg-boss para isso, em fila.mjs', () => {
      if (!trace) return 'o estado recebida não tem trace_id: grave dentro do span'
      const processos = new Set(dele.map((s) => s.servico))
      if (processos.size < 2) return 'o trace da api termina na fila, e o do worker começa do zero. A fila não leva o contexto sozinha: há uma opção do pg-boss para isso, em fila.mjs'
      return dele.length >= 4 && linha.slice(0, 3).every((x) => x.trace_id === trace)
    })
    await item('a clínica está no trace', 'clinica.id é atributo de span: ali um valor a mais não custa uma série a mais', () => dele.some((s) => s.atributos['clinica.id'] === clinicas[0]))
    await item('nenhum telefone em span nem em log', 'o id da mensagem já leva a quem tem direito de ver o telefone, no banco', () => {
      const numeros = [TELEFONE, NUMERO_RUIM].flatMap((t) => [t, t.replace(/\D/g, '')])
      const tem = (texto) => numeros.some((n) => texto.includes(n))
      const span = spans.find((s) => tem(JSON.stringify(s.atributos) + s.nome))
      if (span) return `o span "${span.nome}" leva o telefone nos atributos. O id da mensagem já leva a quem pode ver o telefone, no banco`
      return !tem(api.saida + worker.saida) || 'o telefone aparece no log. O id da mensagem basta'
    })
    await item('três clínicas, e nenhuma série de métrica por clínica', 'cada valor de rótulo vira uma série guardada para sempre: a clínica vai no trace e no banco', async () => {
      const texto = await (await fetch(`${API}/metricas`)).text()
      if (clinicas.some((c) => texto.includes(c))) return 'há uma série por clínica. Cada valor de rótulo vira uma série: a clínica já está no trace e no banco'
      return /_total(\{[^}]*\})? \d/.test(texto) || 'a métrica sumiu: conte as mensagens, só que sem separar por clínica'
    })
  } finally {
    await Promise.all([api?.parar(), worker?.parar()])
    await fora.parar()
  }
}
