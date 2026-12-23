#!/usr/bin/env node
// Os laboratórios da trilha de Arquitetura. Roda a partir da pasta da oficina:
//
//   node ../arquitetura/oficina-kit/kit.mjs instalar                 uma vez: dependências, um Postgres de verdade e o caderno
//   node ../arquitetura/oficina-kit/kit.mjs                          lista os laboratórios
//   node ../arquitetura/oficina-kit/kit.mjs preparar 4.2             cria labs/4.2 com o material
//   node ../arquitetura/oficina-kit/kit.mjs preparar 4.2 --recomecar    guarda o que você fez e cria de novo
//   node ../arquitetura/oficina-kit/kit.mjs conferir 4.2             diz o que passou e o que falta
//
// Só Node e Git, sem Docker. Cada laboratório é uma pasta em labs/<aula>/ com um lab.mjs que exporta `titulo`,
// `preparar(ctx)` e `conferir(ctx)`; o resto do laboratório é material que o preparar copia. O que vários usam (o banco, o
// gerador de carga, a rede ruim, o LLM de mentira) fica em oficina/apoio e é copiado para a oficina.
import fs from 'node:fs'
import path from 'node:path'
import net from 'node:net'
import { spawn, spawnSync } from 'node:child_process'
import { fileURLToPath, pathToFileURL } from 'node:url'

const KIT = path.dirname(fileURLToPath(import.meta.url))
// A oficina é a pasta irmã da sala. Quem mantém a trilha testa em outro lugar com OFICINA=<pasta>.
export const OFICINA = path.resolve(process.env.OFICINA || path.join(KIT, '..', '..', 'oficina-arquitetura'))
const NODE_MINIMO = [22, 18]

export class Parar extends Error {}

const numeros = (id) => id.split('.').map(Number)
export function laboratorios() {
  return fs.readdirSync(path.join(KIT, 'labs'), { withFileTypes: true })
    .filter((d) => d.isDirectory() && fs.existsSync(path.join(KIT, 'labs', d.name, 'lab.mjs')))
    .map((d) => d.name)
    .sort((a, b) => numeros(a)[0] - numeros(b)[0] || numeros(a)[1] - numeros(b)[1])
}

function rodar(programa, args, { cwd, env, entrada, limite = 120_000 } = {}) {
  if (cwd && !fs.existsSync(cwd)) throw new Parar(`a pasta ${cwd} não existe`)
  // Sem NODE_TEST_CONTEXT: um `node --test` rodado de dentro de outro herdaria a variável e sairia com 0 mesmo com teste quebrado.
  const ambiente = { ...process.env, NODE_TEST_CONTEXT: undefined, ...env }
  const r = spawnSync(programa, args, { cwd, input: entrada, env: ambiente, encoding: 'utf8', windowsHide: true, timeout: limite, maxBuffer: 32 * 1024 * 1024 })
  if (r.error?.code === 'ENOENT') throw new Parar(`não achei o programa "${programa}" nesta máquina`)
  return { codigo: r.status ?? 1, saida: r.stdout ?? '', erro: (r.stderr ?? '') + (r.error ? `\n${r.error.message}` : '') }
}

const npm = (args, opcoes) => (process.platform === 'win32'
  ? rodar(process.env.ComSpec || 'cmd.exe', ['/d', '/s', '/c', 'npm', ...args], opcoes)
  : rodar('npm', args, opcoes))

