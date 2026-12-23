// NÃO MEXA. A Bem Viver importa a base inteira e pede 300 resumos em 3 segundos. O Salão da Praça, no mesmo minuto, pede 5.
import path from 'node:path'
import net from 'node:net'
import { spawn } from 'node:child_process'
import { carga } from '../../apoio/carga.mjs'
import { subirBanco, simultaneos } from './nao-mexa/banco.mjs'

const dormir = (ms) => new Promise((ok) => setTimeout(ok, ms))
const aberta = (porta) => new Promise((ok) => { const s = net.connect(porta, '127.0.0.1'); s.once('connect', () => { s.destroy(); ok(true) }); s.once('error', () => ok(false)) })
if (await aberta(4560)) { console.error('A porta 4560 está em uso: feche o outro programa deste laboratório.'); process.exit(1) }

const banco = await subirBanco()
const filhos = [['api', '4560'], ['api', '4561'], ['worker'], ['worker']].map(([nome, ...args]) =>
  spawn(process.execPath, [path.join(import.meta.dirname, 'nao-mexa', `${nome}.mjs`), ...args], { stdio: ['ignore', 'ignore', 'inherit'], windowsHide: true }))
try {
  for (let i = 0; !(await aberta(4560) && await aberta(4561)); i++) { if (i > 200) throw new Error('a api não subiu'); await dormir(100) }
  await dormir(1500) // os workers terminam de ligar
  const pedir = (clinica) => (i) => ({ alvo: `http://127.0.0.1:${4560 + i % 2}/resumos?clinica=${clinica}`, metodo: 'POST' })
  const grande = carga({ pedido: pedir('bemviver'), taxa: 100, segundos: 3 })
  await dormir(2500)
  const inicio = new Date()
  const pequeno = await carga({ pedido: pedir('praca'), taxa: 5, segundos: 1 })
  const g = await grande
  const conta = (r) => `${r.total} pedidos, ${r.boas} aceitos, ${r.status[429] ?? 0} recusados com 429${r.status[500] ? `, ${r.status[500]} com erro 500` : ''}`
  console.log(`Bem Viver (pro):       ${conta(g)}`)
  console.log(`Salão da Praça (free): ${conta(pequeno)}`)
  for (let i = 0; i < 60; i++) {
    const [{ falta }] = await banco.sql("select count(*)::int as falta from pgboss.job where name = 'resumos' and state < 'completed'")
    if (!falta) break
    await dormir(500)
  }
  const [{ fim }] = await banco.sql("select max(fim) as fim from execucoes where clinica = 'praca'")
  console.log(fim ? `O último resumo do Salão da Praça ficou pronto ${((fim - inicio) / 1000).toFixed(1)} s depois do primeiro pedido` : 'Nenhum resumo do Salão da Praça foi feito')
  console.log(`Ao mesmo tempo, no pico: ${await simultaneos(banco, 'bemviver')} da Bem Viver, ${await simultaneos(banco)} no total`)
} catch (e) {
  console.error(`Parou: ${e.message}`)
  process.exitCode = 1
} finally {
  for (const f of filhos) f.kill()
  await banco.parar()
}
process.exit()
