// NÃO MEXA. Sobe o sistema, manda cinco mensagens de clínicas diferentes, espera e investiga uma reclamação.
//   node rodar.mjs          investiga a mensagem da reclamação
//   node rodar.mjs msg-1    investiga outra
import fs from 'node:fs'
import path from 'node:path'
import net from 'node:net'
import { spawn } from 'node:child_process'
import { subirDeFora, NUMERO_RUIM } from './nao-mexa/sistema.mjs'
import { cascata, lerSpans } from './nao-mexa/cascata.mjs'

const dormir = (ms) => new Promise((ok) => setTimeout(ok, ms))
const aberta = (porta) => new Promise((ok) => { const s = net.connect(porta, '127.0.0.1'); s.once('connect', () => { s.destroy(); ok(true) }); s.once('error', () => ok(false)) })
const qual = process.argv[2] ?? 'msg-3'
if (await aberta(4550)) { console.error('A porta 4550 está em uso: feche o outro programa deste laboratório.'); process.exit(1) }

const fora = await subirDeFora()
const filhos = []
try {
  for (const nome of ['api', 'worker']) {
    const saida = fs.openSync(path.join(import.meta.dirname, `${nome}.log`), 'w')
    filhos.push(spawn(process.execPath, [path.join(import.meta.dirname, `${nome}.mjs`)], { stdio: ['ignore', saida, saida], windowsHide: true }))
    // Um de cada vez: quem sobe primeiro cria as tabelas da fila.
    for (let i = 0; nome === 'api' && !(await aberta(4550)); i++) {
      if (i > 200 || filhos[0].exitCode !== null) throw new Error(`a api não subiu:\n${fs.readFileSync(path.join(import.meta.dirname, 'api.log'), 'utf8')}`)
      await dormir(100)
    }
  }
  for (const [i, clinica] of ['praca', 'bem-viver-07', 'aurora', 'bem-viver-31', 'aurora'].entries()) {
    const telefone = i === 2 ? NUMERO_RUIM : `+55 11 91111-000${i + 1}`
    await fetch('http://127.0.0.1:4550/mensagens', { method: 'POST', body: JSON.stringify({ clinica, telefone, texto: 'Tem horário amanhã?' }) })
  }
  console.log('Cinco mensagens enviadas. Esperando o sistema trabalhar...\n')
  await dormir(12_000)

  if (qual === 'msg-3') console.log('RECLAMAÇÃO: "A Clínica Aurora diz que a paciente da msg-3 não recebeu resposta. O que aconteceu?"\n')
  const linha = await (await fetch(`http://127.0.0.1:4550/mensagens/${qual}/linha-do-tempo`)).json()
  console.log(`Linha do tempo da ${qual}:`)
  for (const l of linha) console.log(`  ${l.em.slice(11, 23)}  ${l.estado.padEnd(13)} ${(l.id_provedor ?? '').padEnd(11)} ${l.detalhe ?? ''}`)
  if (!linha.length) console.log('  (nenhum estado gravado)')

  const spans = lerSpans()
  const traces = new Set([...linha.map((l) => l.trace_id), ...spans.filter((s) => s.atributos['mensagem.id'] === qual).map((s) => s.trace)].filter(Boolean))
  console.log(`\nTraces ligados à ${qual}:`)
  for (const t of traces) { const dele = spans.filter((s) => s.trace === t); if (dele.length) console.log(`${cascata(dele)}\n`) }
  if (!traces.size) console.log(`  (nenhum: há ${new Set(spans.map((s) => s.trace)).size} traces soltos em telemetria/spans.jsonl, e nada diz qual é o dela)`)
  console.log('\nMétricas:\n' + (await (await fetch('http://127.0.0.1:4550/metricas')).text()).replace(/^/gm, '  '))
} catch (e) {
  console.error(`Parou: ${e.message}`)
  process.exitCode = 1
} finally {
  for (const f of filhos) f.kill()
  await fora.parar()
}
process.exit()