const dePe = new Set()
export const portaAberta = (porta) => new Promise((ok) => {
  const s = net.connect(porta, '127.0.0.1')
  s.once('connect', () => { s.destroy(); ok(true) })
  s.once('error', () => ok(false))
})
async function subir(args, { cwd, env, porta, limite = 20_000 } = {}) {
  if (porta && await portaAberta(porta)) throw new Parar(`a porta ${porta} já está em uso. Feche o programa do laboratório que ficou aberto e rode de novo`)
  const p = spawn(process.execPath, args, { cwd, env: { ...process.env, NODE_TEST_CONTEXT: undefined, ...env }, windowsHide: true, stdio: ['ignore', 'pipe', 'pipe'] })
  const programa = { processo: p, saida: '', acabou: false, parar: () => new Promise((ok) => { dePe.delete(programa); if (programa.acabou) return ok(); p.once('exit', () => ok()); p.kill() }) }
  p.stdout.on('data', (d) => (programa.saida += d))
  p.stderr.on('data', (d) => (programa.saida += d))
  p.once('exit', () => (programa.acabou = true))
  dePe.add(programa)
  const fim = Date.now() + limite
  while (porta && !(await portaAberta(porta))) {
    if (programa.acabou) throw new Error(`${args.join(' ')} terminou sem abrir a porta ${porta}: ${programa.saida.trim().split('\n').slice(-3).join(' ')}`)
    if (Date.now() > fim) { await programa.parar(); throw new Error(`${args.join(' ')} não abriu a porta ${porta} em ${limite / 1000} s`) }
    await new Promise((ok) => setTimeout(ok, 80))
  }
  return programa
}

// As datas e os nomes dos commits do kit são fixos: o histórico nasce igual em toda máquina.
export function gitEm(pasta) {
  const git = (...args) => rodar('git', ['-c', 'core.autocrlf=false', '-c', 'commit.gpgsign=false', '-c', 'core.hooksPath=', ...args], { cwd: pasta })
  const ok = (...args) => {
    const r = git(...args)
    if (r.codigo !== 0) throw new Parar(`git ${args[0]} falhou em ${pasta}: ${r.erro.trim() || r.saida.trim()}`)
    return r.saida.trim()
  }
  return {
    tentar: git,
    ok,
    iniciar(ramo = 'main') {
      ok('init', '-q', '-b', ramo)
      ok('config', 'core.autocrlf', 'false')
      ok('config', 'commit.gpgsign', 'false')
      // Quem nunca configurou o Git consegue commitar no laboratório; quem configurou mantém o nome dele.
      if (!git('config', 'user.email').saida.trim()) {
        ok('config', 'user.name', 'Você')
        ok('config', 'user.email', 'voce@exemplo.test')
      }
    },
    // autor: uma palavra (ana, caio, bia, teo). quando: '2026-03-02T10:00:00-03:00'
    commitar(mensagem, { autor = 'ana', quando = '2026-03-02T10:00:00-03:00', tudo = true } = {}) {
      if (tudo) ok('add', '-A')
      const nome = autor[0].toUpperCase() + autor.slice(1)
      const id = { GIT_AUTHOR_NAME: nome, GIT_AUTHOR_EMAIL: `${autor}@agende.test`, GIT_AUTHOR_DATE: quando, GIT_COMMITTER_NAME: nome, GIT_COMMITTER_EMAIL: `${autor}@agende.test`, GIT_COMMITTER_DATE: quando }
      const r = rodar('git', ['-c', 'core.autocrlf=false', '-c', 'commit.gpgsign=false', '-c', 'core.hooksPath=', 'commit', '-q', '-m', mensagem], { cwd: pasta, env: id })
      if (r.codigo !== 0) throw new Parar(`git commit falhou em ${pasta}: ${r.erro.trim() || r.saida.trim()}`)
      return ok('rev-parse', 'HEAD')
    },
  }
}

function contexto(id) {
  const destino = path.join(OFICINA, 'labs', id)
  const origem = path.join(KIT, 'labs', id)
  const dentro = (...p) => path.join(destino, ...p)
  return {
    id, origem, destino, oficina: OFICINA,
    caderno: path.join(OFICINA, 'caderno'),
    git: (sub = '') => gitEm(path.join(destino, sub)),
    node: (args, opcoes = {}) => rodar(process.execPath, args, { cwd: destino, ...opcoes }),
    npm: (args, opcoes = {}) => npm(args, { cwd: destino, ...opcoes }),
    // Um módulo de apoio da oficina: const { iniciarPostgres } = await ctx.apoio('postgres')
    apoio: (nome) => import(pathToFileURL(path.join(OFICINA, 'apoio', `${nome}.mjs`)).href),
    // O arquivo do aluno, sempre lido de novo do disco (só ele: o que ele importar vem do cache do Node).
    importar: (arq) => import(`${pathToFileURL(dentro(arq)).href}?v=${Date.now()}-${Math.random()}`),
    // Um programa que fica de pé (um servidor, um worker). Espera a porta abrir e é encerrado no fim da conferência.
    subir: (args, opcoes = {}) => subir(args, { cwd: destino, ...opcoes }),
    // Copia labs/<id>/<de> do kit para a pasta do laboratório.
    copiar(de, para) {
      const arquivo = fs.statSync(path.join(origem, de)).isFile()
      fs.cpSync(path.join(origem, de), dentro(para ?? (arquivo ? de : '.')), { recursive: true })
    },
    escrever(arq, texto) { fs.mkdirSync(path.dirname(dentro(arq)), { recursive: true }); fs.writeFileSync(dentro(arq), texto) },
    existe: (arq) => fs.existsSync(dentro(arq)),
    ler: (arq) => { try { return fs.readFileSync(dentro(arq), 'utf8') } catch { return null } },
  }
}

