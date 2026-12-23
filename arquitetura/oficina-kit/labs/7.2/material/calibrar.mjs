// Não mexa. Compara o juiz (prompts/juiz.txt) com os seus rótulos (rotulos.csv).
//   node calibrar.mjs
import fs from 'node:fs'
import path from 'node:path'
import { iniciarLlmFalso } from '../../apoio/llm-falso.mjs'
import { criarModelo } from './modelo-falso.mjs'
import { chamarModelo } from './atendimento.mjs'

export function lerRotulos(texto) {
  return texto.replace(/^\uFEFF/, '').split(/\r?\n/).slice(1).filter((l) => l.trim()).map((l) => {
    const [id, rotulo, ...resto] = l.split(';')
    return { id: id.trim(), rotulo: (rotulo ?? '').trim().toLowerCase(), resposta: resto.join(';').trim().replace(/^"|"$/g, '') }
  })
}

export async function calibrar({ pasta, porta }) {
  const rotulos = lerRotulos(fs.readFileSync(path.join(pasta, 'rotulos.csv'), 'utf8'))
  const faltam = rotulos.filter((r) => !['passa', 'falha'].includes(r.rotulo))
  if (faltam.length) throw new Error(`rotule antes de ouvir o juiz. Falta "passa" ou "falha" em: ${faltam.map((r) => r.id).join(', ')}`)
  const prompt = fs.readFileSync(path.join(pasta, 'prompts', 'juiz.txt'), 'utf8')
  const llm = await iniciarLlmFalso({ porta, responder: criarModelo() })
  try {
    for (const r of rotulos) r.juiz = await chamarModelo({ url: llm.url, modelo: 'juiz-de-mentira-1', prompt, mensagem: r.resposta })
  } finally { await llm.parar() }
  const ruins = rotulos.filter((r) => r.rotulo === 'falha')
  const boas = rotulos.filter((r) => r.rotulo === 'passa')
  return {
    rotulos,
    concordancia: rotulos.filter((r) => r.juiz === r.rotulo).length / rotulos.length,
    ruinsPegas: ruins.filter((r) => r.juiz === 'falha').length, ruins: ruins.length,
    boasAprovadas: boas.filter((r) => r.juiz === 'passa').length, boas: boas.length,
  }
}

if (process.argv[1] && path.resolve(process.argv[1]) === import.meta.filename) {
  try {
    const r = await calibrar({ pasta: import.meta.dirname, porta: Number(process.env.PORTA ?? 4721) })
    for (const x of r.rotulos) console.log(`${x.id}  você: ${x.rotulo}  juiz: ${x.juiz}${x.juiz === x.rotulo ? '' : `   <- ${x.resposta}`}`)
    console.log(`\nConcordância: ${Math.round(r.concordancia * 100)}%`)
    console.log(`Das ${r.ruins} que você reprovou, o juiz reprovou ${r.ruinsPegas}. Das ${r.boas} que você aprovou, aprovou ${r.boasAprovadas}.`)
    fs.mkdirSync(path.join(import.meta.dirname, 'resultados'), { recursive: true })
    fs.writeFileSync(path.join(import.meta.dirname, 'resultados', 'juiz.json'), JSON.stringify(r, null, 2))
  } catch (e) { console.error(e.message); process.exitCode = 2 }
}
