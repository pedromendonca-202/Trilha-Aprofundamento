// Aula 6.7: o app do aluno em dias ruins. Roda o ~/oficina/fechado/app.mjs numa porta à parte e olha de fora:
// resposta, tempo, log e o que ficou no banco.
import { spawn } from 'node:child_process'
import { randomUUID } from 'node:crypto'
import { existsSync } from 'node:fs'
import { join } from 'node:path'
import { KIT, OFICINA, Relatorio, docker, rodar } from '../ferramentas/comum.mjs'

const PASTA = join(OFICINA, 'fechado'), PORTA = '4679', APP = `http://127.0.0.1:${PORTA}`
const lab = (...a) => rodar('sh', [join(KIT, 'lab-6-7', 'lab.sh'), ...a], { capturar: true, tolera: true })
const sql = (q) => docker(['exec', '-i', 'fechado-banco', 'psql', '-X', '-At', '-U', 'postgres', '-v', 'ON_ERROR_STOP=1'], { capturar: true, entrada: q }).saida
const dormir = (ms) => new Promise((ok) => setTimeout(ok, ms))
const PRAZO = 10_000

async function pedir(caminho, corpo) {
  const ini = performance.now()
  try {
    const r = await fetch(APP + caminho, { signal: AbortSignal.timeout(PRAZO), ...(corpo ? { method: 'POST', body: JSON.stringify(corpo) } : {}) })
    const texto = await r.text()
    let json = {}
    try { json = JSON.parse(texto) } catch {}
    return { status: r.status, json, texto, seg: (performance.now() - ini) / 1000 }
  } catch { return { status: 0, json: {}, texto: '', seg: PRAZO / 1000 } }
}
const disse = (r) => (r.status ? `respondeu ${r.status}` : `sem resposta em ${PRAZO / 1000} s`)

