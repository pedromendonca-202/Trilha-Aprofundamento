// Não mexa. Sobe o Prontinho inteiro, limpo, com dado de mentira: banco, login, API de dados, modelo de IA e o app.
//
//   4850  o app (prontinho/app.mjs, como estiver agora)
//   4851  o papel do Supabase: login por e-mail e API de dados, que fala com o banco como `anon` ou `authenticated`
//   4852  o papel do provedor de IA
//   4859  o Postgres
import fs from 'node:fs'
import http from 'node:http'
import net from 'node:net'
import path from 'node:path'
import { createHmac } from 'node:crypto'
import { spawn } from 'node:child_process'

export const APP = 'http://127.0.0.1:4850'
export const DADOS = 'http://127.0.0.1:4851'
const SEGREDO_LOGIN = 'login-de-laboratorio'
const SEGREDO_WEBHOOK = 'webhook-de-laboratorio'
export const ORIGINAIS = ['001_inicio.sql', '002_pacientes.sql', '003_creditos.sql', '004_pagamentos.sql', '005_sem_lembrete.sql']

// Como nasce um projeto Supabase criado em março de 2026: toda tabela nova de `public` já aparece na API de dados.
const PLATAFORMA = `
  create role anon nologin;
  create role authenticated nologin;
  create role servico login bypassrls;
  grant usage on schema public to anon, authenticated, servico;
  alter default privileges in schema public grant select, insert, update, delete on tables to anon, authenticated, servico;
  alter default privileges in schema public grant usage, select on sequences to anon, authenticated, servico;`

const DADOS_INICIAIS = `
  insert into clinicas values (1, 'Clínica Girassol'), (2, 'Clínica Vila Nova'), (3, 'Espaço Movimento');
  insert into pacientes (clinica_id, nome, telefone, observacao, sem_lembrete) values
    (1, 'Alda Prates', '(11) 90000-0001', 'alergia a dipirona', false),
    (1, 'Breno Sales', '(11) 90000-0002', null, false),
    (1, 'Célia Moura', '(11) 90000-0003', 'gestante, 5 meses', true),
    (2, 'Davi Pontes', '(11) 90000-0004', 'usa anticoagulante', false),
    (2, 'Elza Quadros', '(11) 90000-0005', 'em tratamento para ansiedade', false),
    (3, 'Fábio Leal', '(11) 90000-0006', 'cirurgia no joelho em 2025', false),
    (3, 'Gilda Rocha', '0006', null, false);
  insert into consultas (clinica_id, paciente_id, profissional, inicio, fim, tipo, anotacao)
  select c, p, quem, i::timestamptz, i::timestamptz + interval '30 minutes', t, a from (values
    (1, 1, 'Dra. Íris', '2026-12-07 12:00+00', 'consulta', 'Paciente relata melhora. Manter conduta.'),
    (1, 2, 'Dra. Íris', '2026-12-07 13:00+00', 'exame', 'Exame de rotina.'),
    (1, 3, 'Dra. Íris', '2026-12-07 14:00+00', 'retorno', 'Retorno em um mês.'),
    (2, 4, 'Dr. Otto', '2026-12-07 12:30+00', 'exame', 'Coleta de sangue.'),
    (2, 5, 'Dr. Otto', '2026-12-08 12:00+00', 'consulta', 'Primeira consulta.'),
    (3, 6, 'Lena', '2026-12-07 18:00+00', 'consulta', 'Avaliação do joelho.'),
    (3, 7, 'Lena', '2026-12-07 19:00+00', 'retorno', 'Alongamento.')) as v (c, p, quem, i, t, a);
  insert into creditos values (1, 40), (2, 25), (3, 10);
  insert into pagamentos (evento_id, clinica_id, creditos, recebido_em) values
    ('evt_0901', 1, 10, '2026-09-01 12:00+00'),
    ('evt_1001', 1, 10, '2026-10-01 12:00+00'),
    ('evt_1001', 1, 10, '2026-10-01 12:01+00'),
    ('evt_1002', 2, 25, '2026-10-02 12:00+00');`

const LOGINS = { 'recepcao@girassol.test': 1, 'recepcao@vilanova.test': 2, 'recepcao@movimento.test': 3 }

export function entrar(clinica) {
  const dados = Buffer.from(JSON.stringify({ role: 'authenticated', app_metadata: { clinica_id: clinica }, exp: Math.floor(Date.now() / 1000) + 3600 })).toString('base64url')
  return `${dados}.${createHmac('sha256', SEGREDO_LOGIN).update(dados).digest('base64url')}`
}
export const assinar = (corpo) => createHmac('sha256', SEGREDO_WEBHOOK).update(corpo).digest('hex')

const nome = (t) => { if (!/^[a-z_]+$/.test(t)) throw Object.assign(new Error('nome inválido'), { code: '42601' }); return `"${t}"` }

