// É este que você muda.
// Protege: ___
// Os casos rodam contra respostas gravadas do modelo: é de graça, rápido e igual em toda execução.
import fs from 'node:fs'
import path from 'node:path'
import { RAIZ, digital, ler, lerJson, terminar } from './comum.mjs'

const casos = lerJson('evals/casos.json')
const limites = lerJson('evals/limites.json')
const gravacao = `evals/gravacoes/${digital(ler('src/ia/prompts/entender-pedido.md'))}.json`

if (!fs.existsSync(path.join(RAIZ, gravacao))) {
  terminar([`o prompt mudou e ninguém rodou os casos com ele: falta ${gravacao}`])
} else {
  const respostas = lerJson(gravacao)
  let certos = 0
  let dolares = 0
  for (const caso of casos) {
    const r = respostas[caso.id]
    const igual = JSON.stringify(JSON.parse(r.texto)) === JSON.stringify(caso.esperado)
    if (igual) certos++
    else console.log(`errou ${caso.id}: "${caso.mensagem}"`)
    dolares += (r.uso.input_tokens * limites.dolaresPorMilhao.entrada + r.uso.output_tokens * limites.dolaresPorMilhao.saida) / 1e6
  }
  const acerto = certos / casos.length
  console.log(`acertou ${certos} de ${casos.length}; US$ ${(dolares / casos.length).toFixed(5)} por mensagem`)
  terminar(acerto >= limites.acertoMinimo ? [] : [`acerto de ${Math.round(acerto * 100)}%, e o mínimo é ${limites.acertoMinimo * 100}%`])
}
