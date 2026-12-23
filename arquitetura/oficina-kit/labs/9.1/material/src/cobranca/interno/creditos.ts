const creditos = new Map<string, number>([['clinica-aurora', 500], ['salao-da-praca', 100]])
const TOKENS_POR_CREDITO = 1000

export const saldo = (cliente: string): number => creditos.get(cliente) ?? 0

export function descontar(cliente: string, tokens: number): number {
  const novo = saldo(cliente) - Math.ceil(tokens / TOKENS_POR_CREDITO)
  if (novo < 0) throw new Error('créditos esgotados')
  creditos.set(cliente, novo)
  return novo
}
