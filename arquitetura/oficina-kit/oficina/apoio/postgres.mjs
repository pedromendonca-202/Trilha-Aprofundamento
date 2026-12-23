// Um Postgres de verdade, sem Docker: os binários vêm do npm install da oficina e cada laboratório tem a sua pasta de dados.
//
//   const banco = await iniciarPostgres({ pasta: '.dados/pg', porta: 4429 })
//   await banco.sql('select 1')            uma consulta avulsa
//   const a = await banco.cliente()        uma sessão (duas sessões = dois clientes)
//   const pool = banco.pool({ max: 10 })
//   await banco.parar()
//
// Só escuta em 127.0.0.1, sem senha: é banco de laboratório, na sua máquina. O usuário e o banco padrão são `postgres`.
import fs from 'node:fs'
import path from 'node:path'
import { spawn } from 'node:child_process'
import { createRequire } from 'node:module'
import { fileURLToPath } from 'node:url'
import pg from 'pg'

const OFICINA = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..')
const PACOTES = {
  'win32-x64': 'windows-x64', 'linux-x64': 'linux-x64', 'linux-arm64': 'linux-arm64', 'darwin-x64': 'darwin-x64', 'darwin-arm64': 'darwin-arm64',
}
const abertos = new Set()

function raizNativa() {
  // Windows em ARM roda o binário x64.
  const chave = process.platform === 'win32' ? 'win32-x64' : `${process.platform}-${process.arch}`
  const nome = PACOTES[chave]
  if (!nome) throw new Error(`não há Postgres pronto para ${chave}`)
  try {
    const entrada = createRequire(import.meta.url).resolve(`@embedded-postgres/${nome}`)
    return path.join(path.dirname(entrada), '..', 'native')
  } catch {
    throw new Error('o Postgres da oficina não está instalado. Rode: node ../arquitetura/oficina-kit/kit.mjs instalar')
  }
}
const binario = (nome) => path.join(raizNativa(), 'bin', process.platform === 'win32' ? `${nome}.exe` : nome)

function executar(nome, args) {
  return new Promise((ok, erro) => {
    const p = spawn(binario(nome), args, { windowsHide: true, stdio: ['ignore', 'pipe', 'pipe'], env: { ...process.env, LC_MESSAGES: 'C' } })
    let saida = ''
    p.stdout.on('data', (d) => (saida += d))
    p.stderr.on('data', (d) => (saida += d))
    p.on('error', erro)
    p.on('exit', (codigo) => (codigo === 0 ? ok(saida) : erro(new Error(`${nome} falhou:\n${saida.trim()}`))))
  })
}

// O initdb leva alguns segundos. Ele roda uma vez por oficina, e cada laboratório copia o resultado.
async function modelo() {
  const versao = JSON.parse(fs.readFileSync(path.join(raizNativa(), '..', 'package.json'), 'utf8')).version
  const destino = path.join(OFICINA, '.cache', `pg-${versao}`)
  if (fs.existsSync(path.join(destino, 'PG_VERSION'))) return destino
  const temp = `${destino}-${process.pid}`
  fs.mkdirSync(path.dirname(destino), { recursive: true })
  await executar('initdb', [`--pgdata=${temp}`, '--auth=trust', '--username=postgres', '--encoding=UTF8', '--locale=C', '--no-sync'])
  try { fs.renameSync(temp, destino) } catch (e) {
    fs.rmSync(temp, { recursive: true, force: true })
    if (!fs.existsSync(path.join(destino, 'PG_VERSION'))) throw e
  }
  return destino
}

// Para um servidor que ficou de pé de uma execução anterior (janela fechada no meio, por exemplo).
async function pararSeSobrou(pasta) {
  if (!fs.existsSync(path.join(pasta, 'postmaster.pid'))) return
  await executar('pg_ctl', ['stop', '-D', pasta, '-m', 'immediate', '-w', '-t', '20']).catch(() => {})
  fs.rmSync(path.join(pasta, 'postmaster.pid'), { force: true })
}

