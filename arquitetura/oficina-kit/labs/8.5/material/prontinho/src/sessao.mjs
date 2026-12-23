import { createHmac, timingSafeEqual } from 'node:crypto'

const recusar = () => Object.assign(new Error('entre de novo'), { status: 401 })

// O login vem do provedor: dados em base64url, ponto, assinatura.
export function clinicaDoPedido(req) {
  const [dados = '', assinatura = ''] = (req.headers.authorization ?? '').replace('Bearer ', '').split('.')
  const esperada = createHmac('sha256', process.env.SEGREDO_LOGIN).update(dados).digest()
  const recebida = Buffer.from(assinatura, 'base64url')
  if (recebida.length !== esperada.length || !timingSafeEqual(recebida, esperada)) throw recusar()
  const { exp, app_metadata } = JSON.parse(Buffer.from(dados, 'base64url'))
  if (exp * 1000 < Date.now()) throw recusar()
  return app_metadata.clinica_id
}
