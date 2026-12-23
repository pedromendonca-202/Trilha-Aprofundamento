// Não mexa. O dia ruim, sempre igual:  node cenario.mjs   (uns 30 segundos)
//
//   1. o provedor confirma 60 pagamentos, 40 deles nos três primeiros segundos
//   2. no meio desses 40, o Agendê cai e fica uns 5 segundos fora (para o provedor, mais de uma hora)
//   3. o provedor entrega de novo 10 avisos que já tinha entregue
//   4. a fila do Agendê roda de novo 5 tarefas que já tinha terminado
//   5. chegam um aviso com a assinatura errada e um aviso de dez minutos atrás
import path from 'node:path'
import fs from 'node:fs'
import net from 'node:net'
import { spawn } from 'node:child_process'
import { fileURLToPath } from 'node:url'
import { iniciarPostgres } from '../../apoio/postgres.mjs'
import { iniciarCaos } from '../../apoio/caos.mjs'
import { iniciarProvedor } from './provedor/provedor.mjs'
import { decidir } from './provedor/politica.mjs'

const AQUI = path.dirname(fileURLToPath(import.meta.url))
const PROVEDOR = 4330, REDE = 4331, AGENDE = 4332, BANCO = 4339
const ANTES = 40, DEPOIS = 20
// Segredo de exemplo, só deste laboratório.
const SEGREDO = `whsec_${Buffer.from('exemplo-do-laboratorio-3-3').toString('base64')}`
const dormir = (ms) => new Promise((ok) => setTimeout(ok, ms))
const ocupada = (porta) => new Promise((ok) => { const s = net.connect(porta, '127.0.0.1'); s.once('connect', () => { s.destroy(); ok(true) }); s.once('error', () => ok(false)) })

async function ligarAgende(banco) {
  const p = spawn(process.execPath, [path.join(AQUI, 'agende', 'nao-mexa', 'servidor.mjs')], {
    windowsHide: true, stdio: ['ignore', 'pipe', 'pipe'],
    env: { ...process.env, NODE_TEST_CONTEXT: undefined, PORTA: String(AGENDE), BANCO_URL: banco.url, PROVEDOR_URL: `http://127.0.0.1:${PROVEDOR}`, WEBHOOK_SEGREDO: SEGREDO },
  })
  const agende = { saida: '', caiu: false, derrubar: () => new Promise((ok) => { if (agende.caiu) return ok(); p.once('exit', ok); p.kill('SIGKILL') }) }
  for (const s of [p.stdout, p.stderr]) s.on('data', (d) => (agende.saida += d))
  p.once('exit', () => (agende.caiu = true))
  const fim = Date.now() + 30_000
  while (!(await ocupada(AGENDE))) {
    if (agende.caiu) throw new Error(`o Agendê não subiu:\n${agende.saida.trim().split('\n').slice(0, 8).join('\n')}`)
    if (Date.now() > fim) { await agende.derrubar(); throw new Error('o Agendê não abriu a porta em 30 segundos') }
    await dormir(50)
  }
  return agende
}

