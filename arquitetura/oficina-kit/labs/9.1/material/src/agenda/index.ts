// A porta da agenda. Os outros módulos só importam daqui, nunca de interno/.
export { marcar, doDia } from './interno/marcacoes.ts'
export type { Agendamento, Pedido } from './interno/marcacoes.ts'
