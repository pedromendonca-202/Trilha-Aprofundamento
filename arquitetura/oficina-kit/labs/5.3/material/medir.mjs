// Não mexa.
//   node medir.mjs aviso       parte A: derruba o registrar() em cada ponto possível
//   node medir.mjs cadastro    parte B: 30 cadastros, com o processo morto no meio três vezes
import fs from 'node:fs'
import path from 'node:path'
import { spawn } from 'node:child_process'
import { PgBoss } from 'pg-boss'
import { iniciarPostgres } from '../../apoio/postgres.mjs'
import { iniciarServico } from './mundo.mjs'

const parte = process.argv[2]
const json = process.argv.includes('--json')
if (!['aviso', 'cadastro'].includes(parte)) { console.log('Diga o que medir: node medir.mjs aviso   ou   node medir.mjs cadastro'); process.exit(1) }
const AQUI = import.meta.dirname
const dormir = (ms) => new Promise((r) => setTimeout(r, ms))
const ligar = (args, saida = 'inherit') => spawn(process.execPath, args, { cwd: AQUI, windowsHide: true, stdio: ['ignore', saida, saida, 'ipc'] })

const banco = await iniciarPostgres({ pasta: path.join(AQUI, '.dados', 'pg'), porta: 4539, zerar: true })
await banco.sql('create table clinicas (id text primary key, estado text not null)')

async function aviso() {
  const boss = new PgBoss({ connectionString: banco.url })
  boss.on('error', () => {})
  await boss.start()
  await boss.createQueue('clinica-criada')
  const linhas = []
  for (let n = 1; n <= 12; n++) {
    const p = ligar(['morrer.mjs', `clinica-${n}`, String(n)], json ? 'ignore' : 'inherit')
    let onde = 'erro'
    p.on('message', (m) => (onde = m))
    await new Promise((r) => p.on('exit', r))
    linhas.push({ n, onde })
    if (onde === 'fim' || onde === 'erro') break
  }
  await dormir(300)
  const gravadas = new Set((await banco.sql('select id from clinicas')).map((l) => l.id))
  const avisos = (await banco.sql("select data->>'clinica' as c from pgboss.job where name = 'clinica-criada'")).map((l) => l.c)
  for (const l of linhas) Object.assign(l, { clinica: gravadas.has(`clinica-${l.n}`), avisos: avisos.filter((c) => c === `clinica-${l.n}`).length })
  await boss.stop({ graceful: false })
  return linhas
}

