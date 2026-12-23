import { gerarFatura } from '../modulos/cobranca/index.ts'

export const GET = (cliente: string) => gerarFatura(cliente)
