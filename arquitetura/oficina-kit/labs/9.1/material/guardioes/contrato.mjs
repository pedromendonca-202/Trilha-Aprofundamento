// É este que você muda.
// Protege: ___
// contrato/publicado.json é o que os clientes usam hoje. contrato/openapi.json é o que este PR quer publicar.
import { lerJson, terminar } from './comum.mjs'

const publicado = lerJson('contrato/publicado.json')
const novo = lerJson('contrato/openapi.json')
const problemas = []

for (const endereco of Object.keys(publicado.paths)) {
  if (!novo.paths[endereco]) problemas.push(`${endereco} sumiu: quem chama passa a receber 404. Mantenha o antigo e publique o novo ao lado`)
}

terminar(problemas)
