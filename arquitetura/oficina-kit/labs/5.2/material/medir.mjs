// Não mexa.
//   node medir.mjs compras       100 compras, com respostas que se perdem no caminho
//   node medir.mjs conversas     20 conversas de 3 mensagens, mais uma com soluço e uma com veneno
import fs from 'node:fs'
import path from 'node:path'
import { PgBoss } from 'pg-boss'
import { iniciarPostgres } from '../../apoio/postgres.mjs'
import { iniciarAgende } from './agende.mjs'
import { cobrar, iniciarPagamento } from './pagamento.mjs'
import { creditar } from './creditar.mjs'
import { fila, opcoes, quandoDesistir } from './atender.mjs'

const parte = process.argv[2]
const json = process.argv.includes('--json')
if (!['compras', 'conversas'].includes(parte)) { console.log('Diga o que medir: node medir.mjs compras   ou   node medir.mjs conversas'); process.exit(1) }
const dormir = (ms) => new Promise((r) => setTimeout(r, ms))
const esperar = async (ate, limiteMs) => { const fim = Date.now() + limiteMs; while (!(await ate()) && Date.now() < fim) await dormir(100) }

const banco = await iniciarPostgres({ pasta: path.join(import.meta.dirname, '.dados', 'pg'), porta: 4529, zerar: true })
await banco.sql(fs.readFileSync(path.join(import.meta.dirname, 'tabelas.sql'), 'utf8'))
const pool = banco.pool({ max: 20 })
const boss = new PgBoss({ connectionString: banco.url })
boss.on('error', () => {})
await boss.start()

async function compras() {
  await boss.createQueue('creditar', { retryLimit: 5 })
  const clinicas = Array.from({ length: 10 }, (_, i) => `clinica-${i + 1}`)
  await banco.sql('insert into clinicas (id) select unnest($1::text[])', [[...clinicas, 'lenta', 'abandonada']])
  const pagamento = await iniciarPagamento(4521)
  const agende = await iniciarAgende(4520, {
    pool,
    pagar: (o) => cobrar(4521, o),
    avisarFila: (tx, dados) => boss.send('creditar', dados, { db: { executeSql: (texto, valores) => tx.query(texto, valores) } }),
  })
  // Quem credita. A cada cinco avisos, o processo "morre" depois de creditar e antes de avisar a fila que terminou.
  let entregas = 0
  await boss.work('creditar', { localConcurrency: 5, pollingIntervalSeconds: 0.5, burstWhenBatchFull: true }, async ([aviso]) => {
    const tx = await pool.connect()
    try { await tx.query('begin'); await creditar(aviso.data, tx); await tx.query('commit') } catch (e) { await tx.query('rollback'); throw e } finally { tx.release() }
    if (++entregas % 5 === 0) throw new Error('o processo morreu antes de confirmar')
  })

  const pedir = async (chave, pedido) => {
    try {
      const r = await fetch('http://127.0.0.1:4520/creditos', { method: 'POST', headers: { 'idempotency-key': chave, connection: 'close' }, body: JSON.stringify(pedido), signal: AbortSignal.timeout(3000) })
      return { status: r.status, corpo: await r.json() }
    } catch { return { status: 'sem resposta' } }
  }
  const insistir = async (chave, pedido) => {
    for (let t = 1; ; t++) {
      const r = await pedir(chave, pedido)
      if (t === 8 || ![409, 504, 'sem resposta'].includes(r.status)) return { ...r, tentativas: t }
      await dormir(100 + Math.random() * 200)
    }
  }
  const pedidos = Array.from({ length: 100 }, (_, i) => ({ chave: `compra-${i + 1}`, pedido: { clinica: clinicas[i % 10], creditos: 100 } }))
  const respostas = []
  const falta = [...pedidos]
  await Promise.all(Array.from({ length: 10 }, async () => { for (let p; (p = falta.shift());) respostas.push(await insistir(p.chave, p.pedido)) }))
  // Espera a fila esvaziar.
  await esperar(async () => (await banco.sql("select count(*)::int as n from pgboss.job where name = 'creditar' and state < 'completed'"))[0].n === 0, 15_000)
  const [{ creditos }] = await banco.sql('select sum(creditos)::int as creditos from clinicas')
  const cobrancas = pagamento.cobrancas.length

  const outroValor = await insistir('compra-1', { clinica: 'clinica-1', creditos: 900 })
  const primeira = await insistir('compra-2', { clinica: 'clinica-2', creditos: 100 })
  const daCompra2 = (await banco.sql("select resposta from compras where chave = 'compra-2'"))[0]?.resposta
  const depois = pagamento.cobrancas.length
  const juntos = await Promise.all([pedir('dupla', { clinica: 'lenta', creditos: 100 }), pedir('dupla', { clinica: 'lenta', creditos: 100 })])
  await dormir(300)
  // Alguém reservou esta compra, e o processo dele morreu faz um minuto.
  await banco.sql("insert into compras (chave, clinica, creditos, trabalhando_ate) values ('abandonada', 'abandonada', 100, now() - interval '1 minute')")
  const abandonada = await insistir('abandonada', { clinica: 'abandonada', creditos: 100 })
  const de = (c) => pagamento.cobrancas.filter((x) => x.clinica === c).length
  return {
    compras: 100, terminaram: respostas.filter((r) => r.status === 201).length, tentativas: respostas.reduce((s, r) => s + r.tentativas, 0),
    cobrancas, creditos, avisos: entregas,
    outroValor: outroValor.status, cobrouDeNovo: depois - cobrancas, repetida: primeira.status, mesmaResposta: Boolean(daCompra2?.cobranca) && primeira.corpo?.cobranca === daCompra2.cobranca,
    juntos: juntos.map((r) => r.status), cobrancasJuntos: de('lenta'), abandonada: abandonada.status, cobrancasAbandonada: de('abandonada'),
  }
}

