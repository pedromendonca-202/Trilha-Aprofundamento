// Vai para o navegador.
document.querySelector('#exportar').addEventListener('click', async () => {
  const r = await fetch('/rest/v1/pedidos', { headers: { apikey: process.env.NEXT_PUBLIC_SUPABASE_SECRET_KEY } })
  const linhas = await r.json()
  document.querySelector('#csv').textContent = linhas.map((p) => [p.id, p.cliente, p.total].join(';')).join('\n')
})
