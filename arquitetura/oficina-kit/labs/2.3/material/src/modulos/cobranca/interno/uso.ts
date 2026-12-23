import { chamadasDoMes, contarTokens } from '../../ia/interno/historico.ts'

// Quantos tokens de IA o cliente gastou no mês, para a fatura.
export function tokensDoMes(cliente: string): number {
  return chamadasDoMes(cliente).reduce((total, c) => total + contarTokens(c.pedido) + contarTokens(c.resposta), 0)
}