async function conversas() {
  await boss.createQueue('atender-mortas')
  await boss.createQueue('atender', { ...fila, deadLetter: 'atender-mortas' })
  const DEMORA = [0, 400, 250, 100] // a primeira pergunta é a mais difícil para a IA
  const agora = new Map()
  const r = { juntasNaConversa: 0, conversasAoMesmoTempo: 0 }
  const falhou = new Set()
  await boss.work('atender', { localConcurrency: 5, pollingIntervalSeconds: 0.5, burstWhenBatchFull: true }, async ([{ data: m }]) => {
    agora.set(m.conversa, (agora.get(m.conversa) ?? 0) + 1)
    r.juntasNaConversa = Math.max(r.juntasNaConversa, agora.get(m.conversa))
    r.conversasAoMesmoTempo = Math.max(r.conversasAoMesmoTempo, agora.size)
    try {
      await dormir(DEMORA[m.numero])
      if (m.conversa === 'com-veneno' && m.numero === 1) throw new Error('áudio corrompido')
      if (m.conversa === 'com-soluço' && m.numero === 1 && !falhou.has('s')) { falhou.add('s'); throw new Error('a IA estava ocupada') }
      await pool.query('insert into respostas (conversa, mensagem) values ($1, $2)', [m.conversa, m.numero])
    } finally {
      if (agora.get(m.conversa) === 1) agora.delete(m.conversa); else agora.set(m.conversa, agora.get(m.conversa) - 1)
    }
  })
  await boss.work('atender-mortas', { pollingIntervalSeconds: 0.5, includeMetadata: true }, async ([morta]) => {
    const anotar = (motivo) => pool.query('insert into para_alguem_olhar values ($1, $2, $3)', [morta.data.conversa, morta.data.numero, motivo])
    await quandoDesistir(morta, { boss, anotar })
  })
  const nomes = [...Array.from({ length: 20 }, (_, i) => `conversa-${i + 1}`), 'com-soluço', 'com-veneno']
  await Promise.all(nomes.map(async (conversa) => {
    for (const numero of [1, 2, 3]) { const m = { conversa, numero, texto: `mensagem ${numero}` }; await boss.send('atender', m, opcoes(m)) }
  }))
  // Termina quando tudo foi respondido, ou quando nada novo acontece por 5 segundos.
  let n = -1, mudou = Date.now()
  await esperar(async () => {
    const [{ total }] = await banco.sql('select count(*)::int as total from respostas')
    if (total !== n) { n = total; mudou = Date.now() }
    return total >= 65 || Date.now() - mudou > 5000
  }, 40_000)
  r.ordem = Object.fromEntries((await banco.sql("select conversa, array_agg(mensagem order by id) as m from respostas group by conversa")).map((l) => [l.conversa, l.m]))
  r.travadas = await boss.getBlockedKeys('atender').catch(() => [])
  r.paraOlhar = await banco.sql('select conversa, mensagem from para_alguem_olhar')
  return r
}

const r = parte === 'compras' ? await compras() : await conversas()
if (json) console.log(`@@${JSON.stringify(r)}`)
else if (parte === 'compras') {
  console.log(`compras pedidas                 ${r.compras}   (o navegador precisou de ${r.tentativas} pedidos; ${r.terminaram} compras terminaram)`)
  console.log(`cobranças no cartão             ${r.cobrancas}`)
  console.log(`créditos que deviam entrar      ${r.compras * 100}`)
  console.log(`créditos que entraram           ${r.creditos}   (a fila entregou ${r.avisos} avisos)`)
  console.log(`mesma chave, outro valor        ${r.outroValor}`)
  console.log(`mesma chave, depois de pronta   ${r.repetida}, ${r.mesmaResposta ? 'com a mesma resposta' : 'com uma resposta diferente'}, ${r.cobrouDeNovo} cobrança(s) a mais`)
  console.log(`dois pedidos ao mesmo tempo     ${r.juntos.join(' e ')}, ${r.cobrancasJuntos} cobrança(s)`)
  console.log(`compra abandonada no meio       ${r.abandonada}, ${r.cobrancasAbandonada} cobrança(s)`)
} else {
  const certas = Object.entries(r.ordem).filter(([c, m]) => c.startsWith('conversa-') && m.join() === '1,2,3').length
  for (const c of ['conversa-1', 'conversa-2', 'com-soluço', 'com-veneno']) console.log(`${c.padEnd(12)} respostas na ordem: ${(r.ordem[c] ?? []).join(', ') || 'nenhuma'}`)
  console.log(`\nconversas em ordem                          ${certas} de 20`)
  console.log(`mensagens da mesma conversa ao mesmo tempo  até ${r.juntasNaConversa}`)
  console.log(`conversas ao mesmo tempo                    até ${r.conversasAoMesmoTempo}`)
  console.log(`conversas travadas                          ${r.travadas.join(', ') || 'nenhuma'}`)
  console.log(`para alguém olhar                           ${r.paraOlhar.map((x) => `${x.conversa}, mensagem ${x.mensagem}`).join('; ') || 'nada'}`)
}
await boss.stop({ graceful: false })
await banco.parar()
process.exit()
