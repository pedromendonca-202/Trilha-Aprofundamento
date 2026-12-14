// O que muda junto?  Lê o histórico do Git e conta. Não altera nada.
//
//   node medir.mjs dia           junta os commits feitos no mesmo dia
//   node medir.mjs tarefa        junta os commits da mesma tarefa (e usa o que você escreveu em leitura.json)
//   node medir.mjs sem-tarefa    lista os commits que não dizem de que tarefa são
//
// No seu projeto:  --pasta <a pasta que contém os repositórios>  e  --tarefa "#\d+", se a tarefa se escreve #123.
// Se a pasta já for um repositório, os "sistemas" são as pastas do primeiro nível dele.
import fs from 'node:fs'
import path from 'node:path'
import { spawnSync } from 'node:child_process'

const argumentos = process.argv.slice(2)
const opcao = (nome, padrao) => (argumentos.includes(nome) ? argumentos[argumentos.indexOf(nome) + 1] : padrao)
const modo = argumentos[0]
const pasta = path.resolve(opcao('--pasta', path.join(import.meta.dirname, 'historico')))
const tarefa = new RegExp(opcao('--tarefa', 'T-\\d+'))

if (!['dia', 'tarefa', 'sem-tarefa'].includes(modo)) {
  console.error('Use: node medir.mjs dia | tarefa | sem-tarefa')
  process.exit(2)
}

// ---- 1. Ler os commits: { sistema, hash, dia, mensagem }
function historico(repo, mais = []) {
  const r = spawnSync('git', ['-C', repo, 'log', '--no-merges', '--format=%x1e%h%x1f%as%x1f%s', '--abbrev=7', ...mais], { encoding: 'utf8', windowsHide: true, maxBuffer: 64 * 1024 * 1024 })
  if (r.status !== 0) { console.error(`git log falhou em ${repo}: ${r.error?.message ?? r.stderr}`); process.exit(2) }
  return r.stdout.split('\x1e').slice(1).map((bloco) => {
    const [cabeca, ...arquivos] = bloco.split('\n')
    const [hash, dia, mensagem] = cabeca.split('\x1f')
    return { hash, dia, mensagem, arquivos: arquivos.filter(Boolean) }
  })
}

const ehRepo = (p) => fs.existsSync(path.join(p, '.git'))
let commits
if (ehRepo(pasta)) {
  commits = historico(pasta, ['--name-only']).flatMap((c) => {
    const pastas = new Set(c.arquivos.filter((a) => a.includes('/')).map((a) => a.split('/')[0]))
    return [...pastas].map((sistema) => ({ ...c, sistema }))
  })
} else {
  const repos = fs.readdirSync(pasta).filter((d) => ehRepo(path.join(pasta, d)))
  commits = repos.flatMap((sistema) => historico(path.join(pasta, sistema)).map((c) => ({ ...c, sistema })))
}
if (!commits.length) { console.error(`não achei repositório Git em ${pasta}, nem nas pastas logo abaixo dela`); process.exit(2) }

// ---- 2. Dar a cada commit o nome da mudança de que ele faz parte
const arquivoLeitura = path.join(import.meta.dirname, 'leitura.json')
const leitura = fs.existsSync(arquivoLeitura) ? JSON.parse(fs.readFileSync(arquivoLeitura, 'utf8')) : {}
const anotado = (c) => leitura.commits?.[`${c.sistema} ${c.hash}`]?.trim().toUpperCase()
const semTarefa = (c) => !tarefa.test(c.mensagem) && !anotado(c)

function mudanca(c) {
  if (modo === 'dia') return c.dia
  const t = c.mensagem.match(tarefa)?.[0].toUpperCase() ?? anotado(c)
  return !t || t === 'SOZINHO' ? `commit ${c.hash}` : t
}

if (modo === 'sem-tarefa') {
  const lista = commits.filter(semTarefa)
  console.log(`${lista.length} commits sem tarefa, e ainda sem resposta em leitura.json\n`)
  for (const c of lista) console.log(`${c.sistema} ${c.hash}  ${c.dia}  ${c.mensagem}`)
  process.exit(0)
}

// ---- 3. Contar
const naoConta = new Set(modo === 'tarefa' ? (leitura.nao_conta ?? []).map((t) => t.toUpperCase()) : [])
const por = {}
for (const c of commits) if (!naoConta.has(mudanca(c))) (por[c.sistema] ??= new Set()).add(mudanca(c))

const sistemas = Object.keys(por)
const linhas = []
for (const [i, a] of sistemas.entries()) {
  for (const b of sistemas.slice(i + 1)) {
    const juntas = [...por[a]].filter((m) => por[b].has(m))
    linhas.push({ a, b, juntas })
  }
}
linhas.sort((x, y) => y.juntas.length - x.juntas.length)

console.log(modo === 'dia' ? 'Contando por dia: mesma data vale como a mesma mudança\n' : 'Contando por tarefa: mesmo número vale como a mesma mudança\n')
for (const { a, b, juntas } of linhas) {
  console.log(`${`${a} + ${b}`.padEnd(20)} ${String(juntas.length).padStart(3)} juntas   (${juntas.length} de ${por[a].size} do ${a}, ${juntas.length} de ${por[b].size} do ${b})`)
  juntas.sort((x, y) => x.localeCompare(y, 'pt', { numeric: true }))
  if (juntas.length) console.log(`${' '.repeat(21)}${juntas.slice(0, 10).join('  ')}${juntas.length > 10 ? `  e mais ${juntas.length - 10}` : ''}`)
}
if (modo === 'tarefa') {
  const n = commits.filter(semTarefa).length
  if (n) console.log(`\nAtenção: ${n} commits não dizem de que tarefa são e ficaram de fora das contas em comum: node medir.mjs sem-tarefa`)
}
