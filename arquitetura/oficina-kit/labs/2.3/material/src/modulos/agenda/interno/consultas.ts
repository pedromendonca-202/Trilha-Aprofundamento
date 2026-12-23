export interface Consulta { id: string; cliente: string; pessoa: string; inicio: string; servico: string }

// Dados em memória: este laboratório é sobre fronteiras, e não sobre banco.
const consultas: Consulta[] = [
  { id: 'c1', cliente: 'aurora', pessoa: 'Paciente A', inicio: '2027-02-01T14:00:00-03:00', servico: 'retorno' },
  { id: 'c2', cliente: 'aurora', pessoa: 'Paciente B', inicio: '2027-02-01T15:00:00-03:00', servico: 'primeira consulta' },
  { id: 'c3', cliente: 'praca', pessoa: 'Cliente C', inicio: '2027-02-02T09:30:00-03:00', servico: 'corte' },
]

export const consultasDe = (cliente: string): Consulta[] => consultas.filter((c) => c.cliente === cliente)
export const buscarConsulta = (cliente: string, id: string): Consulta | undefined => consultasDe(cliente).find((c) => c.id === id)
