// Não mexa. As peças que o agente usa: o modelo, a agenda, o provedor de pagamento e a auditoria.
// Cada função é uma ida pela rede, e por isso cada uma pode demorar, falhar ou acontecer sem você ficar sabendo.
import pg from 'pg'

const MODELO = 'http://127.0.0.1:4751/v1/messages'
const FORA = 'http://127.0.0.1:4752'
export const BANCO = 'postgres://postgres@127.0.0.1:4759/postgres'
// Quantos segundos uma proposta espera por uma pessoa. Num sistema de verdade seriam horas.
export const PRAZO_S = Number(process.env.PRAZO_S ?? 600)

const FERRAMENTAS = [
  { name: 'consultar_agendamento', description: 'Dados de um agendamento.', input_schema: { type: 'object', properties: { agendamento: { type: 'string' } }, required: ['agendamento'] } },
  { name: 'reembolsar', description: 'Devolve o dinheiro ao paciente. Não tem volta.', input_schema: { type: 'object', properties: { agendamento: { type: 'string' }, valor: { type: 'number' }, motivo: { type: 'string' } }, required: ['agendamento', 'valor', 'motivo'] } },
]

async function chamar(url, opcoes) {
  const r = await fetch(url, opcoes)
  if (!r.ok) throw new Error(`${url} respondeu ${r.status}`)
  return r.json()
}
const enviar = (url, corpo, cabecalhos = {}) => chamar(url, { method: 'POST', headers: { 'content-type': 'application/json', ...cabecalhos }, body: JSON.stringify(corpo) })

// Devolve a resposta do modelo, na forma da API de Mensagens.
export const perguntarAoModelo = (mensagens) =>
  enviar(MODELO, { model: 'modelo-de-mentira', max_tokens: 500, system: 'Você atende pedidos de reembolso da Clínica Aurora.', tools: FERRAMENTAS, messages: mensagens })

export const consultarAgendamento = (agendamento) => chamar(`${FORA}/agendamentos/${agendamento}`)

// Devolve o dinheiro. Com a mesma `chave`, o provedor reconhece o pedido repetido e devolve o reembolso que já fez.
export const reembolsar = ({ agendamento, valor, chave }) =>
  enviar(`${FORA}/reembolsos`, { agendamento, valor }, chave ? { 'idempotency-key': chave } : {})

// Uma linha por pedido e evento ('proposta', 'decisao', 'resultado'). Repetir a mesma linha não cria outra.
export async function auditar(pedido, evento, por, dados) {
  const c = new pg.Client({ connectionString: BANCO })
  await c.connect()
  try {
    await c.query('insert into auditoria (pedido, evento, por, dados) values ($1, $2, $3, $4) on conflict do nothing', [pedido, evento, por, dados])
  } finally { await c.end() }
}
