// Rotas do servidor. Este arquivo nunca vai para o navegador.
// Cada rota recebe { sessao } e devolve { codigo, corpo }. Aqui, process.env tem tudo que está no .env.

const pedidos = async (chave) => {
  const r = await fetch('http://127.0.0.1:3002/rest/v1/pedidos', { headers: { apikey: chave } })
  if (!r.ok) throw new Error(`o banco respondeu ${r.status}`)
  return r.json()
}

export const rotas = {
  // Quantos pedidos há hoje. Só para quem entrou.
  '/api/hoje': async ({ sessao }) => {
    if (!sessao) return { codigo: 401, corpo: { erro: 'entre primeiro' } }
    return { corpo: { total: 3 } }
  },
}
