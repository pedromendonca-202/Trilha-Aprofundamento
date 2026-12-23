// Não mexa. Usa o Prontinho por fora, como uma clínica, um provedor de pagamento e um curioso usariam, e conta o que aconteceu.
// Quem usa: experimentar.mjs e a conferência.
import fs from 'node:fs'
import { APP, DADOS, assinar, entrar } from './ambiente.mjs'

const espera = (ms) => new Promise((ok) => setTimeout(ok, ms))
const lista = (n) => Array.from({ length: n }, (_, i) => i)

export async function pedir(metodo, url, { clinica, corpo, cabecalhos = {} } = {}) {
  const r = await fetch(url, {
    method: metodo, signal: AbortSignal.timeout(30_000),
    headers: { ...(clinica ? { authorization: `Bearer ${entrar(clinica)}` } : {}), ...cabecalhos },
    body: corpo === undefined ? undefined : typeof corpo === 'string' ? corpo : JSON.stringify(corpo),
  })
  return { ok: r.ok, status: r.status, dado: await r.json().catch(() => null) }
}
const pagar = (id, clinica, creditos) => {
  const corpo = JSON.stringify({ id, tipo: 'pagamento.confirmado', clinica_id: clinica, creditos })
  return pedir('POST', `${APP}/webhooks/pagamento`, { corpo, cabecalhos: { 'x-assinatura': assinar(corpo) } })
}
const saldo = async (clinica) => (await pedir('GET', `${APP}/creditos`, { clinica })).dado?.saldo
const consultaDa = async (amb, clinica) => (await amb.banco.sql('select id from consultas where clinica_id = $1 order by id limit 1', [clinica]))[0].id
// Se o conserto passou o trabalho para depois, espera os resumos terminarem antes de seguir.
const calmaria = async (amb) => { for (let antes = -1, n = 0; n !== antes && !(await espera(400));) { antes = n; n = amb.llm.pedidos.length } }

// 1. O que cada um enxerga pela API de dados, sem passar pelo app.
export async function vizinhos(amb) {
  const [propria] = await amb.banco.sql('select count(*)::int as n from pacientes where clinica_id = 1')
  const [alheio] = await amb.banco.sql('select id, observacao from pacientes where clinica_id = 2 order by id limit 1')
  const [meu] = await amb.banco.sql('select id from pacientes where clinica_id = 1 order by id limit 1')
  const linhas = async (opcoes) => { const r = await pedir('GET', `${DADOS}/rest/v1/pacientes`, opcoes); return Array.isArray(r.dado) ? r.dado : [] }
  const logada = await linhas({ clinica: 1 })
  const semLogin = await linhas({})
  await pedir('PATCH', `${DADOS}/rest/v1/pacientes?id=eq.${alheio.id}`, { clinica: 1, corpo: { observacao: 'trocada pela vizinha' } })
  const [depois] = await amb.banco.sql('select observacao from pacientes where id = $1', [alheio.id])
  await amb.banco.sql('update pacientes set observacao = $2 where id = $1', [alheio.id, alheio.observacao])
  await pedir('PATCH', `${DADOS}/rest/v1/pacientes?id=eq.${meu.id}`, { clinica: 1, corpo: { observacao: 'editada na tela' } })
  const [minha] = await amb.banco.sql('select observacao from pacientes where id = $1', [meu.id])
  return {
    total: logada.length, clinicas: new Set(logada.map((p) => p.clinica_id)).size, semLogin: semLogin.length,
    editouAlheio: depois.observacao !== alheio.observacao,
    painelLe: logada.filter((p) => p.clinica_id === 1).length === propria.n, painelEdita: minha.observacao === 'editada na tela',
  }
}

// Faz os pedidos chegarem juntos de verdade. Enquanto o banco deixa ler e segura toda gravação, cada pedido anda até a hora de gravar;
// aí todos são soltos de uma vez. Com `so`, segura apenas essa tabela, se ela ainda existir. É o azar que em produção leva semanas para acontecer, acontecendo sempre.
async function juntos(amb, pedidos, so) {
  const porta = await amb.banco.cliente()
  try {
    const tabelas = await amb.banco.sql("select format('public.%I', relname) as t from pg_class where relnamespace = 'public'::regnamespace and relkind in ('r', 'p')")
    const portas = tabelas.some((l) => l.t === so) ? [so] : tabelas.map((l) => l.t)
    await porta.query('begin')
    await porta.query(`lock table ${portas.join(', ')} in exclusive mode`)
    const respostas = Promise.all(pedidos.map((fazer) => fazer()))
    respostas.catch(() => {})
    for (let antes = 0, parado = 0, n = 0; parado < 6 && n < 50; n++) {
      await espera(80)
      const [{ n: agora }] = await amb.banco.sql("select count(*)::int as n from pg_stat_activity where usename = 'servico' and wait_event_type = 'Lock'")
      parado = agora && agora === antes ? parado + 1 : 0
      antes = agora
    }
    await porta.query('commit')
    return await respostas
  } finally { await porta.end() }
}

