export type Plano = 'basico' | 'profissional'

const planos: Record<string, Plano> = { aurora: 'profissional', praca: 'basico' }

export const planoDe = (cliente: string): Plano => planos[cliente] ?? 'basico'

export const MENSALIDADE_EM_CENTAVOS: Record<Plano, number> = { basico: 4900, profissional: 14900 }
export const CENTAVOS_POR_MIL_TOKENS: Record<Plano, number> = { basico: 300, profissional: 200 }
