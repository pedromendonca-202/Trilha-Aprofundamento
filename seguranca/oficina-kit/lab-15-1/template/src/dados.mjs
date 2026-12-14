// A única porta para os pedidos. Quem chama diz de que loja é, e só recebe o que é dela.
const PEDIDOS = [{ id: 1, loja: 'A', total: 48 }, { id: 2, loja: 'A', total: 112 }, { id: 3, loja: 'B', total: 19 }]

export const pedidosDaLoja = (loja) => PEDIDOS.filter((p) => p.loja === loja)
export const pedidoDaLoja = (id, loja) => PEDIDOS.find((p) => p.id === id && p.loja === loja) ?? null
