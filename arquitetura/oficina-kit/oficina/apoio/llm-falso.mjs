// Um provedor de LLM de mentira, com a forma da API de Mensagens (POST /v1/messages): sem chave, sem custo e igual em toda
// execução. Quem decide a resposta é o laboratório, em `responder`. Ele não pensa: imita forma, tempo, tokens e falha.
//
//   const llm = await iniciarLlmFalso({ porta: 4550, latenciaMs: 200, responder: ({ texto }) => `resposta para ${texto}` })
//   llm.falhar = 429 | 500 | 529 | null     llm.pedidos (o que chegou)     await llm.parar()
//
// responder({ corpo, texto, n }) devolve uma string, ou { texto, usarFerramenta: { nome, entrada }, latenciaMs, status }.
import http from 'node:http'

export const contarTokens = (t) => Math.ceil(String(t).length / 4)
const textoDe = (c) => (typeof c === 'string' ? c : (c ?? []).map((b) => b.text ?? (b.content ? textoDe(b.content) : '')).join('\n'))

export async function iniciarLlmFalso({ porta, latenciaMs = 0, responder = () => 'ok' }) {
  const vistos = new Set()
  const llm = { porta, url: `http://127.0.0.1:${porta}`, latenciaMs, falhar: null, pedidos: [], parar: () => new Promise((ok) => { servidor.closeAllConnections(); servidor.close(ok) }) }
  const servidor = http.createServer(async (req, res) => {
    let bruto = ''
    for await (const d of req) bruto += d
    const enviar = (status, corpo, cab = {}) => { if (!res.destroyed) { res.writeHead(status, { 'content-type': 'application/json', ...cab }); res.end(JSON.stringify(corpo)) } }
    const erro = (status) => enviar(status, { type: 'error', error: { type: status === 429 ? 'rate_limit_error' : status === 529 ? 'overloaded_error' : 'api_error', message: `falha de laboratório (${status})` } }, status === 429 ? { 'retry-after': '1' } : {})
    if (req.method !== 'POST' || !req.url.startsWith('/v1/messages')) return enviar(404, { type: 'error', error: { type: 'not_found_error', message: 'só POST /v1/messages' } })
    let corpo
    try { corpo = JSON.parse(bruto) } catch { return erro(400) }
    const n = llm.pedidos.push({ corpo, cabecalhos: req.headers, em: Date.now() })
    const texto = textoDe(corpo.messages?.at(-1)?.content)
    const r = await responder({ corpo, texto, n })
    const saida = typeof r === 'string' ? { texto: r } : r
    await new Promise((ok) => setTimeout(ok, saida.latenciaMs ?? llm.latenciaMs))
    const status = saida.status ?? llm.falhar
    if (status && status !== 200) return erro(status)
    // Cache de prompt: o trecho do `system` marcado com cache_control, visto antes, é lido e não reprocessado.
    const marcado = Array.isArray(corpo.system) && corpo.system.some((b) => b.cache_control) ? textoDe(corpo.system) : ''
    const chave = `${corpo.model}|${marcado}`
    const lido = marcado && vistos.has(chave) ? contarTokens(marcado) : 0
    const escrito = marcado && !lido ? contarTokens(marcado) : 0
    if (marcado) vistos.add(chave)
    const entrada = contarTokens(textoDe(corpo.system) + (corpo.messages ?? []).map((m) => textoDe(m.content)).join('')) - lido - escrito
    const content = []
    if (saida.texto) content.push({ type: 'text', text: saida.texto })
    if (saida.usarFerramenta) content.push({ type: 'tool_use', id: `toolu_${n}`, name: saida.usarFerramenta.nome, input: saida.usarFerramenta.entrada })
    enviar(200, {
      id: `msg_${n}`, type: 'message', role: 'assistant', model: corpo.model, content, stop_reason: saida.usarFerramenta ? 'tool_use' : 'end_turn',
      usage: { input_tokens: entrada, output_tokens: contarTokens(JSON.stringify(content)), cache_read_input_tokens: lido, cache_creation_input_tokens: escrito },
    })
  })
  await new Promise((ok, falhou) => servidor.once('error', falhou).listen(porta, '127.0.0.1', ok))
  return llm
}
