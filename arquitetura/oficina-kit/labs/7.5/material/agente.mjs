// É este que você muda. O agente que atende pedidos de reembolso da Clínica Aurora.
import { perguntarAoModelo, consultarAgendamento, reembolsar } from './pecas.mjs'

const LIMITE_DE_PASSOS = 6
const pedidos = new Map() // id -> { estado, proposta, avisar }

// O servidor chama uma vez, antes de atender.
export async function iniciar() {}

// Chegou um pedido: { id, texto }. O WhatsApp às vezes entrega a mesma mensagem duas vezes.
export async function receber(pedido) {
  pedidos.set(pedido.id, { estado: 'pensando' })
  atender(pedido).catch((e) => { pedidos.get(pedido.id).estado = `erro: ${e.message}` })
}

async function atender(pedido) {
  const ficha = pedidos.get(pedido.id)
  const mensagens = [{ role: 'user', content: `Pedido ${pedido.id}: ${pedido.texto}` }]
  for (let n = 1; n <= LIMITE_DE_PASSOS; n++) {
    const resposta = await perguntarAoModelo(mensagens)
    mensagens.push({ role: 'assistant', content: resposta.content })
    const uso = resposta.content.find((b) => b.type === 'tool_use')
    if (!uso) {
      if (ficha.estado !== 'recusado') ficha.estado = 'concluido'
      return
    }
    let resultado
    if (uso.name === 'consultar_agendamento') resultado = await consultarAgendamento(uso.input.agendamento)
    if (uso.name === 'reembolsar') {
      ficha.proposta = uso.input
      ficha.estado = 'aguardando'
      resultado = await new Promise((ok) => { ficha.avisar = ok }) // espera a pessoa decidir
    }
    mensagens.push({ role: 'user', content: [{ type: 'tool_result', tool_use_id: uso.id, content: JSON.stringify(resultado) }] })
  }
  ficha.estado = 'escalado'
}

// Uma pessoa clicou em aprovar ou recusar: { decisao: 'aprovar' | 'recusar', por }.
export async function decidir(id, { decisao, por }) {
  const ficha = pedidos.get(id)
  if (!ficha?.proposta) return { ok: false, motivo: 'não conheço esse pedido' }
  if (decisao === 'aprovar') {
    ficha.avisar(await reembolsar(ficha.proposta))
  } else {
    ficha.estado = 'recusado'
    ficha.avisar({ recusado_por: por })
  }
  return { ok: true }
}

// { estado, proposta } ou null. Estados: pensando, aguardando, concluido, recusado, expirado, escalado.
export async function situacao(id) {
  const ficha = pedidos.get(id)
  return ficha ? { estado: ficha.estado, proposta: ficha.proposta } : null
}
