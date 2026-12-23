export type Pedido = { clinica: string; paciente: string; servico: string; inicio: string }
export type Agendamento = Pedido & { id: string; situacao: 'marcado' | 'cancelado' }

const marcados: Agendamento[] = []

export function marcar(pedido: Pedido): Agendamento {
  const ocupado = marcados.some((a) => a.clinica === pedido.clinica && a.inicio === pedido.inicio && a.situacao === 'marcado')
  if (ocupado) throw new Error('horário ocupado')
  const novo: Agendamento = { ...pedido, id: `ag_${marcados.length + 1}`, situacao: 'marcado' }
  marcados.push(novo)
  return novo
}

export function doDia(clinica: string, dia: string): Agendamento[] {
  return marcados.filter((a) => a.clinica === clinica && a.inicio.startsWith(dia))
}
