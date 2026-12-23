// O que a IA guarda de cada chamada, para investigar uma resposta estranha. É detalhe deste módulo.
export interface Chamada { pedido: string; resposta: string }

const historico = new Map<string, Chamada[]>()

// Conta de guardanapo: um token a cada quatro letras.
export const contarTokens = (texto: string): number => Math.ceil(texto.length / 4)

export function registrarChamada(cliente: string, pedido: string, resposta: string): void {
  historico.set(cliente, [...chamadasDoMes(cliente), { pedido, resposta }])
}

export const chamadasDoMes = (cliente: string): Chamada[] => historico.get(cliente) ?? []
