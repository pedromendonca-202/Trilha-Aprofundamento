// É este que você muda. O gateway de LLM do Agendê: todo pedido ao modelo passa por aqui.
import { CHAVES, PROVEDORES, chamarProvedor, custo } from './pecas.mjs'

const gasto = {} // cliente -> µ$ gastos neste mês
const cache = new Map()

export const gastos = () => ({ ...gasto })

// Recebe a chave virtual e o pedido { system, messages, max_tokens }. Devolve { status, corpo, por }.
export async function atender(chave, pedido) {
  const dono = CHAVES[chave]
  if (!dono) return { status: 401, corpo: { erro: 'chave desconhecida' } }

  const jaRespondida = cache.get(JSON.stringify(pedido.messages))
  if (jaRespondida) return { status: 200, corpo: jaRespondida, por: 'cache' }

  if ((gasto[dono.cliente] ?? 0) >= dono.teto) return { status: 402, corpo: { erro: 'orçamento do mês esgotado' } }

  const [principal] = PROVEDORES
  const r = await chamarProvedor(principal, pedido)
  if (r.status !== 200) return { ...r, por: principal.nome }

  gasto[dono.cliente] = (gasto[dono.cliente] ?? 0) + custo(principal, r.corpo.usage)
  cache.set(JSON.stringify(pedido.messages), r.corpo)
  return { ...r, por: principal.nome }
}
