export function formatarData(d) {
  return new Date(d).toLocaleDateString('pt-BR')
}

export function pct(a, b) {
  return Math.round((a / b) * 100) + '%'
}