async function apiDeDados(pool, req, res) {
  const cabecalhos = { 'content-type': 'application/json; charset=utf-8', 'access-control-allow-origin': APP, 'access-control-allow-headers': 'apikey, authorization, content-type', 'access-control-allow-methods': 'GET, PATCH, POST' }
  const responder = (status, dado) => { res.writeHead(status, cabecalhos); res.end(JSON.stringify(dado)) }
  let corpo = ''
  for await (const d of req) corpo += d
  const url = new URL(req.url, DADOS)
  if (req.method === 'OPTIONS') return responder(200, {})
  if (url.pathname === '/auth/v1/token') {
    // Um login de mentira: não confere senha. O de verdade confere.
    const clinica = LOGINS[JSON.parse(corpo).email]
    return clinica ? responder(200, { token: entrar(clinica), clinica_id: clinica }) : responder(400, { erro: 'e-mail desconhecido' })
  }
  const tabela = url.pathname.split('/rest/v1/')[1]
  const [dados, assinatura] = (req.headers.authorization ?? '').replace('Bearer ', '').split('.')
  const logado = Boolean(assinatura) && assinatura === createHmac('sha256', SEGREDO_LOGIN).update(dados).digest('base64url')
  const c = await pool.connect()
  try {
    const valores = []
    const onde = [...url.searchParams].filter(([k]) => k !== 'select').map(([k, v]) => { valores.push(v.replace(/^eq\./, '')); return `${nome(k)} = $${valores.length}` }).join(' and ')
    let sql = `select * from public.${nome(tabela)}${onde ? ` where ${onde}` : ''}`
    if (req.method === 'PATCH') {
      if (!onde) return responder(400, { erro: 'PATCH sem filtro' })
      const troca = Object.entries(JSON.parse(corpo)).map(([k, v]) => { valores.push(v); return `${nome(k)} = $${valores.length}` }).join(', ')
      sql = `update public.${nome(tabela)} set ${troca} where ${onde} returning *`
    }
    await c.query('begin')
    await c.query("select set_config('request.jwt.claims', $1, true)", [logado ? Buffer.from(dados, 'base64url').toString() : ''])
    await c.query(`set local role ${logado ? 'authenticated' : 'anon'}`)
    const { rows } = await c.query(sql, valores)
    await c.query('commit')
    responder(200, rows)
  } catch (e) {
    await c.query('rollback').catch(() => {})
    responder(e.code === '42501' ? 403 : 400, { code: e.code, erro: e.message })
  } finally { c.release() }
}

const aberta = (porta) => new Promise((ok) => {
  const s = net.connect(porta, '127.0.0.1')
  s.once('connect', () => { s.destroy(); ok(true) })
  s.once('error', () => ok(false))
})

/**
 * repo: a pasta do Prontinho. originais: de onde vêm as cinco migrations que já rodaram (não dá para editar o passado).
 * As migrations novas de repo/banco rodam depois, em ordem, sobre o banco com dado.
 */
export async function subirTudo({ repo, originais = path.join(repo, 'banco'), pasta, iniciarPostgres, iniciarLlmFalso, latenciaMs = 300 }) {
  for (const porta of [4850, 4851, 4852, 4859]) if (await aberta(porta)) throw new Error(`a porta ${porta} está em uso: feche o Prontinho que ficou aberto em outra janela`)
  const banco = await iniciarPostgres({ pasta, porta: 4859, zerar: true, config: { log_connections: 'on' } })
  const amb = { banco, erroDoApp: '', erroDaMigration: null }
  const fechar = []
  amb.parar = async () => { for (const f of fechar.reverse()) await f(); await banco.parar() }
  try {
    await banco.sql(PLATAFORMA)
    for (const m of ORIGINAIS) await banco.sql(fs.readFileSync(path.join(originais, m), 'utf8'))
    await banco.sql(DADOS_INICIAIS)
    for (const m of fs.readdirSync(path.join(repo, 'banco')).filter((f) => f.endsWith('.sql') && !ORIGINAIS.includes(f)).sort()) {
      try { await banco.sql(fs.readFileSync(path.join(repo, 'banco', m), 'utf8')) } catch (e) { amb.erroDaMigration = `banco/${m}: ${e.message}`; break }
    }
    amb.llm = await iniciarLlmFalso({ porta: 4852, latenciaMs, responder: ({ texto }) => `Resumo: ${texto}` })
    fechar.push(() => amb.llm.parar())
    const pool = banco.pool({ max: 10 })
    const dados = http.createServer((q, r) => apiDeDados(pool, q, r).catch((e) => { r.writeHead(500); r.end(String(e.message)) }))
    await new Promise((ok, falhou) => dados.once('error', falhou).listen(4851, '127.0.0.1', ok))
    fechar.push(() => new Promise((ok) => { dados.close(ok); dados.closeAllConnections() }))

    let processo = null
    amb.pararApp = () => new Promise((ok) => {
      const p = processo
      processo = null
      if (!p || p.exitCode !== null || p.signalCode) return ok()
      p.once('exit', () => ok())
      p.kill()
    })
    amb.subirApp = async () => {
      const p = processo = spawn(process.execPath, ['app.mjs'], {
        cwd: repo, windowsHide: true, stdio: ['ignore', 'ignore', 'pipe'],
        env: { ...process.env, NODE_TEST_CONTEXT: undefined, PORTA: '4850', BANCO_URL: 'postgres://servico@127.0.0.1:4859/postgres', LLM_URL: 'http://127.0.0.1:4852', SEGREDO_LOGIN, SEGREDO_WEBHOOK },
      })
      p.stderr.on('data', (d) => (amb.erroDoApp = (amb.erroDoApp + d).slice(-4000)))
      const limite = Date.now() + 20_000
      while (!(await aberta(4850))) {
        if (p.exitCode !== null) throw new Error(`o app não subiu: ${amb.erroDoApp.split('\n').find((l) => /Error/.test(l)) ?? amb.erroDoApp.slice(0, 300)}`)
        if (Date.now() > limite) throw new Error('o app não abriu a porta em 20 s')
        await new Promise((ok) => setTimeout(ok, 60))
      }
    }
    fechar.push(() => amb.pararApp())
    await amb.subirApp()
    return amb
  } catch (e) {
    await amb.parar()
    throw e
  }
}
