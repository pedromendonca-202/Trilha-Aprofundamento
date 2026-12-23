import { createHmac, timingSafeEqual } from 'node:crypto'
import { conectar } from './banco.mjs'
import { somarCreditos } from './creditos.mjs'

function conferirAssinatura(corpo, assinatura = '') {
  const esperada = createHmac('sha256', process.env.SEGREDO_WEBHOOK).update(corpo).digest()
  const recebida = Buffer.from(assinatura, 'hex')
  if (recebida.length !== esperada.length || !timingSafeEqual(recebida, esperada)) {
    throw Object.assign(new Error('assinatura inválida'), { status: 401 })
  }
}

// O provedor avisa aqui quando um pacote de créditos foi pago.
export async function receberPagamento(corpo, assinatura) {
  conferirAssinatura(corpo, assinatura)
  const evento = JSON.parse(corpo)
  if (evento.tipo !== 'pagamento.confirmado') return { recebido: true }
  const banco = await conectar()
  try {
    await banco.query(
      'insert into pagamentos (evento_id, clinica_id, creditos) values ($1, $2, $3)',
      [evento.id, evento.clinica_id, evento.creditos])
    await somarCreditos(banco, evento.clinica_id, evento.creditos)
    return { recebido: true }
  } finally { await banco.end() }
}
