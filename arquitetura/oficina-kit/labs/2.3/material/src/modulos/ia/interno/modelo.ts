import type { Plano } from '../../cobranca/index.ts'

// Um modelo de mentira, que responde sempre igual. Nenhuma chamada sai da sua máquina.
export function gerarTexto(plano: Plano, pedido: string): string {
  const modelo = plano === 'profissional' ? 'modelo-grande' : 'modelo-pequeno'
  return `[${modelo}] ${pedido.slice(0, 60)}`
}
