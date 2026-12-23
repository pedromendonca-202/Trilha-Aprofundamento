import { conectar } from './banco.mjs'
import { gastarCredito } from './creditos.mjs'

async function perguntarAoModelo(anotacao) {
  const r = await fetch(`${process.env.LLM_URL}/v1/messages`, {
    method: 'POST',
    headers: { 'content-type': 'application/json' },
    body: JSON.stringify({
      model: 'modelo-de-mentira', max_tokens: 800,
      system: 'Resuma a anotação da consulta em três frases.',
      messages: [{ role: 'user', content: anotacao }],
    }),
  })
  if (!r.ok) throw new Error(`o modelo respondeu ${r.status}`)
  return (await r.json()).content[0].text
}

export async function criarResumo(clinica, consultaId) {
  const banco = await conectar()
  try {
    const { rows: [consulta] } = await banco.query(
      'select id, anotacao from consultas where id = $1 and clinica_id = $2', [consultaId, clinica])
    if (!consulta) throw Object.assign(new Error('consulta não encontrada'), { status: 404 })
    await gastarCredito(banco, clinica)
    const texto = await perguntarAoModelo(consulta.anotacao)
    const { rows: [resumo] } = await banco.query(
      'insert into resumos (clinica_id, consulta_id, texto) values ($1, $2, $3) returning id, texto',
      [clinica, consultaId, texto])
    return resumo
  } finally { await banco.end() }
}

export async function verResumo(clinica, id) {
  const banco = await conectar()
  try {
    const { rows: [resumo] } = await banco.query('select * from resumos where id = $1 and clinica_id = $2', [id, clinica])
    if (!resumo) throw Object.assign(new Error('resumo não encontrado'), { status: 404 })
    return resumo
  } finally { await banco.end() }
}
