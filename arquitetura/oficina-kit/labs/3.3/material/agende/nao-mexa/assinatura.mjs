// Não mexa. A conferência do Standard Webhooks: HMAC-SHA256 sobre "id.hora.corpo", em tempo constante, com janela de 5 minutos.
import { createHmac, timingSafeEqual } from 'node:crypto'

const chave = Buffer.from(process.env.WEBHOOK_SEGREDO.replace('whsec_', ''), 'base64')

export function conferirAssinatura({ corpoCru, cabecalhos }) {
  const id = cabecalhos['webhook-id'], quando = cabecalhos['webhook-timestamp']
  if (!id || !quando || !(Math.abs(Date.now() / 1000 - Number(quando)) <= 300)) return false
  const certa = createHmac('sha256', chave).update(`${id}.${quando}.`).update(corpoCru).digest()
  return (cabecalhos['webhook-signature'] ?? '').split(' ').some((item) => {
    const [versao, valor] = item.split(',')
    const veio = Buffer.from(valor ?? '', 'base64')
    return versao === 'v1' && veio.length === certa.length && timingSafeEqual(veio, certa)
  })
}
