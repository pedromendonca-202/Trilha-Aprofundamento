// NÃO MEXA. Um contador na forma do Prometheus: cada combinação de rótulos vira uma série guardada à parte.
const series = new Map()
export function contar(nome, rotulos = {}) {
  const chave = `${nome}{${Object.entries(rotulos).map(([k, v]) => `${k}="${v}"`).join(',')}}`
  series.set(chave, (series.get(chave) ?? 0) + 1)
}
export const textoDasMetricas = () => [...series].map(([k, v]) => `${k} ${v}`).join('\n')
