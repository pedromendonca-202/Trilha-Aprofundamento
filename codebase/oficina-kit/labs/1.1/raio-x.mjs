#!/usr/bin/env node
// Raio-x de uma pasta de código: o que dá para saber de um projeto sem abrir um arquivo sequer. Só lê; não escreve nada
// em lugar nenhum, não instala e não executa o que encontra.
//
//   node labs/1.1/raio-x.mjs <pasta>
//
// Serve em qualquer projeto, com ou sem Git. Não mostra nome de pessoa (só quantas) nem valor de variável (só o nome).
import fs from 'node:fs'
import path from 'node:path'
import { spawnSync } from 'node:child_process'
import { fileURLToPath } from 'node:url'

// Pastas que ninguém escreve à mão. Com Git quem manda é o .gitignore; isto vale para a pasta sem Git.
const PULAR = new Set(['node_modules', '.git', '.next', 'dist', 'build', 'out', 'coverage', '.vercel', '.turbo', '.venv', 'vendor', '__pycache__'])
const TRAVAS = ['package-lock.json', 'pnpm-lock.yaml', 'yarn.lock', 'bun.lock', 'bun.lockb']
const GERADO = /(^|\/)(package-lock\.json|pnpm-lock\.yaml|yarn\.lock|bun\.lockb?|poetry\.lock|Cargo\.lock|go\.sum)$|(^|\/)(node_modules|dist|build|vendor|\.next)\/|\.min\.(js|css)$|\.map$|\.snap$|\.svg$/
const CODIGO = /\.(m?[jt]sx?|c[jt]s|py|go|rb|php|java|kt|cs|rs|swift|vue|svelte|astro)$/
const EXEMPLO_ENV = /(^|\/)\.env[\w.-]*\.(example|exemplo|sample|template)$|(^|\/)\.env\.(example|exemplo|sample|template)$/
// Estas a plataforma ou a ferramenta define sozinha: não precisam de explicação no projeto.
const ENV_DA_CASA = /^(NODE_ENV|CI|TZ|HOME|PATH|USER|npm_\w+|VERCEL\w*|RAILWAY_\w+|GITHUB_(SHA|REF|ACTIONS|RUN_ID|REPOSITORY))$/

// O repositório pode ser de outra pessoa: nenhuma configuração dele roda programa nosso, e nenhuma trava é criada.
function git(pasta, args) {
  const r = spawnSync('git', ['--no-optional-locks', '-c', 'core.fsmonitor=false', '-c', 'core.quotepath=false', ...args], { cwd: pasta, encoding: 'utf8', windowsHide: true, maxBuffer: 256 * 1024 * 1024 })
  return { ok: r.status === 0, saida: r.stdout ?? '', erro: r.error?.code === 'ENOENT' ? 'o Git não está instalado' : (r.stderr ?? '').trim().split('\n')[0] }
}

function andar(raiz) {
  const achados = []
  const entrar = (rel) => {
    for (const d of fs.readdirSync(path.join(raiz, rel), { withFileTypes: true })) {
      const sub = rel ? `${rel}/${d.name}` : d.name
      if (d.isDirectory()) { if (!PULAR.has(d.name)) entrar(sub) } else if (d.isFile()) achados.push(sub)
    }
  }
  entrar('')
  return achados
}

// Linhas de um arquivo de texto; null quando é binário, grande demais ou não dá para ler.
function lerTexto(arq) {
  try {
    if (fs.statSync(arq).size > 3 * 1024 * 1024) return null
    const b = fs.readFileSync(arq)
    return b.subarray(0, 8000).includes(0) ? null : b.toString('utf8')
  } catch { return null }
}
const contarLinhas = (t) => (t === '' ? 0 : t.split('\n').length - (t.endsWith('\n') ? 1 : 0))
// A pasta de um arquivo, até o segundo nível: src/certificado/codigo.js fica em src/certificado.
const pastaDe = (arq, niveis = 2) => arq.split('/').slice(0, -1).slice(0, niveis).join('/') || '(raiz)'

