import { atender } from '../modulos/atendimento/index.ts'

export const POST = (cliente: string, texto: string) => atender(cliente, texto)
