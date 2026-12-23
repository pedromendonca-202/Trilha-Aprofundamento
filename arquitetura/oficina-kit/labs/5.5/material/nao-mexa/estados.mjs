// NÃO MEXA. A máquina de estados de uma mensagem, gravada no banco. Uma linha por mudança; nada é apagado nem alterado.
//   recebida -> respondida -> enviada -> entregue
//                                     -> nao_entregue
import pg from 'pg'
import { traceAtual } from './telemetria.mjs'

export const pool = new pg.Pool({ connectionString: 'postgres://postgres@127.0.0.1:4559/postgres', max: 5 })
const ANTES = { recebida: null, respondida: 'recebida', enviada: 'respondida', entregue: 'enviada', nao_entregue: 'enviada' }

// O trace_id é o do span em que esta chamada acontece. idProvedor e detalhe são opcionais.
export async function gravarEstado(mensagemId, estado, { idProvedor, detalhe } = {}) {
  if (!(estado in ANTES)) throw new Error(`estado desconhecido: ${estado}`)
  const { rows: [ultimo] } = await pool.query('select estado from mensagem_estados where mensagem_id = $1 order by id desc limit 1', [mensagemId])
  if ((ultimo?.estado ?? null) !== ANTES[estado]) {
    const problema = `${mensagemId}: não se vai de ${ultimo?.estado ?? 'nada'} para ${estado}`
    console.error(problema) // o pg-boss guarda o erro do job no banco, e não no log
    throw new Error(problema)
  }
  await pool.query('insert into mensagem_estados (mensagem_id, estado, trace_id, id_provedor, detalhe) values ($1, $2, $3, $4, $5)',
    [mensagemId, estado, traceAtual() ?? null, idProvedor ?? null, detalhe ?? null])
}
// Qual das nossas mensagens o provedor chama por esse id? Devolve undefined se ainda não sabemos.
export async function mensagemDoProvedor(idProvedor) {
  const { rows: [m] } = await pool.query('select mensagem_id from mensagem_estados where id_provedor = $1 limit 1', [idProvedor])
  return m?.mensagem_id
}
export async function linhaDoTempo(mensagemId) {
  const { rows } = await pool.query('select estado, em, trace_id, id_provedor, detalhe from mensagem_estados where mensagem_id = $1 order by id', [mensagemId])
  return rows
}
