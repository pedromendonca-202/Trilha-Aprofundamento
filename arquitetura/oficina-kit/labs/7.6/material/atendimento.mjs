// É este que você muda, no passo 6. O produto: responde ao paciente no WhatsApp, usando o gateway.
import { GATEWAY, guardarPendente } from './pecas.mjs'

// { chave, sistema, paciente, mensagem } -> { texto, por: 'ia' | 'sem-ia' }
export async function responder({ chave, sistema, paciente, mensagem }) {
  const r = await fetch(GATEWAY, {
    method: 'POST',
    headers: { 'content-type': 'application/json', 'x-api-key': chave },
    body: JSON.stringify({ system: sistema, max_tokens: 150, messages: [{ role: 'user', content: mensagem }] }),
  })
  const corpo = await r.json()
  return { texto: corpo.content[0].text, por: 'ia' }
}
