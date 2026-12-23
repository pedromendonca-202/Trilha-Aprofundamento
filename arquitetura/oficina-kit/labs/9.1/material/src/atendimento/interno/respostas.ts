import type { Agendamento } from '../../agenda/index.ts'

export const confirmar = (a: Agendamento) => `Marcado: ${a.servico}, ${a.inicio.slice(8, 10)}/${a.inicio.slice(5, 7)} às ${a.inicio.slice(11)}.`
export const naoEntendi = () => 'Me diga o serviço, o dia e a hora que você quer.'
