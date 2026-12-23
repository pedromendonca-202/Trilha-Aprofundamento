// Não mexa. Tudo o que existe fora do seu servidor: o banco (4759), o modelo de mentira (4751), a agenda e o provedor de
// pagamento (4752). Eles continuam de pé quando o seu servidor (4750) morre, como na vida real.
import fs from 'node:fs'
import http from 'node:http'
import net from 'node:net'
import path from 'node:path'
import { spawn } from 'node:child_process'
import { fileURLToPath } from 'node:url'
import { iniciarPostgres } from '../../apoio/postgres.mjs'
import { iniciarLlmFalso } from '../../apoio/llm-falso.mjs'

const AQUI = path.dirname(fileURLToPath(import.meta.url))
export const dormir = (ms) => new Promise((ok) => setTimeout(ok, ms))

export async function subirMundo(nome = 'mundo') {
  const banco = await iniciarPostgres({ pasta: path.join(AQUI, '.dados', nome), porta: 4759, zerar: true })
  await banco.sql('create table auditoria (pedido text, evento text, por text, dados jsonb, em timestamptz not null default now(), primary key (pedido, evento))')

  // O modelo: primeiro consulta, depois propõe o reembolso, depois escreve ao paciente. Como um modelo de verdade, se
  // ouvir a mesma conversa de novo pode responder outra coisa: aqui, na segunda vez ele propõe metade do valor.
  const vezes = new Map()
  const perguntas = []
  const llm = await iniciarLlmFalso({
    porta: 4751, latenciaMs: 80,
    responder: ({ corpo }) => {
      const conversa = JSON.stringify(corpo.messages)
      const pedido = /Pedido (\S+):/.exec(corpo.messages[0].content)?.[1]
      const vez = (vezes.get(conversa) ?? 0) + 1
      vezes.set(conversa, vez)
      perguntas.push({ pedido, repetida: vez > 1 })
      const resultados = corpo.messages.filter((m) => Array.isArray(m.content) && m.content[0]?.type === 'tool_result')
      if (resultados.length === 0) return { usarFerramenta: { nome: 'consultar_agendamento', entrada: { agendamento: `ag-${pedido}` } } }
      if (resultados.length === 1) return { usarFerramenta: { nome: 'reembolsar', entrada: { agendamento: `ag-${pedido}`, valor: vez > 1 ? 90 : 180, motivo: 'cancelou com 30 horas de antecedência' } } }
      return 'Obrigado por avisar. O seu pedido foi tratado pela clínica.'
    },
  })

  const contas = { consultas: [], reembolsos: [], demoraMs: 0 }
  const porChave = new Map()
  const fora = http.createServer(async (req, res) => {
    let texto = ''
    for await (const d of req) texto += d
    const responder = (corpo) => { if (!res.destroyed) { res.writeHead(200, { 'content-type': 'application/json' }); res.end(JSON.stringify(corpo)) } }
    if (req.url.startsWith('/agendamentos/')) {
      const id = req.url.split('/')[2]
      contas.consultas.push(id)
      return responder({ id, valor: 180, cancelado_com_horas: 30, regra: 'até 24 horas antes, devolve tudo' })
    }
    const chave = req.headers['idempotency-key']
    let feito = chave && porChave.get(chave)
    if (!feito) {
      feito = { reembolso: `re_${contas.reembolsos.length + 1}`, ...JSON.parse(texto) }
      contas.reembolsos.push(feito) // o dinheiro saiu AQUI, antes de a resposta chegar a quem pediu
      if (chave) porChave.set(chave, feito)
    }
    if (contas.demoraMs) await dormir(contas.demoraMs)
    responder(feito)
  })
  await new Promise((ok, erro) => fora.once('error', erro).listen(4752, '127.0.0.1', ok))

  return {
    banco, contas, perguntas,
    reembolsosDe: (pedido) => contas.reembolsos.filter((r) => r.agendamento === `ag-${pedido}`),
    auditoria: (pedido) => banco.sql('select evento, por, dados from auditoria where pedido = $1 order by em', [pedido]),
    async parar() {
      fora.closeAllConnections()
      await Promise.allSettled([new Promise((ok) => fora.close(ok)), llm.parar()])
      await banco.parar()
    },
  }
}

// O seu servidor, como um programa à parte. matar() é a queda: sem aviso e sem tempo de salvar nada.
export async function subirServidor(env = {}) {
  const registro = path.join(AQUI, 'servidor.log')
  const p = spawn(process.execPath, ['servidor.mjs'], { cwd: AQUI, env: { ...process.env, NODE_TEST_CONTEXT: undefined, ...env }, windowsHide: true, stdio: ['ignore', 'pipe', 'pipe'] })
  let saida = ''
  let acabou = false
  for (const s of [p.stdout, p.stderr]) s.on('data', (d) => { saida += d })
  p.once('exit', () => { acabou = true; fs.writeFileSync(registro, saida) })
  const servidor = { matar: () => new Promise((ok) => { if (acabou) return ok(); p.once('exit', () => ok()); p.kill('SIGKILL') }), saida: () => saida }
  const limite = Date.now() + 30_000
  const aberta = () => new Promise((ok) => { const s = net.connect(4750, '127.0.0.1'); s.once('connect', () => { s.destroy(); ok(true) }); s.once('error', () => ok(false)) })
  while (!(await aberta())) {
    if (acabou) throw new Error(`o servidor não subiu: ${saida.trim().split('\n').slice(-4).join(' ')}`)
    if (Date.now() > limite) { await servidor.matar(); throw new Error('o servidor não abriu a porta 4750 em 30 s') }
    await dormir(80)
  }
  return servidor
}

async function falar(metodo, caminho, corpo) {
  try {
    const r = await fetch(`http://127.0.0.1:4750${caminho}`, { method: metodo, headers: { 'content-type': 'application/json' }, body: corpo && JSON.stringify(corpo), signal: AbortSignal.timeout(20_000) })
    return { status: r.status, corpo: await r.json() }
  } catch { return { status: 0, corpo: null } }
}
export const pedir = (id) => falar('POST', '/pedidos', { id, texto: 'Oi, cancelei ontem e queria o dinheiro de volta.' })
export const decidirPelaTela = (id, decisao, por) => falar('POST', `/aprovacoes/${id}`, { decisao, por })
export const ver = (id) => falar('GET', `/pedidos/${id}`)
// Olha o pedido até ele chegar ao estado pedido e devolve a última situação vista. Desiste no fim do tempo, ou em 3 segundos
// se o servidor insistir que não conhece o pedido.
export async function esperar(id, estado, segundos = 12) {
  const inicio = Date.now()
  let r
  let conhece = false
  do {
    r = await ver(id)
    if (r.corpo?.estado === estado) return r.corpo
    conhece ||= r.status === 200
    await dormir(150)
  } while (Date.now() - inicio < (conhece || r.status !== 404 ? segundos : 3) * 1000)
  return r.corpo
}
