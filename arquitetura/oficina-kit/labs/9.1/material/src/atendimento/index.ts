// O atendimento por WhatsApp junta os outros módulos, sempre pela porta de cada um.
import { marcar } from '../agenda/index.ts'
import { descontar } from '../cobranca/index.ts'
import { entender, type Modelo } from '../ia/index.ts'
import { confirmar, naoEntendi } from './interno/respostas.ts'

export async function receber(m: { clinica: string; paciente: string; texto: string }, modelo: Modelo): Promise<string> {
  const { pedido, tokens } = await entender(m.texto, modelo)
  descontar(m.clinica, tokens)
  if (pedido.acao !== 'marcar' || !pedido.inicio || !pedido.servico) return naoEntendi()
  return confirmar(marcar({ clinica: m.clinica, paciente: m.paciente, servico: pedido.servico, inicio: pedido.inicio }))
}
