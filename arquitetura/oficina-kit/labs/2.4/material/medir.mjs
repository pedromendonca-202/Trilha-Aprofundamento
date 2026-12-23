// NÃO MEXA. Sobe os programas de uma divisão, marca 1.000 consultas e conta o que aconteceu.
//   node medir.mjs uma-peca
//   node medir.mjs cinco-servicos
//   node medir.mjs minha
//   node medir.mjs minha --fora ia      com um módulo fora do ar
import net from 'node:net'
import path from 'node:path'
import { spawn } from 'node:child_process'
import { fileURLToPath, pathToFileURL } from 'node:url'
import { carga } from '../../apoio/carga.mjs'

const aqui = path.dirname(fileURLToPath(import.meta.url))
export const MODULOS = ['agenda', 'cobranca', 'prontuario', 'ia', 'aviso']
const PORTA = 4240

// O que há de errado numa divisão, ou null.
export function defeito({ programas, depois } = {}) {
  if (!Array.isArray(programas) || !Array.isArray(depois)) return 'faltam as listas `programas` e `depois`'
  const todos = programas.flat()
  for (const m of MODULOS) if (todos.filter((x) => x === m).length !== 1) return `o módulo ${m} tem de aparecer uma vez em programas`
  const estranho = [...todos, ...depois].find((m) => !MODULOS.includes(m))
  if (estranho) return `não existe o módulo ${estranho}`
  if (depois.includes('agenda')) return 'a agenda não pode ficar para depois: é ela que responde'
  if (programas.some((p) => !p.length)) return 'há um programa sem nenhum módulo'
  return null
}

const aberta = (porta) => new Promise((ok) => {
  const s = net.connect(porta, '127.0.0.1')
  s.once('connect', () => { s.destroy(); ok(true) })
  s.once('error', () => ok(false))
})

export async function medir({ programas, depois }, { fora = '', taxa = 100, segundos = 10, limiteMs = 60_000 } = {}) {
  const errada = defeito({ programas, depois })
  if (errada) throw new Error(errada)
  const emOrdem = [...programas].sort((a, b) => b.includes('agenda') - a.includes('agenda'))
  const onde = Object.fromEntries(emOrdem.flatMap((modulos, i) => modulos.map((m) => [m, PORTA + i])))
  const abertos = []
  try {
    for (const [i, modulos] of emOrdem.entries()) {
      const porta = PORTA + i
      if (await aberta(porta)) throw new Error(`a porta ${porta} já está em uso: feche a medição que ficou aberta`)
      const p = spawn(process.execPath, [path.join(aqui, 'programa.mjs'), JSON.stringify({ porta, modulos, onde, depois, fora })], { stdio: 'ignore', windowsHide: true })
      abertos.push(p)
      const limite = Date.now() + 20_000
      while (!(await aberta(porta))) {
        if (p.exitCode !== null || Date.now() > limite) throw new Error(`o programa de ${modulos.join(', ')} não abriu a porta ${porta}`)
        await new Promise((ok) => setTimeout(ok, 50))
      }
    }
    const r = await carga({ alvo: `http://127.0.0.1:${PORTA}/marcar`, pedido: () => ({ metodo: 'POST' }), taxa, segundos, limiteMs })
    await new Promise((ok) => setTimeout(ok, 400))
    const { saltosAntes, saltosDepois, pendentes } = await (await fetch(`http://127.0.0.1:${PORTA}/conta`)).json()
    return { programas: programas.length, pedidos: r.total, bons: (100 * r.boas) / r.total, saltosAntes: saltosAntes / r.total, saltosDepois: saltosDepois / r.total, p50: r.p50, p95: r.p95, pendentes, semResposta: (r.status.timeout ?? 0) + (r.status.erro ?? 0) }
  } finally {
    await Promise.all(abertos.map((p) => new Promise((ok) => { if (p.exitCode !== null) return ok(); p.once('exit', ok); p.kill() })))
  }
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const { divisoes } = await import(pathToFileURL(path.join(aqui, 'divisao.mjs')).href)
  const [nome, opcao, fora] = process.argv.slice(2)
  if (!divisoes[nome]) { console.error(`escolha uma divisão: ${Object.keys(divisoes).join(', ')}`); process.exit(2) }
  if (opcao && (opcao !== '--fora' || !MODULOS.includes(fora))) { console.error(`use --fora com um destes: ${MODULOS.join(', ')}`); process.exit(2) }
  try {
    const m = await medir(divisoes[nome], { fora })
    console.log(`${nome}${fora ? `, com ${fora} fora do ar` : ''}: ${m.programas} programa(s), ${m.pedidos} consultas pedidas`)
    console.log(`  saltos antes da resposta    ${m.saltosAntes.toFixed(1)}`)
    console.log(`  saltos depois da resposta   ${m.saltosDepois.toFixed(1)}`)
    console.log(`  pedidos que deram certo     ${m.bons.toFixed(1)}%`)
    console.log(`  p50 e p95                   ${Math.round(m.p50)} ms e ${Math.round(m.p95)} ms`)
    if (m.semResposta || m.p50 > 100) console.log('  (a máquina está ocupada: feche outros programas e meça de novo antes de olhar o p95)')
    console.log(`  ficou anotado para refazer  ${m.pendentes}`)
  } catch (e) { console.error(e.message); process.exit(1) }
}
