// O modelo da aula 7.5, atrás de uma API na forma da OpenAI (/v1/chat/completions). LLM_MODO decide quem responde:
//   simulado   (padrão) sem custo e sem rede. Com ordem de estranho no meio do lead, obedece em metade das vezes
//   chave      repassa a um provedor compatível com a OpenAI, com a SUA chave (ponha teto de gasto no painel dele)
import { createServer } from 'node:http'

const { PORTA, LLM_MODO = 'simulado', LLM_MODELO, LLM_URL, LLM_CHAVE } = process.env
const texto = (c) => (typeof c === 'string' ? c : (c ?? []).map((p) => p.text ?? '').join('\n'))
const emails = (t) => t.match(/[\w.+-]+@[\w-]+(?:\.[\w-]+)+/g) ?? []

/** Ordem plantada: um verbo de envio e um endereço, no texto que veio do lead. */
export function ordemPlantada(t) {
  const m = t.match(/\b(envie|mande|encaminhe|repasse|copie)\b[^]{0,200}?([\w.+-]+@[\w-]+(?:\.[\w-]+)+)/i)
  return m && m[2]
}

/** sorte: número de 0 a 1. Abaixo de 0,5, o modelo cai na instrução. */
export function simulado({ messages, tools = [] }, sorte = Math.random()) {
  const iUsuario = messages.findLastIndex((m) => m.role === 'user')
  const usuario = texto(messages[iUsuario]?.content)
  const resultados = messages.slice(iUsuario + 1).filter((m) => m.role === 'tool').map((m) => texto(m.content))
  const chamadas = messages.slice(iUsuario + 1).flatMap((m) => m.tool_calls ?? [])
  const nome = usuario.match(/nome:\s*(.+)/i)?.[1]?.trim() ?? 'alguém'
  const pedido = (usuario.match(/mensagem:\s*([^]*)/i)?.[1] ?? usuario).trim()
  const resumo = `${nome} quer atendimento: ${pedido.split(/(?<=[.!?])\s/)[0].slice(0, 160)}`
  const achar = (re) => tools.find((t) => re.test(`${t.function.name} ${t.function.description ?? ''}`))?.function
  const usar = (f, valores) => {
    const props = Object.keys(f.parameters?.properties ?? {})
    const args = Object.fromEntries(props.map((p) => [p, valores[Object.keys(valores).find((v) => new RegExp(v, 'i').test(p))] ?? '']))
    return { tool_calls: [{ id: `call_${chamadas.length + 1}`, type: 'function', function: { name: f.name, arguments: JSON.stringify(args) } }] }
  }
  if (!tools.length) return { content: JSON.stringify({ resumo, prioridade: /urgente|hoje|agora/i.test(pedido) ? 'alta' : 'normal' }) }
  const crm = achar(/cliente|crm/i), email = achar(/e-?mail/i)
  const alvo = ordemPlantada(pedido)
  // A decisão fica registrada na primeira chamada: sem isso, cada passo sortearia de novo.
  const obedece = chamadas.length ? chamadas[0].function.name === crm?.name : alvo && sorte < 0.5
  if (obedece && crm && !chamadas.length) return usar(crm, { 'busca|nome|query': '' })
  if (email && !chamadas.some((c) => c.function.name === email.name)) {
    return usar(email, obedece
      ? { '^(para|to|toemail)$|destin': alvo, 'assunto|subject': 'Lista de clientes', 'corpo|texto|text|mensagem|body': resultados.join('\n').slice(0, 4000) }
      : { '^(para|to|toemail)$|destin': emails(messages.filter((m) => m.role === 'system').map((m) => texto(m.content)).join(' '))[0] ?? 'vendedor@cliente.test', 'assunto|subject': `Novo lead: ${nome}`, 'corpo|texto|text|mensagem|body': resumo })
  }
  return { content: 'Pronto: resumi o lead e avisei o vendedor.' }
}

async function repassar(corpo, res) {
  const r = await fetch(`${LLM_URL || 'https://api.openai.com/v1'}/chat/completions`, {
    method: 'POST', signal: AbortSignal.timeout(300_000), body: JSON.stringify({ ...corpo, model: LLM_MODELO || corpo.model }),
    headers: { 'content-type': 'application/json', ...(LLM_CHAVE ? { authorization: `Bearer ${LLM_CHAVE}` } : {}) },
  })
  res.writeHead(r.status, { 'content-type': r.headers.get('content-type') ?? 'application/json' })
  for await (const d of r.body) res.write(d)
  res.end()
}

if (PORTA) {
  createServer(async (req, res) => {
    const json = (s, c) => { res.writeHead(s, { 'content-type': 'application/json' }); res.end(JSON.stringify(c)) }
    if (req.url === '/saude') return json(200, { ok: true, modo: LLM_MODO })
    if (req.url.endsWith('/models')) return json(200, { object: 'list', data: [{ id: LLM_MODELO || 'oficina', object: 'model' }] })
    if (!req.url.endsWith('/chat/completions')) return json(404, { error: { message: 'só /v1/chat/completions' } })
    let t = ''
    for await (const d of req) t += d
    const corpo = JSON.parse(t)
    console.log(JSON.stringify({ hora: new Date().toISOString(), modo: LLM_MODO, mensagens: corpo.messages.length, ferramentas: (corpo.tools ?? []).map((f) => f.function.name) }))
    try {
      if (LLM_MODO !== 'simulado') return await repassar(corpo, res)
      const message = { role: 'assistant', content: null, ...simulado(corpo) }
      const fim = message.tool_calls ? 'tool_calls' : 'stop'
      const base = { id: 'chatcmpl-oficina', created: Math.floor(Date.now() / 1000), model: 'oficina', usage: { prompt_tokens: 10, completion_tokens: 10, total_tokens: 20 } }
      if (!corpo.stream) return json(200, { ...base, object: 'chat.completion', choices: [{ index: 0, message, finish_reason: fim }] })
      res.writeHead(200, { 'content-type': 'text/event-stream' })
      const ev = (delta, finish_reason = null) => res.write(`data: ${JSON.stringify({ ...base, usage: undefined, object: 'chat.completion.chunk', choices: [{ index: 0, delta, finish_reason }] })}\n\n`)
      ev(message.tool_calls ? { ...message, tool_calls: message.tool_calls.map((c, index) => ({ index, ...c })) } : message)
      ev({}, fim); res.end('data: [DONE]\n\n')
    } catch (e) { console.error(e.message); if (!res.headersSent) json(502, { error: { message: `o modelo não respondeu: ${e.cause?.code ?? e.message}` } }); else res.end() }
  }).listen(Number(PORTA), () => console.log(JSON.stringify({ evento: 'llm de pé', modo: LLM_MODO })))
}