async function cadastro() {
  let trabalhador, quebrou = false, matando = false, mortes = 0, vivo = true
  const aceitos = new Set()
  const nasce = () => new Promise((pronto) => {
    trabalhador = ligar(['trabalhador.mjs'], json ? 'ignore' : 'pipe')
    // Do que ele escreve, só a primeira linha de cada erro: a pilha inteira esconderia o resto.
    for (const s of [trabalhador.stdout, trabalhador.stderr]) s?.on('data', (d) => { for (const l of String(d).split('\n')) if (/^[^\s\]]/.test(l)) console.log(`  ${l.trim().slice(0, 110)}`) })
    trabalhador.on('message', (m) => { if (m === 'pronto') pronto(); else aceitos.add(m) })
    trabalhador.on('error', () => {})
    trabalhador.once('exit', () => { if (!matando && vivo) quebrou = true; pronto() })
  })
  let ligado
  // Três momentos ruins, um de cada vez: o serviço faz o trabalho, a resposta não sai e o processo do Agendê morre.
  const PONTOS = [
    { metodo: 'POST', tipo: 'clientes', vez: 24, diz: 'depois de criar um cliente no pagamento' },
    { metodo: 'DELETE', tipo: 'clientes', vez: 2, diz: 'no meio de um desfazer' },
    { metodo: 'POST', tipo: 'emails', vez: 8, diz: 'depois de mandar um e-mail' },
  ]
  const aoFazer = (metodo, tipo) => {
    if (matando) return true // o processo está morrendo: nada mais chega a ele
    const p = PONTOS.find((x) => x.metodo === metodo && x.tipo === tipo && x.vez > 0)
    if (!p || --p.vez > 0) return false
    matando = true
    trabalhador.once('exit', () => {
      mortes++
      if (!json) console.log(`  o processo morreu ${p.diz}. Ligando de novo.`)
      if (vivo) ligado = nasce()
      matando = false
    })
    trabalhador.kill('SIGKILL')
    return true
  }
  const pagamento = await iniciarServico(4531, aoFazer)
  const whatsapp = await iniciarServico(4532, aoFazer)
  if (!json) console.log('30 pedidos de cadastro. Os serviços falham de vez em quando.')
  ligado = nasce()
  // Um pedido a cada 60 ms. Quem não recebeu "aceito" pede de novo; quem recebeu foi embora e não volta.
  for (const limite = Date.now() + 30_000; aceitos.size < 30 && !quebrou && Date.now() < limite;) {
    for (let i = 1; i <= 30; i++) {
      if (aceitos.has(`clinica-${i}`)) continue
      await ligado
      if (trabalhador.connected) trabalhador.send(`clinica-${i}`, () => {})
      await dormir(60)
    }
    await dormir(200)
  }
  if (quebrou) throw new Error('o processo dos cadastros caiu sozinho: há um erro em cadastro.mjs')
  if (aceitos.size < 30) throw new Error(`só ${aceitos.size} de 30 pedidos foram aceitos: iniciar() está dando erro ou não volta`)
  // Termina quando não há clínica esperando, ou quando nada acontece há 6 segundos.
  let retrato = '', mudou = Date.now()
  const inicio = Date.now()
  while (Date.now() - inicio < 45_000) {
    await dormir(250)
    const estados = await banco.sql('select estado, count(*)::int as n from clinicas group by 1 order by 1')
    const novo = JSON.stringify([estados, pagamento.chamadas, whatsapp.chamadas, mortes])
    if (novo !== retrato || matando) { retrato = novo; mudou = Date.now() }
    const paradas = estados.find((e) => e.estado === 'criando')?.n ?? 0
    if (Date.now() - mudou > (paradas ? 6000 : 2500)) break
  }
  vivo = false
  if (trabalhador.exitCode === null) { const morto = new Promise((r) => trabalhador.once('exit', r)); trabalhador.kill('SIGKILL'); await morto }
  const clinicas = await banco.sql('select id, estado from clinicas')
  const tudo = [...pagamento.feitos, ...whatsapp.feitos]
  const de = (id, tipo) => tudo.filter((f) => f.clinica === id && f.tipo === tipo).length
  const estado = (e) => clinicas.filter((c) => c.estado === e)
  const vivas = new Set(estado('ativa').map((c) => c.id))
  pagamento.parar(); whatsapp.parar()
  return {
    mortes, gravadas: clinicas.length, ativas: vivas.size, canceladas: estado('cancelada').length, paradas: estado('criando').length,
    faltando: [...vivas].filter((id) => !de(id, 'clientes') || !de(id, 'numeros') || !de(id, 'emails')).length,
    repetidas: [...vivas].filter((id) => de(id, 'clientes') > 1 || de(id, 'numeros') > 1).length,
    emailsRepetidos: clinicas.filter((c) => de(c.id, 'emails') > 1).length,
    clientesSobrando: new Set(tudo.filter((f) => f.tipo === 'clientes' && !vivas.has(f.clinica)).map((f) => f.clinica)).size,
    numerosSobrando: new Set(tudo.filter((f) => f.tipo === 'numeros' && !vivas.has(f.clinica)).map((f) => f.clinica)).size,
    emailsIndevidos: tudo.filter((f) => f.tipo === 'emails' && !vivas.has(f.clinica)).length,
  }
}

const r = parte === 'aviso' ? await aviso() : await cadastro()
if (json) console.log(`@@${JSON.stringify(r)}`)
else if (parte === 'aviso') {
  console.log('o processo morre logo depois de    clínica no banco   aviso na fila')
  for (const l of r) {
    const errado = l.onde !== 'erro' && l.clinica !== l.avisos > 0
    console.log(`${(l.onde === 'fim' ? '(não morre)' : l.onde).padEnd(35)}${(l.clinica ? 'sim' : 'não').padEnd(19)}${(l.avisos ? 'sim' : 'não').padEnd(6)}${errado ? '  <-- um lado sabe, o outro não' : ''}`)
  }
} else {
  const l = (nome, n) => console.log(`${nome.padEnd(52)}${String(n).padStart(3)}`)
  console.log('')
  l('pedidos aceitos', 30)
  l('clínicas ativas', r.ativas)
  l('clínicas canceladas', r.canceladas)
  l('clínicas paradas em "criando"', r.paradas)
  console.log('')
  l('ativas sem cliente, número ou e-mail', r.faltando)
  l('ativas com cliente ou número repetido', r.repetidas)
  l('clínicas que receberam o e-mail mais de uma vez', r.emailsRepetidos)
  l('clientes cobrados sem ter clínica ativa', r.clientesSobrando)
  l('números presos sem ter clínica ativa', r.numerosSobrando)
}
await banco.parar()
process.exit()
