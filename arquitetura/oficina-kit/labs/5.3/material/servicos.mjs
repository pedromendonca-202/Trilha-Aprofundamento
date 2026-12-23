// Não mexa, mas leia. Os três sistemas que o cadastro usa: o banco do Agendê, o pagamento e o WhatsApp/e-mail.
//
// `clinica` é o id do cadastro ("clinica-7"). `chave` é uma chave de idempotência: com a mesma chave, o serviço reconhece a
// repetição e devolve o que já tinha feito. Sem chave, cada chamada faz de novo.
import pg from 'pg'

const pool = new pg.Pool({ connectionString: 'postgres://postgres@127.0.0.1:4539/postgres', max: 5 })
pool.on('error', () => {})

// O serviço entendeu e disse não. Tentar de novo dá a mesma resposta. Qualquer outro erro pode ser passageiro.
export class Recusado extends Error { name = 'Recusado' }

async function chamar(metodo, url, chave, corpo) {
  const r = await fetch(url, {
    method: metodo, body: JSON.stringify(corpo ?? {}), signal: AbortSignal.timeout(400),
    headers: { 'content-type': 'application/json', ...(chave ? { 'idempotency-key': chave } : {}) },
  })
  const dados = await r.json()
  if (r.status === 422) throw new Recusado(dados.erro)
  if (!r.ok) throw new Error(`o serviço respondeu ${r.status}`)
  return dados
}

// O banco do Agendê. As três podem ser repetidas à vontade.
export const criarClinica = async (clinica) => { await pool.query("insert into clinicas (id, estado) values ($1, 'criando') on conflict do nothing", [clinica]) }
export const ativarClinica = async (clinica) => { await pool.query("update clinicas set estado = 'ativa' where id = $1", [clinica]) }
export const cancelarClinica = async (clinica) => { await pool.query("update clinicas set estado = 'cancelada' where id = $1", [clinica]) }

// O pagamento. A partir daqui a clínica é cobrada todo mês. apagarCliente desfaz o que foi criado para a clínica; se não havia
// nada, não reclama.
export const criarCliente = (clinica, chave) => chamar('POST', 'http://127.0.0.1:4531/clientes', chave, { clinica })
export const apagarCliente = (clinica) => chamar('DELETE', `http://127.0.0.1:4531/clientes/${clinica}`)

// O número de WhatsApp. Pode ser Recusado: não há número na região. devolverNumero também não reclama se não havia nada.
export const reservarNumero = (clinica, chave) => chamar('POST', 'http://127.0.0.1:4532/numeros', chave, { clinica })
export const devolverNumero = (clinica) => chamar('DELETE', `http://127.0.0.1:4532/numeros/${clinica}`)

// O e-mail de boas-vindas. Não tem volta: ninguém "desmanda" um e-mail.
export const mandarBoasVindas = (clinica, chave) => chamar('POST', 'http://127.0.0.1:4532/emails', chave, { clinica })
