// NÃO MEXA. A versão nova de src/modulos/ia/interno/historico.ts.
// O texto da conversa traz dado de saúde do paciente. A IA deixou de guardá-lo: fica só o registro de que houve a chamada.
export interface Chamada { pedido: string; resposta: string }

const historico = new Map<string, Chamada[]>()

export const contarTokens = (texto: string): number => Math.ceil(texto.length / 4)

export function registrarChamada(cliente: string, _pedido: string, _resposta: string): void {
  historico.set(cliente, [...chamadasDoMes(cliente), { pedido: '[apagado]', resposta: '[apagado]' }])
}

export const chamadasDoMes = (cliente: string): Chamada[] => historico.get(cliente) ?? []
