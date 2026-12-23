// Não mexa. Roda a suíte nos três modelos, com e sem cache, e mostra a tabela. Rode com: node rodar.mjs
import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import { MODELOS, subirModelos } from './modelos.mjs'
import { montar } from './prompt.mjs'
import { custo } from './conta.mjs'
import { REPETICOES, escolher } from './escolha.mjs'

const AQUI = path.dirname(fileURLToPath(import.meta.url))
const ler = (f) => fs.readFileSync(path.join(AQUI, f), 'utf8').replaceAll('\r\n', '\n')
const PACIENTES = ['Bia', 'Caio', 'Dora', 'Enzo', 'Flora', 'Gil', 'Hana']

const semCache = (p) => ({ ...p, system: p.system.map(({ cache_control, ...b }) => b) })

async function perguntar(modelo, pedido) {
  const t = performance.now()
  const r = await fetch('http://127.0.0.1:4770/v1/messages', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ ...pedido, model: modelo }) })
  const corpo = await r.json()
  if (!r.ok) throw new Error(`o provedor respondeu ${r.status}`)
  let intencao
  try { intencao = JSON.parse(corpo.content[0].text).intencao } catch { intencao = null }
  return { intencao, uso: corpo.usage, ms: performance.now() - t }
}

// Pergunta todos os casos a um modelo, `repeticoes` vezes, e resume numa linha da tabela.
async function medirModelo({ modelo, comCache, repeticoes, calcular, casos, instrucoes }) {
  const respostas = []
  const responder = async (n) => {
    const caso = casos[n % casos.length]
    // Cada mensagem chega num segundo diferente, de uma pessoa diferente.
    const agora = new Date(Date.UTC(2027, 2, 9, 12, 0, n)).toISOString()
    const pedido = montar({ instrucoes, agora, paciente: PACIENTES[n % PACIENTES.length], mensagem: caso.mensagem })
    respostas.push({ caso, ...(await perguntar(modelo, comCache ? pedido : semCache(pedido))) })
  }
  await responder(0) // a primeira vai sozinha: o cache só existe depois que alguém o escreveu
  let proxima = 1
  const trabalhar = async () => { while (proxima < casos.length * repeticoes) await responder(proxima++) }
  await Promise.all(Array.from({ length: 6 }, trabalhar))

  const errou = (c) => respostas.some((r) => r.caso === c && r.intencao !== c.esperado)
  const ms = respostas.map((r) => r.ms).sort((a, b) => a - b)
  const soma = (campo) => respostas.reduce((s, r) => s + (r.uso[campo] ?? 0), 0)
  return {
    modelo, comCache,
    acerto: respostas.filter((r) => r.intencao === r.caso.esperado).length / respostas.length,
    passaEmTodas: casos.filter((c) => !errou(c)).length / casos.length,
    criticosErrados: casos.filter((c) => c.critico && errou(c)).length,
    custoPorMil: respostas.reduce((s, r) => s + calcular(r.uso, MODELOS[modelo]), 0) / respostas.length * 1000,
    p50: Math.round(ms[Math.floor(ms.length / 2)]),
    tokens: { normais: soma('input_tokens'), escritos: soma('cache_creation_input_tokens'), lidos: soma('cache_read_input_tokens'), saida: soma('output_tokens') },
  }
}

export async function medir({ repeticoes = REPETICOES, calcular = custo } = {}) {
  const casos = JSON.parse(ler('casos.json'))
  const instrucoes = ler('instrucoes.txt')
  const linhas = []
  const llm = await subirModelos(casos)
  try {
    for (const comCache of [false, true]) {
      llm.zerar()
      for (const modelo of Object.keys(MODELOS)) linhas.push(await medirModelo({ modelo, comCache, repeticoes, calcular, casos, instrucoes }))
    }
  } finally { await llm.parar() }
  return linhas
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const linhas = await medir()
  const pct = (x) => `${Math.round(x * 100)}%`
  const cab = ['modelo', 'cache', 'acerto', `passa nas ${REPETICOES}`, 'críticos errados', 'US$ por 1.000', 'p50', 'tokens: normais / escritos / lidos / saída']
  const corpo = linhas.map((l) => [l.modelo, l.comCache ? 'com' : 'sem', pct(l.acerto), pct(l.passaEmTodas), l.criticosErrados, l.custoPorMil.toFixed(3), `${l.p50} ms`, Object.values(l.tokens).join(' / ')])
  const larg = cab.map((c, i) => Math.max(c.length, ...corpo.map((r) => String(r[i]).length)))
  for (const r of [cab, ...corpo]) console.log(r.map((v, i) => String(v).padEnd(larg[i])).join('  ').trimEnd())
  console.log(`\nescolha pela regra de escolha.mjs, na tabela com cache: ${escolher(linhas.filter((l) => l.comCache)) ?? 'nenhum modelo serve'}`)
  fs.writeFileSync(path.join(AQUI, 'resultados.json'), JSON.stringify(linhas, null, 2) + '\n')
}
