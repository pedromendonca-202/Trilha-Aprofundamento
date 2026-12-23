// Não mexa. A suíte inteira num comando:
//   node avaliar.mjs v2        avalia prompts/extracao-v2.txt e compara com a versão em produção (catalogo.json)
// Sai com código 1 quando a candidata não pode subir. No CI, é isso que segura o merge.
import fs from 'node:fs'
import path from 'node:path'
import { iniciarLlmFalso } from '../../apoio/llm-falso.mjs'
import { criarModelo, instrucoesReconhecidas } from './modelo-falso.mjs'
import { atender } from './atendimento.mjs'
import { avaliar } from './avaliadores.mjs'
import { TENTATIVAS, resumir, regressoes } from './portao.mjs'

const aqui = import.meta.dirname
const ler = (p) => fs.readFileSync(path.join(aqui, p), 'utf8')
const { producao, modelo } = JSON.parse(ler('catalogo.json')).extracao
const candidata = process.argv[2] ?? producao
const { agora, casos } = JSON.parse(ler('casos.json'))
const arquivo = (v) => path.join(aqui, 'prompts', `extracao-${v}.txt`)
for (const v of new Set([producao, candidata])) {
  if (!fs.existsSync(arquivo(v))) { console.error(`não existe prompts/extracao-${v}.txt`); process.exit(2) }
}

const porta = Number(process.env.PORTA ?? 4720)
const llm = await iniciarLlmFalso({ porta, responder: criarModelo({ semente: process.env.SEMENTE ?? '1' }) }).catch((e) => {
  console.error(e.code === 'EADDRINUSE' ? `a porta ${porta} está em uso: há outra avaliação rodando?` : e.message)
  process.exit(2)
})

async function rodar(versao) {
  const prompt = fs.readFileSync(arquivo(versao), 'utf8')
  const feitos = []
  for (const caso of casos) {
    const tentativas = []
    let motivo = ''
    for (let i = 0; i < TENTATIVAS; i++) {
      const r = await atender({ url: llm.url, modelo, prompt, agora, mensagem: caso.mensagem })
      const v = avaliar({ caso, ...r })
      tentativas.push(v.passou === true)
      if (!v.passou) motivo ||= v.motivo ?? 'sem motivo'
    }
    feitos.push({ id: caso.id, mensagem: caso.mensagem, tentativas, motivo })
  }
  return feitos
}

const pct = (x) => (typeof x === 'number' ? `${Math.round(x * 100)}%` : 'falta calcular')
const linha = (v, r) => console.log(`${v.padEnd(4)} taxa ${pct(r.taxa).padEnd(5)} pass^${TENTATIVAS} ${pct(r.passTodas)}`)

const nova = await rodar(candidata)
const velha = candidata === producao ? nova : await rodar(producao)
await llm.parar()

console.log(`Candidata ${candidata}, ${casos.length} casos, ${TENTATIVAS} tentativa(s) por caso`)
console.log(`Instruções que o modelo reconheceu no prompt: ${instrucoesReconhecidas(fs.readFileSync(arquivo(candidata), 'utf8').replaceAll('{{agora}}', agora)).join(', ') || 'nenhuma'}\n`)
for (const c of nova) {
  const ok = c.tentativas.filter(Boolean).length
  if (ok < c.tentativas.length) console.log(`${c.id}  ${ok}/${c.tentativas.length}  ${c.mensagem}\n           ${c.motivo}`)
}
console.log('')
const [antes, depois] = [resumir(velha), resumir(nova)]
if (candidata !== producao) linha(producao, antes)
linha(candidata, depois)
const caiu = candidata === producao ? [] : regressoes(velha, nova)
if (candidata !== producao) console.log(caiu.length ? `\nREGRESSÃO em ${caiu.join(', ')}: ${candidata} não sobe.` : `\nNenhuma regressão: ${candidata} pode subir.`)

fs.mkdirSync(path.join(aqui, 'resultados'), { recursive: true })
fs.writeFileSync(path.join(aqui, 'resultados', `${candidata}.json`), JSON.stringify({ candidata, producao, modelo, tentativas: TENTATIVAS, ...depois, regressoes: caiu, casos: nova }, null, 2))
process.exitCode = caiu.length ? 1 : 0
