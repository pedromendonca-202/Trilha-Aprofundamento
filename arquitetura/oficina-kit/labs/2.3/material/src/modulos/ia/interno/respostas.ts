import { buscarConsulta } from '../../agenda/index.ts'
import { planoDe } from '../../cobranca/index.ts'
import { registrarChamada } from './historico.ts'
import { gerarTexto } from './modelo.ts'

// Toda chamada ao modelo passa por aqui.
function perguntar(cliente: string, pedido: string): string {
  const resposta = gerarTexto(planoDe(cliente), pedido)
  registrarChamada(cliente, pedido, resposta)
  return resposta
}

export function resumirConsulta(cliente: string, id: string): string | null {
  const c = buscarConsulta(cliente, id)
  return c ? perguntar(cliente, `Resuma para a recepção: ${c.servico} de ${c.pessoa} em ${c.inicio}`) : null
}

export const responderMensagem = (cliente: string, texto: string): string => perguntar(cliente, `Responda com educação: ${texto}`)