const instalada = () => fs.existsSync(path.join(OFICINA, 'node_modules', 'pg', 'package.json'))
const copiarApoio = () => fs.cpSync(path.join(KIT, 'oficina', 'apoio'), path.join(OFICINA, 'apoio'), { recursive: true })

export async function instalar() {
  for (const p of ['labs', 'caderno']) fs.mkdirSync(path.join(OFICINA, p), { recursive: true })
  for (const f of ['package.json', 'package-lock.json']) fs.copyFileSync(path.join(KIT, 'oficina', f), path.join(OFICINA, f))
  const ignorar = path.join(OFICINA, '.gitignore')
  if (!fs.existsSync(ignorar)) fs.writeFileSync(ignorar, 'node_modules/\n.cache/\n.dados/\n.env*\n')
  copiarApoio()
  console.log('Instalando as dependências (uns 200 MB; alguns minutos na primeira vez)...')
  const r = npm(['ci', '--no-audit', '--no-fund', '--loglevel=error'], { cwd: OFICINA, limite: 15 * 60_000 })
  if (r.codigo !== 0) throw new Parar(`o npm não conseguiu instalar:\n${(r.erro || r.saida).trim().split('\n').slice(-12).join('\n')}`)
  // Em macOS e Linux o pacote do Postgres termina a instalação com um script de links; se o npm não o rodou, rodamos aqui.
  const pacotes = path.join(OFICINA, 'node_modules', '@embedded-postgres')
  for (const p of fs.existsSync(pacotes) ? fs.readdirSync(pacotes) : []) rodar(process.execPath, ['scripts/hydrate-symlinks.js'], { cwd: path.join(pacotes, p) })
  const { iniciarPostgres } = await import(pathToFileURL(path.join(OFICINA, 'apoio', 'postgres.mjs')).href)
  const banco = await iniciarPostgres({ pasta: path.join(OFICINA, '.cache', 'conferencia'), porta: 4019, zerar: true })
  const [{ versao }] = await banco.sql("select current_setting('server_version') as versao")
  await banco.parar()
  console.log(`\nPronto. Node ${process.versions.node}, Postgres ${versao}. A oficina está em ${OFICINA}`)
}

const abrir = (id) => import(pathToFileURL(path.join(KIT, 'labs', id, 'lab.mjs')).href)

// `semOficina`: o laboratório não usa nada do npm (só arquivos), e funciona antes do instalar.
function exigirInstalada(lab) {
  if (lab.semOficina) return
  if (!instalada()) throw new Parar('a oficina ainda não está instalada. Rode antes: node ../arquitetura/oficina-kit/kit.mjs instalar')
  copiarApoio()
}

export async function preparar(id, { recomecar = false } = {}) {
  const ctx = contexto(id)
  const lab = await abrir(id)
  exigirInstalada(lab)
  if (lab.semPasta) throw new Parar(`a aula ${id} não tem material para preparar. Rode direto: conferir ${id}`)
  if (fs.existsSync(ctx.destino) && fs.readdirSync(ctx.destino).length) {
    if (!recomecar) throw new Parar(`${ctx.destino} já existe. Para começar de novo, sem perder o que você fez: preparar ${id} --recomecar`)
    let n = 1
    while (fs.existsSync(`${ctx.destino}-antes-${n}`)) n++
    try { fs.renameSync(ctx.destino, `${ctx.destino}-antes-${n}`) } catch (e) {
      throw new Parar(`não consegui mover ${ctx.destino} (${e.code}): feche a janela ou o terminal que está aberto nessa pasta e rode de novo`)
    }
    console.log(`O que você tinha feito está em ${ctx.destino}-antes-${n}`)
  }
  fs.mkdirSync(ctx.destino, { recursive: true })
  await lab.preparar(ctx)
  return { ctx, lab }
}

