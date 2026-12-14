// Vai para o navegador.
const chave = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY
fetch('/api/hoje', { headers: { apikey: chave } })
  .then((r) => r.json())
  .then((d) => { document.querySelector('#hoje').textContent = d.total ? `${d.total} pedidos hoje` : d.erro })