export async function conferir() {
  const r = new Relatorio('6.7', 'Conferência da 6.7: a escola num dia ruim')
  const dePe = docker(['ps', '-q', '-f', 'name=^fechado-(banco|api|moderador)$'], { capturar: true, tolera: true }).saida.split('\n').filter(Boolean).length === 3
  if (!r.item(dePe && existsSync(join(PASTA, 'app.mjs')), 'o laboratório está de pé', 'lab-6-7/lab.sh subir (e, se o banco ficou desligado, lab-6-7/lab.sh banco normal)')) return r.fechar()
  lab('moderador', 'normal')
  const log = []
  const app = spawn('node', ['app.mjs'], { cwd: PASTA, env: { ...process.env, PORTA }, stdio: ['ignore', 'pipe', 'pipe'] })
  for (const s of [app.stdout, app.stderr]) s.setEncoding('utf8').on('data', (d) => log.push(...d.split('\n').filter(Boolean)))
  const eventos = (desde) => log.slice(desde).flatMap((l) => { try { return [JSON.parse(l)] } catch { return [] } }).filter((e) => e?.evento === 'falha_controle')
  // O código da resposta tem de estar numa linha falha_controle do log.
  const registrado = async (desde, resposta) => { await dormir(200); return !!resposta.json.correlacao && eventos(desde).some((e) => e.correlacao === resposta.json.correlacao) }
  const antes = sql("select coalesce(json_agg(a), '[]') from alunos a")
  try {
    for (let i = 0; i < 50 && !(await pedir('/nada')).status; i++) await dormir(100)

    console.log('\nDia normal')
    const ana = await pedir('/aula?aluno=ana')
    if (!r.item(ana.status === 200, `ana, matrícula ativa: entra (${disse(ana)})`, log.at(-1))) return r.fechar()
    for (const [nome, caso] of [['beto', 'matrícula suspensa'], ['dora', 'matrícula trancada'], ['caio', 'sem matrícula']]) {
      const x = await pedir(`/aula?aluno=${nome}`)
      r.item(x.status === 403, `${nome}, ${caso}: não entra (${disse(x)})`, 'a porta deve exigir a prova de que pode, e não procurar a prova de que não pode')
    }

    console.log('\nSem o banco')
    let desde = log.length
    lab('banco', 'fora')
    for (const nome of ['beto', 'ana']) {
      const x = await pedir(`/aula?aluno=${nome}`)
      r.item(x.status === 503, `${nome}: 503, "não consegui conferir" (${disse(x)})`, x.status === 200 ? 'o erro da consulta foi ignorado, e a porta abriu' : 'confira o campo error da consulta e ponha um prazo nela')
      r.item(await registrado(desde, x), `${nome}: a resposta traz "correlacao", e o log tem falha_controle com o mesmo código`)
      desde = log.length
    }
    lab('banco', 'normal')
    const volta = await pedir('/aula?aluno=ana')
    r.item(volta.status === 200, `com o banco de volta, a ana entra (${disse(volta)})`)

    console.log('\nA troca de pontos')
    const estado = () => sql("select pontos || ' pontos, ' || (select count(*) from vales where aluno = 'ana') || ' vale(s)' from alunos where nome = 'ana'")
    sql("delete from vales where aluno = 'ana'; update alunos set pontos = 100 where nome = 'ana'")
    const pedido = { aluno: 'ana', premio: 'caneca', resgate: randomUUID() }
    let x = await pedir('/trocar', pedido)
    r.item(x.status === 200 && estado() === '20 pontos, 1 vale(s)', `troca normal: desconta e entrega (${disse(x)}; ${estado()})`, 'rodou o seu .sql? lab-6-7/lab.sh sql ~/oficina/fechado/trocar.sql')
    x = await pedir('/trocar', pedido)
    r.item(x.status === 200 && estado() === '20 pontos, 1 vale(s)', `o mesmo pedido de novo: "já foi feito", sem descontar outra vez (${disse(x)}; ${estado()})`, 'o código 23505 do banco quer dizer que este resgate já existe')
    x = await pedir('/trocar', { ...pedido, resgate: randomUUID() })
    r.item(x.status >= 400 && estado() === '20 pontos, 1 vale(s)', `sem pontos para outra troca: recusa, e nada muda (${disse(x)}; ${estado()})`)
    sql("update alunos set pontos = 100 where nome = 'ana'")
    x = await pedir('/trocar', { ...pedido, premio: 'boné', resgate: randomUUID() })
    r.item(x.status >= 400 && estado() === '100 pontos, 1 vale(s)', `prêmio que o banco recusa: os pontos ficam (${disse(x)}; ${estado()})`, 'as duas etapas precisam ser uma transação só, dentro do banco')

    console.log('\nO moderador')
    for (const [texto, certo] of [['Gostei da aula!', 'publicado'], ['Isto é uma ofensa.', 'recusado']]) {
      x = await pedir('/comentar', { texto })
      r.item(x.json.situacao === certo, `normal, "${texto}": ${certo} (${x.json.situacao ?? disse(x)})`)
    }
    for (const modo of ['fora', 'lento', 'estranho']) {
      lab('moderador', modo); desde = log.length
      x = await pedir('/comentar', { texto: 'Gostei da aula!' })
      r.item(x.json.situacao === 'em_analise', `${modo}: em_analise (${x.json.situacao ?? disse(x)}, ${x.seg.toFixed(1)} s)`, modo === 'lento' ? 'a chamada precisa de um prazo menor que 10 segundos' : 'sem um sim ou um não claro, o comentário espera')
      await dormir(200)
      r.item(eventos(desde).length, `${modo}: o log tem falha_controle`)
    }
  } finally {
    app.kill()
    lab('moderador', 'normal'); lab('banco', 'normal')
    sql(`delete from vales where aluno = 'ana'; update alunos a set pontos = v.pontos from json_populate_recordset(null::alunos, '${antes}') v where v.nome = a.nome`)
  }
  console.log('\nCom o tutor: a resposta do beto sem o banco, antes e depois, e a explicação de uma decisão do código.')
  return r.fechar()
}
