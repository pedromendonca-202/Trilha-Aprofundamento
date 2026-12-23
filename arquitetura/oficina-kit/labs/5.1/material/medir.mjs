// Não mexa. Sobe tudo, abre a página no ritmo de sempre e conta o que chegou ao provedor em cada fase.
//   node medir.mjs
import { iniciarCaos } from '../../apoio/caos.mjs'
import { carga, percentil } from '../../apoio/carga.mjs'
import { iniciarAgende } from './agende.mjs'
import { iniciarProvedor } from './provedor.mjs'

const dormir = (ms) => new Promise((r) => setTimeout(r, ms))
const agende = await iniciarAgende(4510)
const provedor = await iniciarProvedor(4512)
const rede = await iniciarCaos({ porta: 4511, para: 4512 })
const abrir = async (pagina) => { const r = await fetch(`http://127.0.0.1:4510/conversas?pagina=${pagina}`, { signal: AbortSignal.timeout(15_000) }); return { status: r.status, corpo: await r.json() } }

// Cada grupo se mede de novo se a máquina engasgar no meio dele. "Voltou" só faz sentido logo depois de "fora do ar".
const GRUPOS = [
  [{ nome: 'saudável', estado: 'saudavel', atraso: 0, segundos: 4 }],
  [{ nome: 'com soluço', estado: 'soluco', atraso: 0, segundos: 4 }],
  [{ nome: 'fora do ar', estado: 'fora', atraso: 2000, segundos: 6 }, { nome: 'voltou', estado: 'saudavel', atraso: 0, segundos: 6 }],
]
const ENGASGO = 150 // ms: acima disto, um limite de tempo pode estourar sem culpa do código
const ORCAMENTO = 48 // segundos para a medida inteira, com as repetições
const TAXA = 30
const json = process.argv.includes('--json')
if (!json) console.log(`${TAXA} páginas por segundo. Leva uns 25 segundos, ou até 50 se a máquina estiver ocupada.\n`)

// Se a máquina está ocupada com outra coisa, os tempos não valem: mede o atraso de um relógio de 20 ms.
let atrasos = [], marca = performance.now()
setInterval(() => { const agora = performance.now(); atrasos.push(agora - marca - 20); marca = agora }, 20)

let base = 0
async function medirFase(fase) {
  provedor.estado = fase.estado
  rede.atraso = fase.atraso
  const paginas = new Map()
  atrasos = []; marca = performance.now()
  const r = await carga({ taxa: TAXA, segundos: fase.segundos, acao: async (i) => {
    const { status, corpo } = await abrir(base + i)
    paginas.set(i, status !== 200 ? 'erro' : corpo.antigo ? 'antiga' : 'fresca')
    return status
  } })
  const linhas = r.amostras.map((a) => ({ pagina: base + a.i, em: a.em, ms: a.ms, veio: paginas.get(a.i) ?? 'erro' }))
  const medida = { nome: fase.nome, segundos: fase.segundos, base, fim: base + r.total, linhas, engasgo: Math.max(...atrasos) }
  base += 100_000
  return medida
}

// Antes de cada grupo, o provedor está bom e a página vem fresca: nada do grupo anterior atrapalha.
async function acalmar() {
  provedor.estado = 'saudavel'
  rede.atraso = 0
  for (let i = 0, boas = 0; i < 50 && boas < 3; i++) {
    const r = await abrir(-1).catch(() => null)
    if (r?.status === 200 && !r.corpo.antigo) boas++
    else await dormir(100)
  }
}

const saida = []
const duracao = (grupo) => grupo.reduce((s, f) => s + f.segundos, 0) + 1
const pior = (medidas) => Math.max(...medidas.map((f) => f.engasgo))
const comecou = performance.now()
for (const [i, grupo] of GRUPOS.entries()) {
  const faltam = GRUPOS.slice(i).reduce((s, g) => s + duracao(g), 0)
  let melhor
  do {
    if (melhor && !json) console.log(`A máquina engasgou em "${grupo[0].nome}". Medindo de novo.\n`)
    await acalmar()
    const medidas = []
    for (const fase of grupo) medidas.push(await medirFase(fase))
    if (!melhor || pior(medidas) < pior(melhor)) melhor = medidas
  } while (pior(melhor) > ENGASGO && (performance.now() - comecou) / 1000 + faltam < ORCAMENTO)
  saida.push(...melhor)
}
for (const f of saida) {
  const daFase = provedor.chegadas.filter((c) => c.pagina >= f.base && c.pagina < f.fim)
  f.chamadas = daFase.map((c) => c.pagina)
  const veio = new Map(f.linhas.map((l) => [l.pagina, l.veio]))
  const vezes = (pagina) => f.chamadas.filter((p) => p === pagina).length
  // Respostas boas e demoradas: quantas o Agendê esperou até o fim, e quantas largou no meio.
  const lentas = daFase.filter((c) => c.lenta && !c.falha)
  f.lentas = { total: lentas.length, cortadas: lentas.filter((c) => vezes(c.pagina) > 1 || veio.get(c.pagina) !== 'fresca').length }
  // Páginas que deram de cara com uma falha: quantas vieram frescas mesmo assim.
  const falhas = [...new Set(daFase.filter((c) => c.falha).map((c) => c.pagina))]
  f.falhas = { total: falhas.length, salvas: falhas.filter((p) => veio.get(p) === 'fresca').length }
  // Quanto tempo passou entre uma pergunta e a seguinte, da mesma página.
  const antes = new Map()
  f.esperas = daFase.flatMap((c) => { const e = antes.has(c.pagina) ? [c.em - antes.get(c.pagina)] : []; antes.set(c.pagina, c.em); return e })
}
if (json) console.log(`@@${JSON.stringify(saida)}`)
else {
  const c = (x, n) => String(x).padStart(n)
  console.log('provedor       páginas  perguntas  por página      p50      p95     máx   frescas  antigas  erro')
  for (const f of saida) {
    const ms = f.linhas.map((l) => l.ms), conta = (v) => f.linhas.filter((l) => l.veio === v).length
    console.log(f.nome.padEnd(14) + c(f.linhas.length, 8) + c(f.chamadas.length, 11) + c((f.chamadas.length / f.linhas.length).toFixed(2), 12)
      + [50, 95, 100].map((p) => c(`${Math.round(percentil(ms, p))} ms`, 9)).join('') + c(conta('fresca'), 10) + c(conta('antiga'), 9) + c(conta('erro'), 6))
  }
  const engasgo = pior(saida)
  if (engasgo > ENGASGO) console.log(`\nA máquina engasgou por ${Math.round(engasgo)} ms no meio da medida. Se um número parecer estranho, feche o que estiver pesado e meça de novo.`)
}
await dormir(50)
process.exit()
