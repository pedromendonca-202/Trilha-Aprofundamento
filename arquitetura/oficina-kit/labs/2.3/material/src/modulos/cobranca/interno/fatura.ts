import { CENTAVOS_POR_MIL_TOKENS, MENSALIDADE_EM_CENTAVOS, planoDe } from './planos.ts'
import { tokensDoMes } from './uso.ts'

export interface Fatura { cliente: string; tokensDeIa: number; totalEmCentavos: number }

export function gerarFatura(cliente: string): Fatura {
  const plano = planoDe(cliente)
  const tokensDeIa = tokensDoMes(cliente)
  const uso = Math.ceil((tokensDeIa / 1000) * CENTAVOS_POR_MIL_TOKENS[plano])
  return { cliente, tokensDeIa, totalEmCentavos: MENSALIDADE_EM_CENTAVOS[plano] + uso }
}