export async function rodarCenario({ dizer = () => {} } = {}) {
  for (const porta of [PROVEDOR, REDE, AGENDE]) if (await ocupada(porta)) throw new Error(`a porta ${porta} está em uso: feche o outro terminal que ficou rodando este laboratório`)
  const banco = await iniciarPostgres({ pasta: path.join(AQUI, '.dados', 'pg'), porta: BANCO, zerar: true })
  const provedor = await iniciarProvedor({ porta: PROVEDOR, destino: `http://127.0.0.1:${REDE}/webhooks/pagamento`, segredo: SEGREDO, decidir })
  const rede = await iniciarCaos({ porta: REDE, para: AGENDE })
  let agende
  const encerrar = () => agende?.derrubar()
  process.once('exit', encerrar)
  const olhar = (rota = '', opcoes) => fetch(`http://127.0.0.1:${AGENDE}/laboratorio${rota}`, opcoes).then((r) => r.json())
  // Espera a conta parar de mudar: a fila pode levar uns segundos para devolver a tarefa que se perdeu na queda.
  const assentar = async (paradoPor = 800, limite = 3500) => {
    const fim = Date.now() + limite
    let antes = '', desde = Date.now(), r
    while (Date.now() < fim) {
      r = await olhar()
      const agora = `${r.creditos.length}/${r.naFila}/${provedor.parado()}`
      if (agora !== antes) { antes = agora; desde = Date.now() }
      if (provedor.parado() && r.naFila === 0 && Date.now() - desde > paradoPor) break
      await dormir(200)
    }
    return r
  }
  try {
    agende = await ligarAgende(banco)
    dizer('1. o provedor começa a confirmar os pagamentos')
    const criando = provedor.criarPagamentos(ANTES, 3000)
    await dormir(1500)
    dizer('2. o Agendê caiu')
    const caiuEm = Date.now()
    rede.fora = true
    let registro = agende.saida
    await agende.derrubar()
    await dormir(4000)
    agende = await ligarAgende(banco)
    rede.fora = false
    const voltouEm = Date.now()
    dizer('   e voltou')
    await criando
    await provedor.criarPagamentos(DEPOIS, 2000)
    // Se a máquina demorou para religar o Agendê, o provedor já está nas esperas longas: dê mais tempo a ele.
    await assentar(1500, 20_000 + Math.min(20_000, 2 * Math.max(0, voltouEm - caiuEm - 6000)))

    dizer('3. o provedor entrega de novo 10 avisos')
    provedor.reenviar(10)
    const antesDaFila = await assentar()
    dizer('4. a fila do Agendê repete 5 tarefas')
    const repetidas = await olhar('/repetir', { method: 'POST' })
    await assentar()

    dizer('5. chegam um aviso falso e um aviso velho')
    const corpo = JSON.stringify({ type: 'pagamento.confirmado', timestamp: new Date().toISOString(), data: { pagamentoId: 'pag_002' } })
    // Numa máquina ocupada a resposta pode passar de 1 s. Aí pergunta de novo: interessa o que ele responde, não a pressa.
    const mandar = async (aviso) => { let r; for (let i = 0; i < 4 && !r?.status; i++) r = await provedor.mandar(aviso); return r }
    const falso = await mandar({ id: 'msg_falso', corpo, segredo: `whsec_${Buffer.from('outra-chave-que-nao-e-a-nossa').toString('base64')}` })
    const velho = await mandar({ id: 'msg_velho', corpo, quando: Math.floor(Date.now() / 1000) - 600 })
    const { creditos } = await assentar()
    registro += agende.saida

    // Durante a queda não há quem responda, então essas tentativas não contam para o tempo de resposta.
    const valem = provedor.tentativas.filter((t) => t.em < caiuEm || t.em - t.ms > voltouEm)
    const tempos = valem.map((t) => t.ms).sort((a, b) => a - b)
    const bons = creditos.filter((c) => !['msg_falso', 'msg_velho'].includes(c.aviso_id))
    const distintos = new Set(bons.map((c) => c.pagamento_id)).size
    const estado = (e) => provedor.avisos.filter((a) => a.estado === e).length
    return {
      pagamentos: provedor.pagamentos.size, entregues: estado('entregue'), desistidos: estado('desistido'), pendentes: provedor.avisos.length - estado('entregue') - estado('desistido'), tentativas: provedor.tentativas.length,
      creditos: bons.length, aMaisAntesDaFila: antesDaFila.creditos.length - new Set(antesDaFila.creditos.map((c) => c.pagamento_id)).size, semCredito: provedor.pagamentos.size - distintos, aMais: bons.length - distintos, repetidas,
      semResposta: valem.filter((t) => t.status === null).length, p95: Math.round(tempos[Math.floor(tempos.length * 0.95)] ?? 0),
      falso: { status: falso.status, creditou: creditos.some((c) => c.aviso_id === 'msg_falso') },
      velho: { status: velho.status, creditou: creditos.some((c) => c.aviso_id === 'msg_velho') },
      registro,
    }
  } finally {
    process.removeListener('exit', encerrar)
    await rede.parar()
    await agende?.derrubar()
    await provedor.parar()
    await banco.parar('immediate').catch(() => {})
  }
}

export function tabela(r) {
  const resposta = (x) => `${x.status ?? 'sem resposta'}, ${x.creditou ? 'CREDITOU' : 'não creditou'}`
  const linhas = [
    ['pagamentos confirmados no provedor', r.pagamentos],
    ['avisos de que o provedor desistiu', r.desistidos],
    ['pagamentos sem crédito no Agendê', r.semCredito],
    ['créditos a mais', r.aMais],
    ['avisos sem resposta em 1 s (fora da queda)', r.semResposta],
    ['95% das respostas em até', `${r.p95} ms`],
    ['aviso com a assinatura errada', resposta(r.falso)],
    ['aviso de dez minutos atrás', resposta(r.velho)],
  ]
  return linhas.map(([a, b]) => `${a.padEnd(46, '.')} ${b}`).join('\n')
}

if (process.argv[1] && fs.realpathSync(process.argv[1]) === fs.realpathSync(fileURLToPath(import.meta.url))) {
  try {
    const r = await rodarCenario({ dizer: console.log })
    console.log(`\n${tabela(r)}`)
    const erros = [...new Set(r.registro.split('\n').filter((l) => l.trim()))]
    if (erros.length) console.log(`\nO Agendê escreveu no registro:\n  ${erros.slice(0, 5).join('\n  ')}`)
    process.exit(0)
  } catch (e) {
    console.error(e.message)
    process.exit(1)
  }
}