function historico(pasta) {
  const ultima = git(pasta, ['log', '-1', '--format=%cI', '--', '.'])
  if (!ultima.ok || !ultima.saida.trim()) return null
  // A janela conta a partir do último commit, e não de hoje: projeto parado também tem o que mostrar.
  const ate = ultima.saida.trim()
  const desde = new Date(ate)
  desde.setUTCFullYear(desde.getUTCFullYear() - 1)
  const log = git(pasta, ['log', '--no-merges', '--relative', '--name-only', `--since=${desde.toISOString()}`, '--format=%x01%ae', '--', '.'])
  const arquivos = new Map()
  const pastas = new Map()
  const pessoas = new Set()
  let commits = 0
  const somar = (mapa, chave, quem) => {
    const m = mapa.get(chave) ?? { vezes: 0, pessoas: new Set() }
    m.vezes++
    m.pessoas.add(quem)
    mapa.set(chave, m)
  }
  for (const bloco of log.saida.split('\x01').slice(1)) {
    const [email, ...resto] = bloco.split('\n')
    const quem = email.trim().toLowerCase()
    const tocados = resto.map((l) => l.trim()).filter(Boolean)
    commits++
    pessoas.add(quem)
    for (const a of tocados) somar(arquivos, a, quem)
    for (const p of new Set(tocados.filter((a) => !GERADO.test(a)).map((a) => pastaDe(a)))) somar(pastas, p, quem)
  }
  const raso = git(pasta, ['rev-parse', '--is-shallow-repository']).saida.trim() === 'true'
  return { ate: ate.slice(0, 10), commits, pessoas: pessoas.size, arquivos, pastas, raso }
}

const pareceTeste = (a) => CODIGO.test(a) && /(\.|_)(test|spec|teste)\.|(^|\/)(tests?|testes?|__tests__|spec)\//.test(a)

function oQueExiste(arquivos, textos, pacote) {
  const tem = (re) => arquivos.filter((a) => re.test(a))
  const scripts = pacote?.scripts ?? {}
  const linhas = []
  const por = (nome, valor, falta) => linhas.push({ nome, tem: Boolean(valor), valor: valor || falta })
  const dito = (lista, n = 3) => lista.slice(0, n).join(', ') + (lista.length > n ? ` e mais ${lista.length - n}` : '')

  const readme = tem(/^readme(\.\w+)?$/i)[0]
  por('README', readme && `${readme}, ${contarLinhas(textos.get(readme) ?? '')} linhas`, 'nenhum na raiz')
  const sobe = ['dev', 'start'].filter((s) => scripts[s])
  por('comando que põe de pé', sobe.length && sobe.map((s) => `npm run ${s}`).join(', '), pacote ? 'nenhum script dev ou start' : 'não há package.json')
  // O "test" que o npm init escreve existe e não testa nada.
  const deMentira = /no test specified/.test(scripts.test ?? '')
  const confere = ['verificar', 'verify', 'validate', 'validar', 'check', 'conferir', 'test', 'lint', 'typecheck'].filter((s) => scripts[s] && !(s === 'test' && deMentira))
  por('comando que confere', confere.length && confere.map((s) => `npm run ${s}`).join(', '), deMentira ? 'o script "test" é o texto padrão do npm: não testa nada e termina em erro' : 'nenhum script de teste, lint ou verificação')
  const testes = arquivos.filter(pareceTeste)
  por('arquivos de teste', testes.length && `${testes.length}`, 'nenhum')
  const ci = tem(/^\.github\/workflows\/.+\.ya?ml$|^\.gitlab-ci\.yml$/)
  por('CI', ci.length && dito(ci), 'nenhum workflow')
  const travas = tem(/^[^/]+$/).filter((a) => TRAVAS.includes(a))
  por('lockfile', travas.length === 1 && travas[0], travas.length > 1 ? `há ${travas.length} (${travas.join(' e ')}): qual vale?` : 'nenhum na raiz')
  const node = tem(/^(\.nvmrc|\.node-version)$/)[0] ?? (pacote?.engines?.node && `engines.node ${pacote.engines.node}`)
  por('versão do Node', node, 'não está escrita em lugar nenhum')
  const formato = tem(/^(biome\.jsonc?|\.prettierrc.*|prettier\.config\..+|eslint\.config\..+|\.eslintrc.*|\.oxlintrc.*|oxlint.*\.json|\.editorconfig)$/)
  por('formatador ou linter', (formato.length && dito(formato)) || (pacote?.prettier && 'prettier no package.json'), 'nenhum configurado')
  const env = arquivos.filter((a) => EXEMPLO_ENV.test(a))
  por('exemplo de .env', env.length && dito(env), 'nenhum')
  const decisoes = tem(/(^|\/)(adrs?|decisions|decisoes)\/.+\.mdx?$/)
  por('decisões registradas', decisoes.length && `${decisoes.length} em ${path.posix.dirname(decisoes[0])}`, 'nenhuma')
  const agente = tem(/^(CLAUDE|AGENTS)\.md$/)
  por('regras para agentes', agente.length && dito(agente), 'nenhum CLAUDE.md ou AGENTS.md na raiz')
  const donos = tem(/^(\.github\/|docs\/)?CODEOWNERS$/)
  por('donos por pasta', donos.length && donos[0], 'nenhum CODEOWNERS')
  const pr = tem(/^(\.github\/|docs\/)?pull_request_template(\.md|\/.+)$/i)
  por('modelo de PR', pr.length && pr[0], 'nenhum')
  return linhas
}