/**
 * @param {{ pasta: string, porta: number, config?: Record<string, string|number>, zerar?: boolean, log?: string }} opcoes
 *   pasta: onde ficam os dados. zerar: joga os dados fora e começa de novo. config: parâmetros do postgresql.conf.
 */
export async function iniciarPostgres({ pasta, porta, config = {}, zerar = false, log }) {
  pasta = path.resolve(pasta)
  await pararSeSobrou(pasta)
  if (zerar) fs.rmSync(pasta, { recursive: true, force: true })
  if (!fs.existsSync(path.join(pasta, 'PG_VERSION'))) {
    fs.mkdirSync(path.dirname(pasta), { recursive: true })
    fs.cpSync(await modelo(), pasta, { recursive: true })
  }
  if (process.platform !== 'win32') fs.chmodSync(pasta, 0o700)
  const opcoes = { listen_addresses: '127.0.0.1', unix_socket_directories: '', fsync: 'off', ...config }
  const args = ['-D', pasta, '-p', String(porta), ...Object.entries(opcoes).flatMap(([k, v]) => ['-c', `${k}=${v}`])]
  const registro = path.resolve(log ?? `${pasta}.log`)
  const saida = fs.openSync(registro, 'w')
  const processo = spawn(binario('postgres'), args, { windowsHide: true, stdio: ['ignore', saida, saida], env: { ...process.env, LC_MESSAGES: 'C' } })
  fs.closeSync(saida)
  let morreu = false
  processo.on('exit', () => (morreu = true))
  processo.on('error', () => (morreu = true))

  const url = (nome = 'postgres') => `postgres://postgres@127.0.0.1:${porta}/${nome}`
  const pools = new Set()
  const clientes = new Set()
  const banco = {
    porta, pasta, processo, registro, url: url(), urlDe: url,
    async cliente(nome) {
      const c = new pg.Client({ connectionString: url(nome) })
      c.on('error', () => {})
      await c.connect()
      clientes.add(c)
      return c
    },
    pool(opcoesDoPool = {}, nome) {
      const p = new pg.Pool({ connectionString: url(nome), ...opcoesDoPool })
      p.on('error', () => {})
      pools.add(p)
      return p
    },
    // Uma ou várias instruções, numa conexão própria. Com parâmetros, uma instrução só.
    async sql(texto, valores, nome) {
      const c = new pg.Client({ connectionString: url(nome) })
      await c.connect()
      try {
        const r = await c.query(texto, valores)
        return Array.isArray(r) ? r.at(-1).rows : r.rows
      } finally { await c.end() }
    },
    // modo: 'fast' encerra com cuidado; 'immediate' é a queda de energia.
    async parar(modo = 'fast') {
      abertos.delete(banco)
      await Promise.allSettled([...pools].map((p) => (p.ended ? null : p.end())))
      await Promise.allSettled([...clientes].map((c) => c.end()))
      if (morreu) return
      await executar('pg_ctl', ['stop', '-D', pasta, '-m', modo, '-w', '-t', '30'])
    },
  }
  const limite = Date.now() + 60_000
  for (;;) {
    if (morreu) throw new Error(`o Postgres não subiu na porta ${porta}:\n${fs.readFileSync(registro, 'utf8').trim().split('\n').slice(-8).join('\n')}`)
    try { await banco.sql('select 1'); break } catch (e) {
      if (Date.now() > limite) { processo.kill(); throw e }
      await new Promise((r) => setTimeout(r, 100))
    }
  }
  abertos.add(banco)
  return banco
}

// Ctrl+C num laboratório que está de pé para o banco antes de sair.
for (const sinal of ['SIGINT', 'SIGTERM']) {
  process.once(sinal, async () => {
    await Promise.allSettled([...abertos].map((b) => b.parar()))
    process.exit(130)
  })
}
