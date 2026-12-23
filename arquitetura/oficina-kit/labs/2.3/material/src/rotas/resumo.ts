import { resumirConsulta } from '../modulos/ia/index.ts'

export const GET = (cliente: string, consulta: string) => resumirConsulta(cliente, consulta) ?? 'consulta não encontrada'