function variaveis(textos) {
  const usadas = new Map()
  const re = /(?:process\.env|import\.meta\.env)(?:\.([A-Za-z_]\w*)|\[\s*['"]([A-Za-z_]\w*)['"]\s*\])|Deno\.env\.get\(\s*['"](\w+)['"]/g
  let explicado = ''
  for (const [arq, t] of textos) {
    if (EXEMPLO_ENV.test(arq) || /\.mdx?$/.test(arq)) explicado += `\n${t}`
    if (!CODIGO.test(arq)) continue
    for (const m of t.matchAll(re)) {
      const nome = m[1] ?? m[2] ?? m[3]
      if (!ENV_DA_CASA.test(nome) && !usadas.has(nome)) usadas.set(nome, arq)
    }
  }
  return [...usadas].filter(([nome]) => !new RegExp(`\\b${nome}\\b`).test(explicado)).map(([nome, arq]) => ({ nome, arq })).sort((a, b) => a.nome.localeCompare(b.nome))
}

export function examinar(alvo) {
  const pasta = path.resolve(alvo)
  if (!fs.existsSync(pasta) || !fs.statSync(pasta).isDirectory()) throw new Error(`não achei a pasta ${pasta}`)
  const avisos = []
  const lista = git(pasta, ['ls-files', '-z'])
  let arquivos = [...new Set(lista.saida.split('\0').filter(Boolean))].filter((a) => fs.existsSync(path.join(pasta, a)))
  let comGit = lista.ok && arquivos.length > 0
  if (!comGit) {
    arquivos = andar(pasta)
    avisos.push(lista.ok || /not a git repository/i.test(lista.erro)
      ? 'esta pasta não tem arquivo versionado no Git: sem histórico, não dá para ver o que mais muda nem quem mexeu'
      : `o Git não leu esta pasta (${lista.erro}); segui sem o histórico`)
  }
  const textos = new Map()
  for (const a of arquivos) {
    if (GERADO.test(a)) continue
    const t = lerTexto(path.join(pasta, a))
    if (t !== null) textos.set(a, t)
  }
  const linhas = new Map([...textos].map(([a, t]) => [a, contarLinhas(t)]))
  const hist = comGit ? historico(pasta) : null
  if (hist?.raso) avisos.push('este clone veio sem o histórico inteiro (--depth): as contagens de mudança estão incompletas')
  let pacote = null
  try { pacote = JSON.parse(textos.get('package.json')) } catch { if (textos.has('package.json')) avisos.push('o package.json não é um JSON válido') }
  if (comGit) {
    const env = arquivos.filter((a) => /(^|\/)\.env(\.\w+)?$/.test(a) && !EXEMPLO_ENV.test(a))
    if (env.length) avisos.push(`há arquivo de ambiente versionado (${env.join(', ')}): se tem segredo, ele está no histórico para sempre e precisa ser trocado`)
    if (arquivos.some((a) => /(^|\/)node_modules\//.test(a))) avisos.push('node_modules está versionado')
  }

  const pastas = new Map()
  for (const [a, n] of linhas) {
    const p = pastas.get(pastaDe(a)) ?? { arquivos: 0, linhas: 0 }
    p.arquivos++
    p.linhas += n
    pastas.set(pastaDe(a), p)
  }
  const mudam = hist
    ? [...hist.arquivos].filter(([a]) => linhas.has(a)).map(([arq, m]) => ({ arq, vezes: m.vezes, pessoas: m.pessoas.size, linhas: linhas.get(arq) })).sort((a, b) => b.vezes - a.vezes || b.linhas - a.linhas)
    : []
  // Só interessa quando há mais de uma pessoa, e com três mudanças ou mais: abaixo disso é acaso.
  const deUmaPessoa = hist && hist.pessoas > 1
    ? [...hist.pastas].filter(([p, m]) => m.pessoas.size === 1 && m.vezes >= 3 && pastas.has(p)).map(([p, m]) => ({ pasta: p, vezes: m.vezes })).sort((a, b) => b.vezes - a.vezes)
    : []
  return {
    pasta, avisos,
    total: { arquivos: arquivos.length, escritos: linhas.size, linhas: [...linhas.values()].reduce((s, n) => s + n, 0) },
    pastas: [...pastas].map(([nome, p]) => ({ nome, ...p })).sort((a, b) => b.linhas - a.linhas),
    maiores: [...linhas].map(([arq, n]) => ({ arq, linhas: n })).sort((a, b) => b.linhas - a.linhas),
    historico: hist && { ate: hist.ate, commits: hist.commits, pessoas: hist.pessoas },
    mudam, deUmaPessoa,
    existe: oQueExiste(arquivos, textos, pacote),
    variaveis: variaveis(textos),
  }
}

export function mostrar(r, n = 6) {
  const d = (v, t) => String(v).padStart(t)
  const s = [`RAIO-X  ${path.basename(r.pasta)}   (só leitura: nada foi escrito nessa pasta)`, '']
  for (const a of r.avisos) s.push(`atenção  ${a}`)
  if (r.avisos.length) s.push('')
  s.push(`Tamanho: ${r.total.arquivos} arquivos, ${r.total.escritos} escritos à mão, ${r.total.linhas} linhas (sem lockfile, gerado e binário)`, '')
  s.push('Pastas, por linhas', '  linhas  arquivos')
  for (const p of r.pastas.slice(0, n + 2)) s.push(`  ${d(p.linhas, 6)}  ${d(p.arquivos, 8)}  ${p.nome}`)
  if (r.pastas.length > n + 2) s.push(`                    e mais ${r.pastas.length - n - 2} pastas`)
  s.push('', 'Maiores arquivos', '  linhas')
  for (const a of r.maiores.slice(0, n)) s.push(`  ${d(a.linhas, 6)}  ${a.arq}`)
  if (r.historico) {
    const h = r.historico
    s.push('', `O que mais muda: ${h.commits} commits de ${h.pessoas} ${h.pessoas === 1 ? 'pessoa' : 'pessoas'}, nos 12 meses até ${h.ate}`, '  commits    dos   pessoas  linhas')
    for (const m of r.mudam.slice(0, n)) s.push(`  ${d(m.vezes, 7)}  ${d(Math.round((m.vezes / h.commits) * 100), 4)}%  ${d(m.pessoas, 8)}  ${d(m.linhas, 6)}  ${m.arq}`)
    s.push('', 'Pastas em que só uma pessoa mexeu (3 commits ou mais)')
    if (h.pessoas === 1) s.push('  o repositório inteiro: ele só tem uma pessoa')
    else if (!r.deUmaPessoa.length) s.push('  nenhuma')
    for (const p of r.deUmaPessoa.slice(0, n)) s.push(`  ${d(p.vezes, 7)} commits  ${p.pasta}`)
  }
  s.push('', 'O que existe e o que falta')
  for (const e of r.existe) s.push(`  ${e.tem ? 'tem  ' : 'FALTA'}  ${e.nome.padEnd(22)}  ${e.valor}`)
  s.push('', 'Variáveis de ambiente que o código lê e ninguém explica (nem em exemplo de .env, nem em .md)')
  if (!r.variaveis.length) s.push('  nenhuma')
  for (const v of r.variaveis.slice(0, 12)) s.push(`  ${v.nome}  (${v.arq})`)
  if (r.variaveis.length > 12) s.push(`  e mais ${r.variaveis.length - 12}`)
  s.push('', 'O que nenhum raio-x vê: se o README diz a verdade, se os testes testam, por que é assim, e de quem são as contas.')
  return s.join('\n')
}

// realpath: num caminho com link simbólico, os dois lados chegam escritos de jeitos diferentes.
if (process.argv[1] && fs.realpathSync(process.argv[1]) === fs.realpathSync(fileURLToPath(import.meta.url))) {
  const alvo = process.argv[2]
  if (!alvo) {
    console.error('Diga qual pasta olhar. Exemplo: node labs/1.1/raio-x.mjs labs/1.1/farol-site')
    process.exitCode = 2
  } else {
    try { console.log(mostrar(examinar(alvo))) } catch (e) { console.error(e.message); process.exitCode = 2 }
  }
}
