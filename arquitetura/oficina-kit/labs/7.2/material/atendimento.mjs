// Não mexa. A feature como ela está em produção: pede a extração ao modelo e grava na agenda.
import { ESQUEMA } from './modelo-falso.mjs'

export async function chamarModelo({ url, modelo, prompt, mensagem, esquema }) {
  const r = await fetch(`${url}/v1/messages`, {
    method: 'POST',
    headers: { 'content-type': 'application/json', 'anthropic-version': '2026-10-21' },
    body: JSON.stringify({
      model: modelo, max_tokens: 1024, system: prompt,
      messages: [{ role: 'user', content: mensagem }],
      ...(esquema ? { output_config: { format: { type: 'json_schema', schema: esquema } } } : {}),
    }),
  })
  if (!r.ok) throw new Error(`o provedor respondeu ${r.status}`)
  const corpo = await r.json()
  if (corpo.stop_reason !== 'end_turn') throw new Error(`a resposta não terminou: ${corpo.stop_reason}`)
  return corpo.content.find((b) => b.type === 'text').text
}

// Devolve a saída do modelo, o que ficou gravado na agenda e o que a pessoa leu no WhatsApp.
export async function atender({ url, modelo, prompt, agora, mensagem }) {
  const saida = JSON.parse(await chamarModelo({ url, modelo, prompt: prompt.replaceAll('{{agora}}', agora), mensagem, esquema: ESQUEMA }))
  const agenda = []
  if (saida.intencao === 'outro') return { saida, agenda, resposta: 'Vou passar a sua pergunta para a recepção.' }
  if (!saida.servico || !saida.data || !saida.hora) return { saida, agenda, resposta: 'Qual dia e horário ficam melhores para você?' }
  agenda.push({ servico: saida.servico, inicio: `${saida.data}T${saida.hora}` })
  return { saida, agenda, resposta: `Pedido de ${saida.servico} anotado! A clínica confirma o horário ainda hoje.` }
}
