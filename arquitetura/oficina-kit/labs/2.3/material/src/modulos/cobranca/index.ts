// A porta do módulo cobranca. Os outros só importam daqui.
export type { Plano } from './interno/planos.ts'
export type { Fatura } from './interno/fatura.ts'
export { planoDe } from './interno/planos.ts'
export { gerarFatura } from './interno/fatura.ts'