// Cada conferência é { nome, ok, dica }. Um erro dentro de uma conferência vira uma linha que falhou, e não um travamento.
export async function conferir(id) {
  const ctx = contexto(id)
  const lab = await abrir(id)
  exigirInstalada(lab)
  if (!lab.semPasta && !fs.existsSync(ctx.destino)) throw new Parar(`labs/${id} ainda não existe. Rode antes: preparar ${id}`)
  const linhas = []
  const item = async (nome, dica, teste) => {
    try {
      const r = await teste()
      linhas.push(typeof r === 'string' ? { nome, ok: false, dica: r } : { nome, ok: Boolean(r), dica: r ? '' : dica })
    } catch (e) {
      if (e instanceof Parar) throw e
      linhas.push({ nome, ok: false, dica: `${dica} (${String(e.message).split('\n')[0]})` })
    }
  }
  try { await lab.conferir({ ...ctx, item }) } finally { await Promise.all([...dePe].map((p) => p.parar())) }
  return { ctx, lab, linhas }
}

async function principal() {
  const [comando, id, ...resto] = process.argv.slice(2)
  const [maior, menor] = process.versions.node.split('.').map(Number)
  if (maior < NODE_MINIMO[0] || (maior === NODE_MINIMO[0] && menor < NODE_MINIMO[1])) {
    throw new Parar(`este kit precisa do Node ${NODE_MINIMO.join('.')} ou mais novo, e aqui está o ${process.versions.node}. Instale a versão LTS em https://nodejs.org/en/download`)
  }
  const ids = laboratorios()
  if (!comando || ['ajuda', 'listar', '--help', '-h'].includes(comando)) {
    console.log('Laboratórios da trilha de Arquitetura\n')
    for (const i of ids) console.log(`  ${i}  ${(await abrir(i)).titulo}`)
    console.log('\nkit.mjs instalar (uma vez)\nkit.mjs preparar <aula> [--recomecar]\nkit.mjs conferir <aula>')
    return
  }
  if (comando === 'instalar') return instalar()
  if (!['preparar', 'conferir'].includes(comando)) throw new Parar(`não conheço "${comando}". Os comandos são instalar, preparar e conferir.`)
  if (!ids.includes(id)) throw new Parar(`a aula ${id ?? '(vazio)'} não tem laboratório no kit. As que têm: ${ids.join(', ')}`)
  if (comando === 'preparar') {
    const { ctx, lab } = await preparar(id, { recomecar: resto.includes('--recomecar') })
    console.log(`Laboratório ${id}, ${lab.titulo}: pronto em ${ctx.destino}`)
    if (ctx.existe('LEIA.md')) console.log('Comece pelo LEIA.md dessa pasta.')
    return
  }
  const { linhas } = await conferir(id)
  for (const l of linhas) console.log(`${l.ok ? 'ok    ' : 'FALTA '} ${l.nome}${l.ok || !l.dica ? '' : `\n         ${l.dica}`}`)
  const faltam = linhas.filter((l) => !l.ok).length
  console.log(faltam ? `\n${id}: faltam ${faltam} de ${linhas.length}` : `\n${id}: passa (${linhas.length} de ${linhas.length})`)
  process.exitCode = faltam ? 1 : 0
}

// realpath dos dois lados: num caminho com link simbólico (comum no macOS) a comparação simples falha e nada sai na tela.
if (process.argv[1] && fs.realpathSync(process.argv[1]) === fs.realpathSync(fileURLToPath(import.meta.url))) {
  // Sai mesmo que um laboratório tenha deixado uma conexão aberta.
  principal().then(() => process.exit()).catch((e) => {
    if (!(e instanceof Parar)) throw e
    console.error(e.message)
    process.exit(2)
  })
}
