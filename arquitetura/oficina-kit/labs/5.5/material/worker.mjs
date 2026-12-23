// É ESTE QUE VOCÊ MUDA. Outro processo: tira a mensagem da fila, pede a resposta ao LLM e envia pelo WhatsApp.
import { iniciarTelemetria, emSpan } from './nao-mexa/telemetria.mjs'
import { pool, gravarEstado } from './nao-mexa/estados.mjs'
import { abrirFila, FILA } from './fila.mjs'

iniciarTelemetria('worker')
const boss = await abrirFila()

async function postar(url, corpo) {
  const r = await fetch(url, { method: 'POST', body: JSON.stringify(corpo), signal: AbortSignal.timeout(10_000) })
  if (!r.ok) throw new Error(`${url} respondeu ${r.status}`)
  return r.json()
}

await boss.work(FILA, { pollingIntervalSeconds: 0.5 }, async ([job]) => {
  const { mensagemId } = job.data
  const { rows: [m] } = await pool.query('select * from mensagens where id = $1', [mensagemId])

  const resposta = await emSpan('chat modelo-falso', { 'gen_ai.operation.name': 'chat', 'gen_ai.request.model': 'modelo-falso' }, async (span) => {
    const r = await postar('http://127.0.0.1:4551/v1/messages', { model: 'modelo-falso', max_tokens: 200, messages: [{ role: 'user', content: m.texto }] })
    span.setAttributes({ 'gen_ai.usage.input_tokens': r.usage.input_tokens, 'gen_ai.usage.output_tokens': r.usage.output_tokens })
    return r.content[0].text
  })
  await pool.query('update mensagens set resposta = $2 where id = $1', [mensagemId, resposta])

  await emSpan('enviar whatsapp', { 'paciente.telefone': m.telefone }, async () => {
    await postar('http://127.0.0.1:4552/enviar', { para: m.telefone, texto: resposta })
    console.log(`resposta enviada para ${m.telefone}`)
  })
})
console.log('worker pronto')
