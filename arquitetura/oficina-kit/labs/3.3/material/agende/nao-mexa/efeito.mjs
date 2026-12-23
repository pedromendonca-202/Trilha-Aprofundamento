// Não mexa.

// O aviso diz que algo mudou. O que mudou, e quanto, se pergunta ao provedor.
export async function consultarPagamento(id) {
  const r = await fetch(`${process.env.PROVEDOR_URL}/pagamentos/${encodeURIComponent(id)}`, { signal: AbortSignal.timeout(5000) })
  if (!r.ok) throw new Error(`o provedor respondeu ${r.status}`)
  return r.json()
}

// O efeito. Chamar duas vezes credita duas vezes.
export async function creditar(cliente, { avisoId, pagamento }) {
  await cliente.query('insert into creditos (aviso_id, pagamento_id, valor_centavos) values ($1, $2, $3)', [avisoId, pagamento.id, pagamento.valorCentavos])
}