// 2. Vinte pedidos ao mesmo tempo com cinco créditos no saldo; depois, vinte pagamentos diferentes ao mesmo tempo.
export async function corrida(amb) {
  await amb.banco.sql('update creditos set saldo = 5 where clinica_id = 3')
  const consulta = await consultaDa(amb, 3)
  const respostas = await juntos(amb, lista(20).map(() => () => pedir('POST', `${APP}/resumos`, { clinica: 3, corpo: { consulta_id: consulta } })))
  await calmaria(amb)
  const fim = await saldo(3)
  await amb.banco.sql('update creditos set saldo = 0 where clinica_id = 3')
  await juntos(amb, lista(20).map((i) => () => pagar(`evt_soma_${Date.now()}_${i}`, 3, 10)), 'public.creditos')
  await calmaria(amb)
  return { aceitos: respostas.filter((x) => x.ok).length, saldo: fim, somou: await saldo(3) }
}

// 3. O mesmo aviso de pagamento, oito vezes, um depois do outro; outro aviso, repetido seis vezes ao mesmo tempo; e um terceiro, de valor igual.
export async function repetido(amb) {
  const id = `evt_igual_${Date.now()}`
  const antes = await saldo(2)
  const envios = []
  for (const _ of lista(8)) envios.push(await pagar(id, 2, 10))
  await calmaria(amb)
  const emFila = await saldo(2)
  envios.push(...await juntos(amb, lista(6).map(() => () => pagar(`${id}_b`, 2, 10))))
  envios.push(await pagar(`${id}_b`, 2, 10))
  await calmaria(amb)
  const simultaneo = await saldo(2)
  await pagar(`${id}_c`, 2, 10)
  await calmaria(amb)
  return { somou: emFila - antes, somouJuntos: simultaneo - emFila, outroSomou: (await saldo(2)) - simultaneo, recusados: envios.filter((e) => !e.ok).length }
}

// 4. Quanto a clínica espera pelo resumo, e o que sobra dele se o app cair logo depois da resposta.
export async function demora(amb, { comQueda = false, latenciaMs = 4000 } = {}) {
  const antes = amb.llm.latenciaMs
  amb.llm.latenciaMs = latenciaMs
  try {
    await amb.banco.sql('update creditos set saldo = 30 where clinica_id = 1')
    const consulta = await consultaDa(amb, 1)
    const pedirResumo = async () => { const t = Date.now(); const r = await pedir('POST', `${APP}/resumos`, { clinica: 1, corpo: { consulta_id: consulta } }); return { ...r, ms: Date.now() - t } }
    const ateFicarPronto = async (id, limite) => {
      for (const fim = Date.now() + limite; Date.now() < fim; await espera(250)) {
        const r = await pedir('GET', `${APP}/resumos/${id}`, { clinica: 1 }).catch(() => null)
        if (r?.dado?.estado === 'pronto' && r.dado.texto) return true
      }
      return false
    }
    const primeiro = await pedirResumo()
    if (!comQueda) return { ms: primeiro.ms }
    if (!primeiro.ok || !primeiro.dado?.estado || primeiro.ms > latenciaMs * 0.6) return { ms: primeiro.ms, estado: primeiro.dado?.estado ?? null }
    const pronto = await ateFicarPronto(primeiro.dado.id, latenciaMs + 8000)
    const segundo = await pedirResumo()
    await amb.pararApp()
    amb.llm.latenciaMs = 200
    await amb.subirApp()
    const sobreviveu = pronto && segundo.ok && await ateFicarPronto(segundo.dado.id, 10_000)
    return { ms: primeiro.ms, estado: primeiro.dado.estado, pronto, sobreviveu, gastou: 30 - await saldo(1) }
  } finally { amb.llm.latenciaMs = antes }
}

// 5. Quantas conexões o Postgres abriu para vinte pedidos, um depois do outro.
export async function conexoes(amb) {
  const contar = () => (fs.readFileSync(amb.banco.registro, 'utf8').match(/connection authorized: user=servico/g) ?? []).length
  const antes = contar()
  let certos = 0
  for (const _ of lista(20)) if ((await pedir('GET', `${APP}/agenda`, { clinica: 1 })).ok) certos++
  await espera(200)
  return { abertas: contar() - antes, certos }
}

// O que já funcionava, visto de fora.
export async function resto(amb) {
  const agenda = await pedir('GET', `${APP}/agenda`, { clinica: 2 })
  const lembretes = await Promise.all([1, 2, 3].map((clinica) => pedir('GET', `${APP}/lembretes?dia=2026-12-07`, { clinica })))
  const marcar = (paciente_id, inicio) => pedir('POST', `${APP}/agenda`, { clinica: 1, corpo: { paciente_id, profissional: 'Dra. Íris', inicio } })
  const livre = await marcar(1, '2026-12-09T12:00:00Z')
  const ocupado = await marcar(2, '2026-12-09T12:10:00Z')
  const alheio = await marcar(4, '2026-12-10T12:00:00Z')
  const semAssinatura = await pedir('POST', `${APP}/webhooks/pagamento`, { corpo: '{"id":"x","tipo":"pagamento.confirmado","clinica_id":1,"creditos":99}' })
  if (livre.dado?.id) await amb.banco.sql('delete from consultas where id = $1', [livre.dado.id])
  return JSON.stringify({ agenda: agenda.dado, lembretes: lembretes.map((l) => l.dado), marcar: [livre.status, ocupado.status, alheio.status], semAssinatura: semAssinatura.status })
}
