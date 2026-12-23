import { consultasDe } from '../../agenda/index.ts'
import { responderMensagem } from '../../ia/index.ts'

// Uma mensagem que chegou pelo WhatsApp. Pergunta de horário não precisa de IA.
export function atender(cliente: string, texto: string): string {
  if (/hor[aá]rio/i.test(texto)) return `Temos ${consultasDe(cliente).length} horários marcados. Quer que eu veja outro dia?`
  return responderMensagem(cliente, texto)
}
